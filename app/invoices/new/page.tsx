import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPlan, canCreateInvoice } from "@/lib/entitlements";
import { createInvoiceAction } from "@/lib/actions/invoices";
import AppShell from "../../app-shell";
import InvoiceForm from "./invoice-form";

export default function NewInvoicePage() {
  const user = requireUserOrRedirect();
  const plan = getPlan(user.id);
  const db = getDb();
  const clients = (db.prepare("SELECT id, name FROM clients WHERE user_id=? ORDER BY name").all(user.id) as any[]).map((c: any) => ({ id: c.id, name: c.name }));

  if (!canCreateInvoice(user.id)) {
    return (
      <AppShell businessName={user.business_name} plan={plan}>
        <h1 className="text-2xl font-bold">New invoice</h1>
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md px-4 py-3 max-w-lg">
          You've reached your free-plan limit of 5 invoices per 30 days. <Link href="/pricing" className="font-medium underline">Upgrade to Pro</Link> for unlimited invoices.
        </div>
      </AppShell>
    );
  }

  if (clients.length === 0) {
    return (
      <AppShell businessName={user.business_name} plan={plan}>
        <h1 className="text-2xl font-bold">New invoice</h1>
        <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-800 text-sm rounded-md px-4 py-3 max-w-lg">
          You need at least one client before creating an invoice. <Link href="/clients/new" className="font-medium underline">Add a client</Link> first.
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <h1 className="text-2xl font-bold">New invoice</h1>
      <div className="mt-6">
        <InvoiceForm clients={clients} action={createInvoiceAction} />
      </div>
    </AppShell>
  );
}
