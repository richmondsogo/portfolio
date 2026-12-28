"use client";

import Image from "next/image";
import React, { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight } from "@phosphor-icons/react";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { LikeButton, readStoredLikes } from "@/components/LikeButton";
import { STACK_PLATFORMS, type Platform, type StackItem } from "@/lib/types";
import { cn, sanitizeHref } from "@/lib/utils";

type SortColumn = "name" | "description" | "platforms" | "likes";
type SortDirection = "none" | "asc" | "desc";

const PLATFORM_BADGE_COLORS: Record<Platform, string> = {
  Windows:
    "bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-500/12 dark:text-blue-300 dark:hover:bg-blue-500/20",
  Web: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/12 dark:text-emerald-300 dark:hover:bg-emerald-500/20",
  CLI: "bg-violet-50 text-violet-700 hover:bg-violet-100 dark:bg-violet-500/12 dark:text-violet-300 dark:hover:bg-violet-500/20",
  iOS: "bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/12 dark:text-rose-300 dark:hover:bg-rose-500/20",
  Physical:
    "bg-amber-50 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/12 dark:text-amber-300 dark:hover:bg-amber-500/20",
};

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

function formatDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function ProductIcon({
  item,
  sizeClass,
  radiusClass = "rounded-[8px]",
}: {
  item: StackItem;
  sizeClass: string;
  radiusClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const isSvg = Boolean(item.icon?.endsWith(".svg"));

  if (item.icon && !failed) {
    return (
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-[0.5px] ring-black/10 dark:bg-surface-container dark:shadow-[inset_0_0.5px_0_rgba(255,255,255,0.06),0_1px_3px_rgba(0,0,0,0.4)] dark:ring-white/10",
          radiusClass,
          isSvg && "p-1.5",
          sizeClass
        )}
      >
        <Image
          src={item.icon}
          alt=""
          width={48}
          height={48}
          unoptimized
          onError={() => setFailed(true)}
          className={cn("h-full w-full", isSvg ? "object-contain" : "object-cover")}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center border border-border text-xs font-semibold",
        radiusClass,
        item.darkBadge ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface",
        sizeClass
      )}
    >
      {item.monogram}
    </div>
  );
}

function SortHeaderButton({
  label,
  active,
  direction,
  onClick,
}: {
  label: string;
  active: boolean;
  direction: SortDirection;
  onClick: () => void;
}) {
  const sortState = active && direction !== "none" ? (direction === "asc" ? "ascending" : "descending") : "none";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={sortState === "none" ? `Sort by ${label}` : `Sort by ${label}, currently ${sortState}`}
      className={cn(
        "inline-flex items-center gap-1 text-sm font-medium transition-colors hover:text-on-surface",
        active && direction !== "none" ? "text-on-surface" : "text-tertiary"
      )}
    >
      <span>{label}</span>
      {active && direction === "asc" && (
        <ArrowUp weight="bold" className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
      )}
      {active && direction === "desc" && (
        <ArrowDown
          weight="bold"
          className="h-3.5 w-3.5 shrink-0 text-secondary"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

export function StackTable({ items }: { items: StackItem[] }) {
  const [platform, setPlatform] = useState<"all" | Platform>("all");
  const [sortCol, setSortCol] = useState<SortColumn | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>("none");
  const [hovered, setHovered] = useState<{ item: StackItem; x: number; y: number } | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const toggleSort = (col: SortColumn) => {
    if (sortCol !== col) {
      setSortCol(col);
      setSortDir(col === "likes" ? "desc" : "asc");
      return;
    }
    if (sortDir === "asc") {
      setSortDir("desc");
    } else if (sortDir === "desc") {
      setSortCol(null);
      setSortDir("none");
    } else {
      setSortDir("asc");
    }
  };

  const filtered = useMemo(() => {
    const base =
      platform === "all" ? items : items.filter((item) => item.platforms.includes(platform));

    if (!sortCol || sortDir === "none") return base;

    return [...base].sort((a, b) => {
      if (sortCol === "likes") {
        const likesA = a.initialLikes + readStoredLikes(`stack:${a.id}`, 5);
        const likesB = b.initialLikes + readStoredLikes(`stack:${b.id}`, 5);
        return sortDir === "desc" ? likesB - likesA : likesA - likesB;
      }
      const va =
        sortCol === "name"
          ? a.name
          : sortCol === "description"
            ? a.description
            : a.platforms.join(", ");
      const vb =
        sortCol === "name"
          ? b.name
          : sortCol === "description"
            ? b.description
            : b.platforms.join(", ");
      return sortDir === "asc" ? collator.compare(va, vb) : collator.compare(vb, va);
    });
  }, [items, platform, sortCol, sortDir]);

  function handleRowEnter(item: StackItem, e: React.PointerEvent<HTMLLIElement>) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX, 180), window.innerWidth - 180);
    const spaceBelow = window.innerHeight - rect.bottom;
    const y = spaceBelow > 170 ? rect.bottom + 8 : rect.top - 150;

    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      setHovered({ item, x, y });
    }, hovered ? 40 : 220);
  }

  function handleRowMove(item: StackItem, e: React.PointerEvent<HTMLLIElement>) {
    if (e.pointerType !== "mouse" || !hovered || hovered.item.id !== item.id) return;
    const x = Math.min(Math.max(e.clientX, 180), window.innerWidth - 180);
    setHovered((prev) => (prev ? { ...prev, x } : null));
  }

  function handleListLeave() {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    setHovered(null);
  }

  function handleRowClick(item: StackItem, e: React.MouseEvent<HTMLLIElement>) {
    if ((e.target as HTMLElement).closest("a, button")) return;
    const safeUrl = sanitizeHref(item.url);
    if (safeUrl) window.open(safeUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="w-full flex-1 pb-20">
      <div className="border-b border-border-subtle px-4 pb-4 pt-6 sm:pt-8">
        <h1 className="text-[22px] font-semibold tracking-[-0.022em] text-on-surface">
          Stack
        </h1>
        <p className="mt-1 max-w-2xl text-[15.5px] leading-[1.55] text-tertiary">
          The real languages, CLI tools, dependencies, and everyday hardware I actually use.
          No studio desk fantasy, just what survived daily builds.
        </p>
      </div>

      {/* Quiet Underline Filter Controls (zero clumsy pills on mobile) */}
      <div className="border-b border-border-subtle px-4">
        <div
          className="flex items-center gap-5 overflow-x-auto"
          role="group"
          aria-label="Filter stack by platform"
        >
          {(["all", ...STACK_PLATFORMS] as const).map((entry) => {
            const active = platform === entry;
            const label = entry === "all" ? "All" : entry;
            return (
              <button
                key={entry}
                type="button"
                aria-pressed={active}
                onClick={() => setPlatform(entry)}
                className={cn(
                  "relative shrink-0 py-3 text-sm transition-colors",
                  active
                    ? "font-medium text-on-surface"
                    : "text-quaternary hover:text-secondary"
                )}
              >
                {label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-on-surface"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sticky Desktop Header (matches briOS sortable StackPageClient) */}
      <div className="sticky top-14 z-10 hidden border-b border-border-subtle bg-surface-dim md:block dark:bg-[#0a0a0a]">
        <div className="grid grid-cols-12 gap-4 px-4 py-2">
          <div className="col-span-3 text-left">
            <SortHeaderButton
              label="Name"
              active={sortCol === "name"}
              direction={sortDir}
              onClick={() => toggleSort("name")}
            />
          </div>
          <div className="col-span-5 text-left">
            <SortHeaderButton
              label="Description"
              active={sortCol === "description"}
              direction={sortDir}
              onClick={() => toggleSort("description")}
            />
          </div>
          <div className="col-span-3 text-left">
            <SortHeaderButton
              label="Platforms"
              active={sortCol === "platforms"}
              direction={sortDir}
              onClick={() => toggleSort("platforms")}
            />
          </div>
          <div className="col-span-1 text-right">
            <SortHeaderButton
              label="Likes"
              active={sortCol === "likes"}
              direction={sortDir}
              onClick={() => toggleSort("likes")}
            />
          </div>
        </div>
      </div>

      {/* Rows */}
      <ul className="divide-y divide-border-subtle" onPointerLeave={handleListLeave}>
        {filtered.map((item) => (
          <li
            key={item.id}
            onClick={(e) => handleRowClick(item, e)}
            onPointerEnter={(e) => handleRowEnter(item, e)}
            onPointerMove={(e) => handleRowMove(item, e)}
            className="group cursor-pointer transition-colors duration-150 hover:bg-surface-dim dark:hover:bg-white/[0.04]"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 md:grid md:grid-cols-12 md:gap-4">
              {/* Mobile Product Icon */}
              <div className="md:hidden">
                <ProductIcon item={item} sizeClass="h-11 w-11" />
              </div>

              {/* Name column (+ desktop Product Icon + mobile description) */}
              <div className="min-w-0 flex-1 md:col-span-3 md:flex md:items-center md:gap-3">
                <div className="hidden md:block">
                  <ProductIcon item={item} sizeClass="h-8 w-8" radiusClass="rounded-[6px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <a
                    href={sanitizeHref(item.url, "#")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1 text-[15px] font-medium text-on-surface"
                  >
                    <span className="truncate underline-offset-3 group-hover:underline">
                      {item.name}
                    </span>
                    <ArrowUpRight
                      weight="bold"
                      className="external-arrow hidden h-3.5 w-3.5 shrink-0 text-quaternary opacity-0 transition-opacity duration-150 group-hover:opacity-100 md:inline-block"
                      aria-hidden="true"
                    />
                  </a>
                  <p className="mt-0.5 text-sm leading-snug text-tertiary md:hidden">
                    <InlineMarkdown text={item.description} />
                  </p>
                </div>
              </div>

              {/* Description column (desktop) */}
              <div className="hidden text-[15px] text-tertiary transition-colors duration-150 group-hover:text-secondary md:col-span-5 md:block">
                <InlineMarkdown text={item.description} />
              </div>

              {/* Color-coded Platform Badges (desktop, matches briOS PlatformBadge) */}
              <div className="hidden flex-wrap gap-1.5 md:col-span-3 md:flex">
                {item.platforms.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlatform(platform === p ? "all" : p);
                    }}
                    className={cn(
                      "rounded-[4px] px-2 py-0.5 text-xs font-medium transition-colors",
                      PLATFORM_BADGE_COLORS[p]
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Likes column */}
              <div
                className="flex shrink-0 justify-end md:col-span-1"
                onClick={(e) => e.stopPropagation()}
              >
                <LikeButton
                  storageKey={`stack:${item.id}`}
                  initialCount={item.initialLikes}
                  maxClicks={5}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop Floating Hover Preview Card (matches briOS PreviewCard) */}
      {hovered && (
        <div
          aria-hidden="true"
          style={{
            left: `${hovered.x}px`,
            top: `${hovered.y}px`,
            transform: "translateX(-50%)",
          }}
          className="pointer-events-none fixed z-40 hidden w-[320px] overflow-hidden rounded-xl border border-border bg-surface shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition-[left,top,opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] md:block dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
        >
          <div className="flex items-center gap-3 bg-surface-dim px-4 py-3.5">
            <ProductIcon item={hovered.item} sizeClass="h-10 w-10" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-on-surface">
                {hovered.item.name}
              </div>
              <div className="truncate text-xs text-tertiary">
                {formatDomain(hovered.item.url)}
              </div>
            </div>
          </div>
          <div className="border-t border-border-subtle px-4 py-3">
            <p className="text-[13px] leading-[1.5] text-secondary">{hovered.item.description}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {hovered.item.platforms.map((p) => (
                <span
                  key={p}
                  className={cn(
                    "rounded-[4px] px-1.5 py-0.5 text-[11px] font-medium",
                    PLATFORM_BADGE_COLORS[p]
                  )}
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
