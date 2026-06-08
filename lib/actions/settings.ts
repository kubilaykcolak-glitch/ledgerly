"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "../db";
import { requireUser } from "../auth";

export async function updateBusinessNameAction(formData: FormData) {
  const user = requireUser();
  const name = String(formData.get("business_name") || "").trim();
  if (!name) return;
  const db = getDb();
  db.prepare("UPDATE users SET business_name=? WHERE id=?").run(name, user.id);
  revalidatePath("/settings");
  redirect("/settings?saved=1");
}
