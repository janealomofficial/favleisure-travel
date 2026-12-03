"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    urlError === "unauthorized"
      ? "Your account does not have staff access to the CMS."
      : urlError === "config"
      ? "Supabase environment variables are not configured yet."
      : ""
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (!profile || (profile.role !== "admin" && profile.role !== "editor")) {
        await supabase.auth.signOut();
        setError("Your account does not have admin or editor access.");
        setLoading(false);
        return;
      }

      window.location.assign("/admin");
    } catch {
      setError("Could not sign in. Please check your connection and Supabase settings.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label htmlFor="login-email" className="block text-sm font-semibold text-ink">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
          placeholder="admin@favleisuretravel.com"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="block text-sm font-semibold text-ink">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-line bg-paper px-4 text-sm text-ink focus:border-fjord focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" loading={loading} className="w-full">
        Sign in to CMS
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-line bg-paper p-8 shadow-float">
        <Link href="/" className="inline-flex items-center gap-2.5 text-ink">
          <Image src="/logo.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
          <span className="font-display text-xl font-medium">FavLeisure Travel CMS</span>
        </Link>
        <h1 className="mt-5 font-display text-3xl font-medium text-ink">
          Staff sign in
        </h1>
        <p className="mt-1.5 text-sm text-slate">
          Sign in to manage destinations, tours, journal articles, and inquiries.
        </p>

        <Suspense fallback={<div className="mt-6 h-48 animate-pulse rounded-2xl bg-mist" />}>
          <LoginFormInner />
        </Suspense>

        <div className="mt-6 border-t border-line pt-4 text-center">
          <Link href="/" className="text-xs font-semibold text-fjord hover:underline">
            Back to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
