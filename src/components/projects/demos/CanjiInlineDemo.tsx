"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type TargetCurrency = "NGN" | "GBP" | "EUR";
type DisplayMode = "replace" | "beside";

interface StorefrontLine {
  id: string;
  item: string;
  store: string;
  original: string;
  usdBase: number;
}

const CANJI_ITEMS: StorefrontLine[] = [
  { id: "kbd", item: "Oak Desk Lamp", store: "US listing", original: "$149.00", usdBase: 149 },
  { id: "book", item: "Ceramic Pour-Over Set", store: "EU listing", original: "€42.00", usdBase: 45.5 },
  { id: "dac", item: "Linen Throw Blanket", store: "UK listing", original: "£119.00", usdBase: 151 },
];

const CURRENCY_CONFIG: Record<
  TargetCurrency,
  { symbol: string; rateFromUsd: number; decimals: number }
> = {
  NGN: { symbol: "₦", rateFromUsd: 1560, decimals: 0 },
  GBP: { symbol: "£", rateFromUsd: 0.79, decimals: 2 },
  EUR: { symbol: "€", rateFromUsd: 0.92, decimals: 2 },
};

function formatConverted(usdBase: number, currency: TargetCurrency): string {
  const { symbol, rateFromUsd, decimals } = CURRENCY_CONFIG[currency];
  const value = usdBase * rateFromUsd;
  return `${symbol}${value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function CanjiInlineDemo() {
  const [target, setTarget] = useState<TargetCurrency>("NGN");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("replace");
  const [convertedIds, setConvertedIds] = useState<Set<string>>(
    () => new Set(CANJI_ITEMS.map((i) => i.id))
  );
  const originalNodesRef = useRef<WeakMap<HTMLElement, string>>(new WeakMap());
  const spanRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const allConverted = convertedIds.size === CANJI_ITEMS.length;

  const syncSpanDom = useCallback(
    (id: string, shouldConvert: boolean, currency: TargetCurrency, mode: DisplayMode) => {
      const el = spanRefs.current[id];
      const item = CANJI_ITEMS.find((entry) => entry.id === id);
      if (!el || !item) return;

      if (!originalNodesRef.current.has(el)) {
        originalNodesRef.current.set(el, item.original);
      }

      if (shouldConvert) {
        const converted = formatConverted(item.usdBase, currency);
        el.textContent = mode === "beside" ? `${item.original} (${converted})` : converted;
      } else {
        const saved = originalNodesRef.current.get(el);
        el.textContent = saved ?? item.original;
      }
    },
    []
  );

  useEffect(() => {
    for (const item of CANJI_ITEMS) {
      syncSpanDom(item.id, convertedIds.has(item.id), target, displayMode);
    }
  }, [target, displayMode, convertedIds, syncSpanDom]);

  function toggleOne(id: string) {
    setConvertedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function setAll(convert: boolean) {
    setConvertedIds(convert ? new Set(CANJI_ITEMS.map((i) => i.id)) : new Set());
  }

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      {/* Miniature Canji floating Shadow DOM toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-border-subtle bg-surface px-2.5 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Conversion state"
            className="inline-flex items-center rounded-full bg-surface-container p-0.5"
          >
            <button
              type="button"
              aria-pressed={!allConverted}
              onClick={() => setAll(false)}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
                !allConverted
                  ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              Original
            </button>
            <button
              type="button"
              aria-pressed={allConverted}
              onClick={() => setAll(true)}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
                allConverted
                  ? "bg-primary text-on-primary"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              Converted
            </button>
          </div>

          <div
            role="group"
            aria-label="Display mode"
            className="hidden items-center rounded-full bg-surface-container p-0.5 sm:inline-flex"
          >
            {(
              [
                { id: "replace", label: "Replace" },
                { id: "beside", label: "Beside" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={displayMode === opt.id}
                onClick={() => setDisplayMode(opt.id)}
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium transition-colors",
                  displayMode === opt.id
                    ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                    : "text-quaternary hover:text-secondary"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div
          role="group"
          aria-label="Target currency"
          className="inline-flex items-center rounded-full bg-surface-container p-0.5"
        >
          {(["NGN", "GBP", "EUR"] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={target === code}
              onClick={() => setTarget(code)}
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-medium tabular-nums transition-colors",
                target === code
                  ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Storefront preview card */}
      <div className="overflow-hidden rounded-[10px] border border-border-subtle bg-surface">
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface-dim/60 px-3.5 py-2 text-xs text-quaternary">
          <span className="font-medium text-secondary">Nordic Living Studio</span>
          <span>Click any price to toggle</span>
        </div>

        <ul className="divide-y divide-border-subtle">
          {CANJI_ITEMS.map((entry) => {
            const isConverted = convertedIds.has(entry.id);
            return (
              <li key={entry.id} className="flex items-center justify-between gap-3 px-3.5 py-3">
                <div className="min-w-0">
                  <span className="block truncate text-[14.5px] font-medium text-on-surface">
                    {entry.item}
                  </span>
                  <span className="text-xs text-quaternary">{entry.store}</span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleOne(entry.id)}
                  title={isConverted ? "Click to restore original price" : `Click to convert to ${target}`}
                  className={cn(
                    "pressable shrink-0 rounded-[5px] px-2.5 py-1 text-[14px] font-medium tabular-nums transition-colors",
                    isConverted
                      ? "bg-[var(--selection-bg)] text-[var(--selection-fg)]"
                      : "text-on-surface hover:bg-surface-container"
                  )}
                >
                  <span
                    ref={(node) => {
                      spanRefs.current[entry.id] = node;
                    }}
                  >
                    {entry.original}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="text-[13px] tabular-nums leading-snug text-tertiary">
        {convertedIds.size === 0
          ? "Original text nodes restored byte-for-byte from local memory."
          : `${convertedIds.size} of ${CANJI_ITEMS.length} prices converted locally in the DOM with zero page reloads or server calls.`}
      </p>
    </div>
  );
}
