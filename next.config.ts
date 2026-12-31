import type { NextConfig } from "next";
const config: NextConfig = {
  allowedDevOrigins: ["scribing-browse-phrasing.ngrok-free.dev"],
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  devIndicators: false,
};
export default config;
