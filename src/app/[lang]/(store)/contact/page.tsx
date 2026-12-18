import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { store } from "@/lib/config";
import { alternates, getT } from "@/i18n/server";
import { getPages } from "@/i18n/pages";
import { InfoShell, whatsappLink } from "@/components/info-page";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  const doc = getPages(locale).contact;
  return { title: doc.title, description: doc.description, alternates: alternates(locale, "/contact") };
}

export default async function ContactPage() {
  const { t, locale } = await getT();
  const doc = getPages(locale).contact;
  return (
    <InfoShell t={t} locale={locale} current="/contact" title={doc.title} lead={doc.lead}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card
          icon={<MessageCircle className="size-5" />}
          tone="bg-[#25D366]/12 text-[#128C4B]"
          title="WhatsApp"
          value={`+${store.whatsapp.replace(/^(\d{3})(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4")}`}
          href={whatsappLink(doc.whatsappText)}
          action={t.info.chat}
          external
        />
        <Card
          icon={<Phone className="size-5" />}
          tone="bg-accent/10 text-accent"
          title={t.info.call}
          value={store.phone}
          href={`tel:${store.phone.replace(/\s/g, "")}`}
          action={t.info.call}
        />
        <Card
          icon={<Mail className="size-5" />}
          tone="bg-accent/10 text-accent"
          title={t.info.email}
          value={store.email}
          href={`mailto:${store.email}`}
          action={t.info.email}
        />
        <Card
          icon={<MapPin className="size-5" />}
          tone="bg-deal/10 text-deal"
          title={t.info.visit}
          value={store.address}
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name} ${store.address}`)}`}
          action={t.info.openMap}
          external
        />
      </div>
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted">
          <Clock className="size-5" />
        </span>
        <div>
          <p className="font-semibold">{t.info.hours}</p>
          <p className="text-sm text-muted">{t.footer.hours}</p>
          <p className="mt-1 text-sm text-muted">{doc.responseTime}</p>
        </div>
      </div>
    </InfoShell>
  );
}

function Card(props: { icon: ReactNode; tone: string; title: string; value: string; href: string; action: string; external?: boolean }) {
  return (
    <a
      href={props.href}
      {...(props.external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 transition hover:border-accent/40 hover:shadow-sm"
    >
      <span className={`grid size-10 place-items-center rounded-xl ${props.tone}`}>{props.icon}</span>
      <div>
        <p className="text-sm text-muted">{props.title}</p>
        <p className="font-semibold break-words">{props.value}</p>
      </div>
      <span className="text-sm font-semibold text-accent group-hover:underline">{props.action} →</span>
    </a>
  );
}
