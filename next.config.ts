import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverActions: {
    bodySizeLimit: "300mb", // Set desired value here
  },
};

export default nextConfig;
