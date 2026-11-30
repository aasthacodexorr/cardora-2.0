
import { SITE_BASE_URL } from "@/sitemap/config";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const hostname = new URL(request.url).hostname;

  const isProductionDomain = [
    "cardora.ca",
    "www.cardora.ca",
  ].includes(hostname);

  const robotsTxt = isProductionDomain
    ? `User-agent: *
Allow: /

Sitemap: ${SITE_BASE_URL}/sitemap.xml`
    : `User-agent: *
Disallow: /`;

  return new Response(robotsTxt, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
