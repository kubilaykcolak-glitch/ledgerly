import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPlan, getFeatures } from "@/lib/entitlements";
import { money } from "@/lib/format";
import AppShell from "../app-shell";

export default function AnalyticsPage() {
  const user = requireUserOrRedirect();
  const plan = getPlan(user.id);
  const features = getFeatures(user.id);

  if (!features.analytics) {
    return (
      <AppShell businessName={user.business_name} plan={plan}>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <div className="mt-6 bg-white border border-gray-200 rounded-lg p-8 max-w-lg text-center">
          <p className="text-sm text-gray-600">Revenue analytics — by month and by client — is a Pro feature.</p>
          <Link href="/pricing" className="mt-4 inline-block bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">
            🔒 Upgrade to Pro to unlock analytics
          </Link>
        </div>
      </AppShell>
    );
  }

  const db = getDb();
  const byMonth = db
    .prepare(
      `SELECT strftime('%Y-%m', i.created_at) as month, COALESCE(SUM(ii.quantity*ii.unit_price),0) as total
       FROM invoices i LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
       WHERE i.user_id=? AND i.status='paid'
       GROUP BY month ORDER BY month DESC LIMIT 6`
    )
    .all(user.id) as any[];

  const byClient = db
    .prepare(
      `SELECT c.name, COALESCE(SUM(ii.quantity*ii.unit_price),0) as total
       FROM invoices i JOIN clients c ON c.id=i.client_id
       LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
       WHERE i.user_id=? AND i.status='paid'
       GROUP BY c.id ORDER BY total DESC LIMIT 5`
    )
    .all(user.id) as any[];

  const maxMonth = Math.max(1, ...byMonth.map((m) => m.total));
  const maxClient = Math.max(1, ...byClient.map((c) => c.total));

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <h1 className="text-2xl font-bold">Analytics</h1>
      <p className="text-sm text-gray-500 mt-1">Based on invoices marked as paid.</p>

      <div className="mt-6 grid sm:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="font-semibold text-sm">Revenue by month</h2>
          {byMonth.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No paid invoices yet.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {byMonth.map((m) => (
                <div key={m.month} className="flex items-center gap-3 text-sm">
                  <span className="w-16 text-gray-500">{m.month}</span>
                  <div className="flex-1 bg-gray-100 rounded h-3 overflow-hidden">
                    <div className="bg-indigo-600 h-3" style={{ width: `${(m.total / maxMonth) * 100}%` }} />
                  </div>
                  <span className="w-20 text-right font-medium">{money(m.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="font-semibold text-sm">Top clients by revenue</h2>
          {byClient.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No paid invoices yet.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {byClient.map((c) => (
                <div key={c.name} className="flex items-center gap-3 text-sm">
                  <span className="w-24 truncate text-gray-500">{c.name}</span>
                  <div className="flex-1 bg-gray-100 rounded h-3 overflow-hidden">
                    <div className="bg-emerald-500 h-3" style={{ width: `${(c.total / maxClient) * 100}%` }} />
                  </div>
                  <span className="w-20 text-right font-medium">{money(c.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
