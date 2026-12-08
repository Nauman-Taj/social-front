import type { NextConfig } from "next";

// The backend is a separate NestJS app. When API_URL is set, browser requests
// to /api and the shared media paths are proxied to it so cookies stay
// same-origin. Without API_URL the frontend uses its built-in mock data.
const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
const apiOrigin = apiUrl?.replace(/\/api$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    if (!apiUrl || !apiOrigin) {
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/:path*`,
      },
      {
        source: "/images/:path*",
        destination: `${apiOrigin}/images/:path*`,
      },
      {
        source: "/videos/:path*",
        destination: `${apiOrigin}/videos/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${apiOrigin}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
