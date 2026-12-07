import { createServer } from "node:http";
import { openDb, recentItems, type ItemRow } from "./db.js";
import { deskOrder, loadSources } from "./sources.js";

const PORT = Number(process.env.PORT ?? 3000);
const HOST = "127.0.0.1"; // this Mac only
const WINDOW_HOURS = 24;
const TIME_ZONE = "America/New_York";

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Only http(s) links are rendered as links, so a feed can't inject javascript: URLs. */
function safeHref(link: string): string | null {
  try {
    const url = new URL(link);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null; // not a valid absolute URL: show the title without a link
  }
}

function renderItem(item: ItemRow): string {
  const when = new Date(item.publishedAt ?? item.fetchedAt);
  const href = safeHref(item.link);
  const title = escapeHtml(item.title);
  const titleHtml = href ? `<a href="${escapeHtml(href)}">${title}</a>` : title;
  const undated = item.publishedAt ? "" : " (fetched)";
  return `<li>${titleHtml}<br><small>${escapeHtml(item.sourceName)} · <time datetime="${when.toISOString()}">${timeFormat.format(when)}${undated}</time></small></li>`;
}

function renderPage(items: ItemRow[], desks: string[]): string {
  const byDesk = new Map<string, ItemRow[]>();
  for (const item of items) {
    const list = byDesk.get(item.desk) ?? [];
    list.push(item);
    byDesk.set(item.desk, list);
  }
  // Desks from sources.json first, then any desk only present in old data.
  const order = [...desks, ...[...byDesk.keys()].filter((d) => !desks.includes(d))];

  const sections = order
    .map((desk) => {
      const list = byDesk.get(desk);
      const body = list ? `<ul>${list.map(renderItem).join("\n")}</ul>` : "<p><small>Nothing in the last 24 hours.</small></p>";
      return `<section><h2>${escapeHtml(desk)} <small>(${list?.length ?? 0})</small></h2>${body}</section>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>read-news</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 46rem; margin: 2rem auto; padding: 0 1rem; line-height: 1.4; }
  li { margin-bottom: 0.6rem; }
  small { color: #666; }
</style>
</head>
<body>
<h1>News — last ${WINDOW_HOURS} hours</h1>
<p><small>${items.length} items · newest first · page built ${escapeHtml(timeFormat.format(new Date()))}</small></p>
${sections}
</body>
</html>`;
}

const sources = loadSources();
const desks = deskOrder(sources);
const db = openDb();

const server = createServer((req, res) => {
  if (req.method !== "GET" || (req.url !== "/" && req.url !== "/index.html")) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    return;
  }
  try {
    const html = renderPage(recentItems(db, WINDOW_HOURS), desks);
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(html);
  } catch (err: unknown) {
    console.error("Failed to render page:", err);
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end("Server error — see the terminal.");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`read-news is running: open http://localhost:${PORT} in your browser. Press Ctrl+C to stop.`);
});
