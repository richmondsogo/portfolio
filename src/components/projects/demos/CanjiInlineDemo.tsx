"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type TargetCurrency = "NGN" | "GBP" | "EUR";

interface StorefrontLine {
  id: string;
  item: string;
  store: string;
  original: string;
  usdBase: number;
}

const CANJI_ITEMS: StorefrontLine[] = [
  { id: "kbd", item: "Mechanical Keyboard", store: "US store", original: "$149.00", usdBase: 149 },
  { id: "book", item: "Designing Data-Intensive Apps", store: "EU store", original: "€42.00", usdBase: 45.5 },
  { id: "dac", item: "USB-C Audio Interface", store: "UK store", original: "£119.00", usdBase: 151 },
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
  const [convertedIds, setConvertedIds] = useState<Set<string>>(() => new Set());
  const originalNodesRef = useRef<WeakMap<HTMLElement, string>>(new WeakMap());
  const spanRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const allConverted = convertedIds.size === CANJI_ITEMS.length;

  const syncSpanDom = useCallback(
    (id: string, shouldConvert: boolean, currency: TargetCurrency) => {
      const el = spanRefs.current[id];
      const item = CANJI_ITEMS.find((entry) => entry.id === id);
      if (!el || !item) return;

      if (shouldConvert) {
        if (!originalNodesRef.current.has(el)) {
          originalNodesRef.current.set(el, el.textContent ?? item.original);
        }
        el.textContent = formatConverted(item.usdBase, currency);
      } else {
        const saved = originalNodesRef.current.get(el);
        el.textContent = saved ?? item.original;
        originalNodesRef.current.delete(el);
      }
    },
    []
  );

  // Re-render converted nodes when switching target currency
  useEffect(() => {
    for (const item of CANJI_ITEMS) {
      if (convertedIds.has(item.id)) {
        syncSpanDom(item.id, true, target);
      }
    }
  }, [target, convertedIds, syncSpanDom]);

  function toggleOne(id: string) {
    setConvertedIds((prev) => {
      const next = new Set(prev);
      const willConvert = !next.has(id);
      if (willConvert) next.add(id);
      else next.delete(id);
      syncSpanDom(id, willConvert, target);
      return next;
    });
  }

  function toggleAll() {
    const nextConvert = !allConverted;
    const next = nextConvert ? new Set(CANJI_ITEMS.map((i) => i.id)) : new Set<string>();
    for (const item of CANJI_ITEMS) {
      syncSpanDom(item.id, nextConvert, target);
    }
    setConvertedIds(next);
  }

  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[13.5px] font-medium text-on-surface">
          In-place price swap
        </span>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Target currency"
            className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
          >
            {(["NGN", "GBP", "EUR"] as const).map((code) => {
              const active = target === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTarget(code)}
                  className={cn(
                    "rounded-[4px] px-2 py-0.5 text-xs font-medium tabular-nums transition-colors",
                    active
                      ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                      : "text-quaternary hover:text-secondary"
                  )}
                >
                  {code}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="pressable rounded-[6px] bg-primary px-2.5 py-1 text-xs font-medium text-on-primary hover:bg-primary-hover"
          >
            {allConverted ? "Show original" : `Convert to ${target}`}
          </button>
        </div>
      </div>

      <ul className="divide-y divide-border-subtle rounded-[8px] border border-border-subtle bg-surface">
        {CANJI_ITEMS.map((entry) => {
          const isConverted = convertedIds.has(entry.id);
          return (
            <li key={entry.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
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

      <p className="text-[13px] tabular-nums leading-snug text-tertiary">
        {convertedIds.size === 0
          ? "Click any price to convert it in place. Original text stays cached locally for instant restore."
          : `${convertedIds.size} of ${CANJI_ITEMS.length} converted locally with zero network requests. Click again to restore.`}
      </p>
    </div>
  );
}
