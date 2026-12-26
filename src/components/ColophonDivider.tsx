import { cn } from "@/lib/utils";

const COLOPHON_LINE = `${"┼──".repeat(48)}┼`;

interface ColophonDividerProps {
  className?: string;
}

export function ColophonDivider({ className }: ColophonDividerProps) {
  return (
    <div
      role="separator"
      aria-hidden="true"
      className={cn(
        "w-full overflow-hidden whitespace-nowrap select-none text-[14px] leading-[20px] font-normal text-muted/60",
        className
      )}
    >
      {COLOPHON_LINE}
    </div>
  );
}
