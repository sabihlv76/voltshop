import Link from "next/link";
import { Suspense } from "react";
import { store, categories } from "@/lib/config";
import { Header, Logo } from "@/components/header";
import { BottomNav } from "@/components/bottom-nav";
import { CompareBar } from "@/components/compare-bar";
import { InstallPrompt } from "@/components/pwa";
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
    <div className="sticky top-0 z-40 border-b border-border/70 bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center px-4">
        <Logo name={store.name} />
      </div>
    </div>
  );
}

async function Footer() {
  const { t, locale } = await getT();
  return (
    <footer className="mb-16 border-t border-border bg-surface md:mb-0">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo name={store.name} />
          <p className="text-sm text-muted">{t.meta.tagline}.</p>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm font-semibold">{t.footer.shop}</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm text-muted">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={localePath(locale, `/shop?category=${c.slug}`)} className="hover:text-text">
                  {t.categories[c.slug]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm font-semibold">{t.footer.why}</h3>
          <ul className="space-y-2 text-sm text-muted">
            {t.footer.perks.map((perk) => (
              <li key={perk}>{perk}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm font-semibold">{t.footer.contact}</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li>{store.phone}</li>
            <li>
              <a href={`https://wa.me/${store.whatsapp}`} className="hover:text-text">
                {t.footer.whatsapp}
              </a>
            </li>
            <li>{store.address}</li>
            <li className="pt-2 text-xs">{t.footer.accept}</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
