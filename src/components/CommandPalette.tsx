"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Article,
  ArrowUpRight,
  BookOpen,
  ChatCircleText,
  Check,
  ClockCounterClockwise,
  Copy,
  Cube,
  EnvelopeSimple,
  FileText,
  FolderSimple,
  Headphones,
  House,
  Lightbulb,
  MagnifyingGlass,
  NotePencil,
  Stack,
  User,
} from "@phosphor-icons/react";
import { GitHubMark, LinkedInMark, XMark } from "@/components/Icons";
import type { SiteLinks } from "@/lib/types";
import { cn } from "@/lib/utils";

export type PaletteIconKey =
  | "home"
  | "about"
  | "projects"
  | "project"
  | "writing"
  | "article"
  | "til"
  | "stack"
  | "reading"
  | "ama"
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
    "h-4 w-4 shrink-0 transition-colors",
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
    case "writing":
      return <NotePencil weight="regular" className={cls} aria-hidden="true" />;
    case "article":
      return <Article weight="regular" className={cls} aria-hidden="true" />;
    case "til":
      return <Lightbulb weight="regular" className={cls} aria-hidden="true" />;
    case "stack":
      return <Stack weight="regular" className={cls} aria-hidden="true" />;
    case "reading":
      return <BookOpen weight="regular" className={cls} aria-hidden="true" />;
    case "ama":
      return <ChatCircleText weight="regular" className={cls} aria-hidden="true" />;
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
  const listRef = useRef<HTMLUListElement>(null);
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries;
    const tokens = q.split(/\s+/).filter(Boolean);
    return allEntries.filter((entry) => {
      const hay = `${entry.label} ${entry.group} ${entry.keywords || ""}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [allEntries, query]);

  const clampedIndex = filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(`[data-idx="${clampedIndex}"]`);
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [clampedIndex]);

  async function runEntry(entry: PaletteEntry) {
    if (entry.action === "copy-email") {
      try {
        await navigator.clipboard.writeText(email);
        setCopied(true);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => {
          setCopied(false);
          onClose();
        }, 650);
      } catch {
        window.location.assign(`mailto:${email}`);
        onClose();
      }
      return;
    }

    if (entry.href) {
      onClose();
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
      onClose();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      inputRef.current?.focus();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((i) => (i + 1) % filtered.length);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const chosen = filtered[clampedIndex];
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
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[16vh] backdrop-blur-[4px]"
    >
      <div className="modal-panel-enter flex w-full max-w-lg flex-col overflow-hidden rounded-[14px] border border-border-subtle bg-surface shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-2.5 border-b border-border-subtle px-4 py-3">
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
            placeholder="Jump to a page, project, or post..."
            autoComplete="off"
            spellCheck={false}
            className="w-full border-0 bg-transparent text-[15.5px] text-on-surface placeholder:text-quaternary focus:outline-none"
          />
        </div>

        <ul
          ref={listRef}
          role="listbox"
          aria-label="Results"
          className="max-h-[52vh] overflow-y-auto p-1.5"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-quaternary">Nothing matches.</li>
          ) : (
            filtered.map((entry, idx) => {
              const active = idx === clampedIndex;
              return (
                <li key={entry.id} role="option" aria-selected={active} data-idx={idx}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => void runEntry(entry)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-left text-[14.5px] transition-colors",
                      active
                        ? "bg-surface-container text-on-surface"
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
                    <span className="shrink-0 text-xs text-quaternary">{entry.group}</span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
