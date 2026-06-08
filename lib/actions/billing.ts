"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "../db";
import { requireUser } from "../auth";
import { billingProvider } from "../billing";

// Simulated subscribe: routes through StubBillingProvider (no real charge —
// see lib/billing/stub.ts and BILLING.md). On "success" we write plan=pro.
export async function subscribeAction() {
  const user = requireUser();
  const result = await billingProvider.subscribe(user.id, "pro");
  if (!result.success) redirect("/billing?error=1");

  const db = getDb();
  db.prepare(
    `INSERT INTO subscriptions (user_id, plan, status, current_period_end, stub_ref, updated_at)
     VALUES (?, 'pro', 'active', ?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET plan='pro', status='active', current_period_end=excluded.current_period_end, stub_ref=excluded.stub_ref, updated_at=datetime('now')`
  ).run(user.id, result.currentPeriodEnd, result.stubRef);

  revalidatePath("/billing");
  revalidatePath("/dashboard");
  redirect("/billing?subscribed=1");
}

export async function cancelAction() {
  const user = requireUser();
  const result = await billingProvider.cancel(user.id);
  if (!result.success) redirect("/billing?error=1");

  const db = getDb();
  // Simplified: reverts to free immediately (no proration logic — preview app).
  db.prepare(
    `UPDATE subscriptions SET plan='free', status='active', current_period_end=NULL, updated_at=datetime('now') WHERE user_id=?`
  ).run(user.id);

  revalidatePath("/billing");
  revalidatePath("/dashboard");
  redirect("/billing?canceled=1");
}
