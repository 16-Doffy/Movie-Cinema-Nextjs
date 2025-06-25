import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.icons8.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "example.com", 
        pathname: "/**", 
      },
      {
        protocol: "https",
        hostname: "m.media-amazon.com", 
        pathname: "/**",
      },
      // Thêm hostname mới vào đây
      {
        protocol: "https",
        hostname: "benestjs-production.up.railway.app",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;