import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Genera un servidor autocontenido en .next/standalone (usado por el Dockerfile)
  output: "standalone",
};

export default nextConfig;
