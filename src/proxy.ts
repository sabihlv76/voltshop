import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyToken } from "./lib/session-token";
import { LOCALE_COOKIE, defaultLocale, isLocale, type Locale } from "./i18n/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardAdmin(request);
  return routeLocale(request);
}

// Keeps everyone except a signed-in admin out of /admin.
// Pages and server actions also check the session themselves (requireAdmin).
async function guardAdmin(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return NextResponse.next();
  const ok = await verifyToken(request.cookies.get(ADMIN_COOKIE)?.value, Date.now());
  if (!ok) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

/**
 * Store pages live under their language: /en/shop, /rw/shop.
 * An address without one (/, /shop, an old /order/… link) redirects to the
 * language the shopper picked before, or the one their browser asks for.
 */
function routeLocale(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split("/")[1])) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  // e.g. "rw-RW,rw;q=0.9,en;q=0.8": use Kinyarwanda only if it ranks above English.
  const ranked = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = Number(params.find((p) => p.trim().startsWith("q="))?.split("=")[1] ?? 1);
      return { lang: tag.split("-")[0], q: Number.isFinite(q) ? q : 0 };
    })
    .filter((x) => x.lang === "rw" || x.lang === "en")
    .sort((a, b) => b.q - a.q);
  return ranked[0]?.lang === "rw" ? "rw" : defaultLocale;
}

export const config = {
  // Everything except API routes, Next.js internals and files with an extension (sw.js, icons, images…).
  matcher: ["/((?!api/|_next/|.*\\.[\\w]+$).*)"],
};
