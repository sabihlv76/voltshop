// Signed admin session token. Uses Web Crypto so it works in proxy.ts and in server code.
export const ADMIN_COOKIE = "volt_admin";
export const SESSION_DAYS = 7;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be set (at least 32 characters) in production.");
    }
    return "dev-only-insecure-secret-change-me-please-0000";
  }
  return s;
}

function toB64Url(buf: ArrayBuffer) {
  return Buffer.from(buf).toString("base64url");
}

async function hmac(data: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toB64Url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)));
}

export async function createToken(nowMs: number) {
  const exp = nowMs + SESSION_DAYS * 86400_000;
  return `${exp}.${await hmac(`admin.${exp}`)}`;
}

export async function verifyToken(token: string | undefined, nowMs: number) {
  if (!token) return false;
  const [expStr, sig] = token.split(".");
  const exp = Number(expStr);
  if (!exp || !sig || exp < nowMs) return false;
  const expected = await hmac(`admin.${exp}`);
  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}
