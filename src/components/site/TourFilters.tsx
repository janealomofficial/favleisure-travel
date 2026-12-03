"use client";

import React, { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { TourCard } from "./TourCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Tour } from "@/types/database";

export function TourFilters({ tours }: { tours: Tour[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const category = searchParams.get("category") || "All";
  const duration = searchParams.get("duration") || "all";
  const maxPrice = searchParams.get("price") || "all";
  const sort = searchParams.get("sort") || "popular";

  const categories = useMemo(() => {
    const set = new Set<string>();
    tours.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return ["All", ...Array.from(set)];
  }, [tours]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === "All" || value === "all" || (key === "sort" && value === "popular")) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const resetAll = () => {
    router.replace(pathname, { scroll: false });
  };

  const filtered = useMemo(() => {
    const list = tours.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (duration === "short" && (t.duration_days ?? 0) > 7) return false;
      if (duration === "long" && (t.duration_days ?? 0) < 8) return false;
      if (maxPrice === "under2500" && (t.price_from ?? 0) >= 2500) return false;
      if (maxPrice === "2500plus" && (t.price_from ?? 0) < 2500) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "price-asc") return (a.price_from ?? 0) - (b.price_from ?? 0);
      if (sort === "price-desc") return (b.price_from ?? 0) - (a.price_from ?? 0);
      if (sort === "duration") return (a.duration_days ?? 0) - (b.duration_days ?? 0);
      // popular
      if (a.is_popular !== b.is_popular) return a.is_popular ? -1 : 1;
      return a.sort_order - b.sort_order;
    });
  }, [tours, category, duration, maxPrice, sort]);

  const filterControls = (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => updateParam("category", cat)}
              className={cn(
                "min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors",
                active
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-paper text-ink hover:bg-mist"
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="filter-duration" className="block text-xs font-semibold text-slate">
            Duration
          </label>
          <select
            id="filter-duration"
            value={duration}
            onChange={(e) => updateParam("duration", e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-3.5 text-sm text-ink"
          >
            <option value="all">Any length</option>
            <option value="short">Up to 7 days</option>
            <option value="long">8+ days</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-price" className="block text-xs font-semibold text-slate">
            Price range
          </label>
          <select
            id="filter-price"
            value={maxPrice}
            onChange={(e) => updateParam("price", e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-3.5 text-sm text-ink"
          >
            <option value="all">Any budget</option>
            <option value="under2500">Under $2,500</option>
            <option value="2500plus">$2,500+</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="block text-xs font-semibold text-slate">
            Sort by
          </label>
          <select
            id="filter-sort"
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-3.5 text-sm text-ink"
          >
            <option value="popular">Most popular</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="duration">Duration: shortest first</option>
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Mobile Filter Trigger */}
      <div className="mb-6 flex items-center justify-between gap-4 sm:hidden">
        <p className="text-sm font-medium text-slate">
          {filtered.length} {filtered.length === 1 ? "tour" : "tours"}
        </p>
        <Button
          variant="outline"
          size="md"
          onClick={() => setMobileSheetOpen(true)}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters
        </Button>
      </div>

      {/* Desktop / Tablet Filters */}
      <div className="mb-8 hidden rounded-3xl border border-line bg-mist p-6 sm:block">
        {filterControls}
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
          <p className="text-slate">
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of{" "}
            {tours.length} tours
          </p>
          {(category !== "All" || duration !== "all" || maxPrice !== "all" || sort !== "popular") && (
            <button
              type="button"
              onClick={resetAll}
              className="font-semibold text-fjord hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet */}
      {mobileSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tour filters"
          className="fixed inset-0 z-50 flex flex-col justify-end bg-ink/50 sm:hidden"
        >
          <div className="max-h-[85vh] overflow-y-auto rounded-t-3xl bg-paper p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-medium text-ink">
                Filter tours
              </h2>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close filters"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {filterControls}
            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={resetAll}>
                Reset
              </Button>
              <Button className="flex-1" onClick={() => setMobileSheetOpen(false)}>
                Show {filtered.length} tours
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-mist p-12 text-center">
          <h3 className="font-display text-2xl font-medium text-ink">
            No tours match these filters
          </h3>
          <p className="mt-2 text-sm text-slate">
            Try widening your duration or budget range to see more departures.
          </p>
          <Button onClick={resetAll} variant="outline" className="mt-6">
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      )}
    </div>
  );
}
