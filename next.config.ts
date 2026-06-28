import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the Mux SDK out of the bundler — it uses Node APIs at runtime.
  serverExternalPackages: ["@mux/mux-node"],
};

export default nextConfig;
