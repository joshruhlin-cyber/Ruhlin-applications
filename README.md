# Ruhlin Applications

A home for small, self-contained web apps — each one lives in its own folder.

## Apps

- [`up-the-river/`](./up-the-river) — Score-keeping app for *Up the River, Down the River* (a.k.a. Oh Hell). Track players, bids, tricks won, and running totals across a full round. Live at [joshruhlin-cyber.github.io/Ruhlin-applications/up-the-river/](https://joshruhlin-cyber.github.io/Ruhlin-applications/up-the-river/) — see [`up-the-river/README.md`](./up-the-river/README.md) for the separate live-shared Claude artifact link and how the two deployments differ.
- [`qwirkle/`](./qwirkle) — Live multiplayer scorekeeper for *Qwirkle*. Everyone joins from their own phone with a code or QR code, waits in a lobby, then scores their own moves on a shared, animated leaderboard. It has a stepper that starts at 2, a QWIRKLE (12) button, and swap and went-out (+6) buttons. Live at [joshruhlin-cyber.github.io/Ruhlin-applications/qwirkle/](https://joshruhlin-cyber.github.io/Ruhlin-applications/qwirkle/). Uses Supabase; see [`qwirkle/README.md`](./qwirkle/README.md).
- [`pitch/`](./pitch) — Simple one-phone scorekeeper for *10-Point Pitch*. Enter each team's points per hand, with a point-card strip (Ace, Jack, Off-Jack, both Jokers, Ten, Three = 3, Two = keeper) always on screen as a reminder. Live at [joshruhlin-cyber.github.io/Ruhlin-applications/pitch/](https://joshruhlin-cyber.github.io/Ruhlin-applications/pitch/). See [`pitch/README.md`](./pitch/README.md).
- [`step-squad/`](./step-squad) — Social step-count feed for friends and family. Steps sync from Apple Health through an iOS Shortcut, with squads, a live leaderboard, milestones, and cheers. Backed by Supabase; try `?demo=1`.

## How the apps get published

GitHub Pages publishes the **`main`** branch of this repository as a website:
**https://joshruhlin-cyber.github.io/Ruhlin-applications/**, with each app at `/<folder>/`.

- A **branch** is a separate version of the repository's files. `main` is the official one the website is built from.
- Claude does its work on a separate branch (named `claude/…`) and opens a **pull request**.
  Nothing changes on the live site until you click **Merge pull request** on GitHub. The site then updates within a minute or two.
- Before a merge, a new app's link shows a **404**. That's normal.
- The capital **R** in `Ruhlin-applications` matters. The lowercase address returns a 404.
- Some apps also need one-time setup outside GitHub (for example Supabase for Step Squad and Qwirkle).
  It's described in that app's README.

## Links and your name

The web address is built from the GitHub username (`joshruhlin-cyber`) and the repository name
(`Ruhlin-applications`). Nothing else in the apps shows your name. Players only see the address if they
look at the link; most just scan a QR code or tap a shared link.

To change what the address shows:

| Option | Resulting link | Cost | Trade-offs |
| --- | --- | --- | --- |
| **Custom domain** (recommended) | `yourdomain.com/qwirkle/` | ~$10–15/yr for the domain | Cleanest. Every app moves over at once. The old `github.io` links redirect automatically. |
| **Rename the repository** | `joshruhlin-cyber.github.io/games/qwirkle/` | Free | Your username stays in the link. Old links (Up the River, Step Squad, saved home-screen icons) stop working. |
| **Link shortener** (bit.ly etc.) | `bit.ly/our-qwirkle` | Free | Only hides the main link. Game invite links and QR codes still show the full address. |

### Setting up a custom domain (when you want to)

1. Buy a domain from any registrar (Cloudflare, Namecheap, Porkbun, Squarespace Domains…).
2. GitHub repository → **Settings → Pages → Custom domain**. Enter the domain, save, then tick **Enforce HTTPS** once it's offered.
3. At the registrar, add the DNS records GitHub lists. For a root domain like `example.com`, those are four `A` records
   (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153). For `www.example.com`, it's a `CNAME` to `joshruhlin-cyber.github.io`.
4. DNS can take up to a day. After that, every app is at `https://yourdomain.com/<folder>/`.

Then update the app-specific settings that store the site address:
- **Qwirkle**: nothing to change. Invite links and QR codes are built from whatever address the page is opened at.
- **Step Squad**: in Supabase → **Authentication → URL Configuration**, set **Site URL** and **Redirect URLs** to the new address,
  so sign-up and password-reset emails link to the right place.
- Anyone who saved an app to their phone's Home Screen should re-add it from the new address.

## Keeping Supabase awake

Free Supabase projects pause after 7 days without use, and then Qwirkle and Step Squad stop working until
someone clicks **Restore project** in the Supabase dashboard.
[`.github/workflows/supabase-keepalive.yml`](./.github/workflows/supabase-keepalive.yml) prevents that.
It's a GitHub Action that reads one row from the database every Monday and Thursday. Nothing is written.

- To check it, open the repository's **Actions** tab → **Supabase keep-alive**. Each run shows ✅ or ❌.
  **Run workflow** triggers one by hand.
- A ❌ usually means the project was already paused. Restore it in Supabase; the next run goes back to ✅.
- GitHub turns off scheduled jobs in a repository with no commits for 60 days, and emails you first.
  If that happens, click **Enable workflow** on the Actions tab.
