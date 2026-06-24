import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    // Skip eslint rules check during production build pipeline
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
