import React from "react";
import Link from "next/link";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { ColophonDivider } from "@/components/ColophonDivider";
import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";

function MdxLink({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (!href) return <a {...rest}>{children}</a>;
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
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
    },
  });

  return <div className="mdx-prose">{content}</div>;
}
