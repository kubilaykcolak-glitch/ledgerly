import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPlan, getFeatures } from "@/lib/entitlements";
import { updateInvoiceStatusAction, deleteInvoiceAction, setRecurringAction } from "@/lib/actions/invoices";
import { money, dateFmt } from "@/lib/format";
import AppShell from "../../app-shell";
import { StatusBadge } from "../../dashboard/page";
import PrintButton from "./print-button";
import CopyButton from "./copy-button";

export default function InvoiceDetailPage({ params, searchParams }: { params: { id: string }; searchParams: Record<string, string> }) {
  const user = requireUserOrRedirect();
  const plan = getPlan(user.id);
  const features = getFeatures(user.id);
  const db = getDb();

  const invoice = db
    .prepare(
      `SELECT i.*, c.name as client_name, c.email as client_email, c.company as client_company, c.address as client_address
       FROM invoices i JOIN clients c ON c.id = i.client_id
       WHERE i.id = ? AND i.user_id = ?`
    )
    .get(Number(params.id), user.id) as any;
  if (!invoice) notFound();

  const items = db
    .prepare("SELECT * FROM invoice_items WHERE invoice_id = ?")
    .all(invoice.id) as any[];
  const total = items.reduce((s, it) => s + it.quantity * it.unit_price, 0);

  const branding = db.prepare("SELECT * FROM branding WHERE user_id=?").get(user.id) as any;
  const accentColor = features.customBranding && branding?.accent_color ? branding.accent_color : "#4f46e5";
  const logo = features.customBranding ? branding?.logo_data_url : null;

  let reminderText: string | null = null;
  if (invoice.status === "overdue" && features.paymentReminders) {
    reminderText = `Subject: Friendly reminder — ${invoice.invoice_number} is now overdue\n\nHi ${invoice.client_name},\n\nJust a quick reminder that invoice ${invoice.invoice_number} for ${money(total)} was due on ${dateFmt(invoice.due_date)} and is currently showing as overdue in our records.\n\nIf you've already sent payment, thank you — please disregard this note. Otherwise, I'd appreciate it if you could take care of it at your earliest convenience, or let me know if anything's holding it up.\n\nThanks for your business,\n${user.business_name}`;
  }

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <div className="flex items-center justify-between no-print">
        <Link href="/invoices" className="text-sm text-gray-500 hover:text-gray-900">← Back to invoices</Link>
        <div className="flex items-center gap-2">
          <PrintButton />
          <form action={deleteInvoiceAction}>
            <input type="hidden" name="id" value={invoice.id} />
            <button className="text-sm text-red-600 px-3 py-1.5 rounded-md hover:bg-red-50">Delete</button>
          </form>
        </div>
      </div>

      {/* Printable invoice */}
      <div className="mt-6 bg-white border border-gray-200 rounded-lg p-8 print:border-0 print:shadow-none">
        <div className="flex items-start justify-between">
          <div>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={`${user.business_name} logo`} className="h-12 mb-2 object-contain" />
            ) : (
              <h2 className="text-xl font-bold" style={{ color: accentColor }}>{user.business_name}</h2>
            )}
            <p className="text-sm text-gray-500 mt-1">Invoice {invoice.invoice_number}</p>
          </div>
          <div className="text-right">
            <StatusBadge status={invoice.status} />
            <p className="text-sm text-gray-500 mt-2">Issued {dateFmt(invoice.issue_date)}</p>
            <p className="text-sm text-gray-500">Due {dateFmt(invoice.due_date)}</p>
          </div>
        </div>

        <div className="mt-8 grid sm:grid-cols-2 gap-6">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-400 font-medium">Bill to</p>
            <p className="mt-1 font-medium">{invoice.client_name}</p>
            {invoice.client_company && <p className="text-sm text-gray-600">{invoice.client_company}</p>}
            {invoice.client_email && <p className="text-sm text-gray-600">{invoice.client_email}</p>}
            {invoice.client_address && <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.client_address}</p>}
          </div>
        </div>

        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th className="py-2 font-medium">Description</th>
              <th className="py-2 font-medium text-right">Qty</th>
              <th className="py-2 font-medium text-right">Unit price</th>
              <th className="py-2 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-b border-gray-100">
                <td className="py-2">{it.description}</td>
                <td className="py-2 text-right">{it.quantity}</td>
                <td className="py-2 text-right">{money(it.unit_price)}</td>
                <td className="py-2 text-right">{money(it.quantity * it.unit_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex justify-end">
          <div className="w-48 flex justify-between text-base font-semibold">
            <span>Total</span>
            <span style={{ color: accentColor }}>{money(total)}</span>
          </div>
        </div>

        {invoice.notes && (
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wide text-gray-400 font-medium">Notes</p>
            <p className="mt-1 text-sm text-gray-600 whitespace-pre-line">{invoice.notes}</p>
          </div>
        )}

        {features.forcedFooter && (
          <p className="mt-10 text-center text-xs text-gray-400">Powered by Ledgerly</p>
        )}
      </div>

      {/* Controls (hidden when printing) */}
      <div className="mt-6 grid sm:grid-cols-2 gap-6 no-print">
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h3 className="font-semibold text-sm">Status</h3>
          <p className="text-xs text-gray-500 mt-1">Update where this invoice stands.</p>
          <form action={updateInvoiceStatusAction} className="mt-3 flex flex-wrap gap-2">
            <input type="hidden" name="id" value={invoice.id} />
            {["draft", "sent", "paid", "overdue"].map((s) => (
              <button
                key={s}
                name="status"
                value={s}
                className={`text-xs font-medium px-3 py-1.5 rounded-full border ${invoice.status === s ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}
              >
                {s}
              </button>
            ))}
          </form>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h3 className="font-semibold text-sm">Recurring</h3>
          {features.recurringInvoices ? (
            <>
              <p className="text-xs text-gray-500 mt-1">
                {invoice.recurring_rule
                  ? `Repeats ${invoice.recurring_rule}; next on ${dateFmt(invoice.next_occurrence_date)}.`
                  : "Automatically generate the next invoice on a schedule."}
              </p>
              <form action={setRecurringAction} className="mt-3 flex items-center gap-2">
                <input type="hidden" name="id" value={invoice.id} />
                <select name="recurring_rule" defaultValue={invoice.recurring_rule || ""} className="border border-gray-300 rounded-md px-2 py-1.5 text-sm">
                  <option value="">Off</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
                <button className="text-sm bg-white border border-gray-300 px-3 py-1.5 rounded-md font-medium hover:bg-gray-50">Save</button>
              </form>
            </>
          ) : (
            <>
              <p className="text-xs text-gray-500 mt-1">Automate repeat billing for retainer clients.</p>
              <Link href="/pricing" className="mt-3 inline-block text-sm text-indigo-600 font-medium">🔒 Upgrade to Pro to enable recurring invoices →</Link>
            </>
          )}
        </div>
      </div>

      {invoice.status === "overdue" && (
        <div className="mt-6 bg-white border border-gray-200 rounded-lg p-5 no-print">
          <h3 className="font-semibold text-sm">Payment reminder</h3>
          {features.paymentReminders ? (
            <>
              <p className="text-xs text-gray-500 mt-1">A drafted reminder you can copy and send from your own email — Ledgerly never sends anything automatically.</p>
              <textarea readOnly value={reminderText || ""} rows={9} className="mt-3 w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono" />
              <div className="mt-2"><CopyButton text={reminderText || ""} label="Copy reminder text" /></div>
            </>
          ) : (
            <>
              <p className="text-xs text-gray-500 mt-1">Auto-drafted reminder emails for overdue invoices.</p>
              <Link href="/pricing" className="mt-2 inline-block text-sm text-indigo-600 font-medium">🔒 Upgrade to Pro to draft payment reminders →</Link>
            </>
          )}
        </div>
      )}

      {searchParams?.upgrade && (
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md px-4 py-3 no-print">
          That feature is part of the Pro plan. <Link href="/pricing" className="font-medium underline">See plans →</Link>
        </div>
      )}
    </AppShell>
  );
}
