"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Heart } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const storeListeners = new Map<string, Set<() => void>>();

function subscribeKey(key: string, cb: () => void) {
  let set = storeListeners.get(key);
  if (!set) {
    set = new Set();
    storeListeners.set(key, set);
  }
  set.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === key) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    set?.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function readStoredLikes(storageKey: string, maxClicks: number): number {
  return readStoredCount(`likes:${storageKey}`, maxClicks);
}

function readStoredCount(key: string, maxClicks: number): number {
  try {
    const raw = Number(localStorage.getItem(key) || "0");
    if (Number.isFinite(raw) && raw > 0) {
      return Math.min(maxClicks, raw);
    }
  } catch {
    // Ignore storage errors
  }
  return 0;
}

interface BurstParticle {
  id: number;
  dx: number;
  dy: number;
  size: number;
  duration: number;
  blur: number;
}

function createBurstParticles(intensity: number, seed: number): BurstParticle[] {
  const count = Math.floor(8 + intensity * 10);
  const baseSpread = 34 + intensity * 26;
  const baseSize = 5 + intensity * 5;
  const baseDuration = 460 + intensity * 240;

  return Array.from({ length: count }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.45;
    const distance = baseSpread * (0.68 + Math.random() * 0.62);
    return {
      id: seed * 100 + idx,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance,
      size: baseSize * (0.65 + Math.random() * 0.55),
      duration: Math.round(baseDuration * (0.85 + Math.random() * 0.3)),
      blur: Math.max(1, Math.round(distance / 14)),
    };
  });
}

function RollingDigit({ digit, direction }: { digit: string; direction: "up" | "down" }) {
  return (
    <span
      className="relative inline-flex h-[1.15em] w-[0.62em] items-center justify-center overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
      }}
    >
      <span
        key={digit}
        className={cn(
          "inline-block leading-none",
          direction === "up" ? "like-digit-up" : "like-digit-down"
        )}
      >
        {digit}
      </span>
    </span>
  );
}

function RollingNumber({ value, direction }: { value: number; direction: "up" | "down" }) {
  const digits = String(value).split("");
  return (
    <span aria-hidden="true" className="inline-flex items-center leading-none tabular-nums">
      {digits.map((digit, idx) => (
        <RollingDigit
          key={`${digits.length - 1 - idx}`}
          digit={digit}
          direction={direction}
        />
      ))}
    </span>
  );
}

export function LikeButton({
  storageKey,
  initialCount,
  maxClicks = 16,
}: {
  storageKey: string;
  initialCount: number;
  maxClicks?: number;
}) {
  const fullKey = `likes:${storageKey}`;

  const subscribe = useCallback((cb: () => void) => subscribeKey(fullKey, cb), [fullKey]);
  const getSnapshot = useCallback(
    () => readStoredCount(fullKey, maxClicks),
    [fullKey, maxClicks]
  );

  const userClicks = useSyncExternalStore(subscribe, getSnapshot, () => 0);

  const [direction, setDirection] = useState<"up" | "down">("up");
  const [popScale, setPopScale] = useState(1);
  const [pressed, setPressed] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const burstSeq = useRef(0);
  const resetTimer = useRef<number | null>(null);
  const shakeTimer = useRef<number | null>(null);
  const particleTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
      if (particleTimer.current) window.clearTimeout(particleTimer.current);
    };
  }, []);

  function writeClicks(next: number) {
    try {
      localStorage.setItem(fullKey, String(next));
    } catch {
      // Ignore storage errors
    }
    storeListeners.get(fullKey)?.forEach((fn) => fn());
  }

  function triggerHeartPop(targetScale: number) {
    setPopScale(targetScale);
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setPopScale(1), 160);
  }

  function handleClick() {
    if (userClicks >= maxClicks) {
      setShaking(false);
      window.requestAnimationFrame(() => setShaking(true));
      triggerHeartPop(1.2);
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
      shakeTimer.current = window.setTimeout(() => setShaking(false), 420);
      return;
    }

    const next = userClicks + 1;
    const intensity = next / maxClicks;

    setDirection("up");
    writeClicks(next);
    triggerHeartPop(1.22 + intensity * 0.16);
    window.dispatchEvent(new CustomEvent("portfolio:like"));

    burstSeq.current += 1;
    setParticles(createBurstParticles(intensity, burstSeq.current));
    if (particleTimer.current) window.clearTimeout(particleTimer.current);
    particleTimer.current = window.setTimeout(() => setParticles([]), 820);
  }

  function handleContextMenu(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    if (userClicks <= 0) return;
    setDirection("down");
    writeClicks(userClicks - 1);
    triggerHeartPop(0.88);
  }

  const total = initialCount + userClicks;
  const active = userClicks > 0;
  const fillProgress = userClicks / maxClicks;
  const heartColor = active
    ? `hsl(0, ${74 + fillProgress * 26}%, ${56 - fillProgress * 10}%)`
    : undefined;

  return (
    <button
      type="button"
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      aria-label={`Like (${total}${active ? `, you liked ${userClicks} times` : ""})`}
      style={active ? { color: heartColor } : undefined}
      className={cn(
        "relative inline-flex h-7 items-center gap-1.5 rounded-full bg-surface pl-2 pr-2.5 text-xs font-medium tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-[0.5px] ring-black/10 transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-dim dark:bg-surface-container dark:shadow-[inset_0_0.5px_0_rgba(255,255,255,0.06),0_1px_3px_rgba(0,0,0,0.4)] dark:ring-white/10",
        !active && "text-quaternary hover:text-secondary",
        pressed && "scale-[0.95]",
        shaking && "like-shake"
      )}
    >
      <span className="relative inline-flex items-center justify-center">
        <Heart
          weight="fill"
          style={{
            transform: `scale(${pressed ? 0.86 : popScale})`,
          }}
          className="h-3.5 w-3.5 shrink-0 transition-transform duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
          aria-hidden="true"
        />

        {particles.length > 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-visible motion-reduce:hidden"
          >
            {particles.map((p) => (
              <span
                key={p.id}
                style={
                  {
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    "--dx": `${p.dx.toFixed(1)}px`,
                    "--dy": `${p.dy.toFixed(1)}px`,
                    "--blur": `${p.blur}px`,
                    animationDuration: `${p.duration}ms`,
                  } as React.CSSProperties
                }
                className="like-particle absolute left-1/2 top-1/2 rounded-full bg-red-400"
              />
            ))}
          </span>
        )}
      </span>

      <RollingNumber value={total} direction={direction} />
    </button>
  );
}
