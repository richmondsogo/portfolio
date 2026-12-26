import Link from "next/link";
import type { ReactNode } from "react";
import { cn, sanitizeHref } from "@/lib/utils";

export function PageTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={cn(
        "text-[28px] leading-[1.18] font-semibold tracking-[-0.026em] text-on-surface md:text-[34px] lg:text-[38px]",
        className
      )}
    >
      {children}
    </h1>
  );
}

export function Section({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn("flex flex-col gap-4", className)} {...rest}>
      {children}
    </section>
  );
}

export function SectionHeading({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <h2
      id={id}
      className={cn("text-base leading-[1.6] font-normal text-quaternary select-none", className)}
    >
      {children}
    </h2>
  );
}

export function List({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <ul className={cn("flex flex-col gap-4 sm:gap-1.5", className)}>{children}</ul>;
}

export function ListItem({
  children,
  className,
  href,
}: {
  children: ReactNode;
  className?: string;
  href?: string;
}) {
  const safeHref = sanitizeHref(href);
  const isLink = Boolean(safeHref);
  const itemClass = cn(
    "inline-flex flex-1 items-center gap-2 text-[18px] leading-[1.55]",
    isLink && "group/list-item",
    className
  );

  if (safeHref) {
    const isExternal = /^https?:/i.test(safeHref) || /^mailto:/i.test(safeHref);
    if (isExternal) {
      return (
        <li className="flex">
          <a
            href={safeHref}
            target={/^https?:/i.test(safeHref) ? "_blank" : undefined}
            rel={/^https?:/i.test(safeHref) ? "noopener noreferrer" : undefined}
            className={itemClass}
          >
            {children}
          </a>
        </li>
      );
    }
    return (
      <li className="flex">
        <Link href={safeHref} className={itemClass}>
          {children}
        </Link>
      </li>
    );
  }

  return (
    <li className="flex">
      <div className={itemClass}>{children}</div>
    </li>
  );
}

export function ListItemLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "leading-[1.55] font-medium text-on-surface underline-offset-3 group-hover/list-item:underline",
        className
      )}
    >
      {children}
    </span>
  );
}

export function ListItemSubLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={cn("leading-[1.55] text-quaternary", className)}>{children}</span>;
}
