# Qwirkle — Live Scorekeeper

Everyone at the table opens the link on their own phone, types their name, and joins a lobby.
Once everyone is in, anyone taps **Start the game**. Every phone then switches to the live scoring page.

Live at **https://joshruhlin-cyber.github.io/Ruhlin-applications/qwirkle/**.
To change that address (for example, to remove your name from it), see
[Links and your name](../README.md#links-and-your-name) in the main README.

## One-time setup (online play)

Online play uses the same Supabase project as Step Squad (`config.js` is already filled in).
Before the first game:

1. Open the Supabase project → **SQL Editor** (left sidebar, `>_` icon), or go straight to
   https://supabase.com/dashboard/project/fbfvkxmxjchkrmwmgchj/sql/new
2. Paste in all of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**. Supabase warns about
   "destructive operations". That's the `drop policy if exists` line and the 30-day cleanup of old games,
   both only in the Qwirkle table, so click **Run query**. Expect "Success. No rows returned."

✅ Done on the Step Squad project.

Free Supabase projects **pause after about a week of no use**. If games suddenly won't create or join,
open the Supabase dashboard and click **Restore project**. The URL and key stay the same, so nothing in the app changes.

That adds one table (`qwirkle_games`) and two functions. It doesn't touch any Step Squad tables.
Until it's run, "Create a new game" shows an error. If `config.js` is blank or Supabase can't load,
the app falls back to **single-phone mode**: add everyone in the lobby and pass the phone around.

## How a game works

1. **Create**: one person enters their name and taps *Create a new game*. They get a 5-letter code,
   a QR code, and a share link (`…/qwirkle/?g=CODE`).
2. **Join**: everyone else opens the link or scans the QR code (or types the code) and enters their name.
   They appear in everyone's lobby live. Someone without a phone can be added from any phone.
   Use the **▲▼** arrows to put players in the order you're sitting. Turns go around in that order.
3. **Start**: anyone in the game taps *Start the game*, and all phones move to the game.
4. **Who goes first?**: at the start of every game, all phones show everyone's names. Tap whoever can play
   the most tiles (ties go to the oldest player). Turns then go around in seat order from that person.
5. **Score**: on your turn, your phone shows the scorer and buzzes. Everyone else sees
   "Sam is up — counting 7…", and the number updates as you tap.
   - Each move starts at **2**. Use **− / +** (hold to repeat), or tap the number to type it.
   - The **Add to score** button sits right under the number, so it's + + + then Add.
   - **QWIRKLE!** (below Add) sets the move to **12**. Use + for any other lines that move scored. Tap again for a double (+12).
   - **Swapped tiles (0)** logs a 0-point turn.
   - **Went out +6** adds the bonus for emptying your hand and ends the game with a winner screen.
   - If someone's phone is asleep, another player can tap *Enter Sam's score from this phone*.
6. The leaderboard re-ranks with animation after each move. Qwirkles pop up on every phone.
   **Undo last turn** and tapping a move in the turn log work from any player's phone.
7. **New game, same players**: tap **↺ New game** at the top at any time, or **Play again** on the winner screen.
   Every phone goes back to the lobby with the same players and the same link, so nobody has to rejoin.
   Reorder seats if needed, then Start and pick who goes first.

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
