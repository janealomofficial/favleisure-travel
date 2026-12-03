"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/admin-helpers";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { slugify } from "@/lib/utils";
import type { Destination, PublishStatus } from "@/types/database";

const EMPTY_DEST: Partial<Destination> = {
  name: "",
  slug: "",
  region: "",
  country: "",
  tagline: "",
  summary: "",
  hero_image: "",
  hero_alt: "",
  gallery: [],
  from_price: 1800,
  duration_days: 7,
  trip_type: "Guided trip",
  best_time: "",
  is_featured: false,
  status: "draft",
  seo_title: "",
  seo_description: "",
};

export default function AdminDestinationsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PublishStatus>("all");

  const [editing, setEditing] = useState<Partial<Destination> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("destinations")
      .select("*")
      .order("sort_order", { ascending: true });
    setItems((data as Destination[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    if (window.location.search.includes("new=1")) {
      setEditing({ ...EMPTY_DEST });
    }
  }, [load]);

  const filtered = items.filter((d) => {
    if (statusFilter !== "all" && d.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        (d.region || "").toLowerCase().includes(q) ||
        (d.country || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const saveDestination = async (targetStatus?: PublishStatus) => {
    if (!editing?.name?.trim()) {
      toast({ type: "error", title: "Name is required" });
      return;
    }
    setSaving(true);
    const supabase = createSupabaseBrowserClient();
    const slug = (editing.slug || slugify(editing.name)).trim();
    const status = targetStatus ?? editing.status ?? "draft";

    const payload = {
      name: editing.name.trim(),
      slug,
      region: editing.region || null,
      country: editing.country || null,
      tagline: editing.tagline || null,
      summary: editing.summary || null,
      hero_image: editing.hero_image || null,
      hero_alt: editing.hero_alt || null,
      gallery: editing.gallery ?? [],
      from_price: editing.from_price ? Number(editing.from_price) : null,
      duration_days: editing.duration_days ? Number(editing.duration_days) : null,
      trip_type: editing.trip_type || "Guided trip",
      best_time: editing.best_time || null,
      is_featured: Boolean(editing.is_featured),
      sort_order: editing.sort_order ?? items.length + 1,
      status,
      seo_title: editing.seo_title || null,
      seo_description: editing.seo_description || null,
    };

    const { error } = editing.id
      ? await supabase.from("destinations").update(payload).eq("id", editing.id)
      : await supabase.from("destinations").insert(payload);

    setSaving(false);
    if (error) {
      toast({ type: "error", title: "Could not save", description: error.message });
      return;
    }

    await triggerRevalidate();
    toast({
      type: "success",
      title: status === "published" ? "Destination published" : "Draft saved",
    });
    setEditing(null);
    load();
  };

  const toggleFeatured = async (dest: Destination) => {
    const supabase = createSupabaseBrowserClient();
    await supabase
      .from("destinations")
      .update({ is_featured: !dest.is_featured })
      .eq("id", dest.id);
    await triggerRevalidate();
    load();
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const a = items[idx];
    const b = items[swapIdx];
    const supabase = createSupabaseBrowserClient();
    await Promise.all([
      supabase.from("destinations").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("destinations").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    await triggerRevalidate();
    load();
  };

  const deleteDestination = async (dest: Destination) => {
    if (!window.confirm(`Delete "${dest.name}"? This cannot be undone.`)) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("destinations").delete().eq("id", dest.id);
    if (error) {
      toast({ type: "error", title: "Delete failed", description: error.message });
      return;
    }
    await triggerRevalidate();
    toast({ type: "success", title: "Destination deleted" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-medium text-ink">Destinations</h1>
          <p className="mt-1 text-sm text-slate">
            Manage travel regions, galleries, and featured home-page cards.
          </p>
        </div>
        <Button onClick={() => setEditing({ ...EMPTY_DEST })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New destination
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search destinations..."
          className="min-h-[40px] w-full max-w-xs rounded-full border border-line bg-paper px-4 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | PublishStatus)}
          className="min-h-[40px] rounded-full border border-line bg-paper px-4 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate">Loading destinations...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate">No destinations match.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-mist text-xs text-slate">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Region</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((d, idx) => (
                <tr key={d.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveOrder(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="rounded p-1 hover:bg-mist disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveOrder(idx, 1)}
                        disabled={idx === filtered.length - 1}
                        aria-label="Move down"
                        className="rounded p-1 hover:bg-mist disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">{d.name}</td>
                  <td className="px-4 py-3 text-slate">
                    {d.region} {d.country ? `· ${d.country}` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(d)}
                      aria-label="Toggle featured"
                      className="rounded-full p-1.5 hover:bg-mist"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          d.is_featured ? "fill-sun text-sun" : "text-slate"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={d.status === "published" ? "lagoon" : "neutral"}>
                      {d.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() => setEditing(d)}
                      >
                        Edit
                      </Button>
                      <button
                        type="button"
                        onClick={() => deleteDestination(d)}
                        aria-label={`Delete ${d.name}`}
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
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit ${editing.name}` : "New destination"}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink">Name *</label>
                <input
                  type="text"
                  value={editing.name || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      name: e.target.value,
                      slug: editing.id ? editing.slug : slugify(e.target.value),
                    })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Slug *</label>
                <input
                  type="text"
                  value={editing.slug || ""}
                  onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-ink">Region</label>
                <input
                  type="text"
                  value={editing.region || ""}
                  onChange={(e) => setEditing({ ...editing, region: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Country</label>
                <input
                  type="text"
                  value={editing.country || ""}
                  onChange={(e) => setEditing({ ...editing, country: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Best time</label>
                <input
                  type="text"
                  value={editing.best_time || ""}
                  onChange={(e) => setEditing({ ...editing, best_time: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Tagline</label>
              <input
                type="text"
                value={editing.tagline || ""}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Summary</label>
              <textarea
                rows={3}
                value={editing.summary || ""}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-ink">From price (USD)</label>
                <input
                  type="number"
                  value={editing.from_price ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, from_price: Number(e.target.value) })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Typical days</label>
                <input
                  type="number"
                  value={editing.duration_days ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, duration_days: Number(e.target.value) })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Trip type</label>
                <input
                  type="text"
                  value={editing.trip_type || ""}
                  onChange={(e) => setEditing({ ...editing, trip_type: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Hero image URL</label>
              <input
                type="text"
                value={editing.hero_image || ""}
                onChange={(e) => setEditing({ ...editing, hero_image: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
              />
              <div className="mt-2">
                <ImageUploader
                  label="Upload hero image"
                  onUploaded={({ url, alt }) =>
                    setEditing({ ...editing, hero_image: url, hero_alt: alt })
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink">SEO title</label>
                <input
                  type="text"
                  value={editing.seo_title || ""}
                  onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">SEO description</label>
                <input
                  type="text"
                  value={editing.seo_description || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, seo_description: e.target.value })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={Boolean(editing.is_featured)}
                onChange={(e) =>
                  setEditing({ ...editing, is_featured: e.target.checked })
                }
              />
              Feature on Home page
            </label>

            <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
              <Button variant="outline" onClick={() => saveDestination("draft")} loading={saving}>
                Save draft
              </Button>
              {editing.status === "published" ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => saveDestination("draft")}
                    loading={saving}
                  >
                    Unpublish
                  </Button>
                  <Button onClick={() => saveDestination("published")} loading={saving}>
                    Update published
                  </Button>
                </>
              ) : (
                <Button onClick={() => saveDestination("published")} loading={saving}>
                  Publish
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
