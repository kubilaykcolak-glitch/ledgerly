import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getPlan } from "@/lib/entitlements";

const FREE_FEATURES = [
  "Up to 3 clients",
  "5 invoices per month",
  "Dashboard & status tracking",
  "Print-to-PDF invoices",
  "\"Powered by Ledgerly\" footer",
];

const PRO_FEATURES = [
  "Unlimited clients & invoices",
  "Custom branding (logo & accent color)",
  "Recurring invoices (weekly/monthly)",
  "Payment reminder drafts",
  "Revenue analytics",
  "No Ledgerly footer",
];

export default function PricingPage() {
  const user = getCurrentUser();
  const plan = user ? getPlan(user.id) : null;

  return (
    <main className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-indigo-600">Ledgerly</Link>
          {user ? (
            <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">← Back to app</Link>
          ) : (
            <div className="flex gap-3 text-sm">
              <Link href="/login" className="text-gray-600 hover:text-gray-900">Log in</Link>
              <Link href="/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">Sign up</Link>
            </div>
          )}
        </div>
      </header>

      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h1 className="text-3xl font-bold">Simple pricing, no surprises</h1>
        <p className="mt-2 text-gray-600">Start free. Upgrade only when you outgrow it.</p>

        <div className="mt-10 grid sm:grid-cols-2 gap-6 text-left">
          <div className="bg-white border border-gray-200 rounded-lg p-8">
            <h2 className="font-semibold text-lg">Free</h2>
            <p className="mt-1 text-3xl font-bold">$0<span className="text-base font-normal text-gray-500">/mo</span></p>
            <ul className="mt-6 space-y-2 text-sm text-gray-600">
              {FREE_FEATURES.map((f) => <li key={f}>✓ {f}</li>)}
            </ul>
            {!user && <Link href="/signup" className="mt-8 block text-center border border-gray-300 rounded-md py-2.5 font-medium hover:bg-gray-50">Get started</Link>}
            {plan === "free" && <p className="mt-8 text-center text-sm text-gray-500 font-medium">Your current plan</p>}
          </div>

          <div className="bg-white border-2 border-indigo-600 rounded-lg p-8 relative">
            <span className="absolute -top-3 right-6 bg-indigo-600 text-white text-xs font-medium px-2 py-1 rounded-full">Most popular</span>
            <h2 className="font-semibold text-lg">Pro</h2>
            <p className="mt-1 text-3xl font-bold">$12<span className="text-base font-normal text-gray-500">/mo</span></p>
            <ul className="mt-6 space-y-2 text-sm text-gray-600">
              {PRO_FEATURES.map((f) => <li key={f}>✓ {f}</li>)}
            </ul>
            {plan === "pro" ? (
              <p className="mt-8 text-center text-sm text-gray-500 font-medium">Your current plan</p>
            ) : (
              <Link href={user ? "/billing" : "/signup"} className="mt-8 block text-center bg-indigo-600 text-white rounded-md py-2.5 font-medium hover:bg-indigo-700">
                {user ? "Upgrade to Pro" : "Sign up to upgrade"}
              </Link>
            )}
          </div>
        </div>

        <p className="mt-8 text-xs text-gray-400 max-w-md mx-auto">
          This is a demo product. Billing is fully simulated through a stub provider —
          no real payment processor is contacted and no money ever changes hands.
        </p>
      </section>
    </main>
  );
}
