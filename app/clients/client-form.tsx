"use client";

import { useFormStatus } from "react-dom";

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
    >
      {pending ? "Saving…" : label}
    </button>
  );
}

export default function ClientForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (formData: FormData) => void;
  defaultValues?: { id?: number; name?: string; email?: string; company?: string; address?: string; notes?: string };
  submitLabel: string;
}) {
  const d = defaultValues || {};
  return (
    <form action={action} className="space-y-4 max-w-lg">
      {d.id && <input type="hidden" name="id" value={d.id} />}
      <div>
        <label className="block text-sm font-medium mb-1">Name *</label>
        <input name="name" defaultValue={d.name} required className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input name="email" type="email" defaultValue={d.email} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Company</label>
          <input name="company" defaultValue={d.company} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Address</label>
        <textarea name="address" defaultValue={d.address} rows={2} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Notes</label>
        <textarea name="notes" defaultValue={d.notes} rows={2} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
      </div>
      <SaveButton label={submitLabel} />
    </form>
  );
}
