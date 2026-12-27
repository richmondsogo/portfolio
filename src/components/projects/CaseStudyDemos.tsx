"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Bottom Pot: Verbatim-Quote Country Eligibility Verifier                    */
/* -------------------------------------------------------------------------- */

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
  verdicts: Record<CountryCode, { status: Verdict; rule: string }>;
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
    label: "Listed as: Remote",
    beforeQuote: "We are a distributed engineering team building real-time settlement APIs. ",
    quote: "Candidates must reside in and hold work authorization for the United States.",
    afterQuote: " Competitive equity and health coverage included.",
    verdicts: {
      NG: { status: "blocked", rule: "us_only_clause -> blocked for NG" },
      UK: { status: "blocked", rule: "us_only_clause -> blocked for UK" },
      DE: { status: "blocked", rule: "us_only_clause -> blocked for DE" },
      US: { status: "open", rule: "us_only_clause -> matches US" },
    },
  },
  {
    id: "emea-africa",
    title: "Data Pipeline Engineer",
    company: "Northstar",
    label: "Listed as: Global Remote",
    beforeQuote: "Own Postgres ingestion workers and search ranking jobs. ",
    quote: "Hiring across Africa, Europe, and the UK within UTC-1 to UTC+3.",
    afterQuote: " Async-first team with two annual offsites.",
    verdicts: {
      NG: { status: "open", rule: "region_allowlist(Africa, UTC+1) -> open" },
      UK: { status: "open", rule: "region_allowlist(UK, UTC+0) -> open" },
      DE: { status: "open", rule: "region_allowlist(Europe, UTC+1) -> open" },
      US: { status: "check", rule: "timezone_window(UTC-1..+3) -> check overlap" },
    },
  },
  {
    id: "eu-uk",
    title: "Platform Engineer",
    company: "Kestrel Cloud",
    label: "Listed as: Remote",
    beforeQuote: "Maintain regional Kubernetes clusters and telemetry pipelines. ",
    quote: "Open to applicants based in the EU or United Kingdom only.",
    afterQuote: " No visa sponsorship available for this role.",
    verdicts: {
      NG: { status: "blocked", rule: "region_allowlist(EU/UK) -> blocked for NG" },
      UK: { status: "open", rule: "region_allowlist(EU/UK) -> matches UK" },
      DE: { status: "open", rule: "region_allowlist(EU/UK) -> matches DE" },
      US: { status: "blocked", rule: "region_allowlist(EU/UK) -> blocked for US" },
    },
  },
];

const VERDICT_META: Record<Verdict, { label: string; className: string }> = {
  open: {
    label: "Eligible",
    className: "text-success",
  },
  blocked: {
    label: "Blocked",
    className: "text-error",
  },
  check: {
    label: "Check timezone",
    className: "text-accent-warm",
  },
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
                    {item.company} · {item.label}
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
      <div className="rounded-[8px] border border-border-subtle bg-surface px-3.5 py-3 text-[13.5px] leading-[1.6] text-tertiary">
        <span>{role.beforeQuote}</span>
        <mark className="rounded-[3px] bg-[var(--selection-bg)] px-1 text-[var(--selection-fg)]">
          {role.quote}
        </mark>
        <span>{role.afterQuote}</span>
      </div>

      <p className="font-mono text-[11.5px] text-quaternary">
        rule: {verdict.rule}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Daybreak: Raw Gmail Digest -> Clean Offline Markdown Toggle                */
/* -------------------------------------------------------------------------- */

export function DaybreakReaderDemo() {
  const [mode, setMode] = useState<"clean" | "raw">("clean");

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[13.5px] font-medium text-on-surface">
          Single-pass DOM strip
        </span>

        <div
          role="group"
          aria-label="Preview mode"
          className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {(
            [
              { id: "raw", label: "Raw digest" },
              { id: "clean", label: "Daybreak" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={mode === opt.id}
              onClick={() => setMode(opt.id)}
              className={cn(
                "rounded-[4px] px-2.5 py-0.5 text-xs font-medium transition-colors",
                mode === opt.id
                  ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[8px] border border-border-subtle bg-surface p-4 transition-all duration-200">
        {mode === "raw" ? (
          <div className="flex flex-col gap-2.5 text-xs text-tertiary">
            <div className="flex items-center justify-between rounded-[4px] bg-surface-container px-2.5 py-1.5 font-mono text-[11px] text-quaternary">
              <span>SIGN IN TO CONTINUE READING · MEMBER-ONLY</span>
              <span>GET APP</span>
            </div>
            <p className="text-[14px] font-semibold text-on-surface">
              Why SQLite WAL Mode Still Surprises Web Engineers
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] text-quaternary">
              <span>👏 1.4K claps</span>
              <span>·</span>
              <span>Follow publication</span>
              <span>·</span>
              <span>Listen (members)</span>
              <span>·</span>
              <span>Share</span>
            </div>
            <p className="leading-[1.55] text-secondary">
              Write-ahead logging lets readers continue while a single writer appends frames,
              avoiding full-file locks during concurrent page reads...
            </p>
            <div className="border-t border-border-subtle pt-2 font-mono text-[10.5px] text-quaternary">
              &lt;img src=&quot;https://medium.com/_/stat?event=email.open&amp;id=9f3a...&quot; width=&quot;1&quot; /&gt;
            </div>
          </div>
        ) : (
          <article className="flex flex-col gap-2">
            <p className="text-[12px] text-quaternary">Engineering · 4 min read</p>
            <p className="text-[16px] font-semibold tracking-[-0.015em] text-on-surface">
              Why SQLite WAL Mode Still Surprises Web Engineers
            </p>
            <p className="text-[14.5px] leading-[1.68] text-secondary">
              Write-ahead logging lets readers continue while a single writer appends frames,
              avoiding full-file locks during concurrent page reads.
            </p>
          </article>
        )}
      </div>

      <p className="font-mono text-[11.5px] tabular-nums text-quaternary">
        {mode === "raw"
          ? "184 KB raw HTML · 14 tracking links · requires live sign-in"
          : "4.1 KB plain Markdown · 0 scripts · cached offline in Service Worker"}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Nabu: Singleflight Concurrent Mirror Coalescer                             */
/* -------------------------------------------------------------------------- */

type RunPhase = "idle" | "running" | "done";

export function NabuSingleflightDemo() {
  const [phase, setPhase] = useState<RunPhase>("idle");
  const [mirrorA, setMirrorA] = useState<"idle" | "probing" | "timeout">("idle");
  const [mirrorB, setMirrorB] = useState<"idle" | "probing" | "ok">("idle");
  const [mirrorC, setMirrorC] = useState<"idle" | "probing" | "cancelled">("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }

  useEffect(() => clearTimers, []);

  function runSimulation() {
    clearTimers();
    setPhase("running");
    setMirrorA("probing");
    setMirrorB("probing");
    setMirrorC("probing");
    setElapsedMs(0);

    timersRef.current.push(
      window.setTimeout(() => {
        setMirrorB("ok");
        setMirrorC("cancelled");
        setElapsedMs(184);
      }, 420),
      window.setTimeout(() => {
        setMirrorA("timeout");
        setPhase("done");
      }, 760)
    );
  }

  const mirrors = [
    { name: "mirror-a.lib", state: mirrorA, note: mirrorA === "timeout" ? "aborted (slow)" : mirrorA === "probing" ? "probing..." : "standby" },
    { name: "mirror-b.lib", state: mirrorB, note: mirrorB === "ok" ? "200 OK · 184ms (winner)" : mirrorB === "probing" ? "probing..." : "standby" },
    { name: "mirror-c.lib", state: mirrorC, note: mirrorC === "cancelled" ? "cancelled on first win" : mirrorC === "probing" ? "probing..." : "standby" },
  ];

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[13.5px] font-medium text-on-surface">
          Singleflight mirror race
        </span>
        <button
          type="button"
          onClick={runSimulation}
          disabled={phase === "running"}
          className="pressable rounded-[6px] bg-primary px-2.5 py-1 text-xs font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50"
        >
          {phase === "running"
            ? "Coalescing..."
            : phase === "done"
              ? "Run 3x search again"
              : "Fire 3 concurrent searches"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {/* Incoming Telegram requests */}
        <div className="rounded-[8px] border border-border-subtle bg-surface p-3">
          <span className="text-[11.5px] font-medium text-quaternary">
            Incoming queries (&quot;DDIA&quot;)
          </span>
          <ul className="mt-2 flex flex-col gap-1.5 font-mono text-[12px]">
            {["chat_104 (+0ms)", "chat_289 (+9ms)", "chat_412 (+16ms)"].map((req, idx) => (
              <li key={req} className="flex items-center justify-between gap-2 text-secondary">
                <span>{req}</span>
                <span className={cn("text-[11px]", phase === "done" ? "text-success" : "text-quaternary")}>
                  {phase === "idle"
                    ? "waiting"
                    : idx === 0
                      ? phase === "done"
                        ? "resolved"
                        : "leader"
                      : phase === "done"
                        ? "shared result"
                        : "joined"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Upstream mirrors */}
        <div className="rounded-[8px] border border-border-subtle bg-surface p-3">
          <span className="text-[11.5px] font-medium text-quaternary">
            Singleflight upstream (1 group)
          </span>
          <ul className="mt-2 flex flex-col gap-1.5 font-mono text-[12px]">
            {mirrors.map((m) => (
              <li key={m.name} className="flex items-center justify-between gap-2 text-secondary">
                <span>{m.name}</span>
                <span
                  className={cn(
                    "text-[11px]",
                    m.state === "ok"
                      ? "text-success"
                      : m.state === "timeout"
                        ? "text-error"
                        : "text-quaternary"
                  )}
                >
                  {m.note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="font-mono text-[11.5px] tabular-nums text-quaternary">
        {phase === "done"
          ? `3 user queries -> 1 upstream race · resolved in ${elapsedMs}ms · 0 files proxied`
          : "Click to coalesce 3 identical Telegram requests into a single mirror probe"}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Pseudo-Scribe: Syllabus -> Locked-Notation LaTeX Preview                   */
/* -------------------------------------------------------------------------- */

const SYMBOLS = [
  { id: "phi", token: "Φ(D_i)", meaning: "Potential energy stored in data structure after step i" },
  { id: "ci", token: "c_i", meaning: "Actual work performed by the i-th operation" },
  { id: "chat", token: "ĉ_i", meaning: "Amortized cost: c_i + Φ(D_i) - Φ(D_{i-1})" },
] as const;

export function PseudoScribeCompileDemo() {
  const [view, setView] = useState<"compiled" | "outline">("compiled");
  const [activeSym, setActiveSym] = useState<string | null>(null);

  const highlight = (id: string) =>
    cn(
      "rounded-[3px] px-1 font-mono text-[13px] transition-colors",
      activeSym === id
        ? "bg-[var(--selection-bg)] text-[var(--selection-fg)]"
        : "bg-surface-container text-on-surface"
    );

  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] border border-border-subtle bg-surface-dim p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[13.5px] font-medium text-on-surface">
          Locked-notation compilation
        </span>

        <div
          role="group"
          aria-label="Document stage"
          className="inline-flex items-center rounded-[8px] bg-surface-container p-1 ring-[0.5px] ring-black/6 dark:ring-white/8"
        >
          {(
            [
              { id: "outline", label: "Raw outline" },
              { id: "compiled", label: "Compiled sheet" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={view === opt.id}
              onClick={() => setView(opt.id)}
              className={cn(
                "rounded-[4px] px-2.5 py-0.5 text-xs font-medium transition-colors",
                view === opt.id
                  ? "bg-surface text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-dim"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[8px] border border-border-subtle bg-surface p-4">
        {view === "outline" ? (
          <pre className="overflow-x-auto font-mono text-[12.5px] leading-[1.6] text-secondary">
{`CSC 301 · Week 4
- Amortized analysis (potential method)
- Dynamic array doubling cost
- Keep notation consistent across examples`}
          </pre>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-quaternary">Locked symbols:</span>
              {SYMBOLS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onPointerEnter={() => setActiveSym(s.id)}
                  onPointerLeave={() => setActiveSym(null)}
                  onFocus={() => setActiveSym(s.id)}
                  onBlur={() => setActiveSym(null)}
                  onClick={() => setActiveSym((prev) => (prev === s.id ? null : s.id))}
                  className={cn(
                    "rounded-[4px] px-1.5 py-0.5 font-mono text-xs transition-colors",
                    activeSym === s.id
                      ? "bg-[var(--selection-bg)] text-[var(--selection-fg)]"
                      : "bg-surface-container text-secondary hover:text-on-surface"
                  )}
                >
                  {s.token}
                </button>
              ))}
            </div>

            <p className="text-[14.5px] leading-[1.68] text-secondary">
              Define the amortized cost{" "}
              <span className={highlight("chat")}>ĉ_i</span> as actual work{" "}
              <span className={highlight("ci")}>c_i</span> plus the change in stored potential{" "}
              <span className={highlight("phi")}>Φ(D_i)</span> minus{" "}
              <span className={highlight("phi")}>Φ(D_i-1)</span>. On a doubling resize of size{" "}
              <code className="font-mono text-[13px]">m</code>,{" "}
              <span className={highlight("ci")}>c_i = m + 1</span> while{" "}
              <span className={highlight("phi")}>Φ(D_i)</span> drops by{" "}
              <code className="font-mono text-[13px]">m - 2</code>, keeping{" "}
              <span className={highlight("chat")}>ĉ_i = 3</span>.
            </p>

            <p className="text-xs text-quaternary">
              {activeSym
                ? SYMBOLS.find((s) => s.id === activeSym)?.meaning
                : "Hover or tap a locked symbol to verify consistent usage across the derivation."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
