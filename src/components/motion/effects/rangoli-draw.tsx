"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function RangoliSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 64"
      fill="none"
      aria-hidden="true"
      className={`h-14 w-full max-w-md text-highlight ${className}`}
    >
      {/* Left & right temple vine lines */}
      <path
        data-draw
        d="M12 32 H152 M268 32 H408"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M44 32 C62 18, 86 18, 104 32 C86 46, 62 46, 44 32 Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        data-draw
        d="M316 32 C334 18, 358 18, 376 32 C358 46, 334 46, 316 32 Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Central 8-petal lotus mandala */}
      <circle data-draw cx="210" cy="32" r="24" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
      <circle data-draw cx="210" cy="32" r="14" stroke="currentColor" strokeWidth="1.3" />
      <path
        data-draw
        d="M210 6 L216 24 L236 32 L216 40 L210 58 L204 40 L184 32 L204 24 Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        data-draw
        d="M192 14 L210 26 L228 14 L216 32 L228 50 L210 38 L192 50 L204 32 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <circle cx="210" cy="32" r="3.5" fill="currentColor" />
      <circle cx="164" cy="32" r="2.2" fill="currentColor" />
      <circle cx="256" cy="32" r="2.2" fill="currentColor" />
    </svg>
  );
}

/**
 * GSAP line-draw animation for the Rangoli/Mandala divider.
 * Lazy-loaded via <HeavyEffect> only when motion is enabled.
 */
export function RangoliDraw({ label }: { label?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrapRef.current;
    if (!root) return;
    const paths = Array.from(root.querySelectorAll<SVGGeometryElement>("[data-draw]"));
    if (paths.length === 0) return;

    const ctx = gsap.context(() => {
      paths.forEach((el) => {
        const len = el.getTotalLength();
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.25,
        stagger: 0.08,
        ease: "power2.out",
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} aria-label={label} className="flex items-center justify-center">
      <RangoliSvg />
    </div>
  );
}
