import type { NextConfig } from "next";

// Dirección pública de Odoo: de ahí salen todas las fotos (productos y perfiles).
// Se define en .env.local (NEXT_PUBLIC_API_URL). Sin ella la web no sabe dónde está Odoo.
const publicOdooUrl = process.env.NEXT_PUBLIC_API_URL;
if (!publicOdooUrl) {
  throw new Error("Falta NEXT_PUBLIC_API_URL en .env.local (por ejemplo http://localhost:8069). Mira .env.example.");
}
const odoo = new URL(publicOdooUrl);
// En local Odoo está en localhost: Next bloquea por defecto las imágenes de IPs privadas
const isLocalOdoo = ["localhost", "127.0.0.1"].includes(odoo.hostname);

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Imagen de Docker pequeña (docker compose de Odoo-Kora)
  output: "standalone",
  images: {
    dangerouslyAllowLocalIP: isLocalOdoo,
    remotePatterns: [
      {
        protocol: odoo.protocol === "https:" ? "https" : "http",
        hostname: odoo.hostname,
        port: odoo.port,
      },
    ],
  },
};

export default nextConfig;
