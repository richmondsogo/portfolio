"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { PageTitle } from "@/components/ListComponents";

const TAUNTS = [
  "Nothing here. You typed that yourself.",
  "Nice try.",
  "Still not a real page.",
  "You're really committed to this.",
  "There is literally nothing back there.",
  "Okay fine. You win. Click it.",
] as const;

export function NotFoundInteractive() {
  const router = useRouter();
  const [dodges, setDodges] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [caught, setCaught] = useState(false);
  const lastMoveRef = useRef(0);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("portfolio:not-found", { detail: true }));
    return () => {
      window.dispatchEvent(new CustomEvent("portfolio:not-found", { detail: false }));
    };
  }, []);

  const surrendered = dodges >= TAUNTS.length - 1;
  const subtitle = caught
    ? "It was just the homepage the whole time."
    : TAUNTS[Math.min(dodges, TAUNTS.length - 1)];

  function dodge() {
    if (surrendered || caught) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDodges((d) => d + 1);
      return;
    }

    const now = Date.now();
    if (now - lastMoveRef.current < 90) return;
    lastMoveRef.current = now;

    const nextCount = dodges + 1;
    setDodges(nextCount);

    if (nextCount >= TAUNTS.length - 1) {
      setOffset({ x: 0, y: 0 });
      return;
    }

    const angle = Math.random() * Math.PI * 2;
    const radiusX = 72 + Math.random() * 68;
    const radiusY = 38 + Math.random() * 44;
    setOffset({
      x: Math.round(Math.cos(angle) * radiusX),
      y: Math.round(Math.sin(angle) * radiusY),
    });
  }

  function handleSecretClick() {
    if (!surrendered) {
      dodge();
      return;
    }
    setCaught(true);
    window.setTimeout(() => {
      router.push("/");
    }, 850);
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-24 text-center">
      <div className="flex max-w-md flex-col items-center gap-4">
        <PageTitle className="tabular-nums">404</PageTitle>

        <p
          key={subtitle}
          className="min-h-[1.6em] text-[18.5px] leading-[1.6] text-secondary text-pretty"
        >
          {subtitle}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="pressable inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover"
          >
            Go home
          </Link>

          <button
            type="button"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") dodge();
            }}
            onClick={handleSecretClick}
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
            }}
            className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-secondary transition-[transform,color,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-container hover:text-on-surface"
          >
            {caught ? "Redirecting..." : surrendered ? "Open secret page" : "Fix this page"}
          </button>
        </div>

        <div className="pt-4 text-sm text-quaternary">
          <Link href="/projects" className="link-body text-tertiary">
            Projects
          </Link>
          <span className="mx-2.5" aria-hidden="true">
            ·
          </span>
          <Link href="/writing" className="link-body text-tertiary">
            Writing
          </Link>
        </div>
      </div>
    </main>
  );
}
