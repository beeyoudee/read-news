import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PROJECT_ROOT } from "./paths.js";

export interface Source {
  name: string;
  desk: string;
  feedUrl: string;
}

function isSource(value: unknown): value is Source {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.name === "string" && typeof v.desk === "string" && typeof v.feedUrl === "string";
}

/** Reads sources.json and checks every entry has name, desk and feedUrl. */
export function loadSources(): Source[] {
  const raw: unknown = JSON.parse(readFileSync(join(PROJECT_ROOT, "sources.json"), "utf8"));
  if (!Array.isArray(raw)) throw new Error("sources.json must be a JSON array");
  return raw.map((entry, i) => {
    if (!isSource(entry)) {
      throw new Error(`sources.json entry #${i + 1} needs string fields name, desk, feedUrl`);
    }
    return entry;
  });
}

/** Desks in the order they first appear in sources.json (used to order the page). */
export function deskOrder(sources: Source[]): string[] {
  return [...new Set(sources.map((s) => s.desk))];
}
