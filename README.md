# Tripora — Small Group Tours & Travel Journal

A full-stack travel website and Admin CMS built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Features
- **Public Editorial Site:** Home hero slider, asymmetric destinations grid, filterable tours catalog, tour detail with sticky booking card & day-by-day itinerary, interactive travel moments polaroid capture, reviews marquee, travel journal with Table of Contents, and contact/inquiry forms.
- **Admin CMS (`/admin`):** Role-protected dashboard for Destinations, Tours, Blog Posts (Tiptap rich-text editor with autosave & live preview), Categories, Authors, Testimonials, Inquiries Inbox (with CSV export), Media Library (client-side WebP resize to max 2400px), Site Settings, and Staff Users.
- **SEO & Accessibility:** Dynamic `sitemap.xml`, `robots.txt`, Open Graph metadata, JSON-LD structured data, WCAG 2.2 AA landmarks, keyboard navigation, and `prefers-reduced-motion` support.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase & Resend credentials.
3. Run `supabase/migrations/0001_init.sql`, `supabase/migrations/0002_rls.sql`, and `supabase/seed.sql` in your Supabase SQL editor.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` — Start local dev server
- `npm run lint` — Run ESLint
- `npm run type-check` — Run TypeScript compiler check
- `npm run build` — Production build
- `npm run test:e2e` — Run Playwright end-to-end tests
- `npm run check:links` — Crawl `sitemap.xml` and verify all internal links
