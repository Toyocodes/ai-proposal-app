import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js's own "N" badge (npm run dev only) sat on top of the avatar in the sidebar.
  devIndicators: { position: "bottom-right" },
  // The PDF fonts are read from disk at run time, so Vercel must be told to ship them.
  outputFileTracingIncludes: {
    "/api/**": ["./src/lib/pdf/fonts/*.ttf"],
  },
  // A client's link is private: keep it out of search engines, and out of other sites' visitor logs.
  // The same goes for the one-time link that lets a new person set their password.
  headers: async () =>
    ["/p/:path*", "/set-password"].map((source) => ({
      source,
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    })),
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
