"use client";

import React, { useState } from "react";
import { Pause, Play, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types/database";

function ReviewCard({ item }: { item: Testimonial }) {
  return (
    <article className="flex w-[320px] shrink-0 flex-col justify-between rounded-2xl border border-line bg-paper p-6 sm:w-[360px]">
      <div>
        <div className="flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
          {Array.from({ length: item.rating }).map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-sun text-sun" aria-hidden="true" />
          ))}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink">
          &ldquo;{item.quote}&rdquo;
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
        <span className="font-semibold text-ink">{item.name}</span>
        {item.destination_label && (
          <span className="text-slate">{item.destination_label}</span>
        )}
      </div>
    </article>
  );
}

export function ReviewsMarquee({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  const [paused, setPaused] = useState(false);

  if (testimonials.length === 0) return null;

  const avg =
    testimonials.reduce((acc, t) => acc + (t.rating || 5), 0) /
    testimonials.length;

  const half = Math.ceil(testimonials.length / 2);
  const rowA = testimonials.slice(0, half);
  const rowB = testimonials.slice(half);
  const rowADup = [...rowA, ...rowA];
  const rowBDup = [...(rowB.length > 0 ? rowB : rowA), ...(rowB.length > 0 ? rowB : rowA)];

  return (
    <div>
      <div className="mx-auto mb-10 flex max-w-page flex-col gap-4 px-5 sm:flex-row sm:items-end sm:justify-between md:px-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm font-semibold text-ink">
            <Star className="h-4 w-4 fill-sun text-sun" aria-hidden="true" />
            <span>{avg.toFixed(1)} average rating</span>
          </div>
          <h2 className="mt-4 font-display text-[30px] font-medium leading-[1.12] text-ink md:text-[44px]">
            Words from past travelers
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-line bg-paper px-4 text-xs font-semibold text-ink hover:bg-mist"
        >
          {paused ? (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Resume reviews
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              Pause reviews
            </>
          )}
        </button>
      </div>

      {/* Desktop Marquee */}
      <div
        className={cn(
          "hidden space-y-4 overflow-hidden md:block",
          !paused && "marquee-paused"
        )}
      >
        <div
          className={cn(
            "flex w-max gap-4",
            !paused && "animate-marquee-left"
          )}
        >
          {rowADup.map((item, idx) => (
            <ReviewCard key={`a-${item.id}-${idx}`} item={item} />
          ))}
        </div>
        <div
          className={cn(
            "flex w-max gap-4",
            !paused && "animate-marquee-right"
          )}
        >
          {rowBDup.map((item, idx) => (
            <ReviewCard key={`b-${item.id}-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* Mobile Swipeable Row */}
      <div className="flex gap-4 overflow-x-auto px-5 pb-2 md:hidden">
        {testimonials.map((item) => (
          <ReviewCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
