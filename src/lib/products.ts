import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

export type Spec = { label: string; value: string };

/** Optional Kinyarwanda / French versions of a product's text, entered in the admin portal. */
export type ProductTranslation = { name?: string; description?: string };
export type ProductTranslations = Partial<Record<"rw" | "fr", ProductTranslation>>;

export type Product = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  description: string;
  translations: ProductTranslations;
  specs: Spec[];
  images: string[];
  videoUrl: string | null;
  condition: "new" | "refurbished" | "used";
  warranty: string;
  featured: boolean;
  dealEndsAt: string | null;
  active: boolean;
  createdAt: string;
};

type Row = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  compare_at_price: number | null;
  stock: number;
  description: string;
  translations: string | null;
  specs: string;
  images: string;
  video_url: string | null;
  condition: Product["condition"];
  warranty: string;
  featured: number;
  deal_ends_at: string | null;
  active: number;
  created_at: string;
};

export function toProduct(r: Row): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    brand: r.brand,
    category: r.category,
    price: r.price,
    compareAtPrice: r.compare_at_price,
    stock: r.stock,
    description: r.description,
    translations: JSON.parse(r.translations || "{}"),
    specs: JSON.parse(r.specs || "[]"),
    images: JSON.parse(r.images || "[]"),
    videoUrl: r.video_url,
    condition: r.condition,
    warranty: r.warranty,
    featured: !!r.featured,
    dealEndsAt: r.deal_ends_at,
    active: !!r.active,
    createdAt: r.created_at,
  };
}

/** Cache tag shared by every storefront product query. Admin changes call updateTag(PRODUCTS_TAG). */
export const PRODUCTS_TAG = "products";

export type ProductQuery = {
  category?: string;
  q?: string;
  sort?: "new" | "price-asc" | "price-desc" | "popular";
  limit?: number;
};

// ---------- Storefront (cached) ----------

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  const where = ["active = 1"];
  const params: Record<string, unknown> = {};
  if (query.category) {
    where.push("category = @category");
    params.category = query.category;
  }
  if (query.q) {
    where.push("(name LIKE @q OR brand LIKE @q OR category LIKE @q OR description LIKE @q OR translations LIKE @q)");
    params.q = `%${query.q.trim()}%`;
  }
  const order =
    query.sort === "price-asc"
      ? "price ASC"
      : query.sort === "price-desc"
        ? "price DESC"
        : query.sort === "popular"
          ? "featured DESC, (compare_at_price - price) DESC"
          : "created_at DESC, id DESC";
  const limit = query.limit ? `LIMIT ${Math.min(Math.max(1, query.limit), 500)}` : "";
  const rows = db()
    .prepare(`SELECT * FROM products WHERE ${where.join(" AND ")} ORDER BY stock = 0, ${order} ${limit}`)
    .all(params) as Row[];
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  const row = db().prepare("SELECT * FROM products WHERE slug = ? AND active = 1").get(slug) as Row | undefined;
  return row ? toProduct(row) : null;
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  const rows = db()
    .prepare("SELECT * FROM products WHERE active = 1 AND featured = 1 ORDER BY stock = 0, updated_at DESC LIMIT ?")
    .all(limit) as Row[];
  return rows.map(toProduct);
}

/** Products with a running flash deal. The countdown itself runs in the browser. */
export async function getDeals(limit = 12): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_TAG);
  const rows = db()
    .prepare(
      `SELECT * FROM products
       WHERE active = 1 AND deal_ends_at IS NOT NULL AND deal_ends_at > strftime('%Y-%m-%dT%H:%M:%fZ','now')
       ORDER BY deal_ends_at ASC LIMIT ?`,
    )
    .all(limit) as Row[];
  return rows.map(toProduct);
}

export async function getRelatedProducts(product: Pick<Product, "id" | "category">, limit = 8) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  const rows = db()
    .prepare("SELECT * FROM products WHERE active = 1 AND category = ? AND id != ? ORDER BY stock = 0, featured DESC LIMIT ?")
    .all(product.category, product.id, limit) as Row[];
  return rows.map(toProduct);
}

export async function getAllProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  const rows = db().prepare("SELECT slug FROM products WHERE active = 1").all() as { slug: string }[];
  return rows.map((r) => r.slug);
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  const rows = db()
    .prepare("SELECT category, COUNT(*) AS n FROM products WHERE active = 1 GROUP BY category")
    .all() as { category: string; n: number }[];
  return Object.fromEntries(rows.map((r) => [r.category, r.n]));
}

/** Brands in the catalogue, most products first (for "Shop by brand"). */
export async function getBrands(limit = 12): Promise<{ brand: string; count: number }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return db()
    .prepare("SELECT brand, COUNT(*) AS count FROM products WHERE active = 1 AND brand != '' GROUP BY brand ORDER BY count DESC, brand LIMIT ?")
    .all(limit) as { brand: string; count: number }[];
}

/** Fresh (uncached) prices and stock, used at checkout so totals can't be tampered with. */
export function getProductsByIdsFresh(ids: number[]): Product[] {
  if (ids.length === 0) return [];
  const rows = db()
    .prepare(`SELECT * FROM products WHERE active = 1 AND id IN (${ids.map(() => "?").join(",")})`)
    .all(...ids) as Row[];
  return rows.map(toProduct);
}

// ---------- Admin (uncached) ----------

export function adminListProducts(q?: string): Product[] {
  const rows = q
    ? (db()
        .prepare("SELECT * FROM products WHERE name LIKE @q OR brand LIKE @q OR category LIKE @q ORDER BY id DESC")
        .all({ q: `%${q}%` }) as Row[])
    : (db().prepare("SELECT * FROM products ORDER BY id DESC").all() as Row[]);
  return rows.map(toProduct);
}

export function adminGetProduct(id: number): Product | null {
  const row = db().prepare("SELECT * FROM products WHERE id = ?").get(id) as Row | undefined;
  return row ? toProduct(row) : null;
}

export type ProductInput = Omit<Product, "id" | "createdAt" | "slug"> & { slug?: string };

function uniqueSlug(base: string, excludeId?: number) {
  let slug = base || "product";
  let i = 2;
  const exists = db().prepare("SELECT id FROM products WHERE slug = ? AND id != ?");
  while (exists.get(slug, excludeId ?? -1)) slug = `${base}-${i++}`;
  return slug;
}

function toParams(input: ProductInput) {
  return {
    name: input.name,
    brand: input.brand,
    category: input.category,
    price: input.price,
    compareAt: input.compareAtPrice,
    stock: input.stock,
    description: input.description,
    translations: JSON.stringify(input.translations ?? {}),
    specs: JSON.stringify(input.specs),
    images: JSON.stringify(input.images),
    videoUrl: input.videoUrl,
    condition: input.condition,
    warranty: input.warranty,
    featured: input.featured ? 1 : 0,
    dealEndsAt: input.dealEndsAt,
    active: input.active ? 1 : 0,
  };
}

export function adminCreateProduct(input: ProductInput, baseSlug: string): number {
  const result = db()
    .prepare(
      `INSERT INTO products (slug, name, brand, category, price, compare_at_price, stock, description, translations, specs, images,
        video_url, condition, warranty, featured, deal_ends_at, active)
       VALUES (@slug, @name, @brand, @category, @price, @compareAt, @stock, @description, @translations, @specs, @images,
        @videoUrl, @condition, @warranty, @featured, @dealEndsAt, @active)`,
    )
    .run({ ...toParams(input), slug: uniqueSlug(baseSlug) });
  return Number(result.lastInsertRowid);
}

export function adminUpdateProduct(id: number, input: ProductInput, baseSlug: string) {
  db()
    .prepare(
      `UPDATE products SET slug=@slug, name=@name, brand=@brand, category=@category, price=@price,
        compare_at_price=@compareAt, stock=@stock, description=@description, translations=@translations, specs=@specs, images=@images,
        video_url=@videoUrl, condition=@condition, warranty=@warranty, featured=@featured,
        deal_ends_at=@dealEndsAt, active=@active, updated_at=datetime('now')
       WHERE id=@id`,
    )
    .run({ ...toParams(input), slug: uniqueSlug(baseSlug, id), id });
}

export function adminDeleteProduct(id: number) {
  db().prepare("DELETE FROM products WHERE id = ?").run(id);
}

export function adminSetStock(id: number, stock: number) {
  db().prepare("UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ?").run(stock, id);
}
