"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

export function DaybreakReaderDemo() {
  const [mode, setMode] = useState<"clean" | "raw">("clean");

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[13.5px] font-medium text-on-surface">
          Single-pass HTML cleanup
        </span>

        <div
          role="group"
          aria-label="Preview mode"
          className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {(
            [
              { id: "raw", label: "Raw digest" },
              { id: "clean", label: "Daybreak" },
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
      </div>

      <div className="rounded-[8px] border border-border-subtle bg-surface p-4 transition-all duration-200">
        {mode === "raw" ? (
          <div className="flex flex-col gap-2.5 text-xs text-tertiary">
            <div className="flex items-center justify-between rounded-[4px] bg-surface-container px-2.5 py-1.5 text-[11.5px] font-medium text-quaternary">
              <span>Sign in to continue reading</span>
              <span>Get app</span>
            </div>
            <p className="text-[14.5px] font-semibold text-on-surface">
              Why SQLite WAL Mode Still Surprises Web Engineers
            </p>
            <div className="flex flex-wrap gap-3 text-[11.5px] text-quaternary">
              <span>1.4K claps</span>
              <span>Follow publication</span>
              <span>Listen (members)</span>
              <span>Share</span>
            </div>
            <p className="text-[13.5px] leading-[1.58] text-secondary">
              Write-ahead logging lets readers continue while a single writer appends frames,
              avoiding full-file locks during concurrent page reads...
            </p>
            <div className="border-t border-border-subtle pt-2 text-[11.5px] text-quaternary">
              Hidden 1×1 open-tracking pixel and 14 redirect links attached.
            </div>
          </div>
        ) : (
          <article className="flex flex-col gap-2">
            <p className="text-xs text-quaternary">Engineering, 4 min read</p>
            <p className="text-[16px] font-semibold tracking-[-0.015em] text-on-surface">
              Why SQLite WAL Mode Still Surprises Web Engineers
            </p>
            <p className="text-[14.5px] leading-[1.68] text-secondary">
              Write-ahead logging lets readers continue while a single writer appends frames,
              avoiding full-file locks during concurrent page reads.
            </p>
          </article>
        )}
      </div>

      <p className="text-[13px] tabular-nums leading-snug text-tertiary">
        {mode === "raw"
          ? "184 KB raw HTML with 14 tracking redirects and a sign-in gate."
          : "4.1 KB plain Markdown, zero scripts, cached offline in the browser."}
      </p>
    </div>
  );
}
