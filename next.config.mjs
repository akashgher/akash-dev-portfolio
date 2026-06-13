/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  allowedDevOrigins: ["10.23.209.170"],
  transpilePackages: ["lucide-react"],
  devIndicators: false,
  experimental: {
    staleTimes: {
      dynamic: 180, // Cache dynamic server-rendered pages for 180 seconds client-side
      static: 300,  // Cache static pages for 300 seconds client-side
    },
  },
  async headers() {
    return [
      {
        source: "/:path*\\.(png|jpg|jpeg|svg|gif|pdf|ico|webp)",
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



