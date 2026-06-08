# Billing — how it's stubbed (and how to go live)

Ledgerly's "Pro" plan is fully wired end to end — pricing page, subscribe/cancel flows,
entitlement gating, "you're on Pro now" UX — but **no real payment processor is ever
contacted and no money moves**. This is intentional for this preview build.

## How it works

All billing operations go through a single `BillingProvider` interface
(`lib/billing/provider.ts`). The only implementation wired up is `StubBillingProvider`
(`lib/billing/stub.ts`), which:

- Accepts a "subscribe" call, logs `[StubBilling] SIMULATED charge of $12.00 for user <id>`
  to the server console, and returns a successful **test** result with a fake `stub_ref`.
- Writes `subscriptions.plan = 'pro'`, `status = 'active'`, `current_period_end = now + 30 days`.
- Accepts a "cancel" call, logs the simulated cancellation, and reverts the row to
  `plan = 'free'`, `status = 'canceled'` immediately (simplified — a real provider would
  typically keep Pro access until the end of the current billing period).
- Never handles card data, never calls out to the network, never creates a processor account.

`lib/billing/index.ts` exports `billingProvider` (the stub instance) and a constant
`BILLING_ENABLED_REAL_MONEY = false` documenting that this is intentionally off.

The Server Actions in `lib/actions/billing.ts` (`subscribeAction`, `cancelAction`) call
`billingProvider.subscribe(...)` / `.cancel(...)` and then update the `subscriptions`
table based on the (simulated) result — exactly as they would with a real provider.

## What changes immediately

The moment the `subscriptions` row flips to `plan = 'pro', status = 'active'`,
`lib/entitlements.ts#getPlan()` starts returning `"pro"`, and every gated feature
(branding, recurring invoices, payment reminders, analytics, unlimited clients/invoices,
removable footer) unlocks immediately — no page reload tricks, just normal server-rendered
checks. Canceling reverses this immediately, re-locking Pro features and re-enforcing Free
limits. This full subscribe → unlock → cancel → re-lock cycle was verified manually against
a running instance with zero real charges.

## Where a real provider plugs in

To go live with real billing:

1. Implement a new class satisfying `BillingProvider` (e.g. `StripeBillingProvider`) in
   `lib/billing/`, wrapping the Stripe (or other processor) SDK and webhook handling.
2. Swap the export in `lib/billing/index.ts` from `StubBillingProvider` to the real one,
   gated behind an environment flag (e.g. `BILLING_ENABLED_REAL_MONEY=true` plus real
   processor API keys supplied via environment variables — never hardcoded).
3. Add webhook route handlers (`app/api/billing/webhook/route.ts`) to keep
   `subscriptions.status` / `current_period_end` in sync with the processor's source of
   truth, since real subscription state changes asynchronously (renewals, failed payments,
   etc.) rather than synchronously like the stub.
4. Replace the simplified "cancel = immediate downgrade" behavior with "cancel at period
   end" if desired, driven by the processor's subscription object.

No other application code needs to change — every consumer of billing state goes through
`getPlan()` / `getFeatures()`, which read from the same `subscriptions` table regardless
of which provider wrote to it.
