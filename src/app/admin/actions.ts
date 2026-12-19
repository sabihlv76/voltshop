"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { categories, orderStatuses } from "@/lib/config";
import { slugify } from "@/lib/format";
import {
  PRODUCTS_TAG,
  adminCreateProduct,
  adminDeleteProduct,
  adminGetProduct,
  adminSetStock,
  adminUpdateProduct,
  type ProductInput,
} from "@/lib/products";
import { markOrderPaid, setOrderStatus } from "@/lib/orders";
import { deleteProductImage, isBlobUrl, saveProductImage } from "@/lib/storage";
import { sendTestAlert, type ChannelResult } from "@/lib/notify";
import { ProductAiError, draftProductFromPhotos, loadSavedPhoto, type ProductDraft } from "@/lib/product-ai";

// ---------- Login ----------

export async function login(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  // Small delay slows down password guessing.
  await new Promise((r) => setTimeout(r, 400));
  if (!checkPassword(String(formData.get("password") ?? ""))) return { error: "Wrong password" };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// ---------- Products ----------

export type ProductFormState = { error?: string; fieldErrors?: Record<string, string>; saved?: boolean };

const int = (msg: string) => z.coerce.number({ error: msg }).int(msg).min(0, msg);

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(160),
  brand: z.string().trim().max(60),
  category: z.enum(categories.map((c) => c.slug) as [string, ...string[]], { error: "Pick a category" }),
  price: int("Enter a price in RWF").refine((n) => n > 0, "Price must be more than 0"),
  compareAtPrice: z.union([z.literal(""), int("Enter a number")]).transform((v) => (v === "" ? null : v)),
  stock: int("Enter how many you have"),
  description: z.string().trim().max(5000),
  condition: z.enum(["new", "refurbished", "used"]),
  warranty: z.string().trim().max(60),
  videoUrl: z
    .union([z.literal(""), z.url("Enter a full link starting with https://")])
    .transform((v) => (v === "" ? null : v)),
  dealEndsAt: z
    .union([z.literal(""), z.iso.datetime({ error: "Invalid date" })])
    .transform((v) => (v === "" ? null : v)),
});

export async function saveProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const idRaw = formData.get("id");
  const id = idRaw ? Number(idRaw) : null;

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    brand: formData.get("brand") ?? "",
    category: formData.get("category"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") ?? "",
    stock: formData.get("stock"),
    description: formData.get("description") ?? "",
    condition: formData.get("condition") ?? "new",
    warranty: formData.get("warranty") ?? "",
    videoUrl: formData.get("videoUrl") ?? "",
    dealEndsAt: formData.get("dealEndsAt") ?? "",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  const d = parsed.data;
  if (d.compareAtPrice !== null && d.compareAtPrice <= d.price) {
    return { error: "Please fix the highlighted fields.", fieldErrors: { compareAtPrice: "The old price must be higher than the price" } };
  }

  let specs: { label: string; value: string }[] = [];
  let keep: string[] = [];
  try {
    specs = (JSON.parse(String(formData.get("specs") || "[]")) as { label: string; value: string }[])
      .map((s) => ({ label: String(s.label).trim().slice(0, 60), value: String(s.value).trim().slice(0, 200) }))
      .filter((s) => s.label && s.value)
      .slice(0, 40);
    keep = (JSON.parse(String(formData.get("keepImages") || "[]")) as string[]).filter(
      (u) => typeof u === "string" && (u.startsWith("/api/uploads/") || u.startsWith("/seed/") || isBlobUrl(u)),
    );
  } catch {
    return { error: "Something went wrong reading the form. Please try again." };
  }

  const existing = id ? await adminGetProduct(id) : null;
  if (id && !existing) return { error: "This product no longer exists." };

  // Upload new photos.
  const files = formData.getAll("newImages").filter((f): f is File => f instanceof File && f.size > 0);
  const uploaded: string[] = [];
  try {
    for (const f of files.slice(0, 12)) uploaded.push(await saveProductImage(f));
  } catch (e) {
    await Promise.all(uploaded.map(deleteProductImage));
    return { error: e instanceof Error ? e.message : "Image upload failed" };
  }
  const images = [...keep, ...uploaded].slice(0, 12);
  if (images.length === 0) return { error: "Add at least one photo.", fieldErrors: { images: "Add at least one photo" } };


  // Optional Kinyarwanda / French name and description (empty = show the English text).
  const translations: ProductInput["translations"] = {};
  for (const lang of ["rw", "fr"] as const) {
    const name = String(formData.get(`name_${lang}`) ?? "").trim().slice(0, 160);
    const description = String(formData.get(`description_${lang}`) ?? "").trim().slice(0, 5000);
    if (name || description) translations[lang] = { ...(name && { name }), ...(description && { description }) };
  }

  const input: ProductInput = {
    ...d,
    translations,
    specs,
    images,
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
  };

  if (existing) {
    await adminUpdateProduct(existing.id, input, slugify(`${d.name}`));
    // Remove photos that were taken off the product.
    await Promise.all(existing.images.filter((u) => !images.includes(u)).map(deleteProductImage));
  } else {
    await adminCreateProduct(input, slugify(d.name));
  }
  updateTag(PRODUCTS_TAG);
  redirect("/admin/products?saved=1");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const p = await adminGetProduct(id);
  if (!p) return;
  await adminDeleteProduct(id);
  await Promise.all(p.images.map(deleteProductImage));
  updateTag(PRODUCTS_TAG);
  redirect("/admin/products");
}

export async function updateStock(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const stock = Math.max(0, Math.floor(Number(formData.get("stock"))));
  if (!Number.isFinite(stock)) return;
  await adminSetStock(id, stock);
  updateTag(PRODUCTS_TAG);
}

// ---------- Orders ----------

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = z.enum(orderStatuses).safeParse(formData.get("status"));
  if (!status.success) return;
  await setOrderStatus(id, status.data);
  updateTag(PRODUCTS_TAG); // cancelling puts stock back
}

export async function confirmPayment(formData: FormData) {
  await requireAdmin();
  const ref = String(formData.get("ref") ?? "").trim().slice(0, 80) || "manual";
  await markOrderPaid(String(formData.get("id")), ref);
  updateTag(PRODUCTS_TAG);
}

// ---------- Order alerts ----------

export type TestAlertState = { results?: ChannelResult[]; message?: string };

export async function testAlerts(): Promise<TestAlertState> {
  await requireAdmin();
  const results = await sendTestAlert();
  if (results.length === 0) return { message: "No alert channel is set up yet. Add the settings to .env.local and restart." };
  return { results };
}

// ---------- AI listing draft ----------

export type DraftResult = { draft?: ProductDraft; error?: string };

/** Looks at the product photos and drafts name, brand, category, specs and descriptions. */
export async function draftProductWithAi(formData: FormData): Promise<DraftResult> {
  await requireAdmin();
  const photos: { data: Buffer }[] = [];
  for (const f of formData.getAll("photos")) {
    if (!(f instanceof File) || f.size === 0 || f.size > 10 * 1024 * 1024 || !f.type.startsWith("image/")) continue;
    photos.push({ data: Buffer.from(await f.arrayBuffer()) });
    if (photos.length >= 4) break;
  }
  if (photos.length < 4) {
    let saved: unknown = [];
    try {
      saved = JSON.parse(String(formData.get("savedPhotos") || "[]"));
    } catch {}
    for (const url of Array.isArray(saved) ? saved.slice(0, 4) : []) {
      if (typeof url !== "string") continue;
      const photo = await loadSavedPhoto(url);
      if (photo) photos.push(photo);
      if (photos.length >= 4) break;
    }
  }
  try {
    return { draft: await draftProductFromPhotos(photos) };
  } catch (error) {
    if (error instanceof ProductAiError) return { error: error.message };
    console.error("[product ai]", error);
    return { error: "Something went wrong while reading the photos. Try again." };
  }
}
