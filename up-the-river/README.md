# Up the River, Down the River — Scorekeeper

A single self-contained `index.html` (no build step, no dependencies) for scoring
the bidding trick-taking card game "Up the River, Down the River" (a.k.a. Oh Hell).

## Where to use it

There are **two separate deployments** of the same app, for two different use cases.
They are not connected — scores entered in one do not appear in the other.

1. **Public website** — for anyone to run their own independent game:
   **https://joshruhlin-cyber.github.io/Ruhlin-applications/up-the-river/**
   (note the capital "R" in `Ruhlin-applications` — GitHub Pages URLs are
   case-sensitive and the repo was renamed from lowercase at some point; the
   lowercase URL 404s even though `git clone`/`git push` redirect it fine).
   Anyone who opens this link gets a fully independent game. Scores are saved
   to that browser's local storage only — nothing syncs between devices or
   people here.

2. **Claude artifact (live-shared) link** — for Josh to run a game that a group
   can watch update live, read-only:
   https://claude.ai/code/artifact/0fff0ce7-42a8-4e0e-bc97-a37484e5b163
   Only works for Josh (the artifact owner) as the editor. Anyone Josh shares
   the link with (via the artifact's own Share menu) sees an automatically-
   updating read-only view — current round, bids, trump, scoreboard — but
   cannot enter scores themselves. They must be signed into a Claude account
   to view it at all (a platform requirement, not something this app controls).

## Features

- Configurable players, round sequence (pick both the peak hand size **and**
  the lowest deal you go down to — e.g. "9 down to 3" deals 9,8,7,6,5,4,3,4,5,6,7,8,9),
  and starting dealer.
- Four scoring modes (0 on a miss / tricks-won on a miss / lose-per-trick-off
  penalty / hybrid penalty-under-tricks-over), each with a live example preview
  and an in-game "📖 How scoring works" cheat sheet.
- Per-round bid entry, then tricks-won entry, with a running scoreboard you can
  click into to edit or delete a past round.
- "🔊 Speak Scores" reads the current standings aloud via the browser's
  built-in Web Speech API (works on iOS Safari; no capability/account needed).
- Tab moves between fields natively; Enter also jumps to the next field, and
  every numeric field selects its contents on both focus AND click (tapping a
  field that's already focused doesn't re-fire `focus` in real browsers, so
  `click` is needed too, or a second digit appends instead of replacing).

## Architecture notes (for whoever picks this up next)

The single `index.html` detects its own runtime and adapts:

- If `window.claude` doesn't exist (plain browser, e.g. GitHub Pages) →
  behaves exactly like a normal single-device app, state in `localStorage`.
- If published as a Claude artifact with `db` + `user` capabilities declared
  → the whole game `state` object syncs to/from a single shared db document at
  `game/state`, via `onSnapshot` (live, not polled). `user.isOwner()` decides
  whether a given viewer gets the full editable UI or a stripped-down
  read-only one (`renderRoundPanelReadOnly`, `renderScoreboard(false)`).
  Writes are debounced ~600ms (`pushLive()`) so per-keystroke typing doesn't
  spam the database.
- The GitHub Pages copy and the Claude artifact copy are generated from the
  **same file** (`up-the-river/index.html`). The artifact version is produced
  by stripping the outer `<!doctype>/<html>/<head>/<body>` wrapper (Claude's
  Artifact tool adds its own) — see the publish steps below. There is no
  build tool; this strip is done by hand (well, by Claude) each time.

## Updating the live artifact after a code change

The GitHub repo is the source of truth. After pushing a change to
`up-the-river/index.html` on `main`, the Claude artifact needs a **separate**
republish — pushing to GitHub does not update it automatically:

1. Take the current `up-the-river/index.html`, strip the `<!doctype html>`,
   `<html>`, `<head>...</head>`, `<body>`, `</body>`, `</html>` wrapper lines,
   keeping the `<title>` and `<style>` at the top of what remains.
2. Publish that stripped file with the Artifact tool, passing the existing
   artifact's `url` (`https://claude.ai/code/artifact/0fff0ce7-42a8-4e0e-bc97-a37484e5b163`)
   so it updates in place rather than creating a new artifact. Omit
   `capabilities` on a routine update — it carries the `db`/`user` declaration
   forward automatically; only pass it again if deliberately changing what's
   declared.

GitHub Pages, by contrast, redeploys automatically on every push to `main` —
no separate step needed for that one.
