# Ledgerly — SPEC

Minimal invoicing & client-billing web app for solo freelancers / micro-agencies.

## Stack
Next.js 14 (App Router) + TypeScript + Tailwind CSS + better-sqlite3 (file DB) + bcryptjs (password hashing) + signed httpOnly cookie sessions (HMAC via Node `crypto`, no external auth deps).

## Data model (SQLite)
- `users(id, email UNIQUE, password_hash, business_name, created_at)`
- `subscriptions(id, user_id UNIQUE, plan TEXT['free'|'pro'], status TEXT['active'|'canceled'], current_period_end, stub_ref, updated_at)`
- `clients(id, user_id, name, email, company, address, notes, created_at)`
- `invoices(id, user_id, client_id, invoice_number, issue_date, due_date, status TEXT['draft'|'sent'|'paid'|'overdue'], notes, recurring_rule TEXT NULL['monthly'|'weekly'|NULL], next_occurrence_date NULL, created_at)`
- `invoice_items(id, invoice_id, description, quantity REAL, unit_price REAL)`
- `branding(id, user_id UNIQUE, logo_data_url TEXT NULL, accent_color TEXT DEFAULT '#4f46e5')`

## Entitlements (derived from subscriptions.plan, enforced server-side in route handlers)
| Capability | Free | Pro ($12/mo) |
|---|---|---|
| Clients | up to 3 | unlimited |
| Invoices | up to 5 / rolling 30 days | unlimited |
| "Powered by Ledgerly" footer | forced on | removable |
| Custom branding (logo/color) | ✗ | ✓ |
| Recurring invoices | ✗ | ✓ |
| Payment reminder drafts | ✗ | ✓ |
| Revenue analytics | ✗ | ✓ |

## Features & acceptance criteria

1. **Auth (signup/login/logout)** — AC: user can register with email+password, log in, log out; password hashed with bcrypt; session is signed httpOnly cookie; protected routes redirect to /login when unauthenticated.
2. **Onboarding** — AC: first login prompts for business name; creates a free-plan subscription row automatically.
3. **Clients CRUD** — AC: list/create/edit/delete clients; free plan blocks creating a 4th client with an upgrade prompt; pro unlimited.
4. **Invoices CRUD + line items** — AC: create invoice with client, due date, line items (desc/qty/unit price), auto-computed total; statuses draft/sent/paid/overdue; edit & delete; free plan blocks 6th invoice in rolling 30 days with upgrade prompt.
5. **Invoice detail / print view** — AC: clean printable invoice page (`@media print` styles + "Export PDF" button using browser print-to-PDF); shows branding logo/accent color when Pro, else forced "Powered by Ledgerly" footer.
6. **Dashboard** — AC: shows outstanding total, paid-this-month total, overdue count, and recent invoices list; numbers computed correctly from DB.
7. **Recurring invoices (Pro)** — AC: invoice can be marked recurring (weekly/monthly); a "Generate due recurring invoices" action creates the next occurrence as a new draft when its date has passed; gated — free users see locked control with upgrade CTA.
8. **Payment reminder drafts (Pro)** — AC: overdue invoices show a "Draft reminder" action that generates reminder email text (subject+body) the user can copy; nothing is actually sent; gated for free users.
9. **Branding (Pro)** — AC: settings page lets Pro users upload a logo (stored as data URL) and pick an accent color, reflected on invoice print view; gated for free users.
10. **Analytics (Pro)** — AC: simple revenue-by-month table/bars and top-clients-by-revenue list computed from paid invoices; gated for free users.
11. **Pricing & billing (stub)** — AC: `/pricing` shows Free vs Pro; `/billing` lets user "Subscribe" (StubBillingProvider returns success, writes subscription row plan=pro, status=active, current_period_end=+30days) and "Cancel" (reverts to free at period end → immediately for simplicity); paywalled features unlock/lock immediately after the simulated change; no real processor contacted, BILLING.md documents the stub.
12. **Settings** — AC: update business name; view current plan & manage billing link.

## Architecture
- `app/(auth)/login`, `/signup` — auth pages (server actions / route handlers at `/api/auth/*`)
- `app/(app)/dashboard`, `/clients`, `/invoices`, `/invoices/[id]`, `/settings`, `/pricing`, `/billing`, `/analytics` — authenticated app shell with nav
- `app/api/*` — route handlers for mutations (clients, invoices, billing, branding)
- `lib/db.ts` — better-sqlite3 singleton, schema migration on boot, DB file at `./data/ledgerly.db`
- `lib/session.ts` — HMAC-signed cookie session (secret from `process.env.SESSION_SECRET`, placeholder default for dev)
- `lib/entitlements.ts` — central `getPlan(userId)` + capability checks used by both UI (show/hide & locks) and API routes (hard enforcement)
- `lib/billing/` — `BillingProvider` interface + `StubBillingProvider` (the only implementation wired up)
- Tailwind for styling; no external UI kit

## Definition-of-done acceptance (overall)
All 12 features above pass their AC; simulated subscribe → Pro features unlock → cancel → Free limits re-enforced, with zero real charges; app boots from a clean checkout (`npm install && npm run build && npm start`); preview deployed and reachable.
