"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import styles from "./site-header.module.css";

const navigation = [
  { label: "Services", href: "/services" },
  { label: "Products & kits", href: "/products" },
  { label: "Our partners", href: "/partners" },
  { label: "Our impact", href: "/impact" },
  { label: "About us", href: "/about-us" },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={styles.header}>
      <div className={styles.utilityBar}>
        <div className={styles.utilityInner}>
          <span>Your trusted supply &amp; logistics partner</span>
          <a href="mailto:annapurnaenterprises1965@gmail.com">
            annapurnaenterprises1965@gmail.com
          </a>
        </div>
      </div>

      <div className={styles.mainRow}>
        <div className={styles.mainInner}>
          <Link
            className={styles.brand}
            href="/"
            aria-label="Annapurna Enterprises home"
            onClick={closeMenu}
          >
            <span className={styles.logoMark}>
              <Image
                src="/annapurnaenterprises-logo.webp"
                alt=""
                width={1242}
                height={1242}
                loading="eager"
              />
            </span>
            <span className={styles.brandCopy}>
              <span className={styles.brandName}>Annapurna</span>
              <span className={styles.brandDescriptor}>
                Enterprises <span aria-hidden="true">/</span> Social impact
              </span>
            </span>
          </Link>

          <button
            className={styles.menuToggle}
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            <span />
            <span />
          </button>

          <nav
            className={styles.navigation}
            id="primary-navigation"
            aria-label="Main navigation"
            data-open={menuOpen}
          >
            {navigation.map((item) => (
              <Link
                className={styles.navLink}
                href={item.href}
                key={item.label}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            ))}
            <Link
              className={styles.headerCta}
              href="/contact"
              onClick={closeMenu}
            >
              Let&apos;s talk <span aria-hidden="true">&rarr;</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
