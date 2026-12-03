import type { Metadata } from "next";
import type { Post, SeoDefaults, Tour } from "@/types/database";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

export function buildMetadata({
  title,
  description,
  path = "/",
  image,
  defaults,
}: {
  title?: string | null;
  description?: string | null;
  path?: string;
  image?: string | null;
  defaults?: SeoDefaults;
}): Metadata {
  const siteUrl = getSiteUrl();
  const fullUrl = `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const resolvedTitle = title || defaults?.default_title || "FavLeisure Travel";
  const resolvedDescription =
    description ||
    defaults?.default_description ||
    "Small group tours and tailor-made trips worldwide.";
  const resolvedImage = image || defaults?.og_image || undefined;

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url: fullUrl,
      siteName: defaults?.brand_name || "FavLeisure Travel",
      type: "website",
      images: resolvedImage ? [{ url: resolvedImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      images: resolvedImage ? [resolvedImage] : undefined,
    },
  };
}

export function buildOrganizationJsonLd(brandName = "FavLeisure Travel") {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brandName,
    url: siteUrl,
    logo: `${siteUrl}/logo.svg`,
  };
}

export function buildWebSiteJsonLd(brandName = "FavLeisure Travel") {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: brandName,
    url: siteUrl,
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}

export function buildTourJsonLd(tour: Tour) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    image: tour.hero_image ? [tour.hero_image] : undefined,
    touristType: tour.category || "Small group travelers",
    offers:
      tour.price_from != null
        ? {
            "@type": "Offer",
            price: tour.price_from,
            priceCurrency: tour.currency || "USD",
            availability: "https://schema.org/InStock",
            url: `${siteUrl}/tours/${tour.slug}`,
          }
        : undefined,
  };
}

export function buildArticleJsonLd(post: Post) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: post.cover_image ? [post.cover_image] : undefined,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    author: post.author
      ? {
          "@type": "Person",
          name: post.author.name,
        }
      : undefined,
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };
}
