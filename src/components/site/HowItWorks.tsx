"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { HowItWorksStep } from "@/types/database";

export function HowItWorks({ steps }: { steps: HowItWorksStep[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (steps.length === 0) return null;
  const current = steps[activeIdx] ?? steps[0];

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Left: Step List */}
      <div className="space-y-4 lg:col-span-6">
        {steps.map((step, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={step.number}
              type="button"
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => setActiveIdx(idx)}
              className={cn(
                "w-full rounded-2xl border p-6 text-left transition-colors duration-200",
                isActive
                  ? "border-fjord bg-paper shadow-sm"
                  : "border-line bg-paper/60 hover:bg-paper"
              )}
            >
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    "font-display text-xl font-medium",
                    isActive ? "text-fjord" : "text-slate"
                  )}
                >
                  {step.number}
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate">
                    {step.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}

        <div className="pt-4">
          <Button href="/contact" size="lg">
            Start planning
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Right: Sticky Photo */}
      <div className="lg:sticky lg:top-28 lg:col-span-6">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-mist lg:aspect-[4/4.5]">
          {steps.map((step, idx) => (
            <Image
              key={step.number}
              src={step.image_url}
              alt={step.image_alt || step.title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={cn(
                "object-cover transition-opacity duration-[400ms]",
                idx === activeIdx ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
          <div
            className="absolute inset-x-0 bottom-0 p-6 text-white"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,31,42,0) 0%, rgba(11,31,42,0.75) 100%)",
            }}
          >
            <p className="text-xs font-semibold text-sun">Step {current.number}</p>
            <p className="mt-1 font-display text-xl font-medium">
              {current.title}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
