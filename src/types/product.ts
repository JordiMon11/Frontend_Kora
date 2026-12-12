export type Gender = "MEN" | "WOMEN" | "KIDS" | "UNISEX";

/** Producto tal como lo devuelve Odoo (GET /products). Los campos vacíos llegan como null. */
export type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  brand: string | null;
  gender: Gender | null;
  images: string[];
  sizes: ProductSize[];
};

export type ProductSize = {
  sizeId: number;
  size: string;
  stock: number;
};

/** Lo que el panel de administración envía a Odoo al crear o editar un producto. */
export type ProductInput = {
  name: string;
  description: string;
  price: number;
  category: string;
  brand?: string;
  gender?: Gender | "";
  images: string[];
  /** Tallas por nombre ("42", "M"...): Odoo crea las variantes. */
  sizes: { size: string; stock: number }[];
};
