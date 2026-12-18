import Link from "next/link";
import { Suspense } from "react";
import { store, categories } from "@/lib/config";
import { Header, Logo } from "@/components/header";
import { BottomNav } from "@/components/bottom-nav";
import { CompareBar } from "@/components/compare-bar";
import { InstallPrompt } from "@/components/pwa";

export default function StoreLayout({ children }: LayoutProps<"/">) {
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

function Footer() {
  return (
    <footer className="mb-16 border-t border-border bg-surface md:mb-0">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo name={store.name} />
          <p className="text-sm text-muted">{store.tagline}.</p>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm font-semibold">Shop</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm text-muted">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop?category=${c.slug}`} className="hover:text-text">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm font-semibold">Why buy from us</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li>100% original products</li>
            <li>Warranty on every device</li>
            <li>Same/next-day delivery in Kigali</li>
            <li>7-day returns on faulty items</li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm font-semibold">Contact</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li>{store.phone}</li>
            <li>
              <a href={`https://wa.me/${store.whatsapp}`} className="hover:text-text">
                WhatsApp us
              </a>
            </li>
            <li>{store.address}</li>
            <li className="pt-2 text-xs">We accept MTN MoMo · Airtel Money · Cash on delivery</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
