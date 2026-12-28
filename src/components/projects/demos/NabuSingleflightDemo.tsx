"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type RunPhase = "idle" | "running" | "done";

const INCOMING_REQUESTS = [
  { label: "Request 1", offset: "0ms" },
  { label: "Request 2", offset: "+9ms" },
  { label: "Request 3", offset: "+16ms" },
] as const;

export function NabuSingleflightDemo() {
  const [phase, setPhase] = useState<RunPhase>("idle");
  const [mirrorA, setMirrorA] = useState<"idle" | "probing" | "timeout">("idle");
  const [mirrorB, setMirrorB] = useState<"idle" | "probing" | "ok">("idle");
  const [mirrorC, setMirrorC] = useState<"idle" | "probing" | "cancelled">("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }

  useEffect(() => clearTimers, []);

  function runSimulation() {
    clearTimers();
    setPhase("running");
    setMirrorA("probing");
    setMirrorB("probing");
    setMirrorC("probing");
    setElapsedMs(0);

    timersRef.current.push(
      window.setTimeout(() => {
        setMirrorB("ok");
        setMirrorC("cancelled");
        setElapsedMs(184);
      }, 420),
      window.setTimeout(() => {
        setMirrorA("timeout");
        setPhase("done");
      }, 760)
    );
  }

  const mirrors = [
    {
      name: "Mirror A",
      state: mirrorA,
      note: mirrorA === "timeout" ? "Slow, dropped" : mirrorA === "probing" ? "Checking..." : "Standby",
    },
    {
      name: "Mirror B",
      state: mirrorB,
      note: mirrorB === "ok" ? "First back (184ms)" : mirrorB === "probing" ? "Checking..." : "Standby",
    },
    {
      name: "Mirror C",
      state: mirrorC,
      note: mirrorC === "cancelled" ? "Cancelled" : mirrorC === "probing" ? "Checking..." : "Standby",
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[13.5px] font-medium text-on-surface">
          Singleflight mirror race
        </span>
        <button
          type="button"
          onClick={runSimulation}
          disabled={phase === "running"}
          className="pressable rounded-[6px] bg-primary px-2.5 py-1 text-xs font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50"
        >
          {phase === "running"
            ? "Coalescing..."
            : phase === "done"
              ? "Run 3 searches again"
              : "Fire 3 concurrent searches"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {/* Incoming Telegram requests */}
        <div className="rounded-[8px] border border-border-subtle bg-surface p-3.5">
          <span className="text-xs font-medium text-quaternary">
            Incoming queries for &quot;DDIA&quot;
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
                    phase === "done" ? "text-success" : "text-quaternary"
                  )}
                >
                  {phase === "idle"
                    ? "Waiting"
                    : idx === 0
                      ? phase === "done"
                        ? "Resolved"
                        : "Leader"
                      : phase === "done"
                        ? "Shared result"
                        : "Joined"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Upstream mirrors */}
        <div className="rounded-[8px] border border-border-subtle bg-surface p-3.5">
          <span className="text-xs font-medium text-quaternary">
            Shared upstream lookup
          </span>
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
                  {m.note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="text-[13px] tabular-nums leading-snug text-tertiary">
        {phase === "done"
          ? `Three simultaneous searches collapsed into one mirror race (${elapsedMs}ms), with zero files proxied through the bot.`
          : "Trigger three identical Telegram searches at once to see how they share one upstream race."}
      </p>
    </div>
  );
}
