import React from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, Star, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BookingCard } from "@/components/site/BookingCard";
import { Gallery } from "@/components/site/Gallery";
import { Itinerary } from "@/components/site/Itinerary";
import { TourCard } from "@/components/site/TourCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import {
  getPublishedTours,
  getSiteSettings,
  getTourBySlug,
} from "@/lib/queries/public";
import {
  buildBreadcrumbJsonLd,
  buildMetadata,
  buildTourJsonLd,
} from "@/lib/seo";

export const revalidate = 60;

export async function generateStaticParams() {
  const tours = await getPublishedTours();
  return tours.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const [tour, settings] = await Promise.all([
    getTourBySlug(params.slug),
    getSiteSettings(),
  ]);
  if (!tour) return {};
  return buildMetadata({
    title: tour.seo_title || tour.title,
    description: tour.seo_description || tour.summary,
    path: `/tours/${tour.slug}`,
    image: tour.hero_image,
    defaults: settings.seo_defaults,
  });
}

function extractParagraphs(description: Record<string, unknown> | null): string[] {
  if (!description || !Array.isArray(description.content)) return [];
  const out: string[] = [];
  for (const node of description.content as Array<{
    type?: string;
    content?: Array<{ text?: string }>;
    text?: string;
  }>) {
    if (node.type === "paragraph") {
      if (Array.isArray(node.content)) {
        const str = node.content.map((c) => c.text || "").join("");
        if (str.trim()) out.push(str);
      } else if (typeof node.text === "string" && node.text.trim()) {
        out.push(node.text);
      }
    }
  }
  return out;
}

export default async function TourDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const [tour, allTours] = await Promise.all([
    getTourBySlug(params.slug),
    getPublishedTours(),
  ]);
  if (!tour) notFound();

  const relatedTours = allTours
    .filter((t) => t.id !== tour.id)
    .slice(0, 2);
  const paragraphs = extractParagraphs(tour.description);

  const jsonLd = [
    buildTourJsonLd(tour),
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Tours", path: "/tours" },
      { name: tour.title, path: `/tours/${tour.slug}` },
    ]),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="relative flex min-h-[62vh] items-end bg-ink text-white">
        {tour.hero_image && (
          <Image
            src={tour.hero_image}
            alt={tour.hero_alt || tour.title}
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
              "linear-gradient(180deg, rgba(11,31,42,0.4) 0%, rgba(11,31,42,0.84) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto w-full max-w-page px-5 pb-12 pt-32 md:px-8 md:pb-16">
          <div className="flex flex-wrap items-center gap-3">
            {tour.category && <Badge variant="sun">{tour.category}</Badge>}
            {tour.rating != null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                <Star className="h-3.5 w-3.5 fill-sun text-sun" aria-hidden="true" />
                {Number(tour.rating).toFixed(1)}
                {tour.review_count > 0 && ` (${tour.review_count} reviews)`}
              </span>
            )}
          </div>
          <h1 className="mt-4 max-w-3xl font-display text-[36px] font-medium leading-[1.06] md:text-[60px]">
            {tour.title}
          </h1>
          {tour.summary && (
            <p className="mt-4 max-w-2xl text-base text-white/90 md:text-lg">
              {tour.summary}
            </p>
          )}
        </div>
      </section>

      {/* Main Content + Sticky Booking Card */}
      <section className="py-14 pb-28 md:py-20">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Tours", href: "/tours" },
              { label: tour.title },
            ]}
          />

          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="space-y-14 lg:col-span-8">
              {/* About this trip */}
              <div>
                <h2 className="font-display text-3xl font-medium text-ink">
                  About this trip
                </h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-slate">
                  {tour.summary && <p className="text-ink">{tour.summary}</p>}
                  {paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>

              {/* Trip highlights */}
              {tour.highlights.length > 0 && (
                <div>
                  <h2 className="font-display text-3xl font-medium text-ink">
                    Trip highlights
                  </h2>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {tour.highlights.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 rounded-2xl border border-line bg-mist p-4 text-sm text-ink"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-lagoon" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Gallery */}
              {tour.gallery && tour.gallery.length > 0 && (
                <div>
                  <h2 className="mb-5 font-display text-3xl font-medium text-ink">
                    Along the route
                  </h2>
                  <Gallery items={tour.gallery} />
                </div>
              )}

              {/* Day by day itinerary */}
              {tour.itinerary && tour.itinerary.length > 0 && (
                <div>
                  <h2 className="mb-5 font-display text-3xl font-medium text-ink">
                    Day by day
                  </h2>
                  <Itinerary items={tour.itinerary} />
                </div>
              )}

              {/* Included / Not included */}
              {(tour.included.length > 0 || tour.not_included.length > 0) && (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-3xl border border-line bg-paper p-6">
                    <h3 className="font-sans text-lg font-semibold text-ink">
                      What is included
                    </h3>
                    <ul className="mt-4 space-y-3 text-sm text-ink">
                      {tour.included.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-lagoon" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-3xl border border-line bg-mist p-6">
                    <h3 className="font-sans text-lg font-semibold text-ink">
                      Not included
                    </h3>
                    <ul className="mt-4 space-y-3 text-sm text-slate">
                      {tour.not_included.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <X className="mt-0.5 h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Good to know */}
              <div className="rounded-3xl border border-line bg-mist p-6 sm:p-8">
                <h2 className="font-display text-2xl font-medium text-ink">
                  Good to know
                </h2>
                <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                  {tour.difficulty && (
                    <div>
                      <dt className="text-xs font-semibold text-slate">Difficulty</dt>
                      <dd className="mt-1 text-sm font-medium text-ink">{tour.difficulty}</dd>
                    </div>
                  )}
                  {tour.accommodation && (
                    <div>
                      <dt className="text-xs font-semibold text-slate">Accommodation</dt>
                      <dd className="mt-1 text-sm font-medium text-ink">{tour.accommodation}</dd>
                    </div>
                  )}
                  {tour.meeting_point && (
                    <div>
                      <dt className="text-xs font-semibold text-slate">Meeting point</dt>
                      <dd className="mt-1 text-sm font-medium text-ink">{tour.meeting_point}</dd>
                    </div>
                  )}
                  {tour.languages && tour.languages.length > 0 && (
                    <div>
                      <dt className="text-xs font-semibold text-slate">Languages</dt>
                      <dd className="mt-1 text-sm font-medium text-ink">
                        {tour.languages.join(", ")}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            <div className="lg:col-span-4">
              <BookingCard tour={tour} />
            </div>
          </div>
        </div>
      </section>

      {/* You might also like */}
      {relatedTours.length > 0 && (
        <section className="bg-mist py-16 md:py-24">
          <div className="mx-auto max-w-page px-5 md:px-8">
            <SectionHeading
              title="You might also like"
              linkLabel="View all tours"
              linkHref="/tours"
            />
            <div className="grid gap-6 md:grid-cols-2">
              {relatedTours.map((t) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
