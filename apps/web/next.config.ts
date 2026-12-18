import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@globex/ui", "@globex/contracts", "@globex/shared", "@globex/auth", "@globex/types"],
  outputFileTracingRoot: path.join(__dirname, "../.."),
  // No /api rewrites: the BFF route handler (src/app/api/[...path]/route.ts)
  // proxies same-origin /api/* to the NestJS API using the API_BASE_URL binding.
};

export default nextConfig;
