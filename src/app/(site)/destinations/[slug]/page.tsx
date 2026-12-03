import React from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, Compass, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Gallery } from "@/components/site/Gallery";
import { TourCard } from "@/components/site/TourCard";
import { PostCard } from "@/components/site/PostCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import {
  getDestinationBySlug,
  getPostsByDestination,
  getPublishedDestinations,
  getSiteSettings,
  getToursByDestination,
} from "@/lib/queries/public";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { formatCurrency } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  const destinations = await getPublishedDestinations();
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const [dest, settings] = await Promise.all([
    getDestinationBySlug(params.slug),
    getSiteSettings(),
  ]);
  if (!dest) return {};
  return buildMetadata({
    title: dest.seo_title || dest.name,
    description: dest.seo_description || dest.summary,
    path: `/destinations/${dest.slug}`,
    image: dest.hero_image,
    defaults: settings.seo_defaults,
  });
}

function renderDescriptionText(description: Record<string, unknown> | null): string[] {
  if (!description || !Array.isArray(description.content)) return [];
  const paragraphs: string[] = [];
  for (const node of description.content as Array<{
    type?: string;
    content?: Array<{ text?: string }>;
  }>) {
    if (node.type === "paragraph" && Array.isArray(node.content)) {
      const text = node.content.map((c) => c.text || "").join("");
      if (text.trim()) paragraphs.push(text);
    }
  }
  return paragraphs;
}

export default async function DestinationDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const dest = await getDestinationBySlug(params.slug);
  if (!dest) notFound();

  const [tours, posts] = await Promise.all([
    getToursByDestination(dest.id),
    getPostsByDestination(dest.id, 3),
  ]);

  const paragraphs = renderDescriptionText(dest.description);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Destinations", path: "/destinations" },
    { name: dest.name, path: `/destinations/${dest.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Hero */}
      <section className="relative flex min-h-[64vh] items-end bg-ink text-white">
        {dest.hero_image && (
          <Image
            src={dest.hero_image}
            alt={dest.hero_alt || dest.name}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,31,42,0.4) 0%, rgba(11,31,42,0.82) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto w-full max-w-page px-5 pb-12 pt-32 md:px-8 md:pb-16">
          <p className="text-sm font-medium text-white/85">
            {dest.region}
            {dest.country ? ` · ${dest.country}` : ""}
          </p>
          <h1 className="mt-2 font-display text-[40px] font-medium leading-[1.06] md:text-[64px]">
            {dest.name}
          </h1>
          {dest.tagline && (
            <p className="mt-3 max-w-2xl text-base text-white/90 md:text-xl">
              {dest.tagline}
            </p>
          )}
        </div>
      </section>

      {/* Overview & Facts */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Destinations", href: "/destinations" },
              { label: dest.name },
            ]}
          />

          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <h2 className="font-display text-3xl font-medium text-ink">
                Why we go to {dest.name}
              </h2>
              {dest.summary && (
                <p className="text-lg leading-relaxed text-ink">{dest.summary}</p>
              )}
              {paragraphs.map((p, i) => (
                <p key={i} className="text-base leading-relaxed text-slate">
                  {p}
                </p>
              ))}
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-line bg-mist p-6 sm:p-8">
                <h3 className="font-sans text-lg font-semibold text-ink">
                  At a glance
                </h3>
                <dl className="mt-5 space-y-4 text-sm">
                  {dest.best_time && (
                    <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
                      <dt className="inline-flex items-center gap-2 text-slate">
                        <Calendar className="h-4 w-4 text-fjord" aria-hidden="true" />
                        Best time to go
                      </dt>
                      <dd className="font-semibold text-ink">{dest.best_time}</dd>
                    </div>
                  )}
                  {dest.duration_days != null && (
                    <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
                      <dt className="inline-flex items-center gap-2 text-slate">
                        <Compass className="h-4 w-4 text-fjord" aria-hidden="true" />
                        Typical length
                      </dt>
                      <dd className="font-semibold text-ink">
                        {dest.duration_days} days
                      </dd>
                    </div>
                  )}
                  {dest.country && (
                    <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
                      <dt className="inline-flex items-center gap-2 text-slate">
                        <MapPin className="h-4 w-4 text-fjord" aria-hidden="true" />
                        Country
                      </dt>
                      <dd className="font-semibold text-ink">{dest.country}</dd>
                    </div>
                  )}
                  {dest.from_price != null && (
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-slate">Trips starting from</dt>
                      <dd className="font-semibold text-ink">
                        {formatCurrency(dest.from_price)}
                      </dd>
                    </div>
                  )}
                </dl>

                <Button
                  href={`/contact?destination=${dest.slug}`}
                  size="lg"
                  className="mt-6 w-full"
                >
                  Plan a trip to {dest.name}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      {dest.gallery && dest.gallery.length > 0 && (
        <section className="bg-mist py-16 md:py-24">
          <div className="mx-auto max-w-page px-5 md:px-8">
            <SectionHeading title={`Scenes from ${dest.name}`} />
            <Gallery items={dest.gallery} />
          </div>
        </section>
      )}

      {/* Tours in this destination */}
      {tours.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-page px-5 md:px-8">
            <SectionHeading
              title={`Tours in ${dest.name}`}
              linkLabel="View all tours"
              linkHref="/tours"
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tours.map((tour) => (
                <TourCard key={tour.id} tour={tour} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Blog Posts */}
      {posts.length > 0 && (
        <section className="bg-mist py-16 md:py-24">
          <div className="mx-auto max-w-page px-5 md:px-8">
            <SectionHeading
              title="Stories from the journal"
              linkLabel="Read all articles"
              linkHref="/blog"
            />
            <div className="grid gap-6 md:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
