/** @type {import('next').NextConfig} */
const nextConfig = {
  // The share image reads pictures from public/ while the site is built. Without
  // this, everything in public/ is packed into the server functions as well, and
  // Vercel refuses them above 250 MB.
  outputFileTracingExcludes: { "/**": ["./public/**/*"] },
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