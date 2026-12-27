"use client";

import React, { useEffect, useRef, useState } from "react";
import { FOOTER_SIGNATURE } from "@/config/signature";
import { cn } from "@/lib/utils";

/**
 * Animated inline SVG signature.
 * Draws smoothly once when scrolled into view via CSS stroke-dashoffset; click to replay.
 */
export function SignatureMark({ className }: { className?: string }) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const [drawn, setDrawn] = useState(false);
  const [playKey, setPlayKey] = useState(0);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = window.requestAnimationFrame(() => setDrawn(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function replay() {
    setDrawn(false);
    setPlayKey((k) => k + 1);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setDrawn(true));
    });
  }

  const total = FOOTER_SIGNATURE.strokes.length;
  const totalSpreadMs = Math.min(1150, Math.max(420, total * 9));
  const displayHeight = Math.round(FOOTER_SIGNATURE.height * 1.2);
  const displayWidth = Math.round(FOOTER_SIGNATURE.width * 1.2);

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={replay}
      title="Replay signature"
      aria-label="Richmond Olorunsogo signature, click to replay animation"
      className={cn(
        "group inline-flex w-fit items-center rounded-[6px] py-0.5 text-on-surface/90 transition-opacity hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
        className
      )}
    >
      <svg
        key={playKey}
        viewBox={FOOTER_SIGNATURE.viewBox}
        width={displayWidth}
        height={displayHeight}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="overflow-visible"
      >
        {FOOTER_SIGNATURE.strokes.map((stroke, idx) => {
          const delayMs = total > 1 ? Math.round((idx / (total - 1)) * totalSpreadMs) : 0;
          const durationMs = total > 25 ? 180 : 520;
          return (
            <path
              key={idx}
              d={stroke.d}
              pathLength={1}
              strokeWidth={stroke.w ?? 2}
              style={{
                strokeDasharray: 1,
                strokeDashoffset: drawn ? 0 : 1,
                transitionProperty: "stroke-dashoffset, opacity",
                transitionDuration: `${durationMs}ms, 180ms`,
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1), ease-out",
                transitionDelay: drawn ? `${delayMs}ms` : "0ms",
                opacity: drawn ? 1 : 0,
              }}
              className="motion-reduce:transition-none"
            />
          );
        })}
      </svg>
    </button>
  );
}
