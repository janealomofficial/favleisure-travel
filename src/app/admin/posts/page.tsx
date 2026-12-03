"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Plus, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/admin-helpers";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { TiptapEditor } from "@/components/admin/TiptapEditor";
import { estimateReadMinutes, formatDate, slugify } from "@/lib/utils";
import type {
  Author,
  BlogCategory,
  Destination,
  Post,
  PublishStatus,
} from "@/types/database";

const EMPTY_POST: Partial<Post> = {
  title: "",
  slug: "",
  excerpt: "",
  content: null,
  content_html: "",
  cover_image: "",
  cover_alt: "",
  category_id: null,
  author_id: null,
  destination_id: null,
  read_minutes: 3,
  tags: [],
  is_featured: false,
  status: "draft",
  published_at: null,
  seo_title: "",
  seo_description: "",
};

export default function AdminPostsPage() {
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Partial<Post> | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const editingRef = useRef(editing);
  const dirtyRef = useRef(dirty);
  editingRef.current = editing;
  dirtyRef.current = dirty;

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const [{ data: p }, { data: c }, { data: a }, { data: d }] = await Promise.all([
      supabase
        .from("posts")
        .select("*, category:blog_categories(id, name, slug), author:authors(id, name)")
        .order("created_at", { ascending: false }),
      supabase.from("blog_categories").select("*").order("name"),
      supabase.from("authors").select("*").order("name"),
      supabase.from("destinations").select("id, name, slug").order("name"),
    ]);
    setPosts((p as Post[]) ?? []);
    setCategories((c as BlogCategory[]) ?? []);
    setAuthors((a as Author[]) ?? []);
    setDestinations((d as Destination[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    if (window.location.search.includes("new=1")) {
      setEditing({ ...EMPTY_POST });
    }
  }, [load]);

  // Warn on unsaved changes before leaving tab
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  const savePost = useCallback(
    async (targetStatus?: PublishStatus, silent = false) => {
      const current = editingRef.current;
      if (!current?.title?.trim()) {
        if (!silent) toast({ type: "error", title: "Post title is required" });
        return;
      }

      if (!silent) setSaving(true);
      const supabase = createSupabaseBrowserClient();
      const slug = (current.slug || slugify(current.title)).trim();
      const status = targetStatus ?? current.status ?? "draft";
      const readMinutes = estimateReadMinutes(current.content_html || "");

      // Unique slug check when creating or changing slug
      const { data: existing } = await supabase
        .from("posts")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();

      if (existing && existing.id !== current.id) {
        if (!silent) {
          setSaving(false);
          toast({
            type: "error",
            title: "Slug already exists",
            description: "Please choose a unique URL slug for this post.",
          });
        }
        return;
      }

      const payload = {
        title: current.title.trim(),
        slug,
        excerpt: current.excerpt || null,
        content: current.content || null,
        content_html: current.content_html || "",
        cover_image: current.cover_image || null,
        cover_alt: current.cover_alt || null,
        category_id: current.category_id || null,
        author_id: current.author_id || null,
        destination_id: current.destination_id || null,
        read_minutes: readMinutes,
        tags: current.tags ?? [],
        is_featured: Boolean(current.is_featured),
        status,
        published_at:
          current.published_at || (status === "published" ? new Date().toISOString() : null),
        seo_title: current.seo_title || null,
        seo_description: current.seo_description || null,
      };

      const { data: savedRow, error } = current.id
        ? await supabase.from("posts").update(payload).eq("id", current.id).select().single()
        : await supabase.from("posts").insert(payload).select().single();

      if (!silent) setSaving(false);

      if (error) {
        if (!silent) {
          toast({ type: "error", title: "Save failed", description: error.message });
        }
        return;
      }

      setDirty(false);
      if (savedRow) {
        setEditing((prev) => (prev ? { ...prev, id: savedRow.id, slug: savedRow.slug } : prev));
      }
      await triggerRevalidate();

      if (!silent) {
        toast({
          type: "success",
          title: status === "published" ? "Post published" : "Draft saved",
        });
        setEditing(null);
        load();
      } else {
        toast({ type: "info", title: "Autosaved draft" });
      }
    },
    [load, toast]
  );

  // Autosave draft every 30s
  useEffect(() => {
    if (!editing) return;
    const id = window.setInterval(() => {
      if (dirtyRef.current && editingRef.current?.title?.trim()) {
        savePost(undefined, true);
      }
    }, 30000);
    return () => window.clearInterval(id);
  }, [editing, savePost]);

  const deletePost = async (post: Post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("posts").delete().eq("id", post.id);
    await triggerRevalidate();
    toast({ type: "success", title: "Post deleted" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-medium text-ink">Blog posts</h1>
          <p className="mt-1 text-sm text-slate">
            Write and publish travel journal articles with the rich-text editor.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing({ ...EMPTY_POST });
            setDirty(false);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New post
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate">No posts yet.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-mist text-xs text-slate">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {posts.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold text-ink">{p.title}</td>
                  <td className="px-4 py-3 text-slate">{p.category?.name || "—"}</td>
                  <td className="px-4 py-3 text-slate">{p.author?.name || "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant={p.status === "published" ? "lagoon" : "neutral"}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">
                    {formatDate(p.published_at || p.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() => {
                          setEditing(p);
                          setDirty(false);
                        }}
                      >
                        Edit
                      </Button>
                      <button
                        type="button"
                        onClick={() => deletePost(p)}
                        aria-label={`Delete ${p.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => {
          if (dirty && !window.confirm("Discard unsaved changes?")) return;
          setEditing(null);
          setDirty(false);
        }}
        title={editing?.id ? "Edit article" : "New article"}
        maxWidthClass="max-w-5xl"
      >
        {editing && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink">Title *</label>
                <input
                  type="text"
                  value={editing.title || ""}
                  onChange={(e) => {
                    setDirty(true);
                    setEditing({
                      ...editing,
                      title: e.target.value,
                      slug: editing.id ? editing.slug : slugify(e.target.value),
                    });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Slug *</label>
                <input
                  type="text"
                  value={editing.slug || ""}
                  onChange={(e) => {
                    setDirty(true);
                    setEditing({ ...editing, slug: slugify(e.target.value) });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-ink">Category</label>
                <select
                  value={editing.category_id || ""}
                  onChange={(e) => {
                    setDirty(true);
                    setEditing({ ...editing, category_id: e.target.value || null });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Author</label>
                <select
                  value={editing.author_id || ""}
                  onChange={(e) => {
                    setDirty(true);
                    setEditing({ ...editing, author_id: e.target.value || null });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                >
                  <option value="">Select author</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Related destination</label>
                <select
                  value={editing.destination_id || ""}
                  onChange={(e) => {
                    setDirty(true);
                    setEditing({ ...editing, destination_id: e.target.value || null });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                >
                  <option value="">None</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Excerpt</label>
              <textarea
                rows={2}
                value={editing.excerpt || ""}
                onChange={(e) => {
                  setDirty(true);
                  setEditing({ ...editing, excerpt: e.target.value });
                }}
                className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Article content (auto-calculated read time:{" "}
                {estimateReadMinutes(editing.content_html || "")} min)
              </label>
              <TiptapEditor
                initialHtml={editing.content_html || ""}
                onChange={({ json, html }) => {
                  setDirty(true);
                  setEditing((prev) =>
                    prev ? { ...prev, content: json, content_html: html } : prev
                  );
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Cover image URL</label>
              <input
                type="text"
                value={editing.cover_image || ""}
                onChange={(e) => {
                  setDirty(true);
                  setEditing({ ...editing, cover_image: e.target.value });
                }}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
              />
              <div className="mt-2">
                <ImageUploader
                  label="Upload cover image"
                  onUploaded={({ url, alt }) => {
                    setDirty(true);
                    setEditing({ ...editing, cover_image: url, cover_alt: alt });
                  }}
                />
              </div>
            </div>

            {/* SEO Preview Card */}
            <div className="rounded-2xl border border-line bg-mist p-4 space-y-3">
              <p className="text-xs font-semibold text-ink">SEO &amp; Search Preview</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="SEO title"
                  value={editing.seo_title || ""}
                  onChange={(e) => {
                    setDirty(true);
                    setEditing({ ...editing, seo_title: e.target.value });
                  }}
                  className="min-h-[38px] rounded-xl border border-line bg-paper px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder="SEO description"
                  value={editing.seo_description || ""}
                  onChange={(e) => {
                    setDirty(true);
                    setEditing({ ...editing, seo_description: e.target.value });
                  }}
                  className="min-h-[38px] rounded-xl border border-line bg-paper px-3 text-sm"
                />
              </div>
              <div className="rounded-xl bg-paper p-3 text-xs">
                <p className="font-semibold text-fjord">
                  {editing.seo_title || editing.title || "Article Title"}
                </p>
                <p className="text-lagoon">/blog/{editing.slug || "article-slug"}</p>
                <p className="mt-1 text-slate">
                  {editing.seo_description || editing.excerpt || "Meta description preview..."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <Button variant="ghost" onClick={() => setPreviewOpen(true)}>
                <Eye className="h-4 w-4" aria-hidden="true" />
                Live preview
              </Button>

              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => savePost("draft")} loading={saving}>
                  Save draft
                </Button>
                {editing.status === "published" ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => savePost("draft")}
                      loading={saving}
                    >
                      Unpublish
                    </Button>
                    <Button onClick={() => savePost("published")} loading={saving}>
                      Update published
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => savePost("published")} loading={saving}>
                    Publish
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={editing?.title || "Article preview"}
        maxWidthClass="max-w-3xl"
      >
        <div
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: editing?.content_html || "" }}
        />
      </Modal>
    </div>
  );
}
