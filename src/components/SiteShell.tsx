"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import type { NavProject, SiteLinks } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CommandPalette, type PaletteEntry } from "./CommandPalette";
import { FaviconManager } from "./FaviconManager";
import { MenuMorphIcon } from "./Icons";
import { SocialLinks } from "./SocialLinks";

const PRIMARY_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/writing", label: "Writing" },
  { href: "/contact", label: "Contact" },
] as const;

const SECTION_NAV = [
  { href: "/changelog", label: "Changelog" },
  { href: "/listening", label: "Listening" },
  { href: "/stack", label: "Stack" },
  { href: "/reading", label: "Reading List" },
  { href: "/finds", label: "Finds" },
] as const;

const ROUTE_LABELS: Record<string, { label: string; href: string }> = {
  "/about": { label: "About", href: "/about" },
  "/projects": { label: "Projects", href: "/projects" },
  "/changelog": { label: "Changelog", href: "/changelog" },
  "/listening": { label: "Listening", href: "/listening" },
  "/contact": { label: "Contact", href: "/contact" },
  "/writing": { label: "Writing", href: "/writing" },
  "/stack": { label: "Stack", href: "/stack" },
  "/reading": { label: "Reading List", href: "/reading" },
  "/finds": { label: "Finds", href: "/finds" },
  "/cv": { label: "CV", href: "/cv" },
};

function resolveBreadcrumb(pathname: string): { label: string; href: string } | null {
  if (pathname === "/") return null;
  if (pathname.startsWith("/writing/")) return { label: "Writing", href: "/writing" };
  if (pathname.startsWith("/projects/")) return { label: "Projects", href: "/projects" };
  return ROUTE_LABELS[pathname] ?? null;
}

export function SiteShell({
  siteName,
  email,
  links,
  projects,
  paletteItems,
  children,
}: {
  siteName: string;
  email: string;
  links: SiteLinks;
  projects: NavProject[];
  paletteItems: PaletteEntry[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const navOverlayRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const breadcrumb = useMemo(() => resolveBreadcrumb(pathname), [pathname]);
  const isHome = pathname === "/";

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const firstLink = navOverlayRef.current?.querySelector<HTMLElement>("a, button");
    firstLink?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    window.requestAnimationFrame(() => prevFocusRef.current?.focus());
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenuOpen(false);
        setPaletteOpen((prev) => {
          if (!prev) {
            prevFocusRef.current = document.activeElement as HTMLElement | null;
            return true;
          }
          window.requestAnimationFrame(() => prevFocusRef.current?.focus());
          return false;
        });
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !menuOpen && !paletteOpen) {
        const el = document.activeElement as HTMLElement | null;
        const isTyping =
          el &&
          (el.tagName === "INPUT" ||
            el.tagName === "TEXTAREA" ||
            el.tagName === "SELECT" ||
            el.isContentEditable);
        if (!isTyping) {
          e.preventDefault();
          prevFocusRef.current = el;
          setPaletteOpen(true);
          return;
        }
      }
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, paletteOpen]);

  const handleHeaderClick = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a")) return;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const isNavActive = useCallback(
    (href: string) => {
      if (href === "/") return pathname === "/";
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname]
  );

  // Matches briOS GlobalTopBar: breadcrumb stays completely stable when opening/closing the menu
  const showBreadcrumb = !isHome;

  return (
    <div className="min-h-dvh flex flex-col bg-surface text-on-surface">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-1.5 focus:text-sm focus:font-medium focus:text-on-primary"
      >
        Skip to content
      </a>
      <FaviconManager />
      {/* Seamless Sticky Top Bar */}
      <header
        onClick={handleHeaderClick}
        className="sticky top-0 z-30 flex h-14 w-full items-center gap-1 bg-surface px-3 print:hidden"
      >
        <button
          ref={toggleButtonRef}
          type="button"
          id="menu-toggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="site-nav-overlay"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="pressable inline-flex h-10 w-10 flex-none items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
        >
          <MenuMorphIcon open={menuOpen} />
        </button>

        {showBreadcrumb && (
          <nav
            aria-label="Breadcrumb"
            className="group/breadcrumb breadcrumb-enter flex min-w-0 items-center gap-1"
          >
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="type-ui truncate p-2 font-medium text-on-surface transition-opacity hover:opacity-75"
            >
              {siteName}
            </Link>
            {breadcrumb && (
              <span
                key={breadcrumb.label}
                className="breadcrumb-enter inline-flex min-w-0 items-center gap-1"
              >
                <span
                  key={pathname}
                  className="breadcrumb-slash inline-block select-none font-medium text-quaternary opacity-55 transition-transform duration-200 ease-out group-hover/breadcrumb:rotate-[10deg] dark:opacity-75"
                  aria-hidden="true"
                >
                  /
                </span>
                <Link
                  href={breadcrumb.href}
                  aria-current="page"
                  onClick={() => setMenuOpen(false)}
                  className="type-ui truncate p-2 font-medium text-on-surface transition-opacity hover:opacity-75"
                >
                  {breadcrumb.label}
                </Link>
              </span>
            )}
          </nav>
        )}
      </header>

      {/* Full-Screen Navigation Menu Overlay (smooth interruptible fade + scale in & out like briOS) */}
      <div
        ref={navOverlayRef}
        id="site-nav-overlay"
        role="dialog"
        aria-modal={menuOpen || undefined}
        aria-hidden={!menuOpen}
        aria-label="Site navigation"
        inert={!menuOpen}
        className={cn(
          "fixed inset-0 top-14 z-20 flex origin-top flex-col bg-surface transition-[opacity,transform] motion-reduce:transition-opacity",
          menuOpen
            ? "pointer-events-auto scale-100 opacity-100 duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
            : "pointer-events-none scale-[0.985] opacity-0 duration-[135ms] ease-out"
        )}
      >
        <nav className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "w-fit py-2 text-xl font-semibold tracking-[-0.02em] transition-colors",
                    active ? "text-on-surface" : "text-tertiary hover:text-on-surface"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-8">
            <span className="text-sm font-medium text-quaternary">Explore</span>
            <div className="mt-3 flex flex-col gap-1">
              {SECTION_NAV.map((item) => {
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "w-fit py-1.5 text-xl font-semibold tracking-[-0.02em] transition-colors",
                      active ? "text-on-surface" : "text-tertiary hover:text-on-surface"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              {projects.map((project) => {
                if (project.liveUrl) {
                  return (
                    <a
                      key={project.slug}
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="group inline-flex w-fit items-center gap-1.5 py-1.5 text-xl font-semibold tracking-[-0.02em] text-tertiary transition-colors hover:text-on-surface"
                    >
                      <span>{project.name}</span>
                      <ArrowUpRight
                        weight="bold"
                        className="external-arrow h-4 w-4 text-quaternary group-hover:text-on-surface"
                        aria-hidden="true"
                      />
                    </a>
                  );
                }
                const href = `/projects/${project.slug}`;
                const active = isNavActive(href);
                return (
                  <Link
                    key={project.slug}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "w-fit py-1.5 text-xl font-semibold tracking-[-0.02em] transition-colors",
                      active ? "text-on-surface" : "text-tertiary hover:text-on-surface"
                    )}
                  >
                    {project.name}
                  </Link>
                );
              })}
            </div>
          </div>

          <SocialLinks
            links={links}
            email={email}
            size="md"
            onNavigate={() => setMenuOpen(false)}
            className="mt-8 pb-8"
          />
        </nav>
      </div>

      {/* Main Route Surface */}
      <div
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 flex-col outline-none"
        aria-hidden={menuOpen || paletteOpen || undefined}
        inert={menuOpen || paletteOpen}
      >
        {children}
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={closePalette}
        items={paletteItems}
        email={email}
        links={links}
      />
    </div>
  );
}
