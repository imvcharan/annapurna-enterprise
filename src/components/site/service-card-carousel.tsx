"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./service-card-carousel.module.css";

type ServiceCard = {
  number: string;
  title: string;
  description: string;
};

type ServiceCardCarouselProps = {
  services: ServiceCard[];
};

function ArrowIcon({ previous = false }: { previous?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 20 20"
      data-direction={previous ? "previous" : "next"}
    >
      <path d="M4 10h12M10 4l6 6-6 6" />
    </svg>
  );
}

export default function ServiceCardCarousel({
  services,
}: ServiceCardCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canGoPrevious, setCanGoPrevious] = useState(false);
  const [canGoNext, setCanGoNext] = useState(services.length > 3);
  const [visibleRange, setVisibleRange] = useState({
    start: 1,
    end: Math.min(3, services.length),
  });

  const updatePosition = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const maxScroll = viewport.scrollWidth - viewport.clientWidth;
    setCanGoPrevious(viewport.scrollLeft > 1);
    setCanGoNext(viewport.scrollLeft < maxScroll - 1);

    const viewportBounds = viewport.getBoundingClientRect();
    const visibleIndexes = Array.from(
      viewport.querySelectorAll<HTMLElement>("[data-service-card]"),
    )
      .map((card, index) => {
        const bounds = card.getBoundingClientRect();
        return bounds.left < viewportBounds.right && bounds.right > viewportBounds.left
          ? index
          : -1;
      })
      .filter((index) => index >= 0);

    if (visibleIndexes.length > 0) {
      const nextRange = {
        start: visibleIndexes[0] + 1,
        end: visibleIndexes[visibleIndexes.length - 1] + 1,
      };
      setVisibleRange((currentRange) =>
        currentRange.start === nextRange.start &&
        currentRange.end === nextRange.end
          ? currentRange
          : nextRange,
      );
    }
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    updatePosition();
    const resizeObserver = new ResizeObserver(updatePosition);
    resizeObserver.observe(viewport);
    return () => resizeObserver.disconnect();
  }, [updatePosition]);

  function move(direction: -1 | 1) {
    const viewport = viewportRef.current;
    const firstCard = viewport?.querySelector<HTMLElement>(
      "[data-service-card]",
    );
    const track = viewport?.firstElementChild;
    if (!viewport || !firstCard || !track) return;

    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "instant"
      : "smooth";

    viewport.scrollBy({
      left: (firstCard.getBoundingClientRect().width + gap) * direction,
      behavior,
    });
  }

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-label="Service solutions"
      aria-roledescription="carousel"
    >
      <div
        className={styles.viewport}
        ref={viewportRef}
        onScroll={updatePosition}
      >
        <div className={styles.track}>
          {services.map((service) => (
            <article
              className={styles.card}
              data-service-card
              key={service.number}
            >
              <div className={styles.cardTop}>
                <span className={styles.number}>{service.number}</span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <span className={styles.range} aria-live="polite" aria-atomic="true">
          {String(visibleRange.start).padStart(2, "0")}
          <span aria-hidden="true">–</span>
          {String(visibleRange.end).padStart(2, "0")}
          <span aria-hidden="true"> / </span>
          {String(services.length).padStart(2, "0")}
        </span>
        <div className={styles.arrows}>
          <button
            type="button"
            aria-label="Previous service cards"
            disabled={!canGoPrevious}
            onClick={() => move(-1)}
          >
            <ArrowIcon previous />
          </button>
          <button
            type="button"
            aria-label="Next service cards"
            disabled={!canGoNext}
            onClick={() => move(1)}
          >
            <ArrowIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
