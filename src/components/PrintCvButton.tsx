"use client";

import React from "react";
import { Printer } from "@phosphor-icons/react";

export function PrintCvButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="pressable inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-surface-container px-3.5 text-sm font-medium text-on-surface ring-[0.5px] ring-black/8 transition-colors hover:bg-surface-dim print:hidden dark:ring-white/10"
    >
      <Printer weight="bold" className="h-4 w-4 text-secondary" aria-hidden="true" />
      <span>Print / Save PDF</span>
    </button>
  );
}
