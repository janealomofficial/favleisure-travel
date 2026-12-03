"use client";

import React, { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

async function resizeToWebP(
  file: File,
  maxDim = 2400
): Promise<{ blob: Blob; width: number; height: number }> {
  const img = new Image();
  const objectUrl = URL.createObjectURL(file);

  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not decode image"));
      img.src = objectUrl;
    });

    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("WebP conversion failed"))),
        "image/webp",
        0.86
      );
    });

    return { blob, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function ImageUploader({
  onUploaded,
  multiple = false,
  requireAlt = true,
  label = "Upload image",
}: {
  onUploaded: (item: { url: string; alt: string; path: string }) => void;
  multiple?: boolean;
  requireAlt?: boolean;
  label?: string;
}) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [altText, setAltText] = useState("");
  const [error, setError] = useState("");

  const processFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");

    if (requireAlt && !altText.trim()) {
      setError("Please enter descriptive alt text before uploading.");
      return;
    }

    setUploading(true);
    const supabase = createSupabaseBrowserClient();

    try {
      const list = multiple ? Array.from(files) : [files[0]];
      for (const file of list) {
        if (!ALLOWED_TYPES.includes(file.type)) {
          setError(`Unsupported file type (${file.type}). Use JPG, PNG, WebP, or AVIF.`);
          continue;
        }
        if (file.size > MAX_BYTES) {
          setError(`"${file.name}" exceeds the 10 MB limit.`);
          continue;
        }

        const { blob, width, height } = await resizeToWebP(file);
        const safeName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9-_]/g, "-");
        const path = `uploads/${Date.now()}-${safeName}.webp`;

        const { error: uploadErr } = await supabase.storage
          .from("media")
          .upload(path, blob, {
            contentType: "image/webp",
            upsert: false,
          });

        if (uploadErr) {
          throw new Error(uploadErr.message);
        }

        const { data: pub } = supabase.storage.from("media").getPublicUrl(path);
        const url = pub.publicUrl;
        const finalAlt = altText.trim() || safeName;

        await supabase.from("media").insert({
          path,
          url,
          alt: finalAlt,
          width,
          height,
          size_bytes: blob.size,
        });

        onUploaded({ url, alt: finalAlt, path });
        toast({
          type: "success",
          title: "Image uploaded",
          description: `Resized to ${width}×${height}px WebP.`,
        });
      }
      setAltText("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setError(msg);
      toast({ type: "error", title: "Upload failed", description: msg });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-mist p-4">
      <div>
        <label className="block text-xs font-semibold text-ink">
          Alt text {requireAlt ? "*" : "(optional)"}
        </label>
        <input
          type="text"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Describe the photo for screen readers..."
          className="mt-1 min-h-[40px] w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink"
        />
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors",
          dragging ? "border-fjord bg-paper" : "border-line bg-paper/70 hover:bg-paper"
        )}
      >
        <UploadCloud className="h-6 w-6 text-fjord" aria-hidden="true" />
        <p className="mt-2 text-xs font-semibold text-ink">
          {uploading ? "Resizing & uploading..." : label}
        </p>
        <p className="mt-0.5 text-[11px] text-slate">
          Drag &amp; drop or click (JPG, PNG, WebP up to 10 MB; auto-resized to WebP)
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={multiple}
          onChange={(e) => processFiles(e.target.files)}
          className="hidden"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
