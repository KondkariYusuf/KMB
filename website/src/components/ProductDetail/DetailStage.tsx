"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { lotionNutrients, type HeroProduct } from "@/data/products";
import { heroScroll, smooth } from "@/lib/heroScroll";
import Icon from "./icons";
import styles from "./ProductDetail.module.css";

const TAU = Math.PI * 2;
const TILT = (-10 * Math.PI) / 180;

type Props = {
  product: HeroProduct;
  reducedMotion: boolean;
};

/*
 * Left half of the detail section: the docked tube with the line's actives orbiting it
 * as frosted-glass chips (same depth logic as the hero ingredients). Chips swirl in as the
 * flying tube lands (driven by heroScroll.p) and again whenever the scent is switched.
 */
export default function DetailStage({ product, reducedMotion }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLLIElement | null)[]>([]);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hovered = useRef<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let unit = 400;
    let w = 600;
    let small = false;
    const measure = () => {
      const h = stage.clientHeight;
      w = stage.clientWidth;
      // tube height: 80% of the stage height, never wider than the stage allows
      unit = Math.min(h * 0.8, w * 1.1);
      small = w < 560;
      stage.style.setProperty("--u", `${unit}px`);
      const rx = Math.min(unit * 0.8, w / 2 - (small ? 30 : 40));
      stage.style.setProperty("--orx", `${rx}px`);
      stage.style.setProperty("--ory", `${unit * 0.34}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    const n = lotionNutrients.length;
    const hl = new Array(n).fill(0);
    let t = 0;
    let speed = 1;
    let local = reducedMotion ? 1 : 0; // replays the swirl-in after a scent switch
    let last = performance.now();
    let raf = 0;
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // pause the orbit while a chip is hovered
      const targetSpeed = hovered.current === null ? 1 : 0;
      speed += (targetSpeed - speed) * (1 - Math.pow(0.002, dt));
      if (!reducedMotion) t += dt * 0.075 * speed;
      local = Math.min(1, local + dt / 1.4);

      const scrollIn = reducedMotion ? 1 : smooth(0.55, 1, heroScroll.p);
      const enter = scrollIn * (1 - Math.pow(1 - local, 3));
      const spread = 1 + (1 - enter) * 0.7;
      const spin = (1 - enter) * 1.4;

      const rx = Math.min(unit * 0.8, w / 2 - (small ? 30 : 40)) * spread;
      const ry = unit * 0.34 * spread;

      lineRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transform = `translate(-50%, -50%) rotate(${TILT}rad) scale(${spread})`;
        el.style.opacity = String(enter);
      });

      lotionNutrients.forEach((_, i) => {
        const el = chipRefs.current[i];
        if (!el) return;
        const a = (i / n) * TAU + 0.6 + t + spin;
        const X = Math.cos(a) * rx;
        const Y = Math.sin(a) * ry;
        const depth = Math.sin(a);
        const d01 = (depth + 1) / 2;
        const x = X * cosT - Y * sinT;
        const y = X * sinT + Y * cosT + Math.sin(now / 1400 + i) * unit * 0.012;

        const target = hovered.current === null ? 0 : hovered.current === i ? 1 : -1;
        hl[i] += (target - hl[i]) * (1 - Math.pow(0.001, dt));

        const scale = (0.84 + 0.16 * d01) * (1 + Math.max(hl[i], 0) * 0.08);

        // fade chips crossing in front of the tube so the label stays readable
        let clear = 1;
        if (depth > 0 && hovered.current !== i) {
          const halfW = el.offsetWidth / 2;
          const tubeHalf = unit * 0.194;
          const ox = Math.min(1, Math.max(0, (tubeHalf + halfW - Math.abs(x)) / (halfW * 2)));
          clear = 1 - 0.75 * ox;
        }
        const dim = hl[i] < 0 ? 1 + hl[i] * 0.45 : 1;

        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        el.style.opacity = String(enter * clear * dim * (0.6 + 0.4 * d01));
        // hovered orb (and its label) always sits on top
        el.style.zIndex = hovered.current === i ? "6" : depth > 0 ? "4" : "1";
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [product.id, reducedMotion]);

  return (
    <div ref={stageRef} className={styles.stage}>
      <div className={styles.aura} aria-hidden="true">
        <span className={styles.auraCore} />
        <span className={styles.auraSheen} />
      </div>

      <div ref={(el) => void (lineRefs.current[0] = el)} className={`${styles.orbitLine} ${styles.orbitBack}`} aria-hidden="true">
        <svg viewBox="-100 -100 200 200" preserveAspectRatio="none">
          <path d="M -99 0 A 99 99 0 0 1 99 0" />
        </svg>
      </div>

      {/* docked tube: hidden until the flying copy lands (ProductFlight toggles visibility) */}
      <div className={styles.slot} data-detail-product="">
        <div className={styles.slotFloat}>
          <Image
            src={product.image}
            alt={`Kiss My Body ${product.name} Perfume Body Lotion`}
            width={513}
            height={1323}
            sizes="(max-width: 767px) 40vw, 20vw"
            className={styles.slotImg}
          />
          <span className={styles.slotShadow} aria-hidden="true" />
        </div>
      </div>

      <div ref={(el) => void (lineRefs.current[1] = el)} className={`${styles.orbitLine} ${styles.orbitFront}`} aria-hidden="true">
        <svg viewBox="-100 -100 200 200" preserveAspectRatio="none">
          <path d="M -99 0 A 99 99 0 0 0 99 0" />
        </svg>
      </div>

      <ul className={styles.chips} aria-label="Key actives">
        {lotionNutrients.map((nu, i) => (
          <li
            key={nu.name}
            ref={(el) => void (chipRefs.current[i] = el)}
            className={styles.chip}
            tabIndex={0}
            aria-label={`${nu.name}: ${nu.benefit}`}
            onMouseEnter={() => (hovered.current = i)}
            onMouseLeave={() => (hovered.current = null)}
            onFocus={() => (hovered.current = i)}
            onBlur={() => (hovered.current = null)}
          >
            <span className={styles.chipIcon}>
              <Icon name={nu.icon} />
            </span>
            <span className={styles.chipText} aria-hidden="true">
              <span className={styles.chipName}>{nu.name}</span>
              <span className={styles.chipBenefit}>{nu.benefit}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
