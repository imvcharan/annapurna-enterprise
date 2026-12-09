"use client";

import Image from "next/image";
import { useState } from "react";
import type { PartnerLogo } from "@/lib/partner-data";
import styles from "./partner-logo-carousel.module.css";

export default function PartnerLogoCarousel({
  partners,
}: {
  partners: PartnerLogo[];
}) {
  const [paused, setPaused] = useState(false);

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-label="Partner organization logos"
      aria-roledescription="carousel"
      aria-live="off"
      onFocusCapture={() => setPaused(true)}
    >
      <div className={styles.viewport}>
        <div className={styles.track} data-paused={paused}>
          {[0, 1].map((copy) => (
            <ul
              className={styles.logoGroup}
              aria-hidden={copy === 1}
              key={copy}
            >
              {partners.map((partner) => (
                <li
                  className={`${styles.logoItem}${
                    partner.name === "Americares India"
                      ? ` ${styles.americaresItem}`
                      : ""
                  }`}
                  key={partner.id ?? partner.name}
                >
                  {partner.websiteUrl ? (
                    <a
                      href={partner.websiteUrl}
                      rel="noreferrer"
                      tabIndex={copy === 1 ? -1 : undefined}
                      target="_blank"
                    >
                      <Image
                        className={`${styles.logo} ${
                          partner.name === "Harmony House" ? styles.harmonyLogo : ""
                        }`}
                        src={partner.logoPath}
                        alt={copy === 0 ? partner.name : ""}
                        fill
                        sizes="(max-width: 760px) 176px, 224px"
                        unoptimized
                      />
                    </a>
                  ) : (
                    <Image
                      className={`${styles.logo} ${
                        partner.name === "Harmony House" ? styles.harmonyLogo : ""
                      }`}
                      src={partner.logoPath}
                      alt={copy === 0 ? partner.name : ""}
                      fill
                      sizes="(max-width: 760px) 176px, 224px"
                      unoptimized
                    />
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div className={styles.controls}>
        <button
          className={styles.rotationButton}
          type="button"
          aria-label={paused ? "Resume logo carousel" : "Pause logo carousel"}
          aria-pressed={paused}
          onClick={() => setPaused((currentPaused) => !currentPaused)}
        >
          {paused ? (
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
              <path d="M7 4.5v11l9-5.5-9-5.5Z" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
              <path d="M6 4.5h3v11H6zM11 4.5h3v11h-3z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
