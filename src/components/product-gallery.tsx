"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

/** Swipeable photo gallery with dots (phones) and thumbnails (desktop). */
export function ProductGallery({ images, name, videoUrl }: { images: string[]; name: string; videoUrl?: string | null }) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const { t } = useI18n();
  const slides = images.length ? images : [];

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface-2">
        <div
          ref={track}
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="no-scrollbar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto"
        >
          {slides.map((src, i) => (
            <div key={src} className="relative w-full shrink-0 snap-center">
              <Image
                src={src}
                alt={fmt(t.product.photo, { name, n: i + 1 })}
                fill
                priority={i === 0}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          ))}
          {videoUrl && (
            <div className="relative w-full shrink-0 snap-center bg-black">
              <video src={videoUrl} controls playsInline preload="metadata" className="size-full object-contain" />
            </div>
          )}
        </div>
        {slides.length + (videoUrl ? 1 : 0) > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {[...slides, ...(videoUrl ? ["video"] : [])].map((_, i) => (
              <button
                key={i}
                aria-label={fmt(t.product.showPhoto, { n: i + 1 })}
                onClick={() => go(i)}
                className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-white" : "w-1.5 bg-white/50"}`}
              />
            ))}
          </div>
        )}
      </div>
      {slides.length > 1 && (
        <div className="hidden gap-2 md:flex">
          {slides.map((src, i) => (
            <button
              key={src}
              onClick={() => go(i)}
              className={`relative aspect-[4/3] w-24 overflow-hidden rounded-xl border-2 ${i === index ? "border-accent" : "border-transparent opacity-70"}`}
            >
              <Image src={src} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
