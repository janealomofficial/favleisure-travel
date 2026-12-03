"use client";

import React from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mist px-5 text-center">
      <p className="text-sm font-semibold text-fjord">Something went wrong</p>
      <h1 className="mt-2 font-display text-4xl font-medium text-ink">
        We hit an unexpected detour
      </h1>
      <p className="mt-3 max-w-md text-base text-slate">
        Please try reloading the page, or head back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={reset} size="lg">
          Try again
        </Button>
        <Button href="/" variant="outline" size="lg">
          Go home
        </Button>
      </div>
    </div>
  );
}
