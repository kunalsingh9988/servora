# Servora — implementation status

Milestone IDs and statuses per docs/PRODUCT_SPEC.md §12.
Statuses: NOT_STARTED / IN_PROGRESS / BLOCKED / VERIFIED

## Sessions

### 2026-12-18 — Frontend foundation (owner-assigned, supersedes strict A0 order)

The owner requested: *"Only build the front end for now; backend later."*
This session therefore delivers the complete UI surface against synthetic
fixtures — spanning A0 scaffolding, A1 base UI theme, and the route/UI shells
for A2–A6 — with **no backend, no database, no real auth or payments**.

**What exists**

- Next.js 16 + TS + Tailwind v4 + Radix primitives, pnpm, Vercel deploy.
- Approved brand assets in `public/brand/` (owner-supplied SVG lockups;
  icon mark extracted from the vector as permitted by the guidelines).
- Semantic design tokens (indigo #1B089B / lavender #A195FB palette),
  light + dark themes, Manrope display / Inter UI fonts.
- **Marketing**: `/` `/features` `/pricing` (unpriced, per spec) `/demo`
  `/contact` `/privacy` `/terms` `/support` — all demo-labelled.
- **Guest PWA shell**: `/q/[token]` resolver (active / revoked /
  no-session / invalid states), `/menu` (search, category chips, EN/HI
  toggle, dietary markers, variants & option groups with min/max),
  `/menu/item/[id]`, `/cart` (Zustand-persisted, session-scoped, max-qty),
  `/checkout` (pay-at-counter; online shown disabled), `/orders/[token]`
  (status timeline), `/bill`, `/receipt/[token]` (printable), `/help`
  (request types + cooldown), `/feedback`.
- **Workforce auth shells**: `/login` `/invite/[token]` `/reset-password`
  `/select-outlet` — forms only.
- **Merchant**: overview KPIs, orders list/detail with status actions,
  menu items/categories with publish-availability-soldout toggles, outlets,
  service points, QR sheet (react-qr-code, printable, rotate demo),
  sessions, payments, refunds, staff + invite dialog, requests, reports
  (Recharts + CSV export with formula-injection escaping), feedback,
  subscription entitlement, settings, launch checklist.
- **Kitchen**: live ticket board (columns, timers, reject, offline badge,
  sound toggle), history, settings.
- **Staff**: floor map with per-table balance/requests, orders, requests
  board, bills.
- **Platform admin**: overview, businesses, plans (unpriced), subscriptions,
  payments review, support, audit, health.

**Fixture integrity**

- Two restaurant tenants + one hotel (gated) in `src/modules/*/fixtures.ts`.
- Order totals/bill balances/payment ledger are internally consistent.
- `src/server/demo/index.ts` accessors map to the future `/api/v1` contract.

## Milestone tracker

| ID | Status | Notes |
|---|---|---|
| A0 Discovery/design | IN_PROGRESS | Spec committed at `docs/PRODUCT_SPEC.md`; schema draft deferred to A1 |
| A1 Foundation | IN_PROGRESS | Scaffold + theme + fixtures done; DB/migrations/RLS/CI pending |
| A2 Merchant setup/menu/QR | IN_PROGRESS | UI complete; server persistence pending |
| A3 Guest commerce + order engine | IN_PROGRESS | UI complete; quote/idempotency server pending |
| A4 Kitchen/service workflow | IN_PROGRESS | UI complete; realtime/outbox pending |
| A5 Payments & reconciliation | NOT_STARTED | Shown disabled; sandbox adapter next |
| A6 Merchant/Admin/commercial | IN_PROGRESS | UI complete; enforcement pending |
| A7 Hardening/QA | NOT_STARTED | axe/E2E/security pass scheduled |
| A8 Pilot deployment | NOT_STARTED | Owner authorization required |
| B1 Hotels | NOT_STARTED | Fixture exists; features gated |
| B2 Commercial extras | NOT_STARTED | |
| C1 Integrations | NOT_STARTED | |

## Known gaps

- All mutations are client-side demo state; nothing persists.
- No tests yet (Vitest/Playwright land with A1/A7).
- Real-time status is simulated (`setTimeout`), not a channel.
- `ONLINE_PAYMENT_ENABLED` is false everywhere — by design.
