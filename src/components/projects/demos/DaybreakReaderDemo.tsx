"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

type ReaderTheme = "paper" | "night";

export function DaybreakReaderDemo() {
  const [mode, setMode] = useState<"clean" | "raw">("clean");
  const [theme, setTheme] = useState<ReaderTheme>("paper");

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Preview mode"
          className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {(
            [
              { id: "raw", label: "Gmail digest" },
              { id: "clean", label: "Daybreak reader" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={mode === opt.id}
              onClick={() => setMode(opt.id)}
              className={cn(
                "rounded-[4px] px-2.5 py-0.5 text-xs font-medium transition-colors",
                mode === opt.id
                  ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {mode === "clean" && (
          <div
            role="group"
            aria-label="Reader polarity"
            className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
          >
            {(
              [
                { id: "paper", label: "Paper" },
                { id: "night", label: "Night" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={theme === t.id}
                onClick={() => setTheme(t.id)}
                className={cn(
                  "rounded-[4px] px-2 py-0.5 text-xs font-medium transition-colors",
                  theme === t.id
                    ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                    : "text-quaternary hover:text-secondary"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product canvas */}
      <div
        className={cn(
          "overflow-hidden rounded-[10px] border transition-colors duration-200",
          mode === "clean" && theme === "night"
            ? "border-white/10 bg-[#111211] text-white/90"
            : "border-border-subtle bg-surface text-on-surface"
        )}
      >
        {mode === "raw" ? (
          <div className="flex flex-col gap-3 p-4 text-xs text-tertiary">
            <div className="flex items-center justify-between rounded-[6px] bg-surface-container px-3 py-2 text-[11.5px] font-medium text-quaternary">
              <span>Medium Daily Digest: Sign in to continue reading</span>
              <span className="rounded bg-surface px-1.5 py-0.5 text-[11px] text-secondary">
                Open in app
              </span>
            </div>

            <div className="flex flex-col gap-2 opacity-80">
              <p className="text-[15px] font-semibold text-on-surface">
                Why SQLite WAL Mode Still Surprises Web Engineers
              </p>
              <div className="flex flex-wrap gap-3 text-[11.5px] text-quaternary">
                <span>1.4K claps</span>
                <span>Follow publication</span>
                <span>Listen (members only)</span>
                <span>Share</span>
              </div>
              <p className="text-[13.5px] leading-[1.58] text-secondary">
                Write-ahead logging lets readers continue while a single writer appends frames,
                avoiding full-file locks during concurrent page reads...
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-[11.5px] text-quaternary">
              <span>14 redirect links and 1x1 open-tracking pixel attached</span>
              <span className="text-error">Requires live connection</span>
            </div>
          </div>
        ) : (
          <article className="flex flex-col gap-3 px-5 py-5 sm:px-6">
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "text-xs font-medium",
                  theme === "night" ? "text-[#D4F23A]" : "text-quaternary"
                )}
              >
                daybreak
              </span>
              <span
                className={cn(
                  "text-xs",
                  theme === "night" ? "text-white/45" : "text-quaternary"
                )}
              >
                Saved offline
              </span>
            </div>

            <h3
              className={cn(
                "text-[18px] font-semibold leading-[1.3] tracking-[-0.018em]",
                theme === "night" ? "text-white/95" : "text-on-surface"
              )}
            >
              Why SQLite WAL Mode Still Surprises Web Engineers
            </h3>

            <p
              className={cn(
                "text-[14.5px] leading-[1.72]",
                theme === "night" ? "text-white/75" : "text-secondary"
              )}
            >
              Write-ahead logging lets readers continue while a single writer appends frames,
              avoiding full-file locks during concurrent page reads. On single-node web apps,
              enabling WAL mode with a short busy timeout eliminates most lock contention without
              changing a single query.
            </p>
          </article>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] tabular-nums text-tertiary">
        <span>
          {mode === "raw"
            ? "184 KB raw email HTML, 14 tracking links, sign-in wall."
            : "4.1 KB clean Markdown, zero scripts, cached offline in the browser."}
        </span>
        <span className={cn("text-xs font-medium", mode === "clean" ? "text-success" : "text-quaternary")}>
          {mode === "clean" ? "97.8% smaller" : "Before cleanup"}
        </span>
      </div>
    </div>
  );
}
