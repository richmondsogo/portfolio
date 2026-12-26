"use client";

import React, { useState } from "react";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { LikeButton } from "@/components/LikeButton";
import type { AmaItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AmaSplitView({ items, email }: { items: AmaItem[]; email: string }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);
  const [questionDraft, setQuestionDraft] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const current = items[activeIdx] ?? items[0];

  if (!current) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-6 py-16">
        <h1 className="text-2xl font-semibold text-on-surface">AMA</h1>
        <p className="text-secondary">No questions published yet.</p>
      </main>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = questionDraft.trim();
    if (!cleaned) return;
    const mailto = `mailto:${email}?subject=${encodeURIComponent("AMA question")}&body=${encodeURIComponent(cleaned)}`;
    window.location.href = mailto;
    setStatusMessage("Opened your email client with the question prefilled.");
    setQuestionDraft("");
    setComposerOpen(false);
  }

  return (
    <main className="grid w-full flex-1 grid-cols-1 lg:grid-cols-12">
      {/* Left Sidebar: Ask button + Question List */}
      <aside className="flex flex-col border-b border-border bg-surface lg:col-span-4 lg:border-b-0 lg:border-r">
        <div className="border-b border-border-subtle p-4">
          <button
            type="button"
            onClick={() => {
              setComposerOpen((prev) => !prev);
              setStatusMessage(null);
            }}
            className="pressable w-full rounded-full border border-border bg-surface-container px-4 py-2 text-sm font-medium text-on-surface hover:bg-surface-dim"
          >
            {composerOpen ? "Close composer" : "Ask a question"}
          </button>
        </div>

        <div
          className="flex flex-col divide-y divide-border-subtle"
          role="listbox"
          aria-label="Questions"
        >
          {items.map((item, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setActiveIdx(idx);
                  setStatusMessage(null);
                }}
                className={cn(
                  "flex flex-col gap-1.5 p-4 text-left transition-colors hover:bg-surface-dim",
                  active && "bg-surface-dim"
                )}
              >
                <span className="text-sm font-medium leading-snug text-on-surface">
                  {item.question}
                </span>
                <span className="text-xs tabular-nums text-tertiary">{item.date}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right Detail Pane */}
      <section className="flex max-w-3xl flex-col gap-6 p-6 sm:p-8 lg:col-span-8 lg:p-12">
        <div className="flex flex-col gap-2.5">
          <time dateTime={current.isoDate} className="text-sm tabular-nums text-tertiary">
            {current.date}
          </time>
          <h1 className="text-2xl font-semibold leading-[1.3] tracking-[-0.02em] text-on-surface sm:text-[28px]">
            {current.question}
          </h1>
        </div>

        <p className="max-w-[62ch] text-[17px] leading-[1.65] text-secondary">
          <InlineMarkdown text={current.answer} />
        </p>

        <div className="pt-1">
          <LikeButton
            key={current.id}
            storageKey={`ama:${current.id}`}
            initialCount={current.initialLikes}
            maxClicks={16}
            showHint
          />
        </div>

        {statusMessage && (
          <p role="status" className="text-sm text-secondary">
            {statusMessage}
          </p>
        )}

        {composerOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-2 flex flex-col gap-3 rounded-lg border border-border bg-surface-dim p-5"
          >
            <label htmlFor="ama-question-input" className="text-sm font-medium text-on-surface">
              Send a question
            </label>
            <textarea
              id="ama-question-input"
              rows={3}
              required
              value={questionDraft}
              onChange={(e) => setQuestionDraft(e.target.value)}
              placeholder="Ask about systems, Bottom Pot, SIWES, ML, or fragrances..."
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-quaternary focus:border-primary focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-tertiary">Routes directly to {email}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="pressable rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-secondary hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pressable rounded-md bg-primary px-3.5 py-1.5 text-sm font-medium text-on-primary hover:bg-primary-hover"
                >
                  Send question
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
