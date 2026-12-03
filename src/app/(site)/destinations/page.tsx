import React, { Suspense } from "react";
import { DestinationsBrowser } from "@/components/site/DestinationsBrowser";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPublishedDestinations, getSiteSettings } from "@/lib/queries/public";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    title: "Destinations",
    description:
      "Explore our curated small-group travel regions across Europe, Patagonia, the South Pacific, Norway, and Japan.",
    path: "/destinations",
    defaults: settings.seo_defaults,
  });
}

export default async function DestinationsPage() {
  const destinations = await getPublishedDestinations();

  return (
    <>
      <PageHero
        badge="Destinations"
        title="Find the place that feels like your next story"
        description="Every region on our list is one we know by heart—chosen for quiet trails, independent stays, and local hosts who open doors."
        imageUrl="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80"
        imageAlt="Turquoise coastal bay and winding shoreline road"
      />

      <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Destinations" }]}
        />

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-[420px]" />
              <Skeleton className="h-[420px]" />
              <Skeleton className="h-[420px]" />
            </div>
          }
        >
          <DestinationsBrowser destinations={destinations} />
        </Suspense>
      </div>
    </>
  );
}
