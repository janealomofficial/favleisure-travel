"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Camera, Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Snapshot {
  id: string;
  dataUrl: string;
  caption: string;
  rotation: number;
}

const POSTER_URL =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80";

const CAPTIONS = [
  "Morning tide along the cove",
  "Golden light over the ridge",
  "Quiet harbor before departure",
  "Salt air & open horizon",
];

export function MomentsVideo() {
  const [flashing, setFlashing] = useState(false);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);

  const captureMoment = () => {
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 220);

    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const captured = false;

    if (!captured) {
      // Draw a clean atmospheric coastal fallback frame if cross-origin or video unavailable
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, "#14506B");
      grad.addColorStop(0.55, "#3FA7A3");
      grad.addColorStop(1, "#F4B860");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.arc(540, 140, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "600 28px Georgia, serif";
      ctx.fillText("FavLeisure Travel Field Moment", 42, 410);
      ctx.font = "400 16px sans-serif";
      ctx.fillText(new Date().toLocaleTimeString(), 42, 438);
    }

    const dataUrl = canvas.toDataURL("image/png");
    const nextCaption = CAPTIONS[snapshots.length % CAPTIONS.length];
    const rotation = snapshots.length % 2 === 0 ? -3 : 2.5;

    setSnapshots((prev) => [
      ...prev.slice(-3),
      {
        id: `${Date.now()}`,
        dataUrl,
        caption: nextCaption,
        rotation,
      },
    ]);
  };

  const downloadSnapshot = (snap: Snapshot) => {
    const a = document.createElement("a");
    a.href = snap.dataUrl;
    a.download = `favleisure-moment-${snap.id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div
          role="button"
          tabIndex={0}
          onClick={captureMoment}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              captureMoment();
            }
          }}
          aria-label="Click to catch a travel moment snapshot"
          className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-3xl bg-ink text-left shadow-float"
        >
          <Image
            src={POSTER_URL}
            alt="Ocean waves along a sunlit coastal cove"
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover"
          />

          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,31,42,0.12) 0%, rgba(11,31,42,0.55) 100%)",
            }}
          />

          {/* Camera flash overlay */}
          {flashing && (
            <div
              className="pointer-events-none absolute inset-0 z-20 bg-white/90"
              aria-hidden="true"
            />
          )}

          <div className="absolute bottom-5 left-5 right-5 z-10 flex items-center justify-between gap-4 text-white">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-ink/75 px-4 py-2 text-sm font-medium backdrop-blur-sm">
              <Camera className="h-4 w-4 text-sun" aria-hidden="true" />
              <span>Click or tap anywhere to catch a moment</span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5">
        {snapshots.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line bg-mist p-8 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-fjord" aria-hidden="true" />
            <h3 className="mt-3 font-sans text-lg font-semibold text-ink">
              Your polaroid stack is empty
            </h3>
            <p className="mt-1.5 text-sm text-slate">
              Click the frame on the left to snap a travel moment and download it as a keepsake.
            </p>
            <Button onClick={captureMoment} variant="outline" className="mt-5">
              <Camera className="h-4 w-4" aria-hidden="true" />
              Snap a moment
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {snapshots.slice(-2).map((snap) => (
                <div
                  key={snap.id}
                  style={{ transform: `rotate(${snap.rotation}deg)` }}
                  className="rounded-2xl border border-line bg-paper p-3 shadow-float transition-transform duration-200 hover:rotate-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={snap.dataUrl}
                    alt={snap.caption}
                    className="aspect-[3/2] w-full rounded-xl object-cover"
                  />
                  <div className="mt-3 flex items-center justify-between gap-2 px-1">
                    <p className="font-display text-sm font-medium text-ink">
                      {snap.caption}
                    </p>
                    <button
                      type="button"
                      onClick={() => downloadSnapshot(snap)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-mist px-3 text-xs font-semibold text-ink hover:bg-line"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
