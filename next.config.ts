import type { NextConfig } from "next";

const forever = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];

const nextConfig: NextConfig = {
  // Another lockfile higher up the disk would otherwise be taken for the project root.
  turbopack: { root: __dirname },
  // Pictures are compressed before they are committed, so none of Vercel's image quota is used.
  images: { unoptimized: true },
  // Visitors download these once. Give a changed file a new name.
  headers: async () => [{ source: "/media/:file*", headers: forever }, { source: "/hyderabad.bin", headers: forever }],
};

export default nextConfig;
