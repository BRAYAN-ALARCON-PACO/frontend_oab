import type { MetadataRoute } from "next";

import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin/",
        "/docente/",
        "/estudiante/",
        "/tutor/",
        "/cambiar-password",
      ],
    },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}