"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

const SYMBOLS = [
  {
    id: "phi",
    render: (
      <>
        Φ(D<sub>i</sub>)
      </>
    ),
    meaning: "Potential energy stored in the data structure after step i.",
  },
  {
    id: "ci",
    render: (
      <>
        c<sub>i</sub>
      </>
    ),
    meaning: "Actual work performed by the i-th operation.",
  },
  {
    id: "chat",
    render: (
      <>
        ĉ<sub>i</sub>
      </>
    ),
    meaning: "Amortized cost: actual work plus the change in stored potential.",
  },
] as const;

export function PseudoScribeCompileDemo() {
  const [view, setView] = useState<"compiled" | "outline">("compiled");
  const [activeSym, setActiveSym] = useState<string | null>(null);

  const highlight = (id: string) =>
    cn(
      "rounded-[4px] px-1.5 py-0.5 font-serif italic text-[15px] transition-colors",
      activeSym === id
        ? "bg-[var(--selection-bg)] text-[var(--selection-fg)]"
        : "bg-surface-container text-on-surface"
    );

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[13.5px] font-medium text-on-surface">
          Locked-notation compilation
        </span>

        <div
          role="group"
          aria-label="Document stage"
          className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {(
            [
              { id: "outline", label: "Raw outline" },
              { id: "compiled", label: "Compiled sheet" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={view === opt.id}
              onClick={() => setView(opt.id)}
              className={cn(
                "rounded-[4px] px-2.5 py-0.5 text-xs font-medium transition-colors",
                view === opt.id
                  ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[8px] border border-border-subtle bg-surface p-4">
        {view === "outline" ? (
          <ul className="flex flex-col gap-1.5 text-[14px] leading-[1.6] text-secondary">
            <li className="font-medium text-on-surface">CSC 301, Week 4</li>
            <li>• Amortized analysis (potential method)</li>
            <li>• Dynamic array doubling cost</li>
            <li>• Keep notation consistent across worked examples</li>
          </ul>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-quaternary">Locked symbols:</span>
              {SYMBOLS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onPointerEnter={() => setActiveSym(s.id)}
                  onPointerLeave={() => setActiveSym(null)}
                  onFocus={() => setActiveSym(s.id)}
                  onBlur={() => setActiveSym(null)}
                  onClick={() => setActiveSym((prev) => (prev === s.id ? null : s.id))}
                  className={cn(
                    "rounded-[5px] px-2 py-0.5 font-serif italic text-[14px] transition-colors",
                    activeSym === s.id
                      ? "bg-[var(--selection-bg)] text-[var(--selection-fg)]"
                      : "bg-surface-container text-secondary hover:text-on-surface"
                  )}
                >
                  {s.render}
                </button>
              ))}
            </div>

            <p className="text-[14.5px] leading-[1.72] text-secondary">
              Define the amortized cost{" "}
              <span className={highlight("chat")}>
                ĉ<sub>i</sub>
              </span>{" "}
              as actual work{" "}
              <span className={highlight("ci")}>
                c<sub>i</sub>
              </span>{" "}
              plus the change in stored potential{" "}
              <span className={highlight("phi")}>
                Φ(D<sub>i</sub>)
              </span>{" "}
              minus{" "}
              <span className={highlight("phi")}>
                Φ(D<sub>i−1</sub>)
              </span>
              . On a doubling resize of size <em className="font-serif text-[15px] text-on-surface">m</em>,{" "}
              <span className={highlight("ci")}>
                c<sub>i</sub> = m + 1
              </span>{" "}
              while{" "}
              <span className={highlight("phi")}>
                Φ(D<sub>i</sub>)
              </span>{" "}
              drops by <em className="font-serif text-[15px] text-on-surface">m − 2</em>, keeping{" "}
              <span className={highlight("chat")}>
                ĉ<sub>i</sub> = 3
              </span>
              .
            </p>

            <p className="text-[13px] leading-snug text-tertiary">
              {activeSym
                ? SYMBOLS.find((s) => s.id === activeSym)?.meaning
                : "Hover or tap a locked symbol to trace how it stays consistent across the derivation."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
