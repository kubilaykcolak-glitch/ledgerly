import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { canCreateClient, getPlan, getLimits, clientCount } from "@/lib/entitlements";
import { deleteClientAction } from "@/lib/actions/clients";
import AppShell from "../app-shell";

export default function ClientsPage({ searchParams }: { searchParams: Record<string, string> }) {
  const user = requireUserOrRedirect();
  const db = getDb();
  const plan = getPlan(user.id);
  const limits = getLimits(user.id);
  const count = clientCount(user.id);
  const canCreate = canCreateClient(user.id);

  const clients = db
    .prepare("SELECT * FROM clients WHERE user_id=? ORDER BY created_at DESC")
    .all(user.id) as any[];

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-sm text-gray-500 mt-1">
            {count} of {limits.maxClients === Infinity ? "unlimited" : limits.maxClients} on your {plan} plan
          </p>
        </div>
        {canCreate ? (
          <Link href="/clients/new" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">
            + Add client
          </Link>
        ) : (
          <Link href="/pricing" className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-300">
            Upgrade to add more clients →
          </Link>
        )}
      </div>

      {searchParams?.limit && (
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md px-4 py-3">
          You've reached your free-plan client limit ({limits.maxClients}). <Link href="/pricing" className="font-medium underline">Upgrade to Pro</Link> for unlimited clients.
        </div>
      )}
      {searchParams?.has_invoices && (
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md px-4 py-3">
          Can't delete a client with existing invoices — keeps your billing history intact.
        </div>
      )}

      <div className="mt-6 bg-white border border-gray-200 rounded-lg overflow-hidden">
        {clients.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">No clients yet. Add your first client to start invoicing.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Company</th>
                <th className="px-4 py-2 font-medium">Email</th>
                <th className="px-4 py-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{c.name}</td>
                  <td className="px-4 py-2">{c.company || "—"}</td>
                  <td className="px-4 py-2">{c.email || "—"}</td>
                  <td className="px-4 py-2 text-right space-x-3">
                    <Link href={`/clients/${c.id}/edit`} className="text-indigo-600">Edit</Link>
                    <form action={deleteClientAction} className="inline">
                      <input type="hidden" name="id" value={c.id} />
                      <button className="text-red-600">Delete</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  );
}
