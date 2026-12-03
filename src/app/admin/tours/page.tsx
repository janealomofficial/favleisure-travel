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
import type {
  Destination,
  PublishStatus,
  Tour,
  TourItineraryItem,
} from "@/types/database";

type TourTab = "basics" | "itinerary" | "included" | "details" | "media" | "seo";

const EMPTY_TOUR: Partial<Tour> = {
  title: "",
  slug: "",
  category: "Adventure",
  summary: "",
  destination_id: null,
  duration_days: 7,
  max_group_size: 10,
  price_from: 1990,
  currency: "USD",
  rating: 4.9,
  review_count: 0,
  difficulty: "Moderate",
  accommodation: "",
  meeting_point: "",
  languages: ["English"],
  best_time: "",
  departures: "",
  cancellation_note: "Free date changes up to 30 days before departure.",
  highlights: [],
  included: [],
  not_included: [],
  hero_image: "",
  hero_alt: "",
  gallery: [],
  is_featured: false,
  is_popular: false,
  status: "draft",
  seo_title: "",
  seo_description: "",
};

export default function AdminToursPage() {
  const { toast } = useToast();
  const [tours, setTours] = useState<Tour[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PublishStatus>("all");

  const [editing, setEditing] = useState<Partial<Tour> | null>(null);
  const [itinerary, setItinerary] = useState<
    Array<{ day_label: string; title: string; description: string }>
  >([]);
  const [tab, setTab] = useState<TourTab>("basics");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const [{ data: tData }, { data: dData }] = await Promise.all([
      supabase
        .from("tours")
        .select("*, destination:destinations(id, name, slug)")
        .order("sort_order", { ascending: true }),
      supabase.from("destinations").select("id, name, slug").order("name"),
    ]);
    setTours((tData as Tour[]) ?? []);
    setDestinations((dData as Destination[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    if (window.location.search.includes("new=1")) {
      setEditing({ ...EMPTY_TOUR });
      setItinerary([
        { day_label: "Day 1", title: "Arrival & Welcome", description: "" },
      ]);
    }
  }, [load]);

  const openEdit = async (tour: Tour) => {
    setEditing(tour);
    setTab("basics");
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("tour_itinerary")
      .select("*")
      .eq("tour_id", tour.id)
      .order("sort_order", { ascending: true });
    setItinerary(
      (data as TourItineraryItem[] | null)?.map((i) => ({
        day_label: i.day_label,
        title: i.title,
        description: i.description || "",
      })) ?? []
    );
  };

  const filtered = tours.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const saveTour = async (targetStatus?: PublishStatus) => {
    if (!editing?.title?.trim()) {
      toast({ type: "error", title: "Tour title is required" });
      return;
    }
    setSaving(true);
    const supabase = createSupabaseBrowserClient();
    const slug = (editing.slug || slugify(editing.title)).trim();
    const status = targetStatus ?? editing.status ?? "draft";

    const payload = {
      title: editing.title.trim(),
      slug,
      category: editing.category || null,
      summary: editing.summary || null,
      destination_id: editing.destination_id || null,
      duration_days: editing.duration_days ? Number(editing.duration_days) : null,
      max_group_size: editing.max_group_size ? Number(editing.max_group_size) : null,
      price_from: editing.price_from ? Number(editing.price_from) : null,
      currency: editing.currency || "USD",
      rating: editing.rating ? Number(editing.rating) : 4.9,
      review_count: editing.review_count ? Number(editing.review_count) : 0,
      difficulty: editing.difficulty || null,
      accommodation: editing.accommodation || null,
      meeting_point: editing.meeting_point || null,
      languages: editing.languages ?? ["English"],
      best_time: editing.best_time || null,
      departures: editing.departures || null,
      cancellation_note: editing.cancellation_note || null,
      highlights: editing.highlights ?? [],
      included: editing.included ?? [],
      not_included: editing.not_included ?? [],
      hero_image: editing.hero_image || null,
      hero_alt: editing.hero_alt || null,
      gallery: editing.gallery ?? [],
      is_featured: Boolean(editing.is_featured),
      is_popular: Boolean(editing.is_popular),
      sort_order: editing.sort_order ?? tours.length + 1,
      status,
      seo_title: editing.seo_title || null,
      seo_description: editing.seo_description || null,
    };

    let tourId = editing.id;
    if (tourId) {
      const { error } = await supabase.from("tours").update(payload).eq("id", tourId);
      if (error) {
        setSaving(false);
        toast({ type: "error", title: "Save failed", description: error.message });
        return;
      }
    } else {
      const { data: inserted, error } = await supabase
        .from("tours")
        .insert(payload)
        .select("id")
        .single();
      if (error || !inserted) {
        setSaving(false);
        toast({
          type: "error",
          title: "Save failed",
          description: error?.message || "Could not create tour",
        });
        return;
      }
      tourId = inserted.id;
    }

    // Replace itinerary blocks
    await supabase.from("tour_itinerary").delete().eq("tour_id", tourId);
    const validDays = itinerary.filter((d) => d.day_label.trim() && d.title.trim());
    if (validDays.length > 0) {
      await supabase.from("tour_itinerary").insert(
        validDays.map((d, idx) => ({
          tour_id: tourId,
          day_label: d.day_label.trim(),
          title: d.title.trim(),
          description: d.description.trim() || null,
          sort_order: idx + 1,
        }))
      );
    }

    setSaving(false);
    await triggerRevalidate();
    toast({
      type: "success",
      title: status === "published" ? "Tour published" : "Tour draft saved",
    });
    setEditing(null);
    load();
  };

  const togglePopular = async (tour: Tour) => {
    const supabase = createSupabaseBrowserClient();
    await supabase
      .from("tours")
      .update({ is_popular: !tour.is_popular })
      .eq("id", tour.id);
    await triggerRevalidate();
    load();
  };

  const deleteTour = async (tour: Tour) => {
    if (!window.confirm(`Delete "${tour.title}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("tours").delete().eq("id", tour.id);
    await triggerRevalidate();
    toast({ type: "success", title: "Tour deleted" });
    load();
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= tours.length) return;
    const a = tours[idx];
    const b = tours[swapIdx];
    const supabase = createSupabaseBrowserClient();
    await Promise.all([
      supabase.from("tours").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("tours").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    await triggerRevalidate();
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-medium text-ink">Tours</h1>
          <p className="mt-1 text-sm text-slate">
            Create small-group tours, itineraries, pricing, and inclusions.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing({ ...EMPTY_TOUR });
            setItinerary([{ day_label: "Day 1", title: "Arrival", description: "" }]);
            setTab("basics");
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New tour
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tours..."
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
          <div className="p-8 text-center text-sm text-slate">Loading tours...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate">No tours found.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-mist text-xs text-slate">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Popular</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((t, idx) => (
                <tr key={t.id}>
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
                  <td className="px-4 py-3 font-semibold text-ink">{t.title}</td>
                  <td className="px-4 py-3 text-slate">{t.category}</td>
                  <td className="px-4 py-3 text-ink">${t.price_from}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => togglePopular(t)}
                      aria-label="Toggle popular"
                      className="rounded-full p-1.5 hover:bg-mist"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          t.is_popular ? "fill-sun text-sun" : "text-slate"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={t.status === "published" ? "lagoon" : "neutral"}>
                      {t.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button variant="outline" size="md" onClick={() => openEdit(t)}>
                        Edit
                      </Button>
                      <button
                        type="button"
                        onClick={() => deleteTour(t)}
                        aria-label={`Delete ${t.title}`}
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
        title={editing?.id ? `Edit ${editing.title}` : "New tour"}
        maxWidthClass="max-w-4xl"
      >
        {editing && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2 border-b border-line pb-3">
              {(
                [
                  ["basics", "Basics & Pricing"],
                  ["itinerary", "Itinerary"],
                  ["included", "Included & Highlights"],
                  ["details", "Good to know"],
                  ["media", "Media"],
                  ["seo", "SEO"],
                ] as Array<[TourTab, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition-colors ${
                    tab === key
                      ? "bg-ink text-white"
                      : "bg-mist text-ink hover:bg-line"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "basics" && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink">Title *</label>
                    <input
                      type="text"
                      value={editing.title || ""}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          title: e.target.value,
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
                      onChange={(e) =>
                        setEditing({ ...editing, slug: slugify(e.target.value) })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink">Destination</label>
                    <select
                      value={editing.destination_id || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, destination_id: e.target.value || null })
                      }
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
                  <div>
                    <label className="block text-xs font-semibold text-ink">Category</label>
                    <input
                      type="text"
                      value={editing.category || ""}
                      onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink">Price from (USD)</label>
                    <input
                      type="number"
                      value={editing.price_from ?? ""}
                      onChange={(e) =>
                        setEditing({ ...editing, price_from: Number(e.target.value) })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink">Duration (days)</label>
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
                    <label className="block text-xs font-semibold text-ink">Max group size</label>
                    <input
                      type="number"
                      value={editing.max_group_size ?? ""}
                      onChange={(e) =>
                        setEditing({ ...editing, max_group_size: Number(e.target.value) })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                    />
                  </div>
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

                <div className="flex flex-wrap gap-6">
                  <label className="inline-flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.is_popular)}
                      onChange={(e) =>
                        setEditing({ ...editing, is_popular: e.target.checked })
                      }
                    />
                    Show in Popular Tours
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.is_featured)}
                      onChange={(e) =>
                        setEditing({ ...editing, is_featured: e.target.checked })
                      }
                    />
                    Featured
                  </label>
                </div>
              </div>
            )}

            {tab === "itinerary" && (
              <div className="space-y-4">
                {itinerary.map((item, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-2xl border border-line bg-mist p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-fjord">
                        Block {idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const copy = [...itinerary];
                            [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                            setItinerary(copy);
                          }}
                          className="rounded px-2 py-1 text-xs hover:bg-paper disabled:opacity-30"
                        >
                          Up
                        </button>
                        <button
                          type="button"
                          disabled={idx === itinerary.length - 1}
                          onClick={() => {
                            const copy = [...itinerary];
                            [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                            setItinerary(copy);
                          }}
                          className="rounded px-2 py-1 text-xs hover:bg-paper disabled:opacity-30"
                        >
                          Down
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setItinerary(itinerary.filter((_, i) => i !== idx))
                          }
                          className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Day 1"
                        value={item.day_label}
                        onChange={(e) => {
                          const copy = [...itinerary];
                          copy[idx].day_label = e.target.value;
                          setItinerary(copy);
                        }}
                        className="min-h-[38px] rounded-xl border border-line bg-paper px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Title"
                        value={item.title}
                        onChange={(e) => {
                          const copy = [...itinerary];
                          copy[idx].title = e.target.value;
                          setItinerary(copy);
                        }}
                        className="min-h-[38px] rounded-xl border border-line bg-paper px-3 text-sm sm:col-span-2"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Day description..."
                      value={item.description}
                      onChange={(e) => {
                        const copy = [...itinerary];
                        copy[idx].description = e.target.value;
                        setItinerary(copy);
                      }}
                      className="w-full rounded-xl border border-line bg-paper p-3 text-sm"
                    />
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() =>
                    setItinerary([
                      ...itinerary,
                      {
                        day_label: `Day ${itinerary.length + 1}`,
                        title: "",
                        description: "",
                      },
                    ])
                  }
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add itinerary day
                </Button>
              </div>
            )}

            {tab === "included" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-ink">
                    Trip highlights (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={(editing.highlights || []).join("\n")}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        highlights: e.target.value.split("\n").filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink">
                      Included (one per line)
                    </label>
                    <textarea
                      rows={5}
                      value={(editing.included || []).join("\n")}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          included: e.target.value.split("\n").filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink">
                      Not included (one per line)
                    </label>
                    <textarea
                      rows={5}
                      value={(editing.not_included || []).join("\n")}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          not_included: e.target.value.split("\n").filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {tab === "details" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink">Difficulty</label>
                  <input
                    type="text"
                    value={editing.difficulty || ""}
                    onChange={(e) => setEditing({ ...editing, difficulty: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink">Accommodation</label>
                  <input
                    type="text"
                    value={editing.accommodation || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, accommodation: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink">Meeting point</label>
                  <input
                    type="text"
                    value={editing.meeting_point || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, meeting_point: e.target.value })
                    }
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
                <div>
                  <label className="block text-xs font-semibold text-ink">Departures</label>
                  <input
                    type="text"
                    value={editing.departures || ""}
                    onChange={(e) => setEditing({ ...editing, departures: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink">Cancellation note</label>
                  <input
                    type="text"
                    value={editing.cancellation_note || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, cancellation_note: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                  />
                </div>
              </div>
            )}

            {tab === "media" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-ink">Hero image URL</label>
                  <input
                    type="text"
                    value={editing.hero_image || ""}
                    onChange={(e) => setEditing({ ...editing, hero_image: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                  />
                </div>
                <ImageUploader
                  label="Upload hero image"
                  onUploaded={({ url, alt }) =>
                    setEditing({ ...editing, hero_image: url, hero_alt: alt })
                  }
                />
              </div>
            )}

            {tab === "seo" && (
              <div className="space-y-4">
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
                  <textarea
                    rows={3}
                    value={editing.seo_description || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, seo_description: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
              <Button variant="outline" onClick={() => saveTour("draft")} loading={saving}>
                Save draft
              </Button>
              {editing.status === "published" ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => saveTour("draft")}
                    loading={saving}
                  >
                    Unpublish
                  </Button>
                  <Button onClick={() => saveTour("published")} loading={saving}>
                    Update published
                  </Button>
                </>
              ) : (
                <Button onClick={() => saveTour("published")} loading={saving}>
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
