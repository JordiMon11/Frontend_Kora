"use client";

import Image from "next/image";
import ProductSlider from "@/components/Products/ProductSlider";
import CategoryShowcase from "@/components/shop/CategoryShowcase";
import { useCollectionProducts } from "@/hooks/useCollectionProducts";
import { searchHref } from "@/config/catalog";
import type { Collection, CollectionSlider } from "@/config/collections";

/** Página de colección (Hombre, Mujer, Kids, Sneakers). El contenido está en config/collections.ts. */
export default function CollectionPage({ collection }: { collection: Collection }) {
  const { hero, showcase, sliders, banner } = collection;

  return (
    <main className="mb-10 bg-white text-black">
      <section className="px-5 pt-12 pb-16 text-center sm:pt-16">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.35em] text-neutral-500">{collection.eyebrow}</p>
        <h1 className="text-5xl font-black uppercase leading-[0.9] tracking-tight sm:text-6xl lg:text-7xl">{collection.title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-sm text-neutral-600 sm:text-base">{collection.intro}</p>
      </section>

      <section className="relative h-[70vh] min-h-[520px] w-full overflow-hidden bg-gradient-to-br from-[#D9C2E6] to-[#a66fc6]">
        {hero.image && <Image src={hero.image} alt={hero.alt} fill priority sizes="100vw" className="object-cover" />}
        <div className="absolute inset-0 bg-black/25" />
        <div className="absolute bottom-10 left-6 max-w-2xl text-white md:bottom-16 md:left-16">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.35em] text-white/70">{hero.eyebrow}</p>
          <h2 className="text-4xl font-black uppercase leading-[0.9] tracking-tight sm:text-5xl lg:text-7xl">{hero.title}</h2>
          <p className="mt-5 max-w-md text-sm text-white/80 sm:text-base">{hero.text}</p>
        </div>
      </section>

      <CategoryShowcase title={showcase.title} viewAllHref={showcase.viewAllHref} cards={showcase.cards} />

      <SliderSection slider={sliders[0]} className="mt-10" />

      {banner && (
        <section className="relative mt-12 h-[34vw] min-h-[180px] w-full overflow-hidden bg-neutral-100 md:mt-20">
          <Image src={banner.image} alt={banner.alt} fill sizes="100vw" className="object-cover" />
        </section>
      )}

      <SliderSection slider={sliders[1]} className="mt-14" />
    </main>
  );
}

function SliderSection({ slider, className }: { slider: CollectionSlider; className: string }) {
  const products = useCollectionProducts(slider.products);
  if (!products.length) return null;

  return (
    <section className={className}>
      <div className="mb-4 px-5 sm:px-8 lg:px-12">
        {slider.eyebrow && (
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-neutral-500">{slider.eyebrow}</p>
        )}
        <h2 className="mt-3 text-3xl font-black uppercase tracking-tight sm:text-4xl lg:text-5xl">{slider.title}</h2>
      </div>
      <ProductSlider products={products} moreHref={searchHref(slider.products)} />
    </section>
  );
}
