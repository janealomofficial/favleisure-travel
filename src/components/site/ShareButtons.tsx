"use client";

import React from "react";
import { Link2, Share2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

export function ShareButtons({ title }: { title: string }) {
  const { toast } = useToast();

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({
        type: "success",
        title: "Link copied",
        description: "Article link copied to your clipboard.",
      });
    } catch {
      toast({
        type: "error",
        title: "Copy failed",
        description: "Copy the link directly from your browser address bar.",
      });
    }
  };

  const nativeShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // user cancelled
      }
    }
    copyLink();
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={nativeShare}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-paper px-4 text-xs font-semibold text-ink hover:bg-mist"
      >
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        Share
      </button>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-paper px-4 text-xs font-semibold text-ink hover:bg-mist"
      >
        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        Copy link
      </button>
    </div>
  );
}
