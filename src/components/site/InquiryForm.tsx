"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { inquirySchema, type InquiryInput } from "@/lib/validators/inquiry";
import type { Destination, Tour } from "@/types/database";

export function InquiryForm({
  type = "plan_trip",
  destinations = [],
  tours = [],
  defaultDestinationId = "",
  defaultTourId = "",
  onSuccess,
}: {
  type?: "plan_trip" | "book_tour";
  destinations?: Pick<Destination, "id" | "name" | "slug">[];
  tours?: Pick<Tour, "id" | "title" | "slug">[];
  defaultDestinationId?: string;
  defaultTourId?: string;
  onSuccess?: () => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      type,
      name: "",
      email: "",
      phone: "",
      destination_id: defaultDestinationId,
      tour_id: defaultTourId,
      travel_dates: "",
      group_size: 2,
      budget: "$2,000 - $3,500",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: InquiryInput) => {
    setServerError("");
    if (!values.name || values.name.trim().length < 2) {
      setServerError("Please enter your full name.");
      return;
    }

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          type,
          group_size:
            typeof values.group_size === "number" && !Number.isNaN(values.group_size)
              ? values.group_size
              : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(
          data.error || "Could not send your inquiry. Please check your entries."
        );
        return;
      }
      setSubmitted(true);
      onSuccess?.();
    } catch {
      setServerError("Network error while sending. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-lagoon/40 bg-mist p-6 text-center sm:p-8"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-lagoon" aria-hidden="true" />
        <h3 className="mt-3 font-display text-2xl font-medium text-ink">
          We received your inquiry
        </h3>
        <p className="mt-2 text-sm text-slate">
          Thank you for reaching out. A regional route designer will reply within one working day with ideas, timings, and an honest price.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-name" className="block text-sm font-semibold text-ink">
            Full name *
          </label>
          <input
            id="inq-name"
            type="text"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "inq-name-err" : undefined}
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
            placeholder="Claire Miller"
            {...register("name")}
          />
          {errors.name && (
            <p id="inq-name-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inq-email" className="block text-sm font-semibold text-ink">
            Email address *
          </label>
          <input
            id="inq-email"
            type="email"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "inq-email-err" : undefined}
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
            placeholder="you@example.com"
            {...register("email")}
          />
          {errors.email && (
            <p id="inq-email-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-phone" className="block text-sm font-semibold text-ink">
            Phone (optional)
          </label>
          <input
            id="inq-phone"
            type="tel"
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
            placeholder="+1 (555) 012-3456"
            {...register("phone")}
          />
        </div>

        <div>
          <label htmlFor="inq-dates" className="block text-sm font-semibold text-ink">
            Preferred travel window
          </label>
          <input
            id="inq-dates"
            type="text"
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
            placeholder="e.g. September 2026"
            {...register("travel_dates")}
          />
        </div>
      </div>

      {(destinations.length > 0 || tours.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {destinations.length > 0 && (
            <div>
              <label htmlFor="inq-dest" className="block text-sm font-semibold text-ink">
                Destination
              </label>
              <select
                id="inq-dest"
                className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
                {...register("destination_id")}
              >
                <option value="">Not sure yet</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {tours.length > 0 && (
            <div>
              <label htmlFor="inq-tour" className="block text-sm font-semibold text-ink">
                Specific tour
              </label>
              <select
                id="inq-tour"
                className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
                {...register("tour_id")}
              >
                <option value="">Custom / undecided</option>
                {tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-size" className="block text-sm font-semibold text-ink">
            Group size
          </label>
          <input
            id="inq-size"
            type="number"
            min={1}
            max={30}
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
            {...register("group_size", { valueAsNumber: true })}
          />
        </div>

        <div>
          <label htmlFor="inq-budget" className="block text-sm font-semibold text-ink">
            Budget per person
          </label>
          <select
            id="inq-budget"
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
            {...register("budget")}
          >
            <option value="$1,500 - $2,000">$1,500 - $2,000</option>
            <option value="$2,000 - $3,500">$2,000 - $3,500</option>
            <option value="$3,500 - $5,000">$3,500 - $5,000</option>
            <option value="$5,000+">$5,000+</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="inq-msg" className="block text-sm font-semibold text-ink">
          Tell us about your trip
        </label>
        <textarea
          id="inq-msg"
          rows={4}
          className="mt-1.5 w-full rounded-2xl border border-line bg-paper p-4 text-sm text-ink focus:border-fjord focus:outline-none"
          placeholder="Pace preferences, must-see places, dietary notes, or questions..."
          {...register("message")}
        />
      </div>

      {serverError && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {serverError}
        </p>
      )}

      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
        {type === "book_tour" ? "Request booking" : "Send trip inquiry"}
      </Button>
    </form>
  );
}
