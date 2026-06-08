"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions/auth";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/clients", label: "Clients" },
  { href: "/invoices", label: "Invoices" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Settings" },
];

export default function AppShell({
  businessName,
  plan,
  children,
}: {
  businessName: string;
  plan: "free" | "pro";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-gray-200 bg-white no-print">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-lg font-bold text-indigo-600">Ledgerly</Link>
            <nav className="flex items-center gap-1 text-sm">
              {NAV.map((item) => {
                const active = pathname === item.href || pathname?.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2 rounded-md ${active ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:text-gray-900"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{businessName}</span>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${plan === "pro" ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700"}`}>
              {plan === "pro" ? "Pro" : "Free"}
            </span>
            <form action={logoutAction}>
              <button className="text-sm text-gray-500 hover:text-gray-900">Log out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">{children}</main>
    </div>
  );
}
