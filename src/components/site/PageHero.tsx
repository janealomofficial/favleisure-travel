import React from "react";
import Image from "next/image";

export function PageHero({
  badge,
  title,
  description,
  imageUrl,
  imageAlt,
  brandName = "FavLeisure Travel",
}: {
  badge: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  brandName?: string;
}) {
  return (
    <section className="relative flex min-h-[54vh] items-end bg-ink text-white md:min-h-[60vh]">
      <Image
        src={imageUrl}
        alt={imageAlt}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(20,80,107,0.42) 0%, rgba(11,31,42,0.25) 45%, rgba(11,31,42,0.85) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[17%] z-[1] hidden select-none md:block"
      >
        <div className="mx-auto w-full max-w-page overflow-hidden px-5 md:px-8">
          <span className="block whitespace-nowrap text-center font-display text-[8.6vw] font-bold leading-none tracking-[-0.04em] text-white/25 xl:text-[132px]">
            {brandName}
          </span>
        </div>
      </div>
      <div className="relative z-10 mx-auto w-full max-w-page px-5 pb-10 pt-24 md:px-8 md:pb-16 md:pt-36">
        <div aria-hidden="true" className="mb-4 overflow-hidden select-none md:hidden">
          <span className="block whitespace-nowrap text-left font-display text-[9vw] font-bold leading-none tracking-[-0.04em] text-white/25">
            {brandName}
          </span>
        </div>
        <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
          {badge}
        </span>
        <h1 className="mt-4 max-w-3xl font-display text-[36px] font-medium leading-[1.06] tracking-tight md:text-[56px]">
          {title}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
          {description}
        </p>
      </div>
    </section>
  );
}
