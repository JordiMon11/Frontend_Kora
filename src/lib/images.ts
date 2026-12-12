// Fotos de productos y perfiles. Todas las guarda y sirve Odoo (/web/image/...).

export const PLACEHOLDER_IMAGE = "/placeholder.png";

/**
 * URL de una foto a un tamaño concreto. Odoo reescala las fotos de /web/image
 * con ?width=&height= (así no se descargan a tamaño completo).
 */
export function imageUrl(url: string | null | undefined, size?: { width?: number; height?: number }): string {
  if (!url) return PLACEHOLDER_IMAGE;
  if (!size || !url.includes("/web/image")) return url;
  const [base, query = ""] = url.split("?");
  const params = new URLSearchParams(query);
  if (size.width) params.set("width", String(size.width));
  if (size.height) params.set("height", String(size.height));
  return `${base}?${params.toString()}`;
}
