"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { navGroups } from "@/data/products";
import styles from "./Navbar.module.css";

function ChevronIcon() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={styles.chevron}>
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.userIcon}>
      <circle cx="12" cy="8.5" r="3.75" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4.75 19.5c1.2-3.3 4-5 7.25-5s6.05 1.7 7.25 5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function Navbar() {
  const [openGroup, setOpenGroup] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Close desktop dropdown on outside tap (touch devices such as iPad) and on Escape.
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenGroup(null);
        setMobileOpen(false);
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Lock page scroll behind the mobile menu.
  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header ref={navRef} className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
      <nav className={styles.nav} aria-label="Main">
        <Link href="/" className={styles.logo} aria-label="Kiss My Body — home">
          <Image src="/brand/logo.png" alt="Kiss My Body" width={412} height={265} preload />
        </Link>

        <ul className={styles.links}>
          {navGroups.map((group, i) => (
            <li
              key={group.label}
              className={styles.group}
              data-open={openGroup === i}
              onMouseLeave={() => setOpenGroup((g) => (g === i ? null : g))}
            >
              <button
                type="button"
                className={styles.trigger}
                aria-expanded={openGroup === i}
                aria-controls={`nav-menu-${i}`}
                onClick={() => setOpenGroup((g) => (g === i ? null : i))}
              >
                <span className={styles.triggerLabel} data-text={group.label}>
                  <span>{group.label}</span>
                </span>
                <ChevronIcon />
              </button>

              <div id={`nav-menu-${i}`} className={styles.dropdown}>
                <ul className={styles.dropdownInner}>
                  {group.items.map((item, j) => (
                    <li key={item.label} style={{ "--i": j } as React.CSSProperties}>
                      <Link href={item.href} className={styles.dropdownLink} onClick={() => setOpenGroup(null)}>
                        <span className={styles.dropdownIndex}>0{j + 1}</span>
                        <span className={styles.dropdownLabel}>{item.label}</span>
                        <ArrowIcon className={styles.dropdownArrow} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <Link href="#" className={styles.account} aria-label="Sign up or log in">
            <UserIcon />
            <span className={styles.tooltip} aria-hidden="true">
              Sign up / Log in
            </span>
          </Link>

          <button
            type="button"
            className={styles.burger}
            data-open={mobileOpen}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </nav>

      <div id="mobile-menu" className={styles.mobileMenu} data-open={mobileOpen} aria-hidden={!mobileOpen}>
        <ul className={styles.mobileList}>
          {navGroups.map((group, i) => (
            <li key={group.label} className={styles.mobileGroup} style={{ "--i": i } as React.CSSProperties}>
              <button
                type="button"
                className={styles.mobileTrigger}
                aria-expanded={mobileGroup === i}
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileGroup((g) => (g === i ? null : i))}
              >
                <span>{group.label}</span>
                <span className={styles.plus} data-open={mobileGroup === i} aria-hidden="true" />
              </button>
              <div className={styles.mobileSub} data-open={mobileGroup === i}>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        tabIndex={mobileOpen && mobileGroup === i ? 0 : -1}
                        onClick={() => setMobileOpen(false)}
                      >
                        {item.label}
                        <ArrowIcon className={styles.mobileArrow} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.mobileFooter} style={{ "--i": navGroups.length } as React.CSSProperties}>
          <Link href="#" className={styles.mobileCta} tabIndex={mobileOpen ? 0 : -1} onClick={() => setMobileOpen(false)}>
            <UserIcon />
            Sign up / Log in
          </Link>
          <p className={styles.mobileTagline}>Scent that starts something</p>
        </div>
      </div>
    </header>
  );
}
