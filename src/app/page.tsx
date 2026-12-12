"use client";

import Image from "next/image";
import HomeSlider from "@/components/shop/HomeSlider";
import ProductSlider from "@/components/Products/ProductSlider";
import CategoryShowcase from "@/components/shop/CategoryShowcase";
import { useCollectionProducts } from "@/hooks/useCollectionProducts";
import { HOME } from "@/config/collections";

// Portada. Qué productos salen se elige en Odoo (Kora > Productos > "Destacado"); textos en config/collections.ts.
export default function Home() {
  const [latest, featured] = HOME.sliders;
  const latestProducts = useCollectionProducts(latest.products);
  const featuredProducts = useCollectionProducts(featured.products);

  return (
    <div className="mb-10">
      <h2 className="h-[60px] text-[45px]/[90%] sm:text-[60px]/[90%] text-black text-center mt-[45px] mb-[65px] font-[700]">
        {HOME.welcome}
      </h2>
      <HomeSlider />
      <div className="mt-10">
        <h3 className="text-black text-3xl sm:text-4xl lg:text-5xl font-black px-5 sm:px-8 lg:px-12">{latest.title}</h3>
        <ProductSlider products={latestProducts} />
      </div>
      <div className="relative mt-10 md:mt-20 h-[28vw] aspect-[277/78] w-full overflow-hidden">
        <Image src={HOME.banner.image} alt={HOME.banner.alt} width={1777} height={488} className="w-full" />
      </div>
      <h3 className="text-black text-3xl sm:text-4xl mt-8 lg:text-5xl font-black px-5 sm:px-8 lg:px-12">{featured.title}</h3>
      <ProductSlider products={featuredProducts} />
      <CategoryShowcase title={HOME.showcase.title} viewAllHref={HOME.showcase.viewAllHref} cards={HOME.showcase.cards} />
    </div>
  );
}
