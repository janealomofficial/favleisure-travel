"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/admin-helpers";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { slugify } from "@/lib/utils";
import type { BlogCategory } from "@/types/database";

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<BlogCategory[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase.from("blog_categories").select("*").order("name");
    setItems((data as BlogCategory[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("blog_categories").insert({
      name: name.trim(),
      slug: (slug || slugify(name)).trim(),
    });
    setSaving(false);
    if (error) {
      toast({ type: "error", title: "Could not add category", description: error.message });
      return;
    }
    setName("");
    setSlug("");
    await triggerRevalidate();
    toast({ type: "success", title: "Category added" });
    load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this category?")) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("blog_categories").delete().eq("id", id);
    await triggerRevalidate();
    toast({ type: "success", title: "Category deleted" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-ink">Categories</h1>
        <p className="mt-1 text-sm text-slate">Organize travel journal articles by topic.</p>
      </div>

      <form
        onSubmit={add}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-paper p-5 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-semibold text-ink">Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSlug(slugify(e.target.value));
            }}
            placeholder="Slow Travel"
            className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-semibold text-ink">Slug</label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="slow-travel"
            className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
          />
        </div>
        <Button type="submit" loading={saving}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add category
        </Button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-line bg-paper">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-mist text-xs text-slate">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-semibold text-ink">{c.name}</td>
                <td className="px-4 py-3 text-slate">{c.slug}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => remove(c.id)}
                    aria-label={`Delete ${c.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
