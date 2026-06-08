import { notFound } from "next/navigation";
import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPlan } from "@/lib/entitlements";
import { updateClientAction } from "@/lib/actions/clients";
import AppShell from "../../../app-shell";
import ClientForm from "../../client-form";

export default function EditClientPage({ params }: { params: { id: string } }) {
  const user = requireUserOrRedirect();
  const plan = getPlan(user.id);
  const db = getDb();
  const row = db.prepare("SELECT * FROM clients WHERE id=? AND user_id=?").get(Number(params.id), user.id) as any;
  const client = row ? { id: row.id, name: row.name, email: row.email, company: row.company, address: row.address, notes: row.notes } : null;
  if (!client) notFound();

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <h1 className="text-2xl font-bold">Edit client</h1>
      <div className="mt-6">
        <ClientForm action={updateClientAction} defaultValues={client} submitLabel="Save changes" />
      </div>
    </AppShell>
  );
}
