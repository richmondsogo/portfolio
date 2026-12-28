"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

type CountryCode = "NG" | "UK" | "DE" | "US";
type Verdict = "open" | "blocked" | "check";

interface SampleRole {
  id: string;
  title: string;
  company: string;
  label: string;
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
    label: "Listed as Remote",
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
    label: "Listed as Global Remote",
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
    label: "Listed as Remote",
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
];

const VERDICT_META: Record<Verdict, { label: string; className: string }> = {
  open: { label: "Eligible", className: "text-success" },
  blocked: { label: "Blocked", className: "text-error" },
  check: { label: "Check timezone", className: "text-accent-warm" },
};

export function BottomPotEligibilityDemo() {
  const [country, setCountry] = useState<CountryCode>("NG");
  const [roleIdx, setRoleIdx] = useState(0);
  const role = SAMPLE_ROLES[roleIdx];
  const verdict = role.verdicts[country];

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[13.5px] font-medium text-on-surface">
          Country eligibility check
        </span>

        <div
          role="group"
          aria-label="Your country"
          className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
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

      {/* Role selector rows */}
      <ul className="divide-y divide-border-subtle rounded-[8px] border border-border-subtle bg-surface">
        {SAMPLE_ROLES.map((item, idx) => {
          const itemVerdict = item.verdicts[country];
          const meta = VERDICT_META[itemVerdict.status];
          const selected = idx === roleIdx;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setRoleIdx(idx)}
                aria-pressed={selected}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors",
                  selected ? "bg-surface-dim" : "hover:bg-surface-dim/60"
                )}
              >
                <div className="min-w-0">
                  <span className="block truncate text-[14px] font-medium text-on-surface">
                    {item.title}
                  </span>
                  <span className="text-xs text-quaternary">
                    {item.company}, {item.label}
                  </span>
                </div>
                <span className={cn("shrink-0 text-xs font-medium", meta.className)}>
                  {meta.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Verbatim quote inspector */}
      <div className="rounded-[8px] border border-border-subtle bg-surface px-3.5 py-3 text-[13.5px] leading-[1.62] text-tertiary">
        <span>{role.beforeQuote}</span>
        <mark className="rounded-[3px] bg-[var(--selection-bg)] px-1 text-[var(--selection-fg)]">
          {role.quote}
        </mark>
        <span>{role.afterQuote}</span>
      </div>

      <p className="text-[13px] leading-snug text-tertiary">{verdict.reason}</p>
    </div>
  );
}
