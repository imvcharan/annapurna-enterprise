"use client";

import { useState } from "react";
import styles from "./testimonial-carousel.module.css";

type Testimonial = {
  quote: string;
  name: string;
};

type TestimonialCarouselProps = {
  testimonials: Testimonial[];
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

export default function TestimonialCarousel({
  testimonials,
}: TestimonialCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const testimonial = testimonials[activeIndex];

  function showTestimonial(index: number) {
    setActiveIndex((index + testimonials.length) % testimonials.length);
  }

  return (
    <div
      className={styles.carousel}
      role="group"
      aria-label="Partner testimonials"
      aria-roledescription="carousel"
    >
      <figure
        className={styles.quote}
        aria-live="polite"
        aria-atomic="true"
        key={testimonial.name}
      >
        <span className={styles.quoteMark} aria-hidden="true">
          &ldquo;
        </span>
        <blockquote>{testimonial.quote}</blockquote>
        <figcaption>{testimonial.name}</figcaption>
      </figure>

      <div className={styles.carouselControls}>
        <span className={styles.slideCount}>
          {String(activeIndex + 1).padStart(2, "0")}
          <span aria-hidden="true"> / </span>
          {String(testimonials.length).padStart(2, "0")}
        </span>
        <div className={styles.arrowControls}>
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => showTestimonial(activeIndex - 1)}
          >
            <ArrowIcon previous />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => showTestimonial(activeIndex + 1)}
          >
            <ArrowIcon />
          </button>
        </div>
      </div>

      <div className={styles.dots} aria-label="Choose a testimonial">
        {testimonials.map((item, index) => (
          <button
            type="button"
            aria-label={`Show testimonial from ${item.name}`}
            aria-current={index === activeIndex ? "true" : undefined}
            data-active={index === activeIndex}
            key={item.name}
            onClick={() => showTestimonial(index)}
          />
        ))}
      </div>
    </div>
  );
}
