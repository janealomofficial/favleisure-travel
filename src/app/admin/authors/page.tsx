"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/admin-helpers";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { ImageUploader } from "@/components/admin/ImageUploader";
import type { Author } from "@/types/database";

export default function AdminAuthorsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Author[]>([]);
  const [editing, setEditing] = useState<Partial<Author> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase.from("authors").select("*").order("name");
    setItems((data as Author[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!editing?.name?.trim()) {
      toast({ type: "error", title: "Author name is required" });
      return;
    }
    setSaving(true);
    const supabase = createSupabaseBrowserClient();
    const payload = {
      name: editing.name.trim(),
      avatar_url: editing.avatar_url || null,
      bio: editing.bio || null,
    };
    const { error } = editing.id
      ? await supabase.from("authors").update(payload).eq("id", editing.id)
      : await supabase.from("authors").insert(payload);
    setSaving(false);
    if (error) {
      toast({ type: "error", title: "Save failed", description: error.message });
      return;
    }
    await triggerRevalidate();
    toast({ type: "success", title: "Author saved" });
    setEditing(null);
    load();
  };

  const remove = async (a: Author) => {
    if (!window.confirm(`Delete author "${a.name}"?`)) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.from("authors").delete().eq("id", a.id);
    await triggerRevalidate();
    toast({ type: "success", title: "Author deleted" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium text-ink">Authors</h1>
          <p className="mt-1 text-sm text-slate">Manage journal writers and bios.</p>
        </div>
        <Button onClick={() => setEditing({ name: "", avatar_url: "", bio: "" })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New author
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((a) => (
          <div
            key={a.id}
            className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-5"
          >
            <div>
              <p className="font-semibold text-ink">{a.name}</p>
              <p className="mt-1 text-xs text-slate">{a.bio || "No bio"}</p>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" size="md" onClick={() => setEditing(a)}>
                Edit
              </Button>
              <button
                type="button"
                onClick={() => remove(a)}
                aria-label={`Delete ${a.name}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Edit author" : "New author"}
      >
        {editing && (
          <div className="space-y-4">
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
              <label className="block text-xs font-semibold text-ink">Bio</label>
              <textarea
                rows={3}
                value={editing.bio || ""}
                onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
                className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">Avatar URL</label>
              <input
                type="text"
                value={editing.avatar_url || ""}
                onChange={(e) => setEditing({ ...editing, avatar_url: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
              />
              <div className="mt-2">
                <ImageUploader
                  label="Upload avatar"
                  onUploaded={({ url }) => setEditing({ ...editing, avatar_url: url })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button onClick={save} loading={saving}>
                Save author
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
