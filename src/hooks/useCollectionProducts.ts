"use client";

import { useEffect, useState } from "react";
import { getProducts, type ProductFilters } from "@/services/products";
import { SLIDER_SIZE } from "@/config/catalog";
import type { Product } from "@/types/product";

/**
 * Productos de un carrusel: los "Destacados" de Odoo que cumplen el filtro;
 * si no hay ninguno marcado, los últimos añadidos con ese filtro.
 */
export async function loadCollectionProducts(filters: ProductFilters, limit = SLIDER_SIZE): Promise<Product[]> {
  if (!filters.sort) {
    const featured = await getProducts({ ...filters, featured: true, limit });
    if (featured.length) return featured;
  }
  return getProducts({ sort: "newest", ...filters, limit });
}

export function useCollectionProducts(filters: ProductFilters, limit = SLIDER_SIZE) {
  const [products, setProducts] = useState<Product[]>([]);
  const key = JSON.stringify(filters);

  useEffect(() => {
    let active = true;
    loadCollectionProducts(JSON.parse(key), limit)
      .then((list) => active && setProducts(list))
      .catch(() => active && setProducts([]));
    return () => {
      active = false;
    };
  }, [key, limit]);

  return products;
}
