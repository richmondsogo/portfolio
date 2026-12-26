"use client";

import Image from "next/image";
import React, { useMemo, useState } from "react";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { LikeButton } from "@/components/LikeButton";
import { STACK_PLATFORMS, type Platform, type StackItem } from "@/lib/types";
import { cn } from "@/lib/utils";

function ProductIcon({
  item,
  sizeClass,
}: {
  item: StackItem;
  sizeClass: string;
}) {
  const [failed, setFailed] = useState(false);
  const isSvg = Boolean(item.icon?.endsWith(".svg"));

  if (item.icon && !failed) {
    return (
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-[0.5px] ring-black/10 dark:bg-surface-container dark:shadow-[inset_0_0.5px_0_rgba(255,255,255,0.06),0_1px_3px_rgba(0,0,0,0.4)] dark:ring-white/10",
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
        "flex shrink-0 items-center justify-center rounded-lg border border-border text-xs font-semibold",
        item.darkBadge ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface",
        sizeClass
      )}
    >
      {item.monogram}
    </div>
  );
}

export function StackTable({ items }: { items: StackItem[] }) {
  const [platform, setPlatform] = useState<"all" | Platform>("all");

  const filtered = useMemo(() => {
    if (platform === "all") return items;
    return items.filter((item) => item.platforms.includes(platform));
  }, [items, platform]);

  return (
    <main className="w-full flex-1 pb-20">
      <h1 className="sr-only">Stack</h1>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle px-4 py-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter stack by platform"
        >
          <button
            type="button"
            role="tab"
            aria-selected={platform === "all"}
            onClick={() => setPlatform("all")}
            className={cn(
              "pressable rounded-full px-3 py-1 text-xs font-medium",
              platform === "all"
                ? "bg-primary text-on-primary"
                : "bg-surface-container text-secondary hover:text-on-surface"
            )}
          >
            All
          </button>
          {STACK_PLATFORMS.map((p) => {
            const active = platform === p;
            return (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPlatform(p)}
                className={cn(
                  "pressable rounded-full px-3 py-1 text-xs font-medium",
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container text-secondary hover:text-on-surface"
                )}
              >
                {p}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs tabular-nums text-tertiary">
          {filtered.length} {filtered.length === 1 ? "item" : "items"}
        </span>
      </div>

      {/* Sticky Desktop Header (matches briOS StackPageClient) */}
      <div className="sticky top-14 z-10 hidden border-b border-border-subtle bg-surface-dim md:block dark:bg-[#0a0a0a]">
        <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-tertiary">
          <div className="col-span-3 text-left">Name</div>
          <div className="col-span-5 text-left">Description</div>
          <div className="col-span-3 text-left">Platforms</div>
          <div className="col-span-1 text-right">Likes</div>
        </div>
      </div>

      {/* Rows */}
      <ul className="divide-y divide-border-subtle">
        {filtered.map((item) => (
          <li
            key={item.id}
            className="transition-colors duration-120 hover:bg-surface-dim dark:hover:bg-white/[0.04]"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 md:grid md:grid-cols-12 md:gap-4">
              {/* Mobile Product Icon */}
              <div className="md:hidden">
                <ProductIcon item={item} sizeClass="h-11 w-11" />
              </div>

              {/* Name column (+ desktop Product Icon + mobile description) */}
              <div className="min-w-0 flex-1 md:col-span-3 md:flex md:items-center md:gap-3">
                <div className="hidden md:block">
                  <ProductIcon item={item} sizeClass="h-8 w-8" />
                </div>
                <div className="min-w-0 flex-1">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-[15px] font-medium text-on-surface underline-offset-3 hover:underline"
                  >
                    {item.name}
                  </a>
                  <p className="mt-0.5 text-sm leading-snug text-tertiary md:hidden">
                    <InlineMarkdown text={item.description} />
                  </p>
                </div>
              </div>

              {/* Description column (desktop) */}
              <div className="hidden text-[15px] text-tertiary md:col-span-5 md:block">
                <InlineMarkdown text={item.description} />
              </div>

              {/* Platforms column (desktop) */}
              <div className="hidden flex-wrap gap-1.5 md:col-span-3 md:flex">
                {item.platforms.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className="rounded-md bg-surface-container px-2 py-0.5 text-xs font-medium text-secondary transition-colors hover:text-on-surface"
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Likes column */}
              <div className="flex shrink-0 justify-end md:col-span-1">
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
    </main>
  );
}
