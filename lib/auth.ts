import { getDb } from "./db";
import { redirect } from "next/navigation";
import { getSessionUserId } from "./session";

export interface User {
  id: number;
  email: string;
  business_name: string;
}

export function getCurrentUser(): User | null {
  const uid = getSessionUserId();
  if (!uid) return null;
  const db = getDb();
  const row = db
    .prepare("SELECT id, email, business_name FROM users WHERE id = ?")
    .get(uid) as User | undefined;
  return row ?? null;
}

export function requireUser(): User {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHENTICATED");
  }
  return user;
}

export function requireUserOrRedirect(): User {
  const user = getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user as User;
}
