import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Plane } from "lucide-react";
import { HeroSlider } from "@/components/site/HeroSlider";
import { WhyTravelSection } from "@/components/site/WhyTravelSection";
import { DestinationCard } from "@/components/site/DestinationCard";
import { PopularToursSection } from "@/components/site/PopularToursSection";
import { MomentsVideo } from "@/components/site/MomentsVideo";
import { HowItWorks } from "@/components/site/HowItWorks";
import { ReviewsMarquee } from "@/components/site/ReviewsMarquee";
import { PostCard } from "@/components/site/PostCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import {
  getFeaturedDestinations,
  getPopularTours,
  getPublishedPosts,
  getSiteSettings,
  getVisibleTestimonials,
} from "@/lib/queries/public";
import {
  buildMetadata,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    path: "/",
    defaults: settings.seo_defaults,
  });
}

export default async function HomePage() {
  const [settings, destinations, popularTours, testimonials, latestPosts] =
    await Promise.all([
      getSiteSettings(),
      getFeaturedDestinations(5),
      getPopularTours(4),
      getVisibleTestimonials(),
      getPublishedPosts(4),
    ]);

  const [firstDestination, ...restDestinations] = destinations;
  const [featuredPost, ...compactPosts] = latestPosts;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            buildOrganizationJsonLd(settings.seo_defaults.brand_name),
            buildWebSiteJsonLd(settings.seo_defaults.brand_name),
          ]),
        }}
      />

      {/* 1. Hero Slider */}
      <HeroSlider
        slides={settings.hero_slides}
        brandName={settings.seo_defaults.brand_name}
      />

      {/* 2. Why travel with us */}
      <WhyTravelSection stats={settings.stats} />

      {/* 3. Destinations (asymmetric grid of 5) */}
      <section className="bg-mist py-16 md:py-28">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <SectionHeading
            title="Places we return to"
            description="Five regions we know intimately—each with local hosts, quiet trails, and small-group departures."
            linkLabel="All destinations"
            linkHref="/destinations"
          />

          {destinations.length > 0 && (
            <div className="grid gap-5 lg:grid-cols-12">
              {firstDestination && (
                <div className="min-w-0 lg:col-span-6">
                  <DestinationCard
                    destination={firstDestination}
                    large
                    className="h-full"
                  />
                </div>
              )}
              <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-6">
                {restDestinations.slice(0, 4).map((dest) => (
                  <DestinationCard key={dest.id} destination={dest} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Popular Tours */}
      <section className="py-16 md:py-28">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <SectionHeading
            title="Popular small-group tours"
            description="Thoughtfully paced itineraries with clear pricing, handpicked stays, and room for 6 to 12 travelers."
            linkLabel="View all tours"
            linkHref="/tours"
          />
          <PopularToursSection tours={popularTours} />
        </div>
      </section>

      {/* 5. Travel Moments */}
      <section className="bg-mist py-16 md:py-28">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <SectionHeading
            title="Click to catch a moment"
            description="Travel is made of small, unscripted frames. Tap the scene below to snap a keepsake polaroid."
          />
          <MomentsVideo />
        </div>
      </section>

      {/* 6. How It Works */}
      <section className="py-16 md:py-28">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <SectionHeading
            title="How planning with us works"
            description="Four calm steps from your first idea to landing on the ground."
          />
          <HowItWorks steps={settings.steps} />
        </div>
      </section>

      {/* 7. Reviews Marquee */}
      <section className="bg-mist py-16 md:py-28">
        <ReviewsMarquee testimonials={testimonials} />
      </section>

      {/* 8. Travel Journal */}
      <section className="py-16 md:py-28">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <SectionHeading
            title="From the travel journal"
            description="Field notes, packing checklists, and honest dispatches from our route designers."
            linkLabel="Read the journal"
            linkHref="/blog"
          />

          {latestPosts.length > 0 && (
            <div className="space-y-6">
              {featuredPost && <PostCard post={featuredPost} featured />}
              {compactPosts.length > 0 && (
                <div className="grid gap-6 md:grid-cols-3">
                  {compactPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-ink text-white">
            <Image
              src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1800&q=80"
              alt="Traveler overlooking a sunlit alpine lake and coastal mountains"
              fill
              sizes="(max-width: 1240px) 100vw, 1240px"
              className="object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(11,31,42,0.9) 0%, rgba(11,31,42,0.68) 48%, rgba(11,31,42,0.12) 100%)",
              }}
            />

            <div className="relative z-10 max-w-xl p-8 sm:p-14 md:p-16">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Plan your trip
              </span>

              <h2 className="mt-5 font-display text-[32px] font-medium leading-[1.08] tracking-tight md:text-[48px]">
                Your next trip starts with a conversation
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-white/85 md:text-base">
                Tell us where you dream of going. We reply within one working
                day with ideas, timings and an honest price.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex min-h-[48px] items-center overflow-hidden rounded-2xl bg-white text-sm font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span className="px-5 py-3">Plan your trip</span>
                  <span className="flex h-12 items-center border-l border-dashed border-line px-4 text-fjord">
                    <Plane className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  href="/tours"
                  className="inline-flex min-h-[48px] items-center overflow-hidden rounded-2xl bg-ink text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span className="px-5 py-3">Browse tours</span>
                  <span className="flex h-12 items-center border-l border-dashed border-white/25 px-4 text-white">
                    <Plane className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
