/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  allowedDevOrigins: ['10.205.219.178'],
  // Trigger restart to resolve compilation hang
};

export default nextConfig;
