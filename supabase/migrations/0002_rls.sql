-- Schema & table grants for anon / authenticated / service_role
grant usage on schema public to anon, authenticated, service_role;
grant select on destinations, tours, tour_itinerary, authors, blog_categories, posts, testimonials, site_settings, media to anon, authenticated;
grant insert on inquiries to anon, authenticated;
grant all on all tables in schema public to authenticated, service_role;

-- Enable RLS on every table
alter table profiles enable row level security;
alter table destinations enable row level security;
alter table tours enable row level security;
alter table tour_itinerary enable row level security;
alter table authors enable row level security;
alter table blog_categories enable row level security;
alter table posts enable row level security;
alter table testimonials enable row level security;
alter table inquiries enable row level security;
alter table site_settings enable row level security;
alter table media enable row level security;

-- Profiles: staff can view profiles, users can view own, only admin can insert/update/delete
create policy "profiles_select_staff_or_self" on profiles
  for select using (auth.uid() = id or is_staff());

create policy "profiles_admin_all" on profiles
  for all using (is_admin()) with check (is_admin());

-- Destinations
create policy "destinations_public_select" on destinations
  for select using (status = 'published' or is_staff());

create policy "destinations_staff_write" on destinations
  for all using (is_staff()) with check (is_staff());

-- Tours
create policy "tours_public_select" on tours
  for select using (status = 'published' or is_staff());

create policy "tours_staff_write" on tours
  for all using (is_staff()) with check (is_staff());

-- Tour itinerary
create policy "tour_itinerary_public_select" on tour_itinerary
  for select using (
    exists (
      select 1 from tours t where t.id = tour_itinerary.tour_id and (t.status = 'published' or is_staff())
    )
  );

create policy "tour_itinerary_staff_write" on tour_itinerary
  for all using (is_staff()) with check (is_staff());

-- Authors
create policy "authors_public_select" on authors
  for select using (true);

create policy "authors_staff_write" on authors
  for all using (is_staff()) with check (is_staff());

-- Blog categories
create policy "blog_categories_public_select" on blog_categories
  for select using (true);

create policy "blog_categories_staff_write" on blog_categories
  for all using (is_staff()) with check (is_staff());

-- Posts
create policy "posts_public_select" on posts
  for select using (
    (status = 'published' and (published_at is null or published_at <= now()))
    or is_staff()
  );

create policy "posts_staff_write" on posts
  for all using (is_staff()) with check (is_staff());

-- Testimonials
create policy "testimonials_public_select" on testimonials
  for select using (is_visible = true or is_staff());

create policy "testimonials_staff_write" on testimonials
  for all using (is_staff()) with check (is_staff());

-- Inquiries: public insert only with basic checks; staff read/update/delete
create policy "inquiries_public_insert" on inquiries
  for insert with check (
    email is not null
    and length(trim(email)) > 3
    and status = 'new'
  );

create policy "inquiries_staff_select" on inquiries
  for select using (is_staff());

create policy "inquiries_staff_update" on inquiries
  for update using (is_staff()) with check (is_staff());

create policy "inquiries_staff_delete" on inquiries
  for delete using (is_staff());

-- Site settings
create policy "site_settings_public_select" on site_settings
  for select using (true);

create policy "site_settings_staff_write" on site_settings
  for all using (is_staff()) with check (is_staff());

-- Media
create policy "media_public_select" on media
  for select using (true);

create policy "media_staff_write" on media
  for all using (is_staff()) with check (is_staff());

-- Storage bucket 'media'
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media_bucket_public_read" on storage.objects
  for select using (bucket_id = 'media');

create policy "media_bucket_staff_insert" on storage.objects
  for insert with check (bucket_id = 'media' and is_staff());

create policy "media_bucket_staff_update" on storage.objects
  for update using (bucket_id = 'media' and is_staff());

create policy "media_bucket_staff_delete" on storage.objects
  for delete using (bucket_id = 'media' and is_staff());
