# Honeymoon planner: notes for Claude

The wedding & honeymoon planner. One page (`index.html`): the pretty trip pages (Itinerary, Essentials) for
everyone, and, on this Mac only, the **Plan** tab: one checklist against the money.
Public copy at https://warrenlightfoot.github.io/honeymoon/ (GitHub Pages, from `main`). Private copy at
**http://localhost:4748**, next to Finance Hub at :4747.
Personal project: never touch work locations or accounts from here (see ~/Personal/CLAUDE.md).

## Read first
- `private/plan.json` (local only): **the checklist**, the single source for everything to book or buy (wedding
  and honeymoon). Per item: `status` (todo / booked = not charged yet / paid / check / budget), `est`, `total` once
  booked, `conf`, `payments` (with dates; a payment with `tx` is paid), `cancel_by`, `book_by` ("now" or a date),
  `via` (resort / hotel / online / email / qatar / direct / buy, which groups the Coming up list), `todo` (an action
  that isn't a purchase), `tx` (Finance Hub transaction ids that paid it), `counts:false` to keep it out of totals.
- `private/bookings.md` (local only): the details behind each booking (flights, seats, what the hotels asked for).
- The fund itself (gifts, pledges, real charges from Plaid and Apple Card) lives in Finance Hub (`../finance-hub`).

## Hard rules
- **This repo is public, and Pages serves every committed file, including this one.** Nothing private in committed
  files: no confirmation or ticket numbers, loyalty numbers, prices paid, budget, card details, or the couple's
  phone numbers and emails. Those live in `private/` (gitignored).
- Commit and push only when Warren asks. A push to `main` goes live in about a minute.
- Git uses the personal identity and SSH key set in this repo's local config. Never the work email.
- **Style (Warren, 2026-12-21):** the working view must look and read like Finance Hub: system font, white cards,
  green in / red out, short rows (name on top, small grey line under), explanations behind ⓘ, no paragraphs or
  decorative headers. The trip pages keep their own pretty style. The Plan tab's CSS is scoped under `.fh`.

## How it runs
- `server.js` (plain Node, no dependencies) serves the site at 127.0.0.1:4748, answers only to Host
  `localhost:4748`/`127.0.0.1:4748`, and serves top-level site files only (never `private/`, dotfiles or scripts).
  - `/local/plan.json` returns `private/plan.json`, read fresh on every request (edit the file, reload the page).
  - `/fh/...` passes an allowlist of fund requests to Finance Hub (`FH_ROUTES`); changes need header `X-Planner: 1`.
- Background service: `scripts/install-autostart.sh` (LaunchAgent `com.warrenlightfoot.honeymoon`, logs in `logs/`).
  Restart after editing `server.js`: `launchctl kickstart -k gui/$(id -u)/com.warrenlightfoot.honeymoon`.
  `index.html` changes need only a reload. Double-click `Open Honeymoon Planner.command` to open it.
- The page knows it's local by its hostname (`LOCAL`); only then does it show the Plan tab and confirmation numbers.
- Visual check: headless Chrome `--screenshot` of `http://localhost:4748/#plan` with `--virtual-time-budget=6000`.

## The Plan tab
- **Burn-down:** money in (received + pledged) as one bar: Spent (red) | Booked, not charged (red hatched) |
  Free to spend (green). A tick marks where received money ends and the pledge begins; a line warns if what is
  booked only fits with the pledge. Then the brokerage cash check.
- **Estimates never count** (Warren, 2026-12-21): `est` on items not booked yet is shown on the checklist ("~$580")
  and as one informational total in its header, but is never subtracted or added into any total.
- **Checklist** (left): every item grouped (Travel, Hotels, Bali, Bangkok, Before you go, On the trip, Wedding),
  ✓ / ○ / ! on the left, real or estimated cost on the right.
- **Money** (right): In (green); Out (red) split into Wedding, Honeymoon, Overdraft pulls, Not on the checklist yet
  (fund charges are matched to items by `tx`); Booked, not charged yet.
- **Coming up** (right): to-dos, what to book by when (batched by `via`), payments due, last days to cancel free.

## Keeping it current
- When Warren books something: set the item to `booked` with `total`, `conf`, `payments` and `cancel_by`; add
  details to `bookings.md`; find the confirmation email in his personal Gmail ("Warren Gmail" connector).
- **When a charge lands** in Finance Hub: file it into the fund with a note containing "honeymoon" or "wedding"
  (`PATCH /api/transactions/:id {note}` on Finance Hub), then put its transaction id in the item's `tx` (or the
  payment's `tx`). Without that link the Plan tab counts it twice (spent and still booked).
- Wedding costs paid from the fund go in the Wedding group like any other item.
- The itinerary is a draft. Warren decides day by day; checked against the booked flights and the Thai TG432
  summer schedule on 2026-12-21. Six Senses reopens "early 2027" (no date yet): confirm before relying on it.
- Amex is not the plan: no Fine Hotels & Resorts, so no guaranteed 4 PM checkouts, breakfast or property credit.
