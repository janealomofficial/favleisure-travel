import React, { Suspense } from "react";
import { TourFilters } from "@/components/site/TourFilters";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPublishedTours, getSiteSettings } from "@/lib/queries/public";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    title: "Small-Group Tours",
    description:
      "Browse small-group adventures, island sailing weeks, cultural journeys, and wellness retreats.",
    path: "/tours",
    defaults: settings.seo_defaults,
  });
}

export default async function ToursPage() {
  const tours = await getPublishedTours();

  return (
    <>
      <PageHero
        badge="Tours"
        title="Small-group tours"
        description="Capped at 6 to 12 travelers, led by regional hosts who know the back roads, quiet trailheads, and family-run tables."
        imageUrl="https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=1920&q=80"
        imageAlt="Mountain valley trail leading toward sunlit alpine peaks"
      />

      <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Tours" }]} />

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-[400px]" />
              <Skeleton className="h-[400px]" />
              <Skeleton className="h-[400px]" />
            </div>
          }
        >
          <TourFilters tours={tours} />
        </Suspense>
      </div>
    </>
  );
}
