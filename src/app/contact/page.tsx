import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { ContactLetterView } from "@/components/contact/ContactLetterView";
import {
  List,
  ListItem,
  ListItemLabel,
  ListItemSubLabel,
  Section,
  SectionHeading,
} from "@/components/ListComponents";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Contact",
  description: "Write a signed note to Richmond Olorunsogo, or find him on GitHub, X, and LinkedIn.",
  path: "/contact",
});

export default function ContactPage() {
  const home = getHomeContent();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Contact", path: "/contact" },
  ]);

  const elsewhere = [
    {
      label: "GitHub",
      detail: "@richmondsogo",
      href: home.links.github,
      external: true,
    },
    {
      label: "X",
      detail: home.links.twitterHandle,
      href: home.links.twitter,
      external: true,
    },
    {
      label: "LinkedIn",
      detail: "in/richmondsogo",
      href: home.links.linkedin,
      external: true,
    },
    {
      label: "AMA",
      detail: "Ask a public question",
      href: "/ama",
      external: false,
    },
    {
      label: "CV",
      detail: "Printable resume",
      href: "/cv",
      external: false,
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-16 px-6 py-16 leading-[1.6] sm:py-28">
        <ContactLetterView email={home.email} />

        <Section aria-labelledby="contact-links">
          <SectionHeading id="contact-links">Links</SectionHeading>
          <List>
            {elsewhere.map((item) => (
              <ListItem
                key={item.label}
                href={item.href}
                className="flex-col items-start gap-0 sm:flex-row sm:items-baseline sm:gap-2.5"
              >
                <ListItemLabel className="inline-flex shrink-0 items-center gap-1">
                  <span>{item.label}</span>
                  {item.external && (
                    <ArrowUpRight
                      weight="bold"
                      className="h-3.5 w-3.5 text-quaternary transition-[transform,color] duration-150 group-hover/list-item:translate-x-[1.5px] group-hover/list-item:-translate-y-[1.5px] group-hover/list-item:text-on-surface"
                      aria-hidden="true"
                    />
                  )}
                </ListItemLabel>
                <ListItemSubLabel className="text-[16.5px]">{item.detail}</ListItemSubLabel>
              </ListItem>
            ))}
          </List>
        </Section>
      </main>
    </>
  );
}
