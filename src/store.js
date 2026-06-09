import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const EMPTY_STATE = {
  posts: [],
};

const WRITABLE_STATUSES = new Set(["review", "scheduled"]);

function isValidDate(value) {
  return Number.isFinite(new Date(value).getTime());
}

function normalizeText(value) {
  const trimmedText = String(value ?? "").trim();
  if (!trimmedText) {
    throw new Error("Post text is required.");
  }

  return trimmedText;
}

function normalizeScheduledAt(value) {
  const normalizedSchedule = new Date(value);
  if (!isValidDate(normalizedSchedule)) {
    throw new Error("scheduledAt must be a valid date/time.");
  }

  return normalizedSchedule.toISOString();
}

function normalizeWritableStatus(value, fallback = "review") {
  const normalizedStatus = String(value ?? fallback).trim().toLowerCase();
  if (!WRITABLE_STATUSES.has(normalizedStatus)) {
    throw new Error(`status must be one of: ${Array.from(WRITABLE_STATUSES).join(", ")}.`);
  }

  return normalizedStatus;
}

export function createStore(filePath) {
  const resolvedPath = resolve(filePath);
  let queue = Promise.resolve();

  async function ensureStateFile() {
    await mkdir(dirname(resolvedPath), { recursive: true });
    try {
      await readFile(resolvedPath, "utf8");
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
      await writeFile(resolvedPath, JSON.stringify(EMPTY_STATE, null, 2));
    }
  }

  async function readState() {
    await ensureStateFile();
    const raw = await readFile(resolvedPath, "utf8");
    const parsed = JSON.parse(raw || "{}");
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
    };
  }

  async function writeState(state) {
    await writeFile(resolvedPath, JSON.stringify(state, null, 2));
  }

  async function runSerialized(task) {
    const next = queue.then(task, task);
    queue = next.catch(() => {});
    return next;
  }

  return {
    filePath: resolvedPath,

    async init() {
      await ensureStateFile();
    },

    async listPosts() {
      return runSerialized(async () => {
        const state = await readState();
        return [...state.posts].sort((left, right) => {
          const leftTime = new Date(left.scheduledAt).getTime();
          const rightTime = new Date(right.scheduledAt).getTime();
          return rightTime - leftTime;
        });
      });
    },

    async getPost(id) {
      return runSerialized(async () => {
        const state = await readState();
        return state.posts.find((post) => post.id === id) ?? null;
      });
    },

    async createPost({ text, scheduledAt, status }) {
      return runSerialized(async () => {
        const trimmedText = normalizeText(text);
        const normalizedScheduledAt = normalizeScheduledAt(scheduledAt);
        const normalizedStatus = normalizeWritableStatus(status);

        const now = new Date().toISOString();
        const post = {
          id: randomUUID(),
          text: trimmedText,
          scheduledAt: normalizedScheduledAt,
          status: normalizedStatus,
          createdAt: now,
          updatedAt: now,
          publishedAt: null,
          lastError: "",
          linkedinPostUrn: "",
          attemptCount: 0,
        };

        const state = await readState();
        state.posts.push(post);
        await writeState(state);
        return post;
      });
    },

    async updatePost(id, allowedStatuses, { text, scheduledAt, status }) {
      return runSerialized(async () => {
        const state = await readState();
        const index = state.posts.findIndex((post) => post.id === id);
        if (index === -1) return null;

        const current = state.posts[index];
        if (Array.isArray(allowedStatuses) && allowedStatuses.length > 0) {
          if (!allowedStatuses.includes(current.status)) {
            return null;
          }
        }

        const updated = {
          ...current,
          text: normalizeText(text ?? current.text),
          scheduledAt: normalizeScheduledAt(scheduledAt ?? current.scheduledAt),
          status: status === undefined ? current.status : normalizeWritableStatus(status, current.status),
          lastError: "",
          updatedAt: new Date().toISOString(),
        };

        state.posts[index] = updated;
        await writeState(state);
        return updated;
      });
    },

    async patchPost(id, allowedStatuses, mutator) {
      return runSerialized(async () => {
        const state = await readState();
        const index = state.posts.findIndex((post) => post.id === id);
        if (index === -1) return null;

        const current = state.posts[index];
        if (Array.isArray(allowedStatuses) && allowedStatuses.length > 0) {
          if (!allowedStatuses.includes(current.status)) {
            return null;
          }
        }

        const patch = mutator(current);
        if (!patch || typeof patch !== "object") {
          throw new Error("patchPost mutator must return an object.");
        }

        const updated = {
          ...current,
          ...patch,
          updatedAt: new Date().toISOString(),
        };

        state.posts[index] = updated;
        await writeState(state);
        return updated;
      });
    },

    async deletePost(id, allowedStatuses) {
      return runSerialized(async () => {
        const state = await readState();
        const index = state.posts.findIndex((post) => post.id === id);
        if (index === -1) return null;

        const current = state.posts[index];
        if (Array.isArray(allowedStatuses) && allowedStatuses.length > 0) {
          if (!allowedStatuses.includes(current.status)) {
            return false;
          }
        }

        state.posts.splice(index, 1);
        await writeState(state);
        return true;
      });
    },
  };
}
