import type { ProductFilters } from "@/services/products";
import { searchHref } from "./catalog";

// Portada y páginas de colección (/shop/men, /shop/women, /shop/kids, /shop/sneakers).
// Qué productos salen lo decide Odoo: primero los marcados como "Destacado" (Kora > Productos)
// que cumplen el filtro; si no hay ninguno, los últimos añadidos.
//
// Fotos: si se deja `image` vacío se usa la foto de un producto de Odoo.
// Para poner fotos propias, guárdalas en public/collections/... y escribe aquí la ruta.

export type CollectionCard = {
  title: string;
  label: string;
  href: string;
  /** Productos de los que se toma la foto si no hay `image`. */
  products: ProductFilters;
  image?: string;
};

export type CollectionSlider = {
  eyebrow?: string;
  title: string;
  products: ProductFilters;
};

export type Collection = {
  eyebrow: string;
  title: string;
  intro: string;
  hero: { eyebrow: string; title: string; text: string; image?: string; alt: string };
  showcase: { title: string; viewAllHref: string; cards: CollectionCard[] };
  sliders: [CollectionSlider, CollectionSlider];
  banner?: { image: string; alt: string };
};

const shopCard = (title: string, products: ProductFilters, label = "Comprar"): CollectionCard => ({
  title,
  label,
  products,
  href: searchHref(products),
});

export const COLLECTIONS = {
  men: {
    eyebrow: "Kōra Men",
    title: "Hombre",
    intro: "Prendas limpias, sneakers y básicos diseñados para un estilo cómodo, urbano y actual.",
    hero: {
      eyebrow: "New season",
      title: "Diseñado para moverse",
      text: "Siluetas versátiles, materiales cómodos y una estética minimalista para el día a día.",
      alt: "Colección de hombre Kōra",
    },
    showcase: {
      title: "Explora hombre",
      viewAllHref: searchHref({ gender: "MEN" }),
      cards: [
        shopCard("New Arrivals", { gender: "MEN" }),
        shopCard("Essentials", { gender: "MEN", category: "Essentials" }),
        shopCard("Sneakers", { gender: "MEN", category: "Sneakers" }),
      ],
    },
    sliders: [
      { title: "Lo último para hombre", products: { gender: "MEN" } },
      { title: "Completa el look", products: { category: "Sneakers" } },
    ],
  },
  women: {
    eyebrow: "Kōra Women",
    title: "Mujer",
    intro: "Siluetas suaves, prendas versátiles y básicos elevados para crear looks cómodos con estilo propio.",
    hero: {
      eyebrow: "Soft minimalism",
      title: "Estilo sin esfuerzo",
      text: "Prendas ligeras, cómodas y cuidadas para construir un armario limpio, moderno y funcional.",
      alt: "Colección de mujer Kōra",
    },
    showcase: {
      title: "Explora mujer",
      viewAllHref: searchHref({ gender: "WOMEN" }),
      cards: [
        shopCard("New Arrivals", { gender: "WOMEN" }),
        shopCard("Soft Essentials", { gender: "WOMEN", category: "Essentials" }),
        shopCard("Sneakers", { gender: "WOMEN", category: "Sneakers" }),
      ],
    },
    sliders: [
      { eyebrow: "Women essentials", title: "Lo último para mujer", products: { gender: "WOMEN" } },
      { eyebrow: "Sneakers selection", title: "Completa el look", products: { category: "Sneakers" } },
    ],
  },
  kids: {
    eyebrow: "Kōra Kids",
    title: "Kids",
    intro: "Prendas cómodas, resistentes y fáciles de combinar para acompañar el ritmo diario de los más pequeños.",
    hero: {
      eyebrow: "New season",
      title: "Diseñado para jugar",
      text: "Ropa práctica, sneakers cómodas y básicos pensados para moverse con libertad durante todo el día.",
      alt: "Colección kids Kōra",
    },
    showcase: {
      title: "Explora kids",
      viewAllHref: searchHref({ gender: "KIDS" }),
      cards: [
        shopCard("New Arrivals", { gender: "KIDS" }),
        shopCard("Essentials", { gender: "KIDS", category: "Essentials" }),
        shopCard("Sneakers", { gender: "KIDS", category: "Sneakers" }),
      ],
    },
    sliders: [
      { title: "Lo último para kids", products: { gender: "KIDS" } },
      { title: "Pequeños esenciales", products: { category: "Essentials" } },
    ],
  },
  sneakers: {
    eyebrow: "Kōra Sneakers",
    title: "SNKRS",
    intro: "Zapatillas seleccionadas para completar cualquier look con comodidad, diseño y actitud urbana.",
    hero: {
      eyebrow: "New drops",
      title: "Step into the future",
      text: "Sneakers limpias, versátiles y pensadas para moverse contigo cada día.",
      alt: "Colección SNKRS Kōra",
    },
    showcase: {
      title: "Explora sneakers",
      viewAllHref: searchHref({ category: "Sneakers" }),
      cards: [
        shopCard("Hombre", { gender: "MEN", category: "Sneakers" }),
        shopCard("Mujer", { gender: "WOMEN", category: "Sneakers" }),
        shopCard("Kids", { gender: "KIDS", category: "Sneakers" }),
        shopCard("New Drops", { category: "Sneakers" }, "Ver lanzamientos"),
      ],
    },
    sliders: [
      { eyebrow: "Sneakers selection", title: "Últimos modelos", products: { category: "Sneakers", sort: "newest" } },
      { eyebrow: "Selected drops", title: "Diseñadas para destacar", products: { category: "Sneakers" } },
    ],
  },
} satisfies Record<string, Collection>;

export type CollectionSlug = keyof typeof COLLECTIONS;

/** Portada (/). */
export const HOME = {
  welcome: "BIENVENID@ A KŌRA",
  /** Fotos del carrusel de la portada (carpeta public/carousel). */
  carousel: [
    { src: "/carousel/carousel1.png", alt: "KORA 1" },
    { src: "/carousel/carousel2.png", alt: "KORA 2" },
    { src: "/carousel/carousel3.png", alt: "KORA 3" },
  ],
  sliders: [
    { title: "¡LO ÚLTIMO EN KÖRA!", products: { sort: "newest" } },
    { title: "DESTACADOS", products: {} },
  ] satisfies [CollectionSlider, CollectionSlider],
  banner: { image: "/home/homeBanner.png", alt: "KORA" },
  showcase: {
    title: "Explora por categoría",
    viewAllHref: searchHref(),
    cards: [
      { title: "Men", label: "Ver colección", href: "/shop/men", products: { gender: "MEN" } },
      { title: "Women", label: "Ver colección", href: "/shop/women", products: { gender: "WOMEN" } },
      { title: "Kids", label: "Ver colección", href: "/shop/kids", products: { gender: "KIDS" } },
    ] satisfies CollectionCard[],
  },
};
