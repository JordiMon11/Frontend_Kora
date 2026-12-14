import { api } from "./http";
import type { Gender, Product } from "@/types/product";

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

export function getProductById(id: number) {
  return api<Product>(`/products/${id}`);
}
