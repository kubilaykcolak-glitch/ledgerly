import { StubBillingProvider } from "./stub";
import type { BillingProvider } from "./provider";

// BILLING_ENABLED is hard-set to false at the product level: only the stub
// provider is ever wired up here. Do not change this without a full real
// payment-processor integration (and explicit user authorization to spend money).
export const billingProvider: BillingProvider = new StubBillingProvider();
export const BILLING_ENABLED_REAL_MONEY = false;
