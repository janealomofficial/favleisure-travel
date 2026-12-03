"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { Compass, Globe, Plane, Sparkles, Star, Users } from "lucide-react";
import type { StatItem } from "@/types/database";

function CountUp({
  target,
  decimals = 0,
  suffix = "",
  active,
}: {
  target: number;
  decimals?: number;
  suffix?: string;
  active: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [val, setVal] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!active || prefersReducedMotion) {
      if (prefersReducedMotion) setVal(target);
      return;
    }

    let rafId = 0;
    const duration = 1200;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, target, prefersReducedMotion]);

  const formatted =
    decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();

  return (
    <span>
      {formatted}
      {suffix}
    </span>
  );
}

export function WhyTravelSection({ stats }: { stats: StatItem[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Map CMS stats with safe defaults
  const ratingStat = stats[0] ?? { value: 4.9, suffix: "", label: "Average rating from 2,800 verified reviews", decimals: 1 };
  const travelersStat = stats[1] ?? { value: 12, suffix: "k+", label: "Travelers who planned their trip with us", decimals: 0 };
  const destStat = stats[2] ?? { value: 140, suffix: "+", label: "Hand-picked destinations on six continents", decimals: 0 };
  const sinceStat = stats[3] ?? { value: 2012, suffix: "", label: "Planning trips since", decimals: 0 };

  return (
    <section className="py-16 md:py-28">
      <div className="mx-auto max-w-page px-5 md:px-8">
        {/* Top Two-Column Intro */}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-lagoon/15 px-3.5 py-1.5 text-xs font-semibold text-fjord">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Why travel with us
            </span>
            <h2
              className="mt-5 text-[32px] font-medium leading-[1.08] tracking-tight text-ink md:text-[46px]"
              style={{ fontFamily: 'Helvetica, "Helvetica Neue", Arial, sans-serif' }}
            >
              Journeys shaped around how you travel
            </h2>
          </div>

          <div className="lg:col-span-6 lg:pt-4">
            <p className="max-w-xl text-base leading-relaxed text-slate md:text-lg">
              We are a small team of travel designers who have hiked, dived and
              wandered the places we plan. You tell us how you like to travel,
              we handle the routes, the stays and every detail in between.
            </p>
            <div className="mt-6">
              <Link
                href="/about"
                className="inline-flex min-h-[48px] items-center overflow-hidden rounded-2xl bg-ink text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="px-5 py-3">Our story</span>
                <span className="flex h-12 items-center border-l border-dashed border-white/25 px-4 text-white">
                  <Plane className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom 4-Card Bento Row */}
        <div
          ref={gridRef}
          className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          style={{ fontFamily: 'Helvetica, "Helvetica Neue", Arial, sans-serif' }}
        >
          {/* Card 1: Photo + "Planning trips since 2012" pill */}
          <div className="relative min-h-[260px] overflow-hidden rounded-3xl bg-mist sm:min-h-[290px]">
            <Image
              src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=80"
              alt="Travel designers planning routes over paper maps"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(11,31,42,0) 55%, rgba(11,31,42,0.55) 100%)",
              }}
            />
            <div className="absolute bottom-4 left-4 right-4 z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-ink/50 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-sun" aria-hidden="true" />
                {sinceStat.label} {sinceStat.value}
                {sinceStat.suffix}
              </span>
            </div>
          </div>

          {/* Card 2: Travelers Hosted (White) */}
          <div className="flex min-h-[260px] flex-col justify-between rounded-3xl border border-line bg-paper p-6 sm:min-h-[290px]">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-lagoon/15 text-fjord">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <div>
              <div className="mb-5 border-t border-dotted border-line" />
              <p className="text-4xl font-semibold tracking-tight text-ink">
                <CountUp
                  target={travelersStat.value}
                  decimals={travelersStat.decimals}
                  suffix={travelersStat.suffix}
                  active={inView}
                />
              </p>
              <p className="mt-2 text-sm leading-snug text-slate">
                {travelersStat.label}
              </p>
            </div>
          </div>

          {/* Card 3: Curated Destinations (#2739FF Highlight) */}
          <div className="flex min-h-[260px] flex-col justify-between rounded-3xl bg-[#2739FF] p-6 text-white sm:min-h-[290px]">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white">
                <Globe className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <div>
              <div className="mb-5 border-t border-dotted border-white/30" />
              <p className="text-4xl font-semibold tracking-tight text-white">
                <CountUp
                  target={destStat.value}
                  decimals={destStat.decimals}
                  suffix={destStat.suffix}
                  active={inView}
                />
              </p>
              <p className="mt-2 text-sm leading-snug text-white/85">
                {destStat.label}
              </p>
            </div>
          </div>

          {/* Card 4: Rating (White) */}
          <div className="flex min-h-[260px] flex-col justify-between rounded-3xl border border-line bg-paper p-6 sm:min-h-[290px]">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-lagoon/15 text-fjord">
                <Star className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <div>
              <div className="mb-5 border-t border-dotted border-line" />
              <p className="text-4xl font-semibold tracking-tight text-ink">
                <CountUp
                  target={ratingStat.value}
                  decimals={ratingStat.decimals}
                  suffix={ratingStat.suffix}
                  active={inView}
                />
              </p>
              <p className="mt-2 text-sm leading-snug text-slate">
                {ratingStat.label}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
