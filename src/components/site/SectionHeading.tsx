import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  description,
  linkLabel,
  linkHref,
  className,
}: {
  title: string;
  description?: string;
  linkLabel?: string;
  linkHref?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="max-w-[68ch]">
        <h2 className="font-display text-[30px] font-medium leading-[1.12] tracking-tight text-ink md:text-[44px]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-base leading-relaxed text-slate md:text-lg">
            {description}
          </p>
        )}
      </div>
      {linkLabel && linkHref && (
        <Link
          href={linkHref}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 text-sm font-semibold text-fjord transition-colors hover:text-ink"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
