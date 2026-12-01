"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { HeroProduct } from "@/data/products";
import { clamp01, heroScroll } from "@/lib/heroScroll";
import { useReducedMotion } from "@/lib/useReducedMotion";
import styles from "./ProductFlight.module.css";

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/*
 * Scroll-driven hand-off: a fixed copy of the active tube that travels from the hero
 * product's live position to the docked slot in the detail section.
 *
 *   p = 0  → hero tube visible, copy hidden
 *   0<p<1  → both real tubes hidden, copy interpolates between their live rects
 *   p = 1  → docked tube visible, copy hidden
 *
 * p = how far the detail section has risen into the viewport (top edge from 100vh → 0).
 */
export default function ProductFlight({ product }: { product: HeroProduct }) {
  const flightRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const flight = flightRef.current;
    if (!flight) return;
    let raf = 0;
    let lastState = "";

    const setVis = (el: Element | null, visible: boolean) => {
      if (el instanceof HTMLElement) el.style.visibility = visible ? "visible" : "hidden";
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const section = document.querySelector("[data-detail-section]");
      const hero = document.querySelector("[data-hero-product]");
      const slot = document.querySelector("[data-detail-product]");
      if (!section || !hero || !slot) return;

      const vh = window.innerHeight;
      const p = clamp01((vh - section.getBoundingClientRect().top) / vh);
      heroScroll.p = p;

      if (reducedMotion) {
        // no flight: both tubes simply stay in place
        setVis(hero, true);
        setVis(slot, true);
        flight.style.visibility = "hidden";
        return;
      }

      const state = p <= 0.002 ? "hero" : p >= 0.998 ? "slot" : "flying";
      if (state !== lastState) {
        setVis(hero, state === "hero");
        setVis(slot, state === "slot");
        flight.style.visibility = state === "flying" ? "visible" : "hidden";
        lastState = state;
      }
      // hero tube can remount on slide change: keep its visibility in sync
      if (state !== "hero") setVis(hero, false);
      if (state !== "flying") return;

      const a = hero.getBoundingClientRect();
      const b = slot.getBoundingClientRect();
      const e = easeInOutCubic(p);
      const cx = a.left + a.width / 2 + (b.left + b.width / 2 - (a.left + a.width / 2)) * e;
      // a gentle downward arc on top of the straight path
      const cy = a.top + a.height / 2 + (b.top + b.height / 2 - (a.top + a.height / 2)) * e + Math.sin(p * Math.PI) * vh * 0.04;
      const h = a.height + (b.height - a.height) * e;
      const s = h / b.height;
      const rot = Math.sin(p * Math.PI) * -9;

      flight.style.width = `${b.width}px`;
      flight.style.height = `${b.height}px`;
      flight.style.transform = `translate3d(${cx - b.width / 2}px, ${cy - b.height / 2}px, 0) scale(${s}) rotate(${rot}deg)`;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  return (
    <div ref={flightRef} className={styles.flight} aria-hidden="true">
      <Image src={product.image} alt="" width={513} height={1323} sizes="(max-width: 767px) 45vw, 22vw" className={styles.img} />
    </div>
  );
}
