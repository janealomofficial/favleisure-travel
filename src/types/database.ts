export type PublishStatus = "draft" | "published";
export type UserRole = "admin" | "editor";
export type InquiryType = "plan_trip" | "book_tour" | "newsletter";
export type InquiryStatus = "new" | "contacted" | "closed";

export interface GalleryItem {
  url: string;
  alt: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  region: string | null;
  country: string | null;
  tagline: string | null;
  summary: string | null;
  description: Record<string, unknown> | null;
  hero_image: string | null;
  hero_alt: string | null;
  gallery: GalleryItem[];
  from_price: number | null;
  duration_days: number | null;
  trip_type: string | null;
  best_time: string | null;
  is_featured: boolean;
  sort_order: number;
  status: PublishStatus;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface TourItineraryItem {
  id: string;
  tour_id: string;
  day_label: string;
  title: string;
  description: string | null;
  sort_order: number;
}

export interface Tour {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  summary: string | null;
  description: Record<string, unknown> | null;
  destination_id: string | null;
  duration_days: number | null;
  max_group_size: number | null;
  price_from: number | null;
  currency: string;
  rating: number | null;
  review_count: number;
  difficulty: string | null;
  accommodation: string | null;
  meeting_point: string | null;
  languages: string[];
  best_time: string | null;
  departures: string | null;
  cancellation_note: string | null;
  highlights: string[];
  included: string[];
  not_included: string[];
  hero_image: string | null;
  hero_alt: string | null;
  gallery: GalleryItem[];
  is_featured: boolean;
  is_popular: boolean;
  sort_order: number;
  status: PublishStatus;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  destination?: Pick<Destination, "id" | "name" | "slug" | "country" | "region"> | null;
  itinerary?: TourItineraryItem[];
}

export interface Author {
  id: string;
  name: string;
  avatar_url: string | null;
  bio: string | null;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: Record<string, unknown> | null;
  content_html: string | null;
  cover_image: string | null;
  cover_alt: string | null;
  category_id: string | null;
  author_id: string | null;
  read_minutes: number | null;
  tags: string[];
  destination_id: string | null;
  is_featured: boolean;
  status: PublishStatus;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  category?: BlogCategory | null;
  author?: Author | null;
  destination?: Pick<Destination, "id" | "name" | "slug"> | null;
}

export interface Testimonial {
  id: string;
  name: string;
  quote: string;
  destination_label: string | null;
  avatar_url: string | null;
  rating: number;
  is_visible: boolean;
  sort_order: number;
}

export interface Inquiry {
  id: string;
  type: InquiryType;
  name: string | null;
  email: string;
  phone: string | null;
  destination_id: string | null;
  tour_id: string | null;
  travel_dates: string | null;
  group_size: number | null;
  budget: string | null;
  message: string | null;
  status: InquiryStatus;
  notes?: string | null;
  created_at: string;
  destination?: { name: string; slug: string } | null;
  tour?: { title: string; slug: string } | null;
}

export interface MediaItem {
  id: string;
  path: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  size_bytes: number | null;
  created_at: string;
}

export interface HeroSlide {
  id: string;
  place: string;
  region: string;
  headline: string;
  subcopy: string;
  cta_label: string;
  destination_slug: string;
  image_url: string;
  image_alt: string;
  featured_tour_slug: string;
  featured_tour_title: string;
  featured_tour_rating: string;
  featured_tour_meta: string;
  featured_tour_image: string;
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
  decimals?: number;
}

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
  image_url: string;
  image_alt: string;
}

export interface SiteContact {
  email: string;
  phone: string;
  city: string;
  map_url: string;
  promise: string;
}

export interface SiteSocials {
  instagram?: string;
  youtube?: string;
  facebook?: string;
  x?: string;
}

export interface SiteAbout {
  headline: string;
  intro: string;
  story_paragraphs: string[];
  values: Array<{ title: string; description: string }>;
  team: Array<{ name: string; role: string; bio: string; avatar_url: string }>;
}

export interface SeoDefaults {
  brand_name: string;
  tagline: string;
  default_title: string;
  default_description: string;
  og_image: string;
}
