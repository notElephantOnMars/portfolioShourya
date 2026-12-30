"use client";

import { useEffect, useState } from "react";
import { asset } from "../asset";
import type { ProjectModel } from "../desk/modelSpec";
import { MediaGallery, type MediaItem } from "./MediaGallery";

export type Project = {
  rev: string;
  video: string;
  title: string;
  summary: string;
  tags: string[];
  details: { heading: string; body: React.ReactNode }[];
  deepDive?: string;
  model?: ProjectModel;
  logo?: string; // a team logo (white on transparent, in public/), shown on the hologram card
  media?: MediaItem[]; // photos and videos from the build, opened as a gallery
  hologram?: false; // leave it off the desk's hologram; it's still listed under Selected Work
};

// A project card whose case study expands in place (the .card.open styles in globals.css).
// The hologram in the hero opens a card by sending an "open-project" event with the card's index.
export function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(false);
  const [gallery, setGallery] = useState(false);
  useEffect(() => {
    const onOpen = (e: Event) => (e as CustomEvent<number>).detail === index && setOpen(true);
    window.addEventListener("open-project", onOpen);
    return () => window.removeEventListener("open-project", onOpen);
  }, [index]);
  return (
    <article id={`project-${index}`} className={`card${open ? " open" : ""}`} style={{ scrollMarginTop: 24 }}>
      <div className="card-art">
        <span className="rev-tag">{p.rev}</span>
        <video
          src={asset(p.video)}
          autoPlay
          loop
          muted
          playsInline
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 42%", display: "block" }}
        />
      </div>
      <div className="card-body">
        <h3>{p.title}</h3>
        <p>{p.summary}</p>
        <div className="card-tags">
          {p.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <button className="card-link card-toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="toggle-text">{open ? "Hide Project" : "View case study"}</span> <span className="arrow">→</span>
        </button>
        <div className="card-details">
          <div className="detail-inner">
            {p.details.map((d) => (
              <div className="detail-block" key={d.heading}>
                <h4>{d.heading}</h4>
                <p>{d.body}</p>
              </div>
            ))}
            {p.media && (
              <button className="card-link card-toggle" type="button" onClick={() => setGallery(true)} style={{ display: "inline-flex", marginTop: 14, marginRight: 24 }}>
                <span>View photos &amp; videos</span> <span className="arrow">→</span>
              </button>
            )}
            {p.deepDive && (
              <a className="card-link" href={asset(p.deepDive)} style={{ display: "inline-flex", marginTop: 14 }}>
                <span>Full build breakdown &amp; issues log</span> <span className="arrow">→</span>
              </a>
            )}
          </div>
        </div>
      </div>
      {gallery && p.media && <MediaGallery items={p.media} title={p.title} onClose={() => setGallery(false)} />}
    </article>
  );
}
