"use client";

import React, { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { PostCard } from "./PostCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { BlogCategory, Post } from "@/types/database";

const PER_PAGE = 9;

export function BlogBrowser({
  posts,
  categories,
}: {
  posts: Post[];
  categories: BlogCategory[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const category = searchParams.get("category") || "all";
  const authorFilter = searchParams.get("author") || "";
  const query = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== "page") next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const resetAll = () => {
    router.replace(pathname, { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== "all" && p.category?.slug !== category) return false;
      if (authorFilter && p.author?.name !== authorFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.excerpt ?? ""} ${(p.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, category, authorFilter, query]);

  const showFeatured =
    page === 1 && category === "all" && !authorFilter && !query && filtered.length > 0;

  const featuredPost = showFeatured
    ? filtered.find((p) => p.is_featured) ?? filtered[0]
    : null;
  const listPosts = featuredPost
    ? filtered.filter((p) => p.id !== featuredPost.id)
    : filtered;

  const totalPages = Math.max(1, Math.ceil(listPosts.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = listPosts.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  return (
    <div>
      {featuredPost && (
        <div className="mb-12">
          <PostCard post={featuredPost} featured />
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-line bg-mist p-5 md:flex-row md:items-center md:justify-between md:p-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateParam("category", "all")}
            className={cn(
              "min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors",
              category === "all"
                ? "border-ink bg-ink text-white"
                : "border-line bg-paper text-ink hover:bg-mist"
            )}
          >
            All stories
          </button>
          {categories.map((cat) => {
            const active = category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam("category", cat.slug)}
                className={cn(
                  "min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors",
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-paper text-ink hover:bg-mist"
                )}
              >
                {cat.name}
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
            onChange={(e) => updateParam("q", e.target.value)}
            placeholder="Search journal..."
            aria-label="Search journal articles"
            className="min-h-[44px] w-full rounded-full border border-line bg-paper pl-10 pr-10 text-sm text-ink placeholder:text-slate focus:border-fjord focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateParam("q", "")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate hover:bg-mist hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {authorFilter && (
        <div className="mb-6 flex items-center gap-3 text-sm text-slate">
          <span>
            Showing articles by <strong className="text-ink">{authorFilter}</strong>
          </span>
          <button
            type="button"
            onClick={() => updateParam("author", "")}
            className="font-semibold text-fjord hover:underline"
          >
            Clear author filter
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-mist p-12 text-center">
          <h2 className="font-display text-2xl font-medium text-ink">
            No articles match your search
          </h2>
          <p className="mt-2 text-sm text-slate">
            Reset the category or search keywords to browse all field notes.
          </p>
          <Button onClick={resetAll} variant="outline" className="mt-6">
            Reset filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-3">
            {pageItems.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-12 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => updateParam("page", String(safePage - 1))}
                aria-label="Previous page"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper text-ink hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => updateParam("page", String(num))}
                  aria-current={num === safePage ? "page" : undefined}
                  className={cn(
                    "inline-flex h-11 min-w-[44px] items-center justify-center rounded-full border px-3 text-sm font-semibold transition-colors",
                    num === safePage
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-paper text-ink hover:bg-mist"
                  )}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => updateParam("page", String(safePage + 1))}
                aria-label="Next page"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper text-ink hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
