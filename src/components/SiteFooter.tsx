"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { SignatureMark } from "./SignatureMark";

function formatLagosTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .toLowerCase();
}

/**
 * Quiet Home-only footer: animated handwritten signature on the left,
 * Lagos time stacked calmly above Contact on the right.
 */
export function SiteFooter() {
  const pathname = usePathname();
  const [lagosTime, setLagosTime] = useState<string>("");

  useEffect(() => {
    if (pathname !== "/") return;
    const update = () => setLagosTime(formatLagosTime(new Date()));
    const raf = window.requestAnimationFrame(update);
    const timer = window.setInterval(update, 30_000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(timer);
    };
  }, [pathname]);

  if (pathname !== "/") return null;

  return (
    <footer className="mx-auto w-full max-w-2xl px-6 pb-16 pt-6">
      <div className="flex items-end justify-between gap-6">
        <SignatureMark />

        <div className="flex flex-col items-end gap-1 pb-0.5 text-right">
          <span className="text-[13.5px] tabular-nums text-quaternary">
            {lagosTime ? `Lagos, ${lagosTime}` : "Lagos"}
          </span>
          <Link
            href="/contact"
            className="text-[14.5px] font-medium text-secondary underline-offset-3 transition-colors hover:text-on-surface hover:underline"
          >
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
