"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { SITE } from "@/config/site";
import { PROJECTS } from "@/data/projects";
import { cn } from "@/lib/utils";
import { MenuMorphIcon } from "./Icons";
import { SocialLinks } from "./SocialLinks";

const PRIMARY_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/activity", label: "Activity" },
  { href: "/writing", label: "Writing" },
] as const;

const SECTION_NAV = [
  { href: "/stack", label: "Stack" },
  { href: "/ama", label: "AMA" },
  { href: "/til", label: "TIL" },
  { href: "/reading", label: "Reading List" },
] as const;

const ROUTE_LABELS: Record<string, { label: string; href: string }> = {
  "/about": { label: "About", href: "/about" },
  "/activity": { label: "Activity", href: "/activity" },
  "/writing": { label: "Writing", href: "/writing" },
  "/stack": { label: "Stack", href: "/stack" },
  "/ama": { label: "AMA", href: "/ama" },
  "/til": { label: "TIL", href: "/til" },
  "/reading": { label: "Reading List", href: "/reading" },
  "/projects": { label: "Projects", href: "/about#projects" },
};

function resolveBreadcrumb(pathname: string): { label: string; href: string } | null {
  if (pathname === "/") return null;
  if (pathname.startsWith("/writing/")) return { label: "Writing", href: "/writing" };
  if (pathname.startsWith("/projects/")) {
    const slug = pathname.replace("/projects/", "").split("/")[0];
    const match = PROJECTS.find((p) => p.slug === slug);
    return match ? { label: match.name, href: pathname } : { label: "Projects", href: "/about" };
  }
  return ROUTE_LABELS[pathname] ?? null;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const breadcrumb = useMemo(() => resolveBreadcrumb(pathname), [pathname]);
  const isHome = pathname === "/";

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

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

  const showBorder = !isHome && !menuOpen;
  const showBreadcrumb = !isHome || menuOpen;

  return (
    <div className="min-h-dvh flex flex-col bg-surface text-on-surface">
      {/* Sticky Top Navigation Bar (pure minimal: = / x toggle + animated breadcrumb) */}
      <header
        onClick={handleHeaderClick}
        className={cn(
          "sticky top-0 z-30 flex h-14 w-full items-center gap-1 bg-surface px-3",
          showBorder && "border-b border-border-subtle"
        )}
      >
        <button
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
            className="breadcrumb-enter flex min-w-0 items-center gap-1"
          >
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="truncate rounded-md px-2 py-1 text-[15px] font-medium text-on-surface transition-colors hover:bg-surface-container"
            >
              {SITE.name}
            </Link>
            {breadcrumb && !menuOpen && (
              <span
                key={breadcrumb.label}
                className="breadcrumb-enter inline-flex min-w-0 items-center gap-1"
              >
                <span className="select-none text-[15px] text-secondary/50" aria-hidden="true">
                  /
                </span>
                <Link
                  href={breadcrumb.href}
                  aria-current="page"
                  className="truncate rounded-md px-2 py-1 text-[15px] font-medium text-on-surface transition-colors hover:bg-surface-container"
                >
                  {breadcrumb.label}
                </Link>
              </span>
            )}
          </nav>
        )}
      </header>

      {/* Full-Screen Navigation Menu Overlay (matches NavigationMenuExact.html) */}
      {menuOpen && (
        <div
          id="site-nav-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="nav-overlay-enter fixed inset-0 top-14 z-20 flex flex-col bg-surface"
        >
          <nav className="flex-1 overflow-y-auto px-6 py-5 sm:px-8">
            <div className="flex flex-col gap-0.5">
              {PRIMARY_NAV.map((item) => {
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "w-fit py-1.5 text-[20px] font-semibold tracking-[-0.02em] transition-colors",
                      active ? "text-on-surface" : "text-secondary hover:text-on-surface"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-7">
              <span className="text-[13px] font-medium text-secondary">Projects &amp; Pages</span>
              <div className="mt-2.5 flex flex-col gap-0.5">
                {SECTION_NAV.map((item) => {
                  const active = isNavActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "w-fit py-1 text-[18px] font-semibold tracking-[-0.015em] transition-colors",
                        active ? "text-on-surface" : "text-secondary hover:text-on-surface"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                {PROJECTS.map((project) => {
                  const href = `/projects/${project.slug}`;
                  const active = isNavActive(href);
                  return (
                    <Link
                      key={project.slug}
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "w-fit py-1 text-[18px] font-semibold tracking-[-0.015em] transition-colors",
                        active ? "text-on-surface" : "text-secondary hover:text-on-surface"
                      )}
                    >
                      {project.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            <SocialLinks
              size="lg"
              onNavigate={() => setMenuOpen(false)}
              className="mt-7 pb-8"
            />
          </nav>
        </div>
      )}

      {/* Main Route Surface */}
      <div className={cn("flex flex-1 flex-col", menuOpen && "invisible")} aria-hidden={menuOpen}>
        {children}
      </div>
    </div>
  );
}
