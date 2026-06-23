import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb"
    },
    proxyClientMaxBodySize: "50mb",
    optimizePackageImports: ["framer-motion", "@dnd-kit/core", "@dnd-kit/sortable", "@dnd-kit/utilities"]
  },
  async headers() {
    return [
      {
        source: "/collaborator/:slug/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate"
          }
        ]
      }
    ];
  },
  images: {
    qualities: [52, 55, 58, 62, 65, 70, 75, 78, 82, 85, 88, 90, 92, 95],
    deviceSizes: [640, 750, 828, 1080, 1200, 1300, 1800, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 160, 192, 256, 320, 384, 512, 640, 768, 960, 1300, 1800],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "f005.backblazeb2.com",
        pathname: "/file/nikari/**"
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**"
      }
    ]
  }
};

export default nextConfig;
