"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type RunPhase = "idle" | "running" | "done" | "cached";
type Strategy = "singleflight" | "naive";
type MirrorState = "idle" | "probing" | "ok" | "cancelled" | "timeout";

const INCOMING_REQUESTS = [
  { label: "Chat 1", offset: "0ms" },
  { label: "Chat 2", offset: "+9ms" },
  { label: "Chat 3", offset: "+16ms" },
] as const;

export function NabuSingleflightDemo() {
  const [strategy, setStrategy] = useState<Strategy>("singleflight");
  const [phase, setPhase] = useState<RunPhase>("idle");
  const [cacheWarm, setCacheWarm] = useState(false);
  const [mirrorA, setMirrorA] = useState<MirrorState>("idle");
  const [mirrorB, setMirrorB] = useState<MirrorState>("idle");
  const [mirrorC, setMirrorC] = useState<MirrorState>("idle");
  const [upstreamHits, setUpstreamHits] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }

  useEffect(() => clearTimers, []);

  function switchStrategy(next: Strategy) {
    clearTimers();
    setStrategy(next);
    setPhase("idle");
    setCacheWarm(false);
    setMirrorA("idle");
    setMirrorB("idle");
    setMirrorC("idle");
    setUpstreamHits(0);
    setElapsedMs(0);
  }

  function runSimulation() {
    clearTimers();

    if (strategy === "singleflight" && cacheWarm) {
      setPhase("cached");
      setMirrorA("idle");
      setMirrorB("idle");
      setMirrorC("idle");
      setUpstreamHits(0);
      setElapsedMs(1);
      return;
    }

    setPhase("running");
    setMirrorA("probing");
    setMirrorB("probing");
    setMirrorC("probing");
    setElapsedMs(0);

    if (strategy === "naive") {
      setUpstreamHits(9);
      timersRef.current.push(
        window.setTimeout(() => {
          setMirrorA("timeout");
          setMirrorB("timeout");
          setMirrorC("timeout");
          setElapsedMs(1420);
          setPhase("done");
        }, 680)
      );
      return;
    }

    setUpstreamHits(3);
    timersRef.current.push(
      window.setTimeout(() => {
        setMirrorB("ok");
        setMirrorC("cancelled");
        setElapsedMs(184);
      }, 420),
      window.setTimeout(() => {
        setMirrorA("timeout");
        setCacheWarm(true);
        setPhase("done");
      }, 720)
    );
  }

  const mirrors = [
    {
      name: "Mirror A",
      state: mirrorA,
      note:
        mirrorA === "timeout"
          ? strategy === "naive"
            ? "Rate limited (429)"
            : "Slow, dropped"
          : mirrorA === "probing"
            ? "Checking..."
            : "Standby",
    },
    {
      name: "Mirror B",
      state: mirrorB,
      note:
        mirrorB === "ok"
          ? "Winner (184ms)"
          : mirrorB === "timeout"
            ? "Rate limited (429)"
            : mirrorB === "probing"
              ? "Checking..."
              : "Standby",
    },
    {
      name: "Mirror C",
      state: mirrorC,
      note:
        mirrorC === "cancelled"
          ? "Cancelled on win"
          : mirrorC === "timeout"
            ? "Timed out"
            : mirrorC === "probing"
              ? "Checking..."
              : "Standby",
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Coalescing strategy"
          className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {(
            [
              { id: "naive", label: "No coalescing" },
              { id: "singleflight", label: "SingleFlight + FTS5" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={strategy === opt.id}
              onClick={() => switchStrategy(opt.id)}
              className={cn(
                "rounded-[4px] px-2.5 py-0.5 text-xs font-medium transition-colors",
                strategy === opt.id
                  ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={runSimulation}
          disabled={phase === "running"}
          className="pressable rounded-[6px] bg-primary px-3 py-1 text-xs font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50"
        >
          {phase === "running"
            ? "Searching..."
            : strategy === "singleflight" && cacheWarm
              ? "Search again (warm cache)"
              : "Fire 3 identical searches"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-[8px] border border-border-subtle bg-surface p-3.5">
          <span className="text-xs font-medium text-quaternary">
            Incoming Telegram queries
          </span>
          <ul className="mt-2.5 flex flex-col gap-2 text-[13px]">
            {INCOMING_REQUESTS.map((req, idx) => (
              <li key={req.label} className="flex items-center justify-between gap-2">
                <span className="text-on-surface">
                  {req.label}{" "}
                  <span className="text-xs tabular-nums text-quaternary">{req.offset}</span>
                </span>
                <span
                  className={cn(
                    "text-xs font-medium",
                    phase === "cached" || (phase === "done" && strategy === "singleflight")
                      ? "text-success"
                      : phase === "done" && strategy === "naive"
                        ? "text-error"
                        : "text-quaternary"
                  )}
                >
                  {phase === "idle"
                    ? "Waiting"
                    : phase === "cached"
                      ? "FTS5 hit (<1ms)"
                      : strategy === "naive"
                        ? phase === "done"
                          ? "Blocked (429)"
                          : "Own upstream race"
                        : idx === 0
                          ? phase === "done"
                            ? "Resolved"
                            : "Leader"
                          : phase === "done"
                            ? "Shared result"
                            : "Joined leader"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[8px] border border-border-subtle bg-surface p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-quaternary">Upstream mirrors</span>
            <span className="text-xs tabular-nums text-quaternary">
              {phase === "idle" ? "0 requests" : `${upstreamHits} requests`}
            </span>
          </div>
          <ul className="mt-2.5 flex flex-col gap-2 text-[13px]">
            {mirrors.map((m) => (
              <li key={m.name} className="flex items-center justify-between gap-2">
                <span className="text-on-surface">{m.name}</span>
                <span
                  className={cn(
                    "text-xs font-medium tabular-nums",
                    m.state === "ok"
                      ? "text-success"
                      : m.state === "timeout"
                        ? "text-error"
                        : "text-quaternary"
                  )}
                >
                  {phase === "cached" ? "Skipped (cached)" : m.note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="text-[13px] tabular-nums leading-snug text-tertiary">
        {phase === "cached"
          ? "Repeat search answered straight from local SQLite FTS5 in under 1ms with zero upstream traffic."
          : phase === "done" && strategy === "naive"
            ? `Without coalescing, 3 chats fired 9 simultaneous mirror scrapes and tripped upstream 429 limits (${elapsedMs}ms).`
            : phase === "done"
              ? `Three identical searches collapsed into one upstream race (${elapsedMs}ms). Click again to see the warm FTS5 cache hit.`
              : "Compare uncoalesced mirror fan-out against SingleFlight coalescing and local FTS5 caching."}
      </p>
    </div>
  );
}
