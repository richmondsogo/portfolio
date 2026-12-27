"use client";

import React, { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Copied code" : "Copy code"}
      className="pressable inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-xs font-medium text-secondary hover:bg-surface-container hover:text-on-surface"
    >
      {copied ? (
        <>
          <Check weight="bold" className="h-3.5 w-3.5 text-success" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
