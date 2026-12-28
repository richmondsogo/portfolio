import React from "react";
import Link from "next/link";
import { sanitizeHref } from "@/lib/utils";

const TOKEN_PATTERN =
  "(\\*{2}[^*\\n]+\\*{2}|\\*[^*\\n]+\\*|`[^`\\n]+`|==[^=\\n]+==|~~[^~\\n]+~~|\\[[^\\]]+\\]\\([^)]+\\))";

export function InlineMarkdown({
  text,
  allowLinks = true,
}: {
  text: string;
  allowLinks?: boolean;
}) {
  const regex = new RegExp(TOKEN_PATTERN, "g");
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];

    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key++} className="font-semibold text-on-surface">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="rounded bg-surface-container px-1.5 py-0.5 font-mono text-[0.875em] text-on-surface"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("==") && token.endsWith("==")) {
      nodes.push(
        <mark
          key={key++}
          className="rounded-[3px] bg-[var(--selection-bg)] px-1 text-[var(--selection-fg)]"
        >
          {token.slice(2, -2)}
        </mark>
      );
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      nodes.push(
        <del key={key++} className="line-through opacity-75">
          {token.slice(2, -2)}
        </del>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, rawHref] = linkMatch;
        const href = sanitizeHref(rawHref);
        if (!allowLinks || !href) {
          nodes.push(label);
        } else if (href.startsWith("/") || href.startsWith("#")) {
          nodes.push(
            <Link key={key++} href={href} className="link-body">
              {label}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={key++}
              href={href}
              target={/^https?:/i.test(href) ? "_blank" : undefined}
              rel={/^https?:/i.test(href) ? "noopener noreferrer" : undefined}
              className="link-body"
            >
              {label}
            </a>
          );
        }
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <>{nodes}</>;
}
