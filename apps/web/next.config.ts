import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@storyhero/ui", "@storyhero/config", "@storyhero/sdk"],
};

export default nextConfig;
