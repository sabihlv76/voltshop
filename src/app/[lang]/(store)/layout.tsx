import Link from "next/link";
import { Suspense } from "react";
import { Banknote, Clock, Mail, MapPin, MessageCircle, Phone, Smartphone } from "lucide-react";
import { store, categories } from "@/lib/config";
import { Header, Logo } from "@/components/header";
import { BottomNav } from "@/components/bottom-nav";
import { CompareBar } from "@/components/compare-bar";
import { InstallPrompt } from "@/components/pwa";
import { Wordmark } from "@/components/logo";
import { getT } from "@/i18n/server";
import { localePath } from "@/i18n/config";

export default function StoreLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      {/* These read the current URL, so they stream in on dynamic pages. */}
      <Suspense fallback={<HeaderFallback />}>
        <Header storeName={store.name} />
      </Suspense>
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <Footer />
      <Suspense>
        <CompareBar />
      </Suspense>
      <InstallPrompt storeName={store.name} />
      <Suspense>
        <BottomNav />
      </Suspense>
    </>
  );
}

function HeaderFallback() {
  return (
    <div className="sticky -top-9 z-40">
      <div className="h-9 bg-ink" />
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 md:h-[72px]">
          <Logo name={store.name} />
        </div>
        <div className="hidden h-11 border-t border-border lg:block" />
      </div>
    </div>
  );
}

async function Footer() {
  const { t, locale } = await getT();
  const to = (path: string) => localePath(locale, path);
  const l = t.footer.links;
  return (
    <footer className="mb-16 bg-ink text-white/70 md:mb-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.3fr]">
        <div className="space-y-4">
          <Link href={to("/")} aria-label={store.name}>
            <Wordmark name={store.name} tone="light" />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed">{t.meta.tagline}.</p>
          <a
            href={`https://wa.me/${store.whatsapp}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white hover:border-white/40"
          >
            <MessageCircle className="size-4" /> {t.footer.whatsapp}
          </a>
        </div>
        <FooterColumn title={t.footer.shop}>
          {categories.map((c) => (
            <FooterLink key={c.slug} href={to(`/shop?category=${c.slug}`)}>
              {t.categories[c.slug]}
            </FooterLink>
          ))}
          <FooterLink href={to("/deals")}>{l.deals}</FooterLink>
        </FooterColumn>
        <FooterColumn title={t.footer.help}>
          <FooterLink href={to("/track")}>{l.track}</FooterLink>
          <FooterLink href={to("/delivery")}>{l.delivery}</FooterLink>
          <FooterLink href={to("/returns")}>{l.returns}</FooterLink>
          <FooterLink href={to("/faq")}>{l.faq}</FooterLink>
          <FooterLink href={to("/contact")}>{l.contact}</FooterLink>
        </FooterColumn>
        <FooterColumn title={t.footer.company}>
          <FooterLink href={to("/about")}>{l.about}</FooterLink>
          <FooterLink href={to("/categories")}>{l.categories}</FooterLink>
          <FooterLink href={to("/privacy")}>{l.privacy}</FooterLink>
          <FooterLink href={to("/terms")}>{l.terms}</FooterLink>
        </FooterColumn>
        <FooterColumn title={t.footer.contact}>
          <li className="flex items-start gap-2.5">
            <Phone className="mt-0.5 size-4 shrink-0 text-white/50" />
            <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="hover:text-white">{store.phone}</a>
          </li>
          <li className="flex items-start gap-2.5">
            <Mail className="mt-0.5 size-4 shrink-0 text-white/50" />
            <a href={`mailto:${store.email}`} className="hover:text-white">{store.email}</a>
          </li>
          <li className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-white/50" />
            {store.address}
          </li>
          <li className="flex items-start gap-2.5">
            <Clock className="mt-0.5 size-4 shrink-0 text-white/50" />
            {t.footer.hours}
          </li>
        </FooterColumn>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {store.name}. {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-white/50">{t.footer.payWith}</span>
            <PayBadge icon={<Smartphone className="size-3.5" />} label="MTN MoMo" className="bg-[#ffcb05] text-black" />
            <PayBadge icon={<Smartphone className="size-3.5" />} label="Airtel Money" className="bg-[#e40000] text-white" />
            <PayBadge icon={<Banknote className="size-3.5" />} label={t.footer.cash} className="bg-white/10 text-white" />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-white">{title}</h3>
      <ul className="space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="transition hover:text-white">
        {children}
      </Link>
    </li>
  );
}

function PayBadge({ icon, label, className }: { icon: React.ReactNode; label: string; className: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold ${className}`}>
      {icon}
      {label}
    </span>
  );
}
