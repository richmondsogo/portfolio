import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { ColophonDivider } from "@/components/ColophonDivider";
import { sanitizeHref } from "@/lib/utils";
import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";

const CanjiInlineDemo = dynamic(() =>
  import("@/components/projects/demos/CanjiInlineDemo").then((m) => m.CanjiInlineDemo)
);
const CameraMonitorDemo = dynamic(() =>
  import("@/components/projects/demos/CameraMonitorDemo").then((m) => m.CameraMonitorDemo)
);
const BottomPotEligibilityDemo = dynamic(() =>
  import("@/components/projects/demos/BottomPotEligibilityDemo").then(
    (m) => m.BottomPotEligibilityDemo
  )
);
const DaybreakReaderDemo = dynamic(() =>
  import("@/components/projects/demos/DaybreakReaderDemo").then((m) => m.DaybreakReaderDemo)
);
const NabuSingleflightDemo = dynamic(() =>
  import("@/components/projects/demos/NabuSingleflightDemo").then((m) => m.NabuSingleflightDemo)
);
const PseudoScribeCompileDemo = dynamic(() =>
  import("@/components/projects/demos/PseudoScribeCompileDemo").then(
    (m) => m.PseudoScribeCompileDemo
  )
);

const OPTIONAL_DEMO_COMPONENTS = {
  CanjiDemo: CanjiInlineDemo,
  CameraMonitorDemo,
  BottomPotDemo: BottomPotEligibilityDemo,
  DaybreakDemo: DaybreakReaderDemo,
  NabuDemo: NabuSingleflightDemo,
  PseudoScribeDemo: PseudoScribeCompileDemo,
} as const;

function MdxLink({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const safeHref = sanitizeHref(href);
  if (!safeHref) return <span>{children}</span>;
  if (safeHref.startsWith("/") || safeHref.startsWith("#")) {
    return (
      <Link href={safeHref} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={safeHref} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}

async function MdxPre(props: React.HTMLAttributes<HTMLPreElement>) {
  const child = React.Children.only(props.children) as React.ReactElement<{
    className?: string;
    children?: string;
  }>;

  if (child && typeof child === "object" && "props" in child) {
    const className = child.props?.className || "";
    const langMatch = className.match(/language-([\w-]+)/);
    const code = typeof child.props?.children === "string" ? child.props.children : "";
    return <CodeBlock code={code} lang={langMatch?.[1]} />;
  }

  return <pre {...props} />;
}

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return "";
}

function makeHeadingSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

export async function MdxContent({ source }: { source: string }) {
  const referencedDemos: Partial<typeof OPTIONAL_DEMO_COMPONENTS> = {};
  for (const [name, Component] of Object.entries(OPTIONAL_DEMO_COMPONENTS)) {
    if (source.includes(`<${name}`)) {
      (referencedDemos as Record<string, unknown>)[name] = Component;
    }
  }

  const usedIds = new Set<string>();
  const allocateId = (children: React.ReactNode): string => {
    const base = makeHeadingSlug(extractPlainText(children)) || "section";
    let id = base;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${base}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);
    return id;
  };

  function MdxH2({ children, id, ...rest }: React.HTMLAttributes<HTMLHeadingElement>) {
    const headingId = id || allocateId(children);
    return (
      <h2 id={headingId} className="group/heading relative" {...rest}>
        {children}
        <a
          href={`#${headingId}`}
          aria-label={`Link to section ${extractPlainText(children)}`}
          className="ml-2 inline-block align-baseline text-[0.82em] font-normal text-quaternary !no-underline opacity-0 transition-opacity hover:text-on-surface group-hover/heading:opacity-100 focus-visible:opacity-100"
        >
          #
        </a>
      </h2>
    );
  }

  function MdxH3({ children, id, ...rest }: React.HTMLAttributes<HTMLHeadingElement>) {
    const headingId = id || allocateId(children);
    return (
      <h3 id={headingId} className="group/heading relative" {...rest}>
        {children}
        <a
          href={`#${headingId}`}
          aria-label={`Link to section ${extractPlainText(children)}`}
          className="ml-2 inline-block align-baseline text-[0.82em] font-normal text-quaternary !no-underline opacity-0 transition-opacity hover:text-on-surface group-hover/heading:opacity-100 focus-visible:opacity-100"
        >
          #
        </a>
      </h3>
    );
  }

  const { content } = await compileMDX({
    source,
    options: {
      parseFrontmatter: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
      },
    },
    components: {
      a: MdxLink,
      h2: MdxH2,
      h3: MdxH3,
      pre: MdxPre,
      hr: () => <ColophonDivider className="my-10" />,
      Callout,
      ...referencedDemos,
    },
  });

  return <div className="mdx-prose">{content}</div>;
}
