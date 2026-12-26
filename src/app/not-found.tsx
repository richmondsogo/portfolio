import { NotFoundInteractive } from "@/components/NotFoundInteractive";
import { getHomeContent } from "@/lib/vault";

export default function NotFound() {
  const home = getHomeContent();
  return <NotFoundInteractive emailHref={home.links.email} />;
}
