"use client";

import { useState } from "react";
import Hero from "@/components/Hero/Hero";
import ProductDetail from "@/components/ProductDetail/ProductDetail";
import ProductFlight from "@/components/ProductFlight/ProductFlight";
import { heroProducts } from "@/data/products";

/* Owns the active product so the hero slider, the flying tube and the detail section stay in sync. */
export default function HomeClient() {
  const [index, setIndex] = useState(0);
  return (
    <>
      <Hero index={index} onIndexChange={setIndex} />
      <ProductDetail index={index} onIndexChange={setIndex} />
      <ProductFlight product={heroProducts[index]} />
    </>
  );
}
