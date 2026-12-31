import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.join(__dirname),
  // Silences the dev-only "Cross origin request detected" warning when the
  // app is opened via the LAN/Network URL (e.g. a forwarded port) instead of
  // localhost. Update this if the machine's LAN IP changes.
  allowedDevOrigins: ["10.0.6.158", "localhost", "127.0.0.1"],
};

export default nextConfig;
