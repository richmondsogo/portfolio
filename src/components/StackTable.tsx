"use client";

import React, { useMemo, useState } from "react";
import { LikeButton } from "@/components/LikeButton";
import { STACK_PLATFORMS, type Platform, type StackItem } from "@/lib/types";
import { cn } from "@/lib/utils";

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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-3">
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

        <span className="text-xs font-medium tabular-nums text-tertiary">
          {filtered.length} {filtered.length === 1 ? "tool" : "tools & hardware"}
        </span>
      </div>

      {/* Full-width Hairline Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-surface-dim">
              <th scope="col" className="py-2.5 pl-4 pr-3 text-xs font-medium text-tertiary">
                Name
              </th>
              <th scope="col" className="py-2.5 px-3 text-xs font-medium text-tertiary">
                Description
              </th>
              <th
                scope="col"
                className="hidden py-2.5 px-3 text-xs font-medium text-tertiary sm:table-cell"
              >
                Platforms
              </th>
              <th
                scope="col"
                className="py-2.5 pl-3 pr-4 text-right text-xs font-medium text-tertiary"
              >
                Likes
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {filtered.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-surface-dim">
                <td className="py-3 pl-4 pr-3">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3"
                  >
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-xs font-semibold",
                        item.darkBadge
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container text-on-surface"
                      )}
                    >
                      {item.monogram}
                    </div>
                    <span className="whitespace-nowrap text-sm font-medium text-on-surface underline-offset-4 group-hover:underline">
                      {item.name}
                    </span>
                  </a>
                </td>
                <td className="py-3 px-3 text-sm text-secondary">{item.description}</td>
                <td className="hidden py-3 px-3 sm:table-cell">
                  <div className="flex flex-wrap gap-1.5">
                    {item.platforms.map((p) => (
                      <span
                        key={p}
                        className="rounded bg-surface-container px-2 py-0.5 text-xs font-medium text-secondary"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 pl-3 pr-4 text-right">
                  <LikeButton
                    storageKey={`stack:${item.id}`}
                    initialCount={item.initialLikes}
                    maxClicks={5}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
