import type { Metadata } from "next";
import { store } from "@/lib/config";
import { HtmlShell, baseMetadata, baseViewport } from "@/components/html-shell";
import "../globals.css";

// The admin portal has its own root layout (it isn't translated).
export const metadata: Metadata = {
  ...baseMetadata,
  title: { default: `${store.name} admin`, template: `%s · ${store.name} admin` },
  robots: { index: false },
  // The admin installs as its own app, with its own icon (see app/admin.webmanifest).
  manifest: "/admin.webmanifest",
  applicationName: `${store.name} Admin`,
  appleWebApp: { capable: true, title: `${store.name} Admin`, statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/admin-apple-touch-icon.png" },
};

export const viewport = baseViewport;

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <HtmlShell lang="en">{children}</HtmlShell>;
}
