import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { DATA_DIR, DB_PATH } from "./paths.js";

/** Single-user for now; every table carries ownerId so more users can be added later. */
export const DEFAULT_OWNER = "ben";

export interface ItemRow {
  id: number;
  ownerId: string;
  sourceName: string;
  desk: string;
  title: string;
  link: string;
  publishedAt: string | null;
  summary: string | null;
  fetchedAt: string;
}

export type NewItem = Omit<ItemRow, "id" | "ownerId">;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  ownerId     TEXT NOT NULL DEFAULT '${DEFAULT_OWNER}',
  sourceName  TEXT NOT NULL,
  desk        TEXT NOT NULL,
  title       TEXT NOT NULL,
  link        TEXT NOT NULL,
  publishedAt TEXT,            -- ISO 8601 UTC, NULL when the feed gives no usable date
  summary     TEXT,
  fetchedAt   TEXT NOT NULL,   -- ISO 8601 UTC, when this item was first saved
  UNIQUE (ownerId, link)
);
CREATE INDEX IF NOT EXISTS items_owner_time
  ON items (ownerId, publishedAt, fetchedAt);
`;

export function openDb(): Database.Database {
  mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(SCHEMA);
  return db;
}

/** Inserts items, skipping any whose link is already stored. Returns how many were new. */
export function insertItems(db: Database.Database, items: NewItem[], ownerId = DEFAULT_OWNER): number {
  const stmt = db.prepare(`
    INSERT INTO items (ownerId, sourceName, desk, title, link, publishedAt, summary, fetchedAt)
    VALUES (@ownerId, @sourceName, @desk, @title, @link, @publishedAt, @summary, @fetchedAt)
    ON CONFLICT (ownerId, link) DO NOTHING
  `);
  const insertAll = db.transaction((rows: NewItem[]) => {
    let added = 0;
    for (const row of rows) added += stmt.run({ ...row, ownerId }).changes;
    return added;
  });
  return insertAll(items);
}

/**
 * Items from the last `hours` hours, newest first. Items with no publish date
 * fall back to when we first fetched them.
 */
export function recentItems(db: Database.Database, hours: number, ownerId = DEFAULT_OWNER): ItemRow[] {
  const since = new Date(Date.now() - hours * 3600_000).toISOString();
  return db
    .prepare(
      `SELECT * FROM items
       WHERE ownerId = ? AND COALESCE(publishedAt, fetchedAt) >= ?
       ORDER BY COALESCE(publishedAt, fetchedAt) DESC`,
    )
    // better-sqlite3 returns unknown[]; the SELECT * columns match ItemRow (see SCHEMA).
    .all(ownerId, since) as ItemRow[];
}
