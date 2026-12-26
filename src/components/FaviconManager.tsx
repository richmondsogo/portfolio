"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type FaviconState =
  | "default"
  | "inactive"
  | "listening"
  | "not-found"
  | "spin-1"
  | "spin-2"
  | "spin-3";

// 8-spoke radial starburst (matches src/app/icon.svg and public/favicons/*.svg)
const SPOKES =
  '<line x1="32" y1="15.5" x2="32" y2="3"/><line x1="42.96" y1="21.04" x2="50.53" y2="13.47"/><line x1="48.5" y1="32" x2="61" y2="32"/><line x1="42.96" y1="42.96" x2="50.53" y2="50.53"/><line x1="32" y1="48.5" x2="32" y2="61"/><line x1="21.04" y1="42.96" x2="13.47" y2="50.53"/><line x1="15.5" y1="32" x2="3" y2="32"/><line x1="21.04" y1="21.04" x2="13.47" y2="13.47"/>';

const SPIN_SEQUENCE: FaviconState[] = ["spin-1", "spin-2", "spin-3"];

function buildFaviconDataUri(state: FaviconState, dark: boolean): string {
  const rotateDeg =
    state === "listening" || state === "not-found"
      ? 22.5
      : state === "spin-1"
        ? 15
        : state === "spin-2"
          ? 30
          : state === "spin-3"
            ? 45
            : 0;

  const color =
    state === "inactive"
      ? dark
        ? "#A4ABB8"
        : "#8C92A4"
      : state === "not-found"
        ? dark
          ? "#FB7185"
          : "#E11D48"
        : state === "listening" || state.startsWith("spin-")
          ? dark
            ? "#A78BFA"
            : "#8B5CF6"
          : dark
            ? "#8B5CF6"
            : "#7A3BF2";

  const transform = rotateDeg ? ` transform="rotate(${rotateDeg} 32 32)"` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><g${transform}><circle cx="32" cy="32" r="4.4" fill="${color}"/><g stroke="${color}" stroke-width="4.2" stroke-linecap="round">${SPOKES}</g></g></svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Updates every `<link rel="icon">` in `<head>` in place so Next.js's streamed
 * `/icon.svg` link can never sit below ours and override Chrome/Safari's tab icon.
 */
function applyFavicon(href: string) {
  const existing = document.querySelectorAll<HTMLLinkElement>(
    'link[rel="icon"], link[rel="shortcut icon"]'
  );

  if (existing.length === 0) {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.dataset.dynamicFavicon = "true";
    link.setAttribute("href", href);
    document.head.appendChild(link);
    return;
  }

  existing.forEach((el) => {
    if (el.getAttribute("href") !== href) {
      el.type = "image/svg+xml";
      el.setAttribute("href", href);
    }
  });
}

export function FaviconManager() {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const spinFrameRef = useRef<FaviconState | null>(null);
  const notFoundRef = useRef(false);
  const currentHrefRef = useRef<string>("");
  const spinTimersRef = useRef<number[]>([]);

  useEffect(() => {
    pathnameRef.current = pathname;
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    let state: FaviconState = "default";
    if (document.hidden) {
      state = "inactive";
    } else if (spinFrameRef.current) {
      state = spinFrameRef.current;
    } else if (notFoundRef.current) {
      state = "not-found";
    } else if (pathnameRef.current === "/listening") {
      state = "listening";
    }
    const href = buildFaviconDataUri(state, dark);
    currentHrefRef.current = href;
    applyFavicon(href);
  }, [pathname]);

  useEffect(() => {
    const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const resolveAndApply = () => {
      let state: FaviconState = "default";
      if (document.hidden) {
        state = "inactive";
      } else if (spinFrameRef.current) {
        state = spinFrameRef.current;
      } else if (notFoundRef.current) {
        state = "not-found";
      } else if (pathnameRef.current === "/listening") {
        state = "listening";
      }
      const href = buildFaviconDataUri(state, colorSchemeQuery.matches);
      currentHrefRef.current = href;
      applyFavicon(href);
    };

    const clearSpin = () => {
      spinTimersRef.current.forEach((id) => window.clearTimeout(id));
      spinTimersRef.current = [];
      spinFrameRef.current = null;
    };

    const onVisibility = () => resolveAndApply();
    const onSchemeChange = () => resolveAndApply();

    const onLike = () => {
      clearSpin();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        spinFrameRef.current = "listening";
        resolveAndApply();
        spinTimersRef.current.push(
          window.setTimeout(() => {
            spinFrameRef.current = null;
            resolveAndApply();
          }, 700)
        );
        return;
      }

      // Smooth 45-degree 8-fold symmetry shimmer across 3 frames
      SPIN_SEQUENCE.forEach((frame, idx) => {
        spinTimersRef.current.push(
          window.setTimeout(() => {
            spinFrameRef.current = frame;
            resolveAndApply();
          }, idx * 95)
        );
      });

      spinTimersRef.current.push(
        window.setTimeout(() => {
          spinFrameRef.current = null;
          resolveAndApply();
        }, SPIN_SEQUENCE.length * 95)
      );
    };

    const onNotFound = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      notFoundRef.current = Boolean(custom.detail);
      resolveAndApply();
    };

    // Guard against Next.js streaming or re-inserting `<link rel="icon">` after mount
    const headObserver = new MutationObserver(() => {
      if (!currentHrefRef.current) return;
      const icons = document.querySelectorAll<HTMLLinkElement>(
        'link[rel="icon"], link[rel="shortcut icon"]'
      );
      for (const el of icons) {
        if (el.getAttribute("href") !== currentHrefRef.current) {
          el.type = "image/svg+xml";
          el.setAttribute("href", currentHrefRef.current);
        }
      }
    });

    resolveAndApply();
    headObserver.observe(document.head, { childList: true });
    document.addEventListener("visibilitychange", onVisibility);
    colorSchemeQuery.addEventListener("change", onSchemeChange);
    window.addEventListener("portfolio:like", onLike);
    window.addEventListener("portfolio:not-found", onNotFound);

    return () => {
      clearSpin();
      headObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      colorSchemeQuery.removeEventListener("change", onSchemeChange);
      window.removeEventListener("portfolio:like", onLike);
      window.removeEventListener("portfolio:not-found", onNotFound);
    };
  }, []);

  return null;
}
