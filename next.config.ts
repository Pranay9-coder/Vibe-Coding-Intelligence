import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: {
    noParse: /\.node$/,
  },
};

export default nextConfig;
