import { cookies } from "next/headers";
import crypto from "crypto";

// Placeholder secret for local/dev/preview use only. In a real deployment this
// MUST come from a real secret manager / env var (never hardcoded).
const SECRET = process.env.SESSION_SECRET || "ledgerly-dev-placeholder-secret-change-me";
const COOKIE_NAME = "ledgerly_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function sign(value: string): string {
  const h = crypto.createHmac("sha256", SECRET).update(value).digest("base64url");
  return `${value}.${h}`;
}

function verify(signed: string): string | null {
  const idx = signed.lastIndexOf(".");
  if (idx === -1) return null;
  const value = signed.slice(0, idx);
  const sig = signed.slice(idx + 1);
  const expected = crypto.createHmac("sha256", SECRET).update(value).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return value;
}

export function createSession(userId: number) {
  const payload = JSON.stringify({ uid: userId, iat: Date.now() });
  const token = sign(Buffer.from(payload).toString("base64url"));
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: MAX_AGE_SECONDS,
    path: "/",
  });
}

export function destroySession() {
  cookies().set(COOKIE_NAME, "", { maxAge: 0, path: "/" });
}

export function getSessionUserId(): number | null {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  const value = verify(token);
  if (!value) return null;
  try {
    const payload = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (typeof payload.uid === "number") return payload.uid;
    return null;
  } catch {
    return null;
  }
}
