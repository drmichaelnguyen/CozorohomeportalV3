# CozoroHome Webapp â€” Agent Guide

## Project Overview

CozoroHome is a resident management portal for co-living housing (branches D2 and D7). It has two main parts:

- **portal/** â€” Next.js 16 frontend (TypeScript, Tailwind CSS)
- **api/** â€” Node.js/Express backend (TypeScript, Prisma ORM, MariaDB)

---

## Environments

| Environment | Portal | API | Folder | Branch |
|-------------|--------|-----|--------|--------|
| **Dev (this machine)** | :3000 | :4000 | `cozorohome webapp` | `main` |
| **Production (public)** | :3000 | :4000 | `cozorohome-prod` (git worktree) | `main` |

### Start production (public app)
```cmd
cd C:\Users\User\Desktop\cozorohome-prod
start-prod.cmd
```
Starts API (:4000), portal (:3000), and Cloudflare tunnel in separate windows.

- Public URL: https://app.cozorohome.com
- API URL: https://api.cozorohome.com

**Mac public host:** use `corepack pnpm host:*` from the repo root on `main`, or double‑click **`manage-server.command`** (menu: status, backup/restore, pull‑deploy, kill ports **3000/4000**). Finder permission / `xattr` / one‑liner details: **`docs/mac-hosting.md`** § *manage-server.command*.

### Start dev
```bash
bash start-sandbox.sh
# or on Windows:
start-sandbox.cmd
```
- Portal: http://localhost:3000
- API: http://localhost:4000

### Git worktree setup
Production runs as a git worktree of the same repo:
```bash
# Already created â€” do not run again:
git worktree add ../cozorohome-prod main
```
Current branch policy:

- `main` = active development and production
- do **not** use `sandboxing` (legacy; ignore it)
- production app must follow `main`

Release rule for future agents:

1. make and verify changes on `main`, or on a short-lived feature branch based on `main`
2. commit and merge approved work into `main`
3. push the updated `main`
4. refresh production from `main` only

Important release safety rules:

- do not deploy directly from a dirty local workspace
- do not use old deploy scripts; use `manage-apps.bat` only
- before releasing, make sure every newly imported runtime file is tracked in git
- if the app imports a file that is still untracked, production can boot with `MODULE_NOT_FOUND` even when local dev appears fine
- if production needs local secrets or env values, sync production env deliberately after code sync
- for this app, a production refresh is not complete unless these runtime files are preserved or restored:
 - `api/.env`
 - `api/.google-oauth.json`
 - important `api/data/*` files such as caches, staff access, and other operational state
 - `api/data/chat-attachments/` — binary files for support/group chat images (DB rows only store metadata; missing files make past attachments 404)
 - `api/data/birthday-coin-grants.json` — yearly birthday coin grant ledger (prevents duplicate birthday payouts)
 - `api/data/ai-manager-config.json` / `api/data/ai-manager-reports.json` / `api/data/ai-manager-feedback.json` / `api/data/ai-manager-inbox.json` — AI Manager settings, owner reports, like/dislike learning guides, and owner/admin chat-tab escalations
- if `api/.google-oauth.json` is missing in production, Google Sheets / Gmail / Calendar startup calls can fail with `Google OAuth tokens are missing`

Production sync rule:

- prefer a clean `main` worktree or clean `main` checkout as the source for production sync
- do not deploy from any branch other than `main` unless the user explicitly asks for a non-standard emergency deploy

Operational note:

- `manage-apps.bat` is now the canonical app manager for backup, production refresh, rollback, and restart
- outdated deploy commands should be treated as legacy and not used for normal release flow

### Cloudflare tunnel
Named tunnel `cozorohome-portal` (ID: `ace69517-369e-44a3-9f00-3304bf2153df`)
- Config: `C:\Users\User\.cloudflared\config.yml`
- Routes `app.cozorohome.com` â†’ `localhost:3000` and `api.cozorohome.com` â†’ `localhost:4000`
- `cloudflared.exe` lives in `tools/` (not in git â€” copy from `cozorohome-public/tools/` if missing)

### After pulling or changing Prisma schema
```bash
cd api && npx prisma generate
```
- **`Unexpected token … JSON` when running Prisma:** often a **UTF-8 BOM** on `api/package.json` (common with OneDrive / some Windows editors). Run `node scripts/verify-package-json.mjs` from the repo root — it parses all workspace `package.json` files and **removes a BOM on disk** if present. `pnpm --filter cozorohome-api prisma:generate` runs this automatically before `prisma generate`.
- **Windows `EPERM` renaming `query_engine-windows.dll.node`:** another process (usually a running **API** or `tsx watch`) has the Prisma engine file locked. Stop dev/production API on that machine, then rerun `prisma generate` or `pnpm --filter cozorohome-api build`.

### WSL / Linux note
If `esbuild` fails with a platform mismatch (win32-x64 vs linux-x64), run:
```bash
cd api && npm install
```

### Login broken via public URL (Cloudflare tunnel)
**Symptom:** Login page loads at `https://app.cozorohome.com` but submitting does nothing â€” form appears interactive but clicks/submits have no effect.

**Cause:** Next.js 16+ dev mode blocks HMR SSE connections (`/_next/webpack-hmr`) from non-localhost origins by default. When the browser can't establish the HMR connection, the `AppDevOverlayErrorBoundary` silently prevents React from fully hydrating, so event handlers (including the login form's `onSubmit`) are never attached.

**Fix:** Ensure `portal/next.config.ts` includes:
```ts
const nextConfig: NextConfig = {
  allowedDevOrigins: ["app.cozorohome.com"],
  ...
};
```

**Prevention:** After any Next.js upgrade, verify `allowedDevOrigins` is still present in `next.config.ts`. If it gets lost (e.g. during a config rewrite), re-add it. This must be in both the local `main` checkout and the `main`/`cozorohome-prod` worktree configs.

---

## Architecture

### Portal (`portal/`)

| Path | Purpose |
|------|---------|
| `app/` | Next.js App Router pages |
| `components/` | All React client components |
| `lib/` | Shared utilities (e.g. `api-base-url.ts`) |

**Key components:**

| Component | Description |
|-----------|-------------|
| `mobile-nav.tsx` | Bottom nav bar (user, manager, mechanic roles). Shows per-button notification badges fetched from `/support/notifications`. |
| `site-shell.tsx` | Root layout wrapper â€” header, nav, providers |
| `portal-session.tsx` | Session context (`sessionEmail`, `sessionRole`, `isLoggedIn`) |
| `portal-language.tsx` | i18n context with `t()` helper (Vietnamese/English) |
| `cleaning-schedule-client.tsx` | Full cleaning calendar with self-assign, availability, task management; staff can embed via `viewEmail` to open a selected resident’s schedule from manager Tools |
| `manager-support-inbox.tsx` | iMessage-style support chat for managers (up to 3 compressed image attachments per message) |
| `manager-web-lead-inbox.tsx` | Manager **Web AI chat** inbox for www.cozorohome.com guest bot threads; mobile master–detail with back-to-inbox |
| `support-client.tsx` | Resident support chat (tabs: personal, room, floor, branch; image attachments) |
| `chat-attachment.tsx` / `lib/chat-images.ts` | Client image compress + attachment thumbnail/viewer |
| `notification-bell.tsx` | Header bell icon with total unread badge |
| `notification-center-client.tsx` | Full notifications list page |
| `contract-extension.tsx` | Near contract end (or **birth month** for early extend): resident extends with preset months or a **chosen end date**, e-sign; creates a pending approval (no contract email until an owner approves). Birth month shows 2× extension coin tiers for ≥3 months. |
| `route-error.tsx` | Shared error boundary components (Critical / Standard) |

**Roles:**
- `user` / resident â€” sees resident nav and pages
- `manager`, `owner`, `app_admin` â€” manager workspace at `/manager?view=...`
- `mechanic` â€” mechanic workspace at `/mechanic`

**Nav badge logic (mobile-nav.tsx):**
- Fetches `/support/notifications?email=` (resident) or `/manager/support/notifications?operatorEmail=` (staff)
- Caches in `localStorage` with 5-minute TTL
- Schedule button: laundry reminder count (top-right), cleaning reminder count (top-left)
- Message button: support reply unread count (top-left)
- Account button: payment due + new fine count (top-right)
- Manager message button: support request unread count (top-left)

### API (`api/`)

| Path | Purpose |
|------|---------|
| `src/index.ts` | Express app entry, all route registrations |
| `src/cleaning.ts` | Cleaning schedule logic (self-assign, availability, tasks) |
| `src/google-sheets.ts` | Google Sheets integration |
| `src/cooker-controller.ts` | Kitchen cooker on/off, photo inspection, 60-day JPG storage, leftover-on fine |
| `prisma/schema.prisma` | Database schema |

**Key API endpoints:**

| Endpoint | Description |
|----------|-------------|
| `GET /cleaning/me?email=` | Load resident's cleaning overview (tasks, availability, occupied slots) |
| `POST /cleaning/self-assign/check` | Validate self-assignment before submitting |
| `POST /cleaning/self-assign` | Submit self-assignment |
| `POST /cleaning/tasks/:id/complete` | Mark task done (client-compressed photos; server saves files before status; calendar/AI run in background) |
| `POST /cleaning/tasks/:id/release` | Release task (with penalty calculation) |
| `POST /admin/cleaning/tasks/:id/audit` | Approve/reject; optional human `qualityRating` 1–5 on APPROVE (mirrored to `managerRating`; never set by AI auto-approve) |
| `GET /manager/cleaning/reference-photos` | Staff references + learned ★4–5 completion photos for an area |
| `POST /manager/cleaning/completion-photos/:id/exclude-reference` | Exclude a learned completion photo from AI reference fallback |
| `GET /support/notifications?email=` | Resident notifications by type (SUPPORT_REPLY, PAYMENT_DUE, NEW_FINE, LAUNDRY_REMINDER, CLEANING_REMINDER, SELF_ASSIGN_OPPORTUNITY) |
| `GET /support/attachments/:id` | Stream a chat image for an authorized viewer (`email` query); files under `api/data/chat-attachments/` |
| Support / group message POSTs | Optional `attachments[]` (`dataUrl`, `fileName`, `width`, `height`) — max 3 images, JPEG/PNG/WebP, ~2 MB each after client compress. Resident **personal** support messages with text and/or images also trigger Cozoro Assistant (vision on latest message photos); see `docs/support-assistant-vision.md`. |
| `GET /manager/support/conversations?operatorEmail=` | Manager inbox list |
| `GET /manager/support/conversations/:id?operatorEmail=` | Conversation thread |
| `POST /manager/support/messages` | Send reply as manager |
| `POST /manager/support/conversations/:id/ai-draft` | **Manager, owner, app_admin** — generate an editable, unsent reply draft from direct-thread context (including latest resident chat photos) and CozoroHome app knowledge. |
| `GET/PUT /manager/ai-manager` · `POST .../run` · `GET .../action-logs` · `PUT .../action-logs/:id/feedback` · `GET .../usage` · `GET/POST .../inbox*` | **Owner, app_admin** (GET status/logs also staff) — AI Manager account, digests posted to Messages chat (no email), ActionLog, like/dislike learning guides, token usage by task/category, and Messages→AI Manager inbox escalations; see `docs/ai-manager.md`. |
| `POST /manager/support/conversations/:id/read` | Mark conversation read |
| `GET /clients/laundry-bookings?email=` | Resident laundry bookings |
| `GET /controller/cooker?email=` | Resident kitchen cooker status (on/off, reservations, photos required to toggle) |
| `POST /controller/cooker/on` | Turn cooker on with one compressed live photo of the cooker and kitchen (`confirmUnused` for leftover-on takeover) |
| `POST /controller/cooker/off` | Turn cooker off with a cleaned-after-use photo (checks out a reservation) |
| `POST /controller/cooker/reserve` | Reserve a 30-minute cooker slot (max 3 days ahead, 2 sessions/day) |
| `POST /controller/cooker/reservations/cancel` | Cancel own unused cooker reservation |
| `POST /manager/controller/cooker/command` | Staff ON/OFF override (IFTTT events optional until configured) |
| `GET /manager/controller/cooker/inspections?actorEmail=` | Staff kitchen photo inspection list (manager, owner, app_admin) |
| `POST /manager/controller/cooker/inspections/ticket` | Staff leftover-on reminder or fine from inspection photos |
| `GET /manager/member-tier-analytics?actorEmail=` | **Owner, app_admin** — live Cozoro Member ranking + inferred tier change history from coins sheet. |
| `POST /portal/visits` | Logged-in client beacon: record screen visit (`email`, `role`, `path`, `device`); server dedupes same email+path within ~20 minutes. |
| `GET /manager/portal-visit-analytics?actorEmail=&days=` | **Owner, app_admin** — portal visit totals, top paths/users, recent visits (default 14 days). |
| `GET /staff/clients/duplicates?actorEmail=` | List clients with multiple active rows in the sheet |
| `POST /staff/clients/set-inactive` | Set a specific contract row (by maHd) to Hiá»‡n cÃ²n á»Ÿ = âˆ’1 |
| `POST /clients/contracts/extend` | Resident contract extension: body includes `email` and `newContractEndDate` (`dd/mm/yyyy`) or legacy `extensionMonths`; writes a **pending** entry to contract-approvals JSON (duplicate guard for pending extension per email). Approved extensions grant tiered coins; **2× in birth month** when extension length is ≥3 months. |
| `GET /clients/birthday-benefits?email=` | Resident birth-month perks: birthday coin amount, extension 2× multiplier, min extension months, and preview coin tiers (requires `Ngày tháng năm sinh` on file). |
| `GET /manager/contract-approvals?actorEmail=` | **Owner, app_admin, manager** â€” list **pending** and **rejected** registration/extension approvals (approved excluded). |
| `POST /manager/contract-approvals/:id/approve` | **Owner, app_admin** â€” run sheet/bridge workflow; marks approved. |
| `POST /manager/contract-approvals/:id/reject` | **Owner, app_admin** â€” marks rejected (stays in queue for visibility). |
| `POST /manager/rent-paid-status` | Staff rent status toggle now also supports owner/app_admin partial monthly component tracking (`componentUnpaid`) for rent/parking/gate/laundry/fines. |
| `POST /manager/payments/create` | **Manager, owner, app_admin** — create payment receipt for an existing client; emails the customer after sheet write (`emailSent` / `emailError` in response). |
| `POST /manager/payments/create-manual` | **Manager, owner, app_admin** — create payment receipt for a person not in current client DB; branch/receiver can be prefilled by UI branch tools; emails the customer after sheet write (`emailSent` / `emailError` in response). |
| `POST /manager/branch-broadcast` | **Manager, owner, app_admin** â€” push a branch-wide message to all active clients in D2/D7 and queue first-open prompt notices. |
| `GET /clients/branch-broadcasts/pending?email=` | Resident fetches unread branch prompts queued after branch broadcasts. |
| `POST /clients/branch-broadcasts/:id/read` | Resident acknowledges a branch prompt so it no longer appears on next app open. |
| `GET /manager/stripe/payments?actorEmail=` | **Manager, owner, app_admin** — list hostel guest Stripe payments (amount, refund status, receipt status). |
| `GET /manager/stripe/payments/:bookingId?actorEmail=` | **Manager, owner, app_admin** — payment detail with Stripe charge/refund enrichment when `STRIPE_SECRET_KEY` is set. |
| `POST /manager/stripe/payments/:bookingId/create-receipt` | **Manager, owner, app_admin** — backfill a missing VND payment receipt for a paid Stripe booking. |
| `POST /manager/stripe/payments/:bookingId/refund` | **Manager, owner, app_admin** — issue a full or partial Stripe refund (`amountVnd` optional; omit for remaining refundable balance). |
| `POST /manager/short-term/bookings/:id/archive` | **Manager, owner, app_admin** — hide a pending hostel booking from the import queue without cancelling it. |
| `POST /manager/short-term/bookings/:id/reject` | **Manager, owner, app_admin** — cancel a pending hostel booking; refunds remaining Stripe balance when paid and deactivates `SHORTTERM-{id}` client row. |

### Stripe hostel receipts (short-term)

- Guest-booking-standalone webhook → `POST /internal/guest-bookings/import-paid` with `stripeSessionId`, `stripePaymentIntentId`, `stripeAmountPaid`, and optional `stripePaymentAction` (`booking_create` | `booking_adjustment`).
- On paid import, the API upserts the `SHORTTERM-{bookingId}` client row, then appends a payments-sheet receipt in VND (receiver `Stripe`). Ledger: `api/data/stripe-hostel-payment-receipts.json` (keyed by payment intent / session).
- Main API needs `STRIPE_SECRET_KEY` in `api/.env` (same key as guest-booking-standalone) for refunds and live Stripe detail fetches.

### Rent coin behavior (source of truth)

- `applyCoinsTowardRent` is only a resident preference toggle. It does not deduct coins by itself.
- Coins are deducted only when resident confirms `POST /rent-paid-status/redeem-coins-for-bill`.
- Successful redemption writes a locked snapshot on `MonthlyRentStatus`: `rentCoinRedeemCoins`, `rentCoinRedeemValueVnd`, `rentCoinRedeemAt`.
- `POST /pay-rent` must use only that locked redemption snapshot for receipt coin lines and coin credit math.
- If no locked redemption snapshot exists, rent receipts must use `0` coins and `0` coin value.

### Partial unpaid behavior (owner/app_admin)

- The monthly paid toggle still controls whole-month paid/unpaid as before.
- Owner/app_admin can mark specific monthly components unpaid: `rentSubtotal`, `parking`, `gateParking`, `laundry`, `fines`.
- Bed/table unpaid markers should stay visible when either:
  - whole month is unpaid, or
  - whole month is paid but one or more components remain unpaid.
- This is especially important for prepaid residents whose rent package is paid but monthly add-ons (for example parking) are still due.

**Contract approvals queue:** Shown at the top of the manager **Client list** workspace when `manager-client.tsx` loads items from `GET /manager/contract-approvals`. Managers see extension details and registration summary but cannot approve/reject. Rejected rows remain in the list so any owner can see history; residents must submit a new request after rejection if they still want to extend.

---

## Google Sheet â€” Client Row Schema

The main client sheet (`sheetName` in `google-sheets.ts`) has one row per contract registration. Key columns:

| Column | Notes |
|--------|-------|
| `Dáº¤U THá»œI GIAN` | Form submission timestamp â€” format `dd/mm/yyyy hh:mm:ss`. **This is the tiebreaker** when a client has multiple active rows: the row with the latest `Dáº¤U THá»œI GIAN` is treated as the current contract by `getActiveClientByEmail`. |
| `Äá»‹a chá»‰ email` | Resident email (primary lookup key) |
| `Hiá»‡n cÃ²n á»Ÿ` | Active status: `1` = currently staying, `0` = moved out, `-1` = left/removed/inactive, blank = new registration not yet confirmed |
| `MÃƒ HD` | Contract code â€” unique identifier for a row (used by `updateClientColumns`) |
| `NgÃ y báº¯t Ä‘áº§u há»£p Ä‘á»“ng` | Contract start date (`dd/mm/yyyy`) |
| `NgÃ y háº¿t háº¡n há»£p Ä‘á»“ng` | Contract end date (`dd/mm/yyyy`) |
| `Thá»i háº¡n há»£p Ä‘á»“ng (thÃ¡ng)` | Contract duration in months |
| `sá»‘ giÆ°á»ng` | Bed number |
| `Chi nhÃ¡nh Cozoro dorm` | Branch â€” `2` or `7` (normalized to `D2`/`D7`) |
| `PhÃ­ gá»Ÿi xe` | Parking fee (VND) |
| `Biá»ƒn sá»‘ xe mÃ¡y Ä‘Äƒng kÃ½ gá»Ÿi xe` | Motorbike licence plate |
| `áº¢nh Ä‘Ã­nh kÃ¨m CMND hoáº·c cÄƒn cÆ°á»›c cÃ´ng dÃ¢n` | ID scan URL |

**Duplicate row rule:** A client extending their contract gets a new row appended; the old row should be set to `Hiá»‡n cÃ²n á»Ÿ = -1`. If both rows remain active (non -1), the app uses the one with the latest `Dáº¤U THá»œI GIAN`. Managers can detect and resolve duplicates from the bed diagram (amber highlight) â†’ client detail panel â†’ "Mark Inactive (âˆ’1)" button.

---

## Cleaning Schedule Business Rules

- **Self-assign**: residents can claim open slots for future dates only, **max 30 days ahead**; **Take Over** allows claiming today's incomplete occupied slot after **20:00 Vietnam time**
- **Self-assign coin multipliers** (vs manager/system base reward): weekday **x2**, weekend **x2.5**, Vietnam national holiday **x3** (holiday calendar on cleaning UI; holiday wins over weekend)
- **Self-assign micro-bonuses**: early-bird **+2,000** when claiming ≥7 days ahead; streak **+2,000** on every 3rd self-assign in the calendar month (stacks on multipliers)
- **Open-slot alerts**: `SELF_ASSIGN_OPPORTUNITY` notifications + Schedule badge when open slots exist; Cozoro Bee can list/propose/confirm self-assign in chat
- **Social soft pressure**: branch monthly self-assign leaderboard snippet (first names only) + weekly peer claim note; soft nudge on system-assigned tasks
- **Low-friction claim**: Home/Schedule **Claim next open** CTA and one-tap Claim on open-date chips (confirm once)
- **Cozoro Hero awards** (highest **APPROVED** self-assign completions in the period): month **+30,000**, quarter **+50,000**, year **+100,000** ("Cozoro Hero of the Year"); coins + Notification Center notice; awards closed periods once
- **Contract end cleanup**: cleaning schedule is removed only after the resident **confirms they left** (checkout form), or when staff mark them inactive (−1 with no remaining active row). An expired contract end date alone does **not** remove tasks while the account stays active. Hostel short-term guests (`SHORTTERM-*`) are never on the cleaning schedule.
- **Take Over**: if today is after **20:00 Vietnam time** and an assigned resident hasn't completed the task (`ASSIGNED`), others can take over
- **Task types**: `KITCHEN_D2`, `KITCHEN_D7`, `TRASH_D7`
- **Completion window**: `KITCHEN_D7` = 17:00–23:00 on assigned date; others = any time that day
- **Release penalties**: 5+ days ahead = no fine; 1–4 days = 50%; same day = 75%; past = no release. Release/swap replacement recalculates base `rewardCoins` and clears `isSelfAssigned`.
- **Calendar colors**: green = open slot, blue = taken by another resident, amber dot = your task, rose = Vietnam national holiday
- **Auto / manager ranking** (shared): Preferred → Available → unmarked, then fewest **per-type** tasks in 60 days, then soft demotion from recent manager corrections, then name. Background auto, manager available-users list, bulk preview/commit, release replacement, and swap candidates all use this order. Full write-up: [`docs/cleaning-auto-assign.md`](docs/cleaning-auto-assign.md).
- **Post-release re-place**: releaser is only put on a later same-type open slot within 15 days if they are the top underdue candidate for that slot (not blindly the next empty day).
- **Completion photos**: client compresses at pick time (≤1920px, JPEG ~0.8, target ≤1.5 MB); server writes files before status change; only `ASSIGNED` or same-resident `DONE_PENDING_AUDIT` retry can complete (never downgrade APPROVED/REJECTED); Calendar + AI verification run after the response. Full reference rules: [`docs/cleaning-photo-references.md`](docs/cleaning-photo-references.md).
- **AI photo references**: staff-uploaded `CleaningReferencePhoto` rows win when present (photos then **mandatory**). Otherwise fall back to learned completion photos from human ★4–5 approvals (last 180 days, max 5 / max 2 per task); photos stay optional but are AI-checked when provided. Reject clears `managerRating`. Managers can exclude bad learned photos.

---

## Version History

| Version | Description |
|---------|-------------|
| 4.0.12 | Cleaning reference panel: staff and learned ★4–5 thumbnails load via `/api-proxy` (same as audit completion photos) so images are viewable in the manager UI. |
| 4.0.11 | Hostel promo codes: show promo/partnership cut in the price breakdown (was applied to total but Discount stayed 0 ₫); status shows −amount; quote uses selected bed details. |
| 4.0.10 | Hostel static cache bust: no-cache headers + versioned JS/CSS URLs so deploys do not leave visitors on stale translations (raw i18n keys). |
| 4.0.9 | Hostel login flow: hero **Log in**; signed-in guests see collapsed previous bookings and can book again without re-verification. |
| 4.0.8 | Hostel login discoverability: hero login CTA; Step 4 for new-guest email verification; expired sessions cleared so sign-in stays available. |
| 4.0.7 | Hostel account linking: shared portal password store, sign-in without re-verify for existing accounts, profile autofill for repeat bookings. |
| 4.0.6 | Stay promo codes: staff-typed codes (fixed VND / % / waive nights-months) with max uses, min stay, bed allowlist; redeemable on long-term registration and short-term hostel booking; see `docs/stay-promo-codes.md`. |
| 4.0.5 | AI Manager answers owner replies: posting in an open AI Manager topic now gets an LLM reply inside the same thread (same language as the owner; usage feature `ai_manager_owner_chat`). |
| 4.0.4 | AI Manager owner reports post into manager Messages chat (no email); Settings drops report-email recipients. Digests still mirror into the owner AI Manager tab; Notification Center keeps escalation cards only. |
| 4.0.3 | AI Manager chat uses **open/closed topics** with threaded replies so the agent follows owner guidance inside each topic instead of a flat message list. |
| 4.0.2 | Messages → **AI Manager** tab for owners/app admins: agent posts digests here and escalates when unsure with multiple-choice (or free-text) decisions; ambiguous fine disputes and sensitive support topics ask humans instead of guessing. |
| 4.0.1 | AI fallback upgraded to Gemini 3.8 Flash (`GEMINI_MODEL`, low thinking, tool-call thought signatures) for API agents and the Facebook bot when 9router fails; per-model AI usage cost estimates. |
| 4.0.0 | Major release: Cozoro AI Manager (dedicated manager agent with owner digests, capability toggles, ActionLog audit trail, owner feedback/learning guides, per-task token monitoring) goes live in production. |
| 3.9.51 | AI Manager token monitoring: attribute LLM usage per task/category (reports, chat, fines, schedule) and show breakdown in Settings. |
| 3.9.50 | AI Manager owner feedback: like/dislike actions and write learning guides reused on similar future events. |
| 3.9.49 | AI Manager owner capability toggles: reports, answer chat, create/correct fines, cleaning schedule assignment. |
| 3.9.48 | AI Manager writes durable ActionLog rows (account/settings/ticks) and shows them in Settings → AI Manager. |
| 3.9.47 | Cozoro AI Manager: dedicated manager staff account + scheduled owner digests (support/contracts/cleaning/hostel/AC); Settings → AI Manager; assist mode suggests unsent support drafts; see `docs/ai-manager.md`. |
| 3.9.46 | Fix cleaning day-menu confusion: count APPROVED slots as occupied, show “Your duty” first, label other residents’ slots as taken (not “Already assigned”), and block same-day self-assign of a second task type. |
| 3.9.45 | Donation partnership inbox for owners and managers: approve with coupon count and short-term or long-term stay codes, email the codes, and send reminders 3 days before and 10 days after the event. Marketing site should post `eventDate` to `POST /internal/donations`; see `docs/donation-partnerships.md`. |
| 3.9.44 | Faster/reliable cleaning completion uploads (client compress, save-photos-first, background AI/calendar); manager ★1–5 quality rating on approve; learned ★4–5 photos used as AI references when staff refs are missing; see `docs/cleaning-photo-references.md`. |
| 3.9.43 | Missed-cleaning fine safety (advisory-lock idempotency, bulk selection+confirm, lookback-limited auto fines, manual sweep review-only) plus overdue dismiss `ASSIGNED→REJECTED` path that no longer fails via photo-audit rejection; report-only duplicate diagnostic. |
| 3.9.42 | AI chat replies (Cozoro Assistant, Bee, manager AI) render markdown as formatted text instead of raw `**asterisks**`. |
| 3.9.41 | Hostel guest booking stay dates use Asia/Ho_Chi_Minh (not Vancouver host TZ) for defaults, past-date guards, face-capture/cancellation 48h windows, and manager current/past guests; see `docs/hostel-booking-dates.md`. |
| 3.9.40 | Cozoro Assistant (personal support thread) and manager AI drafts analyse resident chat image attachments; image-only messages also trigger a reply; see `docs/support-assistant-vision.md`. |
| 3.9.39 | Cleaning away+release owned by backend with durable notice timestamps and per-duty outcomes; missed fines escalate by duty date (order-independent, cancelled/exempt excluded); holiday vs away calendar markers distinct; see `docs/cleaning-availability-release.md`. |
| 3.9.32 | Portal and Bee laundry away checks use Vietnam calendar dates; timezone/boundary regression tests and booking-date documentation. |
| 3.9.31 | Atomic cleaning coin/history writes, serialized live balance reads, lifetime/monthly earnings updates, audit retries, authoritative zero balances; see `docs/coin-accounting.md`. |
| 3.9.30 | Manager/owner/app-admin direct support chats can generate context-aware AI reply drafts; drafts remain editable and require an explicit send. Branch policy: use `main` only (`sandboxing` is retired). |
| 3.9.29 | Self-assign social soft pressure + claim-next friction cuts; resident AI teen-code tone + member-tier tool; rotating teen-code daily popups (referral / self-assign / birth-month / cleaning+laundry). |
| 3.9.28 | Self-assign open-slot notifications + badge; early-bird/streak bonuses; Take Over after 20:00 VN; Bee chat self-assign with confirm. Resident AI can explain Cozoro Member tier (recorded vs live, maintain thresholds). |
| 3.9.27 | Client Details → Client Statistics adds Member tab (live/recorded tier + change history). |
| 3.9.26 | Lightweight portal visit tracker (deduped screen opens) + Owner Analytics Visits tab; 90-day retention. |
| 3.9.25 | Owner Analytics Members tab: live Cozoro Member ranking + inferred tier change history from coins sheet. |
| 3.9.24 | Coin award correctness: release/swap base rewards, audit sheet clawback, extension birth-month locked at submit + idempotent txn, Feb 29 birthday, Hero APPROVED-only. |
| 3.9.23 | Birthday automation: +30k coins on birthday (scheduled job + yearly ledger); birth-month contract extension **2×** tiered coins for ≥3 months; early extension UI + promo popup and Notification Center notices; `GET /clients/birthday-benefits`. |
| 3.9.12 | Portal and bot AI prefer 9router (`gpt-5`); resident cooker policy notice; D7 cooker IFTTT event names. |
| 3.9.11 | Cooker check-in Report button; owners can view AI usage; analytics splits text chat vs computer vision tokens/cost. |
| 3.9.10 | Cooker inspection is one live camera photo of cooker + kitchen (gallery uploads blocked); cooker controller shows a Beta badge. |
| 3.9.9 | Cooker leftover-on safety takeover (first 2 reminders, then fine), 30-minute reservations (3 days ahead, max 1 hour/day), and staff photo inspection to send reminders or fines. |
| 3.9.8 | Kitchen has Cooker 1 and Cooker 2, each with independent photo on/off, leftover-on fine, and IFTTT ON/OFF events. |
| 3.9.7 | Kitchen cooker on Controller: photo inspection on/off, local compressed JPGs kept 60 days, leftover-on fine, AC-style IFTTT ON/OFF webhook stubs. |
| 3.9.6 | Edit `next_payment_date` on existing payment receipts; staff can set next payment date on client Payment plan panel (`POST /manager/account-next-payment` syncs DB + package expiry). |
| 3.9.5 | Prisma `AccountNextPayment` model (per-email next payment date); receipt writes upsert DB + BIÊN NHẬN `next_payment_date`; `/rent-paid-status` prefers DB then sheet. |
| 3.9.4 | BIÊN NHẬN `next_payment_date` column: written on manager/manual/rent receipts (auto-added if missing); defaults monthly→1st next month, 3-mo→+3, 6-mo→+7; staff-editable on create forms; synced to client `Ngày hết hạn gói đã thanh toán`; resident account next payment date prefers latest receipt value via `/rent-paid-status`. |
| 3.9.3 | Manager payment receipts (existing client + Branch Tools manual/new-customer) now email the customer via Gmail after the BIÊN NHẬN sheet write; UI reports email success/failure. Staff display name set for Du Ái Phụng so blank Receiver falls back to `DU ÁI PHỤNG (BQT)`. |
| 3.9.2 | Hostel short-term guests (`SHORTTERM-*`) excluded from cleaning schedule: no auto/manual/self-assign, leftover tasks purged on guest import and overview; portal shows not-required notice (Schedule laundry/payment unchanged). |
| 3.9.1 | Notification Center deep links: staff support notifications open `/manager?view=support_chat&chat=…` (and auto-select that thread); resident `/support?chat=…` selects the personal tab. Fixes clicks that previously landed on manager Overview with no conversation. |
| 3.9.0 | Self-assign encouragement: occasional in-app coin promo (~every 4 days / 1–2× per week) plus Cozoro Assistant/Bee one-liner side jokes about higher self-assign rates (weekday x2 / weekend x2.5 / VN holiday x3). |
| 3.8.70 | Cleaning assign: one shared ranking for auto, manager list/bulk preview, release fill, and swaps; per-type 60-day fairness (kitchen vs trash); soft correction demotion; post-release re-place only when releaser is top underdue pick; reassign recalculates reward coins; algorithm documented in `docs/cleaning-auto-assign.md`. |
| 3.8.69 | Cleaning schedule purge only after confirmed departure (checkout form) or set-inactive — expired contract end / terminate alone no longer clears tasks while the account stays active. |
| 3.8.68 | Self-assign coin multipliers (x2 weekday / x2.5 weekend / x3 VN national holidays with calendar markers), 30-day self-assign horizon, Cozoro Hero awards (30k/50k/100k) with auto coin grant + notifications; auto-purge cleaning schedule on checkout / set-inactive (not merely expired end date). |
| 3.8.66 | Support/group chat image attachments (resident + manager; up to 3 compressed images; `ChatAttachment` + `api/data/chat-attachments/`); manager Web AI chat mobile UX (full-width master–detail + back-to-inbox). |
| 3.8.65 | Staff can open a selected resident’s full cleaning schedule (tasks, unavailability, self-assign, swaps) from client Tools and the bed-diagram quick actions. |
| 3.8.64 | Monthly D2/D7 bed occupancy snapshots and owner analytics; app-admin AI token/cost analytics; clearer cleaning availability safeguards. |
| 3.8.63 | Pending registration approvals now let owners, app admins, and managers edit the monthly discount; the original list rent is preserved and the approved contract price and additional terms are recalculated accordingly. |
| 3.8.62 | Cleaning schedule correction feedback: staff must pick (or add) reasons when fixing auto-assigned tasks; reasons persist and corrections are stored for RL. |
| 3.8.61 | Unify coin balance display to roster profile (fixes Account/Coins vs Home mismatch); hostel booking emails + in-app staff alerts on new/paid/confirm; manager-editable check-in instructions for long-term and short-term clients. |
| 3.8.60 | Stop all D2 background automation after permanent closure. |
| 3.8.54 | D7 bed layout: Room 1.1 beds 1–9 (3 bunks), Room 1.2 beds 10–15 (2 bunks) — fixes manager bed diagram and `BRANCH_LAYOUTS` to match physical floor plan. |
| 3.8.53 | Stripe hostel payments (auto VND receipts, manager list/detail/refund); pending hostel booking **Archive** and **Reject**; D2 new-registration closure shared across portal, API, and guest-booking standalone. |
| 3.8.47 | Deposit refund email: bilingual notice now lists deposit, unpaid fines (per line), unpaid gate tickets (per ticket), other deductions when refund is below auto-suggested, and final refund amount. |
| 3.8.45 | Prepaid rent marker: treat package as paid when contract end or sheet `Đã đóng phí tháng` applies, not only package expiry (fixes false “payment due” when expiry date is stale). Payment receipts: fix empty `Số giường` when writing from manager portal (header casing `Số giường` vs `số giường`). |
| 3.8.44 | Manager bed diagram / client list: hide red unpaid-rent ($) marker for residents on an active 3/6-month prepaid package (rent covered by package); still show $ when the package expired or add-on components (parking, gate, laundry, fines) are marked unpaid. |
| 3.8.42 | Billing and manager controls hardening: parking fee in rent calculations is now profile-driven (no fallback 200k from plate), manager rent status now supports owner/app_admin component-level unpaid tracking (rent/parking/gate/laundry/fines) so prepaid residents can still show unpaid add-ons, rent receipt coin credit only follows committed redemption records, deposit-refund contract lookup is more resilient for legacy contracts (termination/payment cache fallback), and manager coin summary current balance now falls back to history-derived net when profile balance is stale. |
| 3.8.39 | Payment reminder flows expanded: resident Notification Center now renders total due + expandable details inside each `PAYMENT_DUE` card, manager tools menu mobile clipping fixed, and contract termination safety tightened (removed quick terminate from tools menu + added final double-confirm). Rent paid/unpaid app truth now syncs back to Google Sheet column `Đã đóng phí tháng` (`TRUE`/`FALSE`) for the current month. |
| 3.8.38 | Payment reminders now show **total unpaid due** with an expandable **Details** breakdown in Notification Center, aligned with the blocking rent popup summary. Removed standalone termination checkout banner outside tools, and added `🧰 Tools` to the bed-diagram quick actions popup so managers can open the same client tools menu directly from diagram cards. |
| 3.8.37 | Client tab **Branch Tools** (D2/D7): manual receipt creation for non-database clients (`/manager/payments/create-manual`) with branch/receiver prefill, plus branch-wide notifications (`/manager/branch-broadcast`). Added resident first-open popup queue for branch notices (`/clients/branch-broadcasts/pending`, `/:id/read`) backed by `data/branch-broadcasts.json`. |
| 3.8.36 | Resident contract extension: optional **custom end date** (max 36 months from new term start) plus presets; API `newContractEndDate` + `extendClientContract` term union; tiered extension coins. **Contract approvals queue**: owners, app admins, and **managers** can view pending/rejected registrations and extensions (snapshot for extensions); only owners/app admins approve or reject; rejected items stay visible. |
| 3.8.33 | Owner-only Client -> Analytics payment dashboard: native bar/donut revenue charts, configurable grouping order (all payments, receiver, branch, category, bed, year, month), click/tap drilldown through each grouping level, and final payment receipt entry table |
| 3.8.29 | Cleaning swap requests: residents can offer coins (up to task reward) to another available resident to take over their cleaning slot; resident-to-resident coin transfer via Google Sheets on accept; `CleaningSwapRequest` DB table + migration; 6 new API routes (`swap-candidates`, `swap-requests` CRUD); inline swap flow UI in task card with candidate list and coin offer input; Swap Requests inbox section (received + sent, accept/decline/cancel); bilingual EN/VI `?` help panels for removal rules (with swap tip), auto-scheduling (4-step fairness algorithm), and swap flow |
| 3.7.2 | Manager deposit refund email (preview, editable amount, bilingual VI/EN, 5–10 business days); checkout step 5 deposit timing copy; API routes for deposit refund |
| 3.7.1 | Multi-month prepaid: full package calculator breakdown (register-style recurring lines, no deposit; laundry / gate / fines explicit); readable UI on manager package card and resident next payment |
| 3.7.0 | Named motorbike parking tiers per branch (`ParkingPricingTier`), manager Settings + registration multi-choice; portable dev start without `migrate deploy`; rebuild-restart / start-sandbox helpers |
| 3.6.10 | Multi-month prepaid: manager draft/confirm package total and note, in-app (`PREPAID_PACKAGE`) and email notify; resident next payment shows manager-confirmed amount vs engine estimate; `PrepaidPackageBilling` in Prisma |
| 3.6.9 | Resident personal support: optional Cozoro Assistant (Gemini) replies in the same thread as manager inbox; optional callback fields (phone, Facebook, other) on conversation; `ASSISTANT` message role; manager Messages workspace: open-maintenance count on tab + mobile nav badge, compact scroll area with sticky subtab row; `bot/README` clarifies `chatbot.cozorohome.com` as standalone HTTPS bot vs portal and Facebook as optional |
| 3.6.6 | Darken inactive nav items in dark mode (text-slate-100, hover white, removed black pill background) |
| 3.6.5 | Manager AI chat assistant (Gemini Flash 2.5) inline in Settings â€” add coins, create fine/receipt, query bed availability, navigate to views; chat history persisted in localStorage (20-msg cap); staff messages display as "Cozoro"; group-context polling skipped for staff sessions; IoT device controller grouped by branchâ†’areaâ†’floor, collapsed by default; dark mode toggle in manager Settings; tap sender name in support chat to view client details; auto-scheduler section collapsed by default; D7 cleaning task remove fixed (stale calendar event IDs no longer block DB deletion) |
| 3.6.1 | Duplicate active contract detection and resolution: bed diagram highlights duplicate clients (amber + ! badge); client detail panel shows all active rows sorted by Dáº¤U THá»œI GIAN with "Mark Inactive (âˆ’1)" button per old row; getActiveClientByEmail auto-picks latest Dáº¤U THá»œI GIAN row when duplicates exist; contract extension now generates a unique MÃƒ HD for the new row; support message sender names fixed (staff display name stored, not email); Google Sheet column schema documented in CLAUDE.md |
| 3.6.0 | Unified pricing management: Settings tab replaces Employees tab; long-term bed prices editable via full bed diagram (per-bed, by-room+tier, or by-branch+tier bulk modes); deposit auto-set equal to monthly price; discounts stored in Google Sheets "DISCOUNTS" tab with debounced write queue (30s flush, batched API calls); discount eligibility rules expanded (status, minMonths, referral, bed tier T/M/B, gender, occupation); registration form shows claimable discounts as checkboxes with bilingual EN/VI labels â€” registrant self-attests with proof-required notice; bed availability loads after branch + sex selection |
| 3.5.5 | Pre-login landing page with hero, vision (4 pillars), founder bio, cozorohome.com link; global EN/VI language toggle in header (visible on all pages including pre-login) |
| 3.5.4 | Manager delete for coins/fines/payments/laundry entries; laundry stats table redesigned (name, start, end, machine â€” 1 row per entry); fix laundry overlap from old-system events with wrong end times (always use machine duration); open slots limited to current month; fine creator field shown to residents and managers; About section collapses by default |
| 3.5.3 | Hide air fryer section entirely for D2 users; hide microwave section entirely for D7 users (no "branch only" message â€” section simply absent); About section on account page (app history, Dr. Trong Nguyen, Facebook link) |
| 3.5.2 | D2 microwave controller: IFTTT trigger, pre-use inspection (Clean/Dirty/Damage), 5-min cooldown window, current/last user display, usage logged to Google Sheet (Name/Time/Email/Inspection columns) |
| 3.5.1 | Hide Contract Status card for inactive clients; fix session flash (users seeing login screen on page return) by deferring login-required UI until localStorage is read |
| 3.5.0 | Short-term portal merged into client list (Long term / Short term tabs); bed pricing diagram UI with T/M/B tiers (150k/250k defaults); manager permissions modal sticky footer fix; inactive tab compile fix; short-term booking confirmation (imports standalone booking app guest into main portal with auto account creation); contract termination + checkout form; manager can book services (bed 0); manager permissions data model (per-branch + per-category read/write, owner-configurable) |
| 3.3.4 | Manager password reset, relaxed contract expiration access, optimized extension flow |
| 3.3.0 | Auto-scheduling (15-day horizon, 60-day fairness), monthly release limit (3/month), evasion penalty (100k VND), staff names on receipts, payment sheet fix |
| 3.2.2 | Nav badges (laundry/cleaning/message/account), cleaning self-assign fix for today + 8pm takeover, manager iMessage UI |
| 3.1.1 | iMessage-style messaging, cleaning bonus |
| 3.0.2 | Manager tabs, updated badge |
| 3.0.0 | Full feature launch |

---

## Error Boundaries

Every route in `portal/app/**/error.tsx` uses either:
- `CriticalRouteError` â€” for critical services (bookings, controller, laundry) â€” auto-retries after 8s
- `StandardRouteError` â€” for standard pages â€” manual retry only

`portal/app/global-error.tsx` is the last-resort fallback (renders its own `<html>`).

---

## Commit / Branch Convention

- Active branch: `main` (do not use `sandboxing`)
- Feature work: short-lived branches based on `main`, then merge into `main`
- Commit messages follow: `type: description` (e.g. `feat:`, `fix:`, `chore:`)
- Release commits should bump the visible version when user-facing behavior changes
- **Version scheme** (`portal/lib/app-version.ts`, `portal/package.json`, `api/package.json`): use **semver-style `MAJOR.MINOR.PATCH`** (e.g. `3.7.4`, `3.7.11`, `3.7.23`). The PATCH segment **may exceed 9** — `3.7.11` is normal; do not jump to `3.8.0` just because PATCH is “double digits”. Reserve **`3.8.0`** (MINOR bump) for **larger** product releases the team treats as a minor milestone, not for routine fixes/features.
- When asked to "commit and push", first confirm whether the user wants:
  - commit only
  - push branch to GitHub
  - or refresh the local production app
- These are separate operations and should not be assumed to be the same
