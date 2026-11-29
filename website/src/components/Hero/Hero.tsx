"use client";

import Image from "next/image";
import { gsap } from "gsap";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { heroProducts } from "@/data/products";
import ProductStage, { type OrbitState } from "./ProductStage";
import RippleCanvas from "./RippleCanvas";
import styles from "./Hero.module.css";

const AUTOPLAY_MS = 7000;

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.bagIcon}>
      <path d="M5.5 8.5h13l-1.1 11.2a1 1 0 0 1-1 .9H7.6a1 1 0 0 1-1-.9L5.5 8.5Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.checkIcon}>
      <path d="M6 12.5l4 4 8-9" pathLength={1} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* No cart yet — plays a confirmation micro-interaction only. Wire real cart logic into onAdd later. */
function AddToCartButton({ name }: { name: string }) {
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onAdd = () => {
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <>
      <button type="button" className={styles.ctaPrimary} data-added={added} onClick={onAdd}>
        <span className={styles.ctaFill} aria-hidden="true" />
        <span className={styles.ctaLabel}>
          <span>Add to cart</span>
          <span aria-hidden="true">Added</span>
        </span>
        <span className={styles.ctaIcon} aria-hidden="true">
          <BagIcon />
          <CheckIcon />
        </span>
      </button>
      <span className="sr-only" aria-live="polite">
        {added ? `${name} added to cart` : ""}
      </span>
    </>
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={flip ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [stagePaused, setStagePaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);

  const sectionRef = useRef<HTMLElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const productAnimRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const busy = useRef(true);
  const dirRef = useRef(1);
  const firstRun = useRef(true);
  const orbit = useRef<OrbitState>({ spread: 2.3, alpha: 0, spin: 0, highlight: null, tx: 0, ty: 0, px: 0, py: 0 });

  const product = heroProducts[index];
  const total = heroProducts.length;

  /* ---------- enter animation (runs for every slide, incl. first load) ---------- */
  useLayoutEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const d = dirRef.current;

    if (reducedMotion) {
      gsap.set(orbit.current, { spread: 1, alpha: 1 });
      busy.current = false;
      return;
    }

    const delay = firstRun.current ? 0.25 : 0;
    firstRun.current = false;
    busy.current = true;

    const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => void (busy.current = false) });
    tl.fromTo(q("[data-anim=fade]"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.07 }, delay + 0.12)
      .fromTo(
        productAnimRef.current,
        { y: 80, opacity: 0, rotation: 7 * d, scale: 0.9, filter: "blur(10px)" },
        { y: 0, opacity: 1, rotation: 0, scale: 1, filter: "blur(0px)", duration: 1.4 },
        delay,
      )
      .fromTo(orbit.current, { spread: 2.3, alpha: 0 }, { spread: 1, alpha: 1, duration: 1.9 }, delay + 0.05)
      .to(orbit.current, { spin: `+=${1.6 * d}`, duration: 1.9 }, delay + 0.05)
      .fromTo(watermarkRef.current, { xPercent: 8 * d, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.8 }, delay);

    return () => {
      tl.kill();
    };
  }, [index, reducedMotion]);

  /* ---------- exit animation, then swap slide ---------- */
  const go = useCallback(
    (next: number, dir?: number) => {
      const target = (next + total) % total;
      if (busy.current || target === index) return;
      const d = dir ?? (target > index ? 1 : -1);
      dirRef.current = d;
      setStagePaused(false);

      if (reducedMotion) {
        setIndex(target);
        return;
      }
      busy.current = true;
      const q = gsap.utils.selector(sectionRef.current);
      gsap
        .timeline({ defaults: { ease: "power3.in" }, onComplete: () => setIndex(target) })
        .to(q("[data-anim=fade]"), { y: -14, opacity: 0, duration: 0.42, stagger: 0.035 }, 0)
        .to(productAnimRef.current, { y: -60, opacity: 0, rotation: -7 * d, scale: 0.94, filter: "blur(8px)", duration: 0.6 }, 0)
        .to(orbit.current, { spread: 2.1, alpha: 0, duration: 0.6, ease: "power2.in" }, 0)
        .to(orbit.current, { spin: `+=${0.9 * d}`, duration: 0.6, ease: "power2.in" }, 0)
        .to(watermarkRef.current, { xPercent: -8 * d, opacity: 0, duration: 0.6 }, 0);
    },
    [index, total, reducedMotion],
  );

  const next = useCallback(() => go(index + 1, 1), [go, index]);
  const prev = useCallback(() => go(index - 1, -1), [go, index]);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  /* ---------- pause autoplay when tab hidden ---------- */
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  /* ---------- pointer: parallax + swipe ---------- */
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || reducedMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    orbit.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    orbit.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  const onPointerLeave = () => {
    orbit.current.tx = 0;
    orbit.current.ty = 0;
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) next();
      else prev();
    }
  };

  const autoplay = !reducedMotion;
  const paused = stagePaused || hidden;

  const sectionStyle = {
    "--accent": product.theme.accent,
    "--bg-top": product.theme.bgTop,
    "--bg-bottom": product.theme.bgBottom,
  } as React.CSSProperties;

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      style={sectionStyle}
      aria-roledescription="carousel"
      aria-label="Featured perfume body lotions"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (swipe.current = null)}
    >
      <div className={styles.bg} aria-hidden="true">
        <RippleCanvas theme={product.theme} eventTarget={sectionRef} glowAnchor={stageWrapRef} reducedMotion={reducedMotion} />
      </div>

      <div className={styles.inner}>
        <h2 className="sr-only" aria-live="polite">
          {product.name}
        </h2>

        {/* ---------- Centred stage: product + ingredients ---------- */}
        <div ref={stageWrapRef} className={styles.stageWrap}>
          <div ref={watermarkRef} className={styles.watermark} key={`wm-${product.id}`} aria-hidden="true">
            {product.name}
          </div>
          <ProductStage
            key={product.id}
            ref={productAnimRef}
            product={product}
            orbit={orbit}
            reducedMotion={reducedMotion}
            onHoverChange={setStagePaused}
          />
        </div>
      </div>

      {/* ---------- Bottom-left: short description ---------- */}
      <p className={styles.description} key={`desc-${product.id}`} data-anim="fade">
        {product.description}
      </p>

      {/* ---------- Bottom-right: tagline, line, add to cart ---------- */}
      <div className={styles.buy} key={`buy-${product.id}`}>
        {/* mobile-only 2-line version (the bottom-left one is hidden on phones) */}
        <p className={styles.descriptionMobile} data-anim="fade">
          {product.description}
        </p>
        <h1 className={styles.tagline} data-anim="fade">
          Scent that starts something
        </h1>
        <p className={styles.eyebrow} data-anim="fade">
          <span className={styles.eyebrowDot} />
          {product.line}
        </p>
        <div data-anim="fade">
          <AddToCartButton name={product.name} />
        </div>
      </div>

      {/* ---------- Controls ---------- */}
      <div className={styles.controls}>
        <div className={styles.counter}>
          <span className={styles.counterCurrent}>
            <span key={index} className={styles.counterRoll}>
              {String(index + 1).padStart(2, "0")}
            </span>
          </span>
          <span className={styles.counterTotal}>/ {String(total).padStart(2, "0")}</span>
          <span className={styles.progress} aria-hidden="true">
            {autoplay ? (
              <span
                key={index}
                className={styles.progressFill}
                style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                onAnimationEnd={next}
              />
            ) : (
              <span className={styles.progressStatic} style={{ width: `${((index + 1) / total) * 100}%` }} />
            )}
          </span>
        </div>

        <div className={styles.thumbs} role="tablist" aria-label="Choose a scent">
          {heroProducts.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={p.name}
              className={styles.thumb}
              data-active={i === index}
              style={{ "--thumb-accent": p.theme.accent } as React.CSSProperties}
              onClick={() => go(i)}
            >
              <Image src={p.image} alt="" width={513} height={1323} sizes="40px" />
              <span className={styles.thumbName}>{p.name}</span>
            </button>
          ))}
        </div>

        <div className={styles.arrows}>
          <button type="button" className={styles.arrowBtn} onClick={prev} aria-label="Previous scent">
            <Arrow flip />
          </button>
          <button type="button" className={styles.arrowBtn} onClick={next} aria-label="Next scent">
            <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}
