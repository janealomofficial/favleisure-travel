"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/admin-helpers";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const SETTING_KEYS = [
  { key: "seo_defaults", label: "Brand & SEO defaults" },
  { key: "contact", label: "Contact details" },
  { key: "socials", label: "Social links" },
  { key: "hero_slides", label: "Hero slides" },
  { key: "stats", label: "Stats row" },
  { key: "steps", label: "How it works steps" },
  { key: "about", label: "About page content" },
] as const;

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [activeKey, setActiveKey] = useState<string>("seo_defaults");
  const [settingsMap, setSettingsMap] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase.from("site_settings").select("key, value");
    const next: Record<string, string> = {};
    (data || []).forEach((row) => {
      next[row.key] = JSON.stringify(row.value, null, 2);
    });
    setSettingsMap(next);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    const raw = settingsMap[activeKey] || "{}";
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      toast({
        type: "error",
        title: "Invalid JSON format",
        description: "Please check your quotes and commas before saving.",
      });
      return;
    }

    setSaving(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: activeKey, value: parsed }, { onConflict: "key" });
    setSaving(false);

    if (error) {
      toast({ type: "error", title: "Save failed", description: error.message });
      return;
    }

    await triggerRevalidate();
    toast({ type: "success", title: "Site settings updated" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-ink">Site settings</h1>
        <p className="mt-1 text-sm text-slate">
          Edit hero slides, brand numbers, how-it-works steps, contact details, socials, and about content.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SETTING_KEYS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActiveKey(item.key)}
            className={`min-h-[40px] rounded-full border px-4 text-xs font-semibold ${
              activeKey === item.key
                ? "border-ink bg-ink text-white"
                : "border-line bg-paper text-ink hover:bg-mist"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-paper p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink">
            Editing: <code className="rounded bg-mist px-2 py-0.5">{activeKey}</code>
          </p>
          <Button onClick={save} loading={saving}>
            Save settings
          </Button>
        </div>

        <textarea
          rows={18}
          value={settingsMap[activeKey] || ""}
          onChange={(e) =>
            setSettingsMap((prev) => ({ ...prev, [activeKey]: e.target.value }))
          }
          className="w-full rounded-2xl border border-line bg-mist p-4 font-mono text-xs text-ink focus:border-fjord focus:outline-none"
        />
      </div>
    </div>
  );
}
