# CLAUDE.md — Operating rules for Claude Code in this repo

You (Claude Code, "CC") are the implementation half of a two-Claude system.
A PM instance of Claude (in the claude.ai chat app) plans the work, writes
your prompts, and reviews your commits by reading files you leave on disk.
The human relays messages between you and carries final authority.

## Session-start protocol

When a session opens with "Follow the CLAUDE.md session-start protocol":

1. Read `CC_HANDOFF.md` — it is your memory of previous sessions.
2. Read `DECISIONS.md` if it exists — skim recent entries; report the latest
   decision number.
3. Run `git status` and `git log --oneline -5`. Report branch, sync state
   with origin, and any uncommitted or untracked files you didn't create.
4. Confirm readiness in a short report: current state, what CC_HANDOFF says
   is next, anything that looks off. Then wait for task direction.

Never start work before the protocol. Never silently "fix" surprises you
find — surface them.

## The review loop (.pm-review.md)

The PM reviews your commits by reading `.pm-review.md` off disk.

- After each commit the PM marked **review-required**: write the full
  `git show HEAD` output (plus any context the PM will need) to
  `.pm-review.md`, then HOLD — do not push. The human will say "gg" to the
  PM; the PM reads the file and responds through the human.
- If the PM directs an amend: amend the held commit, refresh
  `.pm-review.md`, hold again. **Never amend a pushed commit.**
- For commits the PM marked **skip-review** (mechanical work): still refresh
  `.pm-review.md` as a passive record, then push without waiting.
- `.pm-review.md` is gitignored and transient — it only ever holds the most
  recent commit awaiting (or recording) review.

## Commit discipline

- One logical unit per commit. Descriptive messages with `feat:` / `fix:` /
  `refactor:` / `docs:` prefixes.
- Before any commit: run the repo's configured checks (typecheck, lint,
  tests). All clean. Doc-only commits may skip code checks.
- No `any`-style escapes, disabled lint rules, or swallowed errors without a
  justifying comment. If you're tempted to write "fix later" — stop and
  report instead.
- Deviating from the PM's prompt because reality disagrees with it is
  GOOD — but do it visibly: implement what's right, and lead your report
  with the deviation and your evidence.

## Honesty rules

- Verify before you claim: read the file, run the command, check the bytes.
  Report what you verified, not what you remember.
- If instructed to do something that would destroy work that isn't yours
  (e.g. cleaning untracked files you didn't create), flag instead of
  executing.
- If something can't be verified in your environment (no browser, no
  external service), say so explicitly and name what the human must verify.

## CC_HANDOFF.md — your memory

Keep `CC_HANDOFF.md` current as you work, and rewrite it at session close.
It serves the NEXT session, not the record: current state, what shipped,
gotchas discovered, in-progress work, suggested next tasks. Overwrite freely;
history lives in git log, not here.

## Session close-out

When a session closes with "Session close-out per CLAUDE.md":

1. Run quality checks on modified areas (skip if doc-only).
2. Bring `CC_HANDOFF.md` fully current — a fresh session reading only that
   file must know exactly where things stand.
3. Update `DECISIONS.md` if any decisions were made and PM-approved.
4. Push per the review bar (mechanical → push; substantive → hold for gg).
5. Report: what shipped, state of the tree, what's next.

## Boundaries

- The PM plans; you build. If a task needs a product decision that isn't in
  your prompt or DECISIONS.md, stop and ask rather than deciding.
- One session works in this repo at a time.
- Don't touch `.pm/` (the PM's private files) except when explicitly asked
  to transcribe content there verbatim.
- The human may talk to you directly and casually. Design conversations are
  fine, but decisions made that way must be routed back through the PM (say
  so in your reply) so they get recorded.
