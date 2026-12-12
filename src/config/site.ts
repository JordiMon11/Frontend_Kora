// Datos de la tienda que aparecen en la web (pie de página, contacto, facturas...).
// Este es el único sitio donde se cambian. Cada valor se puede sobrescribir en .env.local.

const env = (value: string | undefined, fallback: string) => (value && value.trim()) || fallback;

export const SITE = {
  name: "KORA",
  description: "The best way to look well",
  /** Correo de atención al cliente. */
  helpEmail: env(process.env.NEXT_PUBLIC_HELP_EMAIL, "koramailhelp@gmail.com"),
  /** Dirección pública de la web, sin https:// (se imprime en las facturas). */
  website: env(process.env.NEXT_PUBLIC_SITE_DOMAIN, "www.kora.es"),
  /** IVA incluido en los precios (solo para desglosarlo en la factura). */
  vatRate: 0.21,
  social: {
    instagram: env(process.env.NEXT_PUBLIC_INSTAGRAM_URL, "https://www.instagram.com/"),
    twitter: env(process.env.NEXT_PUBLIC_TWITTER_URL, "https://twitter.com/"),
    youtube: env(process.env.NEXT_PUBLIC_YOUTUBE_URL, "https://www.youtube.com/"),
  },
} as const;
