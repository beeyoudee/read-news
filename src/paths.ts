import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Repo root, resolved from this file so scripts work from any working directory. */
export const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DATA_DIR = join(PROJECT_ROOT, "data");
export const DB_PATH = join(DATA_DIR, "news.db");
