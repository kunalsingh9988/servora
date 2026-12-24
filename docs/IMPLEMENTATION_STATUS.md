# Servora — implementation status

Milestone IDs and statuses per docs/PRODUCT_SPEC.md §12.
Statuses: NOT_STARTED / IN_PROGRESS / BLOCKED / VERIFIED

## Sessions

### 2026-12-23 (later) — Backend live and verified end-to-end

Schema applied to the project database (direct postgres connection —
`db.<ref>.supabase.co` works with the database password; the apply script
tries poolers as fallback). Two production-grade fixes were needed beyond
the first-cut schema, both now canonical in `supabase/schema.sql`:

- **API grants**: tables in `public` need explicit `grant … to authenticated
  / service_role` — without them PostgREST returns 42501 for every call.
- **Provisioning deadlock**: `INSERT … RETURNING` requires the row to pass
  SELECT policies, but a fresh tenant has no members yet — solved with the
  security-definer `provision_tenant` RPC (atomic, idempotent).

**Verified against the live project** (headless browser, two independent
sessions): sign-in → provisioning → wizard writes 4 tables + categories +
item to Postgres → QR generation → guest scan resolves to the real menu
with correct table branding → order placed with correct tax math
(#1002: ₹249×2 + 5% = ₹522.90) → kitchen board receives the ticket over
Realtime without reload → accepting it moves the guest's tracker to
"accepted" live across sessions. Zero console errors.


### 2026-12-23 — Supabase backend wired (schema application pending)

The owner supplied live Supabase credentials (new-style `sb_publishable` /
`sb_secret` keys — the legacy JWT keys on the project are inactive). The
localStorage demo runtime is removed; the app now runs on the real backend:

- **Auth**: email/password sign-in/up with real sessions (@supabase/ssr
  browser/server/middleware clients), sign-out in staff chrome, identity
  (owner/outlet/business) rendered from live membership rows.
- **Provisioning**: first login materialises tenant + primary outlet +
  owner membership from signup metadata (`src/server/provision.ts`).
- **Onboarding wizard** writes service points, categories, items, photos
  (Supabase Storage `menu-images` bucket) and generates per-table QR tokens
  — all Postgres rows under RLS.
- **Guest loop**: `/q/[token]` is now a route handler — resolves the QR
  server-side, sets `sv_point`/`sv_table`/`sv_outlet` cookies, and ordering
  flows through service-role API routes (`POST /api/orders`,
  `GET /api/orders/[token]`). Guests never touch the database directly;
  prices are re-quoted server-side and order numbers allocate atomically
  per outlet-day (`next_order_number`).
- **Realtime**: kitchen board + merchant orders subscribe to postgres
  changes on `orders` (RLS-scoped to the signed-in tenant).
- **Menu/service-points/QR management**: real CRUD against the live tables.
- Sample-café fixtures still render for signed-out visitors; signed-in
  merchants see honest empty states (`ProfileGate` is now auth-driven).

**Schema**: `supabase/schema.sql` (idempotent — 8 tables, RLS policies,
realtime publication, storage bucket) + `scripts/apply-schema.mjs`
(`SUPABASE_DB_PASSWORD=… node scripts/apply-schema.mjs`, tries direct host
then poolers). **BLOCKED: the project's database password was never
provided and the project isn't visible in the dashboard org currently
logged in — needs either the password or a Management API personal access
token.**

Verified without schema so far: real login → session cookie → sidebar
identity → honest empty states; production build passes; env vars set in
Vercel (production/preview/development).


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

### 2026-12-19 — Real onboarding wizard + browser-local live order loop

Owner direction: new signups must NOT sit on autopopulated sample data —
they onboard their real restaurant, and QR codes generate only after setup.

**What exists now**

- 6-step onboarding wizard (`/merchant/onboarding` when a workspace profile
  exists): welcome → tables/service points → categories → menu items →
  dish photos (client-side WebP compression, `src/lib/image.ts`) → QR
  generation. Progress persists across sessions.
- `src/components/merchant/workspace-store.ts` — three persisted stores:
  workspace config (tables/categories/items + QR tokens), live orders
  (guest checkout writes; merchant orders + kitchen read), guest session
  (scanned table). Adapters expose workspace rows as spec domain types so
  shared components render them unchanged.
- Merchant surfaces switch on profile: menu items/categories (full CRUD,
  photos, sold-out/availability toggles), service points, QR grid
  (regenerate missing, rotate tokens, print sheet).
- Guest loop end-to-end: scan `/q/wsqr_*` → owner's real menu with photos
  + restaurant branding → cart → checkout writes `wso_*` order → merchant
  orders list + live kitchen board update instantly → kitchen advancing
  the ticket reflects on the guest tracking page (`/orders/wso_*`).
- Reset on `/demo` clears workspace + orders + guest session.
- Still browser-local (localStorage): this is the demo runtime, not the
  backend. The same shapes map 1:1 onto the `/api/v1` contract for A1–A4.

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

- Workspace data persists browser-locally (localStorage); the real backend replaces it with tenant-scoped Postgres. Staff panel + bill flow still read fixtures in workspace mode.
- No tests yet (Vitest/Playwright land with A1/A7).
- Real-time status is simulated (`setTimeout`), not a channel.
- `ONLINE_PAYMENT_ENABLED` is false everywhere — by design.
