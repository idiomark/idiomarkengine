import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Pin Turbopack workspace root to the monorepo root (stray package-lock.json
  // in E:/dev/projects makes Next infer the wrong root and scan the whole tree)
  turbopack: {
    root: path.resolve(__dirname, ".."),
  },

  // Optimize images
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60,
  },

  // Enable compression
  compress: true,

  // Optimize package imports (critters/optimizeCss disabled - package deprecated)
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },

  // Native HSM binding inside @idiomark/core's dynamic import — leave to Node at
  // runtime (only touched on the HSM path); bundling it fails (no .node binary)
  serverExternalPackages: ["pkcs11js"],

  // Production source maps (disable for smaller bundles)
  productionBrowserSourceMaps: false,

  // Content-redundant routes → idiomark.org (the main site owns docs/blog/papers;
  // dead-experiment routes were deleted, see vault plans/2026-12-03-app-idiomark-rebuild-SPEC.md)
  async redirects() {
    const org = "https://idiomark.org";
    const toOrg = [
      "docs",
      "news",
      "papers",
      "whitepaper",
      "gold-paper",
      "press",
      "community",
      "contribute",
      "careers",
      "competitive-positioning",
      "strategy",
      "rigor",
      "hall-of-fame",
    ];
    return toOrg.map((p) => ({
      source: `/${p}`,
      destination: org,
      permanent: true,
    }));
  },

  // NOTE: Forum proxy disabled until forum is deployed
  // To enable: uncomment and run forum on port 3003
  // async rewrites() {
  //   const forumUrl = process.env.FORUM_URL || "http://localhost:3003";
  //   return [
  //     {
  //       source: "/community/:path*",
  //       destination: `${forumUrl}/:path*`,
  //     },
  //   ];
  // },

  // Headers for caching and security
  async headers() {
    return [
      {
        source: "/:all*(svg|jpg|jpeg|png|webp|avif|gif)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
