import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/sign-in", "/sign-up", "/favoritos"],
    },
    sitemap: "https://www.roavio.es/sitemap.xml",
  };
}
