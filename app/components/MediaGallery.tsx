"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { asset } from "../asset";

// A photo or video from the build, shown in a project's gallery (files in public/).
export type MediaItem = { src: string; caption: string; video?: boolean };

// A full-screen gallery: the current photo or video large, captioned, with a strip of thumbnails below.
// Arrow keys step through it and Escape closes it. Its keys are caught before the page's own (the hologram uses the
// same ones), and it's drawn on <body> so nothing on the page can clip it.
export function MediaGallery({ items, title, onClose, start = 0 }: { items: MediaItem[]; title: string; onClose: () => void; start?: number }) {
  const [i, setI] = useState(start);
  const n = items.length;
  const step = (d: number) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") setI((x) => (x + 1) % n);
      else if (e.key === "ArrowLeft") setI((x) => (x - 1 + n) % n);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", onKey, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = overflow;
    };
  }, [n, onClose]);

  const item = items[i];
  return createPortal(
    <div className="gallery" role="dialog" aria-modal="true" aria-label={`${title}: photos and videos`} data-lenis-prevent onClick={onClose}>
      <div className="gallery-inner" onClick={(e) => e.stopPropagation()}>
        <div className="gallery-head">
          <span className="gallery-count">
            {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <h2>{title}</h2>
          <button type="button" className="gallery-close" onClick={onClose} aria-label="Close" autoFocus>
            <X size={18} />
          </button>
        </div>
        <div className="gallery-stage">
          <button type="button" className="gallery-arrow" onClick={() => step(-1)} aria-label="Previous">
            <ChevronLeft size={22} />
          </button>
          <figure>
            {item.video ? (
              <video key={item.src} src={asset(item.src)} autoPlay loop muted playsInline controls />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- a static export can't optimise images
              <img key={item.src} src={asset(item.src)} alt={item.caption} />
            )}
            <figcaption>{item.caption}</figcaption>
          </figure>
          <button type="button" className="gallery-arrow" onClick={() => step(1)} aria-label="Next">
            <ChevronRight size={22} />
          </button>
        </div>
        <div className="gallery-thumbs">
          {items.map((m, k) => (
            <button
              type="button"
              key={m.src}
              className={k === i ? "is-on" : undefined}
              onClick={() => setI(k)}
              aria-label={`${m.video ? "Video" : "Photo"} ${k + 1}: ${m.caption}`}
              aria-current={k === i}
            >
              {m.video ? (
                <>
                  <video src={`${asset(m.src)}#t=0.5`} muted playsInline preload="metadata" />
                  <span className="gallery-play" aria-hidden>
                    ▶
                  </span>
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- a static export can't optimise images
                <img src={asset(m.src)} alt="" loading="lazy" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
