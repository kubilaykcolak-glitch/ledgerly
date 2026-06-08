import { BillingProvider, SubscribeResult, CancelResult } from "./provider";

// StubBillingProvider — simulates a billing processor end-to-end with ZERO
// real money movement. It:
//   - never contacts any external payment network,
//   - never collects or stores card/bank details,
//   - always "succeeds" as if a test transaction cleared,
//   - logs the intended charge so the flow is auditable,
//   - returns data the app uses to grant the entitlement exactly as if paid.
//
// Swap point for a real launch: implement BillingProvider against Stripe/Paddle/etc,
// export it from lib/billing/index.ts instead of StubBillingProvider, and wire real
// webhook handling. See BILLING.md.
export class StubBillingProvider implements BillingProvider {
  async subscribe(userId: number, plan: "pro"): Promise<SubscribeResult> {
    const stubRef = `stub_sub_${userId}_${Date.now()}`;
    const periodEnd = new Date();
    periodEnd.setDate(periodEnd.getDate() + 30);
    // eslint-disable-next-line no-console
    console.log(
      `[StubBilling] SIMULATED charge: user=${userId} plan=${plan} amount=$12.00 ref=${stubRef} (no real money moved)`
    );
    return {
      success: true,
      stubRef,
      currentPeriodEnd: periodEnd.toISOString(),
    };
  }

  async cancel(userId: number): Promise<CancelResult> {
    // eslint-disable-next-line no-console
    console.log(`[StubBilling] SIMULATED cancellation: user=${userId} (no real money moved)`);
    return { success: true };
  }
}
