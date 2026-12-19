import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { iso, query, run, transaction, type Db, type Params } from "./db";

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
  deal_ends_at: Date | string | null;
  active: number;
  created_at: Date | string;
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
    dealEndsAt: iso(r.deal_ends_at),
    active: !!r.active,
    createdAt: iso(r.created_at)!,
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

async function products(sql: string, params?: Params) {
  return (await query<Row>(sql, params)).map(toProduct);
}

// ---------- Storefront (cached) ----------

export async function getProducts(q: ProductQuery = {}): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  const where = ["active = 1"];
  const params: Params = [];
  if (q.category) {
    params.push(q.category);
    where.push(`category = $${params.length}`);
  }
  if (q.q) {
    params.push(`%${q.q.trim()}%`);
    const n = `$${params.length}`;
    where.push(`(name ILIKE ${n} OR brand ILIKE ${n} OR category ILIKE ${n} OR description ILIKE ${n} OR translations ILIKE ${n})`);
  }
  const order =
    q.sort === "price-asc"
      ? "price ASC"
      : q.sort === "price-desc"
        ? "price DESC"
        : q.sort === "popular"
          ? "featured DESC, (compare_at_price - price) DESC NULLS LAST"
          : "created_at DESC, id DESC";
  const limit = q.limit ? `LIMIT ${Math.min(Math.max(1, Math.floor(q.limit)), 500)}` : "";
  return products(`SELECT * FROM products WHERE ${where.join(" AND ")} ORDER BY stock = 0, ${order} ${limit}`, params);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  const [p] = await products("SELECT * FROM products WHERE slug = $1 AND active = 1", [slug]);
  return p ?? null;
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return products("SELECT * FROM products WHERE active = 1 AND featured = 1 ORDER BY stock = 0, updated_at DESC LIMIT $1", [limit]);
}

/** Products with a running flash deal. The countdown itself runs in the browser. */
export async function getDeals(limit = 12): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_TAG);
  return products(
    "SELECT * FROM products WHERE active = 1 AND deal_ends_at > now() ORDER BY deal_ends_at ASC LIMIT $1",
    [limit],
  );
}

export async function getRelatedProducts(product: Pick<Product, "id" | "category">, limit = 8) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return products(
    "SELECT * FROM products WHERE active = 1 AND category = $1 AND id != $2 ORDER BY stock = 0, featured DESC LIMIT $3",
    [product.category, product.id, limit],
  );
}

export async function getAllProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  const rows = await query<{ slug: string }>("SELECT slug FROM products WHERE active = 1");
  return rows.map((r) => r.slug);
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  const rows = await query<{ category: string; n: number }>(
    "SELECT category, COUNT(*)::int AS n FROM products WHERE active = 1 GROUP BY category",
  );
  return Object.fromEntries(rows.map((r) => [r.category, r.n]));
}

/** Brands in the catalogue, most products first (for "Shop by brand"). */
export async function getBrands(limit = 12): Promise<{ brand: string; count: number }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return query<{ brand: string; count: number }>(
    "SELECT brand, COUNT(*)::int AS count FROM products WHERE active = 1 AND brand != '' GROUP BY brand ORDER BY count DESC, brand LIMIT $1",
    [limit],
  );
}

/** Fresh (uncached) prices and stock, used at checkout so totals can't be tampered with. */
export async function getProductsByIdsFresh(ids: number[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  return products(`SELECT * FROM products WHERE active = 1 AND id IN (${ids.map((_, i) => `$${i + 1}`).join(",")})`, ids);
}

// ---------- Admin (uncached) ----------

export async function adminListProducts(q?: string): Promise<Product[]> {
  return q
    ? products("SELECT * FROM products WHERE name ILIKE $1 OR brand ILIKE $1 OR category ILIKE $1 ORDER BY id DESC", [`%${q}%`])
    : products("SELECT * FROM products ORDER BY id DESC");
}

export async function adminGetProduct(id: number): Promise<Product | null> {
  if (!Number.isSafeInteger(id)) return null;
  const [p] = await products("SELECT * FROM products WHERE id = $1", [id]);
  return p ?? null;
}

export type ProductInput = Omit<Product, "id" | "createdAt" | "slug"> & { slug?: string };

async function uniqueSlug(db: Db, base: string, excludeId?: number) {
  let slug = base || "product";
  let i = 2;
  while ((await db.query("SELECT id FROM products WHERE slug = $1 AND id != $2", [slug, excludeId ?? -1])).length > 0) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

/** The columns written by create and update, in the order of the $ placeholders. */
function toParams(input: ProductInput): Params {
  return [
    input.name,
    input.brand,
    input.category,
    input.price,
    input.compareAtPrice,
    input.stock,
    input.description,
    JSON.stringify(input.translations ?? {}),
    JSON.stringify(input.specs),
    JSON.stringify(input.images),
    input.videoUrl,
    input.condition,
    input.warranty,
    input.featured ? 1 : 0,
    input.dealEndsAt,
    input.active ? 1 : 0,
  ];
}

export async function adminCreateProduct(input: ProductInput, baseSlug: string): Promise<number> {
  return transaction(async (tx) => {
    const slug = await uniqueSlug(tx, baseSlug);
    const [row] = await tx.query<{ id: number }>(
      `INSERT INTO products (name, brand, category, price, compare_at_price, stock, description, translations, specs, images,
        video_url, condition, warranty, featured, deal_ends_at, active, slug)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
       RETURNING id`,
      [...toParams(input), slug],
    );
    return row.id;
  });
}

export async function adminUpdateProduct(id: number, input: ProductInput, baseSlug: string) {
  await transaction(async (tx) => {
    const slug = await uniqueSlug(tx, baseSlug, id);
    await tx.run(
      `UPDATE products SET name=$1, brand=$2, category=$3, price=$4, compare_at_price=$5, stock=$6, description=$7,
        translations=$8, specs=$9, images=$10, video_url=$11, condition=$12, warranty=$13, featured=$14,
        deal_ends_at=$15, active=$16, slug=$17, updated_at=now()
       WHERE id=$18`,
      [...toParams(input), slug, id],
    );
  });
}

export async function adminDeleteProduct(id: number) {
  await run("DELETE FROM products WHERE id = $1", [id]);
}

export async function adminSetStock(id: number, stock: number) {
  await run("UPDATE products SET stock = $1, updated_at = now() WHERE id = $2", [stock, id]);
}
