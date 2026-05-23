/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  allowedDevOrigins: ['192.168.1.4'],
  transpilePackages: ["lucide-react"],
  // Trigger restart to resolve compilation hang
};

export default nextConfig;

