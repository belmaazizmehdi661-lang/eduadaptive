/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["localhost", "api.dicebear.com", "picsum.photos"],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
  },
  // Allow access from external IPs/devices (needed for mobile/Safari access)
  experimental: {
    allowedDevOrigins: ["*"],
  },
};

module.exports = nextConfig;
