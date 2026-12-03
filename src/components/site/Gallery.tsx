"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "@/types/database";

export function Gallery({ items }: { items: GalleryItem[] }) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const count = items.length;

  useEffect(() => {
    if (activeIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowRight") setActiveIdx((p) => (p === null ? 0 : (p + 1) % count));
      if (e.key === "ArrowLeft")
        setActiveIdx((p) => (p === null ? 0 : (p - 1 + count) % count));
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [activeIdx, count]);

  if (count === 0) return null;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {items.map((item, idx) => (
          <button
            key={`${item.url}-${idx}`}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-mist text-left"
          >
            <Image
              src={item.url}
              alt={item.alt || `Gallery image ${idx + 1}`}
              fill
              sizes="(max-width: 640px) 50vw, 33vw"
              className="object-cover transition-transform duration-[400ms] group-hover:scale-[1.04]"
            />
          </button>
        ))}
      </div>

      {activeIdx !== null && items[activeIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery lightbox"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX;
            const diff = touchStartX - endX;
            if (diff > 40) setActiveIdx((activeIdx + 1) % count);
            if (diff < -40) setActiveIdx((activeIdx - 1 + count) % count);
            setTouchStartX(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4 text-white"
        >
          <button
            type="button"
            onClick={() => setActiveIdx(null)}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {count > 1 && (
            <button
              type="button"
              onClick={() => setActiveIdx((activeIdx - 1 + count) % count)}
              aria-label="Previous image"
              className="absolute left-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
          )}

          <div className="relative max-h-[80vh] w-full max-w-4xl">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
              <Image
                src={items[activeIdx].url}
                alt={items[activeIdx].alt || "Gallery photo"}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            {items[activeIdx].alt && (
              <p className="mt-3 text-center text-sm text-white/80">
                {items[activeIdx].alt}
              </p>
            )}
          </div>

          {count > 1 && (
            <button
              type="button"
              onClick={() => setActiveIdx((activeIdx + 1) % count)}
              aria-label="Next image"
              className="absolute right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
