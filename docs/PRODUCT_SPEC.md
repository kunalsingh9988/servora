# SERVORA — Devin end-to-end engineering master specification
Version 1.0 | India-first hospitality SaaS | Founder: Kunal Singh

## How to use this specification
This is the enduring product and engineering contract, not a request to finish everything in one opaque session. Put it in the repository as `docs/PRODUCT_SPEC.md`, commit it, and use the milestone prompts at the end one at a time. A new Devin session should read this document, the repo instructions, the current milestone, and previous PRs. Keep one dependency chain; parallel work is appropriate only for genuinely independent tasks with explicit ownership. Do not launch multiple sessions that edit the same schema or shared modules.

### Initial instruction to Devin
You are the lead full-stack engineer and delivery owner for Servora. Build a working multi-tenant hospitality ordering SaaS, not a UI-only prototype. The founder is a front-end developer and product designer; produce maintainable, well-documented code with reproducible local development. Start by inspecting the connected repository, its instructions, dependencies, and assets. If blank, scaffold it as specified below. If it already contains code, preserve existing conventions compatible with these requirements and propose necessary deviations before changing them.

Read the current specification, brand guidelines, and owner setup checklist. First deliver an implementation plan: existing repo findings, architecture, schema and access isolation strategy, dependencies, milestone breakdown, relevant assumptions, external services and expected costs, acceptance tests, and blockers. Create/update `docs/IMPLEMENTATION_STATUS.md` with milestone IDs and statuses. Implement milestone A0 only during the first session unless the owner explicitly assigns more. At each later milestone provide a focused PR, evidence, and next steps. Do not make paid purchases, expose secrets, merge to main, overwrite live data, deploy production, or enable real payments without explicit owner authorization.

## 1. Product vision and release boundaries
Servora lets guests at cafés, restaurants, counters, and hotel rooms scan a stable QR code; browse the outlet's menu; customize and order meals; pay using supported online methods or an authorized pay-later method; track their order; request assistance; and receive a receipt without installing a native app or creating an account. Owners, kitchen staff, service staff, and platform administrators operate distinct permission-controlled interfaces on one system.

Primary target: independent cafés and restaurants in Bhilai, Durg and Raipur; design for India, INR, Asia/Kolkata business reporting, English and Hindi. Support hotel room service after the core pilot is reliable. Do not claim affiliation with OYO or use its name/logo in public assets without permission. Independently operated properties may be onboarded only with authorization.

Business model: merchant SaaS subscriptions, not a percentage of food orders. Third-party charges are separate. Desired initial pilot: up to 10 merchants, minimum viable cash expenditure, no mandatory POS replacement. Build with open-source components, local development, and existing owner accounts; never promise all hosting, Devin usage, transaction, printing, domain, SMS or compliance costs are zero. Do not rely on a free tier unless current terms permit the intended commercial use, quotas, and durability. Document verified provider terms, checked dates, usage limits and migration paths before provisioning. Prefer manual merchant onboarding, manual billing, browser receipts, and existing devices during initial pilots.

Release flags:
- P0 (first 10 pilot merchants): full restaurant ordering, scan/session, menu + cart, online payment sandbox and approved live payment integration behind a flag, pay-at-counter, consolidated bill, KDS, waiter panel, QR management, basic analytics, platform admin, manual plan entitlements, secure tenant isolation, receipts, service requests, deployment and ops.
- P1 (commercial expansion after pilot): hotel room mode and stay verification, departmental requests, branding, offers, CSV menu import, additional analytics, subscriptions automation where approved, loyalty and split bills as specifically approved.
- P2 (separate integration projects): POS/PMS, printer/KOT integration, WhatsApp notifications, AI-assisted menu extraction with human approval, inventory/accounting, referrals, delivery partnerships. Model extension points now; do not invent undocumented provider integrations or display fake functionality.
- Guest experience is mobile web/PWA. Native iOS/Android is outside P0/P1; no app-store fees or downloads required.
- Completion means all selected scope works end-to-end in a reproducible environment, not that third-party permissions or an unapproved production deployment are complete.

## 2. Architecture: lean modular monolith
Default for new repo: one TypeScript Next.js App Router app, Node runtime for server routes, React, Tailwind CSS, accessible shadcn/ui primitives, Zod input validation, TanStack Query for server state and mutation invalidation, Zustand only for ephemeral cart state where helpful. PostgreSQL via Supabase with migrations in version control, Supabase Auth for workforce accounts, Postgres row-level security (RLS) as defense in depth and documented server authorization, private/object storage with controlled read access, Supabase Realtime or a server-mediated subscription using authorized scopes, polling fallback. Prefer a single deployment over six separately billed services. Do not add Redis, queues, microservices or paid SaaS by default; use a persistent PostgreSQL outbox, lease/claim SQL, bounded retries and scheduled reconciliation. If a short-lived serverless runtime cannot support a continuous worker, implement bounded idempotent scheduled work through a supported scheduler or documented external worker. Never depend on an in-memory queue.

Use stable, compatible versions of dependencies from real official documentation; pin with lockfile and a supported Node LTS. Verify actual commercial hosting terms and resource limits. Use a deployment adapter/environment-neutral configuration. The existing startup blueprint proposed a NestJS/Prisma/Turborepo stack; the lean single application is the recommended pilot alternative. If a substantial existing monorepo exists, preserve it and adapt these domain boundaries instead of migrating blindly. Record approval/ADR for deviations. Avoid frameworks that complicate deploying and testing.

Suggested repository:
```
servora/
  app/
    (marketing)/          # marketing pages, pricing, public support
    q/[token]/            # QR resolver
    (guest)/              # menu, cart, checkout, order tracking, receipt
    (auth)/               # workforce sign-in, invitation, recovery
    (merchant)/merchant/  # tenant management
    (kitchen)/kitchen/    # kitchen display
    (staff)/staff/        # serving staff
    (platform)/admin/     # restricted platform administration
    api/v1/               # typed route handlers, webhooks
  src/
    components/{ui,guest,merchant,kitchen,staff,platform}
    modules/{identity,tenancy,menu,locations,sessions,orders,billing,payments,
             refunds,requests,analytics,subscriptions,notifications,audit}
    server/{db,authz,security,payments,outbox,telemetry}
    lib/{money,dates,errors,validation,i18n,config}
  public/brand/
  supabase/{migrations,seed.sql,config.toml}
  tests/{unit,integration,e2e,fixtures}
  scripts/
  docs/{PRODUCT_SPEC.md,ARCHITECTURE.md,IMPLEMENTATION_STATUS.md,API.md,
        DATA_MODEL.md,SECURITY.md,DEPLOYMENT.md,OPERATIONS.md,PILOT_RUNBOOK.md}
  .github/workflows/ci.yml
  .env.example
  AGENTS.md
  README.md
```
Use conventional domain boundaries, typed APIs, no unbounded global state, no direct client SQL for privileged mutations. Keep database types generated from actual migrations. Use transactions or narrowly scoped SQL functions for multi-row atomic work; enforce authorization within functions and restrict execution permissions. Do not use a database service-role key as a universal bypass; if a service key is required for webhook/outbox/admin jobs it must be server-only with explicit scoped checks.

## 3. Branding, UI/UX and accessibility
Source of truth: owner-supplied Servora_Brand_Guidelines.pdf and all approved assets. Do not generate a new logo, alter its vector path, change its proportions, or retype the wordmark using a font. Prefer supplied editable SVG lockups on appropriate backgrounds. Use approved icon-only mark extracted from the vector when needed, not a clipped wordmark. Palette: royal indigo #1B089B, lavender #A195FB, black #000000, near-white #FEFEFE; supporting #F5F3FF, #E8E4FF, #615D75, #151329, #1D7651. Define semantic CSS custom properties for background, surface, text, muted, primary, on-primary, border, focus, success, warning, error. Light CTA indigo with white text; dark CTA lavender with black text; verify real contrast. Proposed display Manrope Bold, interface Inter; self-host licensed font files or use sensible local fallbacks. Preserve brand wordmark artwork.

Aesthetics: premium hospitality tech, generous but efficient spacing, curved geometry echoing the mark, strong contrast, appetizing genuine merchant food photos, visual clarity not decoration. No irrelevant gradients, fake awards, unlicensed photos, decorative metrics, excessive pill badges or needless copy. Use original interface, not visually indistinguishable copies of competitor apps. Figma link, if provided, takes priority over sample screen layouts in guidelines, subject to accessibility and feature requirements.
- Design breakpoints: mobile 320/375/390/430, tablet 768, desktop 1024/1440. No horizontal overflow; support mobile landscape, safe-area insets, keyboard navigation and 200% zoom.
- Guest: mobile-first, no login wall, menu categories/search, item imagery where available, sticky cart CTA, precise price breakdown, accessible dialogs and status text. Keep outlet branding primary, Servora as unobtrusive powered-by.
- Operations: desktop sidebar and compact mobile navigation; readable tables, filter/search/sort, good empty states, keyboard controls, responsive status board. KDS large readable tickets and timer, no color-only cues, offline/reconnect indicator, optional user-enabled sound and acknowledge button.
- Accessible form labels and errors; focus management, visible focus, modal escape, live order announcements, touch targets 44x44 px where possible; target WCAG 2.2 AA and test using automated axe plus manual keyboard checks. No claim of certification.
- Theme: guest follows system or toggles; default workforce light; remember preference; dark mode for kitchen/night use. Do not leak tenant-specific cached data between users.
- Locale: translation dictionaries for English/Hindi (at least P0 key navigation and status messages; merchant-provided translated menu fields with English fallback). Use Intl for currency/date; retain exact user-entered names. No machine-generated claims for dietary or allergens.

## 4. Roles, permission model, tenancy
Hierarchy: Platform -> Business (tenant) -> Outlet/property -> Service point (table, counter, room) -> Active service session -> guest membership/order. A user can belong to several businesses/outlets with separate memberships; tenant switching revalidates context. Do not infer permissions from a client-supplied tenant ID, UI visibility or email domain.

Role matrix (enforce server + database):
- Anonymous guest: read active published menu for a resolved point; no other tenant data. Session-bound guest can submit and read their own orders, request help, optionally view/pay consolidated bill only when granted explicit permission by session policy. Never show another guest phone, notes or identifiers.
- Business owner: own-business settings, outlets, menus, staff invites, QR, order management, plan and full business analytics. Owner-only sensitive changes and refunds subject to explicit permissions and audit.
- Outlet manager: assigned outlets, availability, session activation/closure, acceptance/authorized cancellations, reports, staff assignment, authorized offline settlement; no other outlet access or owner-only financial account change.
- Kitchen: assigned outlet/department, relevant tickets and item notes, authorized transitions; cannot change prices, refunds, plan or guest details.
- Waiter/service staff: assigned table/outlet requests, manual order entry, serve, bill request, optional explicit cash settlement permission. Cannot access card/bank data or unrelated guests.
- Reception/department: P1 assigned properties, stay activation/closure and relevant service tasks; limited guest info.
- Platform support: minimal merchant metadata, support cases, no routine access to guest PII or merchant finances. Grant narrowly scoped, time-bounded support access only with approval and audit.
- Platform admin: tenant/plan administration, suspensions, global health, auditable elevated access; MFA required for production admin, no hidden unrestricted impersonation, no self-registration.
Define permissions constants, default denial, explicit membership/role tables, revoke access immediately, record role changes. Invitations expire and can be used once. Verify all RLS policies INCLUDING INSERT, UPDATE, DELETE, object storage, realtime subscriptions, RPCs, views and service role paths. Use separate tenant test fixtures. Never trust raw UUID or predictable order number as access authorization.

## 5. Interfaces and routes
Route names are suggested; document final URLs and keep permanent QR URLs backward compatible.
| Interface | Routes/screens |
|---|---|
| Landing | /, /features, /pricing, /demo, /contact, /privacy, /terms, /support |
| QR guest | /q/[opaqueCode], /menu, /menu/item/[id], /cart, /checkout, /orders/[publicToken], /bill, /receipt/[publicToken], /feedback, /help |
| Workforce auth | /login, /invite/[token], /reset-password, /select-outlet |
| Merchant | /merchant/overview, /onboarding, /outlets, /menu, /menu/categories, /menu/items, /orders, /orders/[id], /service-points, /qr, /sessions, /payments, /refunds, /staff, /requests, /reports, /feedback, /subscription, /settings |
| Kitchen | /kitchen (new/accepted/preparing/ready), /kitchen/history, /kitchen/settings |
| Staff | /staff/tables, /staff/orders, /staff/requests, /staff/bills |
| Property P1 | /merchant/rooms, /merchant/stays, /staff/department |
| Admin | /admin/overview, /admin/businesses, /admin/plans, /admin/subscriptions, /admin/payments, /admin/support, /admin/audit, /admin/health |
Routes scoped by authenticated tenant context/session; never use route path alone to authorize.
Landing: feature and workflow descriptions, demo CTA, contact form rate-limited or mail link, accessible FAQ, only approved plan pricing and policies. Use demo clearly labeled and separate from real orders. No unverified claims of ROI.

## 6. Feature specifications and acceptance criteria

### 6.1 Merchant onboarding and configuration
Platform admin creates/approves business, sends one-time owner invitation. Owner signs in, verifies email, completes business details (legal/trading name, contact, venue type, address, timezone, country, currency), outlet details (display name, operating hours, service modes, logo, instructions), permitted payment methods, menu setup and service points. Draft vs published states; guided launch checklist indicates missing prerequisites. Admin may create pilot entitlement with expiration, audit and extend with reason. Owner can preview published menu, toggle outlet closed/paused and set open hours with overnight support. Closed outlets display menu if desired, disable ordering, preserve access to active orders/support. No bank credentials stored; only approved provider reference. Merchant can manage more than one outlet when entitled. Deactivation never deletes historical orders or paid receipts.
Acceptance: new owner can onboard a test outlet, publish one item, create 3 table QRs, activate a session, place and complete a test order. An invited user cannot access another tenant. Changes tracked in audit.

### 6.2 Menu management
Merchant CRUD categories and items: name, description, display image, price in paise, available/sold out, visible/published, veg/non-veg/egg classification if provided, allergens/dietary notes explicitly merchant-supplied, popular flag, sort order, variants, option groups (required/min/max), add-ons, per-variant price and availability, language labels, tax classification selected by merchant. Images: validate upload signature/type, size, dimensions, strip metadata/re-encode where feasible, random object keys, storage scope, no unsafe SVG uploads. Use controlled images; provide alt text. Soft-delete/archival keeps references and order snapshots. Sort by display order and deterministic tie breaker. Draft/publish changes with version/timestamp; offer simple bulk availability and CSV import P1 with preview and validation, never publish AI-extracted values without review.

Guest menu: branded header, display point and session, category chips/navigation, search, filters where data exists, skeleton/empty/error states, item details, optional photo, options and instructions. No claims of allergy safety; show ask-staff notice. Guest sees current menu but cart is revalidated before order. Cart stored locally scoped by tenant/outlet/service session with TTL and no payment data. Reset on new service session or explicitly confirm moving context; never mix outlets. No unlimited quantity; configure max per line and order. Price changes return a fresh quote and require confirmation.
Acceptance: merchant changes item price or sold-out status and guest checkout revalidates. Variant/option cardinality enforced server-side. Old orders retain old price/name. Private draft menu is inaccessible publicly.

### 6.3 QR, service points and active service sessions
Generate cryptographically random opaque QR token (>=128 bits entropy) mapped to service_points. Stable HTTPS URL /q/[token]; no tenant/table identifiers or personal data required in QR. Printable SVG/PDF/PNG with proper quiet zone, high contrast, venue/table label and scan instructions; validate generated QR by decoder. Bulk print/download; activate/deactivate/revoke/rotate a point token, replacement invalidates old code. QR is an identifier, NOT proof of presence. Point types TABLE, COUNTER, ROOM. Display friendly table label, no exposure of sensitive room occupancy info.
P0 default: staff opens a table session with optional per-session PIN for remote-order defense, or staff must approve unpaid orders according to outlet setting. Guests scan and can view menu; ordering requires active session and session binding validated on server. Create a guest membership with random server-issued token stored hashed, HTTP-only secure SameSite cookie, scoped to outlet/session, short expiry, revocation on session closure; no login. Multiple guest devices can join the same active session; each sees own order, a bill view only when authorized. Rate-limit QR resolution, PIN attempts, join and order; no enumeration. Counter pickup can create controlled short-lived sessions from an active point with staff approval where configured.
Session states OPEN -> CLOSING -> CLOSED; expiry and revocation; no new checkout while CLOSING. Prevent concurrent active sessions for same table/room via unique partial constraint/transaction. Closing allowed only if no unresolved orders, unpaid balance, pending payments or refunds requiring settlement, or authorized override with reason and appropriate operational policy. Room stay verification handled in P1.
Acceptance: old/disabled QR cannot start order; stable QR works across menu updates; copied QR without active session cannot place order; second table session cannot collide; closed/revoked sessions deny new checkout and submissions, receipts recover via independent scoped access.

### 6.4 Cart, order quote, checkout and order creation
Cart supports item quantities, remove/edit, variants, add-ons, special instructions (length limited, escape text), optional customer name/phone only if required by policy, accessible payment selector, item subtotal, applicable discounts, tax breakdown, other explicitly authorized charges, total. Do not invent taxes, mandatory service charges, or discount policies; default no tax calculation until configured by owner for pilot/demo. Business must approve tax model and invoice requirements before launch.
Server quote endpoint validates active session/merchant eligibility, menu published/availability, price version, variant/option constraints, quantities, safe text, opening hours, current tax/discount rules, authorized payment methods. Return quote ID, server-computed line and total integer paise, currency, pricing version, expiry, errors and updated items. Recheck all at create; calculate on server and snapshot item names, variants, addons, unit prices, tax/discount basis, quantity, effective totals. Deterministic rounding: integer paise using documented per-line rounding and bill allocations; no floating point currency math. No client-provided price/trusted total.
Create order using client-generated idempotency key scoped to authorized guest/session; store fingerprint and response. Repeating same key/payload returns same order; conflicting payload returns 409. Transaction creates order, immutable item snapshots, status history, bill allocation and durable outbox as appropriate. In online mode start non-dispatchable order/payment intent; verify payment before queue. In pay-later mode create explicitly unpaid eligible order, staff acceptance where required.
Support order rounds: each order has own lifecycle and is linked to session/bill. Never silently merge into an existing ticket. Guest can see their prior orders and add another order. Show pending payment recovery, refresh-safe tracking, no duplicate order on double click/back/refresh.
Acceptance: manipulate client total -> server rejects or ignores; concurrent duplicate submissions create exactly one order; stale price -> re-quote; sold out -> clear item conflict; required addons enforced. P0 guest can select menu, customize, checkout and track without account.

### 6.5 Status machines, KDS and fulfillment
Separate order fulfillment, payment and bill states; do not conflate paid with delivered.
- Order: AWAITING_PAYMENT -> PLACED (only verified capture); PLACED -> ACCEPTED or REJECTED; ACCEPTED -> PREPARING -> READY -> SERVED -> COMPLETED; permitted CANCELLED transitions according to authorized policy; rejected/cancelled terminal except refund workflows. Pay-later starts PLACED. Expired unpaid payment intent -> CANCELLED if provider reconciliation confirms not captured; late verified capture on cancelled order creates refund/review path, never silently dispatch. Allow operationally authorized READY/SERVED state correction only via audited explicit policy.
- Payment attempts: CREATED -> PENDING -> AUTHORIZED (if provider supports) -> CAPTURED; FAILED/EXPIRED; captured amounts can have PARTIALLY_REFUNDED/REFUNDED aggregate; disputed/review state distinct. Only accepted verified provider events can mark online captured. Manual cash settlement distinct from online, permission-controlled.
- Bill: OPEN -> PAYMENT_PENDING -> SETTLED -> CLOSED; unpaid/open adjustments or refund review must not be hidden. Track balance = bill payable minus accepted allocated settlements plus applicable reversals. Preserve immutable settlement ledger; overpayment/late capture review.
- Hotel/service request: OPEN -> ACKNOWLEDGED -> IN_PROGRESS -> COMPLETED/CANCELLED; assignments and timestamps.
Validate allowed transitions, role, expected row version (optimistic concurrency) and outlet. Transaction writes event + outbox. Return 409 on stale transition. No direct status patch from client.
KDS: new tickets with order number, table/room, age, dishes/quantities/options/instructions, payment indicator (minimal), accept/reject with reason, preparation queue, mark ready, ticket history. Multiple kitchen devices synchronize; optional sound after gesture; status chips + text. Notification: durable database/outbox; process after commit, authorized realtime events include IDs/version not excessive guest PII; reconnect fetch authoritative tickets and poll with bounded interval/backoff. Out-of-order/duplicate events must not regress status; fetch current version. Heartbeat/connection state, manual reload, prior ticket persistence; if realtime unavailable polling still works. Offline guest menu may show cached view with stale label only; do not submit orders/payments offline.
Staff: see assigned points, ready tickets, mark served, manual order entry with same quote validation and idempotency, service requests, bill/cash settlement only if authorized. Manual fallback during outages documented; no simulated order success.
Acceptance: paid or authorized unpaid order appears in correct KDS; kitchen cannot see other tenant; double transitions conflict; disconnect/reconnect resyncs all active tickets, no lost orders; guest sees status propagation through served.

### 6.6 Payments, refunds and consolidated bill (critical)
Integrations are gated. Implement PaymentProvider interface with mock/sandbox/test adapter, and a real Razorpay adapter only against verified official provider documentation and owner-approved merchant account/settlement configuration. Optional Cashfree only after owner selects it. Do not simulate live success with a QR screenshot, client callback, transaction ID or static UPI ID. Never store card number, CVV, bank login, UPI PIN or payment secrets client-side. If direct approved merchant collection is not available, live online ordering stays disabled and merchant pay-at-counter works. Never route merchant food revenue through an unapproved Servora pooling account or manually redistribute funds. Platform billing is a separate transaction flow/accounting ledger.
Create provider order server-side using verified server amount, currency, outlet/provider mapping and own order/payment attempt ID. Use hosted checkout. Keep provider IDs and one-purpose tokens, no sensitive payment credentials. Verify signed callbacks/webhooks using raw body and official SDK/prescribed signature validation; use constant-time checks when manually needed; verify account, amount, currency, provider order/attempt IDs and capture status by server fetch when required. Store unique provider event ID, dedupe/replay defense, persist event safely with access restrictions; apply idempotent monotonic state transition in transaction; handle duplicate/out-of-order delivery. Never let a browser redirect mark paid. Immediate UX: "Verifying payment" until authoritative capture. Recover if browser closes: webhook/reconciliation job verifies attempt and dispatches only once. Rate-limit endpoints without blocking legitimate webhook retries.
Handle pending, failure, cancel, retry, duplicate capture, partial capture mismatch, amount mismatch, late capture, unknown account and merchant suspension. Use explicit review/reconciliation queue; never silently lose money or fulfill twice. Retry creates new attempt for same unpaid order only when safe; distinguish pending prior attempt. Refund: manager with explicit permission submits reason/eligible amount; lock and enforce sum of refunds <= captured available amount; create refund request with idempotency key, provider integration, track REQUESTED/PENDING/PROCESSED/FAILED; verify provider-confirmed refund and update ledger. Rejection/cancellation of prepaid order triggers appropriate full/partial refund workflow, notify guest and retain order evidence. Do not pretend refund completed before provider confirms. Audit offline cash mark/unmark adjustments with reason; no arbitrary online paid override.
Bill: aggregate eligible session order snapshots; avoid double charging prepaid rounds; allocate payments explicitly, store tax and subtotal; finalized receipts immutable/numbered per approved merchant policy. Support guest download printable receipt and staff bill request, basic cash/counter collection. P0 no arbitrary split-bill feature; P1 implement explicit allocation by amounts/items only after owner decision. Offer receipt re-open with scoped random token; no exposing another table's bill or personal data; no tax invoice claim until owner confirms invoice requirements. Separate merchant sales and platform subscription reporting.
Acceptance: signed valid sandbox capture triggers one kitchen ticket; tampered signature, amount/account mismatch do not; duplicate webhooks/retries do not duplicate orders or payment allocation; browser close recovers; two competing cash settlement calls cannot double settle; refund only authorized and never exceeds capture; failed/pending payments not counted as paid sales. Live setup has a checklist and remains OFF unless approved.

### 6.7 Guest services and feedback
Request waiter, request bill, general help (configurable types). Prevent spam via cooldown/deduplication, show requested/acknowledged/completed, assign to authorized staff and preserve time stamps. Feedback after completion: optional rating 1-5, comment length cap, no mandatory contact data. Outlet dashboard lists own feedback and summary, no public display by default. Manual menu/order assistance remains available. Confirmations and receipts in app and printable; email optional adapter only if configured. No mandatory SMS or WhatsApp in P0.
Acceptance: a guest request routes to correct point and staff sees it; duplicate rapid requests throttled; guest can read own request; comments sanitized and tenant isolation verified.

### 6.8 Merchant dashboard and reporting
Overview: current orders by status, active service points, today's captured/settled sales, unpaid/pending/failed payments count, outstanding bills, service requests, recent activity; time range by configured outlet business day/timezone. Definitions in docs and UI: gross ordered / accepted sales / captured receipts / refunds / net receipts are distinct; do not count cancelled, refunded or pending as paid revenue. Report queries scoped to merchant/outlet, filter by payment method, date/status, pagination, CSV export with proper quoting/escaping and spreadsheet formula-injection prevention. Aggregate totals in integer paise and display INR. Basic trends: order count, average order value basis explicit, top items, payment success rate, acceptance latency. Merchant can see audit relevant to their business; platform-wide aggregated metrics only in platform admin. Never fabricate analytics for empty tenants. Seed demos labeled.
Acceptance: reports reconcile with seeded order/payment/refund ledger and Asia/Kolkata date boundaries; no cross-tenant results; CSV matches filtered records.

### 6.9 Platform admin, subscriptions and support
Admin lists tenants/outlets, status, pilot cohort, entitlements, last activity, support cases, audit and health (queue age, payment mismatches, failed webhooks). Tenant status ACTIVE/TRIAL/SUSPENDED/ARCHIVED; suspension blocks new ordering and privileged operations according to policy but allows authorized access to historical receipts/refund handling. Never destroy merchant records due to subscription lapse. Audit all changes and prevent admin self-signup. Owner invitation flow and basic support workflow: issue, priority, status, assigned staff, notes, no secrets/card data.
Subscription catalog with configurable plan slugs, monthly/annual amount in paise, included service points/outlets, feature switches, billing cycle and trials, override with reason/expiry. First 10 pilot grants configurable, not a permanently hardcoded free tier. Pricing — APPROVED Feb 2026 by owner: Pilot ₹999/mo, Starter ₹1,999/mo, Growth ₹3,999/mo, published in src/lib/plans.ts. (Original constraint follows for any future changes:) Pricing from owner-approved values only: startup blueprint contains older draft amounts and the later conversation approved a higher pricing direction but exact final figures are not supplied here. Do NOT publish those older amounts or invent final prices. Show contact/demo or sandbox plans labeled until configured. Enforce feature/limit server-side plus helpful UI, grandfathering rules explicit. P0 admin can record manual invoices/payments/subscription extensions; no auto-debit. P1 approved provider subscription integration with separate transaction ledger, signed events, cancellation/past-due/grace states, receipts, retry, no surprise charges. Food payments and platform subscriptions kept separate.
Acceptance: merchant cannot edit entitlement; limits enforced on service point creation and disabled paid features; admin changes audited; expired pilot behavior defined and tested; no hardcoded real pricing.

### 6.10 Hotel room service (P1)
Property setup types: room, table, counter; property-defined departments, routing rules and service catalog for water, towels, housekeeping, front desk and food. Reception activates stay without collecting unnecessary identity info; room code is stable and opaque; per-stay PIN stored securely, expiry and throttled attempts. Do not display occupant names or stay status to anonymous QR users. Verify active stay before obtaining session-bound access; old session/PIN invalid on checkout. Guests see room menu and services, order food to kitchen; route non-food requests to department and track assignment/completion. Pay online or at delivery using approved methods. Room folio charge only if property explicitly authorizes staff-managed/manual folio workflow; separate from captured payment, reconcile before closing; no PMS integration claim. On checkout close/revoke stay, check outstanding food/service balances, preserve lawful receipt access. Do not implement delivery marketplace or external restaurant settlement.
Acceptance: active verified stay can request towel and food independently; requests reach correct department and kitchen; another room cannot read requests; after checkout old QR still resolves menu but revoked stay token cannot order; manual folio requires approved manager permission and audit.

### 6.11 P1/P2 extensions
P1 offers: rule-driven fixed/percent discount with start/end, eligible items, max redemptions, per-order limits, rounding, concurrency. Loyalty opt-in, consent and ledger-based points/reversal only after owner approval. CSV menu import validates and previews row errors; export templates. Multi-outlet comparison scoped. Co-branding uses merchant uploads and theme within accessible bounds, no modification of Servora mark. Split billing only with approved semantics for tax/discount allocation and duplicate payment protection.
P2: integrations require documents, sandbox, credentials, approved partner agreements and explicit acceptance criteria. AI menu extraction must output draft and require merchant validation; no hallucination of prices/allergens. POS/KOT/PMS integration requires idempotent order mapping, retry/reconciliation, and safe fallback. Printer optional; browser print for P0. WhatsApp/SMS only with opt-in, templates and verified costs. Inventory/accounting/delivery not pilot requirements. Surface unavailable modules only as transparent roadmap or hide them; no active fake buttons.

## 7. Database contract (minimum logical entities)
Use UUID keys, UTC timestamptz, business timezone conversion for presentation, created_at/updated_at; tenant_id on every tenant record, outlet_id where relevant. Use composite foreign keys (tenant_id, id) or equivalent proven constraint to prevent cross-tenant references; row uniqueness and indexes for query patterns. Public tokens are opaque, distinct from database PKs; store sensitive token hashes. Do not put service-role keys in database rows. Schema names/types may adapt to repo, but preserve semantics and constraints.
| Entity | Key fields/constraints |
|---|---|
| businesses | id, trading/legal_name, slug unique, status, approved_at, support_contact, default_locale, timezone |
| outlets | tenant_id, id, slug, type, name, contact, location, hours, currency=INR, status, branding, payment_policy, tax_policy |
| profiles/memberships | auth_user_id, tenant_id, outlet_scope, role, status, invited_by; unique role/scope; platform roles separate |
| invitations | token_hash unique, target/email, scoped role, expires_at, accepted_at, revoked_at |
| service_points | tenant_id, outlet_id, id, type, label unique per outlet/type, active, sort_order |
| qr_codes | point_id, token unique (public QR identifier, not an auth credential), active, created_at, revoked_at; store/retrieve the printable public identifier only to authorized merchant staff; guest/session credentials remain hashed |
| sessions/stays | point_id, mode, state, opened_by, expiry, pin_hash, version, closed_at; unique active session per point; stays optional fields |
| guest_memberships | session_id, opaque token_hash, expiration/revocation, policy grants, minimal optional contact |
| categories | tenant/outlet, name, locale_labels, order, published_at |
| menu_items | category_id, item name/description, base_price_paise >=0, currency, image_ref, dietary_flags, published, availability, version, archived_at |
| variants/option_groups/options | item_id, label, price_paise or delta, min/max/selectable, enabled; enforce option membership/limits |
| menu_publications | outlet/version/status/published_at, immutable menu quote reference if needed |
| quotes | guest/session, items normalized, price snapshot, expires_at, fingerprint, amount_paise |
| orders | tenant/outlet, point/session/guest, order_number (unique scoped), public_token_hash, status, version, channel, timestamps, subtotal/discount/tax/charges/total_paise, currency, quote_id |
| order_items & item_options | order FK, snapshots: name, variant/options, unit/quantity, tax rules, all amounts as integers, notes |
| order_events | order_id, actor_type/id, previous/current, version, reason, time; append-only |
| bills/bill_lines | session, state, version, per-order references unique, amounts, adjustments, final receipt reference |
| payment_attempts | tenant/outlet, order/bill, provider, merchant_ref, external_order_id unique per provider account, external_payment_id unique, state, expected/captured_paise, currency, timestamps |
| settlements/payment_allocations | attempt/manual settlement, bill/order, amount, direction, reference; immutable ledger; unique idempotency |
| webhook_events | provider/account/event_id unique, verified_at, processing/error state, safe event metadata, dedupe key, retention |
| refunds | payment_id, amount_paise >0, reason, requested_by, provider_ref, state, timestamps, idempotency; transactional cap |
| service_requests | session/guest/point, type, department, assigned_staff, status, notes, timestamps |
| feedback | tenant, order/session, guest, rating, comment, created_at; optional uniqueness policy |
| plans/subscriptions/entitlements | plan keys, price_paise (owner config), billing_period, features, limits, trial_end, active dates, overrides with expiry/reason |
| subscription_invoices/payments | separate from food payments, provider/manual refs, status, amount, plan/version |
| file_assets | object key, tenant/outlet, safe media metadata, access policy |
| audit_logs | tenant/outlet, actor, action, target, metadata redacted, request ID, created_at; append-only |
| idempotency_keys | scope/actor, operation, key, request hash, result reference, expiry; unique scoped |
| outbox_jobs | type, aggregate/version, minimal payload, status, attempts, next_attempt, lock owner/lease, error summary; unique dedupe |
| support_tickets | tenant, issue, priority, assignment, status, timestamps |
| offers/loyalty_ledgers | P1 only when approved, immutable points/discount application and reversal |
Indexes: order list tenant/outlet/status/created, payment external refs and state, menu public outlet/category/order, session point/state, outbox pending due, audit tenant/date. Make amounts nonnegative where appropriate and reconcile ledger; use CHECK constraints, enum/state enforcement and transaction locks. Migration scripts apply to empty DB and existing DB; test rollback/forward remediation, no destructive migration without owner approval and verified backup.

## 8. API contract and operational semantics
Expose versioned JSON endpoints under /api/v1; optionally internal server functions share same validated domain services. Produce OpenAPI or typed API inventory with examples, auth, permissions and status codes. Standard errors {code,message,requestId,fieldErrors?}; no internal traces. 400 malformed, 401 unauthenticated, 403 forbidden (or 404 to prevent enumeration), 404 not found, 409 conflict/stale/idempotency mismatch, 422 validation, 429 throttled, 503 transient. Request IDs generated server-side, structured logs and sanitized errors.
| Endpoint family | Behaviors |
|---|---|
| GET /public/qr/:token | resolve active point, return safe outlet label/menu availability; no secret or private metadata |
| POST /guest/sessions/join | validate token, session and PIN/policy; set secure cookie |
| GET /guest/menu | published items/categories/options safe projection, cache only public menu data scoped to outlet/version |
| POST /guest/quotes | calculate authoritative quote |
| POST /guest/orders | idempotent create; explicit payment method; 201 or prior result |
| GET /guest/orders/:token | authorized session-bound order/status projection |
| POST /guest/orders/:token/payment-attempts | create authorized payment attempt, idempotent |
| GET /guest/payments/:token | authoritative safe payment state |
| GET /guest/bill; POST /guest/bill/requests | authorized consolidated bill or waiter request |
| GET /guest/receipts/:token | scoped receipt export |
| POST /guest/requests; POST /guest/feedback | validate, throttle, scope |
| POST /webhooks/payments/:provider | raw-body signature verification, dedupe, verified processing |
| /merchant/outlets,/menu,/categories,/items,/points,/qr,/sessions | scoped lists/CRUD, publish, rotate/close lifecycle actions |
| /merchant/orders,/kitchen/orders,/staff/orders | scoped list/details, POST explicit transition with expectedVersion |
| /merchant/payments,/refunds,/bills | reconciliation, authorized refund/settlement commands |
| /merchant/staff,/feedback,/reports,/subscription,/settings | scope and permissions; report/export pagination |
| /admin/businesses,/plans,/subscriptions,/support,/audit,/health | privileged separate checks, audit and pagination |
| /internal/jobs/outbox,/payments/reconcile | authenticated scheduled worker jobs, bounded work, no public key in URL |
Rate limiting persistent/edge-backed, not per-instance memory in production; document thresholds and tune with pilot. Use pagination/limits; schema validation of query/body; use stable sort cursor. Scope realtime channel permissions. Idempotency for mutations involving money, orders, refunds and transitions; return deterministic results on retry. Use authenticated per-session guest endpoints with CSRF/origin protections and cookie security. No-cache private resources. Explicit CORS allowlist if separate origins; default same-origin.

## 9. Security, privacy, resilience and operations
Threat model: cross-tenant data leakage, QR remote ordering, malicious item input, stored XSS, CSRF, credential theft, brute force, insecure object URLs, refund fraud, webhook spoof/replay, IDOR, subscription abuse, duplicate/lost orders, data loss. Include actionable mitigations in docs/SECURITY.md.
- HTTPS, HSTS appropriate for verified domains, secure cookies, content/iframe policy compatible with hosted checkout, input validation/escaping, request limits, least privilege, MFA for critical admin access, safe secrets handling. CSP review and dependencies scanned. Prevent open redirects and SSRF on image/file fetching.
- Secrets only via Devin Secrets/environment manager, runtime secret store and provider dashboard. Never commit .env, secrets, production DB dumps, real merchant PII or API key screenshots. .env.example contains dummy values and descriptions. Logs redact authorization headers, cookies, PINs, payment secrets and full PII. No real data in seed/test.
- Minimize guest personal data; no compulsory phone/email. Document processing purpose, retention, deletion/export handling, incident response and merchant responsibilities; owner supplies approved privacy/terms, retention and tax/refund policies. Do not assert legal compliance or create legal advice. Check applicable India rules with qualified owner/professional before launch. Preserve necessary financial/audit records according to approved policy; no arbitrary hard-deletes.
- Backups: documented provider/local backup and tested restore using isolated database; confirm provider capabilities and ensure paid backups not silently assumed. Recovery steps and alert thresholds. Document RPO/RTO as targets, not guarantees. No app cache for private merchant or payment data in service worker.
- Outbox/reconciliation: durable after commit; bounded retries with exponential backoff/jitter and dead-letter/review; scheduled job health, failed tasks and manual replay idempotently. Avoid unbounded polling and duplicate workers; lease and retry.
- Offline: show stale cached catalog only if safe; order/payment must be online, acknowledge confirmed submission. KDS reconnect with full resync; staff manual fallback. Never tell guest an order is confirmed if not persisted.
- Performance targets for pilot: responsive guest on representative low-end phone/mobile throttling; aim LCP <=2.5s in defined lab setup, core API p95 <=500ms under agreed test workload excluding third-party latency, order propagation <=5s with healthy connection, no lost/duplicate orders in concurrency tests. Record measured conditions/results; do not misrepresent lab benchmarks as production guarantees.
- Use image compression/responsive sizes, lazy loading and sensible caching; private data no shared CDN cache. Monitor app errors, DB usage and payment anomalies with basic logs/dashboard; opt-in paid monitoring only; define alert owner/contact and manual fallback.
- Test no cross-tenant reads/writes including admin endpoints, file assets and realtime. Use two unrelated tenants. Gate release on authorization and payment correctness. Rollbacks use prior app version and compatible schema; never reset production DB.

## 10. Environment and reproducible setup
Create README commands that truly work from a fresh checkout: dependency install, local DB/auth/storage startup (Supabase CLI/local Docker or documented alternative if unavailable), migrations, seed, dev, lint, typecheck, unit/integration/e2e, production build and preview. Use lockfile package manager (prefer pnpm). Include supported Node/CLI version, OS requirements, database setup and known ports. Seed two distinct restaurants and one synthetic hotel fixture (room features gated), multiple staff roles, sample menus, items/options, active and closed sessions, orders with statuses, sandbox payment fixtures, deterministic demo QR; no real account data. Development credentials created locally and documented as dev-only; refuse insecure default credentials in production.
Environment variable contract (names adapt but document):
- APP_URL, APP_ENV, LOG_LEVEL, DEFAULT_TIMEZONE, PAYMENT_MODE=mock|test|live, ONLINE_PAYMENT_ENABLED=false, PILOT_FEATURES.
- NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or named public anon key per actual setup); DB connection/migration URL, SUPABASE_SERVICE_ROLE_KEY server only if needed, STORAGE_BUCKET.
- SESSION_SIGNING_SECRET (strong random if used), INTERNAL_JOB_SECRET, PUBLIC_DEMO_ENABLED (false in prod by default).
- RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET and approved per-merchant reference mapping; public key exposed only as needed for checkout.
- Optional email provider credentials, error tracking/analytics endpoint settings, deployment credentials from authorized account. No required paid provider to run local app. Provide clear startup failure for missing mandatory configuration; mock mode ONLY in local/isolated staging.
CI: format/lint, TS typecheck, unit tests, build, integration on test DB, E2E using isolated fixture and mock provider, dependency audit/secret scanning. Real payment tests sandbox separately; no production interactions from CI. Protect main and require review; include migration verification and deploy action manual gate.
Staging: deploy only after owner authorizes target; seed non-real demo data; test actual QR URL from two devices, KDS and guest, hosted checkout sandbox webhooks, reconnect and permissions. Use stable HTTPS host when printing physical QRs, not ephemeral preview link. Deployment guide: database project region, migrations, auth callback URLs, storage policies, environment secrets, app build, job schedule, webhook URL registration, DNS/HTTPS, health checks, monitoring, backup/restore, rollback. No real-money transactions until owner and gateway approve.
Production checklist must name unresolved commercial, legal, payment and infrastructure decisions; mark launch blocked until prerequisites satisfied. Mock, staging and live clearly distinguished in UI and logs; no mock success in production.

## 11. Test strategy and mandatory verification matrix
Use Vitest or project-standard unit tests, DB integration with real migrations and RLS, Playwright browser flows, axe checks. Tests cover positive, negative, retry and concurrency. Test data isolated and cleaned. Do not weaken assertions to get green. Capture command outputs, failing cases and browser screenshots (375, 768, 1440) and video of P0 journey if supported. Document exact commands/fixtures, what was actually run, and blockers. Always run relevant tests per milestone plus lint/type/build, and full suite before release.
| ID | Required test | Expected |
|---|---|---|
| T01 | Two businesses and two outlet roles try direct URL/API/DB access | Cross-tenant/outlet read/write denied; no leaked identifiers |
| T02 | Merchant onboarding -> publish item -> QR | Published guest menu correct; draft inaccessible |
| T03 | QR invalid/revoked, inactive session, expired PIN/token, new session | No unauthorized order; old session revoked |
| T04 | Cart options/min-max, qty limits, malicious notes, unavailable item | Server validation and safe render; actionable errors |
| T05 | Client tampered total, changed menu price, expired quote | Authoritative recalculation/conflict; no incorrect amount |
| T06 | Same idempotency key concurrent requests; same key diff body | Exactly one order; mismatch 409 |
| T07 | Pay-later order -> kitchen -> preparing -> ready -> served | Accurate state progression and unpaid indicator |
| T08 | Online checkout valid provider capture + webhook duplicated | Exactly one captured allocation and ticket; amount checked |
| T09 | Invalid webhook signature/merchant/amount/currency; stale event | Reject/quarantine; no status regress/dispatch |
| T10 | Browser closes on payment, pending or failed, late capture | Reconcile correctly; no lost order/duplicate fulfillment |
| T11 | Refund, partial refund, excess/concurrent refund, failed provider | Cap enforced; state and ledger correct; no fake confirmation |
| T12 | Two cooks update stale ticket, unauthorized transition | 409/403; history consistent |
| T13 | KDS disconnect/reconnect + polling fallback | Authoritative resync, no duplicate/missing active tickets |
| T14 | Multi-device order rounds; settlement of mixed prepaid/cash | Bill balance correct; no double charge; authorized guest visibility |
| T15 | Cash settle permission, reversal/adjustment, close outstanding session | Permission/constraints/audit respected |
| T16 | Guest request, rate limit, feedback; status and isolation | Correct staff/guest scope; no abuse |
| T17 | Analytics with refund and timezone fixture | Correct totals, CSV safe and scoped |
| T18 | Pilot entitlement cap, suspension, expiry, renew/override | Server enforcement, historical receipts accessible when authorized |
| T19 | Mobile 320/375/430, tablet, desktop, themes, keyboard, axe | No clipping, usable controls, contrast and meaningful states |
| T20 | DB backup/restore, worker retry and failure; staging smoke | Reproducible recovery and no duplicate effects |
| T21 | Hotel active stay / wrong PIN / checkout, department request (P1) | Correct routing and old guest access revoked |
| T22 | Security input, CSRF, invite replay, rate limits, file validation | Denials and safe handling; secrets excluded |
| T23 | Fee/entitlement plan unapproved, payment credentials absent | No fabricated price or live payment; explicit safe fallback |
| T24 | Staging QR actual device scan, real network loss/recovery | Practical venue workflow verified, not just browser unit tests |
Set up pilot benchmark fixtures for 10 merchants, representative items/tables and concurrent guests. Test hot paths with modest load agreed with owner; report methodology. Include manual merchant training and device validation checklist.

## 12. Milestones: Devin execution and acceptance gates
Each milestone is a separate task/session or explicitly approved logical continuation. Read prior PR and test state. No new scope while a blocking reliability/security defect remains. At checkpoint report: changes, files/migrations, command results, test evidence, screenshots, assumptions, cost changes, known gaps and next milestone. Open PR against owner-approved branch, no merge without human review. Update implementation status with verified vs unverified, never mark blocked integrations complete. Use PR title "Servora [A#] - <scope>". Estimate work and ACU usage, alert owner before nearing budget. Keep commits focused.

| Milestone | Scope | Gate / evidence |
|---|---|---|
| A0 Discovery/design | repo inspection, ADR, task plan, threat model, brand assets, schema draft, environment matrix | docs only or minimal scaffolding; owner approves architecture/scope; list missing inputs |
| A1 Foundation | scaffold, local Docker/DB, migrations, auth/roles, RLS, CI, base UI theme, seed | fresh clone runs; two-tenant authorization tests; build/lint/typecheck green |
| A2 Merchant setup/menu/QR | business/outlet onboarding, menus/options/storage, QR and active sessions | T02/T03; QR decoded; actual publish/edit/scan screenshot; owner demo |
| A3 Guest commerce + order engine | mobile menu/cart/quotes, orders/idempotency, pay-later, bill skeleton, customer tracking | T04-T07/T14; server totals; concurrent retries; no fake success |
| A4 Kitchen/service workflow | realtime/fallback, status machine, staff manual orders, waiter requests, receipts, durable outbox | T07/T12-T16; record two-browser flow, reconnect proof |
| A5 Payments & reconciliation | sandbox provider, signature, ledger, refunds, bill settlement, admin payment review | T08-T11/T14-T15/T23; sandbox checkout evidence where credentials present; real-money disabled |
| A6 Merchant/Admin/commercial | reports, staff invitations, entitlements, pilot grants, admin/support/audit, pricing config, marketing pages | T01/T17/T18/T22/T23; metrics reconcile; no unapproved pricing |
| A7 Hardening/QA | accessibility, security review, E2E, observability, backups, performance, docs | complete P0 matrix; restore test; 0 unresolved critical auth/payment defects; known limitations logged |
| A8 Pilot deployment | approved staging/deploy, domain, webhook sandbox/approved merchant config, QR print, training, support runbook | T24; first merchant validated; rollout one, three, then up to ten only when reliability measured; owner authorizes live |
| B1 Hotels | stays/rooms/check-in PIN, department requests, room food and approved manual folio | T21 plus prior P0 regression; room checkout and isolation screenshots |
| B2 Commercial extras | owner-approved discounts, CSV, enhanced analytics, split/loyalty, subscription provider, branding | explicit feature-specific tests, no blind enablement; commercial work authorized |
| C1 Integrations | one separately approved provider/integration per task | official sandbox + documented contract; no fake integrations |
Milestone status values NOT_STARTED, IN_PROGRESS, BLOCKED, VERIFIED; include PR links and task-specific evidence. Final handoff after accepted phases includes source, migrations, test scripts, docs, dev/staging URL, credential setup guide (names only), admin/operator instructions, backup/restore, release notes and outstanding blockers.

## 13. Definition of done for pilot launch
- All P0 features selected by owner work end-to-end with actual database/auth and server-side rules.
- Guest QR -> menu -> personalized cart -> verified payment or authorized counter -> KDS -> served -> receipt -> dashboard analytics is proven, not just static screens.
- At least two tenant fixtures and all role restrictions tested, no critical auth/payment/data loss defect.
- Correct logo assets, responsive light/dark guest and operational screens; accessibility tests and screenshots reviewed.
- Provider live mode disabled unless explicitly approved; mock data not used as live proof.
- Owner-approved price/plan, terms/privacy/refund/tax and merchant settlement readiness are separate launch gates. Production data and secrets are not in git.
- Reproducible setup, migration tests, CI, backup/restore drill, health, fallback workflow, owner runbook and rollout/rollback.
- No surprise charges. Check commercial usage terms before use; no claim of guaranteed Rs 0. Pilot cash-free workaround may use merchant own phones/tablets, existing printer or paper QR, manual onboarding/billing, counter payment while approval pending, and approved free/commercial-capable resources. A paid provider, Devin credits or domain may still cost money; obtain consent first.
- Final report documents actual tests, skipped tests, costs incurred/expected, outstanding defects, and explicitly what is not available. Do not say production-ready if launch dependencies or critical tests are blocked.

## 14. Copy/paste session prompts
### First Devin session — A0
Read docs/PRODUCT_SPEC.md and docs/OWNER_SETUP.md, inspect this repository and the approved brand assets, and implement only milestone A0. Provide an architecture ADR comparing the lean single-app option with any existing architecture; detailed ordered plan including migrations, RBAC/RLS, payment safety, UI route map, costs and external approvals, and task test criteria. Create docs/IMPLEMENTATION_STATUS.md. Do not enable real payments or spend money. Report repo findings, assumptions, exact blockers and a proposed A1 PR scope for my review.

### Each next milestone
Read docs/PRODUCT_SPEC.md, docs/OWNER_SETUP.md, AGENTS.md and docs/IMPLEMENTATION_STATUS.md plus latest merged PRs. Implement only milestone [A1/A2/A3/A4/A5/A6/A7/A8/B1/B2/C1]. Stay within the listed scope and release flags. Use the approved logo assets and brand guidelines. Before editing, identify affected modules and acceptance test IDs. Add migrations/tests as required. Run lint, typecheck, relevant tests and build; start the app in browser, verify guest/mobile and staff/desktop functionality and capture screenshots where UI changed. Record test output, known gaps, any external dependency or cost; open a focused PR and update status. Do not merge or deploy production without approval. If credentials are missing, implement the documented sandbox/mock adapter and describe exact setup required, without falsely completing live integration. Stop and ask for authorization before irreversible or paid actions.

### Final QA / release gate
Review all accepted milestone PRs, run complete P0 verification matrix in an isolated environment and repeat staging smoke tests if authorized. Check RLS, role boundaries, QR revocation, payment signatures, idempotency/refunds, bill settlement/reconnect, retention, security and responsive brand QA. Produce prioritized defects and fix criticals within approved scope. Document actual test results (including failed/skipped), infrastructure commercial terms, operating cost estimates, backup/restore and rollback evidence. Deliver a final launch readiness checklist and request owner approval before any live provisioning/payment/deployment.

### References supplied to Devin
- Cafe_QR_Ordering_Startup_Blueprint.docx (original requirements; older pricing/brand candidates superseded).
- Servora_Brand_Guidelines.pdf v1.0 (visual identity; sample QR designs are illustrative, not live).
- Approved Servora SVG/transparent PNG files (place in public/brand with agreed filenames).
- Owner setup checklist and Figma, if provided.
- Devin official instructions: https://docs.devin.ai/essential-guidelines/instructing-devin-effectively
- Devin task templates: https://docs.devin.ai/essential-guidelines/prompt-templates-cheat-sheet
- Environment configuration: https://docs.devin.ai/onboard-devin/environment
- Secrets: https://docs.devin.ai/product-guides/secrets
- Verify current product-specific API docs as implementation needs arise: https://nextjs.org/docs ; https://supabase.com/docs ; https://razorpay.com/docs/ ; https://playwright.dev/docs/intro . Do not assume undocumented features or free-plan permissions.
