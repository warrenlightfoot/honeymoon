# Honeymoon planner: notes for Claude

The wedding & honeymoon planner: one page (`index.html`) for the itinerary, essentials, the trip budget and,
on this Mac only, the money. Public copy at https://warrenlightfoot.github.io/honeymoon/ (GitHub Pages, from
`main`). Private copy at **http://localhost:4748**, next to Finance Hub at :4747.
Personal project: never touch work locations or accounts from here (see ~/Personal/CLAUDE.md).

## Read first
- `private/bookings.json` (local only): every booking with status (`paid` / `booked` = not charged yet / `check`),
  confirmation number, total, payments with dates, free-cancel date. Each `id` matches a line `id` in `budgetData`.
  `counts: false` keeps a line out of the totals; `category` lets a booking with no budget line show in that category.
- `private/bookings.md` (local only): the narrative: flight details, what each hotel asked for, open to-dos.
- The fund itself (gifts, pledges, real charges from Plaid and Apple Card) lives in Finance Hub (`../finance-hub`).

## Hard rules
- **This repo is public, and Pages serves every committed file, including this one.** Never commit confirmation
  numbers, ticket numbers, loyalty numbers, amounts actually paid, card details, phone numbers or email addresses
  of the couple. Those go in `private/` (gitignored). Only estimates and `booked: true/false` go in `index.html`.
- Commit and push only when Warren asks. A push to `main` goes live in about a minute.
- Git uses the personal identity and SSH key set in this repo's local config. Never the work email.

## How it runs
- `server.js` (plain Node, no dependencies) serves the site at 127.0.0.1:4748, answers only to Host
  `localhost:4748`/`127.0.0.1:4748`, and serves top-level site files only (never `private/`, dotfiles or scripts).
  - `/local/bookings.json` returns `private/bookings.json`, read fresh on every request (edit the file, reload the page).
  - `/fh/...` passes an allowlist of fund requests to Finance Hub (see `FH_ROUTES`); changes need header `X-Planner: 1`.
- Background service: `scripts/install-autostart.sh` (LaunchAgent `com.warrenlightfoot.honeymoon`, logs in `logs/`).
  Restart after editing `server.js`: `launchctl kickstart -k gui/$(id -u)/com.warrenlightfoot.honeymoon`.
  `index.html` changes need only a reload. Double-click `Open Honeymoon Planner.command` to open it.
- The page knows it's local by its hostname (`LOCAL`). Locally it adds a **Planning** tab (always) and a **Money** tab;
  publicly, Planning appears only with `?planning` (or `?budget`) and Money never does.
- Visual check: headless Chrome `--screenshot` on `http://localhost:4748/#money` (or `#planning`), with
  `--virtual-time-budget=6000` so the local data loads first.

## The tabs
- **Itinerary**, **Essentials**: the trip. Essentials shows confirmation numbers only locally; publicly it says
  Booked / Not booked yet.
- **Planning**: the honeymoon budget (`budgetData`) against the $25,000 ceiling. Locally, booked lines show the
  real total (with the estimate beside it), a status badge, the next charge and the free-cancel date.
- **Money** (local only; it replaced Finance Hub's Wedding tab on 2026-12-21): the fund bar
  **Spent | Booked, not charged yet | Free to spend | Pledged**, the brokerage cash check, withdrawals to sort,
  Coming up (booking payments, cancel-by dates, and `essentials.keyDates` entries that have an `on` date),
  Bookings, Money in (with "It arrived" for pledges), Spent from it, Every charge (♥ takes one out).

## Keeping it current
- When Warren books something: add it to `private/bookings.json` (status `booked`, payments with dates, cancel-by),
  flip `booked: true` on its `budgetData` line, add narrative to `bookings.md`, and find the confirmation email in
  his personal Gmail ("Warren Gmail" connector).
- **When a booking's charge lands** (it shows up in Finance Hub): file it into the fund with a note containing
  "honeymoon" or "wedding" (`PATCH /api/transactions/:id {note}` on Finance Hub), then mark that payment
  `"status": "paid"` in `bookings.json`. Otherwise the Money tab counts it twice (spent and still booked).
- The itinerary is a draft. Warren reviews it day by day and decides; don't treat a day as final until he says so.
- Amex is not the plan: no Fine Hotels & Resorts, so no guaranteed 4 PM checkouts, breakfast or property credit.
