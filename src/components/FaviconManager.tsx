"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type FaviconState =
  | "default"
  | "outline"
  | "purple"
  | "not-found"
  | "spin-90"
  | "spin-180"
  | "spin-270";

const FAVICON_HREFS: Record<FaviconState, string> = {
  default: "/favicons/default.svg",
  outline: "/favicons/outline.svg",
  purple: "/favicons/purple.svg",
  "not-found": "/favicons/not-found.svg",
  "spin-90": "/favicons/spin-90.svg",
  "spin-180": "/favicons/spin-180.svg",
  "spin-270": "/favicons/spin-270.svg",
};

const SPIN_SEQUENCE: FaviconState[] = ["spin-90", "spin-180", "spin-270"];

function applyFavicon(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[data-dynamic-favicon="true"]');
  if (!link) {
    const existing = document.querySelectorAll<HTMLLinkElement>(
      'link[rel="icon"], link[rel="shortcut icon"]'
    );
    existing.forEach((el, idx) => {
      if (idx === 0) {
        link = el;
        link.dataset.dynamicFavicon = "true";
      } else {
        el.remove();
      }
    });
  }

  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.dataset.dynamicFavicon = "true";
    document.head.appendChild(link);
  }

  if (link.getAttribute("href") !== href) {
    link.type = "image/svg+xml";
    link.setAttribute("href", href);
  }
}

export function FaviconManager() {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const spinFrameRef = useRef<FaviconState | null>(null);
  const notFoundRef = useRef(false);
  const spinTimersRef = useRef<number[]>([]);

  useEffect(() => {
    pathnameRef.current = pathname;
    const resolveAndApply = () => {
      let state: FaviconState = "default";
      if (document.hidden) {
        state = "outline";
      } else if (spinFrameRef.current) {
        state = spinFrameRef.current;
      } else if (notFoundRef.current) {
        state = "not-found";
      } else if (pathnameRef.current === "/listening") {
        state = "purple";
      }
      applyFavicon(FAVICON_HREFS[state]);
    };

    resolveAndApply();
  }, [pathname]);

  useEffect(() => {
    const resolveAndApply = () => {
      let state: FaviconState = "default";
      if (document.hidden) {
        state = "outline";
      } else if (spinFrameRef.current) {
        state = spinFrameRef.current;
      } else if (notFoundRef.current) {
        state = "not-found";
      } else if (pathnameRef.current === "/listening") {
        state = "purple";
      }
      applyFavicon(FAVICON_HREFS[state]);
    };

    const clearSpin = () => {
      spinTimersRef.current.forEach((id) => window.clearTimeout(id));
      spinTimersRef.current = [];
      spinFrameRef.current = null;
    };

    const onVisibility = () => resolveAndApply();

    const onLike = () => {
      clearSpin();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        spinFrameRef.current = "purple";
        resolveAndApply();
        spinTimersRef.current.push(
          window.setTimeout(() => {
            spinFrameRef.current = null;
            resolveAndApply();
          }, 800)
        );
        return;
      }

      // One crisp 360-degree kinetic spin across the dot-matrix frames
      SPIN_SEQUENCE.forEach((frame, idx) => {
        spinTimersRef.current.push(
          window.setTimeout(() => {
            spinFrameRef.current = frame;
            resolveAndApply();
          }, idx * 115)
        );
      });

      spinTimersRef.current.push(
        window.setTimeout(() => {
          spinFrameRef.current = null;
          resolveAndApply();
        }, SPIN_SEQUENCE.length * 115)
      );
    };

    const onNotFound = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      notFoundRef.current = Boolean(custom.detail);
      resolveAndApply();
    };

    resolveAndApply();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("portfolio:like", onLike);
    window.addEventListener("portfolio:not-found", onNotFound);

    return () => {
      clearSpin();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("portfolio:like", onLike);
      window.removeEventListener("portfolio:not-found", onNotFound);
    };
  }, []);

  return null;
}
