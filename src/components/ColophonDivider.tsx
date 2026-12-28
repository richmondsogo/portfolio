import { cn } from "@/lib/utils";

const COLOPHON_LINE = `${"┼──".repeat(120)}┼`;

interface ColophonDividerProps {
  className?: string;
  fullBleed?: boolean;
}

export function ColophonDivider({ className, fullBleed = false }: ColophonDividerProps) {
  return (
    <div
      role="separator"
      aria-hidden="true"
      className={cn(
        "overflow-hidden whitespace-nowrap select-none text-xs leading-none tracking-[0.04em] text-quaternary/45 dark:text-quaternary/40",
        fullBleed
          ? "relative left-1/2 w-screen -translate-x-1/2 text-center"
          : "w-full",
        className
      )}
    >
      {COLOPHON_LINE}
    </div>
  );
}
