import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPlan, getFeatures } from "@/lib/entitlements";
import { updateBusinessNameAction } from "@/lib/actions/settings";
import { updateBrandingAction } from "@/lib/actions/branding";
import AppShell from "../app-shell";

export default function SettingsPage({ searchParams }: { searchParams: Record<string, string> }) {
  const user = requireUserOrRedirect();
  const plan = getPlan(user.id);
  const features = getFeatures(user.id);
  const db = getDb();
  const branding = db.prepare("SELECT * FROM branding WHERE user_id=?").get(user.id) as any;

  return (
    <AppShell businessName={user.business_name} plan={plan}>
      <h1 className="text-2xl font-bold">Settings</h1>

      {searchParams?.saved && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-md px-4 py-3 max-w-lg">Business name updated.</div>
      )}
      {searchParams?.branding_saved && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-md px-4 py-3 max-w-lg">Branding updated.</div>
      )}
      {searchParams?.upgrade === "branding" && (
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md px-4 py-3 max-w-lg">
          Custom branding is a Pro feature. <Link href="/pricing" className="font-medium underline">Upgrade to Pro →</Link>
        </div>
      )}

      <section className="mt-8 bg-white border border-gray-200 rounded-lg p-6 max-w-lg">
        <h2 className="font-semibold">Business profile</h2>
        <form action={updateBusinessNameAction} className="mt-4 space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Business name</label>
            <input name="business_name" defaultValue={user.business_name} required className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">Save</button>
        </form>
        <p className="mt-3 text-sm text-gray-500">Email: {user.email}</p>
      </section>

      <section className="mt-6 bg-white border border-gray-200 rounded-lg p-6 max-w-lg">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Plan & billing</h2>
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${plan === "pro" ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700"}`}>
            {plan === "pro" ? "Pro — $12/mo" : "Free"}
          </span>
        </div>
        <p className="mt-2 text-sm text-gray-500">Manage your subscription on the billing page.</p>
        <Link href="/billing" className="mt-3 inline-block text-sm text-indigo-600 font-medium">Go to billing →</Link>
      </section>

      <section className="mt-6 bg-white border border-gray-200 rounded-lg p-6 max-w-lg">
        <h2 className="font-semibold">Invoice branding</h2>
        {features.customBranding ? (
          <form action={updateBrandingAction} className="mt-4 space-y-3" encType="multipart/form-data">
            <div>
              <label className="block text-sm font-medium mb-1">Logo image</label>
              {branding?.logo_data_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={branding.logo_data_url} alt="Current logo" className="h-10 mb-2 object-contain" />
              )}
              <input type="file" name="logo" accept="image/*" className="text-sm" />
              <p className="mt-1 text-xs text-gray-500">PNG/JPG/SVG, up to ~300KB.</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Accent color</label>
              <input type="color" name="accent_color" defaultValue={branding?.accent_color || "#4f46e5"} className="h-9 w-16 border border-gray-300 rounded-md" />
            </div>
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">Save branding</button>
          </form>
        ) : (
          <>
            <p className="mt-2 text-sm text-gray-500">Add your logo and pick an accent color that appears on every invoice you send.</p>
            <Link href="/pricing" className="mt-3 inline-block text-sm text-indigo-600 font-medium">🔒 Upgrade to Pro to customize branding →</Link>
          </>
        )}
      </section>
    </AppShell>
  );
}
