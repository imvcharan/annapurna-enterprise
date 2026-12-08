"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import styles from "./hero-slider.module.css";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

const slides = [
  {
    image: "/images/education-kits-jpeg.webp",
    alt: "Students gathered around a learning display in a community classroom",
    category: "Education & community",
    title: "A brighter start begins with access.",
  },
  {
    image: "/images/home-hero-relief-ration-kits.webp",
    alt: "Food ration supplies prepared for community relief programs",
    category: "Relief essentials",
    title: "The right essentials, ready to move.",
  },
  {
    image: "/images/solar-products.webp",
    alt: "Solar panels and solar-powered products ready for distribution",
    category: "Solar & livelihoods",
    title: "Powering opportunity, sustainably.",
  },
  {
    image: "/images/home-hero-school-meal-distribution.webp",
    alt: "Schoolchildren receiving fruit during a community meal distribution",
    category: "Nutrition & wellbeing",
    title: "Nourishment that reaches children at school.",
  },
  {
    image: "/images/home-hero-hygiene-essentials.webp",
    alt: "Hygiene and personal-care supplies prepared for a community program",
    category: "Care & essentials",
    title: "Everyday essentials, delivered with care.",
  },
];

function subscribeToReducedMotion(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function getReducedMotionPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function ArrowIcon({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 20 20"
      className={direction === "next" ? styles.arrowNext : styles.arrowPrevious}
    >
      <path d="M4 10h12M10 4l6 6-6 6" />
    </svg>
  );
}

function PauseIcon({ paused }: { paused: boolean }) {
  return paused ? (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
      <path d="M7 4.5v11l9-5.5-9-5.5Z" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
      <path d="M6 4.5h3v11H6zM11 4.5h3v11h-3z" />
    </svg>
  );
}

export default function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionPreference,
    () => false,
  );
  const isPaused = manuallyPaused || hovering || focused || reducedMotion;

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % slides.length);
    }, 5600);

    return () => window.clearInterval(intervalId);
  }, [isPaused]);

  function showSlide(index: number) {
    setActiveIndex((index + slides.length) % slides.length);
  }

  function toggleRotation() {
    setManuallyPaused(!isPaused);
    setHovering(false);
    setFocused(false);
  }

  return (
    <div
      className={styles.slider}
      role="region"
      aria-label="Annapurna programs"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          setFocused(false);
        }
      }}
    >
      <div className={styles.frame}>
        <div className={styles.slides} aria-live="off">
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;

            return (
              <div
                className={styles.slide}
                data-active={isActive}
                key={slide.image}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${slides.length}: ${slide.category}`}
                aria-hidden={!isActive}
              >
                <Image
                  src={slide.image}
                  alt={isActive ? slide.alt : ""}
                  fill
                  loading={isActive ? "eager" : "lazy"}
                  sizes="(max-width: 760px) 100vw, 48vw"
                />
                <div className={styles.imageShade} />
                <div className={styles.slideCopy}>
                  <span>{slide.category}</span>
                  <h2>{slide.title}</h2>
                </div>
              </div>
            );
          })}
        </div>
        <div className={styles.frameRule} aria-hidden="true" />
      </div>

      <div className={styles.toolbar}>
        <div className={styles.slideStatus} aria-live="off">
          <span>
            {String(activeIndex + 1).padStart(2, "0")}
            <span className={styles.statusDivider}>/</span>
            {String(slides.length).padStart(2, "0")}
          </span>
          <span className={styles.progressTrack} aria-hidden="true">
            <span
              className={styles.progressFill}
              data-active={isPaused ? "false" : "true"}
              key={activeIndex}
            />
          </span>
          <span className={styles.statusLabel}>Stories from the field</span>
        </div>

        <div className={styles.controls} aria-label="Slideshow controls">
          <button
            className={styles.controlButton}
            type="button"
            aria-label="Previous slide"
            onClick={() => showSlide(activeIndex - 1)}
          >
            <ArrowIcon direction="previous" />
          </button>
          <div className={styles.dots} aria-label="Choose a slide">
            {slides.map((slide, index) => (
              <button
                className={styles.dot}
                data-active={index === activeIndex}
                type="button"
                key={slide.image}
                aria-label={`Show slide ${index + 1}: ${slide.category}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => showSlide(index)}
              />
            ))}
          </div>
          <button
            className={styles.controlButton}
            type="button"
            aria-label="Next slide"
            onClick={() => showSlide(activeIndex + 1)}
          >
            <ArrowIcon direction="next" />
          </button>
          <button
            className={`${styles.controlButton} ${styles.playPause}`}
            type="button"
            aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
            aria-pressed={isPaused}
            onClick={toggleRotation}
          >
            <PauseIcon paused={isPaused} />
          </button>
        </div>
      </div>
    </div>
  );
}
