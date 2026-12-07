import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // ignoreBuildErrors: true,
  },

  allowedDevOrigins: ["192.168.1.7"],

  devIndicators: false,

  // Keep *.vercel.app deployments (production alias and previews) out of search
  // results. Only www.cardora.ca should be indexed. Google must still be able to
  // crawl these URLs to see the noindex header, so robots.txt is left open.
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<sub>.*)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },


  images: {
    deviceSizes: [480, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    formats: ['image/webp'],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "phaeton.b-cdn.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "zopsoftware-asset.b-cdn.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cardora.ca",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.cardora.ca",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "prod.pictures.autoscout24.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "blog.cardora.ca",
        pathname: "/**",
      },
    ],
  },

  // eslint: {
  //   ignoreDuringBuilds: true,
  // },
};

export default nextConfig;