import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The PDF fonts are read from disk at run time, so Vercel must be told to ship them.
  outputFileTracingIncludes: {
    "/api/**": ["./src/lib/pdf/fonts/*.ttf"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
