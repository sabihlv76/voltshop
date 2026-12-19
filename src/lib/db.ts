import "server-only";
import path from "node:path";
import type { TransactionSql } from "postgres";
import { backfillSampleTranslations, seedProducts } from "./seed";

/**
 * PostgreSQL database.
 *
 * - With DATABASE_URL (or POSTGRES_URL) set, e.g. a Neon database added from Vercel's Storage tab,
 *   the store connects to that server. Use this in production.
 * - Without it, the store runs PGlite: a full PostgreSQL that lives in ./data/pglite, so
 *   `npm run dev` works with nothing to install. Not for serverless hosts, which have no disk.
 *
 * Every query in products.ts and orders.ts goes through `query`, `run` and `transaction` below.
 */

export type Params = (string | number | boolean | null)[];

export interface Db {
  /** Rows of a query. Placeholders are $1, $2… */
  query<T>(sql: string, params?: Params): Promise<T[]>;
  /** Runs a statement and returns how many rows it changed. */
  run(sql: string, params?: Params): Promise<number>;
}

interface Driver extends Db {
  transaction<T>(fn: (tx: Db) => Promise<T>): Promise<T>;
}

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;

async function postgresDriver(url: string): Promise<Driver> {
  const { default: postgres } = await import("postgres");
  const sql = postgres(url, {
    // Serverless functions are short-lived: keep few connections and drop idle ones quickly.
    max: 3,
    idle_timeout: 20,
    // Neon's pooled URL (and PgBouncer) can't keep prepared statements between requests.
    prepare: false,
    onnotice: () => {},
  });
  const wrap = (s: Pick<TransactionSql, "unsafe">): Db => ({
    async query<T>(text: string, params: Params = []) {
      return (await s.unsafe(text, params)) as unknown as T[];
    },
    async run(text: string, params: Params = []) {
      return (await s.unsafe(text, params)).count;
    },
  });
  return {
    ...wrap(sql),
    transaction: (fn) => sql.begin((tx) => fn(wrap(tx))) as never,
  };
}

async function pgliteDriver(): Promise<Driver> {
  if (process.env.VERCEL) {
    throw new Error(
      "No database configured. On Vercel, add a Postgres database (Storage tab → Neon) so DATABASE_URL is set, then redeploy.",
    );
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR || path.join(process.cwd(), "data", "pglite");
  const pg = await PGlite.create(dir);
  const wrap = (s: Pick<typeof pg, "query">): Db => ({
    async query<T>(text: string, params: Params = []) {
      return (await s.query<T>(text, params)).rows;
    },
    async run(text: string, params: Params = []) {
      return (await s.query(text, params)).affectedRows ?? 0;
    },
  });
  return {
    ...wrap(pg),
    transaction: (fn) => pg.transaction((tx) => fn(wrap(tx))),
  };
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    compare_at_price INTEGER,
    stock INTEGER NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    translations TEXT NOT NULL DEFAULT '{}',
    specs TEXT NOT NULL DEFAULT '[]',
    images TEXT NOT NULL DEFAULT '[]',
    video_url TEXT,
    condition TEXT NOT NULL DEFAULT 'new',
    warranty TEXT NOT NULL DEFAULT '',
    featured INTEGER NOT NULL DEFAULT 0,
    deal_ends_at TIMESTAMPTZ,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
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
    locale TEXT NOT NULL DEFAULT 'en',
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    payment_ref TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    subtotal INTEGER NOT NULL,
    delivery_fee INTEGER NOT NULL,
    total INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER,
    name TEXT NOT NULL,
    image TEXT,
    price INTEGER NOT NULL,
    quantity INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
`;

async function open(): Promise<Driver> {
  const driver = DATABASE_URL ? await postgresDriver(DATABASE_URL) : await pgliteDriver();
  // Several servers (or build workers) may start at once: the lock lets one at a time
  // create the tables and add the sample products.
  await driver.transaction(async (tx) => {
    await tx.query("SELECT pg_advisory_xact_lock(734001)");
    for (const statement of SCHEMA.split(";").map((x) => x.trim()).filter(Boolean)) await tx.run(statement);
    const [{ n }] = await tx.query<{ n: number }>("SELECT COUNT(*)::int AS n FROM products");
    if (n === 0 && process.env.SEED_SAMPLE_PRODUCTS !== "false") await seedProducts(tx);
    else await backfillSampleTranslations(tx);
  });
  return driver;
}

declare global {
  var __voltDb: Promise<Driver> | undefined;
}

function driver() {
  if (!globalThis.__voltDb) {
    globalThis.__voltDb = open().catch((err) => {
      globalThis.__voltDb = undefined; // try again on the next request
      throw err;
    });
  }
  return globalThis.__voltDb;
}

export async function query<T>(sql: string, params?: Params) {
  return (await driver()).query<T>(sql, params);
}

export async function run(sql: string, params?: Params) {
  return (await driver()).run(sql, params);
}

/** Runs `fn` in one transaction: if it throws, nothing it did is kept. */
export async function transaction<T>(fn: (tx: Db) => Promise<T>) {
  return (await driver()).transaction(fn);
}

/** ISO string for a timestamp column (both drivers return Date objects). */
export function iso(value: Date | string | null): string | null {
  return value == null ? null : new Date(value).toISOString();
}
