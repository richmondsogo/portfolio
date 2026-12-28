"use client";

import React from "react";
import { Check, DownloadSimple, PencilSimpleLine } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { InkPoint, PostcardPayload } from "./SignatureCanvasCore";
import { PAD_H, PAD_W, renderStrokeNodes } from "./SignaturePadModal";

export type SaveState = "idle" | "saving" | "saved";
export type SendState = "idle" | "sending" | "sent" | "error";

export function SentConfirmation({
  sentPayload,
  saveState,
  onSaveCopy,
  onWriteAnother,
}: {
  sentPayload: PostcardPayload | null;
  saveState: SaveState;
  onSaveCopy: (payload: PostcardPayload) => void;
  onWriteAnother: () => void;
}) {
  return (
    <div role="status" className="letter-sent-enter flex flex-col gap-6 py-4">
      <div className="flex items-center gap-2.5">
        <Check weight="bold" className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
        <p className="text-[17px] font-medium tracking-[-0.012em] text-on-surface">
          I have received your message.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {sentPayload ? (
          <button
            type="button"
            onClick={() => onSaveCopy(sentPayload)}
            disabled={saveState === "saving"}
            className={cn(
              "pressable inline-flex h-8 items-center gap-1.5 text-[13.5px] font-medium transition-colors disabled:opacity-35",
              saveState === "saved" ? "text-success" : "text-tertiary hover:text-on-surface"
            )}
          >
            {saveState === "saved" ? (
              <Check weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <DownloadSimple
                weight="bold"
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  saveState === "saving" && "translate-y-0.5"
                )}
                aria-hidden="true"
              />
            )}
            <span>
              {saveState === "saving"
                ? "Saving..."
                : saveState === "saved"
                  ? "Saved"
                  : "Keep a copy"}
            </span>
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={onWriteAnother}
          className="pressable inline-flex h-8 items-center text-[13.5px] font-medium text-tertiary transition-colors hover:text-on-surface"
        >
          Write another
        </button>
      </div>
    </div>
  );
}

export function LetterComposerForm({
  replyTo,
  subject,
  note,
  salutation,
  signerName,
  honeypot,
  strokes,
  saveState,
  sendState,
  hasContent,
  canSend,
  bodyRef,
  signTriggerRef,
  onReplyToChange,
  onSubjectChange,
  onNoteChange,
  onSalutationChange,
  onSignerNameChange,
  onHoneypotChange,
  onOpenSignaturePad,
  onClearSignature,
  onSaveCopy,
  onSubmit,
}: {
  replyTo: string;
  subject: string;
  note: string;
  salutation: string;
  signerName: string;
  honeypot: string;
  strokes: InkPoint[][];
  saveState: SaveState;
  sendState: SendState;
  hasContent: boolean;
  canSend: boolean;
  bodyRef: React.RefObject<HTMLTextAreaElement | null>;
  signTriggerRef: React.RefObject<HTMLButtonElement | null>;
  onReplyToChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onSalutationChange: (value: string) => void;
  onSignerNameChange: (value: string) => void;
  onHoneypotChange: (value: string) => void;
  onOpenSignaturePad: () => void;
  onClearSignature: () => void;
  onSaveCopy: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}) {
  const inked = strokes.some((s) => s.length > 0);
  const previewPaths = renderStrokeNodes(strokes);

  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        "flex flex-col transition-opacity duration-200",
        sendState === "sending" && "pointer-events-none opacity-65"
      )}
    >
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => onHoneypotChange(e.target.value)}
        className="sr-only"
        aria-hidden="true"
      />

      {/* Ruled From & Subject lines */}
      <div className="flex flex-col">
        <div className="group flex h-9 items-center gap-4 border-b border-border-subtle text-[14px]">
          <label
            htmlFor="letter-reply"
            className="w-16 shrink-0 text-quaternary transition-colors group-focus-within:text-secondary"
          >
            From
          </label>
          <input
            id="letter-reply"
            type="email"
            required
            value={replyTo}
            onChange={(e) => onReplyToChange(e.target.value)}
            placeholder="you@domain.com"
            className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] text-on-surface placeholder:text-quaternary/55 focus:outline-none"
          />
        </div>

        <div className="group flex h-9 items-center gap-4 border-b border-border-subtle text-[14px]">
          <label
            htmlFor="letter-subject"
            className="w-16 shrink-0 text-quaternary transition-colors group-focus-within:text-secondary"
          >
            Subject
          </label>
          <input
            id="letter-subject"
            type="text"
            value={subject}
            onChange={(e) => onSubjectChange(e.target.value)}
            placeholder="A question, opportunity, or just hello"
            className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] text-on-surface placeholder:text-quaternary/55 focus:outline-none"
          />
        </div>
      </div>

      {/* Ruled letter paper body */}
      <div className="pb-6">
        <label htmlFor="letter-body" className="sr-only">
          Your note
        </label>
        <textarea
          ref={bodyRef}
          id="letter-body"
          rows={5}
          required
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Write your note..."
          className="letter-ruled-paper block min-h-[180px] w-full resize-none border-0 bg-transparent text-[16.5px] text-on-surface placeholder:text-quaternary/50 focus:outline-none"
        />
      </div>

      {/* Closing: editable salutation -> borderless signature trigger -> printed name */}
      <div className="flex flex-col pb-7">
        <label htmlFor="letter-salutation" className="sr-only">
          Sign-off
        </label>
        <input
          id="letter-salutation"
          type="text"
          maxLength={40}
          value={salutation}
          onChange={(e) => onSalutationChange(e.target.value)}
          placeholder="Best,"
          className="w-full max-w-[260px] border-0 bg-transparent text-[16px] text-secondary placeholder:text-quaternary/55 focus:text-on-surface focus:outline-none"
        />

        <div id="signature-pad" className="relative mt-1.5">
          <button
            ref={signTriggerRef}
            type="button"
            onClick={onOpenSignaturePad}
            aria-label={inked ? "Edit handwritten signature" : "Open signature pad"}
            className={cn(
              "group relative flex w-full items-center text-left transition-colors focus-visible:outline-none",
              inked ? "h-[68px] py-1" : "h-9"
            )}
          >
            {inked ? (
              <svg
                viewBox={`0 0 ${PAD_W} ${PAD_H}`}
                preserveAspectRatio="xMinYMax meet"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label="Your handwritten signature"
                className="h-full w-full text-on-surface"
              >
                {previewPaths}
              </svg>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[14px] text-quaternary/60 transition-colors group-hover:text-secondary">
                <PencilSimpleLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign here (optional)</span>
              </span>
            )}
          </button>

          {inked && (
            <div className="absolute right-0 bottom-2 flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenSignaturePad}
                className="pressable text-xs text-tertiary transition-colors hover:text-on-surface"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={onClearSignature}
                className="pressable text-xs text-tertiary transition-colors hover:text-on-surface"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="mt-2.5">
          <label htmlFor="letter-signer" className="sr-only">
            Your name
          </label>
          <input
            id="letter-signer"
            type="text"
            value={signerName}
            onChange={(e) => onSignerNameChange(e.target.value)}
            placeholder="Your name"
            className="w-full max-w-[280px] border-0 bg-transparent text-[15.5px] text-on-surface placeholder:text-quaternary/55 focus:outline-none"
          />
        </div>
      </div>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onSaveCopy}
          disabled={!hasContent || saveState === "saving"}
          className={cn(
            "pressable inline-flex h-8 items-center gap-1.5 text-[13.5px] font-medium transition-colors disabled:opacity-35",
            saveState === "saved" ? "text-success" : "text-tertiary hover:text-on-surface"
          )}
        >
          {saveState === "saved" ? (
            <Check weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <DownloadSimple
              weight="bold"
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-150",
                saveState === "saving" && "translate-y-0.5"
              )}
              aria-hidden="true"
            />
          )}
          <span>
            {saveState === "saving"
              ? "Saving..."
              : saveState === "saved"
                ? "Saved"
                : "Keep a copy"}
          </span>
        </button>

        <button
          type="submit"
          disabled={!canSend || sendState === "sending"}
          className="pressable inline-flex h-8 items-center rounded-[7px] bg-primary px-4 text-xs font-medium text-on-primary hover:bg-primary-hover disabled:opacity-35"
        >
          {sendState === "sending" ? "Sending..." : "Send"}
        </button>
      </div>
    </form>
  );
}
