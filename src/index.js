import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvFile } from "./env.js";
import { getLinkedInConfig, publishTextPost } from "./linkedin.js";
import { createStore } from "./store.js";
import { renderApp } from "./ui.js";

loadEnvFile();

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataFile = resolve(process.env.DATA_FILE ?? resolve(appRoot, "data", "posts.json"));
const host = process.env.HOST ?? "0.0.0.0";
const port = Number(process.env.PORT ?? 3010);
const pollIntervalMs = Number(process.env.POLL_INTERVAL_MS ?? 15000);
const basePath = normalizeBasePath(process.env.APP_BASE_PATH);

await mkdir(dirname(dataFile), { recursive: true });
const store = createStore(dataFile);
await store.init();

function normalizeBasePath(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  const withLeadingSlash = raw.startsWith("/") ? raw : `/${raw}`;
  return withLeadingSlash.replace(/\/+$/, "");
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload, null, 2));
}

function sendHtml(response, statusCode, html) {
  response.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(html);
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("Request body must be valid JSON.");
  }
}

function buildHealthPayload() {
  const linkedin = getLinkedInConfig();
  return {
    ok: true,
    dataFile,
    pollIntervalMs,
    linkedin: {
      ready: linkedin.ready,
      missing: linkedin.missing,
      version: linkedin.version,
      authorUrn: linkedin.authorUrn || "",
    },
  };
}

async function markPublishing(postId, allowedStatuses) {
  return store.patchPost(postId, allowedStatuses, (post) => ({
    status: "publishing",
    lastError: "",
    attemptCount: Number(post.attemptCount ?? 0) + 1,
  }));
}

async function publishPost(postId, allowedStatuses) {
  const reserved = await markPublishing(postId, allowedStatuses);
  if (!reserved) {
    return {
      ok: false,
      statusCode: 409,
      error: "Post is not in a publishable state.",
    };
  }

  try {
    const result = await publishTextPost({ text: reserved.text });
    const published = await store.patchPost(postId, ["publishing"], () => ({
      status: "published",
      publishedAt: new Date().toISOString(),
      linkedinPostUrn: result.linkedinPostUrn,
      lastError: "",
    }));

    return {
      ok: true,
      statusCode: 200,
      post: published,
    };
  } catch (error) {
    const failed = await store.patchPost(postId, ["publishing"], () => ({
      status: "failed",
      lastError: error instanceof Error ? error.message : String(error),
    }));

    return {
      ok: false,
      statusCode: 502,
      error: failed?.lastError || "Publish failed.",
      post: failed,
    };
  }
}

let schedulerBusy = false;

async function processDuePosts() {
  if (schedulerBusy) return;
  schedulerBusy = true;

  try {
    const posts = await store.listPosts();
    const now = Date.now();
    const duePosts = posts
      .filter((post) => post.status === "scheduled")
      .filter((post) => new Date(post.scheduledAt).getTime() <= now)
      .sort((left, right) => new Date(left.scheduledAt).getTime() - new Date(right.scheduledAt).getTime());

    for (const post of duePosts) {
      const result = await publishPost(post.id, ["scheduled"]);
      const outcome = result.ok ? "published" : "failed";
      console.log(
        JSON.stringify(
          {
            message: "scheduler publish attempt complete",
            postId: post.id,
            outcome,
          },
          null,
          2
        )
      );
    }
  } finally {
    schedulerBusy = false;
  }
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host || "localhost"}`);
    const pathname = url.pathname;
    const appRootPath = basePath || "/";

    if (request.method === "GET" && pathname === "/health") {
      sendJson(response, 200, buildHealthPayload());
      return;
    }

    if (request.method === "GET" && pathname === `${basePath}/api/posts`) {
      const posts = await store.listPosts();
      sendJson(response, 200, { posts });
      return;
    }

    if (request.method === "POST" && pathname === `${basePath}/api/posts`) {
      const body = await readJson(request);
      const post = await store.createPost({
        text: body.text,
        scheduledAt: body.scheduledAt,
        status: body.status,
      });
      sendJson(response, 201, { post });
      return;
    }

    const editMatch = pathname.match(new RegExp(`^${basePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\/api\\/posts\\/([^/]+)$`));
    if (request.method === "DELETE" && editMatch) {
      const [, postId] = editMatch;
      const deleted = await store.deletePost(postId, ["published", "canceled"]);
      if (deleted === null) {
        sendJson(response, 404, { error: "Post not found." });
        return;
      }

      if (!deleted) {
        sendJson(response, 409, { error: "Only published or archived posts can be deleted." });
        return;
      }

      sendJson(response, 200, { ok: true });
      return;
    }

    if (request.method === "PATCH" && editMatch) {
      const [, postId] = editMatch;
      const body = await readJson(request);
      const post = await store.updatePost(postId, ["review"], {
        text: body.text,
        scheduledAt: body.scheduledAt,
      });

      if (!post) {
        sendJson(response, 409, { error: "Only review posts can be edited." });
        return;
      }

      sendJson(response, 200, { post });
      return;
    }

    const actionMatch = pathname.match(
      new RegExp(`^${basePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\/api\\/posts\\/([^/]+)\\/(publish|cancel|approve|review)$`)
    );
    if (request.method === "POST" && actionMatch) {
      const [, postId, action] = actionMatch;
      if (action === "publish") {
        const result = await publishPost(postId, ["scheduled", "failed"]);
        sendJson(response, result.statusCode, result.ok ? { post: result.post } : { error: result.error, post: result.post });
        return;
      }

      if (action === "approve") {
        const post = await store.patchPost(postId, ["review"], () => ({
          status: "scheduled",
          lastError: "",
        }));

        if (!post) {
          sendJson(response, 409, { error: "Post is not awaiting review." });
          return;
        }

        sendJson(response, 200, { post });
        return;
      }

      if (action === "review") {
        const post = await store.patchPost(postId, ["scheduled", "failed"], () => ({
          status: "review",
          lastError: "",
        }));

        if (!post) {
          sendJson(response, 409, { error: "Post cannot be moved back to review." });
          return;
        }

        sendJson(response, 200, { post });
        return;
      }

      const post = await store.patchPost(postId, ["review", "scheduled", "failed"], () => ({
        status: "canceled",
        lastError: "",
      }));

      if (!post) {
        sendJson(response, 409, { error: "Post is not cancelable." });
        return;
      }

      sendJson(response, 200, { post });
      return;
    }

    if (request.method === "GET" && (pathname === appRootPath || pathname === `${appRootPath}/`)) {
      sendHtml(response, 200, renderApp({ health: buildHealthPayload(), basePath }));
      return;
    }

    sendJson(response, 404, { error: "Not found." });
  } catch (error) {
    sendJson(response, 400, {
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

server.listen(port, host, () => {
  console.log(
    JSON.stringify(
      {
        message: "LinkedIn scheduler listening",
        host,
        port,
        dataFile,
        pollIntervalMs,
        basePath: basePath || "/",
        linkedinReady: getLinkedInConfig().ready,
      },
      null,
      2
    )
  );
});

setInterval(() => {
  processDuePosts().catch((error) => {
    console.error(error);
  });
}, pollIntervalMs);

processDuePosts().catch((error) => {
  console.error(error);
});
