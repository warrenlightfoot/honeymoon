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
  that isn't a purchase), `tx` (Finance Hub transaction ids that paid it), `counts:false` to keep it out of totals,
  `meal` (`{lo, hi, label, math, note}`: rough food and drink for that outing, for two).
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
- **The bar** covers all the money (received + pledged): Spent (red) | Booked (red stripes) | Free (green) |
  Pledged (green stripes). The big number is **Free to spend = received − spent − booked**: the pledge only counts
  once it arrives. Card charges not yet in Finance Hub (a paid item whose `tx` is not linked yet) count as spent.
  Under it, one line reconciles the brokerage cash: cash = free + booked + charged-to-card-not-yet-moved.
- **Estimates never count** (Warren, 2026-12-21): `est` on items not booked yet shows as a grey "~$580" only.
- **Meal estimates** (Warren, 2026-12-21): every meal or outing with a named place carries a `meal` range from
  recent menus, shown as "dinner ~$lo–hi ⓘ" (the ⓘ holds the math); `est` = the midpoint, so rows sort by it. Free
  reservations show "~$X Reserved". Named places with nothing to book are status `budget` rows. Warren's
  ordering formula is `meal_formula` in `private/plan.json`; add local service and tax (Bali "++" 21%, Thailand
  10% + 7% VAT, street food none). Tasting menus: set price × 2 plus drinks. Bars: drinks only, scaled to the
  itinerary. "Other meals and drinks" covers meals without a named place. Use the card rates (THB ~34, IDR
  ~18,400 per USD). Replace a guess with the real price when a venue confirms it.
- **One ledger, "Checklist and money"** (left): Money in (received, and pledges with green stripes + "It arrived"),
  then each group sorted by price, highest first, then "Taken out of the fund" (overdraft pulls, collapsed; any fund
  charge not matched to an item). Icons: filled green ✓ paid · outlined green ✓ booked · amber half-circle asked and
  waiting · empty circle not yet. Paid rows say when and where ("paid Sep 26 · Apple Card", from Finance Hub);
  booked rows carry a "Booked" tag, the next payment and the free-cancel date. Group headers show done/total and
  what is committed. No summary subheaders.
- **Status chips** (one per open item, from `chipFor`): Act now (green; "· N days left" when there is a `book_by`,
  red in the last 7 days) · Opens in N days (blue; from `opens`, a date before which it can't be booked) ·
  Waiting on X (amber; status `requested`) · grey holds from `hold` (+ `hold_until` countdown), e.g.
  "In the Mandarin email", "Tabled", "Decide after the bids". Use `opens` for booking windows (Sundays 90 days,
  Sorn 90, Single Fin ~60, Klook ~4 months) and `book_by` for real deadlines. Don't write "book by" text in `how`.
- **Coming up** is a countdown list: Now (act-now items and to-dos), Waiting, then dated rows ("15d · Jan 5"):
  windows opening (grouped by date), payments due, last days to cancel free.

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
