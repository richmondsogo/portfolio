"use client";

import React, { useEffect, useState } from "react";

const TICK_COUNT = 14;

/**
 * Quiet right-margin reading ruler inspired by editorial print notebooks.
 * Desktop-only (xl+), zero numbers, zero chrome; auto-hides on short pages.
 */
export function ReadingRuler() {
  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    let rafId = 0;

    function measure() {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll < 260) {
        setScrollable(false);
        return;
      }
      setScrollable(true);
      const next = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setProgress(next);
    }

    function onScroll() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        measure();
      });
    }

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  if (!scrollable) return null;

  const activeIndex = progress * (TICK_COUNT - 1);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-end gap-2.5 select-none xl:flex"
    >
      {Array.from({ length: TICK_COUNT }, (_, idx) => {
        const dist = Math.abs(idx - activeIndex);
        const closeness = Math.max(0, 1 - dist / 2.2);
        const width = 7 + closeness * 13;
        const opacity = 0.22 + closeness * 0.68;

        return (
          <span
            key={idx}
            style={{
              width: `${width.toFixed(1)}px`,
              opacity: Number(opacity.toFixed(2)),
            }}
            className="block h-px bg-on-surface transition-[width,opacity] duration-150 ease-out motion-reduce:transition-none"
          />
        );
      })}
    </div>
  );
}
