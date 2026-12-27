import React from "react";
import Link from "next/link";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { ColophonDivider } from "@/components/ColophonDivider";
import {
  BottomPotEligibilityDemo,
  DaybreakReaderDemo,
  NabuSingleflightDemo,
  PseudoScribeCompileDemo,
} from "@/components/projects/CaseStudyDemos";
import { CameraMonitorDemo, CanjiInlineDemo } from "@/components/projects/ProjectDemos";
import { sanitizeHref } from "@/lib/utils";
import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";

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

export async function MdxContent({ source }: { source: string }) {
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
      pre: MdxPre,
      hr: () => <ColophonDivider className="my-10" />,
      Callout,
      CanjiDemo: CanjiInlineDemo,
      CameraMonitorDemo,
      BottomPotDemo: BottomPotEligibilityDemo,
      DaybreakDemo: DaybreakReaderDemo,
      NabuDemo: NabuSingleflightDemo,
      PseudoScribeDemo: PseudoScribeCompileDemo,
    },
  });

  return <div className="mdx-prose">{content}</div>;
}
