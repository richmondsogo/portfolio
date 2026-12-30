"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface CategoryRailOption<T extends string> {
  value: T;
  label: string;
}

export function CategoryRail<T extends string>({
  options,
  active,
  onChange,
  ariaLabel,
  viewSlot,
}: {
  options: ReadonlyArray<CategoryRailOption<T>>;
  active: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  viewSlot?: React.ReactNode;
}) {
  return (
    <aside className="sticky top-14 z-20 border-b border-border-subtle bg-surface/95 backdrop-blur-md lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:flex lg:h-[calc(100dvh-3.5rem)] lg:flex-col lg:items-start lg:justify-start lg:gap-7 lg:overflow-y-auto lg:overscroll-contain lg:border-b-0 lg:border-r lg:border-border-subtle lg:bg-surface lg:px-5 lg:py-6 lg:backdrop-blur-none">
      <div
        role="group"
        aria-label={ariaLabel}
        className="flex items-center gap-1 overflow-x-auto overscroll-x-contain px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6 lg:flex-col lg:items-start lg:gap-1 lg:overflow-visible lg:p-0"
      >
        {options.map((option) => {
          const isActive = option.value === active;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(option.value)}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-[7px] px-2.5 py-1.5 text-left text-sm leading-5 transition-[color,background-color,transform] duration-100 active:scale-[0.97] lg:rounded-none lg:bg-transparent lg:px-0 lg:py-0.5 lg:leading-6 lg:active:scale-100 dark:lg:bg-transparent",
                isActive
                  ? "bg-surface-container font-medium text-on-surface dark:bg-white/[0.09]"
                  : "text-quaternary hover:text-secondary"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {viewSlot && <div className="hidden shrink-0 lg:block">{viewSlot}</div>}
    </aside>
  );
}
