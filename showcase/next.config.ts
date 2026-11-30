import type { NextConfig } from "next";

// A static site: `next build` writes plain HTML, CSS and JS to out/, which SST uploads to S3 behind
// CloudFront (sst.config.ts). No server, no Lambda.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
