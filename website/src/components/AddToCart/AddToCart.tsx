"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./AddToCart.module.css";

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

type Props = {
  name: string;
  quantity?: number;
  className?: string;
};

/* No cart yet: plays a confirmation micro-interaction only. Wire real cart logic into onAdd later. */
export default function AddToCartButton({ name, quantity = 1, className }: Props) {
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
      <button type="button" className={`${styles.ctaPrimary} ${className ?? ""}`} data-added={added} onClick={onAdd}>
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
        {added ? `${quantity > 1 ? `${quantity} × ` : ""}${name} added to cart` : ""}
      </span>
    </>
  );
}
