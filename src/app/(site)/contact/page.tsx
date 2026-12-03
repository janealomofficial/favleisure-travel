import React from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { InquiryForm } from "@/components/site/InquiryForm";
import { PageHero } from "@/components/site/PageHero";
import {
  getPublishedDestinations,
  getPublishedTours,
  getSiteSettings,
} from "@/lib/queries/public";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    title: "Plan Your Trip",
    description: settings.contact.promise,
    path: "/contact",
    defaults: settings.seo_defaults,
  });
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: { tour?: string; destination?: string };
}) {
  const [settings, destinations, tours] = await Promise.all([
    getSiteSettings(),
    getPublishedDestinations(),
    getPublishedTours(),
  ]);

  const matchedDest = searchParams.destination
    ? destinations.find((d) => d.slug === searchParams.destination)
    : undefined;
  const matchedTour = searchParams.tour
    ? tours.find((t) => t.slug === searchParams.tour)
    : undefined;

  const { contact } = settings;
  const telHref = `tel:${contact.phone.replace(/[^+\d]/g, "")}`;

  return (
    <>
      <PageHero
        badge="Plan your trip"
        title="Start with a conversation"
        description={contact.promise}
        imageUrl="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80"
        imageAlt="Morning light across sunlit mountain ridges"
      />

      <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Plan your trip" }]}
        />

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-medium text-ink">
              Tell us how you like to travel
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate">
              {contact.promise}
            </p>

            <div className="mt-8 space-y-5 rounded-3xl border border-line bg-mist p-6 sm:p-8">
              <h3 className="font-sans text-base font-semibold text-ink">
                Direct contact
              </h3>
              <ul className="space-y-4 text-sm text-ink">
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex items-center gap-3 hover:text-fjord"
                  >
                    <Mail className="h-4 w-4 text-fjord" aria-hidden="true" />
                    <span>{contact.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-3 hover:text-fjord"
                  >
                    <Phone className="h-4 w-4 text-fjord" aria-hidden="true" />
                    <span>{contact.phone}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={contact.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 hover:text-fjord"
                  >
                    <MapPin className="h-4 w-4 text-fjord" aria-hidden="true" />
                    <span>{contact.city} (view map)</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-paper p-6 shadow-float sm:p-8 lg:col-span-7">
            <InquiryForm
              type={matchedTour ? "book_tour" : "plan_trip"}
              destinations={destinations.map((d) => ({
                id: d.id,
                name: d.name,
                slug: d.slug,
              }))}
              tours={tours.map((t) => ({
                id: t.id,
                title: t.title,
                slug: t.slug,
              }))}
              defaultDestinationId={
                matchedDest?.id ?? matchedTour?.destination_id ?? ""
              }
              defaultTourId={matchedTour?.id ?? ""}
            />
          </div>
        </div>
      </div>
    </>
  );
}
