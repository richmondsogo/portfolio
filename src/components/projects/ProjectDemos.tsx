"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Canji: Reversible WeakMap DOM Price Swap Micro-Demo                        */
/* -------------------------------------------------------------------------- */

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
          In-place DOM swap
        </span>

        <div className="flex items-center gap-2">
          {/* Concentric segmented control: 8px outer - 4px pad = 4px inner */}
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
                  "pressable shrink-0 rounded-[4px] px-2 py-1 font-mono text-[13.5px] tabular-nums transition-colors",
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

      <p className="font-mono text-[11.5px] tabular-nums text-quaternary">
        WeakMap entries: {convertedIds.size}/{CANJI_ITEMS.length} · 0 network requests · click any price to toggle
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Camera Monitor: Offline Windows ICMP Probe Strip Micro-Demo                */
/* -------------------------------------------------------------------------- */

type ProbeStatus = "up" | "degraded" | "down";

interface ProbeSample {
  time: string;
  status: ProbeStatus;
  rttMs?: number;
  exitCode: number;
  replyFrom: string;
  detail: string;
}

interface CameraFleet {
  id: string;
  label: string;
  ip: string;
  probes: ProbeSample[];
}

function buildProbes(ip: string, gateway: string, pattern: Array<"u" | "s" | "d">): ProbeSample[] {
  return pattern.map((code, idx) => {
    const hour = 8 + Math.floor(idx / 2);
    const min = idx % 2 === 0 ? "00" : "30";
    const time = `${String(hour).padStart(2, "0")}:${min}`;

    if (code === "d") {
      return {
        time,
        status: "down",
        exitCode: 0,
        replyFrom: gateway,
        detail: `exit=0 · Reply from ${gateway}: Destination host unreachable (no TTL=) -> DOWN`,
      };
    }
    if (code === "s") {
      const rtt = 118 + ((idx * 17) % 45);
      return {
        time,
        status: "degraded",
        rttMs: rtt,
        exitCode: 0,
        replyFrom: ip,
        detail: `exit=0 · Reply from ${ip}: bytes=32 time=${rtt}ms TTL=64 -> DEGRADED`,
      };
    }
    const rtt = 2 + ((idx * 3) % 6);
    return {
      time,
      status: "up",
      rttMs: rtt,
      exitCode: 0,
      replyFrom: ip,
      detail: `exit=0 · Reply from ${ip}: bytes=32 time=${rtt}ms TTL=64 -> UP`,
    };
  });
}

const CAMERAS: CameraFleet[] = [
  {
    id: "bay-3",
    label: "Warehouse Bay 3",
    ip: "10.14.2.42",
    probes: buildProbes("10.14.2.42", "10.14.2.1", [
      "u", "u", "u", "u", "u", "u", "s", "s", "d", "d", "u", "u",
      "u", "u", "u", "u", "u", "s", "u", "u", "u", "u", "u", "u",
    ]),
  },
  {
    id: "gate",
    label: "North Gate",
    ip: "10.14.2.18",
    probes: buildProbes("10.14.2.18", "10.14.2.1", [
      "u", "u", "u", "u", "u", "u", "u", "u", "u", "u", "u", "u",
      "u", "u", "u", "s", "u", "u", "u", "u", "u", "u", "u", "u",
    ]),
  },
  {
    id: "dock",
    label: "Loading Dock",
    ip: "10.14.2.55",
    probes: buildProbes("10.14.2.55", "10.14.2.1", [
      "u", "u", "u", "d", "d", "d", "u", "u", "u", "u", "u", "u",
      "u", "u", "u", "u", "s", "u", "u", "u", "u", "u", "u", "u",
    ]),
  },
];

const STATUS_BAR_CLASS: Record<ProbeStatus, string> = {
  up: "bg-emerald-500/80 dark:bg-emerald-400/80",
  degraded: "bg-amber-500/85 dark:bg-amber-400/85",
  down: "bg-red-500/85 dark:bg-red-400/85",
};

const STATUS_TEXT_CLASS: Record<ProbeStatus, string> = {
  up: "text-success",
  degraded: "text-accent-warm",
  down: "text-error",
};

export function CameraMonitorDemo() {
  const [cameraIdx, setCameraIdx] = useState(0);
  const [activeIdx, setActiveIdx] = useState(8); // Land directly on the Windows exit=0 trap
  const camera = CAMERAS[cameraIdx];
  const activeProbe = camera.probes[activeIdx] ?? camera.probes[0];

  const upCount = camera.probes.filter((p) => p.status !== "down").length;
  const uptimePct = ((upCount / camera.probes.length) * 100).toFixed(1);

  function handleCameraSwitch(idx: number) {
    setCameraIdx(idx);
    const firstIncident = CAMERAS[idx].probes.findIndex((p) => p.status !== "up");
    setActiveIdx(firstIncident >= 0 ? firstIncident : CAMERAS[idx].probes.length - 1);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(camera.probes.length - 1, i + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    }
  }

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Concentric segmented camera tabs */}
        <div
          role="tablist"
          aria-label="Sample facility cameras"
          className="inline-flex flex-wrap items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {CAMERAS.map((cam, idx) => {
            const selected = idx === cameraIdx;
            return (
              <button
                key={cam.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleCameraSwitch(idx)}
                className={cn(
                  "rounded-[4px] px-2 py-0.5 text-xs font-medium transition-colors",
                  selected
                    ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                    : "text-quaternary hover:text-secondary"
                )}
              >
                {cam.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs tabular-nums text-tertiary">
          {camera.ip} · {uptimePct}% up
        </span>
      </div>

      {/* Scrubbable ICMP probe bar strip */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Inspect ICMP probe history for ${camera.label}`}
        aria-valuemin={1}
        aria-valuemax={camera.probes.length}
        aria-valuenow={activeIdx + 1}
        aria-valuetext={`${activeProbe.time} ${activeProbe.status}`}
        onKeyDown={handleKeyDown}
        className="flex h-12 items-end gap-[3px] rounded-[8px] border border-border-subtle bg-surface px-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {camera.probes.map((probe, idx) => {
          const dist = Math.abs(idx - activeIdx);
          const falloff = Math.max(0, 1 - dist / 3.2);
          const scaleY = 0.62 + falloff * 0.38;
          const dimmed = dist > 2;

          return (
            <button
              key={probe.time}
              type="button"
              tabIndex={-1}
              aria-label={`Probe at ${probe.time}: ${probe.status}`}
              onPointerEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              className="group flex h-full flex-1 items-end justify-center py-0.5"
            >
              <span
                style={{
                  transform: `scaleY(${scaleY.toFixed(3)})`,
                  opacity: dimmed ? 0.42 : 1,
                }}
                className={cn(
                  "block h-full w-full origin-bottom rounded-[2px] transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                  STATUS_BAR_CLASS[probe.status]
                )}
              />
            </button>
          );
        })}
      </div>

      {/* Live probe verification readout */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono tabular-nums text-quaternary">
            {activeProbe.time} local probe
          </span>
          <span className={cn("font-medium uppercase tracking-wide", STATUS_TEXT_CLASS[activeProbe.status])}>
            {activeProbe.status}
          </span>
        </div>
        <p className="overflow-x-auto whitespace-nowrap font-mono text-[12px] text-secondary">
          {activeProbe.detail}
        </p>
      </div>
    </div>
  );
}
