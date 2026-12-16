import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@libsql/client", "libsql", "nodemailer"],
  images: { formats: ["image/avif", "image/webp"] },
  experimental: {
    // keep pages the visitor has already opened in the browser, so going back and forth is instant
    staleTimes: { dynamic: 30, static: 300 },
  },
  async headers() {
    return [
      {
        // product and section photos: kept by the browser for 30 days, refreshed quietly after that
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      {
        source: "/:file(favicon.ico|icon.svg|apple-icon.png)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
    ];
  },
};

export default nextConfig;
