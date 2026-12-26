import type { SiteLinks } from "@/lib/types";
import { cn } from "@/lib/utils";
import { GitHubMark, LinkedInMark, MailMark, XMark } from "./Icons";

export function SocialLinks({
  links,
  email,
  size = "md",
  onNavigate,
  className,
}: {
  links: SiteLinks;
  email: string;
  size?: "md" | "lg";
  onNavigate?: () => void;
  className?: string;
}) {
  const iconClass = size === "lg" ? "h-[26px] w-[26px]" : "h-[24px] w-[24px]";
  const baseLink =
    "pressable inline-flex items-center justify-center rounded-md p-2 text-quaternary transition-colors duration-150";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <a
        aria-label={`X / Twitter (${links.twitterHandle})`}
        title={`X (${links.twitterHandle})`}
        href={links.twitter}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={cn(baseLink, "-ml-2 hover:text-on-surface")}
      >
        <XMark className={iconClass} />
      </a>

      <a
        aria-label="GitHub"
        title="GitHub"
        href={links.github}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={cn(baseLink, "hover:text-on-surface")}
      >
        <GitHubMark className={iconClass} />
      </a>

      <a
        aria-label="LinkedIn"
        title="LinkedIn"
        href={links.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={cn(baseLink, "hover:text-[#0A66C2] dark:hover:text-[#3897F0]")}
      >
        <LinkedInMark className={iconClass} />
      </a>

      <a
        aria-label="Email"
        title={email}
        href={links.email}
        onClick={onNavigate}
        className={cn(baseLink, "hover:text-[#EA4335] dark:hover:text-[#F87171]")}
      >
        <MailMark className={iconClass} />
      </a>
    </div>
  );
}
