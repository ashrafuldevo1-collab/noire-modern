import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Bundle the demo SQLite database into every API serverless function so the
  // deployment is self-contained (src/lib/db-url.ts copies it to /tmp at
  // runtime — serverless filesystems are read-only outside /tmp).
  outputFileTracingIncludes: {
    "/api/**": ["./db/custom.db"],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
