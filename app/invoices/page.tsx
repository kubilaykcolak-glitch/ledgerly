import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { canCreateInvoice, getPlan, getLimits, invoiceCountLast30Days, getFeatures } from "@/lib/entitlements";
import { generateRecurringAction } from "@/lib/actions/invoices";
import { money, dateFmt } from "@/lib/format";
import AppShell from "../app-shell";
import { StatusBadge } from "../dashboard/page";

export default function InvoicesPage({ searchParams }: { searchParams: Record<string, string> }) {
  const user = requireUserOrRedirect();
  const db = getDb();
  const plan = getPlan(user.id);
  const limits = getLimits(user.id);
  const count = invoiceCountLast30Days(user.id);
  const canCreate = canCreateInvoice(user.id);
  const features = getFeatures(user.id);

  const invoices = db
    .prepare(
      `SELECT i.id, i.invoice_number, i.status, i.due_date, i.recurring_rule, c.name as client_name,
              COALESCE((SELECT SUM(quantity*unit_price) FROM invoice_items WHERE invoice_id=i.id), 0) as total
       FROM invoices i JOIN clients c ON c.id = i.client_id
       WHERE i.user_id = ?
       ORDER BY i.created_at DESC`
    )
    .all(user.id) as any[];

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-sm text-gray-500 mt-1">
            {count} of {limits.maxInvoicesPerMonth === Infinity ? "unlimited" : limits.maxInvoicesPerMonth} created in the last 30 days ({plan} plan)
          </p>
        </div>
        <div className="flex gap-3">
          {features.recurringInvoices && (
            <form action={generateRecurringAction}>
              <button className="text-sm bg-white border border-gray-300 px-3 py-2 rounded-md font-medium hover:bg-gray-50">
                Generate due recurring invoices
              </button>
            </form>
          )}
          {canCreate ? (
            <Link href="/invoices/new" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">
              + New invoice
            </Link>
          ) : (
            <Link href="/pricing" className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-300">
              Upgrade for unlimited invoices →
            </Link>
          )}
        </div>
      </div>

      {searchParams?.limit && (
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md px-4 py-3">
          You've reached your free-plan limit of {limits.maxInvoicesPerMonth} invoices per 30 days. <Link href="/pricing" className="font-medium underline">Upgrade to Pro</Link> for unlimited invoices.
        </div>
      )}
      {searchParams?.generated !== undefined && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-md px-4 py-3">
          Generated {searchParams.generated} new recurring invoice{searchParams.generated === "1" ? "" : "s"}.
        </div>
      )}

      <div className="mt-6 bg-white border border-gray-200 rounded-lg overflow-hidden">
        {invoices.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">No invoices yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Invoice</th>
                <th className="px-4 py-2 font-medium">Client</th>
                <th className="px-4 py-2 font-medium">Due</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Recurring</th>
                <th className="px-4 py-2 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-2"><Link href={`/invoices/${inv.id}`} className="text-indigo-600 font-medium">{inv.invoice_number}</Link></td>
                  <td className="px-4 py-2">{inv.client_name}</td>
                  <td className="px-4 py-2">{dateFmt(inv.due_date)}</td>
                  <td className="px-4 py-2"><StatusBadge status={inv.status} /></td>
                  <td className="px-4 py-2 text-gray-500">{inv.recurring_rule || "—"}</td>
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
