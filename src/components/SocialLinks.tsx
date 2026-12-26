import Link from "next/link";
import { RssSimple } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/config/site";
import { cn } from "@/lib/utils";
import { GitHubMark, LinkedInMark, MailMark, XMark } from "./Icons";

export function SocialLinks({
  size = "md",
  variant = "all",
  onNavigate,
  className,
}: {
  size?: "md" | "lg";
  variant?: "primary" | "all";
  onNavigate?: () => void;
  className?: string;
}) {
  const iconClass = size === "lg" ? "h-[22px] w-[22px]" : "h-[19px] w-[19px]";
  const baseLink =
    "pressable inline-flex items-center justify-center rounded-md p-1.5 text-muted transition-colors duration-150";

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <a
        aria-label="X / Twitter (@richmondsogoo)"
        title="X (@richmondsogoo)"
        href={SITE.links.twitter}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={cn(baseLink, "-ml-1.5 hover:text-[#000000] dark:hover:text-white")}
      >
        <XMark className={iconClass} />
      </a>

      <a
        aria-label="GitHub (richmondsogo)"
        title="GitHub"
        href={SITE.links.github}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={cn(baseLink, "hover:text-[#181717] dark:hover:text-white")}
      >
        <GitHubMark className={iconClass} />
      </a>

      <a
        aria-label="LinkedIn (Richmond Olorunsogo)"
        title="LinkedIn"
        href={SITE.links.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={cn(baseLink, "hover:text-[#0A66C2] dark:hover:text-[#3897F0]")}
      >
        <LinkedInMark className={iconClass} />
      </a>

      <a
        aria-label="Email Richmond"
        title={SITE.email}
        href={SITE.links.email}
        onClick={onNavigate}
        className={cn(baseLink, "hover:text-[#EA4335] dark:hover:text-[#F87171]")}
      >
        <MailMark className={iconClass} />
      </a>

      {variant === "all" && (
        <Link
          aria-label="RSS Feed"
          title="RSS Feed"
          href={SITE.links.rss}
          onClick={onNavigate}
          className={cn(baseLink, "hover:text-[#EE802F] dark:hover:text-[#FB923C]")}
        >
          <RssSimple weight="bold" className={iconClass} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
