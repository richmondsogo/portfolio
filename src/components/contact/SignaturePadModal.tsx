"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { buildInkSegments, clamp, easeInOut, type InkPoint } from "./SignatureCanvasCore";

export const PAD_W = 520;
export const PAD_H = 212;
const PAD_LINE_Y = 166;

export function renderStrokeNodes(source: InkPoint[][], limit = Infinity): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let remaining = limit;
  source.forEach((stroke, sIdx) => {
    if (remaining <= 0) return;
    const segs = buildInkSegments(stroke, remaining);
    segs.forEach((seg, segIdx) => {
      if (seg.dot) {
        nodes.push(
          <circle
            key={`${sIdx}-dot`}
            cx={seg.dot.x}
            cy={seg.dot.y}
            r={seg.w / 2}
            fill="currentColor"
            stroke="none"
          />
        );
      } else {
        nodes.push(<path key={`${sIdx}-${segIdx}`} d={seg.d} strokeWidth={seg.w} />);
      }
    });
    remaining -= stroke.length;
  });
  return nodes;
}

export function SignaturePadModal({
  initialStrokes,
  onCancel,
  onCommit,
}: {
  initialStrokes: InkPoint[][];
  onCancel: () => void;
  onCommit: (nextStrokes: InkPoint[][]) => void;
}) {
  const [draftStrokes, setDraftStrokes] = useState<InkPoint[][]>(() =>
    initialStrokes.map((s) => s.slice())
  );
  const [cut, setCut] = useState<number | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0, t: 0, w: 2.4 });
  const rafRef = useRef(0);

  const draftTotalPoints = draftStrokes.reduce((sum, s) => sum + s.length, 0);
  const draftInked = draftTotalPoints > 0;
  const rewinding = cut !== null;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusRaf = window.requestAnimationFrame(() => closeBtnRef.current?.focus());

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelAnimationFrame(rafRef.current);
        downRef.current = false;
        onCancel();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusRaf);
      cancelAnimationFrame(rafRef.current);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onCancel]);

  function toLocal(e: React.PointerEvent<HTMLDivElement>) {
    const rect = padRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * PAD_W) / rect.width,
      y: ((e.clientY - rect.top) * PAD_H) / rect.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (rewinding) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    downRef.current = true;
    const pt = toLocal(e);
    lastRef.current = { ...pt, t: e.timeStamp, w: 2.5 };
    setDraftStrokes((prev) => [...prev, [{ ...pt, w: 2.5 }]]);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!downRef.current) return;
    const raw = toLocal(e);
    const l = lastRef.current;
    const x = l.x + (raw.x - l.x) * 0.62;
    const y = l.y + (raw.y - l.y) * 0.62;
    const dist = Math.hypot(x - l.x, y - l.y);
    if (dist < 1.1) return;

    const velocity = dist / Math.max(1, e.timeStamp - l.t);
    const targetW = 3.6 - (3.6 - 1.3) * clamp(velocity / 1.8, 0, 1);
    const w = l.w + (targetW - l.w) * 0.35;
    lastRef.current = { x, y, t: e.timeStamp, w };

    setDraftStrokes((prev) => {
      if (prev.length === 0) return prev;
      const next = prev.slice();
      next[next.length - 1] = [...next[next.length - 1], { x, y, w }];
      return next;
    });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    downRef.current = false;
  }

  function handleClearDraftInk() {
    if (!draftInked || rewinding) return;
    const n = draftTotalPoints;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDraftStrokes([]);
      setCut(null);
      return;
    }
    const duration = clamp(n * 3.5, 220, 900);
    let t0: number | null = null;
    const step = (now: number) => {
      if (t0 === null) t0 = now;
      const k = Math.min(1, (now - t0) / duration);
      setCut(Math.round(n * (1 - easeInOut(k))));
      if (k < 1) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }
      setDraftStrokes([]);
      setCut(null);
    };
    rafRef.current = requestAnimationFrame(step);
  }

  const draftPaths = renderStrokeNodes(draftStrokes, cut ?? Infinity);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signature-modal-title"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[4px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        className="modal-panel-enter flex w-full max-w-[520px] flex-col gap-4 rounded-[18px] border border-border-subtle bg-surface p-6 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)]"
      >
        <div className="flex items-center justify-between">
          <h3
            id="signature-modal-title"
            className="text-[15px] font-medium tracking-[-0.01em] text-on-surface"
          >
            Your signature
          </h3>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close signature pad"
            onClick={onCancel}
            className="pressable -mr-1.5 inline-flex h-7 w-7 items-center justify-center rounded-[8px] text-tertiary transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <X weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          ref={padRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onContextMenu={(e) => e.preventDefault()}
          className="relative h-[212px] w-full cursor-crosshair touch-none select-none overflow-hidden rounded-[12px] bg-surface-dim/65 ring-1 ring-inset ring-on-surface/[0.06]"
        >
          <span
            aria-hidden="true"
            style={{ top: `${(PAD_LINE_Y / PAD_H) * 100}%` }}
            className="pointer-events-none absolute inset-x-6 h-px bg-on-surface/14"
          />

          <span
            aria-hidden="true"
            style={{ bottom: `${((PAD_H - PAD_LINE_Y + 12) / PAD_H) * 100}%` }}
            className={cn(
              "pointer-events-none absolute left-6 select-none text-[13.5px] text-quaternary/50 transition-opacity duration-150",
              draftInked ? "opacity-0" : "opacity-100"
            )}
          >
            Sign here
          </span>

          <svg
            viewBox={`0 0 ${PAD_W} ${PAD_H}`}
            preserveAspectRatio="none"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label="Signature canvas"
            className="pointer-events-none absolute inset-0 h-full w-full text-on-surface"
          >
            {draftPaths}
          </svg>
        </div>

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <button
            type="button"
            onClick={handleClearDraftInk}
            disabled={!draftInked || rewinding}
            className="pressable inline-flex h-8 items-center text-[13.5px] font-medium text-tertiary transition-colors hover:text-on-surface disabled:opacity-30"
          >
            Clear
          </button>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onCancel}
              className="pressable inline-flex h-8 items-center text-[13.5px] font-medium text-tertiary transition-colors hover:text-on-surface"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onCommit(draftStrokes)}
              disabled={rewinding}
              className="pressable inline-flex h-8 items-center rounded-[7px] bg-primary px-4 text-xs font-medium text-on-primary hover:bg-primary-hover disabled:opacity-35"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
