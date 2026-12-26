"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type FaviconState = "default" | "outline" | "purple" | "not-found";

const FAVICON_HREFS: Record<FaviconState, string> = {
  default: "/favicons/default.svg",
  outline: "/favicons/outline.svg",
  purple: "/favicons/purple.svg",
  "not-found": "/favicons/not-found.svg",
};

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
  const likeFlashRef = useRef(false);
  const notFoundRef = useRef(false);
  const likeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    pathnameRef.current = pathname;
    const sync = () => {
      let state: FaviconState = "default";
      if (document.hidden) {
        state = "outline";
      } else if (likeFlashRef.current) {
        state = "purple";
      } else if (notFoundRef.current) {
        state = "not-found";
      } else if (pathnameRef.current === "/listening") {
        state = "purple";
      }
      applyFavicon(FAVICON_HREFS[state]);
    };

    sync();
  }, [pathname]);

  useEffect(() => {
    const sync = () => {
      let state: FaviconState = "default";
      if (document.hidden) {
        state = "outline";
      } else if (likeFlashRef.current) {
        state = "purple";
      } else if (notFoundRef.current) {
        state = "not-found";
      } else if (pathnameRef.current === "/listening") {
        state = "purple";
      }
      applyFavicon(FAVICON_HREFS[state]);
    };

    const onVisibility = () => sync();
    const onLike = () => {
      likeFlashRef.current = true;
      sync();
      if (likeTimerRef.current) window.clearTimeout(likeTimerRef.current);
      likeTimerRef.current = window.setTimeout(() => {
        likeFlashRef.current = false;
        sync();
      }, 1400);
    };
    const onNotFound = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      notFoundRef.current = Boolean(custom.detail);
      sync();
    };

    sync();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("portfolio:like", onLike);
    window.addEventListener("portfolio:not-found", onNotFound);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("portfolio:like", onLike);
      window.removeEventListener("portfolio:not-found", onNotFound);
      if (likeTimerRef.current) window.clearTimeout(likeTimerRef.current);
    };
  }, []);

  return null;
}
