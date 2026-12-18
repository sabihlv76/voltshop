/** Accepts 07XXXXXXXX, 7XXXXXXXX, 2507XXXXXXXX or +2507XXXXXXXX. Returns +2507XXXXXXXX. */
export function normalizeRwandaPhone(input: string) {
  const digits = input.replace(/\D/g, "");
  const local = digits.startsWith("250") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits;
  return /^7[2389]\d{7}$/.test(local) ? `+250${local}` : null;
}
