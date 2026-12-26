import type { NextConfig } from "next";

import { normalizarOrigenBackend } from "./src/lib/normalizar-origen-backend";

const backendOrigen = normalizarOrigenBackend(
  process.env.API_INTERNAL_URL ?? process.env.BACKEND_INTERNAL_URL,
);

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigen}/api/v1/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;