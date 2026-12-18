import "server-only";
import { paymentMethods, store } from "./config";
import { formatPrice } from "./format";
import type { Order } from "./orders";
import { localePath } from "@/i18n/config";

/**
 * Order alerts for the shop owner (and an optional SMS receipt for customers).
 * Every channel is optional and switched on by its settings in .env.local:
 *
 *   Telegram  TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_IDS            (free, instant)
 *   SMS       SMS_PROVIDER=pindo       PINDO_API_TOKEN, PINDO_SENDER
 *             SMS_PROVIDER=africastalking  AT_USERNAME, AT_API_KEY, AT_SENDER
 *             ALERT_PHONES=+250788000000,+250722000000
 *   Email     RESEND_API_KEY, ALERT_EMAIL_FROM, ALERT_EMAILS
 *   WhatsApp  WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ALERT_TEMPLATE,
 *             WHATSAPP_ALERT_NUMBERS  (Meta WhatsApp Cloud API, approved template)
 *
 * Sending never throws: a failed alert is logged and must never break an order.
 */

export type Channel = "telegram" | "sms" | "email" | "whatsapp";
export type ChannelResult = { channel: Channel; ok: boolean; detail: string };

const list = (v?: string) =>
  (v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const env = () => ({
  telegramToken: process.env.TELEGRAM_BOT_TOKEN,
  telegramChats: list(process.env.TELEGRAM_CHAT_IDS),
  smsProvider: (process.env.SMS_PROVIDER ?? "").toLowerCase(),
  alertPhones: list(process.env.ALERT_PHONES),
  resendKey: process.env.RESEND_API_KEY,
  emailFrom: process.env.ALERT_EMAIL_FROM,
  alertEmails: list(process.env.ALERT_EMAILS),
  smsCustomers: process.env.SMS_NOTIFY_CUSTOMERS === "true",
  waToken: process.env.WHATSAPP_TOKEN,
  waPhoneId: process.env.WHATSAPP_PHONE_NUMBER_ID,
  waVersion: process.env.WHATSAPP_API_VERSION || "v26.0",
  waLang: process.env.WHATSAPP_TEMPLATE_LANG || "en",
  waAlertTemplate: process.env.WHATSAPP_ALERT_TEMPLATE,
  waAlertNumbers: list(process.env.WHATSAPP_ALERT_NUMBERS),
  waCustomerTemplate: process.env.WHATSAPP_CUSTOMER_TEMPLATE,
  // Optional: language codes of Kinyarwanda / French versions of the customer template (rw_RW, fr).
  waCustomerLangRw: process.env.WHATSAPP_CUSTOMER_TEMPLATE_LANG_RW,
  waCustomerLangFr: process.env.WHATSAPP_CUSTOMER_TEMPLATE_LANG_FR,
});

const waReady = () => !!env().waToken && !!env().waPhoneId;

function smsReady() {
  const e = env();
  if (e.smsProvider === "pindo") return !!process.env.PINDO_API_TOKEN;
  if (e.smsProvider === "africastalking") return !!(process.env.AT_USERNAME && process.env.AT_API_KEY);
  return false;
}

/** Which channels are set up, for the admin dashboard. */
export function alertChannels() {
  const e = env();
  return {
    telegram: !!e.telegramToken && e.telegramChats.length > 0,
    sms: smsReady() && e.alertPhones.length > 0,
    smsProvider: e.smsProvider || null,
    smsCustomers: smsReady() && e.smsCustomers,
    email: !!e.resendKey && !!e.emailFrom && e.alertEmails.length > 0,
    whatsapp: waReady() && !!e.waAlertTemplate && e.waAlertNumbers.length > 0,
    whatsappCustomers: waReady() && !!e.waCustomerTemplate,
  };
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

const TIMEOUT_MS = 10_000;

async function post(url: string, init: RequestInit) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
  const body = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
  return body;
}

// ---------- Channels ----------

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function sendTelegram(html: string): Promise<ChannelResult> {
  const { telegramToken, telegramChats } = env();
  try {
    for (const chat_id of telegramChats) {
      await post(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id, text: html, parse_mode: "HTML", disable_web_page_preview: true }),
      });
    }
    return { channel: "telegram", ok: true, detail: `sent to ${telegramChats.length} chat(s)` };
  } catch (e) {
    return { channel: "telegram", ok: false, detail: (e as Error).message };
  }
}

async function sendSms(to: string[], text: string): Promise<ChannelResult> {
  const { smsProvider } = env();
  try {
    if (smsProvider === "pindo") {
      for (const phone of to) {
        await post("https://api.pindo.io/v1/sms/", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.PINDO_API_TOKEN}`, "Content-Type": "application/json" },
          body: JSON.stringify({ to: phone, text, sender: process.env.PINDO_SENDER || "PindoTest" }),
        });
      }
    } else if (smsProvider === "africastalking") {
      const form = new URLSearchParams({ username: process.env.AT_USERNAME!, to: to.join(","), message: text });
      if (process.env.AT_SENDER) form.set("from", process.env.AT_SENDER);
      const host = process.env.AT_USERNAME === "sandbox" ? "api.sandbox.africastalking.com" : "api.africastalking.com";
      await post(`https://${host}/version1/messaging`, {
        method: "POST",
        headers: { apiKey: process.env.AT_API_KEY!, Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString(),
      });
    } else {
      throw new Error("SMS_PROVIDER is not set");
    }
    return { channel: "sms", ok: true, detail: `sent to ${to.length} number(s)` };
  } catch (e) {
    return { channel: "sms", ok: false, detail: (e as Error).message };
  }
}

async function sendEmail(subject: string, html: string): Promise<ChannelResult> {
  const { resendKey, emailFrom, alertEmails } = env();
  try {
    await post("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: emailFrom, to: alertEmails, subject, html }),
    });
    return { channel: "email", ok: true, detail: `sent to ${alertEmails.length} address(es)` };
  } catch (e) {
    return { channel: "email", ok: false, detail: (e as Error).message };
  }
}

/** WhatsApp template parameters can't contain new lines, tabs or long runs of spaces. */
const waParam = (text: string) =>
  text.replace(/[\r\n\t]+/g, " · ").replace(/ {2,}/g, " ").trim().slice(0, 900) || "-";

/**
 * Sends an approved WhatsApp template (business-started chats must use one).
 * `params` fill the template body's {{1}}, {{2}}, … in order.
 */
async function sendWhatsApp(to: string[], template: string, params: string[], lang = env().waLang): Promise<ChannelResult> {
  const { waToken, waPhoneId, waVersion } = env();
  try {
    for (const number of to) {
      await post(`https://graph.facebook.com/${waVersion}/${waPhoneId}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${waToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: number.replace(/\D/g, ""), // international format, digits only: 250788123456
          type: "template",
          template: {
            name: template,
            language: { code: lang },
            components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text: waParam(text) })) }],
          },
        }),
      });
    }
    return { channel: "whatsapp", ok: true, detail: `sent to ${to.length} number(s)` };
  } catch (e) {
    return { channel: "whatsapp", ok: false, detail: (e as Error).message };
  }
}

// ---------- Messages ----------

type LowStock = { name: string; stock: number }[];

function payLabel(order: Order) {
  const name = paymentMethods.find((m) => m.id === order.paymentMethod)?.name ?? order.paymentMethod;
  return `${name} · ${order.paymentStatus === "paid" ? "PAID" : "not paid yet"}`;
}

function ownerMessages(kind: "new" | "paid", order: Order, lowStock: LowStock = []) {
  const adminLink = `${siteUrl()}/admin/orders`;
  const title = kind === "new" ? `🛒 New order #${order.number}` : `✅ Payment received #${order.number}`;
  const items = order.items.map((i) => `${i.quantity} × ${i.name}`);

  const sms =
    kind === "new"
      ? `${store.name}: new order #${order.number}, ${formatPrice(order.total)} from ${order.customerName} ${order.phone}. ${payLabel(order)}.`
      : `${store.name}: order #${order.number} paid, ${formatPrice(order.total)} (${order.customerName}).`;

  const telegram = [
    `<b>${escapeHtml(title)}</b>`,
    `<b>${escapeHtml(formatPrice(order.total))}</b> · ${escapeHtml(payLabel(order))}`,
    "",
    `👤 ${escapeHtml(order.customerName)} · ${escapeHtml(order.phone)}`,
    `📍 ${escapeHtml(order.zone)}: ${escapeHtml(order.address)}`,
    order.notes ? `📝 ${escapeHtml(order.notes)}` : "",
    "",
    ...items.map((i) => `• ${escapeHtml(i)}`),
    lowStock.length ? `\n⚠️ Low stock: ${lowStock.map((p) => `${escapeHtml(p.name)} (${p.stock} left)`).join(", ")}` : "",
    "",
    `<a href="${adminLink}">Open orders</a>`,
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");

  const email = `
    <div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#111">
      <h2 style="margin:0 0 8px">${escapeHtml(title)}</h2>
      <p style="margin:0 0 12px"><b>${escapeHtml(formatPrice(order.total))}</b> · ${escapeHtml(payLabel(order))}</p>
      <p style="margin:0">${escapeHtml(order.customerName)} · ${escapeHtml(order.phone)}${order.email ? ` · ${escapeHtml(order.email)}` : ""}</p>
      <p style="margin:0 0 12px">${escapeHtml(order.zone)}: ${escapeHtml(order.address)}</p>
      ${order.notes ? `<p style="margin:0 0 12px">Notes: ${escapeHtml(order.notes)}</p>` : ""}
      <ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
      ${lowStock.length ? `<p style="color:#b86e00">Low stock: ${lowStock.map((p) => `${escapeHtml(p.name)} (${p.stock} left)`).join(", ")}</p>` : ""}
      <p><a href="${adminLink}">Open orders in the admin portal</a></p>
    </div>`;

  // Fills the order alert template: {{1}} headline, {{2}} total and payment,
  // {{3}} customer, {{4}} delivery address, {{5}} items (and low-stock warning).
  const whatsapp = [
    title.replace(/^\S+ /, ""), // drop the emoji
    `${formatPrice(order.total)} (${payLabel(order)})`,
    `${order.customerName}, ${order.phone}`,
    `${order.zone}: ${order.address}${order.notes ? ` (note: ${order.notes})` : ""}`,
    items.join(", ") + (lowStock.length ? `. Low stock: ${lowStock.map((p) => `${p.name} (${p.stock} left)`).join(", ")}` : ""),
  ];

  return { subject: title, sms, telegram, email, whatsapp };
}

type OwnerMessages = ReturnType<typeof ownerMessages>;

async function sendToOwner(msg: OwnerMessages) {
  const ch = alertChannels();
  const jobs: Promise<ChannelResult>[] = [];
  if (ch.telegram) jobs.push(sendTelegram(msg.telegram));
  if (ch.sms) jobs.push(sendSms(env().alertPhones, msg.sms));
  if (ch.email) jobs.push(sendEmail(msg.subject, msg.email));
  if (ch.whatsapp) jobs.push(sendWhatsApp(env().waAlertNumbers, env().waAlertTemplate!, msg.whatsapp));
  const results = await Promise.all(jobs);
  for (const r of results) if (!r.ok) console.error(`[order alert] ${r.channel} failed: ${r.detail}`);
  return results;
}

// ---------- Public API ----------

/** Tells the owner about a new order, and texts the customer a receipt if enabled. */
export async function notifyNewOrder(order: Order, lowStock: LowStock = []) {
  const results = await sendToOwner(ownerMessages("new", order, lowStock));
  if (alertChannels().smsCustomers) {
    // Kept under 160 characters so it bills as a single SMS, in the language the customer shopped in.
    const track = `${siteUrl()}${localePath(order.locale, `/order/${order.id}`)}`;
    const total = formatPrice(order.total);
    const text = {
      en: `${store.name}: order #${order.number} received (${total}). We'll call to confirm delivery. Track: ${track}`,
      rw: `${store.name}: komande #${order.number} yakiriwe (${total}). Turaguhamagara tuyemeze. Yikurikirane: ${track}`,
      // No "ç" or other accents outside the basic SMS alphabet, which would cut the limit to 70 characters.
      fr: `${store.name}: commande #${order.number} recue (${total}). Nous vous appelons pour la livraison. Suivi: ${track}`,
    }[order.locale];
    const r = await sendSms([order.phone], text);
    if (!r.ok) console.error(`[order alert] customer sms failed: ${r.detail}`);
    results.push(r);
  }
  if (alertChannels().whatsappCustomers) {
    // Customer receipt template: {{1}} first name, {{2}} order number, {{3}} total, {{4}} tracking link.
    const { waCustomerTemplate, waCustomerLangRw, waCustomerLangFr, waLang } = env();
    const lang = (order.locale === "rw" && waCustomerLangRw) || (order.locale === "fr" && waCustomerLangFr) || waLang;
    const r = await sendWhatsApp(
      [order.phone],
      waCustomerTemplate!,
      [order.customerName.split(" ")[0], `#${order.number}`, formatPrice(order.total), `${siteUrl()}${localePath(order.locale, `/order/${order.id}`)}`],
      lang,
    );
    if (!r.ok) console.error(`[order alert] customer whatsapp failed: ${r.detail}`);
    results.push(r);
  }
  return results;
}

/** Tells the owner that an online mobile money payment was verified. */
export async function notifyPaymentReceived(order: Order) {
  return sendToOwner(ownerMessages("paid", order));
}

/** Sends a sample alert on every configured channel (used by the admin "Send test alert" button). */
export async function sendTestAlert(): Promise<ChannelResult[]> {
  const sample: Order = {
    id: "test",
    number: 10000,
    customerName: "Test Customer",
    phone: "+250788000000",
    email: null,
    zone: "Kigali (same/next day)",
    address: "Test address, Kigali",
    notes: "This is a test alert from your admin portal",
    locale: "en",
    paymentMethod: "mtn_momo",
    paymentStatus: "unpaid",
    paymentRef: null,
    status: "pending",
    subtotal: 520000,
    deliveryFee: 2000,
    total: 522000,
    createdAt: "",
    items: [{ productId: null, name: "Sample product", image: null, price: 520000, quantity: 1 }],
  };
  const msg = ownerMessages("new", sample);
  return sendToOwner({
    ...msg,
    subject: `[Test] ${msg.subject}`,
    sms: `[Test] ${msg.sms}`,
    telegram: `🧪 <b>Test alert</b>\n\n${msg.telegram}`,
    whatsapp: [`[Test] ${msg.whatsapp[0]}`, ...msg.whatsapp.slice(1)],
  });
}
