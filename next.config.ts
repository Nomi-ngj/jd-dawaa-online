import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@libsql/client", "libsql", "nodemailer"],
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
