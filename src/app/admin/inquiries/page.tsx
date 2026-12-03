"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";
import type { Inquiry, InquiryStatus } from "@/types/database";

export default function AdminInquiriesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Inquiry[]>([]);
  const [filter, setFilter] = useState<"all" | InquiryStatus>("all");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("inquiries")
      .select("*, destination:destinations(name, slug), tour:tours(title, slug)")
      .order("created_at", { ascending: false });
    setItems((data as Inquiry[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter((i) =>
    filter === "all" ? true : i.status === filter
  );

  const updateInquiry = async (status: InquiryStatus) => {
    if (!selected) return;
    setSaving(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("inquiries")
      .update({ status, notes })
      .eq("id", selected.id);
    setSaving(false);
    if (error) {
      toast({ type: "error", title: "Update failed", description: error.message });
      return;
    }
    toast({ type: "success", title: "Inquiry updated" });
    setSelected(null);
    load();
  };

  const exportCsv = () => {
    const headers = [
      "Date",
      "Type",
      "Status",
      "Name",
      "Email",
      "Phone",
      "Destination",
      "Tour",
      "Dates",
      "GroupSize",
      "Budget",
      "Message",
      "Notes",
    ];
    const rows = filtered.map((r) => [
      r.created_at,
      r.type,
      r.status,
      r.name || "",
      r.email,
      r.phone || "",
      r.destination?.name || "",
      r.tour?.title || "",
      r.travel_dates || "",
      r.group_size ?? "",
      r.budget || "",
      (r.message || "").replace(/"/g, '""'),
      (r.notes || "").replace(/"/g, '""'),
    ]);
    const csv = [
      headers.join(","),
      ...rows.map((row) => row.map((v) => `"${v}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `favleisure-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-medium text-ink">Inquiries</h1>
          <p className="mt-1 text-sm text-slate">
            Trip planning requests, tour bookings, and newsletter signups.
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "new", "contacted", "closed"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`min-h-[40px] rounded-full border px-4 text-xs font-semibold capitalize ${
              filter === st
                ? "border-ink bg-ink text-white"
                : "border-line bg-paper text-ink hover:bg-mist"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-mist text-xs text-slate">
            <tr>
              <th className="px-4 py-3">Traveler</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Interest</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((inq) => (
              <tr key={inq.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{inq.name || "Subscriber"}</p>
                  <p className="text-xs text-slate">{inq.email}</p>
                </td>
                <td className="px-4 py-3 text-xs capitalize text-slate">
                  {inq.type.replace("_", " ")}
                </td>
                <td className="px-4 py-3 text-xs text-ink">
                  {inq.tour?.title || inq.destination?.name || "General"}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={
                      inq.status === "new"
                        ? "sun"
                        : inq.status === "contacted"
                        ? "lagoon"
                        : "neutral"
                    }
                  >
                    {inq.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs text-slate">
                  {formatDate(inq.created_at)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => {
                      setSelected(inq);
                      setNotes(inq.notes || "");
                    }}
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || selected?.email || "Inquiry"}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <dl className="grid gap-3 rounded-2xl bg-mist p-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate">Email</dt>
                <dd className="font-semibold text-ink">{selected.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate">Phone</dt>
                <dd className="font-semibold text-ink">{selected.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate">Travel dates</dt>
                <dd className="font-semibold text-ink">
                  {selected.travel_dates || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate">Group / Budget</dt>
                <dd className="font-semibold text-ink">
                  {selected.group_size || "—"} · {selected.budget || "—"}
                </dd>
              </div>
            </dl>

            {selected.message && (
              <div>
                <p className="text-xs font-semibold text-slate">Message</p>
                <p className="mt-1 whitespace-pre-wrap rounded-2xl border border-line p-4 text-ink">
                  {selected.message}
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink">
                Internal staff notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line p-3 text-sm"
                placeholder="Notes on follow-up call, quote sent..."
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              <Button
                variant="outline"
                loading={saving}
                onClick={() => updateInquiry("contacted")}
              >
                Mark contacted
              </Button>
              <Button loading={saving} onClick={() => updateInquiry("closed")}>
                Mark closed
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
