# Ledgerly

Minimal invoicing & client-billing web app for solo freelancers and micro-agencies.
Track clients, send professional invoices, watch what's outstanding — without the bloat
of a full accounting suite.

## Stack

- **Next.js 14** (App Router, TypeScript, Server Actions)
- **Tailwind CSS** for styling
- **SQLite** via Node's built-in `node:sqlite` (`DatabaseSync`) — zero native deps
- **bcryptjs** for password hashing
- Signed, httpOnly session cookies (HMAC-SHA256 via Node `crypto`) — no external auth library

## Getting started (local)

```bash
npm install
npm run dev
```

Visit http://localhost:3000, sign up with a business name, email, and password, and you're in.
A free-plan subscription row is created automatically on signup.

To build for production:

```bash
npm run build
npm start
```

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `SESSION_SECRET` | Recommended in production | HMAC signing secret for session cookies. Falls back to a dev placeholder if unset — **always set a real value in any shared/deployed environment.** |
| `DB_PATH` | Optional | Override the SQLite file location. Defaults to `./data/ledgerly.db` locally, or `/tmp/ledgerly.db` when `VERCEL` is set. |

## Plans & feature gating

| Capability | Free | Pro ($12/mo, simulated) |
|---|---|---|
| Clients | up to 3 | unlimited |
| Invoices | up to 5 / rolling 30 days | unlimited |
| "Powered by Ledgerly" footer | forced on | removable |
| Custom branding (logo / accent color) | — | yes |
| Recurring invoices | — | yes |
| Payment reminder drafts | — | yes |
| Revenue analytics | — | yes |

Entitlements are enforced server-side in `lib/entitlements.ts` and checked inside every
relevant Server Action — not just hidden in the UI.

## Billing

Billing is fully **stubbed** — see [BILLING.md](./BILLING.md). No real payment processor
is contacted and no money ever moves.

## Known limitation: database persistence on serverless

This app uses a local SQLite file for storage. That's perfect for local dev and for most
traditional hosts, but **Vercel's serverless functions have an ephemeral filesystem** —
writes to `/tmp` (where this app falls back to in that environment) do not persist between
invocations or deployments. For a production deployment beyond this preview, swap
`lib/db.ts` for a hosted database (Postgres via Neon/Supabase, Turso/libSQL, PlanetScale,
etc.) behind the same `getDb()` interface. This is documented inline in `lib/db.ts` and
recorded as a risk in `DECISIONS.md`.

## Project structure

```
app/            Routes (App Router): landing, auth, dashboard, clients, invoices, settings, pricing, billing, analytics
lib/db.ts       SQLite singleton + schema
lib/session.ts  Signed cookie sessions
lib/auth.ts     getCurrentUser / requireUser helpers
lib/entitlements.ts   Plan limits & feature flags, enforced server-side
lib/billing/    BillingProvider interface + StubBillingProvider (see BILLING.md)
lib/actions/    Server Actions for auth, clients, invoices, billing, branding, settings
```
