"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useRef, useState, startTransition } from "react";
import { useIsClient } from "@/lib/use-client";
import { AlertTriangle, ArrowLeft, ArrowRight, GripVertical, ImagePlus, Loader2, Plus, Sparkles, Trash2, X } from "lucide-react";
import { categories } from "@/lib/config";
import type { Product, Spec } from "@/lib/products";
import { draftProductWithAi, saveProduct, type ProductFormState } from "../../actions";
import type { ProductDraft } from "@/lib/product-ai";

const input =
  "w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm outline-none transition placeholder:text-muted focus:border-accent";

/** Suggested spec rows per category, so admins don't start from a blank list. */
const SPEC_TEMPLATES: Record<string, string[]> = {
  phones: ["Display", "Storage", "RAM", "Camera", "Battery", "Network"],
  laptops: ["CPU", "RAM", "Storage", "Display", "Graphics", "OS"],
  tablets: ["Display", "Storage", "RAM", "Battery"],
  audio: ["Type", "Battery", "Noise cancelling", "Connectivity"],
  watches: ["Size", "Connectivity", "Battery", "Water resistance"],
  gaming: ["Storage", "Resolution", "Edition"],
  tv: ["Size", "Resolution", "Smart OS", "HDMI"],
  accessories: ["Type", "Power", "Compatibility"],
};

type NewImage = { file: File; url: string };

/** Shrinks big phone photos in the browser before upload (saves mobile data). */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/heic" || file.type === "image/heif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.88));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ProductForm({ product, aiEnabled = false }: { product?: Product; aiEnabled?: boolean }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const fe = state.fieldErrors ?? {};
  const [category, setCategory] = useState(product?.category ?? "phones");
  const [specs, setSpecs] = useState<Spec[]>(
    product?.specs.length ? product.specs : SPEC_TEMPLATES.phones.map((label) => ({ label, value: "" })),
  );
  const [kept, setKept] = useState<string[]>(product?.images ?? []);
  const [added, setAdded] = useState<NewImage[]>([]);
  // null = untouched; shows the saved deal time in the admin's own timezone once in the browser.
  const [dealEdited, setDealEdited] = useState<string | null>(null);
  const [dealIso, setDealIso] = useState(product?.dealEndsAt ?? "");
  const fileInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const translationsRef = useRef<HTMLDetailsElement>(null);
  const [ai, setAi] = useState<{ busy: boolean; error?: string; done?: ProductDraft }>({ busy: false });

  const isClient = useIsClient();
  const dealLocal = dealEdited ?? (isClient ? toLocalInput(product?.dealEndsAt ?? null) : "");
  const setDealLocal = setDealEdited;

  async function addFiles(list: FileList | null) {
    if (!list) return;
    const files = await Promise.all(Array.from(list).slice(0, 12).map(shrink));
    const next = [...added, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))].slice(0, 12);
    setAdded(next);
    if (fileInput.current) fileInput.current.value = "";
    // First photos of a new product: let the AI fill in the details straight away.
    const name = formRef.current?.elements.namedItem("name") as HTMLInputElement | null;
    if (aiEnabled && !product && !ai.done && !ai.busy && !name?.value.trim()) void fillWithAi(next);
  }

  /** Sends the photos to the AI and writes its draft into the form. */
  async function fillWithAi(newImages = added) {
    const fd = new FormData();
    newImages.slice(0, 4).forEach((a) => fd.append("photos", a.file));
    fd.append("savedPhotos", JSON.stringify(kept.slice(0, 4)));
    setAi({ busy: true });
    try {
      const res = await draftProductWithAi(fd);
      if (!res.draft) return setAi({ busy: false, error: res.error ?? "Try again." });
      const d = res.draft;
      const form = formRef.current;
      const set = (name: string, value: string) => {
        const el = form?.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
        if (el) el.value = value;
      };
      set("name", d.name);
      set("brand", d.brand);
      set("description", d.description);
      set("description_rw", d.description_rw);
      set("description_fr", d.description_fr);
      set("condition", d.condition);
      setCategory(d.category);
      if (d.specs.length) setSpecs(d.specs);
      if (translationsRef.current) translationsRef.current.open = true;
      setAi({ busy: false, done: d });
    } catch {
      setAi({ busy: false, error: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  function move<T>(arr: T[], i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return arr;
    const copy = [...arr];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  }

  const photoCount = kept.length + added.length;

  return (
    <form
      // Submitting manually (instead of action=) keeps what was typed if the server returns an error.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        added.forEach((a) => fd.append("newImages", a.file));
        startTransition(() => action(fd));
      }}
      ref={formRef}
      className="grid gap-6 xl:grid-cols-[1fr_360px]"
    >
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="specs" value={JSON.stringify(specs)} />
      <input type="hidden" name="keepImages" value={JSON.stringify(kept)} />
      <input type="hidden" name="dealEndsAt" value={dealIso} />

      <div className="space-y-6">
        <Card title="Photos" hint="The first photo is the cover. Clear photos on a plain background sell best.">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {kept.map((src, i) => (
              <Thumb
                key={src}
                src={src}
                cover={i === 0}
                onRemove={() => setKept(kept.filter((s) => s !== src))}
                onLeft={() => setKept(move(kept, i, -1))}
                onRight={() => setKept(move(kept, i, 1))}
              />
            ))}
            {added.map((a, i) => (
              <Thumb
                key={a.url}
                src={a.url}
                local
                cover={kept.length === 0 && i === 0}
                onRemove={() => setAdded(added.filter((x) => x !== a))}
                onLeft={() => setAdded(move(added, i, -1))}
                onRight={() => setAdded(move(added, i, 1))}
              />
            ))}
            {photoCount < 12 && (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-border text-muted transition hover:border-accent hover:text-accent"
              >
                <span className="flex flex-col items-center gap-1 text-xs font-medium">
                  <ImagePlus className="size-6" /> Add photos
                </span>
              </button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => addFiles(e.target.files)}
          />
          {fe.images && <p className="mt-2 text-xs text-deal">{fe.images}</p>}
          <AiPanel
            enabled={aiEnabled}
            hasPhotos={photoCount > 0}
            state={ai}
            onRun={() => fillWithAi()}
          />
        </Card>

        <Card title="Details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" error={fe.name} className="sm:col-span-2">
              <input name="name" required defaultValue={product?.name} className={input} placeholder="e.g. Samsung Galaxy A55 5G 256GB" />
            </Field>
            <Field label="Brand" error={fe.brand}>
              <input name="brand" defaultValue={product?.brand} className={input} placeholder="Samsung" />
            </Field>
            <Field label="Category" error={fe.category}>
              <select
                name="category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  // Swap in the suggested spec rows if none have been filled in yet.
                  if (specs.every((s) => !s.value)) {
                    setSpecs((SPEC_TEMPLATES[e.target.value] ?? []).map((label) => ({ label, value: "" })));
                  }
                }}
                className={input}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Description" error={fe.description} className="sm:col-span-2">
              <textarea
                name="description"
                rows={5}
                defaultValue={product?.description}
                className={input}
                placeholder="What makes it great? Who is it for? What's in the box?"
              />
            </Field>
            <details ref={translationsRef} className="group rounded-xl border border-border bg-bg/40 sm:col-span-2" open={!!(product?.translations?.rw || product?.translations?.fr)}>
              <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium">
                Kinyarwanda &amp; French (optional)
                <span className="ml-2 text-xs font-normal text-muted">Leave empty to show the English text in that language.</span>
              </summary>
              <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2">
                {([
                  ["rw", "Kinyarwanda"],
                  ["fr", "French"],
                ] as const).map(([lang, label]) => (
                  <div key={lang} className="space-y-3">
                    <Field label={`Name in ${label}`}>
                      <input name={`name_${lang}`} defaultValue={product?.translations?.[lang]?.name ?? ""} className={input} placeholder={product?.name || "Same as English"} />
                    </Field>
                    <Field label={`Description in ${label}`}>
                      <textarea name={`description_${lang}`} rows={4} defaultValue={product?.translations?.[lang]?.description ?? ""} className={input} />
                    </Field>
                  </div>
                ))}
              </div>
            </details>
            <Field label="Condition">
              <select name="condition" defaultValue={product?.condition ?? "new"} className={input}>
                <option value="new">New</option>
                <option value="refurbished">Refurbished</option>
                <option value="used">Used</option>
              </select>
            </Field>
            <Field label="Warranty" error={fe.warranty}>
              <input name="warranty" defaultValue={product?.warranty} className={input} placeholder="12 months" />
            </Field>
            <Field label="Video link (optional, .mp4)" error={fe.videoUrl} className="sm:col-span-2">
              <input name="videoUrl" type="url" defaultValue={product?.videoUrl ?? ""} className={input} placeholder="https://…/unboxing.mp4" />
            </Field>
          </div>
        </Card>

        <Card title="Specifications" hint="Shown on the product page and in the compare table.">
          <ul className="space-y-2">
            {specs.map((s, i) => (
              <li key={i} className="flex items-center gap-2">
                <GripVertical className="size-4 shrink-0 text-muted" />
                <input
                  value={s.label}
                  onChange={(e) => setSpecs(specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  placeholder="Spec name"
                  aria-label="Spec name"
                  className={`${input} w-2/5`}
                />
                <input
                  value={s.value}
                  onChange={(e) => setSpecs(specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                  placeholder="Value"
                  aria-label="Spec value"
                  className={input}
                />
                <button type="button" aria-label="Remove spec" onClick={() => setSpecs(specs.filter((_, j) => j !== i))} className="p-2 text-muted hover:text-deal">
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setSpecs([...specs, { label: "", value: "" }])}
            className="mt-3 flex items-center gap-1.5 text-sm font-medium text-accent"
          >
            <Plus className="size-4" /> Add spec
          </button>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Price & stock">
          <div className="space-y-4">
            <Field label="Price (RWF)" error={fe.price}>
              <input name="price" type="number" min={1} step={1} required inputMode="numeric" defaultValue={product?.price} className={`${input} price`} placeholder="520000" />
            </Field>
            <Field label="Old price (RWF), optional" error={fe.compareAtPrice} hint="Shows a strikethrough price and a % off badge.">
              <input name="compareAtPrice" type="number" min={0} step={1} inputMode="numeric" defaultValue={product?.compareAtPrice ?? ""} className={`${input} price`} placeholder="585000" />
            </Field>
            <Field label="Quantity in stock" error={fe.stock}>
              <input name="stock" type="number" min={0} step={1} required inputMode="numeric" defaultValue={product?.stock ?? 1} className={`${input} price`} />
            </Field>
          </div>
        </Card>

        <Card title="Promotion">
          <div className="space-y-4">
            <Field label="Flash deal ends (optional)" error={fe.dealEndsAt} hint="Shows a countdown and puts the product in Flash deals.">
              <div className="flex gap-2">
                <input
                  type="datetime-local"
                  value={dealLocal}
                  onChange={(e) => {
                    setDealLocal(e.target.value);
                    setDealIso(e.target.value ? new Date(e.target.value).toISOString() : "");
                  }}
                  className={input}
                />
                {dealLocal && (
                  <button type="button" aria-label="Clear deal" onClick={() => { setDealLocal(""); setDealIso(""); }} className="px-2 text-muted hover:text-text">
                    <X className="size-4" />
                  </button>
                )}
              </div>
            </Field>
            <Toggle name="featured" label="Featured (show in Trending)" defaultChecked={product?.featured ?? false} />
            <Toggle name="active" label="Visible in store" defaultChecked={product?.active ?? true} />
          </div>
        </Card>

        {state.error && <p className="rounded-xl bg-deal/10 p-3 text-sm text-deal">{state.error}</p>}
        <div className="flex gap-2 xl:sticky xl:top-4">
          <Link href="/admin/products" className="flex-1 rounded-xl border border-border py-3 text-center text-sm font-semibold hover:bg-surface-2">
            Cancel
          </Link>
          <button
            disabled={pending}
            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-70"
          >
            {pending && <Loader2 className="size-4 animate-spin" />}
            {pending ? "Saving & uploading…" : product ? "Save changes" : "Publish product"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 md:p-5">
      <h2 className="font-display font-semibold">{title}</h2>
      {hint && <p className="mb-3 text-xs text-muted">{hint}</p>}
      <div className={hint ? "" : "mt-3"}>{children}</div>
    </section>
  );
}

function Field({
  label,
  error,
  hint,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      <span className="text-sm text-muted">{label}</span>
      {children}
      {hint && !error && <span className="block text-xs text-muted">{hint}</span>}
      {error && <span className="block text-xs text-deal">{error}</span>}
    </label>
  );
}

function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
      {label}
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-surface-2 transition after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition peer-checked:bg-accent peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-accent" />
    </label>
  );
}

function Thumb({
  src,
  local = false,
  cover,
  onRemove,
  onLeft,
  onRight,
}: {
  src: string;
  local?: boolean;
  cover: boolean;
  onRemove: () => void;
  onLeft: () => void;
  onRight: () => void;
}) {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-surface-2">
      {local ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <Image src={src} alt="" fill sizes="160px" className="object-cover" />
      )}
      {cover && <span className="absolute left-1.5 top-1.5 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-white">Cover</span>}
      {local && <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] text-white">New</span>}
      <button type="button" aria-label="Remove photo" onClick={onRemove} className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-black/60 text-white">
        <X className="size-3.5" />
      </button>
      <div className="absolute bottom-1.5 right-1.5 flex gap-1">
        <button type="button" aria-label="Move left" onClick={onLeft} className="grid size-7 place-items-center rounded-full bg-black/60 text-white">
          <ArrowLeft className="size-3.5" />
        </button>
        <button type="button" aria-label="Move right" onClick={onRight} className="grid size-7 place-items-center rounded-full bg-black/60 text-white">
          <ArrowRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function AiPanel({
  enabled,
  hasPhotos,
  state,
  onRun,
}: {
  enabled: boolean;
  hasPhotos: boolean;
  state: { busy: boolean; error?: string; done?: ProductDraft };
  onRun: () => void;
}) {
  if (!enabled) {
    return (
      <p className="mt-4 flex items-start gap-2 rounded-xl bg-surface-2 p-3 text-xs text-muted">
        <Sparkles className="mt-0.5 size-4 shrink-0" />
        <span>
          Add <code className="font-mono">GEMINI_API_KEY</code> (free, from Google AI Studio) or{" "}
          <code className="font-mono">ANTHROPIC_API_KEY</code> to your environment variables to fill in the name, specs and
          descriptions automatically from the photos.
        </span>
      </p>
    );
  }
  return (
    <div className="mt-4 space-y-2 rounded-xl border border-accent/25 bg-accent/5 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="size-4 text-accent" />
          {state.busy
            ? "Reading the photos…"
            : state.done
              ? state.done.identified
                ? "Details filled in from the photos. Check them, then add the price and stock."
                : "Couldn't recognise the product for sure. Check every field."
              : "AI can fill in the name, specs and descriptions from the photos."}
        </p>
        <button
          type="button"
          onClick={onRun}
          disabled={state.busy || !hasPhotos}
          title={hasPhotos ? undefined : "Add a photo first"}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
        >
          {state.busy ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
          {state.done ? "Fill in again" : "Fill in with AI"}
        </button>
      </div>
      {state.busy && <p className="text-xs text-muted">This takes about 10–30 seconds. You can keep editing other fields.</p>}
      {state.done?.check && (
        <p className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
          <span>
            <strong>Please check:</strong> {state.done.check}
          </span>
        </p>
      )}
      {state.error && <p className="text-xs text-deal">{state.error}</p>}
    </div>
  );
}
