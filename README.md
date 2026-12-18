# VoltShop: electronics store starter (Rwanda)

A mobile-first, installable (PWA) electronics store with an admin portal for uploading products and managing orders.

- **Storefront:** home page with flash deals, a full-screen **Discover** feed (swipe through one product per screen, double-tap to save), shop with search, filters and infinite scroll, product pages, compare up to 3 devices, wishlist, cart and checkout.
- **Payments:** MTN MoMo, Airtel Money, cash on delivery. Prices are in RWF.
- **PWA:** installable on Android and iPhone, works offline for pages already visited, saves cart and wishlist on the phone, and has the push notification groundwork in place.
- **Admin portal (`/admin`):** add, edit and delete products with photos (resized automatically), specs, old price, stock, flash-deal timer, and featured/hidden toggles. Manage orders: update status, mark as paid, call or WhatsApp the customer.

## Stack

| Part | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components) + React 19 + TypeScript |
| Styling | Tailwind CSS 4, dark theme by default with a light-mode toggle |
| Fonts | Space Grotesk (headings), Inter (body and prices), JetBrains Mono (specs) |
| Database | SQLite (`better-sqlite3`), a single file in `data/store.db` |
| Images | Uploaded to `data/uploads`, converted to WebP with `sharp` |
| Payments | Flutterwave (MTN MoMo and Airtel Money Rwanda), optional |

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

- Store: http://localhost:3000
- Admin: http://localhost:3000/admin (in development the password is `admin123` until you set `ADMIN_PASSWORD`)

On first start the store fills itself with 16 **sample products** that use placeholder images. Delete them in the admin portal once you've added your own, or set `SEED_SAMPLE_PRODUCTS=false` before the first start.

> The service worker (offline mode, install prompt) only runs in a production build. To test the PWA, run `npm run build && npm start`.

## Make it yours

- **Store name, phone, WhatsApp, delivery fees, free-delivery threshold, categories:** `src/lib/config.ts`
- **Colours:** the CSS variables at the top of `src/app/globals.css` (`--accent` is the button colour)
- **Logo and app icons:** edit `scripts/generate-assets.mjs`, then run `npm run assets`, or replace the files in `public/icons/` and `src/app/icon.svg`
- **Mobile money details shown to customers:** `MOMO_PAY_CODE`, `MOMO_ACCOUNT_NAME` and `AIRTEL_MONEY_NUMBER` in `.env.local`

## Payments

- **Without Flutterwave (default):** after ordering, customers see your MoMo Pay code (`*182*8*1*CODE#`) or Airtel number. When the money arrives, open the order in **Admin → Orders** and click **Mark paid**.
- **With Flutterwave:** set `FLUTTERWAVE_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL`. MTN and Airtel orders are then sent to Flutterwave's mobile money page. Each payment is verified with Flutterwave's API before the order is marked paid (`src/app/api/payments/flutterwave/callback/route.ts`). Test this with your Flutterwave test keys before going live; it hasn't been run against the real API yet.
- **Totals are checked on the server:** prices and stock come from the database at checkout, never from the browser.

## Order alerts

Get a message the moment someone orders, and again when an online MoMo payment is confirmed. Each alert shows the customer's name, phone, address, items, total, payment status, and a warning when a product is down to 3 or fewer.

| Channel | Cost | Settings in `.env.local` |
|---|---|---|
| Telegram | Free | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_IDS` |
| SMS (Pindo or Africa's Talking) | Paid per SMS | `SMS_PROVIDER`, the provider's keys, `ALERT_PHONES` |
| Email (Resend) | Free tier | `RESEND_API_KEY`, `ALERT_EMAIL_FROM`, `ALERT_EMAILS` |

Turn on as many as you like; `.env.example` explains each setting. Set `SMS_NOTIFY_CUSTOMERS=true` to also text customers a receipt with a link to track their order (kept under 160 characters, so it bills as one SMS).

After changing the settings, restart the store, open the admin dashboard and click **Send test alert**. It shows which channels worked and the error for any that didn't.

Alerts are sent in the background, so a slow or failing provider never blocks or breaks an order. Failures are written to the server log as `[order alert] … failed`. New orders also always appear in **Admin → Orders**, alert or not.

**Telegram setup (about 2 minutes):** in Telegram, message **@BotFather**, send `/newbot` and copy the token. Send any message to your new bot, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser and copy the number after `"chat":{"id":`. To alert a group (e.g. you and your staff), add the bot to the group and use the group's id (it starts with `-`).

## Deploying

The app keeps its database and photos on disk, so host it somewhere with a **persistent disk**:

- **A VPS** (e.g. a small Ubuntu server): `npm ci && npm run build && npm start` behind Nginx, with PM2 or systemd keeping it running. Back up the `data/` folder.
- **Railway / Render / Fly.io:** attach a volume and point `DATABASE_PATH` and `UPLOAD_DIR` at it.

In production you **must** set `ADMIN_PASSWORD`, `SESSION_SECRET` (32+ random characters) and `NEXT_PUBLIC_SITE_URL`.

Serverless hosts like Vercel have no persistent disk. To use one, replace `src/lib/db.ts` with PostgreSQL (e.g. Neon or Supabase) and `src/lib/storage.ts` with Cloudinary or S3/R2 storage. Every database query lives in `src/lib/products.ts` and `src/lib/orders.ts`, so those are the only other files that change.

## Project map

```
src/app/(store)/        storefront pages (home, shop, product, cart, checkout, order, compare, wishlist)
src/app/(feed)/discover the full-screen swipe feed
src/app/admin/          admin login, dashboard, products, orders, and their server actions
src/app/api/            image serving and the payment callback
src/lib/                config, database, products, orders, auth, payments, storage, browser cart store
src/components/         UI pieces (product card, header, bottom nav, PWA install prompt…)
public/sw.js            service worker (offline caching and push notifications)
```

## Next steps worth adding

- WhatsApp alerts (needs a Meta WhatsApp Business account and approved message templates)
- Push notifications for deals and order updates (`web-push`; the service worker already handles them)
- Kinyarwanda and French translations
- Customer accounts and order history
- Product reviews and ratings
