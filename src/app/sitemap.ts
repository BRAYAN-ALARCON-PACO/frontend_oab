import type { MetadataRoute } from "next";

import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: site.url,
      lastModified: "2026-12-10",
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
