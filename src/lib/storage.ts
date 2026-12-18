import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import sharp from "sharp";

/**
 * Product images are stored on disk in ./data/uploads and served by /api/uploads/[file].
 * Works on any server with a persistent disk (VPS, Railway volume, Render disk).
 * On serverless hosts without a disk (e.g. Vercel), swap this for Cloudinary or S3/R2.
 */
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

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomBytes(12).toString("hex")}.webp`;
  await fs.writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), output);
  return `/api/uploads/${name}`;
}

export async function deleteProductImage(url: string) {
  if (!url.startsWith("/api/uploads/")) return; // never touch sample images
  const name = path.basename(url);
  await fs.rm(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), { force: true });
}

export function isSafeUploadName(name: string) {
  return /^[a-f0-9]{24}\.webp$/.test(name);
}
