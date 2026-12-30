"use client";

import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { CategoryRail } from "@/components/CategoryRail";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { SectionHeading } from "@/components/ListComponents";
import { READING_TOPICS, type ReadingItem, type ReadingTopic } from "@/lib/types";
import { cn, sanitizeHref } from "@/lib/utils";

type ViewMode = "list" | "grid";

export function ReadingListView({
  items,
  title = "Reading List",
  subtitle,
}: {
  items: ReadingItem[];
  title?: string;
  subtitle?: string;
}) {
  const [topic, setTopic] = useState<"all" | ReadingTopic>("all");
  const hasCovers = useMemo(() => items.some((i) => Boolean(i.cover)), [items]);
  const [view, setView] = useState<ViewMode>(() =>
    items.some((i) => Boolean(i.cover)) ? "grid" : "list"
  );
  const [hovered, setHovered] = useState<{ item: ReadingItem; x: number; y: number } | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const activeView = hasCovers ? view : "list";

  useEffect(() => {
    if (!hasCovers) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== "g") return;
      const el = document.activeElement as HTMLElement | null;
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable)
      ) {
        return;
      }
      setHovered(null);
      setView((prev) => (prev === "list" ? "grid" : "list"));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasCovers]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const filtered = useMemo(() => {
    if (topic === "all") return items;
    return items.filter((item) => item.topic === topic);
  }, [items, topic]);

  const coveredItems = useMemo(() => filtered.filter((i) => Boolean(i.cover)), [filtered]);
  const uncoveredItems = useMemo(() => filtered.filter((i) => !i.cover), [filtered]);

  function handleRowEnter(item: ReadingItem, e: React.PointerEvent<HTMLLIElement>) {
    if (e.pointerType !== "mouse" || !item.cover) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX, 190), window.innerWidth - 190);
    const spaceBelow = window.innerHeight - rect.bottom;
    const y = spaceBelow > 190 ? rect.bottom + 8 : rect.top - 160;

    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      setHovered({ item, x, y });
    }, hovered ? 40 : 200);
  }

  function handleRowMove(item: ReadingItem, e: React.PointerEvent<HTMLLIElement>) {
    if (e.pointerType !== "mouse" || !hovered || hovered.item.id !== item.id) return;
    const x = Math.min(Math.max(e.clientX, 190), window.innerWidth - 190);
    setHovered((prev) => (prev ? { ...prev, x } : null));
  }

  function handleListLeave() {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    setHovered(null);
  }

  const viewToggle = hasCovers ? (
    <div
      className="flex shrink-0 items-center gap-3 text-sm"
      role="group"
      aria-label="Layout view"
    >
      <button
        type="button"
        onClick={() => {
          setHovered(null);
          setView("grid");
        }}
        aria-pressed={activeView === "grid"}
        className={cn(
          "py-1 transition-colors active:opacity-70",
          activeView === "grid"
            ? "font-medium text-on-surface"
            : "text-quaternary hover:text-secondary"
        )}
      >
        Grid
      </button>
      <button
        type="button"
        onClick={() => {
          setHovered(null);
          setView("list");
        }}
        aria-pressed={activeView === "list"}
        className={cn(
          "py-1 transition-colors active:opacity-70",
          activeView === "list"
            ? "font-medium text-on-surface"
            : "text-quaternary hover:text-secondary"
        )}
      >
        List
      </button>
    </div>
  ) : null;

  return (
    <main className="flex w-full flex-1 flex-col lg:grid lg:grid-cols-[180px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <header className="px-4 pb-3 pt-5 sm:px-6 lg:col-start-2 lg:row-start-1 lg:border-b lg:border-border-subtle lg:py-5">
        <div className="flex items-center justify-between gap-4">
          <h1 className="type-title text-on-surface">{title}</h1>
          {viewToggle && <div className="lg:hidden">{viewToggle}</div>}
        </div>
        {subtitle && <p className="type-ui mt-1.5 max-w-2xl text-tertiary">{subtitle}</p>}
      </header>

      <CategoryRail
        options={[
          { value: "all" as const, label: "All" },
          ...READING_TOPICS.map((entry) => ({ value: entry, label: entry })),
        ]}
        active={topic}
        onChange={(next) => {
          setHovered(null);
          setTopic(next);
        }}
        ariaLabel="Filter by topic"
        viewSlot={viewToggle ?? undefined}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-16 lg:col-start-2 lg:row-start-2">
        <div key={`${activeView}-${topic}`} className="collection-view-enter min-w-0">
          {activeView === "grid" ? (
            <div className="flex flex-col">
              {coveredItems.length > 0 && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-6 px-4 py-5 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 sm:px-6 sm:py-6 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                  {coveredItems.map((item) => {
                    const safeUrl = sanitizeHref(item.url, "#");
                    return (
                      <article key={item.id} className="flex flex-col">
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group block"
                        >
                          <div className="aspect-[2/3] w-full overflow-hidden rounded-[6px] bg-surface-dim shadow-[0_2px_8px_rgba(0,0,0,0.08)] ring-[0.5px] ring-black/12 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 dark:shadow-[0_4px_14px_rgba(0,0,0,0.45)] dark:ring-white/12">
                            <Image
                              src={item.cover!}
                              alt={`${item.title} by ${item.authors}`}
                              width={320}
                              height={480}
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </a>

                        <div className="mt-2.5 flex flex-col gap-0.5">
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="type-meta line-clamp-2 font-medium leading-snug text-on-surface underline-offset-3 hover:underline"
                          >
                            {item.title}
                          </a>
                          <span className="type-caption truncate text-tertiary">{item.authors}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {uncoveredItems.length > 0 && (
                <section className="mt-10 flex flex-col">
                  <div className="border-b border-border-subtle px-4 pb-3 sm:px-6">
                    <SectionHeading>Essays &amp; courses</SectionHeading>
                  </div>
                  <ul className="flex w-full flex-col">
                    {uncoveredItems.map((item) => (
                      <li
                        key={item.id}
                        className="border-b border-border-subtle transition-colors duration-120 hover:bg-surface-dim dark:hover:bg-white/[0.04]"
                      >
                        <a
                          href={sanitizeHref(item.url, "#")}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex flex-col gap-0.5 px-4 py-3.5 sm:px-6 md:h-14 md:flex-row md:items-center md:gap-4 md:py-1"
                        >
                          <span className="type-ui min-w-0 font-medium text-on-surface underline-offset-3 group-hover:underline md:flex-[1.6] md:truncate">
                            {item.title}
                          </span>
                          <span className="type-ui min-w-0 text-tertiary md:flex-1 md:truncate">
                            {item.note ? (
                              <InlineMarkdown text={item.note} allowLinks={false} />
                            ) : (
                              item.authors
                            )}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          ) : (
            <div>
              <div className="sticky top-14 z-10 hidden border-b border-border-subtle bg-surface-dim/95 backdrop-blur-xs md:block dark:bg-[#0a0a0a]/95">
                <div className="flex items-center gap-4 px-4 py-2 text-sm font-medium text-tertiary sm:px-6">
                  <div className="min-w-[240px] flex-[1.6] text-left">Title</div>
                  <div className="min-w-[160px] flex-1 text-left">Authors</div>
                  <div className="w-[110px] shrink-0 text-right">Topic</div>
                </div>
              </div>

              <ul className="flex w-full flex-col" onPointerLeave={handleListLeave}>
                {filtered.map((item) => (
                  <li
                    key={item.id}
                    className="group border-b border-border-subtle transition-colors duration-120 hover:bg-surface-dim dark:hover:bg-white/[0.04]"
                    onPointerEnter={(e) => handleRowEnter(item, e)}
                    onPointerMove={(e) => handleRowMove(item, e)}
                  >
                    <a
                      href={sanitizeHref(item.url, "#")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 px-4 py-3 sm:px-6 md:h-14 md:gap-4 md:py-1"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3 md:min-w-[240px] md:flex-[1.6]">
                        {item.cover ? (
                          <div className="h-10 w-[27px] shrink-0 overflow-hidden rounded-[3px] bg-surface-dim shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-[0.5px] ring-black/12 dark:ring-white/12">
                            <Image
                              src={item.cover}
                              alt=""
                              width={54}
                              height={80}
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-10 w-[27px] shrink-0 items-center justify-center rounded-[3px] border border-border-subtle bg-surface-dim text-[10px] text-quaternary"
                          >
                            §
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="type-ui block truncate font-medium text-on-surface underline-offset-4 group-hover:underline">
                            {item.title}
                          </span>
                          <span className="type-meta block truncate text-tertiary md:hidden">
                            {item.authors}
                          </span>
                        </div>
                      </div>
                      <div className="type-ui hidden min-w-[160px] flex-1 truncate text-tertiary md:block">
                        {item.authors}
                      </div>
                      <div className="hidden w-[110px] shrink-0 text-right text-sm text-quaternary md:block">
                        {item.topic}
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Floating Cover Preview Card on List Rows */}
      {hovered && activeView === "list" && hovered.item.cover && (
        <div
          aria-hidden="true"
          style={{
            left: `${hovered.x}px`,
            top: `${hovered.y}px`,
            transform: "translateX(-50%)",
          }}
          className="pointer-events-none fixed z-40 hidden w-[340px] gap-3.5 overflow-hidden rounded-xl border border-border bg-surface p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition-[left,top,opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] sm:flex dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
        >
          <div className="aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-[4px] bg-surface-dim shadow-[0_1px_4px_rgba(0,0,0,0.1)] ring-[0.5px] ring-black/12 dark:ring-white/12">
            <Image
              src={hovered.item.cover}
              alt=""
              width={160}
              height={240}
              unoptimized
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="line-clamp-2 text-sm font-semibold leading-snug text-on-surface">
              {hovered.item.title}
            </div>
            <div className="truncate text-xs text-tertiary">{hovered.item.authors}</div>
            {hovered.item.note && (
              <p className="type-caption mt-1 line-clamp-4 text-secondary">
                {hovered.item.note}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
