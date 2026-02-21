import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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

  // Production source maps (disable for smaller bundles)
  productionBrowserSourceMaps: false,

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
