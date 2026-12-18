# Servora

India-first, multi-tenant hospitality ordering SaaS — guests scan a table QR,
order and pay from their phone; kitchen, waiters, managers and platform admins
work on one system.

> **Status: frontend-only milestone.** Every screen renders synthetic demo
> fixtures (`src/modules/*/fixtures.ts`). Ordering, payments and sign-in are
> demonstrative — the backend ships in the next milestone. See
> `docs/IMPLEMENTATION_STATUS.md`.

## Stack

- **Next.js 16** (App Router, TypeScript, Turbopack)
- **Tailwind CSS v4** — brand tokens as CSS custom properties
- **Radix UI** primitives (shadcn-style, in `src/components/ui`)
- **TanStack Query** (server state, wired for the backend), **Zustand** (cart)
- **Zod** form validation, **Recharts** analytics, **react-qr-code**
- Fonts: Manrope (display) + Inter (UI) via `next/font` (self-hosted at build)

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # production build
pnpm lint       # eslint
pnpm exec tsc --noEmit  # typecheck
```

Node 20+ / pnpm 12. No services or env vars required for the frontend preview.

## Where to look

| Surface | Route |
|---|---|
| Marketing | `/` `/features` `/pricing` `/demo` `/contact` `/support` |
| Guest (demo QR) | `/q/svqr_k7Xm2pQ9vL4nR8tB` → `/menu` `/cart` `/checkout` `/orders/tok_ord_1042` `/bill` `/receipt/tok_ord_1041` `/help` `/feedback` |
| QR failure states | `/q/svqr_demoRevoked01` (revoked), `/q/svqr_demoNoSession` (closed), `/q/anything` (invalid) |
| Workforce auth | `/login` `/invite/:token` `/reset-password` `/select-outlet` |
| Merchant | `/merchant/overview` (+ orders, menu, outlets, service-points, qr, sessions, payments, refunds, staff, requests, reports, feedback, onboarding, subscription, settings) |
| Kitchen KDS | `/kitchen` `/kitchen/history` `/kitchen/settings` |
| Staff | `/staff/tables` `/staff/orders` `/staff/requests` `/staff/bills` |
| Platform admin | `/admin/overview` (+ businesses, plans, subscriptions, payments, support, audit, health) |

## Repository layout

```
app/                 # routes (marketing, guest, auth, merchant, kitchen, staff, admin)
src/components/      # ui primitives + brand + per-surface components
src/modules/         # domain fixtures (tenancy, menu, orders, payments, …)
src/server/demo/     # fixture accessors — map 1:1 to future /api/v1 handlers
src/lib/             # money (integer paise), dates (Asia/Kolkata), i18n, types
public/brand/        # approved Servora artwork (do not alter)
docs/                # PRODUCT_SPEC.md, IMPLEMENTATION_STATUS.md
```

## Rules that matter here

- Money is integer **paise**; never float currency math (`src/lib/money.ts`).
- No invented prices/taxes/discounts — plans render "unpriced" until the owner
  approves amounts.
- QR tokens are opaque identifiers, not credentials; ordering needs an open
  session.
- Demo data is always labelled; nothing simulates a live payment success.
- Approved logo artwork only — see `docs/Servora_Brand_Guidelines.pdf`.
