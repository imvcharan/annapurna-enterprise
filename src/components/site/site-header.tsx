"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ContactIcon from "./contact-icon";
import styles from "./site-header.module.css";

const navigation = [
  { label: "Services", href: "/services" },
  { label: "Products & kits", href: "/products" },
  { label: "CSR programmes", href: "/csr-collaboration" },
  { label: "News & stories", href: "/stories" },
  { label: "Our partners", href: "/partners" },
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
          <span className={styles.utilityMessage}>
            <svg
              aria-hidden="true"
              className={styles.utilityIcon}
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7" />
              <circle cx="7.5" cy="18" r="1.5" />
              <circle cx="17.5" cy="18" r="1.5" />
            </svg>
            <span>Your trusted supply &amp; logistics partner</span>
          </span>
          <a href="mailto:annapurnaenterprises1965@gmail.com">
            <ContactIcon className={styles.utilityIcon} name="email" />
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
              <span className={styles.brandName}>Annapurna Enterprises</span>
              <span className={styles.brandDescriptor}>Empowering Social Impact</span>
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
