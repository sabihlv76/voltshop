import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI } from "@google/genai";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { categories } from "./config";
import { UPLOAD_DIR, isBlobUrl, isSafeUploadName } from "./storage";

/**
 * "Fill in with AI" in the admin product form: Claude looks at the product photos and
 * drafts the listing (name, brand, category, specs, descriptions in 3 languages).
 * Uses Claude when ANTHROPIC_API_KEY is set, or Google Gemini (free tier) when GEMINI_API_KEY
 * is set. AI_PROVIDER=gemini|claude picks one when both are set.
 * Price and stock are always left to the shop owner.
 */

type Provider = "claude" | "gemini";

function provider(): Provider | null {
  const claude = Boolean(process.env.ANTHROPIC_API_KEY);
  const gemini = Boolean(process.env.GEMINI_API_KEY);
  const wanted = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (wanted === "gemini" && gemini) return "gemini";
  if (wanted === "claude" && claude) return "claude";
  return claude ? "claude" : gemini ? "gemini" : null;
}

export function aiEnabled() {
  return provider() !== null;
}

const MODEL = "claude-opus-5-5";
// Free-tier Flash model. Set GEMINI_MODEL to use another one (e.g. a "flash-lite" model for more requests a day).
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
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

function tidy(draft: ProductDraft): ProductDraft {
  return { ...draft, specs: draft.specs.filter((s) => s.label.trim() && s.value.trim()).slice(0, 12) };
}

export async function draftProductFromPhotos(photos: Photo[]): Promise<ProductDraft> {
  const which = provider();
  if (!which) throw new ProductAiError("AI isn't set up: add GEMINI_API_KEY (free) or ANTHROPIC_API_KEY to the environment variables.");
  if (photos.length === 0) throw new ProductAiError("Add at least one photo first.");

  const images = await Promise.all(photos.slice(0, MAX_PHOTOS).map((p) => prepare(p.data)));
  return tidy(which === "gemini" ? await draftWithGemini(images) : await draftWithClaude(images));
}

/** JSON Schema of the listing, in the form Gemini's structured output accepts. */
function listingJsonSchema() {
  const schema = z.toJSONSchema(ListingSchema) as Record<string, unknown>;
  delete schema.$schema;
  const strip = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    delete (node as Record<string, unknown>).additionalProperties;
    Object.values(node).forEach(strip);
  };
  strip(schema);
  return schema;
}

async function draftWithGemini(images: string[]): Promise<ProductDraft> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  let interaction;
  try {
    interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: SYSTEM,
      input: [
        ...images.map((data) => ({ type: "image" as const, data, mime_type: "image/jpeg" as const })),
        { type: "text" as const, text: "Draft the listing for this product." },
      ],
      generation_config: { thinking_level: "medium" },
      response_format: { type: "text", mime_type: "application/json", schema: listingJsonSchema() },
    });
  } catch (error) {
    const status = (error as { status?: number }).status;
    console.error(`[product ai] Gemini error ${status ?? ""}:`, (error as Error).message);
    if (status === 400 && /api key/i.test((error as Error).message)) throw new ProductAiError("The Gemini API key isn't valid. Check GEMINI_API_KEY.");
    if (status === 401 || status === 403) throw new ProductAiError("The Gemini API key isn't valid or can't use this model. Check GEMINI_API_KEY.");
    if (status === 429) throw new ProductAiError("The free Gemini limit is used up for now. Wait a minute (or until tomorrow for the daily limit) and try again.");
    if (status === 404) throw new ProductAiError(`The Gemini model "${GEMINI_MODEL}" isn't available. Set GEMINI_MODEL to a current model.`);
    if (status === 400) throw new ProductAiError("The AI couldn't read these photos. Try clearer JPEG or PNG photos.");
    if (status) throw new ProductAiError("The AI service had a problem. Try again in a moment.");
    throw new ProductAiError("Couldn't reach the AI service. Check the connection and try again.");
  }

  if (interaction.status && interaction.status !== "completed") {
    console.error("[product ai] Gemini interaction status:", interaction.status);
    throw new ProductAiError("The AI didn't finish describing these photos. Try again, or fill in the details by hand.");
  }
  let parsed;
  try {
    parsed = ListingSchema.safeParse(JSON.parse(interaction.output_text ?? ""));
  } catch {
    parsed = null;
  }
  if (!parsed?.success) throw new ProductAiError("The AI's answer was incomplete. Try again.");
  return parsed.data;
}

async function draftWithClaude(images: string[]): Promise<ProductDraft> {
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
  return draft;
}
