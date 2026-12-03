import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { PostCard } from "@/components/site/PostCard";
import { ShareButtons } from "@/components/site/ShareButtons";
import {
  getPostBySlug,
  getPublishedPosts,
  getSiteSettings,
} from "@/lib/queries/public";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildMetadata,
} from "@/lib/seo";
import { formatDate, slugify } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const [post, settings] = await Promise.all([
    getPostBySlug(params.slug),
    getSiteSettings(),
  ]);
  if (!post) return {};
  return buildMetadata({
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.cover_image,
    defaults: settings.seo_defaults,
  });
}

function processArticleHtml(html: string): {
  processedHtml: string;
  headings: Array<{ id: string; text: string }>;
} {
  const headings: Array<{ id: string; text: string }> = [];
  const processedHtml = html.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (_match, attrs, inner) => {
      const plain = inner.replace(/<[^>]+>/g, "").trim();
      const id = slugify(plain) || `section-${headings.length + 1}`;
      headings.push({ id, text: plain });
      return `<h2${attrs} id="${id}">${inner}</h2>`;
    }
  );
  return { processedHtml, headings };
}

export default async function BlogArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const [post, allPosts] = await Promise.all([
    getPostBySlug(params.slug),
    getPublishedPosts(),
  ]);
  if (!post) notFound();

  const { processedHtml, headings } = processArticleHtml(
    post.content_html || ""
  );
  const related = allPosts.filter((p) => p.id !== post.id).slice(0, 3);

  const jsonLd = [
    buildArticleJsonLd(post),
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Travel journal", path: "/blog" },
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="pb-20 pt-32 md:pb-28">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Travel journal", href: "/blog" },
              { label: post.title },
            ]}
          />

          <header className="mx-auto max-w-3xl">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate">
              {post.category && <Badge variant="lagoon">{post.category.name}</Badge>}
              {post.read_minutes && <span>{post.read_minutes} min read</span>}
              {post.published_at && <span>· {formatDate(post.published_at)}</span>}
            </div>

            <h1 className="mt-4 font-display text-[34px] font-medium leading-[1.1] text-ink md:text-[52px]">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-4 text-lg leading-relaxed text-slate">
                {post.excerpt}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
              {post.author ? (
                <Link
                  href={`/blog?author=${encodeURIComponent(post.author.name)}`}
                  className="inline-flex items-center gap-3 text-sm hover:text-fjord"
                >
                  {post.author.avatar_url && (
                    <Image
                      src={post.author.avatar_url}
                      alt={post.author.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-ink">{post.author.name}</p>
                    {post.author.bio && (
                      <p className="line-clamp-1 text-xs text-slate">
                        {post.author.bio}
                      </p>
                    )}
                  </div>
                </Link>
              ) : (
                <span />
              )}

              <ShareButtons title={post.title} />
            </div>
          </header>

          {post.cover_image && (
            <div className="relative mx-auto mt-10 aspect-[16/9] max-w-4xl overflow-hidden rounded-3xl bg-mist">
              <Image
                src={post.cover_image}
                alt={post.cover_alt || post.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-cover"
              />
            </div>
          )}

          <div className="mx-auto mt-12 grid max-w-5xl gap-12 lg:grid-cols-12">
            {headings.length > 0 && (
              <aside className="lg:col-span-4">
                <div className="rounded-2xl border border-line bg-mist p-5 lg:sticky lg:top-28">
                  <p className="text-xs font-semibold text-ink">
                    In this article
                  </p>
                  <ul className="mt-3 space-y-2 text-sm">
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="block py-1 text-slate transition-colors hover:text-fjord"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            )}

            <div
              className={
                headings.length > 0 ? "lg:col-span-8" : "mx-auto max-w-[68ch] lg:col-span-12"
              }
            >
              <div
                className="prose prose-lg max-w-[68ch] prose-headings:font-display prose-headings:font-medium prose-headings:text-ink prose-a:text-fjord prose-img:rounded-2xl"
                dangerouslySetInnerHTML={{ __html: processedHtml }}
              />

              <div className="mt-12 rounded-3xl border border-line bg-mist p-6 sm:p-8">
                <h2 className="font-display text-2xl font-medium text-ink">
                  Inspired to plan a trip?
                </h2>
                <p className="mt-2 text-sm text-slate">
                  Ask our route designers about upcoming small-group departures or a tailor-made itinerary.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    href={
                      post.destination?.slug
                        ? `/contact?destination=${post.destination.slug}`
                        : "/contact"
                    }
                  >
                    Plan your trip
                  </Button>
                  <Button href="/tours" variant="outline">
                    Browse tours
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-mist py-16 md:py-24">
          <div className="mx-auto max-w-page px-5 md:px-8">
            <h2 className="mb-8 font-display text-3xl font-medium text-ink">
              More from the journal
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
