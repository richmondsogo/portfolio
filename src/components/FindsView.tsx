"use client";

import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CategoryRail } from "@/components/CategoryRail";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { FIND_CATEGORIES, type FindCategory, type FindItem } from "@/lib/types";
import { cn, sanitizeHref } from "@/lib/utils";

type ViewMode = "grid" | "list";

function FindRow({ item }: { item: FindItem }) {
  const safeUrl = sanitizeHref(item.url, "#");

  return (
    <li className="border-b border-border-subtle transition-colors duration-120 hover:bg-surface-dim dark:hover:bg-white/[0.04]">
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col gap-1 px-4 py-3.5 sm:px-6 md:h-14 md:flex-row md:items-center md:gap-4 md:py-1"
      >
        <span className="type-ui inline-flex min-w-0 items-center gap-1 font-medium text-on-surface md:w-[220px] md:shrink-0">
          <span className="truncate underline-offset-3 group-hover:underline">{item.name}</span>
          <ArrowUpRight
            weight="bold"
            className="external-arrow h-3.5 w-3.5 shrink-0 text-quaternary opacity-0 transition-opacity duration-150 group-hover:opacity-100"
            aria-hidden="true"
          />
        </span>
        <span className="type-ui line-clamp-2 min-w-0 flex-1 text-tertiary md:line-clamp-none md:truncate">
          <InlineMarkdown text={item.take} allowLinks={false} />
        </span>
        <span className="hidden shrink-0 text-right text-sm text-quaternary md:block md:w-[110px]">
          {item.category}
        </span>
      </a>
    </li>
  );
}

function FindCard({ item }: { item: FindItem }) {
  const safeUrl = sanitizeHref(item.url, "#");
  const [failed, setFailed] = useState(false);

  return (
    <article className="flex flex-col">
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col"
      >
        {item.preview && !failed && (
          <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-surface-dim shadow-[0_1px_6px_rgba(0,0,0,0.06)] ring-[0.5px] ring-black/10 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 sm:rounded-[6px] dark:shadow-[0_4px_14px_rgba(0,0,0,0.45)] dark:ring-white/10">
            <Image
              src={item.preview}
              alt={`${item.name} preview`}
              width={1200}
              height={750}
              unoptimized
              onError={() => setFailed(true)}
              className="h-full w-full object-cover object-top"
            />
          </div>
        )}

        <div className="mt-2 flex items-center">
          <span className="type-meta inline-flex max-w-full items-center gap-1 font-medium text-on-surface">
            <span className="truncate underline-offset-3 group-hover:underline">{item.name}</span>
            <ArrowUpRight
              weight="bold"
              className="external-arrow h-3 w-3 shrink-0 text-quaternary opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              aria-hidden="true"
            />
          </span>
        </div>
      </a>
    </article>
  );
}

function FindsGridSection({ items }: { items: FindItem[] }) {
  const withPreview = items.filter((item) => Boolean(item.preview));
  const withoutPreview = items.filter((item) => !item.preview);

  return (
    <div className="flex flex-col">
      {withPreview.length > 0 && (
        <div className="grid grid-cols-1 gap-x-5 gap-y-6 px-4 py-5 sm:grid-cols-2 sm:px-6 sm:py-6 md:grid-cols-3 xl:grid-cols-4">
          {withPreview.map((item) => (
            <FindCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {withoutPreview.length > 0 && (
        <ul className="flex w-full flex-col border-t border-border-subtle">
          {withoutPreview.map((item) => (
            <FindRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
}

export function FindsView({
  items,
  title = "Finds",
  subtitle,
}: {
  items: FindItem[];
  title?: string;
  subtitle?: string;
}) {
  const [category, setCategory] = useState<"all" | FindCategory>("all");
  const hasPreviews = useMemo(() => items.some((i) => Boolean(i.preview)), [items]);
  const [view, setView] = useState<ViewMode>(() =>
    items.some((i) => Boolean(i.preview)) ? "grid" : "list"
  );

  const activeView = hasPreviews ? view : "list";

  useEffect(() => {
    if (!hasPreviews) return;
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
      setView((prev) => (prev === "grid" ? "list" : "grid"));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasPreviews]);

  const filtered = useMemo(() => {
    if (category === "all") return items;
    return items.filter((item) => item.category === category);
  }, [items, category]);

  const viewToggle = hasPreviews ? (
    <div
      className="flex shrink-0 items-center gap-3 text-sm"
      role="group"
      aria-label="Layout view"
    >
      <button
        type="button"
        onClick={() => setView("grid")}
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
        onClick={() => setView("list")}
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
          ...FIND_CATEGORIES.map((entry) => ({ value: entry, label: entry })),
        ]}
        active={category}
        onChange={setCategory}
        ariaLabel="Filter finds by category"
        viewSlot={viewToggle ?? undefined}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-16 lg:col-start-2 lg:row-start-2">
        <div key={`${activeView}-${category}`} className="collection-view-enter min-w-0">
          {activeView === "grid" ? (
            <FindsGridSection items={filtered} />
          ) : (
            <div>
              <div className="sticky top-14 z-10 hidden border-b border-border-subtle bg-surface-dim/95 backdrop-blur-xs md:block dark:bg-[#0a0a0a]/95">
                <div className="flex items-center gap-4 px-4 py-2 text-sm font-medium text-tertiary sm:px-6">
                  <div className="w-[220px] shrink-0 text-left">Site</div>
                  <div className="min-w-0 flex-1 text-left">Note</div>
                  <div className="w-[110px] shrink-0 text-right">Category</div>
                </div>
              </div>
              <ul className="flex w-full flex-col">
                {filtered.map((item) => (
                  <FindRow key={item.id} item={item} />
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
