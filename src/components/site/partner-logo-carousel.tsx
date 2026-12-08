"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./partner-logo-carousel.module.css";

const partnerOrganizations = [
  { logo: "/images/partners/cropped/1.webp", name: "Habitat for Humanity" },
  { logo: "/images/partners/cropped/2.webp", name: "Aahwahan Foundation" },
  { logo: "/images/partners/cropped/3.webp", name: "Feeding India" },
  { logo: "/images/partners/cropped/5.webp", name: "United Way Mumbai" },
  { logo: "/images/partners/cropped/6.webp", name: "Americares" },
  { logo: "/images/partners/cropped/7.webp", name: "Indo-Global Social Service Society" },
  { logo: "/images/partners/cropped/8.webp", name: "Doctors Without Borders" },
  { logo: "/images/partners/cropped/9.webp", name: "Sevalaya" },
  { logo: "/images/partners/cropped/adra-india.webp", name: "ADRA INDIA" },
  { logo: "/images/partners/cropped/united-way-bengaluru.webp", name: "United Way Bengaluru" },
  { logo: "/images/partners/cropped/rise-against-hunger-india.webp", name: "Rise Against Hunger India" },
  { logo: "/images/partners/cropped/sarada-education-society.webp", name: "SARADA Education Society" },
  { logo: "/images/partners/cropped/harmony-house.webp", name: "Harmony House" },
  { logo: "/images/partners/cropped/swami-vivekananda-medical-mission.jpeg", name: "Swami Vivekananda Medical Mission" },
  { logo: "/images/partners/cropped/iom.jpeg", name: "IOM" },
  { logo: "/images/partners/cropped/operation-agape.jpeg", name: "Operation Agape" },
  { logo: "/images/partners/cropped/goonj.jpeg", name: "Goonj" },
  { logo: "/images/partners/cropped/goodera.jpeg", name: "Goodera" },
];

export default function PartnerLogoCarousel() {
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
              {partnerOrganizations.map((partner) => (
                <li className={styles.logoItem} key={partner.name}>
                  {partner.logo ? (
                    <Image
                      className={`${styles.logo} ${
                        partner.name === "Harmony House" ? styles.harmonyLogo : ""
                      }`}
                      src={partner.logo}
                      alt={copy === 0 ? partner.name : ""}
                      fill
                      sizes="(max-width: 760px) 176px, 224px"
                      unoptimized
                    />
                  ) : (
                    <span
                      className={styles.partnerName}
                      aria-label={copy === 0 ? partner.name : undefined}
                    >
                      {partner.name}
                    </span>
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
