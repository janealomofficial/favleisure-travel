create extension if not exists "pgcrypto";

do $$ begin
  create type publish_status as enum ('draft', 'published');
exception
  when duplicate_object then null;
end $$;

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz default now()
);

create table if not exists destinations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  region text,
  country text,
  tagline text,
  summary text,
  description jsonb,
  hero_image text,
  hero_alt text,
  gallery jsonb default '[]'::jsonb,
  from_price int,
  duration_days int,
  trip_type text default 'Guided trip',
  best_time text,
  is_featured boolean default false,
  sort_order int default 0,
  status publish_status default 'draft',
  seo_title text,
  seo_description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists tours (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text,
  summary text,
  description jsonb,
  destination_id uuid references destinations on delete set null,
  duration_days int,
  max_group_size int,
  price_from int,
  currency text default 'USD',
  rating numeric(2,1),
  review_count int default 0,
  difficulty text,
  accommodation text,
  meeting_point text,
  languages text[] default '{}',
  best_time text,
  departures text,
  cancellation_note text,
  highlights text[] default '{}',
  included text[] default '{}',
  not_included text[] default '{}',
  hero_image text,
  hero_alt text,
  gallery jsonb default '[]'::jsonb,
  is_featured boolean default false,
  is_popular boolean default false,
  sort_order int default 0,
  status publish_status default 'draft',
  seo_title text,
  seo_description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists tour_itinerary (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references tours on delete cascade,
  day_label text not null,
  title text not null,
  description text,
  sort_order int default 0
);

create table if not exists authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  avatar_url text,
  bio text
);

create table if not exists blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  content jsonb,
  content_html text,
  cover_image text,
  cover_alt text,
  category_id uuid references blog_categories on delete set null,
  author_id uuid references authors on delete set null,
  read_minutes int,
  tags text[] default '{}',
  destination_id uuid references destinations on delete set null,
  is_featured boolean default false,
  status publish_status default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quote text not null,
  destination_label text,
  avatar_url text,
  rating int default 5 check (rating >= 1 and rating <= 5),
  is_visible boolean default true,
  sort_order int default 0
);

create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'plan_trip' check (type in ('plan_trip', 'book_tour', 'newsletter')),
  name text,
  email text not null,
  phone text,
  destination_id uuid references destinations on delete set null,
  tour_id uuid references tours on delete set null,
  travel_dates text,
  group_size int,
  budget text,
  message text,
  notes text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz default now()
);

create table if not exists site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  url text not null,
  alt text,
  width int,
  height int,
  size_bytes int,
  created_at timestamptz default now()
);

-- Helper used by RLS policies
create or replace function is_staff() returns boolean language sql stable security definer as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role in ('admin', 'editor')
  );
$$;

create or replace function is_admin() returns boolean language sql stable security definer as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Updated_at trigger
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_destinations_updated_at on destinations;
create trigger trg_destinations_updated_at
  before update on destinations
  for each row execute function set_updated_at();

drop trigger if exists trg_tours_updated_at on tours;
create trigger trg_tours_updated_at
  before update on tours
  for each row execute function set_updated_at();

drop trigger if exists trg_posts_updated_at on posts;
create trigger trg_posts_updated_at
  before update on posts
  for each row execute function set_updated_at();

drop trigger if exists trg_site_settings_updated_at on site_settings;
create trigger trg_site_settings_updated_at
  before update on site_settings
  for each row execute function set_updated_at();

-- Published_at trigger for posts
create or replace function set_published_at() returns trigger language plpgsql as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_posts_published_at on posts;
create trigger trg_posts_published_at
  before insert or update on posts
  for each row execute function set_published_at();
