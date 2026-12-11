import type { NextConfig } from "next";

// Backend Odoo. Las imágenes subidas desde el panel se sirven desde aquí (/web/image/...)
const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "http://localhost:8069";
const api = new URL(API_URL);
// En local Odoo está en localhost: Next 16 bloquea por defecto imágenes de IPs privadas
const isLocalApi = ["localhost", "127.0.0.1"].includes(api.hostname);

const nextConfig: NextConfig = {
  reactCompiler: true,
  env: {
    API_URL: process.env.API_URL || API_URL,
  },
  images: {
    dangerouslyAllowLocalIP: isLocalApi,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: api.protocol === "https:" ? "https" : "http",
        hostname: api.hostname,
        port: api.port,
      },
    ],
  },
};

export default nextConfig;
