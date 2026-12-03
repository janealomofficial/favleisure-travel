import { createSupabasePublicClient } from "@/lib/supabase/server";
import type {
  BlogCategory,
  Destination,
  HeroSlide,
  HowItWorksStep,
  Post,
  SeoDefaults,
  SiteAbout,
  SiteContact,
  SiteSocials,
  StatItem,
  Testimonial,
  Tour,
} from "@/types/database";

export async function getSiteSettings(): Promise<{
  hero_slides: HeroSlide[];
  stats: StatItem[];
  steps: HowItWorksStep[];
  contact: SiteContact;
  socials: SiteSocials;
  about: SiteAbout;
  seo_defaults: SeoDefaults;
}> {
  const defaults = {
    hero_slides: [] as HeroSlide[],
    stats: [
      { value: 4.9, suffix: "", label: "Rated by 2,800 travelers", decimals: 1 },
      { value: 12, suffix: "k+", label: "Travelers hosted", decimals: 0 },
      { value: 140, suffix: "+", label: "Curated destinations", decimals: 0 },
      { value: 2012, suffix: "", label: "Planning trips since", decimals: 0 },
    ] as StatItem[],
    steps: [] as HowItWorksStep[],
    contact: {
      email: "hello@favleisuretravel.com",
      phone: "+1 (503) 555-0194",
      city: "Portland, Oregon",
      map_url: "https://maps.google.com/?q=Portland,OR",
      promise:
        "We reply within one working day with ideas, timings and an honest price.",
    } as SiteContact,
    socials: {} as SiteSocials,
    about: {
      headline: "Journeys shaped around how you actually travel",
      intro:
        "Since 2012, FavLeisure Travel has designed small-group tours and tailor-made trips for curious travelers.",
      story_paragraphs: [],
      values: [],
      team: [],
    } as SiteAbout,
    seo_defaults: {
      brand_name: "FavLeisure Travel",
      tagline:
        "Small group tours and tailor-made journeys shaped around how you like to travel.",
      default_title: "FavLeisure Travel — Small group tours & tailor-made trips",
      default_description:
        "Thoughtfully paced small-group tours and tailor-made journeys.",
      og_image: "",
    } as SeoDefaults,
  };

  const client = createSupabasePublicClient();
  if (!client) return defaults;

  const { data } = await client.from("site_settings").select("key, value");
  if (!data) return defaults;

  const map = new Map<string, unknown>(data.map((r) => [r.key, r.value]));
  return {
    hero_slides: (map.get("hero_slides") as HeroSlide[]) ?? defaults.hero_slides,
    stats: (map.get("stats") as StatItem[]) ?? defaults.stats,
    steps: (map.get("steps") as HowItWorksStep[]) ?? defaults.steps,
    contact: (map.get("contact") as SiteContact) ?? defaults.contact,
    socials: (map.get("socials") as SiteSocials) ?? defaults.socials,
    about: (map.get("about") as SiteAbout) ?? defaults.about,
    seo_defaults:
      (map.get("seo_defaults") as SeoDefaults) ?? defaults.seo_defaults,
  };
}

export async function getPublishedDestinations(): Promise<Destination[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  const { data } = await client
    .from("destinations")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true });
  return (data as Destination[]) ?? [];
}

export async function getFeaturedDestinations(limit = 5): Promise<Destination[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  const { data } = await client
    .from("destinations")
    .select("*")
    .eq("status", "published")
    .eq("is_featured", true)
    .order("sort_order", { ascending: true })
    .limit(limit);
  return (data as Destination[]) ?? [];
}

export async function getDestinationBySlug(
  slug: string
): Promise<Destination | null> {
  const client = createSupabasePublicClient();
  if (!client) return null;
  const { data } = await client
    .from("destinations")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return (data as Destination) ?? null;
}

export async function getPublishedTours(): Promise<Tour[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  const { data } = await client
    .from("tours")
    .select("*, destination:destinations(id, name, slug, country, region)")
    .eq("status", "published")
    .order("sort_order", { ascending: true });
  return (data as Tour[]) ?? [];
}

export async function getPopularTours(limit = 4): Promise<Tour[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  const { data } = await client
    .from("tours")
    .select("*, destination:destinations(id, name, slug, country, region)")
    .eq("status", "published")
    .eq("is_popular", true)
    .order("sort_order", { ascending: true })
    .limit(limit);
  return (data as Tour[]) ?? [];
}

export async function getToursByDestination(
  destinationId: string
): Promise<Tour[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  const { data } = await client
    .from("tours")
    .select("*, destination:destinations(id, name, slug, country, region)")
    .eq("status", "published")
    .eq("destination_id", destinationId)
    .order("sort_order", { ascending: true });
  return (data as Tour[]) ?? [];
}

export async function getTourBySlug(slug: string): Promise<Tour | null> {
  const client = createSupabasePublicClient();
  if (!client) return null;
  const { data: tour } = await client
    .from("tours")
    .select("*, destination:destinations(id, name, slug, country, region)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!tour) return null;

  const { data: itinerary } = await client
    .from("tour_itinerary")
    .select("*")
    .eq("tour_id", tour.id)
    .order("sort_order", { ascending: true });

  return {
    ...(tour as Tour),
    itinerary: itinerary ?? [],
  };
}

export async function getVisibleTestimonials(): Promise<Testimonial[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  const { data } = await client
    .from("testimonials")
    .select("*")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
  return (data as Testimonial[]) ?? [];
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  const { data } = await client
    .from("blog_categories")
    .select("*")
    .order("name", { ascending: true });
  return (data as BlogCategory[]) ?? [];
}

export async function getPublishedPosts(limit?: number): Promise<Post[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  let query = client
    .from("posts")
    .select(
      "*, category:blog_categories(id, name, slug), author:authors(id, name, avatar_url, bio), destination:destinations(id, name, slug)"
    )
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (limit) query = query.limit(limit);
  const { data } = await query;
  return (data as Post[]) ?? [];
}

export async function getPostsByDestination(
  destinationId: string,
  limit = 3
): Promise<Post[]> {
  const client = createSupabasePublicClient();
  if (!client) return [];
  const { data } = await client
    .from("posts")
    .select(
      "*, category:blog_categories(id, name, slug), author:authors(id, name, avatar_url, bio)"
    )
    .eq("status", "published")
    .eq("destination_id", destinationId)
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data as Post[]) ?? [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const client = createSupabasePublicClient();
  if (!client) return null;
  const { data } = await client
    .from("posts")
    .select(
      "*, category:blog_categories(id, name, slug), author:authors(id, name, avatar_url, bio), destination:destinations(id, name, slug)"
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return (data as Post) ?? null;
}
