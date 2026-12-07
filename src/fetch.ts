import Parser from "rss-parser";
import { insertItems, openDb, type NewItem } from "./db.js";
import { loadSources, type Source } from "./sources.js";

const TIMEOUT_MS = 20_000;
const SUMMARY_MAX = 500;
// Some news sites reject requests without a browser-like User-Agent.
const USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) read-news/0.1 (personal RSS reader)";

const parser = new Parser();

type FeedItem = Parser.Item & { summary?: string };

function toIsoDate(value: string | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function cleanSummary(item: FeedItem): string | null {
  const text = (item.contentSnippet ?? item.summary ?? "").replace(/\s+/g, " ").trim();
  if (!text) return null;
  return text.length > SUMMARY_MAX ? `${text.slice(0, SUMMARY_MAX - 1)}…` : text;
}

async function fetchFeed(source: Source): Promise<NewItem[]> {
  const res = await fetch(source.feedUrl, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  const feed = await parser.parseString(await res.text());
  const fetchedAt = new Date().toISOString();

  const items: NewItem[] = [];
  for (const item of feed.items as FeedItem[]) {
    const link = item.link?.trim();
    const title = item.title?.replace(/\s+/g, " ").trim();
    if (!link || !title) continue; // nothing to show or link to
    items.push({
      sourceName: source.name,
      desk: source.desk,
      title,
      link,
      publishedAt: toIsoDate(item.isoDate ?? item.pubDate),
      summary: cleanSummary(item),
      fetchedAt,
    });
  }
  return items;
}

/** One-line error text for the log (XML parser errors span several lines). */
function describeError(err: unknown): string {
  let text = String(err);
  if (err instanceof Error) {
    const cause = err.cause instanceof Error ? ` (${err.cause.message})` : "";
    text = `${err.message}${cause}`;
  }
  return text.replace(/\s+/g, " ").trim();
}

async function main(): Promise<void> {
  const sources = loadSources();
  const db = openDb();
  const started = new Date();
  console.log(`[${started.toISOString()}] Fetching ${sources.length} feeds…`);

  // Every feed runs independently: one failure is logged and the rest carry on.
  const results = await Promise.allSettled(sources.map((s) => fetchFeed(s)));

  let failures = 0;
  let totalNew = 0;
  results.forEach((result, i) => {
    const source = sources[i];
    if (!source) return;
    if (result.status === "rejected") {
      failures++;
      console.error(`  FAIL  ${source.name} — ${describeError(result.reason)}  (${source.feedUrl})`);
      return;
    }
    const added = insertItems(db, result.value);
    totalNew += added;
    console.log(`  ok    ${source.name} — ${result.value.length} in feed, ${added} new`);
  });

  db.close();
  const secs = ((Date.now() - started.getTime()) / 1000).toFixed(1);
  console.log(`Done in ${secs}s: ${totalNew} new items, ${failures} of ${sources.length} feeds failed.`);
  // Partial failure is normal (a site can be down); exit non-zero only if everything failed.
  if (failures === sources.length) process.exitCode = 1;
}

main().catch((err: unknown) => {
  console.error(`Fetch aborted: ${describeError(err)}`);
  process.exitCode = 1;
});
