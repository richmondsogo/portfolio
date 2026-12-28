import React from "react";
import { codeToHtml } from "shiki";
import { cn } from "@/lib/utils";
import { CopyCodeButton } from "./CopyCodeButton";

const FALLBACK_LANG = "text";

export async function CodeBlock({
  code,
  lang,
  className,
}: {
  code: string;
  lang?: string;
  className?: string;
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
    <div
      className={cn(
        "my-7 overflow-hidden rounded-[10px] border border-border-subtle bg-surface-dim",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border-subtle px-3.5 py-1.5">
        <span className="text-xs font-medium text-quaternary">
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
