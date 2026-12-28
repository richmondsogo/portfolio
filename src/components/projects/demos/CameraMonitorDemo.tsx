"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

type ProbeStatus = "up" | "degraded" | "down";

interface ProbeSample {
  time: string;
  status: ProbeStatus;
  rttMs?: number;
  stdout: string;
  explanation: string;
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
        stdout: `Reply from ${gateway}: Destination host unreachable.`,
        explanation: "Windows ping returned exit code 0, but there is no TTL field, so the camera is marked down.",
      };
    }
    if (code === "s") {
      const rtt = 118 + ((idx * 17) % 45);
      return {
        time,
        status: "degraded",
        rttMs: rtt,
        stdout: `Reply from ${ip}: bytes=32 time=${rtt}ms TTL=64`,
        explanation: `Camera replied with a valid TTL, but latency spiked to ${rtt}ms.`,
      };
    }
    const rtt = 2 + ((idx * 3) % 6);
    return {
      time,
      status: "up",
      rttMs: rtt,
      stdout: `Reply from ${ip}: bytes=32 time=${rtt}ms TTL=64`,
      explanation: `Healthy local reply in ${rtt}ms.`,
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

const STATUS_META: Record<ProbeStatus, { label: string; className: string }> = {
  up: { label: "Online", className: "text-success" },
  degraded: { label: "Slow", className: "text-accent-warm" },
  down: { label: "Down", className: "text-error" },
};

export function CameraMonitorDemo() {
  const [cameraIdx, setCameraIdx] = useState(0);
  const [activeIdx, setActiveIdx] = useState(8); // Land directly on the Windows exit=0 trap
  const camera = CAMERAS[cameraIdx];
  const activeProbe = camera.probes[activeIdx] ?? camera.probes[0];
  const statusMeta = STATUS_META[activeProbe.status];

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

        <span className="text-xs tabular-nums text-tertiary">
          {camera.ip}, {uptimePct}% uptime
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
        aria-valuetext={`${activeProbe.time} ${statusMeta.label}`}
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
              aria-label={`Probe at ${probe.time}: ${STATUS_META[probe.status].label}`}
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

      {/* Clean status readout + raw reply quote */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[13px]">
          <span className="tabular-nums text-quaternary">{activeProbe.time} check</span>
          <span className={cn("font-medium", statusMeta.className)}>{statusMeta.label}</span>
        </div>
        <p className="rounded-[6px] border border-border-subtle bg-surface px-3 py-2 font-mono text-[12px] text-secondary overflow-x-auto whitespace-nowrap">
          {activeProbe.stdout}
        </p>
        <p className="text-[13px] leading-snug text-tertiary">{activeProbe.explanation}</p>
      </div>
    </div>
  );
}
