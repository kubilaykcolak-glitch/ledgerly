// BillingProvider — the single seam through which all "money" flows in Ledgerly.
// Every plan change MUST go through an implementation of this interface.
//
// IMPORTANT: This app ships ONLY with StubBillingProvider (see stub.ts).
// BILLING_ENABLED is hard-set to false; no real payment processor is ever
// contacted, no card data is ever handled, and no real charge ever occurs.
// See /BILLING.md for exactly where a real provider (Stripe, Paddle, etc.)
// would be plugged in for a production launch.

export interface SubscribeResult {
  success: boolean;
  stubRef: string;
  currentPeriodEnd: string; // ISO date string
}

export interface CancelResult {
  success: boolean;
}

export interface BillingProvider {
  /** Simulates starting a paid subscription. Never contacts a real processor. */
  subscribe(userId: number, plan: "pro"): Promise<SubscribeResult>;
  /** Simulates canceling a paid subscription. */
  cancel(userId: number): Promise<CancelResult>;
}
