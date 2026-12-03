"use client";

import React, { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { DestinationCard } from "./DestinationCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Destination } from "@/types/database";

export function DestinationsBrowser({
  destinations,
}: {
  destinations: Destination[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const region = searchParams.get("region") || "All";
  const query = searchParams.get("q") || "";

  const regions = useMemo(() => {
    const set = new Set<string>();
    destinations.forEach((d) => {
      if (d.region) set.add(d.region);
    });
    return ["All", ...Array.from(set)];
  }, [destinations]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === "All") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const reset = () => {
    router.replace(pathname, { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      if (region !== "All" && d.region !== region) return false;
      if (q) {
        const hay = `${d.name} ${d.country ?? ""} ${d.region ?? ""} ${d.tagline ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [destinations, region, query]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-line bg-mist p-5 md:flex-row md:items-center md:justify-between md:p-6">
        <div className="flex flex-wrap gap-2">
          {regions.map((r) => {
            const active = region === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setParam("region", r)}
                className={cn(
                  "min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors",
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-paper text-ink hover:bg-mist"
                )}
              >
                {r}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setParam("q", e.target.value)}
            placeholder="Search destinations..."
            aria-label="Search destinations"
            className="min-h-[44px] w-full rounded-full border border-line bg-paper pl-10 pr-10 text-sm text-ink placeholder:text-slate focus:border-fjord focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setParam("q", "")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate hover:bg-mist hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-mist p-12 text-center">
          <h2 className="font-display text-2xl font-medium text-ink">
            No destinations found
          </h2>
          <p className="mt-2 text-sm text-slate">
            Try clearing your search or switching back to all regions.
          </p>
          <Button onClick={reset} variant="outline" className="mt-6">
            Show all destinations
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}
    </div>
  );
}
