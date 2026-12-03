import React, { Suspense } from "react";
import { BlogBrowser } from "@/components/site/BlogBrowser";
import { PageHero } from "@/components/site/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  getBlogCategories,
  getPublishedPosts,
  getSiteSettings,
} from "@/lib/queries/public";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    title: "Travel Journal",
    description:
      "Field notes, slow-travel essays, packing checklists, and local craft stories from our route designers.",
    path: "/blog",
    defaults: settings.seo_defaults,
  });
}

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([
    getPublishedPosts(),
    getBlogCategories(),
  ]);

  return (
    <>
      <PageHero
        badge="Travel journal"
        title="Stories from the road"
        description="Honest field notes, packing advice, and dispatches from the trails and tables we love."
        imageUrl="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80"
        imageAlt="Morning mist over a calm mountain lake with a wooden boat"
      />

      <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Travel journal" }]}
        />

        <Suspense
          fallback={
            <div className="grid gap-6 md:grid-cols-3">
              <Skeleton className="h-[360px]" />
              <Skeleton className="h-[360px]" />
              <Skeleton className="h-[360px]" />
            </div>
          }
        >
          <BlogBrowser posts={posts} categories={categories} />
        </Suspense>
      </div>
    </>
  );
}
