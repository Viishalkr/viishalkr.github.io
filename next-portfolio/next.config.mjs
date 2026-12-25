/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // AVIF is about a third smaller than WebP; copies are kept for a month.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;