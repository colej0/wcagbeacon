import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "jsdom", "axe-core"],
  poweredByHeader: false,
};

export default nextConfig;
