import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default function Home() {
  const user = getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-xl font-bold text-indigo-600">Ledgerly</span>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/pricing" className="text-gray-600 hover:text-gray-900">Pricing</Link>
            <Link href="/login" className="text-gray-600 hover:text-gray-900">Log in</Link>
            <Link href="/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
              Get started free
            </Link>
          </nav>
        </div>
      </header>

      <section className="flex-1 max-w-5xl mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Invoicing that gets out of your way
        </h1>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
          Ledgerly is a minimal invoicing tool built for solo freelancers and small agencies —
          send professional invoices, track who owes you what, and skip the accounting-suite bloat.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link href="/signup" className="bg-indigo-600 text-white px-6 py-3 rounded-md font-medium hover:bg-indigo-700">
            Start free — no card required
          </Link>
          <Link href="/pricing" className="text-indigo-600 font-medium hover:text-indigo-800">
            See pricing →
          </Link>
        </div>

        <div className="mt-20 grid sm:grid-cols-3 gap-8 text-left">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="font-semibold">Clients & invoices</h3>
            <p className="mt-2 text-sm text-gray-600">Track clients and create clean, professional invoices in seconds.</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="font-semibold">Recurring billing</h3>
            <p className="mt-2 text-sm text-gray-600">Automate repeat invoices for retainer clients — Pro feature.</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="font-semibold">Your branding</h3>
            <p className="mt-2 text-sm text-gray-600">Add your logo and colors to every invoice you send — Pro feature.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        Ledgerly — a demo product. Billing is fully simulated; no real charges ever occur.
      </footer>
    </main>
  );
}
