"use client";

import React, { useMemo, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type CountryCode = "NG" | "UK" | "DE" | "US";
type Verdict = "open" | "blocked" | "check";

interface SampleRole {
  id: string;
  title: string;
  company: string;
  source: string;
  listedAs: string;
  beforeQuote: string;
  quote: string;
  afterQuote: string;
  verdicts: Record<CountryCode, { status: Verdict; reason: string }>;
}

const COUNTRIES: Array<{ code: CountryCode; label: string }> = [
  { code: "NG", label: "Nigeria" },
  { code: "UK", label: "UK" },
  { code: "DE", label: "Germany" },
  { code: "US", label: "US" },
];

const SAMPLE_ROLES: SampleRole[] = [
  {
    id: "us-hidden",
    title: "Backend Engineer, Payments",
    company: "LedgerStack",
    source: "Greenhouse",
    listedAs: "Remote",
    beforeQuote: "We are a distributed engineering team building real-time settlement APIs. ",
    quote: "Candidates must reside in and hold work authorization for the United States.",
    afterQuote: " Competitive equity and health coverage included.",
    verdicts: {
      NG: { status: "blocked", reason: "US residency clause in the listing blocks applicants in Nigeria." },
      UK: { status: "blocked", reason: "US residency clause in the listing blocks applicants in the UK." },
      DE: { status: "blocked", reason: "US residency clause in the listing blocks applicants in Germany." },
      US: { status: "open", reason: "US residency clause matches your selected country." },
    },
  },
  {
    id: "emea-africa",
    title: "Data Pipeline Engineer",
    company: "Northstar",
    source: "Ashby",
    listedAs: "Global Remote",
    beforeQuote: "Own Postgres ingestion workers and search ranking jobs. ",
    quote: "Hiring across Africa, Europe, and the UK within UTC-1 to UTC+3.",
    afterQuote: " Async-first team with two annual offsites.",
    verdicts: {
      NG: { status: "open", reason: "Nigeria falls inside the Africa allowlist and UTC+1 window." },
      UK: { status: "open", reason: "The UK matches the region allowlist and UTC+0 window." },
      DE: { status: "open", reason: "Germany matches the Europe allowlist and UTC+1 window." },
      US: { status: "check", reason: "Outside UTC-1 to UTC+3. Verify timezone overlap before applying." },
    },
  },
  {
    id: "eu-uk",
    title: "Platform Engineer",
    company: "Kestrel Cloud",
    source: "Lever",
    listedAs: "Remote",
    beforeQuote: "Maintain regional Kubernetes clusters and telemetry pipelines. ",
    quote: "Open to applicants based in the EU or United Kingdom only.",
    afterQuote: " No visa sponsorship available for this role.",
    verdicts: {
      NG: { status: "blocked", reason: "Listing restricts applicants to the EU and United Kingdom." },
      UK: { status: "open", reason: "United Kingdom is explicitly allowed by the listing." },
      DE: { status: "open", reason: "Germany is inside the EU allowlist." },
      US: { status: "blocked", reason: "Listing restricts applicants to the EU and United Kingdom." },
    },
  },
  {
    id: "lagos-hybrid",
    title: "Software Engineer, Core API",
    company: "Paystack",
    source: "Greenhouse",
    listedAs: "Lagos or Remote",
    beforeQuote: "Build reliable merchant settlement services across African payment rails. ",
    quote: "Open to engineers based in Nigeria, Ghana, Kenya, or South Africa.",
    afterQuote: " Flexible hybrid schedule in Lagos.",
    verdicts: {
      NG: { status: "open", reason: "Nigeria is explicitly listed as an eligible country." },
      UK: { status: "blocked", reason: "Role is limited to Nigeria, Ghana, Kenya, and South Africa." },
      DE: { status: "blocked", reason: "Role is limited to Nigeria, Ghana, Kenya, and South Africa." },
      US: { status: "blocked", reason: "Role is limited to Nigeria, Ghana, Kenya, and South Africa." },
    },
  },
];

const VERDICT_META: Record<Verdict, { label: string; dotClass: string; textClass: string }> = {
  open: { label: "Eligible", dotClass: "bg-emerald-500", textClass: "text-success" },
  blocked: { label: "Blocked", dotClass: "bg-red-500", textClass: "text-error" },
  check: { label: "Check timezone", dotClass: "bg-amber-500", textClass: "text-accent-warm" },
};

export function BottomPotEligibilityDemo() {
  const [country, setCountry] = useState<CountryCode>("NG");
  const [query, setQuery] = useState("");
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_ROLES[0].id);

  const visibleRoles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAMPLE_ROLES.filter((role) => {
      if (onlyEligible && role.verdicts[country].status !== "open") return false;
      if (!q) return true;
      return `${role.title} ${role.company} ${role.source} ${role.quote}`.toLowerCase().includes(q);
    });
  }, [country, query, onlyEligible]);

  const openCount = useMemo(
    () => SAMPLE_ROLES.filter((r) => r.verdicts[country].status === "open").length,
    [country]
  );

  const activeCountryLabel = COUNTRIES.find((c) => c.code === country)?.label ?? country;

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      {/* Mini Bottom Pot search bar + country selector */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-[8px] border border-border-subtle bg-surface px-3 py-1.5">
          <MagnifyingGlass className="h-3.5 w-3.5 shrink-0 text-quaternary" aria-hidden="true" />
          <label htmlFor="bottom-pot-demo-search" className="sr-only">
            Filter sample roles
          </label>
          <input
            id="bottom-pot-demo-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter roles, company, or ATS..."
            className="w-full border-0 bg-transparent text-[13.5px] text-on-surface placeholder:text-quaternary/70 focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Your country"
          className="inline-flex shrink-0 items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {COUNTRIES.map((c) => {
            const active = country === c.code;
            return (
              <button
                key={c.code}
                type="button"
                aria-pressed={active}
                onClick={() => setCountry(c.code)}
                className={cn(
                  "rounded-[4px] px-2 py-0.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                    : "text-quaternary hover:text-secondary"
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Eligible count + filter toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-tertiary">
        <span className="tabular-nums">
          {openCount} of {SAMPLE_ROLES.length} sample roles accept applicants in {activeCountryLabel}
        </span>
        <button
          type="button"
          aria-pressed={onlyEligible}
          onClick={() => setOnlyEligible((prev) => !prev)}
          className={cn(
            "text-xs font-medium transition-colors",
            onlyEligible ? "text-on-surface underline underline-offset-3" : "text-quaternary hover:text-secondary"
          )}
        >
          {onlyEligible ? "Showing eligible only" : "Hide blocked roles"}
        </button>
      </div>

      {/* Expandable Bottom Pot result rows */}
      <ul className="divide-y divide-border-subtle overflow-hidden rounded-[8px] border border-border-subtle bg-surface">
        {visibleRoles.length === 0 ? (
          <li className="px-3.5 py-5 text-center text-[13px] text-quaternary">
            No sample roles match that filter.
          </li>
        ) : (
          visibleRoles.map((item) => {
            const itemVerdict = item.verdicts[country];
            const meta = VERDICT_META[itemVerdict.status];
            const expanded = item.id === selectedId;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-expanded={expanded}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors",
                    expanded ? "bg-surface-dim/80" : "hover:bg-surface-dim/50"
                  )}
                >
                  <div className="min-w-0">
                    <span className="block truncate text-[14px] font-medium text-on-surface">
                      {item.title}
                    </span>
                    <span className="text-xs text-quaternary">
                      {item.company}, {item.listedAs} ({item.source})
                    </span>
                  </div>
                  <span className={cn("inline-flex shrink-0 items-center gap-1.5 text-xs font-medium", meta.textClass)}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} aria-hidden="true" />
                    {meta.label}
                  </span>
                </button>

                {expanded && (
                  <div className="border-t border-border-subtle bg-surface-dim/40 px-3.5 py-3">
                    <p className="text-[13.5px] leading-[1.6] text-tertiary">
                      <span>{item.beforeQuote}</span>
                      <mark className="rounded-[3px] bg-[var(--selection-bg)] px-1 text-[var(--selection-fg)]">
                        {item.quote}
                      </mark>
                      <span>{item.afterQuote}</span>
                    </p>
                    <p className="mt-2 text-xs text-secondary">{itemVerdict.reason}</p>
                  </div>
                )}
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
