import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import sharp from "sharp";

/**
 * Where product photos go:
 * - Vercel Blob, when a Blob store is connected (BLOB_READ_WRITE_TOKEN is set). Use this on Vercel.
 * - Otherwise on disk in ./data/uploads, served by /api/uploads/[file]. Works on your computer
 *   and on any server with a persistent disk (VPS, Railway volume, Render disk).
 */
const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads");

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"];

/** Resizes to max 1600px, converts to WebP and returns the public URL. */
export async function saveProductImage(file: File): Promise<string> {
  if (!ALLOWED.includes(file.type)) throw new Error(`Unsupported image type: ${file.type || "unknown"}`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 10MB`);

  const input = Buffer.from(await file.arrayBuffer());
  const output = await sharp(input)
    .rotate() // respect phone camera orientation
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const name = `${randomBytes(12).toString("hex")}.webp`;
  if (blobEnabled()) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`products/${name}`, output, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
      // File names are random and never reused, so browsers may keep them for a year.
      cacheControlMaxAge: 31536000,
    });
    return blob.url;
  }
  if (process.env.VERCEL) {
    throw new Error("Photo uploads need a Vercel Blob store: Storage tab → Create → Blob, connect it to this project, then redeploy.");
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), output);
  return `/api/uploads/${name}`;
}

export async function deleteProductImage(url: string) {
  if (isBlobUrl(url)) {
    if (!blobEnabled()) return;
    const { del } = await import("@vercel/blob");
    await del(url).catch(() => {}); // already gone is fine
    return;
  }
  if (!url.startsWith("/api/uploads/")) return; // never touch sample images
  const name = path.basename(url);
  await fs.rm(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), { force: true });
}

export function isSafeUploadName(name: string) {
  return /^[a-f0-9]{24}\.webp$/.test(name);
}

/** Photos stored in Vercel Blob. */
export function isBlobUrl(url: string) {
  try {
    return new URL(url).hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}
