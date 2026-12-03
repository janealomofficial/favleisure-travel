import React from "react";
import Image from "next/image";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { PageHero } from "@/components/site/PageHero";
import { StatsRow } from "@/components/site/StatsRow";
import { getSiteSettings } from "@/lib/queries/public";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    title: "About Us",
    description: settings.about.intro,
    path: "/about",
    defaults: settings.seo_defaults,
  });
}

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const { about, stats } = settings;

  return (
    <>
      <PageHero
        badge="About us"
        title={about.headline}
        description={about.intro}
        imageUrl="https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1920&q=80"
        imageAlt="Compass and topographic travel map on a wooden desk"
      />

      <div className="pb-20 pt-14 md:pb-28 md:pt-20">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

          <div className="mt-4 grid gap-10 lg:grid-cols-12">
            <div className="space-y-5 text-base leading-relaxed text-slate lg:col-span-6">
              {about.story_paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-mist lg:col-span-6">
              <Image
                src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1400&q=80"
                alt="Travel route planning desk with maps and notebooks"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="mt-14">
            <StatsRow stats={stats} />
          </div>

          {about.values.length > 0 && (
            <section className="mt-20">
              <h2 className="font-display text-3xl font-medium text-ink">
                How we design every trip
              </h2>
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {about.values.map((val, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl border border-line bg-mist p-7"
                  >
                    <h3 className="font-sans text-lg font-semibold text-ink">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {about.team.length > 0 && (
            <section className="mt-20">
              <h2 className="font-display text-3xl font-medium text-ink">
                The route designers
              </h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {about.team.map((member, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl border border-line bg-paper p-6"
                  >
                    <div className="flex items-center gap-4">
                      <Image
                        src={member.avatar_url}
                        alt={member.name}
                        width={64}
                        height={64}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="font-sans text-lg font-semibold text-ink">
                          {member.name}
                        </h3>
                        <p className="text-xs font-medium text-fjord">
                          {member.role}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate">
                      {member.bio}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="mt-20 rounded-3xl bg-ink p-8 text-white sm:p-12">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <h2 className="font-display text-3xl font-medium">
                  Ready to start sketching your route?
                </h2>
                <p className="mt-2 text-sm text-white/80">
                  Tell us when and how you like to travel. We reply within one working day.
                </p>
              </div>
              <Button href="/contact" variant="light" size="lg">
                Plan your trip
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
