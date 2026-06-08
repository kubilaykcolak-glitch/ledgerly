"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "../db";
import { requireUser } from "../auth";
import { canCreateClient } from "../entitlements";

export async function createClientAction(formData: FormData) {
  const user = requireUser();
  if (!canCreateClient(user.id)) {
    redirect("/clients?limit=1");
  }
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  if (!name) return;

  const db = getDb();
  db.prepare(
    "INSERT INTO clients (user_id, name, email, company, address, notes) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(user.id, name, email, company, address, notes);

  revalidatePath("/clients");
  redirect("/clients");
}

export async function updateClientAction(formData: FormData) {
  const user = requireUser();
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  if (!id || !name) return;

  const db = getDb();
  db.prepare(
    "UPDATE clients SET name=?, email=?, company=?, address=?, notes=? WHERE id=? AND user_id=?"
  ).run(name, email, company, address, notes, id, user.id);

  revalidatePath("/clients");
  redirect("/clients");
}

export async function deleteClientAction(formData: FormData) {
  const user = requireUser();
  const id = Number(formData.get("id"));
  if (!id) return;
  const db = getDb();
  // Don't delete a client that has invoices — keep history intact.
  const inv = db.prepare("SELECT COUNT(*) as c FROM invoices WHERE client_id=? AND user_id=?").get(id, user.id) as { c: number };
  if (inv.c > 0) {
    redirect("/clients?has_invoices=1");
  }
  db.prepare("DELETE FROM clients WHERE id=? AND user_id=?").run(id, user.id);
  revalidatePath("/clients");
  redirect("/clients");
}
