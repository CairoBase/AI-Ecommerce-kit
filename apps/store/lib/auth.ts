import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "admin";
const HOURS = 12;

function secrets() {
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.SESSION_SECRET ?? "";
  if (password.length < 12 || secret.length < 32)
    throw new Error("Set ADMIN_PASSWORD (12+ characters) and SESSION_SECRET (32+ characters)");
  return { password, secret };
}

function equal(a: string, b: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

// The password is part of the key, so changing it signs everyone out.
function sign(expires: string) {
  const { password, secret } = secrets();
  return createHmac("sha256", `${secret}\n${password}`).update(expires).digest("base64url");
}

export async function signIn(password: string): Promise<boolean> {
  if (!equal(password, secrets().password)) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return false;
  }
  const expires = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: HOURS * 3600,
    path: "/",
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !signature) return false;
  return equal(signature, sign(expires)) && Number(expires) > Date.now();
}

/** Call this first in every admin page and every admin action. */
export async function requireAdmin(locale: string) {
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
}
