import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import type { Destination } from "@/types/database";

export function DestinationCard({
  destination,
  className,
  large = false,
}: {
  destination: Destination;
  className?: string;
  large?: boolean;
}) {
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className={cn(
        "group relative flex w-full min-w-0 flex-col justify-end overflow-hidden rounded-3xl bg-ink text-white",
        large
          ? "min-h-[380px] sm:min-h-[440px] lg:min-h-[540px]"
          : "min-h-[320px] sm:min-h-[340px]",
        className
      )}
    >
      {destination.hero_image && (
        <Image
          src={destination.hero_image}
          alt={destination.hero_alt || destination.name}
          fill
          sizes={
            large
              ? "(max-width: 1024px) 100vw, 50vw"
              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          }
          className="object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.04]"
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(11,31,42,0.08) 25%, rgba(11,31,42,0.84) 100%)",
        }}
      />

      <div className="relative z-10 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-white/85">
          <span className="truncate">
            {destination.region}
            {destination.country ? ` · ${destination.country}` : ""}
          </span>
          {destination.from_price != null && (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-white/15 px-3 py-1 backdrop-blur-sm">
              From {formatCurrency(destination.from_price)}
            </span>
          )}
        </div>

        <h3
          className={cn(
            "mt-2 font-display font-medium leading-tight text-white",
            large ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
          )}
        >
          {destination.name}
        </h3>
        {destination.tagline && (
          <p className="mt-1.5 line-clamp-2 text-sm text-white/85">
            {destination.tagline}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/15 pt-3.5 text-xs font-medium text-white/85">
          <span className="truncate">
            {destination.duration_days ? `${destination.duration_days} days` : ""}
            {destination.duration_days && destination.trip_type ? " · " : ""}
            {destination.trip_type || ""}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-white">
            Explore
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
