"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, Instagram, Youtube, Facebook } from "lucide-react";
import { Newsletter } from "./Newsletter";
import type { SiteContact, SiteSocials } from "@/types/database";

const DEFAULT_CONTACT: SiteContact = {
  email: "hello@favleisuretravel.com",
  phone: "+1 (503) 555-0194",
  city: "Portland, Oregon",
  map_url: "https://maps.google.com/?q=Portland,OR",
  promise: "We reply within one working day with ideas, timings and an honest price.",
};

function PinPlaneMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 2C10.059 2 2 10.059 2 20c0 12.2 18 22 18 22s18-9.8 18-22C38 10.059 29.941 2 20 2Z"
        fill="#14506B"
      />
      <circle cx="20" cy="19" r="9" fill="#FFFFFF" />
      <path
        d="M24.2 14.8l-2.6 7.4-1.5-2.8-2.9-1.5 7-3.1Z"
        fill="#3FA7A3"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer({
  brandName = "FavLeisure Travel",
  tagline = "Tailor-made journeys and small group tours, planned by travel designers who have been there first.",
  contact = DEFAULT_CONTACT,
  socials = {},
}: {
  brandName?: string;
  tagline?: string;
  contact?: SiteContact;
  socials?: SiteSocials;
}) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const socialItems = [
    {
      key: "instagram",
      label: "Instagram",
      url: socials.instagram,
      icon: <Instagram className="h-4 w-4" aria-hidden="true" />,
    },
    {
      key: "facebook",
      label: "Facebook",
      url: socials.facebook,
      icon: <Facebook className="h-4 w-4" aria-hidden="true" />,
    },
    {
      key: "youtube",
      label: "YouTube",
      url: socials.youtube,
      icon: <Youtube className="h-4 w-4" aria-hidden="true" />,
    },
    {
      key: "x",
      label: "X",
      url: socials.x,
      icon: <XIcon />,
    },
  ].filter((s) => Boolean(s.url && s.url.trim().length > 0));

  const telHref = `tel:${contact.phone.replace(/[^+\d]/g, "")}`;

  return (
    <footer className="border-t border-line bg-paper text-ink">
      <div className="mx-auto max-w-page px-5 pb-10 pt-16 md:px-8 md:pt-20">
        {/* Top Row */}
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5 text-ink">
              <PinPlaneMark className="h-7 w-7 shrink-0" />
              <span className="font-display text-2xl font-semibold tracking-tight">
                {brandName}
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-relaxed text-slate">{tagline}</p>

            {socialItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5">
                {socialItems.map((s) => (
                  <a
                    key={s.key}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:border-fjord hover:text-fjord"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            )}

            <div className="pt-2">
              <Newsletter variant="light" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-sans text-sm font-semibold text-ink">Explore</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate">
                <li>
                  <Link href="/destinations" className="transition-colors hover:text-fjord">
                    Destinations
                  </Link>
                </li>
                <li>
                  <Link href="/tours" className="transition-colors hover:text-fjord">
                    Tours
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="transition-colors hover:text-fjord">
                    Travel Journal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-ink">Company</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate">
                <li>
                  <Link href="/" className="transition-colors hover:text-fjord">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition-colors hover:text-fjord">
                    About us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition-colors hover:text-fjord">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="transition-colors hover:text-fjord">
                    CMS login
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-sans text-sm font-semibold text-ink">
                Get in touch
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate">
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="whitespace-nowrap transition-colors hover:text-fjord"
                  >
                    {contact.email}
                  </a>
                </li>
                <li>
                  <a href={telHref} className="transition-colors hover:text-fjord">
                    {contact.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={contact.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-fjord"
                  >
                    {contact.city}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Center Faded Brand Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none my-12 flex select-none items-center justify-center gap-4 overflow-hidden opacity-[0.12] sm:my-16 sm:gap-6"
          style={{
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,1) 30%, rgba(0,0,0,0.2) 100%)",
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,1) 30%, rgba(0,0,0,0.2) 100%)",
          }}
        >
          <PinPlaneMark className="h-14 w-14 shrink-0 sm:h-24 sm:w-24 md:h-28 md:w-28 lg:h-32 lg:w-32" />
          <span className="whitespace-nowrap font-display text-4xl font-bold leading-none tracking-[-0.03em] text-ink sm:text-6xl md:text-8xl lg:text-[104px]">
            {brandName}
          </span>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-line pt-7 text-xs text-slate sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>Made for curious travelers</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-paper px-4 text-xs font-semibold text-ink transition-colors hover:bg-mist"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
