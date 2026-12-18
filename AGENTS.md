# Servora — working notes for agents

Read `docs/PRODUCT_SPEC.md` first — it is the product/engineering contract.
Current state lives in `docs/IMPLEMENTATION_STATUS.md`.

## Commands

- `pnpm dev` — dev server (Turbopack)
- `pnpm build` — production build (must pass before PR)
- `pnpm lint` — eslint
- `pnpm exec tsc --noEmit` — typecheck

## Conventions

- **Frontend only so far.** Data comes from `src/modules/*/fixtures.ts` via
  `src/server/demo/index.ts`. Keep accessor signatures aligned with the
  `/api/v1` contract in the spec — the backend will swap the implementations.
- Money = integer paise → `formatINR` (`src/lib/money.ts`). Dates via
  `src/lib/dates.ts` (Asia/Kolkata).
- Guest-facing strings go through `src/lib/i18n` (en + hi dictionaries).
- Brand: use `Logo`/`LogoMark` (`src/components/brand/logo.tsx`) — never
  retype or regenerate the artwork. Palette tokens live in `app/globals.css`.
- Params/searchParams are async (`await params`) — Next.js 16.
- shadcn-style primitives in `src/components/ui`; prefer composing them over
  adding new deps.
- No new paid service, no real payment flow, no secrets in the repo. Mock and
  demo states are always labelled.
- Path alias `@/*` → `src/*`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
