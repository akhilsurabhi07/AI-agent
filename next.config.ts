import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdf-parse', 'pdf-parse/lib/pdf-parse.js', 'razorpay'],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
