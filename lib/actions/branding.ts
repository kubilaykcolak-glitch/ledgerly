"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "../db";
import { requireUser } from "../auth";
import { getFeatures } from "../entitlements";

const MAX_LOGO_BYTES = 300 * 1024; // keep data URLs reasonably small in SQLite

export async function updateBrandingAction(formData: FormData) {
  const user = requireUser();
  const features = getFeatures(user.id);
  if (!features.customBranding) {
    redirect("/settings?upgrade=branding");
  }

  const accentColor = String(formData.get("accent_color") || "#4f46e5").trim();
  const logo = formData.get("logo") as File | null;

  const db = getDb();
  let logoDataUrl: string | undefined;
  if (logo && logo.size > 0) {
    if (logo.size > MAX_LOGO_BYTES) {
      redirect("/settings?error=logo_too_large");
    }
    const buf = Buffer.from(await logo.arrayBuffer());
    logoDataUrl = `data:${logo.type};base64,${buf.toString("base64")}`;
  }

  const existing = db.prepare("SELECT id FROM branding WHERE user_id=?").get(user.id);
  if (existing) {
    if (logoDataUrl) {
      db.prepare("UPDATE branding SET accent_color=?, logo_data_url=? WHERE user_id=?").run(
        accentColor,
        logoDataUrl,
        user.id
      );
    } else {
      db.prepare("UPDATE branding SET accent_color=? WHERE user_id=?").run(accentColor, user.id);
    }
  } else {
    db.prepare("INSERT INTO branding (user_id, accent_color, logo_data_url) VALUES (?, ?, ?)").run(
      user.id,
      accentColor,
      logoDataUrl ?? null
    );
  }

  revalidatePath("/settings");
  redirect("/settings?branding_saved=1");
}
