import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDate } from "@/lib/utils";
import type { Post } from "@/types/database";

export function PostCard({
  post,
  featured = false,
}: {
  post: Post;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        "group flex overflow-hidden rounded-3xl border border-line bg-paper transition-colors hover:border-fjord/40",
        featured ? "flex-col md:grid md:grid-cols-12" : "flex-col"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-mist",
          featured
            ? "aspect-[16/10] md:col-span-7 md:aspect-auto md:min-h-[340px]"
            : "aspect-[16/10] w-full"
        )}
      >
        {post.cover_image && (
          <Image
            src={post.cover_image}
            alt={post.cover_alt || post.title}
            fill
            sizes={featured ? "(max-width: 768px) 100vw, 55vw" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.04]"
          />
        )}
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col p-6",
          featured && "justify-center md:col-span-5 md:p-8"
        )}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate">
          {post.category && <Badge variant="lagoon">{post.category.name}</Badge>}
          {post.read_minutes && <span>{post.read_minutes} min read</span>}
        </div>

        <h3
          className={cn(
            "mt-3 font-display font-medium leading-snug text-ink group-hover:text-fjord",
            featured ? "text-2xl md:text-3xl" : "text-xl"
          )}
        >
          {post.title}
        </h3>

        {post.excerpt && (
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate">
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto flex items-center gap-3 pt-5 text-xs">
          {post.author?.avatar_url && (
            <Image
              src={post.author.avatar_url}
              alt={post.author.name}
              width={28}
              height={28}
              className="h-7 w-7 rounded-full object-cover"
            />
          )}
          <div>
            {post.author?.name && (
              <span className="font-semibold text-ink">{post.author.name}</span>
            )}
            {post.published_at && (
              <span className="text-slate"> · {formatDate(post.published_at)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
