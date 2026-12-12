import { api } from "./http";
import type { Gender, Product, ProductInput } from "@/types/product";

export type ProductFilters = {
  gender?: Gender;
  brand?: string;
  category?: string;
  /** Solo los marcados como "Destacado" en Odoo. */
  featured?: boolean;
  sort?: "newest";
  limit?: number;
};

export function getProducts(filters: ProductFilters = {}) {
  return api<Product[]>("/products", { query: { ...filters, featured: filters.featured ? 1 : undefined } });
}

/** Nombres de las categorías de Odoo (filtros y formularios del panel). */
export function getCategories() {
  return api<string[]>("/products/categories");
}

export function getProductById(id: number) {
  return api<Product>(`/products/${id}`);
}

// ── Administración ───────────────────────────────────────────────────────

export function createProduct(product: ProductInput) {
  return api<Product>("/products", { method: "POST", body: product });
}

export function updateProduct(id: number, product: Partial<ProductInput>) {
  return api<Product>(`/products/${id}`, { method: "PUT", body: product });
}

export function deleteProduct(id: number) {
  return api(`/products/${id}`, { method: "DELETE" });
}

/** Sube fotos al producto. Odoo las guarda y devuelve el producto actualizado. */
export function uploadProductImages(id: number, files: File[]) {
  const form = new FormData();
  files.forEach((file) => form.append("files", file));
  return api<Product>(`/products/${id}/images`, { method: "POST", body: form });
}

export function deleteProductImage(id: number, url: string) {
  return api<Product>(`/products/${id}/images`, { method: "DELETE", body: { url } });
}

export function reorderProductImages(id: number, images: string[]) {
  return api<Product>(`/products/${id}/images/order`, { method: "PUT", body: { images } });
}
