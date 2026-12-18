// Store-wide settings. Change these to match your business.
export const store = {
  name: "VoltShop",
  tagline: "Genuine electronics, delivered across Rwanda",
  description:
    "Shop original phones, laptops, audio and accessories in Rwanda. Pay with MTN MoMo, Airtel Money or cash on delivery.",
  currency: "RWF",
  locale: "en-RW",
  phone: "+250 788 000 000",
  whatsapp: "250788000000", // international format, digits only
  email: "hello@example.com",
  address: "Kigali, Rwanda",
  // Delivery
  deliveryFeeKigali: 2000,
  deliveryFeeProvinces: 5000,
  freeDeliveryFrom: 300000,
  // Manual mobile money details shown when online payment isn't configured.
  momoPayCode: process.env.MOMO_PAY_CODE || "000000",
  momoAccountName: process.env.MOMO_ACCOUNT_NAME || "VoltShop Ltd",
  airtelNumber: process.env.AIRTEL_MONEY_NUMBER || "0730 000 000",
} as const;

export const categories = [
  { slug: "phones", name: "Phones", emoji: "📱" },
  { slug: "laptops", name: "Laptops", emoji: "💻" },
  { slug: "tablets", name: "Tablets", emoji: "📲" },
  { slug: "audio", name: "Audio", emoji: "🎧" },
  { slug: "watches", name: "Smartwatches", emoji: "⌚" },
  { slug: "gaming", name: "Gaming", emoji: "🎮" },
  { slug: "tv", name: "TV & Display", emoji: "📺" },
  { slug: "accessories", name: "Accessories", emoji: "🔌" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export function categoryName(slug: string) {
  return categories.find((c) => c.slug === slug)?.name ?? slug;
}

export const deliveryZones = [
  { id: "kigali", name: "Kigali (same/next day)", fee: store.deliveryFeeKigali },
  { id: "provinces", name: "Other provinces (1–3 days)", fee: store.deliveryFeeProvinces },
  { id: "pickup", name: "Pick up in store (free)", fee: 0 },
] as const;

export const paymentMethods = [
  { id: "mtn_momo", name: "MTN MoMo", hint: "Pay from your MTN Mobile Money wallet" },
  { id: "airtel_money", name: "Airtel Money", hint: "Pay from your Airtel Money wallet" },
  { id: "cod", name: "Cash on delivery", hint: "Pay when you receive your order" },
] as const;

export type PaymentMethodId = (typeof paymentMethods)[number]["id"];

export const orderStatuses = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];
