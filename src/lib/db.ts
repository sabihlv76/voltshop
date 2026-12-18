import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { backfillSampleTranslations, seedProducts } from "./seed";

/**
 * SQLite database (one file, no server to run).
 * Good for a single server / VPS. To move to PostgreSQL later,
 * only this file and the queries in products.ts / orders.ts change.
 */
const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "store.db");

declare global {
  var __voltDb: Database.Database | undefined;
}

function open() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      brand TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      compare_at_price INTEGER,
      stock INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL DEFAULT '',
      specs TEXT NOT NULL DEFAULT '[]',
      images TEXT NOT NULL DEFAULT '[]',
      video_url TEXT,
      condition TEXT NOT NULL DEFAULT 'new',
      warranty TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      deal_ends_at TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      number INTEGER NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      zone TEXT NOT NULL,
      address TEXT NOT NULL,
      notes TEXT,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      payment_ref TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      subtotal INTEGER NOT NULL,
      delivery_fee INTEGER NOT NULL,
      total INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER,
      name TEXT NOT NULL,
      image TEXT,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL
    );
  `);

  // Added later: the language the customer ordered in (for receipts and links). Existing orders become "en".
  const orderColumns = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
  if (!orderColumns.some((c) => c.name === "locale")) {
    db.exec("ALTER TABLE orders ADD COLUMN locale TEXT NOT NULL DEFAULT 'en'");
  }

  // Added later: Kinyarwanda / French product names and descriptions, as JSON.
  const productColumns = db.prepare("PRAGMA table_info(products)").all() as { name: string }[];
  if (!productColumns.some((c) => c.name === "translations")) {
    db.exec("ALTER TABLE products ADD COLUMN translations TEXT NOT NULL DEFAULT '{}'");
    backfillSampleTranslations(db);
  }

  const { n } = db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number };
  if (n === 0 && process.env.SEED_SAMPLE_PRODUCTS !== "false") {
    seedProducts(db);
  }
  return db;
}

export function db() {
  if (!globalThis.__voltDb) globalThis.__voltDb = open();
  return globalThis.__voltDb;
}
