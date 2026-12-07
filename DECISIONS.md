# DECISIONS

Numbered record of choices that resolved real alternatives. Newest at bottom.

## D-1 — Stack: Node + TypeScript, SQLite, local web server (2026-12-06)

**Decision:** Node + TypeScript; SQLite via better-sqlite3; rss-parser for
feeds; a tiny local web server rendering plain HTML. Runs on Ben's Mac only.

**Why:** Ben knows HTML/CSS and the app will be web-based, so one language
(JS/TS) from server to page keeps it approachable. SQLite is a single local
file with nothing to run or host.

**Rejected:** Python (a second language next to the web front end Ben
already reads); a hosted service (unneeded cost and setup for a single-user
app on one Mac).
