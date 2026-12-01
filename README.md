# Ruhlin Applications

A home for small, self-contained web apps — each one lives in its own folder.

## Apps

- [`up-the-river/`](./up-the-river) — Score-keeping app for *Up the River, Down the River* (a.k.a. Oh Hell). Track players, bids, tricks won, and running totals across a full round. Live at [joshruhlin-cyber.github.io/Ruhlin-applications/up-the-river/](https://joshruhlin-cyber.github.io/Ruhlin-applications/up-the-river/) — see [`up-the-river/README.md`](./up-the-river/README.md) for the separate live-shared Claude artifact link and how the two deployments differ.
- [`qwirkle/`](./qwirkle) — Live multiplayer scorekeeper for *Qwirkle*. Everyone joins from their own phone with a code or QR code, waits in a lobby, then scores their own moves on a shared, animated leaderboard. It has a stepper that starts at 2, a QWIRKLE (12) button, and swap and went-out (+6) buttons. Uses Supabase (see [`qwirkle/README.md`](./qwirkle/README.md) for the one-time setup).
- [`step-squad/`](./step-squad) — Social step-count feed for friends and family. Steps sync from Apple Health through an iOS Shortcut, with squads, a live leaderboard, milestones, and cheers. Backed by Supabase; try `?demo=1`.
