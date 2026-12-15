"use client";

import { useState } from "react";

import { Icon } from "@/components/primitives/icon";
import type { ImageData } from "@/lib/schema";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  zoomHint,
}: {
  images: ImageData[];
  zoomHint: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const current = images[activeIdx] ?? images[0];
  if (!current) return null;

  function handlePointerMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  }

  return (
    <div className="space-y-3">
      <div
        onClick={() => setZoomed((z) => !z)}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setZoomed(false)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setZoomed((z) => !z);
          }
        }}
        aria-label={zoomHint}
        className="group relative aspect-[3/4] cursor-zoom-in overflow-hidden rounded-xl border bg-muted"
      >
        <img
          src={current.src}
          alt={current.alt}
          width={current.width}
          height={current.height}
          className={cn(
            "size-full object-cover transition-transform duration-300",
            zoomed ? "scale-175 cursor-zoom-out" : "scale-100",
          )}
          style={zoomed ? { transformOrigin: `${origin.x}% ${origin.y}%` } : undefined}
        />
        <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium shadow-sm">
          <Icon name="zoom-in" className="size-3.5" />
          {zoomHint}
        </span>
      </div>

      {images.length > 1 ? (
        <div className="flex gap-3">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => {
                setActiveIdx(i);
                setZoomed(false);
              }}
              aria-label={`View image ${i + 1}`}
              className={cn(
                "aspect-[3/4] w-20 overflow-hidden rounded-lg border transition-all",
                i === activeIdx ? "ring-2 ring-primary ring-offset-2" : "opacity-75 hover:opacity-100",
              )}
            >
              <img src={img.src} alt={img.alt} className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
