import React from "react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mist px-5 text-center">
      <p className="text-sm font-semibold text-fjord">404</p>
      <h1 className="mt-2 font-display text-4xl font-medium text-ink md:text-5xl">
        This trail doesn&apos;t exist
      </h1>
      <p className="mt-3 max-w-md text-base text-slate">
        The page you are looking for may have moved or been archived. Let&apos;s get you back to the map.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/" size="lg">
          Back to home
        </Button>
        <Button href="/tours" variant="outline" size="lg">
          Browse tours
        </Button>
      </div>
    </div>
  );
}
