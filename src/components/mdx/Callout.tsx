import React from "react";
import { Info, Lightbulb, WarningCircle } from "@phosphor-icons/react/dist/ssr";

const LABELS: Record<string, string> = {
  note: "Note",
  info: "Note",
  tip: "Tip",
  warning: "Warning",
  caution: "Caution",
  important: "Important",
  quote: "Quote",
};

export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: string;
  title?: string;
  children: React.ReactNode;
}) {
  const key = type.toLowerCase();
  const heading = title || LABELS[key] || "Note";

  return (
    <aside
      role="note"
      className="my-6 rounded-[10px] border border-border bg-surface-dim px-4 py-3.5 text-[15px] leading-relaxed"
    >
      <div className="mb-1.5 flex items-center gap-2 text-sm font-medium text-on-surface">
        {key === "warning" || key === "caution" ? (
          <WarningCircle weight="fill" className="h-4 w-4 shrink-0 text-accent-warm" aria-hidden="true" />
        ) : key === "tip" ? (
          <Lightbulb weight="duotone" className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
        ) : (
          <Info weight="duotone" className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
        )}
        <span>{heading}</span>
      </div>
      <div className="text-secondary [&>p]:m-0 [&>p+p]:mt-2 [&>p]:text-secondary">{children}</div>
    </aside>
  );
}
