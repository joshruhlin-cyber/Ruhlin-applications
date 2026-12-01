# Qwirkle — Live Scorekeeper

A single self-contained `index.html` (no build step, no dependencies) for scoring
the tile game Qwirkle move by move, with a live leaderboard.

Once merged to `main`, GitHub Pages serves it at
**https://joshruhlin-cyber.github.io/Ruhlin-applications/qwirkle/**

## How scoring works in the app

- Each move starts at **2**, the smallest score a placement can earn
  (any line you form has at least 2 tiles).
- **− / +** buttons tick the score down or up. Press and hold to repeat.
  You can also tap the big number and type it.
- **QWIRKLE!** sets the move to **12** (6 tiles + 6 bonus). Then you can
  use + for any other lines that move scored. Tap it again for a double Qwirkle (+12 more).
- **Swapped tiles (0)** logs a 0-point turn for a player who traded tiles instead of playing.
- **Went out +6** adds the bonus for the first player to empty their hand and ends the game.
- Turns rotate automatically. Use "Not X?" or tap a player on the leaderboard
  to change whose turn it is.
- **Undo last turn** puts that move back in the scorer so you can fix it.
  Tap any move in the turn log to edit or delete it.

## Architecture

Same pattern as [`up-the-river/`](../up-the-river):

- In a plain browser, state is saved to `localStorage`, so a refresh doesn't lose the game.
- When published as a Claude artifact with `db` + `user` capabilities, the whole
  game state syncs to the shared db document `game/state`. The owner gets the full UI.
  Everyone else gets a read-only live view. It shows whose turn it is and the score
  being counted for the current move, updating as the host taps. New turns pop in on
  the leaderboard, and Qwirkles get a celebration. The host ignores echoes of its own
  writes, so a snapshot never overwrites what the host is in the middle of entering.
- To publish as an artifact, strip the outer `<!doctype>/<html>/<head>/<body>`
  wrapper, as described in `up-the-river/README.md`.
