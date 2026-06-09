function currentLinkedInVersion() {
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}${month}`;
}

export function getLinkedInConfig() {
  const accessToken = String(process.env.LINKEDIN_ACCESS_TOKEN ?? "").trim();
  const authorUrn = String(process.env.LINKEDIN_AUTHOR_URN ?? "").trim();
  const version = String(process.env.LINKEDIN_VERSION ?? "").trim() || currentLinkedInVersion();
  const apiRoot = String(process.env.LINKEDIN_API_ROOT ?? "https://api.linkedin.com/rest").trim();

  const missing = [];
  if (!accessToken) missing.push("LINKEDIN_ACCESS_TOKEN");
  if (!authorUrn) missing.push("LINKEDIN_AUTHOR_URN");

  return {
    accessToken,
    authorUrn,
    version,
    apiRoot,
    ready: missing.length === 0,
    missing,
  };
}

function formatLinkedInError(status, payload, fallbackText) {
  const parts = [`LinkedIn publish failed with HTTP ${status}.`];

  if (payload && typeof payload === "object") {
    const message = payload.message || payload.error || payload.description;
    if (message) parts.push(String(message));
  } else if (fallbackText) {
    parts.push(String(fallbackText).slice(0, 500));
  }

  return parts.join(" ");
}

export async function publishTextPost({ text }) {
  const config = getLinkedInConfig();
  if (!config.ready) {
    throw new Error(`Missing LinkedIn configuration: ${config.missing.join(", ")}`);
  }

  const payload = {
    author: config.authorUrn,
    commentary: text,
    visibility: "PUBLIC",
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
  };

  const response = await fetch(`${config.apiRoot}/posts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": "application/json",
      "Linkedin-Version": config.version,
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify(payload),
  });

  const rawBody = await response.text();
  let parsedBody = null;
  try {
    parsedBody = rawBody ? JSON.parse(rawBody) : null;
  } catch {
    parsedBody = null;
  }

  if (!response.ok) {
    throw new Error(formatLinkedInError(response.status, parsedBody, rawBody));
  }

  return {
    linkedinPostUrn: response.headers.get("x-restli-id") || parsedBody?.id || "",
    response: parsedBody,
  };
}
