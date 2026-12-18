import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { timingSafeEqual, createHash } from "node:crypto";
import { ADMIN_COOKIE, SESSION_DAYS, createToken, verifyToken } from "./session-token";

export function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    if (process.env.NODE_ENV === "production") return false;
    // Development fallback so you can try the portal right away.
    return input === "admin123";
  }
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function startSession() {
  const token = await createToken(Date.now());
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function isAdmin() {
  await connection(); // the session check needs the real request time
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return verifyToken(token, Date.now());
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
