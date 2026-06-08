"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "../db";
import { requireUser } from "../auth";
import { canCreateInvoice, getFeatures } from "../entitlements";

function nextInvoiceNumber(userId: number): string {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) as c FROM invoices WHERE user_id=?").get(userId) as {
    c: number;
  };
  const n = row.c + 1;
  return `INV-${String(n).padStart(4, "0")}`;
}

export async function createInvoiceAction(formData: FormData) {
  const user = requireUser();
  if (!canCreateInvoice(user.id)) {
    redirect("/invoices?limit=1");
  }
  const clientId = Number(formData.get("client_id"));
  const issueDate = String(formData.get("issue_date") || "");
  const dueDate = String(formData.get("due_date") || "");
  const notes = String(formData.get("notes") || "").trim();
  const descriptions = formData.getAll("item_description") as string[];
  const quantities = formData.getAll("item_quantity") as string[];
  const unitPrices = formData.getAll("item_unit_price") as string[];

  if (!clientId || !issueDate || !dueDate) return;

  const db = getDb();
  const number = nextInvoiceNumber(user.id);
  const info = db
    .prepare(
      "INSERT INTO invoices (user_id, client_id, invoice_number, issue_date, due_date, status, notes) VALUES (?, ?, ?, ?, ?, 'draft', ?)"
    )
    .run(user.id, clientId, number, issueDate, dueDate, notes);
  const invoiceId = Number(info.lastInsertRowid);

  const insertItem = db.prepare(
    "INSERT INTO invoice_items (invoice_id, description, quantity, unit_price) VALUES (?, ?, ?, ?)"
  );
  for (let i = 0; i < descriptions.length; i++) {
    const desc = (descriptions[i] || "").trim();
    if (!desc) continue;
    const qty = parseFloat(quantities[i] || "0") || 0;
    const price = parseFloat(unitPrices[i] || "0") || 0;
    insertItem.run(invoiceId, desc, qty, price);
  }

  revalidatePath("/invoices");
  redirect(`/invoices/${invoiceId}`);
}

export async function updateInvoiceStatusAction(formData: FormData) {
  const user = requireUser();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") || "");
  if (!id || !["draft", "sent", "paid", "overdue"].includes(status)) return;
  const db = getDb();
  db.prepare("UPDATE invoices SET status=? WHERE id=? AND user_id=?").run(status, id, user.id);
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices");
  revalidatePath("/dashboard");
}

export async function deleteInvoiceAction(formData: FormData) {
  const user = requireUser();
  const id = Number(formData.get("id"));
  if (!id) return;
  const db = getDb();
  db.prepare("DELETE FROM invoice_items WHERE invoice_id=?").run(id);
  db.prepare("DELETE FROM invoices WHERE id=? AND user_id=?").run(id, user.id);
  revalidatePath("/invoices");
  redirect("/invoices");
}

export async function setRecurringAction(formData: FormData) {
  const user = requireUser();
  const id = Number(formData.get("id"));
  const rule = String(formData.get("recurring_rule") || "");
  if (!id) return;

  const features = getFeatures(user.id);
  if (!features.recurringInvoices) {
    redirect(`/invoices/${id}?upgrade=recurring`);
  }

  const db = getDb();
  if (rule === "weekly" || rule === "monthly") {
    const inv = db.prepare("SELECT due_date FROM invoices WHERE id=? AND user_id=?").get(id, user.id) as
      | { due_date: string }
      | undefined;
    if (!inv) return;
    const base = new Date(inv.due_date);
    if (rule === "weekly") base.setDate(base.getDate() + 7);
    else base.setMonth(base.getMonth() + 1);
    const next = base.toISOString().slice(0, 10);
    db.prepare("UPDATE invoices SET recurring_rule=?, next_occurrence_date=? WHERE id=? AND user_id=?").run(
      rule,
      next,
      id,
      user.id
    );
  } else {
    db.prepare("UPDATE invoices SET recurring_rule=NULL, next_occurrence_date=NULL WHERE id=? AND user_id=?").run(
      id,
      user.id
    );
  }
  revalidatePath(`/invoices/${id}`);
}

// Generates due recurring invoices: for any invoice whose next_occurrence_date
// has passed, creates a new draft invoice for the same client with the same
// line items, and advances the schedule.
export async function generateRecurringAction() {
  const user = requireUser();
  const features = getFeatures(user.id);
  if (!features.recurringInvoices) {
    redirect("/invoices?upgrade=recurring");
  }
  const db = getDb();
  const due = db
    .prepare(
      "SELECT * FROM invoices WHERE user_id=? AND recurring_rule IS NOT NULL AND next_occurrence_date IS NOT NULL AND next_occurrence_date <= date('now')"
    )
    .all(user.id) as any[];

  const insertInvoice = db.prepare(
    "INSERT INTO invoices (user_id, client_id, invoice_number, issue_date, due_date, status, notes, recurring_rule, next_occurrence_date) VALUES (?, ?, ?, date('now'), ?, 'draft', ?, NULL, NULL)"
  );
  const insertItem = db.prepare(
    "INSERT INTO invoice_items (invoice_id, description, quantity, unit_price) VALUES (?, ?, ?, ?)"
  );
  const getItems = db.prepare("SELECT description, quantity, unit_price FROM invoice_items WHERE invoice_id=?");
  const advance = db.prepare("UPDATE invoices SET next_occurrence_date=? WHERE id=?");

  let created = 0;
  for (const inv of due) {
    const number = nextInvoiceNumber(user.id);
    const due2 = new Date(inv.due_date);
    const base = new Date(inv.next_occurrence_date);
    const span = due2.getTime() - new Date(inv.issue_date).getTime();
    const newDue = new Date(base.getTime() + span);

    const info = insertInvoice.run(
      user.id,
      inv.client_id,
      number,
      newDue.toISOString().slice(0, 10),
      `Auto-generated from recurring invoice ${inv.invoice_number}`
    );
    const newId = Number(info.lastInsertRowid);
    for (const item of getItems.all(inv.id) as any[]) {
      insertItem.run(newId, item.description, item.quantity, item.unit_price);
    }
    created++;

    const next = new Date(base);
    if (inv.recurring_rule === "weekly") next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1);
    advance.run(next.toISOString().slice(0, 10), inv.id);
  }

  revalidatePath("/invoices");
  redirect(`/invoices?generated=${created}`);
}
