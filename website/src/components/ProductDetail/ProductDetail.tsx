"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AddToCartButton from "@/components/AddToCart/AddToCart";
import { heroProducts, LOTION_SIZE, lotionClaims } from "@/data/products";
import { useReducedMotion } from "@/lib/useReducedMotion";
import DetailStage from "./DetailStage";
import Icon from "./icons";
import styles from "./ProductDetail.module.css";

type Props = {
  index: number;
  onIndexChange: (index: number) => void;
};

function QuantitySelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [dir, setDir] = useState(1);
  const set = (v: number) => {
    const next = Math.min(10, Math.max(1, v));
    if (next === value) return;
    setDir(next > value ? 1 : -1);
    onChange(next);
  };
  return (
    <div className={styles.qty} role="group" aria-label="Quantity">
      <button type="button" onClick={() => set(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
      <span className={styles.qtyValue} aria-live="polite">
        <span key={value} className={styles.qtyRoll} data-dir={dir}>
          {value}
        </span>
      </span>
      <button type="button" onClick={() => set(value + 1)} disabled={value >= 10} aria-label="Increase quantity">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8h9M8 3.5v9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

/* 2-line description with a Read more toggle; remounts (re-collapses) on scent switch */
function Description({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p id="detail-desc" className={`${styles.description} ${open ? "" : styles.descClamp}`}>
        {text}
      </p>
      <button type="button" className={styles.readMore} aria-expanded={open} aria-controls="detail-desc" onClick={() => setOpen((o) => !o)}>
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}

export default function ProductDetail({ index, onIndexChange }: Props) {
  const product = heroProducts[index];
  const reducedMotion = useReducedMotion();
  const [qty, setQty] = useState(1);
  const [inView, setInView] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);

  // reveal the info column the first time it scrolls into view
  useEffect(() => {
    const el = infoRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const sectionStyle = {
    "--accent": product.theme.accent,
    "--liquid": product.theme.liquid,
    "--detail-top": product.theme.bgBottom,
    "--detail-mid": product.theme.bgTop,
  } as React.CSSProperties;

  return (
    <section className={styles.section} style={sectionStyle} data-detail-section="" aria-labelledby="detail-title">
      <div className={styles.inner}>
        <DetailStage product={product} reducedMotion={reducedMotion} />

        <div ref={infoRef} className={styles.info} data-inview={inView || reducedMotion}>
          {/* keyed so the stagger replays when the scent is switched */}
          <div key={product.id} className={styles.infoBody}>
            <h2 id="detail-title" className={`${styles.title} ${styles.reveal}`} style={{ "--i": 0 } as React.CSSProperties}>
              {product.name}
            </h2>
            <p className={`${styles.mood} ${styles.reveal}`} style={{ "--i": 1 } as React.CSSProperties}>
              {product.mood}
            </p>
            <p className={`${styles.notes} ${styles.reveal}`} style={{ "--i": 2 } as React.CSSProperties}>
              <span className="sr-only">Scent notes: </span>
              {product.ingredients.map((g) => g.name).join(" · ")}
            </p>

            <div className={styles.reveal} style={{ "--i": 3 } as React.CSSProperties}>
              <Description text={product.description} />
            </div>

            {/* one row: price + size on the left, claim icons on the right */}
            <div className={`${styles.meta} ${styles.reveal}`} style={{ "--i": 4 } as React.CSSProperties}>
              <div className={styles.price}>
                {product.price ? (
                  <span className={styles.priceValue}>
                    {/* currency symbol set small in the body font (the display font has no ₹ glyph) */}
                    <span className={styles.currency}>{product.price.replace(/[\d.,\s]+$/, "")}</span>
                    {product.price.match(/[\d.,\s]+$/)?.[0] ?? product.price}
                  </span>
                ) : (
                  <span className={styles.priceValue}>
                    <span aria-hidden="true">—</span>
                    <span className="sr-only">Price coming soon</span>
                  </span>
                )}
                <span className={styles.priceNote}>
                  {product.price ? "" : "Price coming soon · "}
                  {LOTION_SIZE}
                </span>
              </div>
              <ul className={styles.claims} aria-label="Product claims">
                {lotionClaims.map((c) => (
                  <li key={c.label} className={styles.claim} tabIndex={0} aria-label={c.label}>
                    <Icon name={c.icon} className={styles.claimIcon} />
                    <span className={styles.claimTip} aria-hidden="true">
                      {c.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={`${styles.scent} ${styles.reveal}`} style={{ "--i": 5 } as React.CSSProperties}>
              <span className={styles.label}>Scent</span>
              <div className={styles.dots} role="radiogroup" aria-label="Choose a scent">
                {heroProducts.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={i === index}
                    aria-label={p.name}
                    className={styles.dot}
                    data-active={i === index}
                    style={{ "--dot-a": p.theme.accent, "--dot-b": p.theme.liquid } as React.CSSProperties}
                    onClick={() => onIndexChange(i)}
                  >
                    <span className={styles.dotTip}>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={`${styles.buyRow} ${styles.reveal}`} style={{ "--i": 6 } as React.CSSProperties}>
              <QuantitySelector value={qty} onChange={setQty} />
              <AddToCartButton name={product.name} quantity={qty} className={styles.addBtn} />
              <Link href={product.href} className={styles.buyNow}>
                <span>Buy now</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
