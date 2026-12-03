"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { StatItem } from "@/types/database";

function AnimatedNumber({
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

export function StatsRow({ stats }: { stats: StatItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-paper p-5 shadow-float sm:grid-cols-4 sm:gap-6 sm:p-6"
    >
      {stats.map((stat, idx) => (
        <div key={idx} className="space-y-1">
          <p className="font-display text-2xl font-medium text-ink sm:text-3xl">
            <AnimatedNumber
              target={stat.value}
              decimals={stat.decimals}
              suffix={stat.suffix}
              active={inView}
            />
          </p>
          <p className="text-xs font-medium text-slate sm:text-sm">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}
