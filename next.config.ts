import type { NextConfig } from "next";

// Dirección pública de Odoo (fotos de productos y perfiles). Sin ella la web no sabe dónde está Odoo.
if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("Falta NEXT_PUBLIC_API_URL (por ejemplo http://localhost:8069). Mira .env.example.");
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Imagen de Docker pequeña (docker compose de Odoo-Kora)
  output: "standalone",
  // No decir qué servidor es
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Ninguna otra web puede meter la tienda en un marco (clickjacking)
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Las direcciones (p. ej. el enlace de restablecer contraseña) no se envían a otras webs
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Las respuestas con datos de la cuenta no se guardan en ninguna caché
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  images: {
    // El navegador pide las fotos directamente a Odoo, que ya las entrega al tamaño pedido
    // (src/lib/images.ts). Así funciona igual en local, dentro de Docker y publicado en internet.
    unoptimized: true,
  },
};

export default nextConfig;
