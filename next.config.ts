import type { NextConfig } from "next";

// Dirección pública de Odoo (fotos de productos y perfiles). Sin ella la web no sabe dónde está Odoo.
if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("Falta NEXT_PUBLIC_API_URL (por ejemplo http://localhost:8069). Mira .env.example.");
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Imagen de Docker pequeña (docker compose de Odoo-Kora)
  output: "standalone",
  images: {
    // El navegador pide las fotos directamente a Odoo, que ya las entrega al tamaño pedido
    // (src/lib/images.ts). Así funciona igual en local, dentro de Docker y publicado en internet.
    unoptimized: true,
  },
};

export default nextConfig;
