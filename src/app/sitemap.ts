import type { MetadataRoute } from "next";
import {
  getPublishedDestinations,
  getPublishedPosts,
  getPublishedTours,
} from "@/lib/queries/public";
import { getSiteUrl } from "@/lib/seo";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const [destinations, tours, posts] = await Promise.all([
    getPublishedDestinations(),
    getPublishedTours(),
    getPublishedPosts(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/destinations`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/tours`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.8 },
  ];

  const destinationRoutes: MetadataRoute.Sitemap = destinations.map((d) => ({
    url: `${baseUrl}/destinations/${d.slug}`,
    lastModified: d.updated_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const tourRoutes: MetadataRoute.Sitemap = tours.map((t) => ({
    url: `${baseUrl}/tours/${t.slug}`,
    lastModified: t.updated_at,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${baseUrl}/blog/${p.slug}`,
    lastModified: p.updated_at || p.published_at || undefined,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...destinationRoutes, ...tourRoutes, ...postRoutes];
}
