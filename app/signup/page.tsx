"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { signupAction, ActionState } from "@/lib/actions/auth";

const initialState: ActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-indigo-600 text-white py-2.5 rounded-md font-medium hover:bg-indigo-700 disabled:opacity-60"
    >
      {pending ? "Creating account…" : "Create free account"}
    </button>
  );
}

export default function SignupPage() {
  const [state, formAction] = useFormState(signupAction, initialState);

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white border border-gray-200 rounded-lg p-8">
        <h1 className="text-xl font-bold text-center">
          <span className="text-indigo-600">Ledgerly</span>
        </h1>
        <h2 className="mt-2 text-center text-gray-600 text-sm">Create your free account</h2>

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Business name</label>
            <input name="business_name" required className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" placeholder="e.g. Jordan Lane Design" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input name="email" type="email" required className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input name="password" type="password" required minLength={8} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <p className="mt-1 text-xs text-gray-500">At least 8 characters.</p>
          </div>
          {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
          <SubmitButton />
        </form>

        <p className="mt-4 text-sm text-center text-gray-600">
          Already have an account? <Link href="/login" className="text-indigo-600 font-medium">Log in</Link>
        </p>
        <p className="mt-2 text-xs text-center text-gray-400">Free plan: up to 3 clients, 5 invoices/month. No card required.</p>
      </div>
    </main>
  );
}
