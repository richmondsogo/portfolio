"use client";

import Image from "next/image";
import React, { useMemo, useState } from "react";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { READING_TOPICS, type ReadingItem, type ReadingTopic } from "@/lib/types";
import { cn, sanitizeHref } from "@/lib/utils";

type ViewMode = "list" | "grid";

export function ReadingListView({ items }: { items: ReadingItem[] }) {
  const [topic, setTopic] = useState<"all" | ReadingTopic>("all");
  const hasCovers = useMemo(() => items.some((i) => Boolean(i.cover)), [items]);
  const [view, setView] = useState<ViewMode>("list");

  const activeView = hasCovers ? view : "list";

  const filtered = useMemo(() => {
    const base = activeView === "grid" ? items.filter((i) => Boolean(i.cover)) : items;
    if (topic === "all") return base;
    return base.filter((item) => item.topic === topic);
  }, [items, topic, activeView]);

  return (
    <main className="w-full flex-1 pb-20">
      <h1 className="sr-only">Reading List</h1>

      {/* Quiet Underline Filter Controls (zero clumsy pills on mobile) */}
      <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-4">
        <div
          className="flex items-center gap-5 overflow-x-auto"
          role="group"
          aria-label="Filter by topic"
        >
          {(["all", ...READING_TOPICS] as const).map((entry) => {
            const active = topic === entry;
            const label = entry === "all" ? "All" : entry;
            return (
              <button
                key={entry}
                type="button"
                aria-pressed={active}
                onClick={() => setTopic(entry)}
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

        {hasCovers && (
          <div
            className="flex shrink-0 items-center gap-3 text-sm"
            role="group"
            aria-label="Layout view"
          >
            <button
              type="button"
              onClick={() => setView("list")}
              aria-pressed={activeView === "list"}
              className={cn(
                "transition-colors",
                activeView === "list"
                  ? "font-medium text-on-surface"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-pressed={activeView === "grid"}
              className={cn(
                "transition-colors",
                activeView === "grid"
                  ? "font-medium text-on-surface"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              Grid
            </button>
          </div>
        )}
      </div>

      {activeView === "list" ? (
        <div>
          <div className="grid grid-cols-12 items-center border-b border-border bg-surface-dim px-4 py-2.5 text-xs font-medium text-tertiary">
            <div className="col-span-6 sm:col-span-5">Title</div>
            <div className="hidden sm:col-span-3 sm:block">Authors</div>
            <div className="col-span-4 sm:col-span-2">Topic</div>
            <div className="col-span-2 text-right">Status</div>
          </div>

          <ul className="divide-y divide-border-subtle">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-12 items-center px-4 py-3.5 transition-colors hover:bg-surface-dim"
              >
                <div className="col-span-6 pr-4 sm:col-span-5">
                  <a
                    href={sanitizeHref(item.url, "#")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[15px] font-medium text-on-surface underline-offset-4 hover:underline"
                  >
                    {item.title}
                  </a>
                  {item.note && (
                    <p className="mt-0.5 text-xs leading-relaxed text-tertiary">
                      <InlineMarkdown text={item.note} />
                    </p>
                  )}
                </div>
                <div className="hidden pr-4 text-sm text-secondary sm:col-span-3 sm:block">
                  {item.authors}
                </div>
                <div className="col-span-4 text-sm text-tertiary sm:col-span-2">
                  {item.topic}
                </div>
                <div className="col-span-2 text-right text-sm text-tertiary">{item.status}</div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-6xl px-6 py-10">
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((item) => (
              <article key={item.id} className="flex flex-col gap-3">
                {item.cover && (
                  <a
                    href={sanitizeHref(item.url, "#")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block overflow-hidden rounded-[10px] border border-border-subtle bg-surface-dim"
                  >
                    <Image
                      src={item.cover}
                      alt={`${item.title} by ${item.authors}`}
                      width={480}
                      height={640}
                      className="aspect-[3/4] w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </a>
                )}
                <div className="flex flex-col gap-1">
                  <a
                    href={sanitizeHref(item.url, "#")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[15.5px] font-medium text-on-surface underline-offset-4 hover:underline"
                  >
                    {item.title}
                  </a>
                  <span className="text-sm text-secondary">{item.authors}</span>
                  {item.note && (
                    <p className="pt-0.5 text-xs leading-relaxed text-tertiary">
                      <InlineMarkdown text={item.note} />
                    </p>
                  )}
                  <span className="pt-0.5 text-xs text-quaternary">{item.status}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
