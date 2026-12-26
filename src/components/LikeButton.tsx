"use client";

import React, { useCallback, useSyncExternalStore } from "react";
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

export function LikeButton({
  storageKey,
  initialCount,
  maxClicks = 16,
  showHint = false,
}: {
  storageKey: string;
  initialCount: number;
  maxClicks?: number;
  showHint?: boolean;
}) {
  const fullKey = `likes:${storageKey}`;

  const subscribe = useCallback((cb: () => void) => subscribeKey(fullKey, cb), [fullKey]);
  const getSnapshot = useCallback(
    () => readStoredCount(fullKey, maxClicks),
    [fullKey, maxClicks]
  );

  const userClicks = useSyncExternalStore(subscribe, getSnapshot, () => 0);

  function handleClick() {
    if (userClicks >= maxClicks) return;
    const next = userClicks + 1;
    try {
      localStorage.setItem(fullKey, String(next));
    } catch {
      // Ignore storage errors
    }
    storeListeners.get(fullKey)?.forEach((fn) => fn());
  }

  const total = initialCount + userClicks;
  const active = userClicks > 0;
  const maxed = userClicks >= maxClicks;

  return (
    <div className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={maxed}
        aria-label={`Like (${total})`}
        className={cn(
          "pressable inline-flex h-7 items-center gap-1.5 rounded-full bg-surface pl-2 pr-2.5 text-xs font-medium tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-[0.5px] ring-black/10 transition-colors hover:bg-surface-dim dark:bg-surface-container dark:shadow-[inset_0_0.5px_0_rgba(255,255,255,0.06),0_1px_3px_rgba(0,0,0,0.4)] dark:ring-white/10",
          active ? "text-red-500 hover:text-red-600 dark:text-red-400" : "text-quaternary hover:text-secondary",
          maxed && "cursor-default"
        )}
      >
        <Heart
          weight="fill"
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        />
        <span>{total}</span>
      </button>
      {showHint && (
        <span className="text-xs text-secondary">
          {maxed ? `Max ${maxClicks} claps reached` : `Up to ${maxClicks} claps`}
        </span>
      )}
    </div>
  );
}
