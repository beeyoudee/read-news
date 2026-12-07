# CC_HANDOFF — Claude Code's memory between sessions

## Current state

- Branch main, 5 commits ahead of origin, NOT pushed — held for PM review
  (see `.pm-review.md`). Never amend once pushed.
- Step 1 is built: `npm run fetch` (15 RSS feeds → data/news.db),
  `npm run serve` (http://localhost:3000, last 24h by desk),
  `npm run schedule:on|off|status` (hourly launchd agent
  `com.readnews.fetch`). Checks: `npm run check` (typecheck + lint; no tests).

## Last session shipped

- chore scaffold, feat fetch, feat serve, feat launchd schedule, docs
  (CLAUDE.md overview/how-to-run, README plain steps, DECISIONS D-1, BACKLOG).
- Verified: real fetch of all 15 feeds OK (309 items); second run 0 new
  (de-dupe works); two bogus feeds failed with one-line logs while the rest
  succeeded; page rendered in the browser; fetch works under a bare
  launchd-like env; generated plist passes `plutil -lint`.

## Gotchas / things the next session must know

- TypeScript pinned ~6.0.3: typescript-eslint 8.74 peer range is <6.1.
- npm resolved ESLint 9 (not 10) — fine.
- launchd agent was NOT installed by CC (it's persistent system config;
  Ben turns it on). Untested end-to-end: macOS may block a launchd job from
  reading ~/Dropbox. Ask Ben for `npm run schedule:status` output.
- Item time on the page = publishedAt, or fetchedAt when the feed has none.
- `.gitignore` had uncommitted human edits at session start (extra
  `.pm-review.md`, `.pm/PM_HANDOFF` lines, redundant but harmless); they were
  committed with the scaffold, plus `data/`.

## In progress

- Nothing; waiting for PM review of the held commits.

## Suggested next tasks

- After push: Ben runs the hourly job ~1 week, then PM reviews volume,
  duplicates, and local coverage.
