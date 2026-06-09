function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderApp({ health, basePath = "" }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>LinkedIn Scheduler</title>
    <meta
      name="description"
      content="Personal tool for writing, reviewing, scheduling, and publishing LinkedIn posts."
    />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Spectral:ital,wght@0,600;0,700;1,600&display=swap"
      rel="stylesheet"
    />
    <style>
      :root {
        color-scheme: light;
        --bg: oklch(0.95 0.01 85);
        --bg-strong: oklch(0.91 0.014 85);
        --paper: oklch(0.985 0.004 85);
        --paper-muted: oklch(0.962 0.006 85);
        --ink: oklch(0.23 0.02 65);
        --ink-soft: oklch(0.42 0.015 65);
        --line: oklch(0.79 0.016 78);
        --line-strong: oklch(0.64 0.022 72);
        --accent: oklch(0.49 0.11 247);
        --accent-soft: oklch(0.93 0.03 247);
        --ok: oklch(0.48 0.09 154);
        --ok-soft: oklch(0.94 0.024 154);
        --warn: oklch(0.58 0.17 39);
        --warn-soft: oklch(0.94 0.03 39);
        --space-xs: 4px;
        --space-sm: 8px;
        --space-md: 12px;
        --space-lg: 16px;
        --space-xl: 24px;
        --space-2xl: 32px;
        --space-3xl: 48px;
        --font-display: "Spectral", Georgia, serif;
        --font-body: "Manrope", "Segoe UI", sans-serif;
      }

      * {
        box-sizing: border-box;
      }

      html {
        scroll-behavior: smooth;
      }

      body {
        margin: 0;
        min-height: 100vh;
        color: var(--ink);
        font-family: var(--font-body);
        background:
          linear-gradient(to right, color-mix(in oklab, var(--line) 42%, transparent) 1px, transparent 1px),
          linear-gradient(to bottom, color-mix(in oklab, var(--line) 42%, transparent) 1px, transparent 1px),
          linear-gradient(180deg, var(--bg) 0%, var(--bg-strong) 100%);
        background-size: 28px 28px, 28px 28px, auto;
      }

      button,
      input,
      textarea {
        font: inherit;
      }

      button {
        cursor: pointer;
      }

      .app-shell {
        width: min(1560px, calc(100% - 32px));
        margin: 0 auto;
        padding: var(--space-xl) 0 var(--space-2xl);
      }

      .workspace {
        display: grid;
        grid-template-columns: minmax(340px, 420px) minmax(420px, 1fr) minmax(300px, 360px);
        gap: var(--space-lg);
        align-items: start;
      }

      .panel {
        display: grid;
        gap: var(--space-lg);
        padding: var(--space-xl);
        border: 1px solid var(--line-strong);
        background: color-mix(in oklab, var(--paper) 96%, var(--accent-soft));
      }

      .panel-header {
        display: grid;
        gap: var(--space-sm);
        padding-bottom: var(--space-md);
        border-bottom: 1px solid var(--line);
      }

      .kicker {
        font-size: 0.74rem;
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--ink-soft);
      }

      .panel-title {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 800;
        letter-spacing: -0.03em;
      }

      .subtle {
        margin: 0;
        color: var(--ink-soft);
        line-height: 1.5;
      }

      form {
        display: grid;
        gap: var(--space-lg);
      }

      label {
        display: grid;
        gap: var(--space-sm);
        font-size: 0.9rem;
        font-weight: 700;
      }

      textarea,
      input[type="datetime-local"] {
        width: 100%;
        border: 1px solid var(--line-strong);
        background: var(--paper);
        color: var(--ink);
        outline: none;
      }

      textarea {
        min-height: 680px;
        resize: vertical;
        padding: var(--space-lg);
        line-height: 1.65;
      }

      input[type="datetime-local"] {
        min-height: 52px;
        padding: 0 var(--space-md);
      }

      textarea:focus,
      input[type="datetime-local"]:focus,
      button:focus-visible,
      .mini-tab:focus-visible {
        border-color: var(--accent);
        box-shadow: inset 0 0 0 1px var(--accent);
      }

      .button-row,
      .inline-actions,
      .scheduled-actions,
      .tab-row,
      .stats-row {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-sm);
      }

      button,
      .mini-tab {
        min-height: 42px;
        padding: 0 14px;
        border: 1px solid var(--line-strong);
        background: var(--paper);
        color: var(--ink);
        transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
      }

      button:hover,
      .mini-tab:hover {
        background: var(--paper-muted);
      }

      .primary {
        border-color: var(--ink);
        background: var(--ink);
        color: var(--paper);
      }

      .primary:hover {
        background: color-mix(in oklab, var(--ink) 88%, white);
      }

      .secondary {
        background: var(--paper-muted);
      }

      .danger {
        border-color: color-mix(in oklab, var(--warn) 55%, var(--line-strong));
        color: color-mix(in oklab, var(--warn) 88%, black);
        background: var(--warn-soft);
      }

      .ghost-button {
        background: transparent;
      }

      #flash {
        min-height: 24px;
        font-size: 0.92rem;
      }

      #flash.success {
        color: var(--ok);
      }

      #flash.error {
        color: color-mix(in oklab, var(--warn) 90%, black);
      }

      .composer-panel {
        position: sticky;
        top: 16px;
      }

      .preview-panel {
        min-height: 0;
      }

      .preview-card {
        display: block;
        min-height: 760px;
        padding: var(--space-xl);
        border: 1px solid var(--line-strong);
        background:
          linear-gradient(to bottom, color-mix(in oklab, var(--line) 28%, transparent) 1px, transparent 1px),
          var(--paper);
        background-size: 100% 34px, auto;
      }

      .preview-body {
        align-self: start;
        max-width: 66ch;
        color: var(--ink);
        font-size: 1rem;
        line-height: 1.78;
        word-break: break-word;
      }

      .preview-body .ghost {
        color: color-mix(in oklab, var(--ink-soft) 78%, transparent);
      }

      .accent-token {
        color: var(--accent);
        font-weight: 700;
      }

      .queue-panel {
        position: sticky;
        top: 16px;
        max-height: calc(100vh - 32px);
        overflow: auto;
      }

      .queue-count {
        display: inline-flex;
        align-items: center;
        gap: var(--space-sm);
        font-size: 0.86rem;
        color: var(--ink-soft);
      }

      .queue-count strong {
        font-size: 1.2rem;
        color: var(--ink);
      }

      .scheduled-list,
      .post-list {
        display: grid;
        gap: var(--space-md);
      }

      .scheduled-card,
      .post-card {
        display: grid;
        gap: var(--space-md);
        padding: var(--space-lg);
        border: 1px solid var(--line-strong);
        background: var(--paper);
      }

      .scheduled-card {
        padding-bottom: var(--space-md);
        cursor: pointer;
      }

      .scheduled-meta,
      .post-head {
        display: grid;
        gap: var(--space-xs);
      }

      .scheduled-time,
      .meta-line {
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--ink-soft);
      }

      .scheduled-snippet {
        line-height: 1.55;
        white-space: pre-wrap;
        display: -webkit-box;
        -webkit-line-clamp: 4;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .scheduled-card:hover {
        background: var(--paper-muted);
      }

      .modal[hidden] {
        display: none;
      }

      .modal {
        position: fixed;
        inset: 0;
        z-index: 50;
        display: grid;
        place-items: center;
        padding: var(--space-lg);
        background: color-mix(in oklab, var(--ink) 22%, transparent);
      }

      .modal-panel {
        width: min(840px, 100%);
        max-height: min(88vh, 920px);
        display: grid;
        gap: var(--space-lg);
        padding: var(--space-xl);
        overflow: auto;
        border: 1px solid var(--line-strong);
        background: var(--paper);
        box-shadow: 0 30px 60px color-mix(in oklab, var(--ink) 12%, transparent);
      }

      .modal-header {
        display: flex;
        justify-content: space-between;
        gap: var(--space-md);
        align-items: start;
      }

      .modal-title-group {
        display: grid;
        gap: var(--space-xs);
      }

      .modal-title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 800;
        letter-spacing: -0.03em;
      }

      .modal-copy {
        margin: 0;
        padding: var(--space-lg);
        border: 1px solid var(--line);
        background: var(--paper-muted);
        white-space: pre-wrap;
        word-break: break-word;
        line-height: 1.72;
      }

      .modal-meta {
        color: var(--ink-soft);
        font-size: 0.88rem;
        line-height: 1.5;
      }

      .lower-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 280px;
        gap: var(--space-lg);
        margin-top: var(--space-lg);
      }

      .workbench-panel {
        min-width: 0;
      }

      .tab-row {
        padding-top: var(--space-sm);
      }

      .mini-tab {
        align-items: center;
        display: inline-flex;
        gap: var(--space-sm);
        min-height: 38px;
        padding: 0 12px;
        background: transparent;
      }

      .mini-tab.active {
        border-color: var(--ink);
        background: var(--ink);
        color: var(--paper);
      }

      .mini-count {
        display: inline-grid;
        place-items: center;
        min-width: 24px;
        height: 24px;
        padding: 0 6px;
        border: 1px solid currentColor;
        font-size: 0.78rem;
      }

      .post-topline {
        display: flex;
        justify-content: space-between;
        gap: var(--space-md);
        align-items: start;
      }

      .post-body {
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
        font-family: inherit;
        line-height: 1.65;
      }

      .chip {
        display: inline-flex;
        align-items: center;
        width: fit-content;
        min-height: 30px;
        padding: 0 10px;
        border: 1px solid var(--line-strong);
        background: var(--paper-muted);
        font-size: 0.78rem;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .chip.review,
      .chip.scheduled,
      .chip.publishing {
        color: color-mix(in oklab, var(--accent) 84%, black);
        background: var(--accent-soft);
      }

      .chip.published {
        color: color-mix(in oklab, var(--ok) 86%, black);
        background: var(--ok-soft);
      }

      .chip.failed,
      .chip.canceled {
        color: color-mix(in oklab, var(--warn) 90%, black);
        background: var(--warn-soft);
      }

      .stats-row {
        border-top: 1px solid var(--line);
        padding-top: var(--space-md);
      }

      .stat-block {
        flex: 1 1 120px;
        display: grid;
        gap: var(--space-xs);
        padding: var(--space-md);
        border: 1px solid var(--line);
        background: var(--paper-muted);
      }

      .stat-label {
        font-size: 0.74rem;
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--ink-soft);
      }

      .stat-value {
        font-size: 1.5rem;
        font-weight: 800;
        letter-spacing: -0.04em;
      }

      .error-box {
        padding: var(--space-md);
        border: 1px solid color-mix(in oklab, var(--warn) 45%, var(--line));
        background: var(--warn-soft);
        color: color-mix(in oklab, var(--warn) 92%, black);
        line-height: 1.5;
      }

      .empty-state {
        padding: var(--space-xl);
        border: 1px dashed var(--line-strong);
        color: var(--ink-soft);
        background: color-mix(in oklab, var(--paper) 82%, transparent);
      }

      .mono {
        font-variant-numeric: tabular-nums;
      }

      .inspector-panel {
        align-self: start;
      }

      @media (max-width: 1260px) {
        .workspace {
          grid-template-columns: 1fr 1fr;
        }

        .queue-panel {
          position: static;
          max-height: none;
          grid-column: 1 / -1;
        }

        .lower-grid {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 900px) {
        .app-shell {
          width: min(100% - 20px, 780px);
          padding-top: var(--space-lg);
        }

        .workspace,
        .lower-grid,
        .post-topline {
          grid-template-columns: 1fr;
          display: grid;
        }

        .workspace {
          gap: var(--space-md);
        }

        .composer-panel,
        .queue-panel {
          position: static;
        }

        .panel,
        .preview-card {
          padding: var(--space-lg);
        }

        textarea {
          min-height: 460px;
        }
      }
    </style>
  </head>
  <body>
    <main class="app-shell">
      <section class="workspace">
        <article class="panel composer-panel">
          <div class="panel-header">
            <div class="kicker">Compose</div>
            <h2 class="panel-title" id="composer-title">Draft</h2>
          </div>

          <form id="post-form">
            <label>
              Post text
              <textarea id="text" name="text" placeholder="Write the post exactly how you want it to appear."></textarea>
            </label>

            <label>
              Publish time
              <input id="scheduledAt" name="scheduledAt" type="datetime-local" />
            </label>

            <div class="button-row">
              <button class="primary" type="submit" id="submit-button">Save to review</button>
              <button class="secondary" type="button" id="cancel-edit-button" hidden>Stop editing</button>
              <button class="secondary" type="button" id="refresh-button">Refresh</button>
            </div>
          </form>

          <div id="flash" aria-live="polite"></div>
        </article>

        <article class="panel preview-panel">
          <div class="panel-header">
            <div class="kicker">Review</div>
            <h2 class="panel-title">Preview</h2>
          </div>

          <article class="preview-card">
            <div class="preview-body" id="preview-body"></div>
          </article>
        </article>

        <aside class="panel queue-panel">
          <div class="panel-header">
            <div class="kicker">Queue</div>
            <h2 class="panel-title">Approved schedule</h2>
            <div class="queue-count"><strong id="scheduled-count">0</strong> posts waiting to publish</div>
            <p class="subtle">Click any queued post to open the full copy.</p>
          </div>

          <div id="scheduled-list" class="scheduled-list"></div>
        </aside>
      </section>

      <section class="lower-grid">
        <article class="panel workbench-panel">
          <div class="panel-header">
            <div class="kicker">Workbench</div>
            <h2 class="panel-title">Drafts, failures, history</h2>
          </div>

          <div class="tab-row">
            <button class="mini-tab active" type="button" data-tab="work">Work <span class="mini-count" id="tab-count-work">0</span></button>
            <button class="mini-tab" type="button" data-tab="published">Published <span class="mini-count" id="tab-count-published">0</span></button>
            <button class="mini-tab" type="button" data-tab="archived">Archived <span class="mini-count" id="tab-count-archived">0</span></button>
          </div>

          <div id="post-list" class="post-list"></div>
        </article>

        <aside class="panel inspector-panel">
          <div class="panel-header">
            <div class="kicker">Totals</div>
            <h2 class="panel-title">State at a glance</h2>
            <p class="subtle">Just the counts that matter.</p>
          </div>

          <div class="stats-row">
            <div class="stat-block">
              <div class="stat-label">Review</div>
              <div class="stat-value mono" id="summary-review-count">0</div>
            </div>
            <div class="stat-block">
              <div class="stat-label">Scheduled</div>
              <div class="stat-value mono" id="summary-scheduled-count">0</div>
            </div>
            <div class="stat-block">
              <div class="stat-label">Failed</div>
              <div class="stat-value mono" id="summary-failed-count">0</div>
            </div>
            <div class="stat-block">
              <div class="stat-label">Publishing</div>
              <div class="stat-value mono" id="summary-publishing-count">0</div>
            </div>
            <div class="stat-block">
              <div class="stat-label">Published</div>
              <div class="stat-value mono" id="summary-published-count">0</div>
            </div>
            <div class="stat-block">
              <div class="stat-label">Archived</div>
              <div class="stat-value mono" id="summary-archived-count">0</div>
            </div>
          </div>
        </aside>
      </section>
    </main>

    <div class="modal" id="scheduled-modal" hidden>
      <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="scheduled-modal-title">
        <div class="modal-header">
          <div class="modal-title-group">
            <div class="kicker">Scheduled post</div>
            <h3 class="modal-title" id="scheduled-modal-title">Full post</h3>
            <div class="modal-meta" id="scheduled-modal-time"></div>
          </div>
          <button class="secondary" type="button" id="scheduled-modal-close">Close</button>
        </div>
        <pre class="modal-copy" id="scheduled-modal-body"></pre>
        <div class="scheduled-actions" id="scheduled-modal-actions"></div>
      </div>
    </div>

    <script>
      const apiBase = ${JSON.stringify(basePath)};
      const flashEl = document.getElementById("flash");
      const listEl = document.getElementById("post-list");
      const scheduledListEl = document.getElementById("scheduled-list");
      const formEl = document.getElementById("post-form");
      const refreshButtonEl = document.getElementById("refresh-button");
      const textEl = document.getElementById("text");
      const scheduledAtEl = document.getElementById("scheduledAt");
      const previewBodyEl = document.getElementById("preview-body");
      const submitButtonEl = document.getElementById("submit-button");
      const cancelEditButtonEl = document.getElementById("cancel-edit-button");
      const composerTitleEl = document.getElementById("composer-title");
      const tabEls = Array.from(document.querySelectorAll("[data-tab]"));
      const scheduledModalEl = document.getElementById("scheduled-modal");
      const scheduledModalTimeEl = document.getElementById("scheduled-modal-time");
      const scheduledModalBodyEl = document.getElementById("scheduled-modal-body");
      const scheduledModalActionsEl = document.getElementById("scheduled-modal-actions");
      const scheduledModalCloseEl = document.getElementById("scheduled-modal-close");

      let postsCache = [];
      let editingPostId = "";
      let activeTab = "work";
      let openScheduledPostId = "";

      function showFlash(message, type) {
        flashEl.textContent = message || "";
        flashEl.className = type || "";
      }

      function escapeHtml(value) {
        return String(value)
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;")
          .replaceAll('"', "&quot;")
          .replaceAll("'", "&#39;");
      }

      function formatDate(value) {
        if (!value) return "n/a";
        const date = new Date(value);
        return Number.isFinite(date.getTime())
          ? date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" })
          : value;
      }

      function toLocalInputValue(value) {
        if (!value) return "";
        const date = new Date(value);
        if (!Number.isFinite(date.getTime())) return "";
        const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return localDate.toISOString().slice(0, 16);
      }

      function renderPreviewText(value) {
        const text = String(value || "").trim();
        if (!text) {
          return '<span class="ghost"></span>';
        }

        return escapeHtml(text)
          .replace(/(^|[\\s(])([#@][A-Za-z0-9_.-]+)/g, '$1<span class="accent-token">$2</span>')
          .replace(/\\n/g, "<br>");
      }

      function syncPreview() {
        previewBodyEl.innerHTML = renderPreviewText(textEl.value);
      }

      function statusLabel(status) {
        if (status === "canceled") return "archived";
        return status;
      }

      function timingLabel(post) {
        if (post.status === "review") return "Needs review";
        if (post.status === "published") return "Published";
        if (post.status === "canceled") return "Archived";
        if (post.status === "failed") return "Failed";
        if (post.status === "publishing") return "Publishing";
        return "Scheduled";
      }

      function getGroups(posts) {
        return {
          scheduled: posts.filter((post) => post.status === "scheduled"),
          work: posts.filter((post) => ["review", "failed", "publishing"].includes(post.status)),
          published: posts.filter((post) => post.status === "published"),
          archived: posts.filter((post) => post.status === "canceled"),
        };
      }

      function updateSummary(posts) {
        const reviewCount = posts.filter((post) => post.status === "review").length;
        const failedCount = posts.filter((post) => post.status === "failed").length;
        const publishedCount = posts.filter((post) => post.status === "published").length;
        const archivedCount = posts.filter((post) => post.status === "canceled").length;
        const scheduledCount = posts.filter((post) => post.status === "scheduled").length;
        const publishingCount = posts.filter((post) => post.status === "publishing").length;
        const groups = getGroups(posts);

        document.getElementById("summary-review-count").textContent = String(reviewCount);
        document.getElementById("summary-failed-count").textContent = String(failedCount);
        document.getElementById("summary-published-count").textContent = String(publishedCount);
        document.getElementById("summary-archived-count").textContent = String(archivedCount);
        document.getElementById("summary-scheduled-count").textContent = String(scheduledCount);
        document.getElementById("summary-publishing-count").textContent = String(publishingCount);
        document.getElementById("scheduled-count").textContent = String(scheduledCount);
        document.getElementById("tab-count-work").textContent = String(groups.work.length);
        document.getElementById("tab-count-published").textContent = String(groups.published.length);
        document.getElementById("tab-count-archived").textContent = String(groups.archived.length);
      }

      function resetComposer() {
        editingPostId = "";
        formEl.reset();
        composerTitleEl.textContent = "Draft";
        submitButtonEl.textContent = "Save to review";
        cancelEditButtonEl.hidden = true;
        syncPreview();
      }

      function openScheduledModal(post) {
        openScheduledPostId = post.id;
        scheduledModalTimeEl.textContent = formatDate(post.scheduledAt);
        scheduledModalBodyEl.textContent = post.text || "";
        scheduledModalActionsEl.innerHTML = actionButtons(post);
        scheduledModalEl.hidden = false;
      }

      function closeScheduledModal() {
        openScheduledPostId = "";
        scheduledModalEl.hidden = true;
      }

      function startEditing(post) {
        editingPostId = post.id;
        composerTitleEl.textContent = "Edit draft";
        submitButtonEl.textContent = "Update review";
        cancelEditButtonEl.hidden = false;
        textEl.value = post.text || "";
        scheduledAtEl.value = toLocalInputValue(post.scheduledAt);
        syncPreview();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      function actionButtons(post) {
        if (post.status === "review") {
          return \`
            <div class="inline-actions">
              <button class="secondary" data-action="edit" data-id="\${post.id}">Edit</button>
              <button class="primary" data-action="approve" data-id="\${post.id}">Approve</button>
              <button class="danger" data-action="cancel" data-id="\${post.id}">Archive</button>
            </div>
          \`;
        }

        if (post.status === "failed") {
          return \`
            <div class="inline-actions">
              <button class="secondary" data-action="review" data-id="\${post.id}">Move to review</button>
              <button class="secondary" data-action="publish" data-id="\${post.id}">Publish now</button>
              <button class="danger" data-action="cancel" data-id="\${post.id}">Archive</button>
            </div>
          \`;
        }

        if (post.status === "published" || post.status === "canceled") {
          return \`
            <div class="inline-actions">
              <button class="ghost-button" data-action="delete" data-id="\${post.id}">Delete permanently</button>
            </div>
          \`;
        }

        return "";
      }

      function renderScheduled(posts) {
        if (!posts.length) {
          scheduledListEl.innerHTML = '<div class="empty-state">No approved posts in the schedule.</div>';
          return;
        }

        scheduledListEl.innerHTML = posts
          .map((post) => \`
            <article class="scheduled-card" data-open-scheduled="\${post.id}" tabindex="0" role="button" aria-label="Open scheduled post">
              <div class="scheduled-meta">
                <div class="scheduled-time">\${escapeHtml(formatDate(post.scheduledAt))}</div>
                <div class="scheduled-snippet">\${escapeHtml(post.text)}</div>
              </div>
              <div class="scheduled-actions">
                <button class="secondary" data-action="review" data-id="\${post.id}">Move to review</button>
                <button class="secondary" data-action="publish" data-id="\${post.id}">Publish now</button>
                <button class="danger" data-action="cancel" data-id="\${post.id}">Archive</button>
              </div>
            </article>
          \`)
          .join("");
      }

      function renderEmptyState(tab) {
        const copy = {
          work: "No drafts, failures, or in-flight posts right now.",
          published: "Nothing has been published yet.",
          archived: "No archived posts yet.",
        };

        return \`<div class="empty-state">\${copy[tab] || "Nothing here yet."}</div>\`;
      }

      function renderLibrary(posts) {
        const groups = getGroups(posts);
        const visiblePosts = groups[activeTab] || [];

        if (!visiblePosts.length) {
          listEl.innerHTML = renderEmptyState(activeTab);
          return;
        }

        listEl.innerHTML = visiblePosts
          .map((post) => \`
            <article class="post-card">
              <div class="post-topline">
                <div class="post-head">
                  <strong>\${timingLabel(post)}</strong>
                  <div class="meta-line">\${escapeHtml(formatDate(post.scheduledAt))}</div>
                </div>
                <div class="chip \${post.status}">\${escapeHtml(statusLabel(post.status))}</div>
              </div>

              <pre class="post-body">\${escapeHtml(post.text)}</pre>

              <div class="stats-row">
                <div class="stat-block">
                  <div class="stat-label">Attempts</div>
                  <div class="stat-value mono">\${post.attemptCount || 0}</div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">Updated</div>
                  <div class="stat-value" style="font-size:0.95rem; letter-spacing:-0.01em;">\${escapeHtml(formatDate(post.updatedAt))}</div>
                </div>
                <div class="stat-block">
                  <div class="stat-label">Post URN</div>
                  <div class="stat-value mono" style="font-size:0.95rem; letter-spacing:-0.01em;">\${escapeHtml(post.linkedinPostUrn || "n/a")}</div>
                </div>
              </div>

              \${post.lastError ? \`<div class="error-box">Error: \${escapeHtml(post.lastError)}</div>\` : ""}
              \${actionButtons(post)}
            </article>
          \`)
          .join("");
      }

      function renderPosts(posts) {
        postsCache = posts;
        updateSummary(posts);
        renderScheduled(getGroups(posts).scheduled);
        renderLibrary(posts);
      }

      async function requestJson(url, options) {
        const response = await fetch(url, options);
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload.error || "Request failed.");
        }
        return payload;
      }

      async function loadPosts() {
        const payload = await requestJson(\`\${apiBase}/api/posts\`);
        renderPosts(payload.posts || []);
      }

      formEl.addEventListener("submit", async (event) => {
        event.preventDefault();
        const text = textEl.value;
        const scheduledAtRaw = scheduledAtEl.value;
        const scheduledAt = scheduledAtRaw ? new Date(scheduledAtRaw).toISOString() : "";

        try {
          if (editingPostId) {
            await requestJson(\`\${apiBase}/api/posts/\${editingPostId}\`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ text, scheduledAt }),
            });
            showFlash("Review draft updated.", "success");
          } else {
            await requestJson(\`\${apiBase}/api/posts\`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ text, scheduledAt, status: "review" }),
            });
            showFlash("Saved to review. Nothing publishes until you approve it.", "success");
          }

          resetComposer();
          await loadPosts();
        } catch (error) {
          showFlash(error.message, "error");
        }
      });

      refreshButtonEl.addEventListener("click", async () => {
        try {
          await loadPosts();
          showFlash("Post list refreshed.", "success");
        } catch (error) {
          showFlash(error.message, "error");
        }
      });

      function findActionButton(target) {
        return target.closest("button[data-action]");
      }

      async function handlePostAction(button) {
        const action = button.dataset.action;
        const id = button.dataset.id;

        if (action === "edit") {
          const post = postsCache.find((candidate) => candidate.id === id);
          if (!post) return;
          startEditing(post);
          showFlash("Editing review draft.", "success");
          return;
        }

        try {
          if (action === "delete") {
            await requestJson(\`\${apiBase}/api/posts/\${id}\`, { method: "DELETE" });
            showFlash("Post deleted permanently.", "success");
          } else {
            await requestJson(\`\${apiBase}/api/posts/\${id}/\${action}\`, { method: "POST" });
            const messages = {
              approve: "Post approved and moved into the schedule.",
              review: "Post moved back to review.",
              publish: "Publish started.",
              cancel: "Post moved to archive.",
            };
            showFlash(messages[action] || "Post updated.", "success");
          }

          if (editingPostId === id) {
            resetComposer();
          }
          if (openScheduledPostId === id) {
            closeScheduledModal();
          }
          await loadPosts();
        } catch (error) {
          showFlash(error.message, "error");
        }
      }

      listEl.addEventListener("click", async (event) => {
        const button = findActionButton(event.target);
        if (!button) return;
        await handlePostAction(button);
      });

      scheduledListEl.addEventListener("click", async (event) => {
        const button = findActionButton(event.target);
        if (button) {
          await handlePostAction(button);
          return;
        }

        const card = event.target.closest("[data-open-scheduled]");
        if (!card) return;
        const post = postsCache.find((candidate) => candidate.id === card.dataset.openScheduled);
        if (!post) return;
        openScheduledModal(post);
      });

      scheduledListEl.addEventListener("keydown", (event) => {
        if (event.target.closest("button[data-action]")) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        const card = event.target.closest("[data-open-scheduled]");
        if (!card) return;
        event.preventDefault();
        const post = postsCache.find((candidate) => candidate.id === card.dataset.openScheduled);
        if (!post) return;
        openScheduledModal(post);
      });

      cancelEditButtonEl.addEventListener("click", () => {
        resetComposer();
        showFlash("Stopped editing.", "success");
      });

      scheduledModalCloseEl.addEventListener("click", closeScheduledModal);

      scheduledModalEl.addEventListener("click", (event) => {
        if (event.target === scheduledModalEl) {
          closeScheduledModal();
        }
      });

      scheduledModalActionsEl.addEventListener("click", async (event) => {
        const button = findActionButton(event.target);
        if (!button) return;
        await handlePostAction(button);
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !scheduledModalEl.hidden) {
          closeScheduledModal();
        }
      });

      tabEls.forEach((tabEl) => {
        tabEl.addEventListener("click", () => {
          activeTab = tabEl.dataset.tab;
          tabEls.forEach((candidate) => candidate.classList.toggle("active", candidate === tabEl));
          renderLibrary(postsCache);
        });
      });

      textEl.addEventListener("input", syncPreview);
      scheduledAtEl.addEventListener("input", syncPreview);

      syncPreview();
      loadPosts().catch((error) => showFlash(error.message, "error"));
      setInterval(() => {
        loadPosts().catch(() => {});
      }, 10000);
    </script>
  </body>
</html>`;
}
