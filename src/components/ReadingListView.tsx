"use client";

import Image from "next/image";
import React, { useMemo, useState } from "react";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { READING_TOPICS, type ReadingItem, type ReadingTopic } from "@/lib/types";
import { cn } from "@/lib/utils";

type ViewMode = "list" | "grid";

export function ReadingListView({ items }: { items: ReadingItem[] }) {
  const [topic, setTopic] = useState<"all" | ReadingTopic>("all");
  const [view, setView] = useState<ViewMode>("list");

  const filtered = useMemo(() => {
    const base = view === "grid" ? items.filter((i) => Boolean(i.cover)) : items;
    if (topic === "all") return base;
    return base.filter((item) => item.topic === topic);
  }, [items, topic, view]);

  return (
    <main className="w-full flex-1 pb-20">
      <h1 className="sr-only">Reading List</h1>

      {/* Filter & View Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter by topic"
        >
          <button
            type="button"
            role="tab"
            aria-selected={topic === "all"}
            onClick={() => setTopic("all")}
            className={cn(
              "pressable rounded-full px-3 py-1 text-xs font-medium",
              topic === "all"
                ? "bg-primary text-on-primary"
                : "bg-surface-container text-secondary hover:text-on-surface"
            )}
          >
            All
          </button>
          {READING_TOPICS.map((t) => {
            const active = topic === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTopic(t)}
                className={cn(
                  "pressable rounded-full px-3 py-1 text-xs font-medium",
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container text-secondary hover:text-on-surface"
                )}
              >
                {t}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm tabular-nums text-tertiary">
            {filtered.length}{" "}
            {view === "grid"
              ? filtered.length === 1
                ? "book"
                : "books"
              : filtered.length === 1
                ? "item"
                : "items"}
          </span>

          <div
            className="inline-flex items-center rounded-lg border border-border bg-surface p-0.5"
            role="group"
            aria-label="Layout view"
          >
            <button
              type="button"
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                view === "list"
                  ? "bg-surface-container text-on-surface"
                  : "text-secondary hover:text-on-surface"
              )}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                view === "grid"
                  ? "bg-surface-container text-on-surface"
                  : "text-secondary hover:text-on-surface"
              )}
            >
              Grid
            </button>
          </div>
        </div>
      </div>

      {view === "list" ? (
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
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[15px] font-medium text-on-surface underline-offset-4 hover:underline"
                  >
                    {item.title}
                  </a>
                </div>
                <div className="hidden pr-4 text-sm text-secondary sm:col-span-3 sm:block">
                  {item.authors}
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <span className="inline-block rounded-md bg-surface-container px-2 py-0.5 text-xs font-medium text-secondary">
                    {item.topic}
                  </span>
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
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block overflow-hidden rounded-lg border border-border-subtle bg-surface-dim"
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
                    href={item.url}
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
                  <div className="pt-1">
                    <span className="inline-block rounded-md bg-surface-container px-2 py-0.5 text-xs font-medium text-secondary">
                      {item.status}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
