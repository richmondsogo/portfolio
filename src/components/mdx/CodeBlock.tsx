import React from "react";
import { codeToHtml } from "shiki";
import { CopyCodeButton } from "./CopyCodeButton";

const FALLBACK_LANG = "text";

export async function CodeBlock({
  code,
  lang,
}: {
  code: string;
  lang?: string;
}) {
  const cleanCode = code.replace(/\n$/, "");
  const language = (lang || FALLBACK_LANG).toLowerCase();

  let html: string;
  try {
    html = await codeToHtml(cleanCode, {
      lang: language,
      themes: {
        light: "github-light",
        dark: "github-dark-dimmed",
      },
      defaultColor: false,
    });
  } catch {
    html = await codeToHtml(cleanCode, {
      lang: FALLBACK_LANG,
      themes: {
        light: "github-light",
        dark: "github-dark-dimmed",
      },
      defaultColor: false,
    });
  }

  return (
    <div className="my-7 overflow-hidden rounded-lg border border-border-subtle bg-surface-dim">
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-quaternary">
          {language}
        </span>
        <CopyCodeButton code={cleanCode} />
      </div>
      <div
        className="shiki-code overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
