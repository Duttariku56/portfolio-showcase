import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(
          [
            "User-agent: *",
            "Allow: /",
            "Disallow: /admin",
            `Sitemap: ${SITE_URL || new URL(request.url).origin}/sitemap.xml`,
          ]
            .filter(Boolean)
            .join("\n") + "\n",
          { headers: { "content-type": "text/plain; charset=utf-8" } },
        ),
    },
  },
});
