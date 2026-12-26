"use client";

import { usePathname } from "next/navigation";
import React, { useEffect, useState, useSyncExternalStore } from "react";
import {
  List,
  ListItem,
  ListItemLabel,
  ListItemSubLabel,
  PageTitle,
  Section,
  SectionHeading,
} from "@/components/ListComponents";

const emptySubscribe = () => () => {};

const RECOVERY_ROUTES = [
  { href: "/", label: "Home", description: "Start from the top" },
  { href: "/projects", label: "Projects", description: "Things I've built" },
  { href: "/writing", label: "Writing", description: "Notes and essays" },
  { href: "/listening", label: "Listening", description: "What's been on repeat" },
] as const;

export function NotFoundInteractive({ emailHref }: { emailHref: string }) {
  const pathname = usePathname();
  const [fixedIcon, setFixedIcon] = useState(false);

  // Avoid hydration mismatch on statically prerendered /_not-found
  const clientPath = useSyncExternalStore(
    emptySubscribe,
    () => (pathname && pathname !== "/_not-found" ? pathname : null),
    () => null
  );

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("portfolio:not-found", { detail: !fixedIcon }));
    return () => {
      window.dispatchEvent(new CustomEvent("portfolio:not-found", { detail: false }));
    };
  }, [fixedIcon]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-14 px-6 py-16 leading-[1.6] sm:py-24">
      <Section className="gap-0">
        <button
          type="button"
          onClick={() => setFixedIcon((prev) => !prev)}
          aria-pressed={fixedIcon}
          aria-label={fixedIcon ? "Break the icon again" : "Straighten the crooked icon"}
          title={fixedIcon ? "Icon aligned" : "One spoke is loose"}
          className="pressable -ml-2 mb-6 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#E11D48] transition-colors duration-200 hover:bg-surface-container dark:text-[#FB7185] data-[fixed=true]:text-[#7A3BF2] dark:data-[fixed=true]:text-[#8B5CF6]"
          data-fixed={fixedIcon}
        >
          <svg
            viewBox="0 0 64 64"
            fill="none"
            overflow="visible"
            className="h-7 w-7 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
            style={{ transform: fixedIcon ? "rotate(45deg)" : "rotate(0deg)" }}
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="4.4" fill="currentColor" />
            <g stroke="currentColor" strokeWidth="4.2" strokeLinecap="round">
              <line x1="32" y1="15.5" x2="32" y2="3" />
              <line x1="42.96" y1="21.04" x2="50.53" y2="13.47" />
              <line x1="48.5" y1="32" x2="61" y2="32" />
              <line
                x1="42.96"
                y1="42.96"
                x2="50.53"
                y2="50.53"
                className="transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                style={{
                  transformOrigin: "43px 43px",
                  transform: fixedIcon
                    ? "translate(0px, 0px) rotate(0deg)"
                    : "translate(3px, 5px) rotate(24deg)",
                }}
              />
              <line x1="32" y1="48.5" x2="32" y2="61" />
              <line x1="21.04" y1="42.96" x2="13.47" y2="50.53" />
              <line x1="15.5" y1="32" x2="3" y2="32" />
              <line x1="21.04" y1="21.04" x2="13.47" y2="13.47" />
            </g>
          </svg>
        </button>

        <PageTitle className="tabular-nums">404</PageTitle>

        <p className="mt-4 text-[18.5px] leading-[1.6] text-secondary text-pretty">
          {clientPath ? (
            <code className="rounded bg-surface-container px-1.5 py-0.5 font-mono text-[0.86em] text-on-surface [overflow-wrap:anywhere]">
              {clientPath}
            </code>
          ) : (
            "This address"
          )}{" "}
          isn&apos;t a real page. If you followed a link here, that&apos;s on me; if you typed it
          yourself, bold guess.
        </p>

        <p
          aria-live="polite"
          className="mt-3 min-h-[1.5em] text-[15px] text-tertiary transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none data-[visible=false]:pointer-events-none data-[visible=false]:translate-y-1 data-[visible=false]:opacity-0"
          data-visible={fixedIcon}
        >
          {fixedIcon ? "You fixed the icon. The page is still gone." : ""}
        </p>
      </Section>

      <Section aria-labelledby="not-found-routes">
        <SectionHeading id="not-found-routes">Somewhere real</SectionHeading>

        <List>
          {RECOVERY_ROUTES.map((route) => (
            <ListItem
              key={route.href}
              href={route.href}
              className="flex-col items-start gap-0 sm:flex-row sm:items-baseline sm:gap-2.5"
            >
              <ListItemLabel className="shrink-0">{route.label}</ListItemLabel>
              <ListItemSubLabel className="flex-1 text-[16.5px] sm:truncate">
                {route.description}
              </ListItemSubLabel>
            </ListItem>
          ))}
        </List>
      </Section>

      <p className="pt-2 text-[15px] text-tertiary">
        Think a link is actually broken?{" "}
        <a href={emailHref} className="link-body text-secondary">
          Send me an email
        </a>
        .
      </p>
    </main>
  );
}
