import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPlan } from "@/lib/entitlements";
import { money, dateFmt } from "@/lib/format";
import AppShell from "../app-shell";

export default function DashboardPage() {
  const user = requireUserOrRedirect();
  const db = getDb();
  const plan = getPlan(user.id);

  const invoices = db
    .prepare(
      `SELECT i.id, i.invoice_number, i.status, i.due_date, c.name as client_name,
              COALESCE((SELECT SUM(quantity*unit_price) FROM invoice_items WHERE invoice_id=i.id), 0) as total
       FROM invoices i JOIN clients c ON c.id = i.client_id
       WHERE i.user_id = ?
       ORDER BY i.created_at DESC LIMIT 6`
    )
    .all(user.id) as any[];

  const outstanding = db
    .prepare(
      `SELECT COALESCE(SUM(t.total),0) as s FROM (
         SELECT i.id, COALESCE(SUM(ii.quantity*ii.unit_price),0) as total
         FROM invoices i LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
         WHERE i.user_id=? AND i.status IN ('sent','overdue')
         GROUP BY i.id
       ) t`
    )
    .get(user.id) as { s: number };

  const paidThisMonth = db
    .prepare(
      `SELECT COALESCE(SUM(t.total),0) as s FROM (
         SELECT i.id, COALESCE(SUM(ii.quantity*ii.unit_price),0) as total
         FROM invoices i LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
         WHERE i.user_id=? AND i.status='paid' AND strftime('%Y-%m', i.created_at) = strftime('%Y-%m','now')
         GROUP BY i.id
       ) t`
    )
    .get(user.id) as { s: number };

  const overdueCount = db
    .prepare("SELECT COUNT(*) as c FROM invoices WHERE user_id=? AND status='overdue'")
    .get(user.id) as { c: number };

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <h1 className="text-2xl font-bold">Welcome back, {user.business_name}</h1>
      <p className="text-gray-500 text-sm mt-1">Here's where things stand today.</p>

      <div className="mt-6 grid sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <p className="text-sm text-gray-500">Outstanding</p>
          <p className="mt-1 text-2xl font-bold">{money(outstanding.s)}</p>
          <p className="text-xs text-gray-400 mt-1">Sent + overdue invoices</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <p className="text-sm text-gray-500">Paid this month</p>
          <p className="mt-1 text-2xl font-bold">{money(paidThisMonth.s)}</p>
          <p className="text-xs text-gray-400 mt-1">Marked-paid invoices</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <p className="text-sm text-gray-500">Overdue</p>
          <p className="mt-1 text-2xl font-bold">{overdueCount.c}</p>
          <p className="text-xs text-gray-400 mt-1">Need a nudge</p>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-semibold">Recent invoices</h2>
        <div className="flex gap-3">
          <Link href="/clients/new" className="text-sm text-indigo-600 font-medium">+ Add client</Link>
          <Link href="/invoices/new" className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-md font-medium hover:bg-indigo-700">+ New invoice</Link>
        </div>
      </div>

      <div className="mt-3 bg-white border border-gray-200 rounded-lg overflow-hidden">
        {invoices.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">No invoices yet. Create your first one to get started.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Invoice</th>
                <th className="px-4 py-2 font-medium">Client</th>
                <th className="px-4 py-2 font-medium">Due</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-2">
                    <Link href={`/invoices/${inv.id}`} className="text-indigo-600 font-medium">{inv.invoice_number}</Link>
                  </td>
                  <td className="px-4 py-2">{inv.client_name}</td>
                  <td className="px-4 py-2">{dateFmt(inv.due_date)}</td>
                  <td className="px-4 py-2">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="px-4 py-2 text-right font-medium">{money(inv.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    draft: "bg-gray-100 text-gray-600",
    sent: "bg-blue-100 text-blue-700",
    paid: "bg-green-100 text-green-700",
    overdue: "bg-red-100 text-red-700",
  };
  return <span className={`text-xs font-medium px-2 py-1 rounded-full ${colors[status] || colors.draft}`}>{status}</span>;
}
