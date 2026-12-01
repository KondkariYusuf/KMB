"use client";

import Image from "next/image";
import { forwardRef, useEffect, useMemo, useRef } from "react";
import type { HeroProduct, Ingredient } from "@/data/products";
import { heroScroll, smooth } from "@/lib/heroScroll";
import styles from "./Hero.module.css";

/** Shared, mutable animation state — tweened by GSAP in <Hero/>, read every frame here. */
export type OrbitState = {
  /** 1 = resting orbit, >1 = flung outward (slide transitions) */
  spread: number;
  alpha: number;
  /** extra rotation in radians, used for the swirl-in */
  spin: number;
  /** ingredient name hovered in the copy */
  highlight: string | null;
  /** pointer target (-1…1) and smoothed value */
  tx: number;
  ty: number;
  px: number;
  py: number;
};

type OrbitItem = {
  key: string;
  kind: "ingredient" | "drop" | "glint";
  ingredient?: Ingredient;
  ring: number;
  a0: number;
  /** size as a fraction of product height (golden-ratio powers) */
  size: number;
  speed: number;
  rx: number;
  ry: number;
  showLabel: boolean;
  /** outer-ring copies are mirrored + pre-rotated so duplicates don't read as clones */
  flip: boolean;
  baseRot: number;
};

const PHI = 1.618;
const TAU = Math.PI * 2;
const TILT = (-14 * Math.PI) / 180;

function buildItems(product: HeroProduct): OrbitItem[] {
  const ing = product.ingredients;
  const n = ing.length;
  const items: OrbitItem[] = [];
  // Ring 0 — hero ingredients, size φ^-3.5 (≈19%) of product height so the tube leads; orbit radius ≈ φ⁻¹
  ing.forEach((g, i) =>
    items.push({ key: `a-${i}`, kind: "ingredient", ingredient: g, ring: 0, a0: (i / n) * TAU + 0.5, size: 0.236 / Math.sqrt(PHI), speed: 0.16, rx: 1 / PHI + 0.08, ry: 0.3, showLabel: true, flip: false, baseRot: [-8, 10, -4][i % 3] }),
  );
  // Ring 1 — the same notes as soft background accents (φ^-4.5 ≈ 11.5%), offset half a step
  ing.forEach((g, i) =>
    items.push({ key: `b-${i}`, kind: "ingredient", ingredient: g, ring: 1, a0: ((i + 0.5) / n) * TAU + 0.5, size: 0.146 / Math.sqrt(PHI), speed: 0.11, rx: 0.82, ry: 0.42, showLabel: false, flip: true, baseRot: [28, -34, 52][i % 3] }),
  );
  // Glints — tiny points of light riding the two hairline orbits
  [
    { ring: 0, a0: 1.2, speed: 0.32, rx: 1 / PHI + 0.08, ry: 0.3 },
    { ring: 0, a0: 4.3, speed: 0.32, rx: 1 / PHI + 0.08, ry: 0.3 },
    { ring: 1, a0: 2.6, speed: 0.2, rx: 0.82, ry: 0.42 },
  ].forEach((g, i) =>
    items.push({ key: `g-${i}`, kind: "glint", ...g, size: 0.022, showLabel: false, flip: false, baseRot: 0 }),
  );
  // Lotion droplets
  for (let i = 0; i < 6; i++) {
    items.push({ key: `d-${i}`, kind: "drop", ring: 2, a0: (i / 6) * TAU + 0.2, size: i % 2 ? 0.034 : 0.056, speed: 0.22, rx: 0.5 + (i % 3) * 0.14, ry: 0.22 + (i % 2) * 0.1, showLabel: false, flip: false, baseRot: 0 });
  }
  return items;
}

type Props = {
  product: HeroProduct;
  orbit: React.RefObject<OrbitState>;
  reducedMotion: boolean;
  /** hovering the product pauses autoplay */
  onHoverChange?: (hovering: boolean) => void;
};

const ProductStage = forwardRef<HTMLDivElement, Props>(function ProductStage({ product, orbit, reducedMotion, onHoverChange }, productAnimRef) {
  const stageRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const items = useMemo(() => buildItems(product), [product]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let unit = 300; // product height in px
    let isSmall = false;
    const measure = () => {
      const h = stage.clientHeight;
      const w = stage.clientWidth;
      // product height = 85% of the centred stage height (was φ^-½ = 78.6%), capped by stage width
      unit = Math.min(h * 0.85, w * 1.15);
      isSmall = w < 560;
      stage.style.setProperty("--u", `${unit}px`);
      const cap = w * 0.46;
      stage.style.setProperty("--orx0", `${Math.min((1 / PHI + 0.08) * unit, cap)}px`);
      stage.style.setProperty("--ory0", `${0.3 * unit}px`);
      stage.style.setProperty("--orx1", `${Math.min(0.82 * unit, cap)}px`);
      stage.style.setProperty("--ory1", `${0.42 * unit}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    const hl = items.map(() => 0);
    let raf = 0;
    let t = 0;
    let last = performance.now();
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reducedMotion) t += dt;
      const o = orbit.current;
      // ingredients, lines and glints fade out during the first ~40% of the scroll hand-off
      const scrollFade = 1 - smooth(0, 0.4, heroScroll.p);

      // smoothed pointer parallax
      const pk = 1 - Math.pow(0.004, dt);
      o.px += (o.tx - o.px) * pk;
      o.py += (o.ty - o.py) * pk;

      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${o.px * -0.03 * unit}px, ${o.py * -0.02 * unit}px, 0) rotateY(${o.px * 7}deg) rotateX(${o.py * -4}deg)`;
      }
      const ringT = `translate(-50%, -50%) translate3d(${o.px * 0.03 * unit}px, ${o.py * 0.03 * unit}px, 0) rotate(${TILT}rad) scale(${o.spread})`;
      lineRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transform = ringT;
        el.style.opacity = String(o.alpha * scrollFade);
      });

      const maxRx = stage.clientWidth * 0.46;
      items.forEach((it, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        const a = it.a0 + t * it.speed + o.spin * (it.ring === 1 ? 0.7 : 1);
        const rx = Math.min(it.rx * unit, maxRx) * o.spread;
        const ry = it.ry * unit * o.spread;
        const X = Math.cos(a) * rx;
        const Y = Math.sin(a) * ry;
        const depth = Math.sin(a); // >0 → in front of the product
        const d01 = (depth + 1) / 2;

        const target = o.highlight ? (it.ingredient?.name === o.highlight ? 1 : -1) : 0;
        hl[i] += (target - hl[i]) * (1 - Math.pow(0.001, dt));

        const bob = Math.sin(t * 0.9 + i * 1.7) * 0.025 * unit;
        const par = (0.6 + d01) * 0.05 * unit;
        const x = X * cosT - Y * sinT + o.px * par;
        const y = X * sinT + Y * cosT + bob + o.py * par;
        // front items never grow past 1× — the tube stays the largest thing on stage
        const scale = (0.72 + 0.28 * d01) * (1 + Math.max(hl[i], 0) * 0.3);
        // depth of field: items far behind and very close to camera both soften;
        // the outer ring is always slightly soft so it reads as background
        const isIng = it.kind === "ingredient";
        const blur = isSmall || !isIng ? 0 : (it.ring === 1 ? 0.8 : 0) + (depth < -0.2 ? (-depth - 0.2) * 3 : depth > 0.8 ? (depth - 0.8) * 7 : 0);
        const dim = hl[i] < 0 ? 1 + hl[i] * 0.6 : 1;

        // keep the label readable: anything passing in front of the tube fades to ~30%
        let clear = 1;
        if (depth > 0 && it.kind !== "glint") {
          const half = (it.size * unit * scale) / 2;
          const tubeHalfW = unit * 0.194;
          const overlapX = Math.min(1, Math.max(0, (tubeHalfW + half - Math.abs(x)) / (half * 2)));
          const overlapY = Math.abs(y) < unit * 0.5 ? 1 : 0;
          clear = 1 - 0.7 * overlapX * overlapY;
        }
        const ringFade = it.ring === 1 ? 0.75 : 1;
        const rot = it.kind === "ingredient" && it.ingredient?.src ? it.baseRot + Math.sin(t * 0.5 + i) * 12 : 0;
        const sx = it.flip && it.ingredient?.src ? -scale : scale;

        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) scale(${sx}, ${scale}) rotate(${rot}deg)`;
        el.style.opacity = String(o.alpha * scrollFade * clear * ringFade * (it.kind === "glint" ? 0.25 + 0.75 * d01 : (0.55 + 0.45 * d01) * dim));
        el.style.zIndex = depth > 0 ? "4" : "1";
        // slightly muted colour so the tube's colour leads
        el.style.filter = isIng ? `saturate(0.9)${blur > 0.05 ? ` blur(${blur.toFixed(2)}px)` : ""}` : "";
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [items, orbit, reducedMotion]);

  const liquidStyle = { "--liquid": product.theme.liquid } as React.CSSProperties;

  return (
    <div ref={stageRef} className={styles.stage} style={liquidStyle}>
      {/* Aura — soft studio glow behind the tube, in the product's colour */}
      <div className={styles.aura} aria-hidden="true">
        <span className={styles.auraCore} />
        <span className={styles.auraSheen} />
      </div>

      {/* Hairline orbits (back halves) — trace the paths the ingredients fly on */}
      <div ref={(el) => void (lineRefs.current[0] = el)} className={`${styles.orbitLine} ${styles.orbitInner} ${styles.orbitBack}`} aria-hidden="true">
        <svg viewBox="-100 -100 200 200" preserveAspectRatio="none">
          <path d="M -99 0 A 99 99 0 0 1 99 0" />
        </svg>
      </div>
      <div ref={(el) => void (lineRefs.current[1] = el)} className={`${styles.orbitLine} ${styles.orbitOuter} ${styles.orbitBack}`} aria-hidden="true">
        <svg viewBox="-100 -100 200 200" preserveAspectRatio="none">
          <path d="M -99 0 A 99 99 0 0 1 99 0" />
        </svg>
      </div>

      <div
        ref={parallaxRef}
        data-hero-product=""
        className={styles.productParallax}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
      >
        <div ref={productAnimRef} className={styles.productAnim}>
          <div className={styles.productFloat}>
            <Image
              src={product.image}
              alt={`Kiss My Body ${product.name} Perfume Body Lotion`}
              width={513}
              height={1323}
              sizes="(max-width: 767px) 40vw, 22vw"
              className={styles.productImg}
              preload
            />
            <span className={styles.productShadow} aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Hairline orbits (front halves) */}
      <div ref={(el) => void (lineRefs.current[2] = el)} className={`${styles.orbitLine} ${styles.orbitInner} ${styles.orbitFront}`} aria-hidden="true">
        <svg viewBox="-100 -100 200 200" preserveAspectRatio="none">
          <path d="M -99 0 A 99 99 0 0 0 99 0" />
        </svg>
      </div>
      <div ref={(el) => void (lineRefs.current[3] = el)} className={`${styles.orbitLine} ${styles.orbitOuter} ${styles.orbitFront}`} aria-hidden="true">
        <svg viewBox="-100 -100 200 200" preserveAspectRatio="none">
          <path d="M -99 0 A 99 99 0 0 0 99 0" />
        </svg>
      </div>

      {items.map((it, i) => (
        <div
          key={it.key}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          className={it.kind === "drop" ? styles.drop : it.kind === "glint" ? styles.glint : styles.ingredient}
          style={{ "--s": it.size } as React.CSSProperties}
          aria-hidden="true"
        >
          {it.kind === "ingredient" &&
            (it.ingredient?.src ? (
              <Image src={it.ingredient.src} alt="" fill sizes="(max-width: 767px) 120px, 220px" className={styles.ingredientImg} />
            ) : (
              <span className={styles.bubble}>{it.showLabel && <span className={styles.bubbleLabel}>{it.ingredient?.name}</span>}</span>
            ))}
        </div>
      ))}
    </div>
  );
});

export default ProductStage;
