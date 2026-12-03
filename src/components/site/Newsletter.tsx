"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function Newsletter({ variant = "light" }: { variant?: "light" | "dark" }) {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const isLight = variant === "light";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "newsletter",
          email: email.trim(),
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe right now. Please try again.");
        return;
      }
      setStatus("success");
      setMessage("You are on the list. Expect seasonal routes and new departures.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please check your connection and try again.");
    }
  };

  if (status === "success") {
    return (
      <div
        role="status"
        className={cn(
          "flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs",
          isLight
            ? "border-lagoon/40 bg-mist text-ink"
            : "border-white/15 bg-white/10 text-white"
        )}
      >
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lagoon" aria-hidden="true" />
        <p>{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-sm space-y-2">
      <label
        htmlFor="newsletter-email"
        className={cn(
          "block text-xs font-semibold",
          isLight ? "text-ink" : "text-white/90"
        )}
      >
        Seasonal notes &amp; new departures
      </label>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-describedby={status === "error" ? "newsletter-error" : undefined}
          className={cn(
            "min-h-[44px] flex-1 rounded-full border px-4 text-sm focus:border-fjord focus:outline-none",
            isLight
              ? "border-line bg-mist text-ink placeholder:text-slate"
              : "border-white/20 bg-white/10 text-white placeholder:text-white/50"
          )}
        />
        <Button
          type="submit"
          variant={isLight ? "solid" : "light"}
          size="md"
          loading={status === "loading"}
          className="shrink-0"
        >
          Subscribe
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
      {status === "error" && (
        <p
          id="newsletter-error"
          role="alert"
          className={cn("text-xs", isLight ? "text-red-600" : "text-sun")}
        >
          {message}
        </p>
      )}
    </form>
  );
}
