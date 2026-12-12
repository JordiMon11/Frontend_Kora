import type { Gender } from "@/types/product";

// Textos del catálogo. Las categorías NO están aquí: salen de Odoo (Inventario/Ventas > Categorías de producto).

export const GENDERS: Gender[] = ["MEN", "WOMEN", "KIDS", "UNISEX"];

export const GENDER_LABEL: Record<Gender, string> = {
  MEN: "Hombre",
  WOMEN: "Mujer",
  KIDS: "Niños",
  UNISEX: "Unisex",
};

/** Productos por carrusel en la portada y las colecciones. */
export const SLIDER_SIZE = 8;

/** Enlace al buscador con filtros (?gender=MEN&category=Sneakers). */
export function searchHref(filters: { gender?: Gender; category?: string } = {}) {
  const params = new URLSearchParams();
  if (filters.gender) params.set("gender", filters.gender);
  if (filters.category) params.set("category", filters.category);
  const qs = params.toString();
  return qs ? `/search?${qs}` : "/search";
}
