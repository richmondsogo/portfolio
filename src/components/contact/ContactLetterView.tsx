"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, DownloadSimple, PencilSimpleLine, X } from "@phosphor-icons/react";
import { PageTitle, Section } from "@/components/ListComponents";
import { cn } from "@/lib/utils";
import {
  buildInkSegments,
  buildPostcardFilename,
  clamp,
  downloadPostcardPng,
  easeInOut,
  renderPostcardPngBase64,
  renderSignatureStripBase64,
  type InkPoint,
  type PostcardPayload,
} from "./SignatureCanvasCore";

const PAD_W = 520;
const PAD_H = 212;
const PAD_LINE_Y = 166;

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const TLD_RE = /\.[a-zA-Z]{2,}$/;

function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim().toLowerCase();
  if (!EMAIL_RE.test(trimmed)) return false;
  const domain = trimmed.split("@")[1] ?? "";
  return TLD_RE.test(domain) && domain !== "domain.com";
}

function formatCardDate(now: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);
}

/**
 * Minimal Contact page with a single collapsible "Leave a note" ruled letter composer
 * and a pop-out Signature Pad dialog.
 */
export function ContactLetterView({ email }: { email: string }) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [replyTo, setReplyTo] = useState("");
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const [salutation, setSalutation] = useState("Best,");
  const [signerName, setSignerName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [strokes, setStrokes] = useState<InkPoint[][]>([]);
  const [padOpen, setPadOpen] = useState(false);
  const [draftStrokes, setDraftStrokes] = useState<InkPoint[][]>([]);
  const [cut, setCut] = useState<number | null>(null);

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sentPayload, setSentPayload] = useState<PostcardPayload | null>(null);

  const padRef = useRef<HTMLDivElement>(null);
  const signTriggerRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const downRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0, t: 0, w: 2.4 });
  const rafRef = useRef(0);
  const copyTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!padOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        cancelAnimationFrame(rafRef.current);
        downRef.current = false;
        setCut(null);
        setPadOpen(false);
        signTriggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [padOpen]);

  const inked = strokes.some((s) => s.length > 0);
  const draftTotalPoints = draftStrokes.reduce((sum, s) => sum + s.length, 0);
  const draftInked = draftTotalPoints > 0;
  const rewinding = cut !== null;
  const hasContent = Boolean(note.trim() || subject.trim() || inked);
  const emailValid = isValidEmail(replyTo);
  const canSend = Boolean(note.trim() && emailValid);

  function buildPayload(): PostcardPayload {
    const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    return {
      toEmail: email,
      subject,
      note,
      salutation,
      signerName,
      dateLabel: formatCardDate(new Date()),
      strokes,
      dark: isDark,
    };
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  function openSignaturePad() {
    cancelAnimationFrame(rafRef.current);
    downRef.current = false;
    setCut(null);
    setDraftStrokes(strokes.map((s) => s.slice()));
    setPadOpen(true);
  }

  function closeSignaturePad(commit: boolean) {
    cancelAnimationFrame(rafRef.current);
    downRef.current = false;
    setCut(null);
    if (commit) {
      setStrokes(draftStrokes);
      setSendState("idle");
      setErrorMessage(null);
    }
    setPadOpen(false);
    window.requestAnimationFrame(() => signTriggerRef.current?.focus());
  }

  function toLocal(e: React.PointerEvent<HTMLDivElement>) {
    const rect = padRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * PAD_W) / rect.width,
      y: ((e.clientY - rect.top) * PAD_H) / rect.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (rewinding) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    downRef.current = true;
    const pt = toLocal(e);
    lastRef.current = { ...pt, t: e.timeStamp, w: 2.5 };
    setDraftStrokes((prev) => [...prev, [{ ...pt, w: 2.5 }]]);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!downRef.current) return;
    const raw = toLocal(e);
    const l = lastRef.current;
    const x = l.x + (raw.x - l.x) * 0.62;
    const y = l.y + (raw.y - l.y) * 0.62;
    const dist = Math.hypot(x - l.x, y - l.y);
    if (dist < 1.1) return;

    const velocity = dist / Math.max(1, e.timeStamp - l.t);
    const targetW = 3.6 - (3.6 - 1.3) * clamp(velocity / 1.8, 0, 1);
    const w = l.w + (targetW - l.w) * 0.35;
    lastRef.current = { x, y, t: e.timeStamp, w };

    setDraftStrokes((prev) => {
      if (prev.length === 0) return prev;
      const next = prev.slice();
      next[next.length - 1] = [...next[next.length - 1], { x, y, w }];
      return next;
    });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    downRef.current = false;
  }

  function handleClearDraftInk() {
    if (!draftInked || rewinding) return;
    const n = draftTotalPoints;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDraftStrokes([]);
      setCut(null);
      return;
    }
    const duration = clamp(n * 3.5, 220, 900);
    let t0: number | null = null;
    const step = (now: number) => {
      if (t0 === null) t0 = now;
      const k = Math.min(1, (now - t0) / duration);
      setCut(Math.round(n * (1 - easeInOut(k))));
      if (k < 1) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }
      setDraftStrokes([]);
      setCut(null);
    };
    rafRef.current = requestAnimationFrame(step);
  }

  function handleSaveImage(overridePayload?: PostcardPayload) {
    const payload = overridePayload ?? buildPayload();
    if (!overridePayload && (!hasContent || saveState === "saving")) return;
    if (saveState === "saving") return;
    setSaveState("saving");

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);

    saveTimerRef.current = window.setTimeout(() => {
      downloadPostcardPng(payload);
      setSaveState("saved");
      saveTimerRef.current = window.setTimeout(() => {
        setSaveState("idle");
      }, 2200);
    }, 180);
  }

  function handleWriteAnother() {
    setSendState("idle");
    setErrorMessage(null);
    setSentPayload(null);
    setSaveState("idle");
    if (bodyRef.current) bodyRef.current.style.height = "auto";
  }

  function handleToggleComposer() {
    setSendState("idle");
    setErrorMessage(null);
    setComposerOpen((prev) => !prev);
  }

  function handleNoteChange(value: string) {
    setNote(value);
    setSendState("idle");
    setErrorMessage(null);
    const el = bodyRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 360)}px`;
    }
  }

  async function handleSend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!note.trim() || sendState === "sending") return;
    if (!isValidEmail(replyTo)) {
      setSendState("error");
      setErrorMessage("Enter a valid email address so I can reply to you.");
      return;
    }

    setSendState("sending");
    setErrorMessage(null);

    const payload = buildPayload();
    const filename = buildPostcardFilename(subject, signerName);
    const signaturePngBase64 = inked ? renderSignatureStripBase64(strokes) : null;
    const postcardPngBase64 = renderPostcardPngBase64(payload);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          note,
          salutation,
          signerName,
          replyTo,
          website: honeypot,
          filename,
          signaturePngBase64,
          postcardPngBase64,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setSendState("error");
        setErrorMessage(data.error || "Could not send right now. Try emailing directly above.");
        return;
      }

      setSentPayload(payload);
      setSendState("sent");
      setSubject("");
      setNote("");
      setSalutation("Best,");
      setSignerName("");
      setReplyTo("");
      setStrokes([]);
    } catch {
      setSendState("error");
      setErrorMessage("Network error while sending. Try emailing directly above.");
    }
  }

  function renderStrokeNodes(source: InkPoint[][], limit = Infinity): React.ReactNode[] {
    const nodes: React.ReactNode[] = [];
    let remaining = limit;
    source.forEach((stroke, sIdx) => {
      if (remaining <= 0) return;
      const segs = buildInkSegments(stroke, remaining);
      segs.forEach((seg, segIdx) => {
        if (seg.dot) {
          nodes.push(
            <circle
              key={`${sIdx}-dot`}
              cx={seg.dot.x}
              cy={seg.dot.y}
              r={seg.w / 2}
              fill="currentColor"
              stroke="none"
            />
          );
        } else {
          nodes.push(<path key={`${sIdx}-${segIdx}`} d={seg.d} strokeWidth={seg.w} />);
        }
      });
      remaining -= stroke.length;
    });
    return nodes;
  }

  const previewPaths = renderStrokeNodes(strokes);
  const draftPaths = renderStrokeNodes(draftStrokes, cut ?? Infinity);

  const sentConfirmation = (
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
            onClick={() => handleSaveImage(sentPayload)}
            disabled={saveState === "saving"}
            className={cn(
              "pressable inline-flex h-8 items-center gap-1.5 text-[13.5px] font-medium transition-colors disabled:opacity-35",
              saveState === "saved"
                ? "text-success"
                : "text-tertiary hover:text-on-surface"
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
          onClick={handleWriteAnother}
          className="pressable inline-flex h-8 items-center text-[13.5px] font-medium text-tertiary transition-colors hover:text-on-surface"
        >
          Write another
        </button>
      </div>
    </div>
  );

  const actionBar = (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
      <button
        type="button"
        onClick={() => handleSaveImage()}
        disabled={!hasContent || saveState === "saving"}
        className={cn(
          "pressable inline-flex h-8 items-center gap-1.5 text-[13.5px] font-medium transition-colors disabled:opacity-35",
          saveState === "saved"
            ? "text-success"
            : "text-tertiary hover:text-on-surface"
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
  );

  const letterForm = (
    <form
      onSubmit={handleSend}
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
        onChange={(e) => setHoneypot(e.target.value)}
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
            onChange={(e) => {
              setReplyTo(e.target.value);
              setSendState("idle");
              setErrorMessage(null);
            }}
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
            onChange={(e) => {
              setSubject(e.target.value);
              setSendState("idle");
              setErrorMessage(null);
            }}
            placeholder="A question, opportunity, or just hello"
            className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] text-on-surface placeholder:text-quaternary/55 focus:outline-none"
          />
        </div>
      </div>

      {/* Ruled letter paper body (exact 36px lines continuing seamlessly from From/Subject) */}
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
          onChange={(e) => handleNoteChange(e.target.value)}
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
          onChange={(e) => {
            setSalutation(e.target.value);
            setSendState("idle");
          }}
          placeholder="Best,"
          className="w-full max-w-[260px] border-0 bg-transparent text-[16px] text-secondary placeholder:text-quaternary/55 focus:text-on-surface focus:outline-none"
        />

        <div id="signature-pad" className="relative mt-1.5">
          <button
            ref={signTriggerRef}
            type="button"
            onClick={openSignaturePad}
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
                onClick={openSignaturePad}
                className="pressable text-xs text-tertiary transition-colors hover:text-on-surface"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setStrokes([])}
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
            onChange={(e) => {
              setSignerName(e.target.value);
              setSendState("idle");
            }}
            placeholder="Your name"
            className="w-full max-w-[280px] border-0 bg-transparent text-[15.5px] text-on-surface placeholder:text-quaternary/55 focus:outline-none"
          />
        </div>
      </div>

      {actionBar}
    </form>
  );

  return (
    <>
      {/* Minimal Contact header + single collapsible "Leave a note" toggle */}
      <Section aria-label="Contact" className="gap-3">
        <PageTitle>Contact</PageTitle>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <a
            href={`mailto:${email}`}
            className="text-[17px] font-medium tracking-[-0.01em] text-on-surface underline decoration-quaternary/45 decoration-[1.5px] underline-offset-4 transition-colors hover:decoration-on-surface"
          >
            {email}
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={copied ? "Email copied" : `Copy ${email}`}
            className={cn(
              "pressable inline-flex h-7 items-center gap-1 px-1 text-[13px] font-medium transition-colors",
              copied
                ? "text-success"
                : "text-tertiary hover:text-on-surface"
            )}
          >
            {copied ? (
              <Check weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        {/* Single quiet toggle matching /ama */}
        <div className="pt-4">
          <button
            type="button"
            aria-expanded={composerOpen}
            aria-controls="contact-note-composer"
            onClick={handleToggleComposer}
            className="pressable inline-flex h-9 items-center rounded-[8px] bg-surface-container px-4 text-[14px] font-medium text-on-surface ring-[0.5px] ring-black/8 transition-colors hover:bg-surface-dim dark:ring-white/10"
          >
            {composerOpen ? "Close" : "Leave a note"}
          </button>
        </div>

        {/* Smooth collapsible ruled letter composer */}
        <div
          id="contact-note-composer"
          aria-hidden={!composerOpen}
          inert={!composerOpen}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
            composerOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          )}
        >
          <div className="overflow-hidden">
            <div className="pt-8">
              {sendState === "sent" ? sentConfirmation : letterForm}
              {errorMessage && (
                <p role="alert" className="mt-3 text-[13px] text-error">
                  {errorMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </Section>

      {/* Pop-out signature pad dialog — single calm surface, concentric radii, zero nested boxes */}
      {padOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="signature-modal-title"
          className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[4px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeSignaturePad(false);
          }}
        >
          <div className="modal-panel-enter flex w-full max-w-[520px] flex-col gap-4 rounded-[18px] border border-border-subtle bg-surface p-6 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between">
              <h3
                id="signature-modal-title"
                className="text-[15px] font-medium tracking-[-0.01em] text-on-surface"
              >
                Your signature
              </h3>
              <button
                type="button"
                aria-label="Close signature pad"
                onClick={() => closeSignaturePad(false)}
                className="pressable -mr-1.5 inline-flex h-7 w-7 items-center justify-center rounded-[8px] text-tertiary transition-colors hover:bg-surface-container hover:text-on-surface"
              >
                <X weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div
              ref={padRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onContextMenu={(e) => e.preventDefault()}
              className="relative h-[212px] w-full cursor-crosshair touch-none select-none overflow-hidden rounded-[12px] bg-surface-dim/65 ring-1 ring-inset ring-on-surface/[0.06]"
            >
              <span
                aria-hidden="true"
                style={{ top: `${(PAD_LINE_Y / PAD_H) * 100}%` }}
                className="pointer-events-none absolute inset-x-6 h-px bg-on-surface/14"
              />

              <span
                aria-hidden="true"
                style={{ bottom: `${((PAD_H - PAD_LINE_Y + 12) / PAD_H) * 100}%` }}
                className={cn(
                  "pointer-events-none absolute left-6 select-none text-[13.5px] text-quaternary/50 transition-opacity duration-150",
                  draftInked ? "opacity-0" : "opacity-100"
                )}
              >
                Sign here
              </span>

              <svg
                viewBox={`0 0 ${PAD_W} ${PAD_H}`}
                preserveAspectRatio="none"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label="Signature canvas"
                className="pointer-events-none absolute inset-0 h-full w-full text-on-surface"
              >
                {draftPaths}
              </svg>
            </div>

            <div className="flex items-center justify-between gap-3 pt-0.5">
              <button
                type="button"
                onClick={handleClearDraftInk}
                disabled={!draftInked || rewinding}
                className="pressable inline-flex h-8 items-center text-[13.5px] font-medium text-tertiary transition-colors hover:text-on-surface disabled:opacity-30"
              >
                Clear
              </button>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => closeSignaturePad(false)}
                  className="pressable inline-flex h-8 items-center text-[13.5px] font-medium text-tertiary transition-colors hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => closeSignaturePad(true)}
                  className="pressable inline-flex h-8 items-center rounded-[8px] bg-primary px-4 text-xs font-medium text-on-primary hover:bg-primary-hover"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
