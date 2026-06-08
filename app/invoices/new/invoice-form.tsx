"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

type Client = { id: number; name: string };
type Item = { description: string; quantity: string; unit_price: string };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
    >
      {pending ? "Creating…" : "Create invoice"}
    </button>
  );
}

export default function InvoiceForm({ clients, action }: { clients: Client[]; action: (fd: FormData) => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const in30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const [items, setItems] = useState<Item[]>([{ description: "", quantity: "1", unit_price: "" }]);

  const total = items.reduce((sum, it) => sum + (parseFloat(it.quantity) || 0) * (parseFloat(it.unit_price) || 0), 0);

  function update(i: number, field: keyof Item, value: string) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  }

  return (
    <form action={action} className="space-y-6 max-w-2xl">
      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Client *</label>
          <select name="client_id" required className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">
            <option value="">Select a client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Issue date *</label>
          <input type="date" name="issue_date" defaultValue={today} required className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Due date *</label>
          <input type="date" name="due_date" defaultValue={in30} required className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Line items</label>
        <div className="space-y-2">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input
                name="item_description"
                value={it.description}
                onChange={(e) => update(i, "description", e.target.value)}
                placeholder="Description"
                className="col-span-6 border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
              <input
                name="item_quantity"
                type="number"
                min="0"
                step="0.01"
                value={it.quantity}
                onChange={(e) => update(i, "quantity", e.target.value)}
                placeholder="Qty"
                className="col-span-2 border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
              <input
                name="item_unit_price"
                type="number"
                min="0"
                step="0.01"
                value={it.unit_price}
                onChange={(e) => update(i, "unit_price", e.target.value)}
                placeholder="Unit price"
                className="col-span-3 border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((_, idx) => idx !== i))}
                className="col-span-1 text-red-500 text-sm"
                aria-label="Remove item"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setItems((prev) => [...prev, { description: "", quantity: "1", unit_price: "" }])}
          className="mt-2 text-sm text-indigo-600 font-medium"
        >
          + Add line item
        </button>
        <p className="mt-3 text-sm text-gray-600">
          Total: <span className="font-semibold text-gray-900">${total.toFixed(2)}</span>
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Notes</label>
        <textarea name="notes" rows={2} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" placeholder="Payment terms, thank-you note, etc." />
      </div>

      <SubmitButton />
    </form>
  );
}
