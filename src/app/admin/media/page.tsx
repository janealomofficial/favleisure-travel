"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { useToast } from "@/components/ui/Toast";
import type { MediaItem } from "@/types/database";

export default function AdminMediaPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [editingAltId, setEditingAltId] = useState<string | null>(null);
  const [altValue, setAltValue] = useState("");

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("media")
      .select("*")
      .order("created_at", { ascending: false });
    setItems((data as MediaItem[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast({ type: "success", title: "URL copied" });
  };

  const saveAlt = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    await supabase.from("media").update({ alt: altValue }).eq("id", id);
    setEditingAltId(null);
    toast({ type: "success", title: "Alt text updated" });
    load();
  };

  const remove = async (item: MediaItem) => {
    if (
      !window.confirm(
        `Delete this image? If it is used on a published tour, destination, or post, that page will show a broken image.`
      )
    ) {
      return;
    }
    const supabase = createSupabaseBrowserClient();
    await supabase.storage.from("media").remove([item.path]);
    await supabase.from("media").delete().eq("id", item.id);
    toast({ type: "success", title: "Media deleted" });
    load();
  };

  const filtered = items.filter((m) =>
    search.trim()
      ? (m.alt || m.path).toLowerCase().includes(search.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-ink">Media library</h1>
        <p className="mt-1 text-sm text-slate">
          Upload photos (auto-resized to max 2400px WebP), edit alt text, or copy URLs.
        </p>
      </div>

      <ImageUploader
        multiple
        requireAlt={false}
        label="Drag & drop multiple images or click to upload"
        onUploaded={() => load()}
      />

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search media by alt text or filename..."
        className="min-h-[40px] w-full max-w-sm rounded-full border border-line bg-paper px-4 text-sm"
      />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-paper p-10 text-center text-sm text-slate">
          No uploaded media yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-line bg-paper"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.alt || "Uploaded media"}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="space-y-2 p-3 text-xs">
                {editingAltId === item.id ? (
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={altValue}
                      onChange={(e) => setAltValue(e.target.value)}
                      className="min-h-[32px] flex-1 rounded-lg border border-line px-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => saveAlt(item.id)}
                      className="rounded-lg bg-ink px-2.5 text-white"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAltId(item.id);
                      setAltValue(item.alt || "");
                    }}
                    className="block w-full truncate text-left font-medium text-ink hover:text-fjord"
                  >
                    {item.alt || "Click to add alt text"}
                  </button>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => copyUrl(item.url)}
                    className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 font-semibold text-ink hover:bg-line"
                  >
                    <Copy className="h-3 w-3" />
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    aria-label="Delete media"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
