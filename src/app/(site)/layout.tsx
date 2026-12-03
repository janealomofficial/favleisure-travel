import React from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { getSiteSettings } from "@/lib/queries/public";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar brandName={settings.seo_defaults.brand_name} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer
        brandName={settings.seo_defaults.brand_name}
        tagline={settings.seo_defaults.tagline}
        contact={settings.contact}
        socials={settings.socials}
      />
    </div>
  );
}
