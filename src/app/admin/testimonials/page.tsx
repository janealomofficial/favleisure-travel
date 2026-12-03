"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/admin-helpers";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { Testimonial } from "@/types/database";

export default function AdminTestimonialsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [editing, setEditing] = useState<Partial<Testimonial> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true });
    setItems((data as Testimonial[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!editing?.name?.trim() || !editing.quote?.trim()) {
      toast({ type: "error", title: "Name and quote are required" });
      return;
    }
    setSaving(true);
    const supabase = createSupabaseBrowserClient();
    const payload = {
      name: editing.name.trim(),
      quote: editing.quote.trim(),
      destination_label: editing.destination_label || null,
      rating: editing.rating ?? 5,
      is_visible: editing.is_visible ?? true,
      sort_order: editing.sort_order ?? items.length + 1,
    };
    const { error } = editing.id
      ? await supabase.from("testimonials").update(payload).eq("id", editing.id)
      : await supabase.from("testimonials").insert(payload);
    setSaving(false);
    if (error) {
      toast({ type: "error", title: "Save failed", description: error.message });
      return;
    }
    await triggerRevalidate();
    toast({ type: "success", title: "Testimonial saved" });
    setEditing(null);
    load();
  };

  const remove = async (t: Testimonial) => {
    if (!window.confirm(`Delete testimonial from "${t.name}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("testimonials").delete().eq("id", t.id);
    await triggerRevalidate();
    toast({ type: "success", title: "Testimonial deleted" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium text-ink">Testimonials</h1>
          <p className="mt-1 text-sm text-slate">
            Manage traveler reviews shown in the Home page marquee.
          </p>
        </div>
        <Button
          onClick={() =>
            setEditing({
              name: "",
              quote: "",
              destination_label: "",
              rating: 5,
              is_visible: true,
            })
          }
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New testimonial
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-mist text-xs text-slate">
            <tr>
              <th className="px-4 py-3">Traveler</th>
              <th className="px-4 py-3">Quote</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Visible</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-semibold text-ink">{t.name}</td>
                <td className="max-w-md truncate px-4 py-3 text-slate">{t.quote}</td>
                <td className="px-4 py-3 text-slate">{t.destination_label || "—"}</td>
                <td className="px-4 py-3">
                  <Badge variant={t.is_visible ? "lagoon" : "neutral"}>
                    {t.is_visible ? "Visible" : "Hidden"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <Button variant="outline" size="md" onClick={() => setEditing(t)}>
                      Edit
                    </Button>
                    <button
                      type="button"
                      onClick={() => remove(t)}
                      aria-label={`Delete ${t.name}`}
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
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Edit testimonial" : "New testimonial"}
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink">Name *</label>
                <input
                  type="text"
                  value={editing.name || ""}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink">Destination</label>
                <input
                  type="text"
                  value={editing.destination_label || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, destination_label: e.target.value })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">Quote *</label>
              <textarea
                rows={3}
                value={editing.quote || ""}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
                className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
              />
            </div>

            <div className="flex items-center gap-6">
              <div>
                <label className="block text-xs font-semibold text-ink">Rating (1-5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={editing.rating ?? 5}
                  onChange={(e) =>
                    setEditing({ ...editing, rating: Number(e.target.value) })
                  }
                  className="mt-1 min-h-[40px] w-24 rounded-xl border border-line px-3 text-sm"
                />
              </div>
              <label className="mt-5 inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={editing.is_visible ?? true}
                  onChange={(e) =>
                    setEditing({ ...editing, is_visible: e.target.checked })
                  }
                />
                Show on site
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button onClick={save} loading={saving}>
                Save testimonial
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
