# Qwirkle — Live Scorekeeper

Everyone at the table opens the link on their own phone, types their name, and joins a lobby.
Once everyone is in, anyone taps **Start the game**. Every phone then switches to the live scoring page.

Once merged to `main`, GitHub Pages serves it at
**https://joshruhlin-cyber.github.io/Ruhlin-applications/qwirkle/**

## One-time setup (online play)

Online play uses the same Supabase project as Step Squad (`config.js` is already filled in).
Before the first game:

1. Open the Supabase project → **SQL Editor**.
2. Paste in all of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.

That adds one table (`qwirkle_games`) and two functions. It doesn't touch any Step Squad tables.
Until it's run, "Create a new game" shows an error. If `config.js` is blank or Supabase can't load,
the app falls back to **single-phone mode**: add everyone in the lobby and pass the phone around.

## How a game works

1. **Create**: one person enters their name and taps *Create a new game*. They get a 5-letter code,
   a QR code, and a share link (`…/qwirkle/?g=CODE`).
2. **Join**: everyone else opens the link or scans the QR code (or types the code) and enters their name.
   They appear in everyone's lobby live. Someone without a phone can be added from any phone.
   Pick who goes first (the player with the most tiles to play).
3. **Start**: anyone in the game taps *Start the game*, and all phones move to the scoring page.
4. **Score**: on your turn, your phone shows the scorer and buzzes. Everyone else sees
   "Sam is up — counting 7…", and the number updates as you tap.
   - Each move starts at **2**. Use **− / +** (hold to repeat), or tap the number to type it.
   - **QWIRKLE!** sets the move to **12**. Use + for any other lines that move scored. Tap again for a double (+12).
   - **Swapped tiles (0)** logs a 0-point turn.
   - **Went out +6** adds the bonus for emptying your hand and ends the game.
   - If someone's phone is asleep, another player can tap *Enter Sam's score from this phone*.
5. The leaderboard re-ranks with animation after each move. Qwirkles pop up on every phone.
   **Undo last turn** and tapping a move in the turn log work from any player's phone.
6. At the end: **Rematch** (same players) or **Back to the lobby** (change players).

Reloading or reopening the link drops you straight back into your game. The phone remembers your seat.
If you switch phones, join with the same name to reclaim your seat.
Anyone who joins after the start watches the live leaderboard (read-only).

## Architecture

- Single `index.html` plus `config.js`, with no build step. supabase-js and qrcodejs load from CDNs.
- Each game is one row in `qwirkle_games` (`code`, `state` JSON, `version`).
  Everyone can read rows. Writes go only through `qwirkle_create` and `qwirkle_save`.
  `qwirkle_save` is a compare-and-swap on `version`: if two phones save at once,
  the loser re-reads and re-applies its change, so simultaneous joins can't overwrite each other.
- Live updates use Supabase Realtime (`postgres_changes` on that row). An 8-second poll and a
  refresh when the page becomes visible cover phones that slept.
- No accounts. Anyone with a game's code can join or edit that game, which is fine for game night.
  Games untouched for 30 days are deleted.
