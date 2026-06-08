import { requireUserOrRedirect } from "@/lib/auth";
import { getPlan, canCreateClient } from "@/lib/entitlements";
import { createClientAction } from "@/lib/actions/clients";
import AppShell from "../../app-shell";
import ClientForm from "../client-form";
import Link from "next/link";

export default function NewClientPage() {
  const user = requireUserOrRedirect();
  const plan = getPlan(user.id);

  if (!canCreateClient(user.id)) {
    return (
      <AppShell businessName={user.business_name} plan={plan}>
        <h1 className="text-2xl font-bold">Add client</h1>
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md px-4 py-3 max-w-lg">
          You've reached your free-plan client limit. <Link href="/pricing" className="font-medium underline">Upgrade to Pro</Link> for unlimited clients.
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <h1 className="text-2xl font-bold">Add client</h1>
      <div className="mt-6">
        <ClientForm action={createClientAction} submitLabel="Add client" />
      </div>
    </AppShell>
  );
}
