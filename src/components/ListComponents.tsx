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
  return <h1 className={cn("type-display text-on-surface", className)}>{children}</h1>;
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
      className={cn("type-body font-normal text-quaternary select-none", className)}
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
  return <ul className={cn("flex flex-col gap-3.5 sm:gap-2.5", className)}>{children}</ul>;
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
    "type-heading inline-flex flex-1 items-center gap-2 font-normal",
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
        "type-heading text-on-surface underline-offset-3 group-hover/list-item:underline",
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
  return <span className={cn("type-body text-quaternary", className)}>{children}</span>;
}
