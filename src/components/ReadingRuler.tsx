"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const FALLBACK_TICK_COUNT = 14;

interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

/**
 * Quiet right-margin reading ruler that doubles as an interactive Table of Contents.
 * Desktop-only (xl+), zero visual chrome at rest; hovering or focusing leans in section headings.
 */
export function ReadingRuler() {
  const [headings, setHeadings] = useState<TocHeading[]>([]);
  const [activeHeadingIdx, setActiveHeadingIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    let discovered: Array<{ el: HTMLElement; top: number; item: TocHeading }> = [];
    let maxScroll = 0;
    let rafId = 0;

    function recomputeOffsets() {
      const scrollY = window.scrollY;
      maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      for (const entry of discovered) {
        entry.top = entry.el.getBoundingClientRect().top + scrollY;
      }
    }

    function scanHeadings() {
      const prose = document.querySelector(".mdx-prose");
      const next: Array<{ el: HTMLElement; top: number; item: TocHeading }> = [];
      const scrollY = window.scrollY;

      if (prose) {
        const usedIds = new Set<string>();
        const nodes = Array.from(prose.querySelectorAll<HTMLElement>("h2, h3"));
        for (const el of nodes) {
          const text = (el.textContent || "").replace(/\s*#$/, "").trim();
          if (!text) continue;

          let id = el.id || makeSlug(text) || `section-${next.length + 1}`;
          let suffix = 2;
          while (usedIds.has(id)) {
            id = `${makeSlug(text) || "section"}-${suffix}`;
            suffix += 1;
          }
          usedIds.add(id);
          if (!el.id) el.id = id;

          next.push({
            el,
            top: el.getBoundingClientRect().top + scrollY,
            item: {
              id,
              text,
              level: el.tagName === "H3" ? 3 : 2,
            },
          });
        }
      }

      discovered = next;
      maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setHeadings(next.map((d) => d.item));
    }

    function measure() {
      if (maxScroll < 260) {
        setScrollable(false);
        return;
      }
      setScrollable(true);
      const scrollY = window.scrollY;
      const nextProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
      setProgress(nextProgress);

      if (discovered.length > 0) {
        const thresholdY = scrollY + 132;
        let current = 0;
        for (let i = 0; i < discovered.length; i += 1) {
          if (discovered[i].top <= thresholdY) {
            current = i;
          } else {
            break;
          }
        }
        // If scrolled all the way to the bottom, activate the last heading
        if (scrollY >= maxScroll - 24) {
          current = discovered.length - 1;
        }
        setActiveHeadingIdx(current);
      }
    }

    function onScroll() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        measure();
      });
    }

    function onResize() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        recomputeOffsets();
        measure();
      });
    }

    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      scanHeadings();
      measure();
    });

    const proseEl = document.querySelector(".mdx-prose");
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && proseEl
        ? new ResizeObserver(() => onResize())
        : null;
    if (resizeObserver && proseEl) resizeObserver.observe(proseEl);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  if (!scrollable) return null;

  // Fallback for very short posts with < 2 headings: quiet scroll ticks only
  if (headings.length < 2) {
    const activeIndex = progress * (FALLBACK_TICK_COUNT - 1);
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-end gap-2.5 select-none xl:flex"
      >
        {Array.from({ length: FALLBACK_TICK_COUNT }, (_, idx) => {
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

  function jumpToHeading(id: string, idx: number) {
    const target = document.getElementById(id);
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    setActiveHeadingIdx(idx);
    window.history.replaceState(null, "", `#${id}`);
  }

  const focalIdx = hoveredIdx !== null ? hoveredIdx : activeHeadingIdx;

  return (
    <nav
      aria-label="Table of contents"
      onPointerEnter={() => setExpanded(true)}
      onPointerLeave={() => {
        setExpanded(false);
        setHoveredIdx(null);
      }}
      onFocusCapture={() => setExpanded(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setExpanded(false);
          setHoveredIdx(null);
        }
      }}
      className="fixed right-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-end py-3 pl-6 pr-1 select-none xl:flex"
    >
      {headings.map((item, idx) => {
        const isActive = idx === activeHeadingIdx;
        const dist = Math.abs(idx - focalIdx);
        const closeness = Math.max(0, 1 - dist / 2.4);
        const baseWidth = item.level === 3 ? 6 : 8;
        const reach = expanded ? closeness * 16 : closeness * 11;
        const tickWidth = baseWidth + reach;
        const tickOpacity = isActive ? 0.92 : 0.22 + closeness * 0.52;
        const labelOffset = expanded ? Math.round((1 - closeness) * 4) : 10;

        return (
          <button
            key={item.id}
            type="button"
            onPointerEnter={() => setHoveredIdx(idx)}
            onFocus={() => setHoveredIdx(idx)}
            onClick={() => jumpToHeading(item.id, idx)}
            aria-current={isActive ? "location" : undefined}
            className="group flex h-7 items-center justify-end gap-3 rounded-[4px] pl-2 outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              style={{
                transform: `translateX(${labelOffset}px)`,
              }}
              className={cn(
                "max-w-[180px] truncate text-right text-[12.5px] leading-none transition-[opacity,transform,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                expanded ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
                isActive || hoveredIdx === idx
                  ? "font-medium text-on-surface"
                  : "font-normal text-tertiary",
                item.level === 3 && "text-[11.5px]"
              )}
            >
              {item.text}
            </span>

            <span
              aria-hidden="true"
              style={{
                width: `${tickWidth.toFixed(1)}px`,
                opacity: Number(tickOpacity.toFixed(2)),
              }}
              className={cn(
                "block shrink-0 bg-on-surface transition-[width,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                isActive ? "h-[1.5px]" : "h-px"
              )}
            />
          </button>
        );
      })}
    </nav>
  );
}
