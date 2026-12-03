"use client";

import React, { useState } from "react";
import { Calendar, Check, Share2, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { InquiryForm } from "./InquiryForm";
import { formatCurrency } from "@/lib/utils";
import type { Tour } from "@/types/database";

export function BookingCard({ tour }: { tour: Tour }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: tour.title, url });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast({
        type: "success",
        title: "Link copied",
        description: "Tour link copied to your clipboard.",
      });
    } catch {
      toast({
        type: "error",
        title: "Could not copy link",
        description: "Please copy the URL from your browser bar.",
      });
    }
  };

  return (
    <>
      <aside className="rounded-3xl border border-line bg-paper p-6 shadow-float lg:sticky lg:top-28 lg:p-7">
        <div className="flex items-baseline justify-between gap-3 border-b border-line pb-5">
          <div>
            <p className="text-xs font-medium text-slate">From</p>
            <p className="font-display text-3xl font-medium text-ink">
              {formatCurrency(tour.price_from, tour.currency)}
            </p>
            <p className="text-xs text-slate">per person</p>
          </div>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share this tour"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink hover:bg-mist"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="my-5 space-y-3 text-sm">
          {tour.duration_days != null && (
            <div className="flex items-center justify-between">
              <dt className="inline-flex items-center gap-2 text-slate">
                <Calendar className="h-4 w-4 text-fjord" aria-hidden="true" />
                Length
              </dt>
              <dd className="font-semibold text-ink">{tour.duration_days} days</dd>
            </div>
          )}
          {tour.max_group_size != null && (
            <div className="flex items-center justify-between">
              <dt className="inline-flex items-center gap-2 text-slate">
                <Users className="h-4 w-4 text-fjord" aria-hidden="true" />
                Group size
              </dt>
              <dd className="font-semibold text-ink">Max {tour.max_group_size}</dd>
            </div>
          )}
          {tour.best_time && (
            <div className="flex items-center justify-between">
              <dt className="text-slate">Best time</dt>
              <dd className="font-semibold text-ink">{tour.best_time}</dd>
            </div>
          )}
          {tour.departures && (
            <div className="flex items-center justify-between">
              <dt className="text-slate">Departures</dt>
              <dd className="font-semibold text-ink">{tour.departures}</dd>
            </div>
          )}
        </dl>

        <Button onClick={() => setOpen(true)} size="lg" className="w-full">
          Book this tour
        </Button>

        {tour.cancellation_note && (
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lagoon" aria-hidden="true" />
            <span>{tour.cancellation_note}</span>
          </p>
        )}
      </aside>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-paper/95 px-5 py-3 backdrop-blur-md lg:hidden">
        <div>
          <p className="text-xs text-slate">From</p>
          <p className="font-display text-xl font-medium text-ink">
            {formatCurrency(tour.price_from, tour.currency)}
          </p>
        </div>
        <Button onClick={() => setOpen(true)} size="md">
          Book this tour
        </Button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Book ${tour.title}`}
        description="Reserve a spot or ask our route designers about upcoming departure dates."
      >
        <InquiryForm
          type="book_tour"
          defaultTourId={tour.id}
          defaultDestinationId={tour.destination_id ?? ""}
          tours={[{ id: tour.id, title: tour.title, slug: tour.slug }]}
        />
      </Modal>
    </>
  );
}
