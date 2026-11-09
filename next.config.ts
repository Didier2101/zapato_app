import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-1652211955967-99c892925469", search: "" },
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-1618053448492-2b629c2c912c", search: "" },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    const apiBase = (
      process.env.BACKEND_API_URL ?? "http://127.0.0.1:8001/api/v1"
    ).replace(/\/$/, "");

    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiBase}/:path*`,
      },
    ];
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
