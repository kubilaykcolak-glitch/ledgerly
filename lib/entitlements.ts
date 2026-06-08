import { getDb } from "./db";

export type Plan = "free" | "pro";

export const LIMITS = {
  free: { maxClients: 3, maxInvoicesPerMonth: 5 },
  pro: { maxClients: Infinity, maxInvoicesPerMonth: Infinity },
} as const;

export const FEATURES = {
  free: {
    customBranding: false,
    recurringInvoices: false,
    paymentReminders: false,
    analytics: false,
    forcedFooter: true,
  },
  pro: {
    customBranding: true,
    recurringInvoices: true,
    paymentReminders: true,
    analytics: true,
    forcedFooter: false,
  },
} as const;

export function getPlan(userId: number): Plan {
  const db = getDb();
  const row = db
    .prepare("SELECT plan, status FROM subscriptions WHERE user_id = ?")
    .get(userId) as { plan: string; status: string } | undefined;
  if (!row) return "free";
  if (row.plan === "pro" && row.status === "active") return "pro";
  return "free";
}

export function getFeatures(userId: number) {
  return FEATURES[getPlan(userId)];
}

export function getLimits(userId: number) {
  return LIMITS[getPlan(userId)];
}

export function clientCount(userId: number): number {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) as c FROM clients WHERE user_id = ?").get(userId) as {
    c: number;
  };
  return row.c;
}

export function invoiceCountLast30Days(userId: number): number {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT COUNT(*) as c FROM invoices WHERE user_id = ? AND created_at >= datetime('now', '-30 days')"
    )
    .get(userId) as { c: number };
  return row.c;
}

export function canCreateClient(userId: number): boolean {
  const limits = getLimits(userId);
  return clientCount(userId) < limits.maxClients;
}

export function canCreateInvoice(userId: number): boolean {
  const limits = getLimits(userId);
  return invoiceCountLast30Days(userId) < limits.maxInvoicesPerMonth;
}
