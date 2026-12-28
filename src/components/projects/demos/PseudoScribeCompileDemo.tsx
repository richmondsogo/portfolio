"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

type PotentialSymbol = "Φ" | "Ψ";
type IndexSymbol = "i" | "k";

export function PseudoScribeCompileDemo() {
  const [view, setView] = useState<"compiled" | "outline">("compiled");
  const [potential, setPotential] = useState<PotentialSymbol>("Φ");
  const [idxSym, setIdxSym] = useState<IndexSymbol>("i");
  const [activeToken, setActiveToken] = useState<"phi" | "ci" | "chat" | null>(null);

  const tokenClass = (id: "phi" | "ci" | "chat") =>
    cn(
      "rounded-[4px] px-1.5 py-0.5 font-serif italic text-[15px] transition-colors",
      activeToken === id
        ? "bg-[var(--selection-bg)] text-[var(--selection-fg)]"
        : "bg-surface-container text-on-surface"
    );

  const meanings = {
    phi: `Potential function ${potential}(D_${idxSym}) locked across every theorem and worked example.`,
    ci: `Actual operation cost c_${idxSym} stays synchronized with the chosen index variable.`,
    chat: `Amortized cost ĉ_${idxSym} never drifts across chapters even if notation changes.`,
  } as const;

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Document stage"
          className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {(
            [
              { id: "outline", label: "Syllabus outline" },
              { id: "compiled", label: "Compiled notes" },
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

        {view === "compiled" && (
          <div className="flex items-center gap-2 text-xs text-quaternary">
            <span>Notation lock:</span>
            <button
              type="button"
              onClick={() => setPotential((p) => (p === "Φ" ? "Ψ" : "Φ"))}
              className="pressable rounded-[5px] bg-surface px-2 py-0.5 font-serif italic text-[13.5px] text-on-surface ring-[0.5px] ring-black/10 hover:bg-surface-container dark:ring-white/12"
              title="Swap potential symbol across the entire sheet"
            >
              {potential} → {potential === "Φ" ? "Ψ" : "Φ"}
            </button>
            <button
              type="button"
              onClick={() => setIdxSym((s) => (s === "i" ? "k" : "i"))}
              className="pressable rounded-[5px] bg-surface px-2 py-0.5 font-serif italic text-[13.5px] text-on-surface ring-[0.5px] ring-black/10 hover:bg-surface-container dark:ring-white/12"
              title="Swap step index across the entire sheet"
            >
              {idxSym} → {idxSym === "i" ? "k" : "i"}
            </button>
          </div>
        )}
      </div>

      <div className="rounded-[10px] border border-border-subtle bg-surface p-4 sm:p-5">
        {view === "outline" ? (
          <ul className="flex flex-col gap-1.5 text-[14px] leading-[1.6] text-secondary">
            <li className="font-medium text-on-surface">CSC 301, Week 4</li>
            <li>• Amortized analysis using the potential method</li>
            <li>• Dynamic array doubling proof</li>
            <li>• Lock notation before generating worked examples</li>
          </ul>
        ) : (
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-quaternary">Symbol table:</span>
              {(
                [
                  {
                    id: "chat" as const,
                    node: (
                      <>
                        ĉ<sub>{idxSym}</sub>
                      </>
                    ),
                  },
                  {
                    id: "ci" as const,
                    node: (
                      <>
                        c<sub>{idxSym}</sub>
                      </>
                    ),
                  },
                  {
                    id: "phi" as const,
                    node: (
                      <>
                        {potential}(D<sub>{idxSym}</sub>)
                      </>
                    ),
                  },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onPointerEnter={() => setActiveToken(s.id)}
                  onPointerLeave={() => setActiveToken(null)}
                  onFocus={() => setActiveToken(s.id)}
                  onBlur={() => setActiveToken(null)}
                  onClick={() => setActiveToken((prev) => (prev === s.id ? null : s.id))}
                  className={cn(
                    "rounded-[5px] px-2 py-0.5 font-serif italic text-[14px] transition-colors",
                    activeToken === s.id
                      ? "bg-[var(--selection-bg)] text-[var(--selection-fg)]"
                      : "bg-surface-container text-secondary hover:text-on-surface"
                  )}
                >
                  {s.node}
                </button>
              ))}
            </div>

            <div className="rounded-[8px] border border-border-subtle bg-surface-dim/50 px-3.5 py-2.5 text-center font-serif italic text-[16px] text-on-surface">
              <span className={tokenClass("chat")}>
                ĉ<sub>{idxSym}</sub>
              </span>{" "}
              ={" "}
              <span className={tokenClass("ci")}>
                c<sub>{idxSym}</sub>
              </span>{" "}
              +{" "}
              <span className={tokenClass("phi")}>
                {potential}(D<sub>{idxSym}</sub>)
              </span>{" "}
              −{" "}
              <span className={tokenClass("phi")}>
                {potential}(D<sub>{idxSym}−1</sub>)
              </span>
            </div>

            <p className="text-[14.5px] leading-[1.72] text-secondary">
              On a doubling resize of size <em className="font-serif text-[15px] text-on-surface">m</em>,
              actual work{" "}
              <span className={tokenClass("ci")}>
                c<sub>{idxSym}</sub> = m + 1
              </span>{" "}
              while stored potential{" "}
              <span className={tokenClass("phi")}>
                {potential}(D<sub>{idxSym}</sub>)
              </span>{" "}
              drops by <em className="font-serif text-[15px] text-on-surface">m − 2</em>, keeping
              amortized cost{" "}
              <span className={tokenClass("chat")}>
                ĉ<sub>{idxSym}</sub> = 3
              </span>
              .
            </p>
          </div>
        )}
      </div>

      <p className="text-[13px] leading-snug text-tertiary">
        {activeToken
          ? meanings[activeToken]
          : "Swap the notation lock above to watch every formula and prose reference stay synchronized across the sheet."}
      </p>
    </div>
  );
}
