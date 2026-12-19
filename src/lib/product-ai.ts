import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { categories } from "./config";
import { UPLOAD_DIR, isBlobUrl, isSafeUploadName } from "./storage";

/**
 * "Fill in with AI" in the admin product form: Claude looks at the product photos and
 * drafts the listing (name, brand, category, specs, descriptions in 3 languages).
 * Needs ANTHROPIC_API_KEY. Price and stock are always left to the shop owner.
 */

export function aiEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const MODEL = "claude-opus-5-5";
const MAX_PHOTOS = 4;

// Spec names the storefront already translates into Kinyarwanda and French (src/i18n/products.ts).
const SPEC_LABELS = [
  "Display", "Storage", "RAM", "Camera", "Selfie", "Battery", "Charging", "Network", "Chip", "CPU", "Graphics",
  "OS", "Smart OS", "Ports", "Connector", "Connectivity", "Type", "Noise cancelling", "Size", "Weight",
  "Resolution", "HDMI", "Edition", "Capacity", "Output", "Power", "Compatibility", "Water resistance",
];

const ListingSchema = z.object({
  identified: z.boolean().describe("false if the photos don't show an electronic product you can recognise"),
  name: z.string().describe('Full listing name: brand, model, then variant, e.g. "Samsung Galaxy A55 5G 256GB"'),
  brand: z.string(),
  category: z.enum(categories.map((c) => c.slug) as [string, ...string[]]),
  condition: z.enum(["new", "refurbished", "used"]),
  specs: z.array(z.object({ label: z.string(), value: z.string() })),
  description: z.string().describe("English, 2-4 short sentences for shoppers"),
  description_rw: z.string().describe("The same description in Kinyarwanda"),
  description_fr: z.string().describe("The same description in French"),
  check: z.string().describe("What the shop owner should confirm before publishing; empty if nothing"),
});

export type ProductDraft = z.infer<typeof ListingSchema>;

const SYSTEM = `You help the owner of VoltShop, an electronics shop in Kigali, Rwanda, list products for sale online.
You get photos of one product (the device, its box or its labels). Identify the exact model, then draft the listing.

- Read every clue: logos, model numbers on the box or back, box labels, ports, camera layout, design.
- specs: the key specifications of the identified model, 4 to 8 rows. Use these labels where they fit: ${SPEC_LABELS.join(", ")}. Keep values short (e.g. "6.6\\" Super AMOLED, 120Hz", "8GB", "5000 mAh, 25W").
- Only include a spec you are sure applies to this exact model. When a model comes in several versions (storage, RAM, colour, region) and the photos don't show which one, leave that version out of the name and specs and say so in "check". Never guess a number.
- condition: "new" unless the photos show a used or refurbished device (no box, wear, refurbished label).
- description: plain, honest selling points a shopper in Rwanda cares about. No prices, no promises about warranty or delivery, no superlatives you can't back up.
- description_rw and description_fr: natural translations of the description.
- If you can't recognise the product, set identified to false, fill what you can see, and explain in "check".`;

type Photo = { data: Buffer };

/** Shrinks a photo to a size that's plenty for recognition and cheap to send. */
async function prepare(input: Buffer) {
  const jpeg = await sharp(input)
    .rotate()
    .resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();
  return jpeg.toString("base64");
}

/** Loads a photo the product already has (sample, local upload or Vercel Blob). */
export async function loadSavedPhoto(url: string): Promise<Photo | null> {
  try {
    if (isBlobUrl(url)) {
      const res = await fetch(url);
      return res.ok ? { data: Buffer.from(await res.arrayBuffer()) } : null;
    }
    if (url.startsWith("/seed/") && /^\/seed\/[\w-]+\.webp$/.test(url)) {
      return { data: await fs.readFile(path.join(process.cwd(), "public", url)) };
    }
    if (url.startsWith("/api/uploads/")) {
      const name = path.basename(url);
      if (!isSafeUploadName(name)) return null;
      return { data: await fs.readFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name)) };
    }
  } catch {
    return null;
  }
  return null;
}

export class ProductAiError extends Error {}

export async function draftProductFromPhotos(photos: Photo[]): Promise<ProductDraft> {
  if (!aiEnabled()) throw new ProductAiError("AI isn't set up: add ANTHROPIC_API_KEY to the environment variables.");
  if (photos.length === 0) throw new ProductAiError("Add at least one photo first.");

  const images = await Promise.all(photos.slice(0, MAX_PHOTOS).map((p) => prepare(p.data)));
  const client = new Anthropic();

  let response;
  try {
    response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      // If the request is declined, the API retries it on another model in the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: betaZodOutputFormat(ListingSchema) },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            ...images.map((data) => ({
              type: "image" as const,
              source: { type: "base64" as const, media_type: "image/jpeg" as const, data },
            })),
            { type: "text", text: "Draft the listing for this product." },
          ],
        },
      ],
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) throw new ProductAiError("The Anthropic API key isn't valid. Check ANTHROPIC_API_KEY.");
    if (error instanceof Anthropic.PermissionDeniedError) throw new ProductAiError("This Anthropic API key can't use the model. Check your Anthropic account.");
    if (error instanceof Anthropic.RateLimitError) throw new ProductAiError("Too many AI requests right now. Wait a minute and try again.");
    if (error instanceof Anthropic.BadRequestError) {
      console.error("[product ai] bad request:", error.message);
      throw new ProductAiError("The AI couldn't read these photos. Try clearer JPEG or PNG photos.");
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`[product ai] API error ${error.status}:`, error.message);
      throw new ProductAiError("The AI service had a problem. Try again in a moment.");
    }
    console.error("[product ai]", error);
    throw new ProductAiError("Couldn't reach the AI service. Check the connection and try again.");
  }

  if (response.stop_reason === "refusal") throw new ProductAiError("The AI declined to describe these photos. Fill in the details by hand.");
  const draft = response.parsed_output;
  if (!draft) throw new ProductAiError("The AI's answer was incomplete. Try again.");
  return {
    ...draft,
    specs: draft.specs.filter((s) => s.label.trim() && s.value.trim()).slice(0, 12),
  };
}
