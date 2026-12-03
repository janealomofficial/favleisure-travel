"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { HeroSlide } from "@/types/database";

export function HeroSlider({
  slides,
  brandName = "FavLeisure Travel",
}: {
  slides: HeroSlide[];
  brandName?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const paused = userPaused || hoverPaused;

  const count = slides.length;

  const next = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || paused || prefersReducedMotion) return;
    const id = window.setInterval(next, 6000);
    return () => window.clearInterval(id);
  }, [count, paused, prefersReducedMotion, next]);

  if (count === 0) {
    return (
      <section className="relative flex min-h-[82vh] items-center bg-ink text-white">
        <div className="mx-auto max-w-page px-5 py-32 md:px-8">
          <h1 className="font-display text-[40px] font-medium leading-[1.05] md:text-[72px]">
            Small group journeys shaped around how you travel.
          </h1>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button href="/destinations" variant="light" size="lg" className="w-full sm:w-auto">
              Explore destinations
            </Button>
            <Button href="/tours" variant="outline" size="lg" className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white sm:w-auto">
              Browse tours
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const current = slides[index] ?? slides[0];

  return (
    <section
      aria-label="Featured destinations"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={() => setHoverPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
      tabIndex={0}
      className="relative flex min-h-[90vh] flex-col justify-end overflow-hidden bg-ink text-white focus:outline-none md:min-h-screen"
    >
      {/* Background Slides (render active & adjacent only to optimize LCP) */}
      {slides.map((slide, idx) => {
        const isActive = idx === index;
        if (!isActive && idx !== (index + 1) % count) return null;
        return (
          <div
            key={slide.id || idx}
            aria-hidden={!isActive}
            className={cn(
              "absolute inset-0 transition-opacity duration-[1200ms]",
              isActive ? "z-0 opacity-100" : "pointer-events-none -z-10 opacity-0"
            )}
          >
            <Image
              src={slide.image_url}
              alt={slide.image_alt || slide.place}
              fill
              priority={idx === 0}
              sizes="100vw"
              className={cn(
                "object-cover transition-transform duration-[1200ms] ease-out",
                !prefersReducedMotion && isActive ? "scale-100" : "scale-[1.06]"
              )}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(115deg, rgba(37,78,255,0.62) 0%, rgba(56,189,248,0.28) 52%, rgba(11,31,42,0.84) 100%)",
              }}
            />
          </div>
        );
      })}

      {/* Oversized background watermark wordmark (tablet & desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[15%] z-[1] hidden select-none md:block"
      >
        <div className="mx-auto w-full max-w-page overflow-hidden px-5 md:px-8">
          <span
            className="block whitespace-nowrap text-center font-display text-[8.6vw] font-bold leading-none tracking-[-0.04em] text-white/85 xl:text-[132px]"
            style={{
              WebkitMaskImage:
                "linear-gradient(180deg, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0.05) 95%)",
              maskImage:
                "linear-gradient(180deg, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0.05) 95%)",
            }}
          >
            {brandName}
          </span>
        </div>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-page px-5 pb-10 pt-24 md:px-8 md:pb-16 md:pt-36">
        {/* Mobile watermark kept cleanly above hero copy so it never overlaps */}
        <div aria-hidden="true" className="mb-5 overflow-hidden select-none md:hidden">
          <span
            className="block whitespace-nowrap text-left font-display text-[9.4vw] font-bold leading-none tracking-[-0.04em] text-white/85"
            style={{
              WebkitMaskImage:
                "linear-gradient(180deg, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0.12) 95%)",
              maskImage:
                "linear-gradient(180deg, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0.12) 95%)",
            }}
          >
            {brandName}
          </span>
        </div>

        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end lg:gap-8">
          <motion.div
            key={current.id}
            initial={prefersReducedMotion || index === 0 ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-sm font-medium text-white/90">
              {current.place} · {current.region}
            </p>
            <h1 className="mt-2.5 font-display text-[36px] font-medium leading-[1.06] tracking-tight text-white sm:text-[44px] md:mt-3 md:text-[72px] md:leading-[1.05]">
              {current.headline}
            </h1>
            <p className="mt-3.5 max-w-xl text-base leading-relaxed text-white/85 md:mt-4 md:text-lg">
              {current.subcopy}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
              <Button
                href={`/destinations/${current.destination_slug}`}
                variant="light"
                size="lg"
                className="w-full sm:w-auto"
              >
                {current.cta_label || `Explore ${current.place}`}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                href="/tours"
                variant="outline"
                size="lg"
                className="w-full border-white/35 bg-white/10 text-white backdrop-blur-sm hover:border-white hover:bg-white/20 hover:text-white sm:w-auto"
              >
                View all tours
              </Button>
            </div>
          </motion.div>

          {/* Bottom-right Floating Featured Trip Card (frosted dark glass) */}
          {current.featured_tour_slug && (
            <Link
              href={`/tours/${current.featured_tour_slug}`}
              className="group block w-full rounded-3xl border border-white/25 bg-ink/45 p-3.5 text-white shadow-float backdrop-blur-xl transition-transform duration-200 hover:-translate-y-0.5 sm:max-w-[340px] lg:w-[300px]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-ink/40">
                {current.featured_tour_image && (
                  <Image
                    src={current.featured_tour_image}
                    alt={current.featured_tour_title}
                    fill
                    sizes="300px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="px-1 pt-3 pb-0.5">
                <div className="flex items-center justify-between gap-2 text-xs font-medium">
                  <span className="text-white/80">Featured trip</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    <Star className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
                    {current.featured_tour_rating}
                  </span>
                </div>
                <p className="mt-1.5 truncate font-display text-lg font-medium text-white group-hover:text-sun">
                  {current.featured_tour_title}
                </p>
                <p className="mt-0.5 text-xs text-white/80">
                  {current.featured_tour_meta}
                </p>
              </div>
            </Link>
          )}
        </div>

        {/* Slider Controls */}
        {count > 1 && (
          <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-5">
            <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
              {slides.map((s, idx) => (
                <button
                  key={s.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === index}
                  aria-label={`Go to slide ${idx + 1}: ${s.place}`}
                  onClick={() => setIndex(idx)}
                  className={cn(
                    "h-2.5 rounded-full transition-all",
                    idx === index ? "w-8 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70"
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Resume slideshow" : "Pause slideshow"}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                {userPaused ? (
                  <Play className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
