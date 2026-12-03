import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const supabase = createSupabaseServerClient();

  const [
    { data: destinations },
    { data: tours },
    { data: posts },
    { data: inquiries },
  ] = await Promise.all([
    supabase.from("destinations").select("id, status"),
    supabase.from("tours").select("id, status"),
    supabase.from("posts").select("id, status"),
    supabase
      .from("inquiries")
      .select("id, type, name, email, status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const countByStatus = (rows: Array<{ status: string }> | null) => ({
    published: (rows || []).filter((r) => r.status === "published").length,
    draft: (rows || []).filter((r) => r.status === "draft").length,
  });

  const destCounts = countByStatus(destinations);
  const tourCounts = countByStatus(tours);
  const postCounts = countByStatus(posts);
  const newInquiries = (inquiries || []).filter((i) => i.status === "new").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-medium text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-slate">
            Overview of published content and recent traveler inquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button href="/admin/posts?new=1" size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New post
          </Button>
          <Button href="/admin/tours?new=1" variant="outline" size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New tour
          </Button>
          <Button href="/admin/destinations?new=1" variant="outline" size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New destination
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-xs font-semibold text-slate">Destinations</p>
          <p className="mt-2 font-display text-3xl font-medium text-ink">
            {destCounts.published}
          </p>
          <p className="mt-1 text-xs text-slate">
            {destCounts.draft} drafts
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-xs font-semibold text-slate">Tours</p>
          <p className="mt-2 font-display text-3xl font-medium text-ink">
            {tourCounts.published}
          </p>
          <p className="mt-1 text-xs text-slate">
            {tourCounts.draft} drafts
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-xs font-semibold text-slate">Journal posts</p>
          <p className="mt-2 font-display text-3xl font-medium text-ink">
            {postCounts.published}
          </p>
          <p className="mt-1 text-xs text-slate">
            {postCounts.draft} drafts
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-xs font-semibold text-slate">New inquiries</p>
          <p className="mt-2 font-display text-3xl font-medium text-fjord">
            {newInquiries}
          </p>
          <p className="mt-1 text-xs text-slate">Awaiting reply</p>
        </div>
      </div>

      {/* Latest Inquiries */}
      <div className="rounded-2xl border border-line bg-paper p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-sans text-lg font-semibold text-ink">
            Latest inquiries
          </h2>
          <Link
            href="/admin/inquiries"
            className="text-xs font-semibold text-fjord hover:underline"
          >
            View all inquiries
          </Link>
        </div>

        {!inquiries || inquiries.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate">
            No inquiries yet. Submissions from the contact form and tour booking modal appear here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-slate">
                <tr>
                  <th className="py-2.5 pr-4">Traveler</th>
                  <th className="py-2.5 pr-4">Type</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {inquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-ink">{inq.name || "Subscriber"}</p>
                      <p className="text-xs text-slate">{inq.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs capitalize text-slate">
                      {inq.type.replace("_", " ")}
                    </td>
                    <td className="py-3 pr-4">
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
                    <td className="py-3 text-xs text-slate">
                      {formatDate(inq.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
