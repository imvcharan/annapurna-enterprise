"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./impact-video-player.module.css";

type ImpactVideoPlayerProps = {
  src?: string;
  title?: string;
  poster?: string;
};

export default function ImpactVideoPlayer({
  src = "/videos/annapurna-about-browser.mp4",
  title = "Annapurna impact video",
  poster,
}: ImpactVideoPlayerProps) {
  const previewRef = useRef<HTMLVideoElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void preview.play().catch(() => undefined);
        } else {
          preview.pause();
        }
      },
      { threshold: 0.55 },
    );

    observer.observe(preview);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  function openVideo() {
    previewRef.current?.pause();
    setIsOpen(true);
  }

  function closeVideo() {
    setIsOpen(false);
  }

  return (
    <>
      <button
        className={styles.previewButton}
        type="button"
        aria-label={`Play ${title}`}
        onClick={openVideo}
      >
        <video
          ref={previewRef}
          className={styles.previewVideo}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <span className={styles.previewShade} aria-hidden="true" />
        <span className={styles.playButton} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="m9 7 8 5-8 5V7Z" fill="currentColor" />
          </svg>
        </span>
      </button>

      {isOpen && (
        <div
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          ref={modalRef}
          onMouseDown={(event) => {
            if (event.target === modalRef.current) closeVideo();
          }}
        >
          <div className={styles.modalContent}>
            <button
              className={styles.closeButton}
              type="button"
              aria-label="Close video"
              onClick={closeVideo}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
            <video
              className={styles.fullVideo}
              src={src}
              controls
              autoPlay
              playsInline
            />
          </div>
        </div>
      )}
    </>
  );
}
