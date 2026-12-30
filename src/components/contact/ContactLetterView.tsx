"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { PageTitle, Section } from "@/components/ListComponents";
import { cn } from "@/lib/utils";
import {
  LetterComposerForm,
  SentConfirmation,
  type SaveState,
  type SendState,
} from "./LetterComposerForm";
import {
  buildPostcardFilename,
  downloadPostcardPng,
  renderPostcardPngBase64,
  renderSignatureStripBase64,
  type InkPoint,
  type PostcardPayload,
} from "./SignatureCanvasCore";
import { SignaturePadModal } from "./SignaturePadModal";

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const TLD_RE = /\.[a-zA-Z]{2,}$/;
const PLACEHOLDER_DOMAINS = new Set(["domain.com", "email.com", "test.com", "invalid"]);

function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim().toLowerCase();
  if (!EMAIL_RE.test(trimmed)) return false;
  const domain = trimmed.split("@")[1] ?? "";
  return TLD_RE.test(domain) && !PLACEHOLDER_DOMAINS.has(domain);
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

  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [sendState, setSendState] = useState<SendState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sentPayload, setSentPayload] = useState<PostcardPayload | null>(null);

  const signTriggerRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const inked = strokes.some((s) => s.length > 0);
  const hasContent = Boolean(note.trim() || subject.trim() || inked);
  const canSend = Boolean(note.trim() && isValidEmail(replyTo));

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

  const handleClosePad = useCallback(() => {
    setPadOpen(false);
    window.requestAnimationFrame(() => signTriggerRef.current?.focus());
  }, []);

  const handleCommitPad = useCallback((nextStrokes: InkPoint[][]) => {
    setStrokes(nextStrokes);
    setSendState("idle");
    setErrorMessage(null);
    setPadOpen(false);
    window.requestAnimationFrame(() => signTriggerRef.current?.focus());
  }, []);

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
    // Only encode/upload heavy PNG payloads when a handwritten signature was actually drawn
    const signaturePngBase64 = inked ? renderSignatureStripBase64(strokes) : null;
    const postcardPngBase64 = inked ? renderPostcardPngBase64(payload) : null;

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

  return (
    <>
      <Section aria-label="Contact" className="gap-3">
        <PageTitle>Contact</PageTitle>
        <p className="type-ui text-tertiary">
          Open to software engineering internships, or just say hello.
        </p>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <a
            href={`mailto:${email}`}
            className="type-heading text-on-surface underline decoration-quaternary/45 decoration-[1.5px] underline-offset-4 transition-colors hover:decoration-on-surface"
          >
            {email}
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={copied ? "Email copied" : `Copy ${email}`}
            className={cn(
              "type-caption pressable inline-flex h-7 items-center gap-1 px-1 font-medium transition-colors",
              copied ? "text-success" : "text-tertiary hover:text-on-surface"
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

        <div className="pt-4">
          <button
            type="button"
            aria-expanded={composerOpen}
            aria-controls="contact-note-composer"
            onClick={handleToggleComposer}
            className="type-meta pressable inline-flex h-9 items-center rounded-[8px] bg-surface-container px-4 font-medium text-on-surface ring-[0.5px] ring-black/8 transition-colors hover:bg-surface-dim dark:ring-white/10"
          >
            {composerOpen ? "Close" : "Leave a note"}
          </button>
        </div>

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
              {sendState === "sent" ? (
                <SentConfirmation
                  sentPayload={sentPayload}
                  saveState={saveState}
                  onSaveCopy={(payload) => handleSaveImage(payload)}
                  onWriteAnother={handleWriteAnother}
                />
              ) : (
                <LetterComposerForm
                  replyTo={replyTo}
                  subject={subject}
                  note={note}
                  salutation={salutation}
                  signerName={signerName}
                  honeypot={honeypot}
                  strokes={strokes}
                  saveState={saveState}
                  sendState={sendState}
                  hasContent={hasContent}
                  canSend={canSend}
                  bodyRef={bodyRef}
                  signTriggerRef={signTriggerRef}
                  onReplyToChange={(v) => {
                    setReplyTo(v);
                    setSendState("idle");
                    setErrorMessage(null);
                  }}
                  onSubjectChange={(v) => {
                    setSubject(v);
                    setSendState("idle");
                    setErrorMessage(null);
                  }}
                  onNoteChange={handleNoteChange}
                  onSalutationChange={(v) => {
                    setSalutation(v);
                    setSendState("idle");
                  }}
                  onSignerNameChange={(v) => {
                    setSignerName(v);
                    setSendState("idle");
                  }}
                  onHoneypotChange={setHoneypot}
                  onOpenSignaturePad={() => setPadOpen(true)}
                  onClearSignature={() => setStrokes([])}
                  onSaveCopy={() => handleSaveImage()}
                  onSubmit={handleSend}
                />
              )}
              {errorMessage && (
                <p role="alert" className="type-caption mt-3 text-error">
                  {errorMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </Section>

      {padOpen && (
        <SignaturePadModal
          initialStrokes={strokes}
          onCancel={handleClosePad}
          onCommit={handleCommitPad}
        />
      )}
    </>
  );
}
