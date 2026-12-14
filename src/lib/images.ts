// Fotos de productos y perfiles. Todas las guarda y sirve Odoo.
// Fotos de producto: /kora/fotos/<id>?w=<ancho>&h=<alto> (Odoo las reduce al tamaño pedido).

export const PLACEHOLDER_IMAGE = "/placeholder.png";

/** Parámetros de tamaño que entiende cada tipo de dirección de Odoo. */
const SIZE_PARAMS = [
  { path: "/kora/fotos/", width: "w", height: "h" },
  { path: "/web/image", width: "width", height: "height" }, // direcciones antiguas
];

/** URL de una foto a un tamaño concreto (así no se descarga a tamaño completo). */
export function imageUrl(url: string | null | undefined, size?: { width?: number; height?: number }): string {
  if (!url) return PLACEHOLDER_IMAGE;
  const params = SIZE_PARAMS.find((p) => url.includes(p.path));
  if (!size || !params) return url;
  const [base, query = ""] = url.split("?");
  const search = new URLSearchParams(query);
  if (size.width) search.set(params.width, String(size.width));
  if (size.height) search.set(params.height, String(size.height));
  return `${base}?${search.toString()}`;
}
