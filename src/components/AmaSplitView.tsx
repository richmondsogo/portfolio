"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { LikeButton } from "@/components/LikeButton";
import type { AmaItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AmaSplitView({ items }: { items: AmaItem[]; email?: string }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [questionDraft, setQuestionDraft] = useState("");
  const [detailsDraft, setDetailsDraft] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const current = items[activeIdx] ?? items[0];

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (items.length === 0) return;

      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        setActiveIdx((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [items.length]);

  if (!current) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-6 py-16">
        <h1 className="text-2xl font-semibold text-on-surface">AMA</h1>
        <p className="text-secondary">No questions yet.</p>
      </main>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = questionDraft.trim();
    if (!cleaned || submitting) return;

    setSubmitting(true);
    setStatusMessage(null);
    setIsError(false);

    try {
      const res = await fetch("/api/ama", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: cleaned,
          details: detailsDraft.trim(),
          website: honeypot,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setIsError(true);
        setStatusMessage(data.error || "Could not send right now. Please try again.");
        return;
      }

      setStatusMessage("I have received your question.");
      setQuestionDraft("");
      setDetailsDraft("");
      setComposerOpen(false);
    } catch {
      setIsError(true);
      setStatusMessage("Network error while sending. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex w-full flex-1 flex-col md:h-[calc(100dvh-3.5rem)] md:flex-row md:overflow-hidden">
      {/* Left Rail: Ask button + smooth inline form + Question list */}
      <aside
        aria-label="Questions list"
        className={cn(
          "flex w-full shrink-0 flex-col bg-surface md:w-[340px] md:border-r md:border-border-subtle md:overflow-y-auto lg:w-[380px]",
          mobileShowDetail && "hidden md:flex"
        )}
      >
        <div className="p-3 pb-2">
          <button
            type="button"
            onClick={() => {
              setComposerOpen((prev) => !prev);
              setStatusMessage(null);
            }}
            aria-expanded={composerOpen}
            aria-controls="ama-composer"
            className="pressable w-full rounded-lg bg-surface-container px-3.5 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-surface-dim ring-[0.5px] ring-black/8 dark:ring-white/10"
          >
            {composerOpen ? "Close" : "Ask a question"}
          </button>

          {/* Smooth collapsible Ask form right inside the left rail (matches briOS) */}
          <div
            id="ama-composer"
            aria-hidden={!composerOpen}
            inert={!composerOpen}
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
              composerOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            )}
          >
            <div className="overflow-hidden">
              <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 pt-3">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="sr-only"
                  aria-hidden="true"
                />
                <label htmlFor="ama-question" className="sr-only">
                  Your question
                </label>
                <input
                  id="ama-question"
                  name="question"
                  type="text"
                  required
                  value={questionDraft}
                  onChange={(e) => setQuestionDraft(e.target.value)}
                  placeholder="Ask me anything..."
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-quaternary focus:border-primary focus:outline-none"
                />
                <label htmlFor="ama-details" className="sr-only">
                  Context (optional)
                </label>
                <textarea
                  id="ama-details"
                  name="details"
                  rows={2}
                  value={detailsDraft}
                  onChange={(e) => setDetailsDraft(e.target.value)}
                  placeholder="Context (optional)..."
                  className="w-full resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-quaternary focus:border-primary focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!questionDraft.trim() || submitting}
                    className="pressable rounded-[6px] bg-primary px-3.5 py-1.5 text-sm font-medium text-on-primary hover:bg-primary-hover disabled:opacity-40"
                  >
                    {submitting ? "Sending..." : "Ask"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {statusMessage && (
            <p
              role={isError ? "alert" : "status"}
              className={cn("px-1 pt-2 text-xs", isError ? "text-error" : "text-tertiary")}
            >
              {statusMessage}
            </p>
          )}
        </div>

        <ul className="flex flex-1 flex-col gap-0.5 px-3 pb-6 pt-1" aria-label="Questions">
          {items.map((item, idx) => {
            const active = idx === activeIdx;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => {
                    setActiveIdx(idx);
                    setMobileShowDetail(true);
                    setStatusMessage(null);
                  }}
                  className={cn(
                    "flex w-full flex-col gap-1 border-b border-border-subtle px-3.5 py-3 text-left transition-colors md:rounded-lg md:border-b-0",
                    active
                      ? "bg-surface-container text-on-surface"
                      : "hover:bg-surface-dim"
                  )}
                >
                  <span className="line-clamp-3 text-[15px] font-medium leading-snug text-on-surface">
                    {item.question}
                  </span>
                  <span className="text-sm tabular-nums text-quaternary">{item.date}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Right Reading Pane */}
      <section
        aria-label="Selected answer"
        className={cn(
          "flex-1 overflow-y-auto",
          !mobileShowDetail && "hidden md:block"
        )}
      >
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-8 md:px-12 md:py-16">
          <button
            type="button"
            onClick={() => setMobileShowDetail(false)}
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-tertiary transition-colors hover:text-on-surface md:hidden"
          >
            <ArrowLeft weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All questions</span>
          </button>

          <header className="flex flex-col gap-5">
            <time dateTime={current.isoDate} className="text-base tabular-nums text-tertiary">
              Asked {current.date}
            </time>
            <h1 className="text-[26px] font-semibold leading-[1.2] tracking-[-0.024em] text-on-surface sm:text-[32px]">
              {current.question}
            </h1>
            <div className="w-fit pt-1">
              <LikeButton
                key={current.id}
                storageKey={`ama:${current.id}`}
                initialCount={current.initialLikes}
                maxClicks={16}
              />
            </div>
          </header>

          <hr className="border-border-subtle" />

          <p className="text-[17.5px] leading-[1.68] text-secondary">
            <InlineMarkdown text={current.answer} />
          </p>
        </div>
      </section>
    </main>
  );
}
