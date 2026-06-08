import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPlan } from "@/lib/entitlements";
import { subscribeAction, cancelAction } from "@/lib/actions/billing";
import { dateFmt } from "@/lib/format";
import AppShell from "../app-shell";

export default function BillingPage({ searchParams }: { searchParams: Record<string, string> }) {
  const user = requireUserOrRedirect();
  const plan = getPlan(user.id);
  const db = getDb();
  const sub = db.prepare("SELECT * FROM subscriptions WHERE user_id=?").get(user.id) as any;

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <h1 className="text-2xl font-bold">Billing</h1>
      <p className="text-sm text-gray-500 mt-1">
        Billing here is fully simulated for demo purposes — no real charges are ever made. See <code>BILLING.md</code> in the repo for details.
      </p>

      {searchParams?.subscribed && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-md px-4 py-3 max-w-lg">
          You're now on Pro! All Pro features are unlocked. (Simulated — no real charge occurred.)
        </div>
      )}
      {searchParams?.canceled && (
        <div className="mt-4 bg-gray-100 border border-gray-200 text-gray-700 text-sm rounded-md px-4 py-3 max-w-lg">
          Your subscription was canceled and you're back on the Free plan.
        </div>
      )}

      <section className="mt-6 bg-white border border-gray-200 rounded-lg p-6 max-w-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">{plan === "pro" ? "Ledgerly Pro" : "Ledgerly Free"}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {plan === "pro"
                ? `$12/mo · renews ${dateFmt(sub?.current_period_end)} (simulated)`
                : "Free forever — limited to 3 clients & 5 invoices/month"}
            </p>
          </div>
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${plan === "pro" ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700"}`}>
            {plan === "pro" ? "Active" : "Free"}
          </span>
        </div>

        <div className="mt-6">
          {plan === "pro" ? (
            <form action={cancelAction}>
              <button className="text-sm border border-gray-300 px-4 py-2 rounded-md font-medium hover:bg-gray-50">
                Cancel subscription
              </button>
            </form>
          ) : (
            <form action={subscribeAction}>
              <button className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700">
                Subscribe to Pro — $12/mo (simulated)
              </button>
            </form>
          )}
        </div>
      </section>

      <div className="mt-6 max-w-lg text-xs text-gray-400 leading-relaxed">
        <p className="font-medium text-gray-500">How this works under the hood</p>
        <p className="mt-1">
          Clicking "Subscribe" routes through <code>StubBillingProvider</code>, which simulates a successful
          test transaction, logs the intended charge to the server console, and grants Pro entitlements —
          exactly like a real billing webhook would, minus any real money or card data.
        </p>
      </div>
    </AppShell>
  );
}
