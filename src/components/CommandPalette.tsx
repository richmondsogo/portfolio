"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Article,
  ArrowUpRight,
  BookmarkSimple,
  BookOpen,
  Books,
  Check,
  ClockCounterClockwise,
  Copy,
  Cube,
  EnvelopeSimple,
  FileText,
  FolderSimple,
  Headphones,
  House,
  MagnifyingGlass,
  NotePencil,
  PaperPlaneTilt,
  Stack,
  Storefront,
  User,
  VideoCamera,
} from "@phosphor-icons/react";
import {
  BottomPotMark,
  CanjiMark,
  ClearLinesMark,
  DaybreakMark,
  GitHubMark,
  LinkedInMark,
  XMark,
} from "@/components/Icons";
import type { SiteLinks } from "@/lib/types";
import { cn } from "@/lib/utils";

export type PaletteIconKey =
  | "home"
  | "about"
  | "projects"
  | "project"
  | "bottom-pot"
  | "daybreak"
  | "canji"
  | "clear-lines"
  | "pseudo-scribe"
  | "camera-ping"
  | "nabu"
  | "downtown"
  | "writing"
  | "article"
  | "stack"
  | "reading"
  | "finds"
  | "changelog"
  | "listening"
  | "contact"
  | "cv"
  | "copy"
  | "github"
  | "x"
  | "linkedin";

export interface PaletteEntry {
  id: string;
  label: string;
  group: "Pages" | "Projects" | "Writing" | "Actions";
  icon: PaletteIconKey;
  href?: string;
  external?: boolean;
  keywords?: string;
  action?: "copy-email";
}

const GROUP_ORDER: ReadonlyArray<PaletteEntry["group"]> = [
  "Pages",
  "Projects",
  "Writing",
  "Actions",
];

function scoreEntry(entry: PaletteEntry, q: string): number {
  const label = entry.label.toLowerCase();
  if (label === q) return 0;
  if (label.startsWith(q)) return 1;
  const words = label.split(/[\s/\-:,]+/);
  if (words.some((w) => w.startsWith(q))) return 2;
  if (label.includes(q)) return 3;
  return 4;
}

function PaletteIcon({
  icon,
  copied,
  active,
}: {
  icon: PaletteIconKey;
  copied?: boolean;
  active: boolean;
}) {
  const cls = cn(
    "h-4 w-4 shrink-0 transition-colors duration-100",
    active ? "text-on-surface" : "text-quaternary"
  );

  if (icon === "copy" && copied) {
    return <Check weight="bold" className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />;
  }

  switch (icon) {
    case "home":
      return <House weight="regular" className={cls} aria-hidden="true" />;
    case "about":
      return <User weight="regular" className={cls} aria-hidden="true" />;
    case "projects":
      return <FolderSimple weight="regular" className={cls} aria-hidden="true" />;
    case "project":
      return <Cube weight="regular" className={cls} aria-hidden="true" />;
    case "bottom-pot":
      return <BottomPotMark className={cls} />;
    case "daybreak":
      return <DaybreakMark className={cls} />;
    case "canji":
      return <CanjiMark className={cls} />;
    case "clear-lines":
      return <ClearLinesMark className={cls} />;
    case "pseudo-scribe":
      return <Books weight="regular" className={cls} aria-hidden="true" />;
    case "camera-ping":
      return <VideoCamera weight="regular" className={cls} aria-hidden="true" />;
    case "nabu":
      return <PaperPlaneTilt weight="regular" className={cls} aria-hidden="true" />;
    case "downtown":
      return <Storefront weight="regular" className={cls} aria-hidden="true" />;
    case "writing":
      return <NotePencil weight="regular" className={cls} aria-hidden="true" />;
    case "article":
      return <Article weight="regular" className={cls} aria-hidden="true" />;
    case "stack":
      return <Stack weight="regular" className={cls} aria-hidden="true" />;
    case "reading":
      return <BookOpen weight="regular" className={cls} aria-hidden="true" />;
    case "finds":
      return <BookmarkSimple weight="regular" className={cls} aria-hidden="true" />;
    case "changelog":
      return <ClockCounterClockwise weight="regular" className={cls} aria-hidden="true" />;
    case "listening":
      return <Headphones weight="regular" className={cls} aria-hidden="true" />;
    case "contact":
      return <EnvelopeSimple weight="regular" className={cls} aria-hidden="true" />;
    case "cv":
      return <FileText weight="regular" className={cls} aria-hidden="true" />;
    case "copy":
      return <Copy weight="regular" className={cls} aria-hidden="true" />;
    case "github":
      return <GitHubMark className={cls} />;
    case "x":
      return <XMark className={cls} />;
    case "linkedin":
      return <LinkedInMark className={cls} />;
  }
}

export function CommandPalette({
  open,
  onClose,
  items,
  email,
  links,
}: {
  open: boolean;
  onClose: () => void;
  items: PaletteEntry[];
  email: string;
  links: SiteLinks;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const allEntries = useMemo<PaletteEntry[]>(() => {
    const actions: PaletteEntry[] = [
      {
        id: "action-copy-email",
        label: copied ? `Copied ${email}` : `Copy ${email}`,
        group: "Actions",
        icon: "copy",
        action: "copy-email",
        keywords: "email mail contact address",
      },
      {
        id: "action-github",
        label: "GitHub",
        group: "Actions",
        icon: "github",
        href: links.github,
        external: true,
        keywords: "code repos source",
      },
      {
        id: "action-x",
        label: `X (${links.twitterHandle})`,
        group: "Actions",
        icon: "x",
        href: links.twitter,
        external: true,
        keywords: "twitter social",
      },
      {
        id: "action-linkedin",
        label: "LinkedIn",
        group: "Actions",
        icon: "linkedin",
        href: links.linkedin,
        external: true,
        keywords: "work profile career",
      },
    ];
    return [...items, ...actions];
  }, [items, email, links, copied]);

  const trimmedQuery = query.trim().toLowerCase();

  const flatFiltered = useMemo(() => {
    if (!trimmedQuery) return allEntries;
    const tokens = trimmedQuery.split(/\s+/).filter(Boolean);
    return allEntries
      .filter((entry) => {
        const hay = `${entry.label} ${entry.group} ${entry.keywords || ""}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      })
      .map((entry, idx) => ({ entry, idx, score: scoreEntry(entry, trimmedQuery) }))
      .sort((a, b) => a.score - b.score || a.idx - b.idx)
      .map((item) => item.entry);
  }, [allEntries, trimmedQuery]);

  const sections = useMemo(() => {
    if (trimmedQuery) {
      return [{ label: null as PaletteEntry["group"] | null, entries: flatFiltered.map((entry, flatIndex) => ({ entry, flatIndex })) }];
    }
    let cursor = 0;
    return GROUP_ORDER.map((group) => {
      const matches = flatFiltered.filter((entry) => entry.group === group);
      const indexed = matches.map((entry) => ({ entry, flatIndex: cursor++ }));
      return { label: group, entries: indexed };
    }).filter((sec) => sec.entries.length > 0);
  }, [flatFiltered, trimmedQuery]);

  const flatInOrder = useMemo(
    () => sections.flatMap((sec) => sec.entries.map((item) => item.entry)),
    [sections]
  );

  const clampedIndex =
    flatInOrder.length === 0 ? 0 : Math.min(activeIndex, flatInOrder.length - 1);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.querySelector<HTMLElement>(`[data-idx="${clampedIndex}"]`);
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [clampedIndex, open]);

  function handleClose() {
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setQuery("");
    setActiveIndex(0);
    setCopied(false);
    onClose();
  }

  async function runEntry(entry: PaletteEntry) {
    if (entry.action === "copy-email") {
      try {
        await navigator.clipboard.writeText(email);
        setCopied(true);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => {
          handleClose();
        }, 550);
      } catch {
        window.location.assign(`mailto:${email}`);
        handleClose();
      }
      return;
    }

    if (entry.href) {
      handleClose();
      if (entry.external) {
        window.open(entry.href, "_blank", "noopener,noreferrer");
      } else {
        router.push(entry.href);
      }
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      handleClose();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      inputRef.current?.focus();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flatInOrder.length > 0) setActiveIndex((i) => (i + 1) % flatInOrder.length);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flatInOrder.length > 0)
        setActiveIndex((i) => (i - 1 + flatInOrder.length) % flatInOrder.length);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const chosen = flatInOrder[clampedIndex];
      if (chosen) void runEntry(chosen);
    }
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick jump"
      onKeyDown={handleKeyDown}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[13vh] backdrop-blur-[5px] dark:bg-black/55"
    >
      <div className="modal-panel-enter flex w-full max-w-[540px] flex-col overflow-hidden rounded-[14px] border border-border bg-surface/95 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.28)] backdrop-blur-md dark:shadow-[0_24px_80px_-12px_rgba(0,0,0,0.75)]">
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5">
          <MagnifyingGlass
            weight="regular"
            className="h-4 w-4 shrink-0 text-quaternary"
            aria-hidden="true"
          />
          <label htmlFor="quick-jump-input" className="sr-only">
            Search pages, projects, and writing
          </label>
          <input
            ref={inputRef}
            id="quick-jump-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump anywhere..."
            autoComplete="off"
            spellCheck={false}
            className="type-ui w-full border-0 bg-transparent text-on-surface placeholder:text-quaternary focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close quick jump"
            className="shrink-0 rounded-[5px] border border-border-subtle px-1.5 py-0.5 text-[11px] font-medium text-quaternary transition-colors hover:text-on-surface"
          >
            Esc
          </button>
        </div>

        <div
          ref={listRef}
          role="listbox"
          aria-label="Results"
          className="max-h-[54vh] overflow-y-auto overscroll-contain p-1.5"
        >
          {flatInOrder.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-quaternary">Nothing matches.</div>
          ) : (
            sections.map((sec, secIdx) => (
              <div key={sec.label ?? `search-${secIdx}`} className="flex flex-col">
                {sec.label && (
                  <div className="px-2.5 pb-1 pt-2.5 text-[11px] font-medium text-quaternary select-none first:pt-1">
                    {sec.label}
                  </div>
                )}
                <ul className="flex flex-col">
                  {sec.entries.map(({ entry, flatIndex }) => {
                    const active = flatIndex === clampedIndex;
                    return (
                      <li
                        key={entry.id}
                        role="option"
                        aria-selected={active}
                        data-idx={flatIndex}
                      >
                        <button
                          type="button"
                          onPointerMove={() => {
                            if (activeIndex !== flatIndex) setActiveIndex(flatIndex);
                          }}
                          onClick={() => void runEntry(entry)}
                          className={cn(
                            "type-meta flex w-full items-center justify-between gap-3 rounded-[8px] px-2.5 py-2 text-left transition-colors duration-75",
                            active
                              ? "bg-surface-container text-on-surface dark:bg-white/[0.08]"
                              : "text-secondary hover:bg-surface-dim"
                          )}
                        >
                          <span className="inline-flex min-w-0 items-center gap-2.5 truncate font-medium">
                            <PaletteIcon
                              icon={entry.icon}
                              copied={entry.action === "copy-email" && copied}
                              active={active}
                            />
                            <span className="truncate">{entry.label}</span>
                            {entry.external && (
                              <ArrowUpRight
                                weight="bold"
                                className="h-3.5 w-3.5 shrink-0 text-quaternary"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          {active && !entry.external && (
                            <span className="shrink-0 text-xs text-quaternary" aria-hidden="true">
                              ↵
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="hidden items-center justify-between border-t border-border-subtle bg-surface-dim/70 px-4 py-2 text-[11px] text-quaternary sm:flex dark:bg-white/[0.02]">
          <span>↑↓ navigate · ↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
