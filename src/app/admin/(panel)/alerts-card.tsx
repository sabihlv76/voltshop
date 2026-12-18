"use client";

import { useActionState } from "react";
import { Bell, CheckCircle2, CircleAlert, Loader2, Mail, MessageCircle, MessageSquare, Send } from "lucide-react";
import { testAlerts, type TestAlertState } from "../actions";

type Channels = {
  telegram: boolean;
  sms: boolean;
  smsProvider: string | null;
  smsCustomers: boolean;
  email: boolean;
  whatsapp: boolean;
  whatsappCustomers: boolean;
};

const labels = { telegram: "Telegram", whatsapp: "WhatsApp", sms: "SMS", email: "Email" } as const;

export function AlertsCard({ channels }: { channels: Channels }) {
  const [state, action, pending] = useActionState<TestAlertState>(testAlerts, {});
  const any = channels.telegram || channels.sms || channels.email || channels.whatsapp;
  const rows = [
    { key: "telegram", icon: Send, on: channels.telegram, hint: "Free, instant messages on your phone" },
    {
      key: "whatsapp",
      icon: MessageCircle,
      on: channels.whatsapp,
      hint: `Via Meta's WhatsApp Cloud API${channels.whatsappCustomers ? " · customers get a WhatsApp receipt" : ""}`,
    },
    {
      key: "sms",
      icon: MessageSquare,
      on: channels.sms,
      hint: channels.sms
        ? `Via ${channels.smsProvider === "pindo" ? "Pindo" : "Africa's Talking"}${channels.smsCustomers ? " · customers get an SMS receipt" : ""}`
        : "Via Pindo or Africa's Talking",
    },
    { key: "email", icon: Mail, on: channels.email, hint: "Via Resend" },
  ] as const;

  return (
    <section className="rounded-2xl border border-border bg-surface">
      <header className="flex items-center gap-2 border-b border-border p-4">
        <Bell className="size-4 text-accent" />
        <h2 className="font-display font-semibold">Order alerts</h2>
      </header>
      <ul className="divide-y divide-border">
        {rows.map(({ key, icon: Icon, on, hint }) => (
          <li key={key} className="flex items-center gap-3 p-4 text-sm">
            <Icon className="size-4 shrink-0 text-muted" />
            <span className="flex-1">
              <span className="block font-medium">{labels[key]}</span>
              <span className="block text-xs text-muted">{hint}</span>
            </span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${on ? "bg-success/15 text-success" : "bg-surface-2 text-muted"}`}>
              {on ? "On" : "Off"}
            </span>
          </li>
        ))}
      </ul>
      <div className="space-y-3 border-t border-border p-4">
        {!any && (
          <p className="text-xs text-muted">
            Turn a channel on by adding its settings to <code className="font-mono">.env.local</code> (see the README), then restart the store.
          </p>
        )}
        <form action={action}>
          <button
            disabled={pending || !any}
            className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-surface-2 disabled:opacity-50"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Bell className="size-4" />}
            Send test alert
          </button>
        </form>
        {state.message && <p className="text-sm text-muted">{state.message}</p>}
        {state.results && (
          <ul className="space-y-1.5 text-sm">
            {state.results.map((r) => (
              <li key={r.channel} className={`flex items-start gap-2 ${r.ok ? "text-success" : "text-deal"}`}>
                {r.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <CircleAlert className="mt-0.5 size-4 shrink-0" />}
                <span>
                  <b>{labels[r.channel]}:</b> {r.ok ? r.detail : `failed: ${r.detail}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
