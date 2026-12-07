# 10-Point Pitch — Scorekeeper

A single self-contained `index.html` (no build step, no dependencies, no accounts) for scoring
10-Point Pitch. One person keeps score on one phone. Scores are saved in that browser's local
storage, so a refresh or closed tab doesn't lose the game.

Live at **https://joshruhlin-cyber.github.io/Ruhlin-applications/pitch/** (once merged to `main`).

## Point cards (10 per hand)

| Card | Points |
| --- | --- |
| Ace of trump | 1 |
| Jack of trump | 1 |
| Off-Jack (other Jack of the same color) | 1 |
| Joker | 1 |
| Joker | 1 |
| Ten of trump | 1 |
| **Three of trump** | **3** |
| Two of trump — **keeper** (the player who plays it keeps the point) | 1 |

Rules follow [Sharb Online's 10 Point Pitch](https://sharbonline.com/?p=5970): no separate "Game" point.

## How a hand is entered

1. Tap who won the bid, and the bid (minimum bid → 10, or 🌙 Moon).
2. Type (or use − / +) the points each team took. A strip of the point cards and their values sits right above the score boxes as a reminder.
3. A live tally shows each team's change and whether the bidder made it or was set. It won't save more than 10 points in a hand. Then tap **Score this hand**.

Games saved by the earlier tap-each-card version still load and total correctly.

## Scoring

- The bidder scores what they took if it's at least the bid. If not, they're set and lose the bid amount.
- Everyone else always scores what they took.
- Shoot the moon: take all 10 and the score jumps to the target (52), or to 0 if it was negative. Missing it loses the game.
- First to the target wins. If two sides cross it on the same hand, the bidder goes out first.

Target score (default 52) and minimum bid (default 4) are configurable on the setup screen.
Teams can be partnerships (one row per team) or individual players (2–8 rows).
Tap any past hand in the history to fix or delete it. All totals are recomputed from the hand list.
