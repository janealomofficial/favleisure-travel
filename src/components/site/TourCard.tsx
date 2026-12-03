import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, Star, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import type { Tour } from "@/types/database";

export function TourCard({ tour }: { tour: Tour }) {
  return (
    <Link
      href={`/tours/${tour.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-paper transition-colors hover:border-fjord/40"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-mist">
        {tour.hero_image && (
          <Image
            src={tour.hero_image}
            alt={tour.hero_alt || tour.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.04]"
          />
        )}
        {tour.category && (
          <div className="absolute left-4 top-4">
            <Badge variant="neutral" className="bg-paper/95 backdrop-blur-sm">
              {tour.category}
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-2 text-xs text-slate">
          <span>{tour.destination?.name || "Small group tour"}</span>
          {tour.rating != null && (
            <span className="inline-flex items-center gap-1 font-semibold text-ink">
              <Star className="h-3.5 w-3.5 fill-sun text-sun" aria-hidden="true" />
              {Number(tour.rating).toFixed(1)}
              {tour.review_count > 0 && (
                <span className="font-normal text-slate">({tour.review_count})</span>
              )}
            </span>
          )}
        </div>

        <h3 className="mt-2 font-sans text-xl font-semibold leading-snug text-ink group-hover:text-fjord">
          {tour.title}
        </h3>

        {tour.summary && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate">
            {tour.summary}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-xs font-medium text-slate">
          <div className="flex items-center gap-3">
            {tour.duration_days != null && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-fjord" aria-hidden="true" />
                {tour.duration_days} days
              </span>
            )}
            {tour.max_group_size != null && (
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-fjord" aria-hidden="true" />
                Max {tour.max_group_size}
              </span>
            )}
          </div>

          {tour.price_from != null && (
            <span className="text-sm font-semibold text-ink">
              From {formatCurrency(tour.price_from, tour.currency)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
