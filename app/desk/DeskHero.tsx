"use client";

import {
  BookOpen,
  ChevronDown,
  DoorOpen,
  FoldVertical,
  Gauge,
  Images,
  Download,
  Mail,
  Move3d,
  Power,
  Scissors,
  Thermometer,
  UnfoldVertical,
  Undo2,
  Wind,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "../asset";
import { MediaGallery } from "../components/MediaGallery";
import { projects } from "../projects";
import { story } from "./story";
import { thermalGradient } from "./modelSpec";
import "./desk.css";

// The 3D scene only runs in the browser, so it's loaded there (and split out of the page's main bundle).
const Scene = dynamic(() => import("./Scene"), { ssr: false });

type Mode = "intro" | "zooming" | "holo" | "inspect";
const FADE_MS = 450;
// the name and focus above the monitor; a few letters of each light up in turn (index -> animation delay, seconds)
const NAME = "Shourya Baranwal";
const NAME_LIT: Record<number, number> = { 0: 0, 4: 2.3, 8: 1.1, 13: 3.4 };
const ROLE = "Mechanical Engineering · Automotive & Mechatronics";
const ROLE_LIT: Record<number, number> = {
  0: 1.5,
  1: 0.7,
  3: 3.0,
  5: 0.3,
  7: 2.5,
  9: 1.7,
  11: 0.3,
  13: 2.3,
  15: 0.2,
  17: 2.0,
  19: 0.3,
  20: 0.4,
  21: 2.0,
  25: 3.8,
  27: 0.6,
  29: 1.0,
  30: 2.9,
  31: 4.4,
  33: 2.7,
  39: 1.8,
  40: 4.5,
  41: 0.2,
  43: 3.9,
  45: 1.3,
  47: 0.7,
  49: 0.5,
};

function LitText({ text, lit }: { text: string; lit: Record<number, number> }) {
  return [...text].map((c, i) => (
    <span
      key={i}
      aria-hidden
      className={i in lit ? "is-lit" : undefined}
      style={
        i in lit ? ({ "--d": `${lit[i]}s` } as React.CSSProperties) : undefined
      }
    >
      {c}
    </span>
  ));
}

// the projects the hologram cycles through (every project is still listed under Selected Work)
const onDesk = projects.filter((p) => p.hologram !== false);
// a hologram project's place in the full list, where its card is
const cardOf = (i: number) => projects.indexOf(onDesk[i]);

// Opens a project's case study in the "Selected Work" section below (ProjectCard listens for this).
export function openProject(i: number) {
  window.dispatchEvent(new CustomEvent("open-project", { detail: i }));
  document
    .getElementById(`project-${i}`)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function DeskHero() {
  const [mode, setMode] = useState<Mode>("intro");
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReducedMotion(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  const n = onDesk.length;
  const step = useCallback(
    (d: number) => setIndex((i) => (i + d + n) % n),
    [n],
  );
  const back = useCallback(() => setMode("intro"), []);

  // switching between the hologram and the inspect view: fade to black, swap while it's dark, fade back in
  const [fade, setFade] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [drawersOpen, setDrawersOpen] = useState<boolean[]>([]);
  const [driving, setDriving] = useState(false);
  useEffect(() => {
    story.testDrive = driving;
  }, [driving]);
  const [exploded, setExploded] = useState(false);
  const [gallery, setGallery] = useState<number | null>(null); // the gallery, open at this item
  // section view: on, the axis it cuts across, and where along it (0..1); thermal view
  const [section, setSection] = useState<{ on: boolean; axis: "x" | "y" | "z"; at: number }>({ on: false, axis: "z", at: 0.5 });
  const [thermal, setThermal] = useState(false);
  const [airflow, setAirflow] = useState(false); // the airflow view (never with the thermal view, nor exploded)
  useEffect(() => {
    story.section = section; // InspectStage moves the cutting plane to this every frame
  }, [section]);
  useEffect(() => {
    story.thermal = thermal;
  }, [thermal]);
  useEffect(() => {
    story.airflow = airflow;
  }, [airflow]);
  useEffect(() => {
    story.exploded = exploded; // InspectStage spreads the parts toward this every frame
  }, [exploded]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const fadeTo = useCallback((next: Mode) => {
    setFade(true);
    timers.current.push(
      window.setTimeout(() => {
        story.inspecting = next === "inspect";
        story.doorTarget = 0;
        setDoorOpen(false);
        story.drawerOpen = [];
        setDrawersOpen([]);
        setDriving(false);
        setExploded(false);
        setSection((s) => ({ ...s, on: false, at: 0.5 }));
        setThermal(false);
        setAirflow(false);
        setMode(next);
        timers.current.push(window.setTimeout(() => setFade(false), 120));
      }, FADE_MS),
    );
  }, []);
  // selecting a project: inspect its 3D model if it has one, otherwise open its case study
  const select = useCallback(
    (i: number) => (onDesk[i].model ? fadeTo("inspect") : openProject(cardOf(i))),
    [fadeTo],
  );
  const toggleDrawer = (i: number) =>
    setDrawersOpen((open) => {
      const next = [...open];
      next[i] = !next[i];
      return next;
    });
  useEffect(() => {
    story.drawerOpen = drawersOpen; // InspectStage slides the drawers toward this every frame
  }, [drawersOpen]);
  const toggleDoor = () => {
    story.doorTarget = doorOpen ? 0 : 1;
    setDoorOpen(!doorOpen);
  };

  // keyboard: arrows cycle, Enter opens, Escape goes back a step
  useEffect(() => {
    if (mode !== "holo" && mode !== "inspect") return;
    const onKey = (e: KeyboardEvent) => {
      if (mode === "inspect") {
        if (e.key !== "Escape") return;
        fadeTo("holo");
      } else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Escape") back();
      else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement))
        select(index);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, index, step, back, select, fadeTo]);

  const p = onDesk[index];
  const on = mode === "intro" ? 0 : -1; // tab order: screen controls only while they're showing
  return (
    <section className="desk-hero" aria-label="Shourya's workbench">
      <div className="desk-canvas">
        <Scene
          projects={onDesk}
          index={index}
          zoomed={mode !== "intro"}
          reducedMotion={reducedMotion}
          onArrive={() => setMode((m) => (m === "zooming" ? "holo" : m))}
          onSelect={select}
          onStep={step}
          inspect={mode === "inspect" ? p : null}
        />
      </div>

      {/* intro: who this is, quietly, in the empty space above the monitor */}
      <div
        className={`desk-intro ${mode === "intro" ? "is-on" : ""}`}
        aria-hidden={mode !== "intro"}
      >
        <h1 aria-label={NAME}>
          <LitText text={NAME} lit={NAME_LIT} />
        </h1>
        <p aria-label={ROLE}>
          <LitText text={ROLE} lit={ROLE_LIT} />
        </p>
      </div>

      {/* the monitor's screen: Monitor.tsx pins this layer onto it every frame */}
      <div
        ref={(el) => {
          story.screenEl = el;
        }}
        className={`desk-screen ${mode === "intro" ? "is-on" : ""}`}
        aria-hidden={mode !== "intro"}
      >
        <div className="desk-screen-center">
          <button
            className="desk-power"
            type="button"
            onClick={() => setMode("zooming")}
            tabIndex={on}
            aria-describedby="desk-hint"
          >
            <Power strokeWidth={2.2} aria-hidden />
            <span className="sr-only">Power on the hologram</span>
          </button>
          <p className="desk-hint" id="desk-hint">
            Powers on the hologram to show my projects
          </p>
        </div>
        <div className="desk-screen-links">
          <a
            className="desk-link"
            href={asset("Shourya Baranwal.pdf")}
            download="Shourya Baranwal.pdf"
            tabIndex={on}
          >
            <Download aria-hidden /> Resume
          </a>
          <a className="desk-link" href="#contact" tabIndex={on}>
            <Mail aria-hidden /> Let&apos;s connect
          </a>
        </div>
      </div>
      <a
        className={`desk-scroll ${mode === "intro" ? "is-on" : ""}`}
        href="#about"
        tabIndex={mode === "intro" ? 0 : -1}
      >
        Or scroll for the full portfolio <ChevronDown size={14} />
      </a>

      {/* hologram controls */}
      <div
        className={`desk-controls ${mode === "holo" ? "is-on" : ""}`}
        aria-hidden={mode !== "holo"}
      >
        <button
          className="desk-back"
          type="button"
          onClick={back}
          tabIndex={mode === "holo" ? 0 : -1}
        >
          <Undo2 size={15} /> Back to desk <kbd>Esc</kbd>
        </button>
        {/* the hologram itself carries the title and the arrows; this announces the project for screen readers */}
        <p className="sr-only" aria-live="polite">
          Project {index + 1} of {n}: {p.title}. Arrow keys switch projects, Enter opens it.
        </p>
      </div>

      {/* inspect view: part tabs (placed over their parts by InspectStage) and controls */}
      {mode === "inspect" && p.model && (
        <div className="inspect-ui">
          <div className="inspect-tabs">
            {p.model.parts.map((part, i) => (
              <div
                key={part.title}
                ref={(el) => {
                  story.tabEls[i] = el;
                }}
                className="inspect-tab"
                style={{ visibility: "hidden" }}
              >
                <button
                  type="button"
                  className="inspect-tab-square"
                  aria-label={part.title}
                  aria-describedby={`part-${i}`}
                  onMouseEnter={() => (story.hoverPart = i)}
                  onMouseLeave={() => (story.hoverPart = -1)}
                  onFocus={() => (story.hoverPart = i)}
                  onBlur={() => (story.hoverPart = -1)}
                />
                <div
                  className="inspect-tab-card"
                  id={`part-${i}`}
                  role="tooltip"
                >
                  <strong>{part.title}</strong>
                  <p>{part.body}</p>
                </div>
              </div>
            ))}
          </div>
          {/* openable drawers (the drawer tower): round amber markers on the handles, set apart from the part tabs */}
          <div className="inspect-tabs">
            {p.model.drawers?.map((d, i) => (
              <div
                key={d.node}
                ref={(el) => {
                  story.drawerEls[i] = el;
                }}
                className={`inspect-drawer ${drawersOpen[i] ? "is-open" : ""}`}
                style={{ visibility: "hidden" }}
              >
                <button
                  type="button"
                  className="inspect-drawer-pull"
                  aria-pressed={!!drawersOpen[i]}
                  aria-label={`${drawersOpen[i] ? "Close" : "Open"} the ${d.label} drawer`}
                  onClick={() => toggleDrawer(i)}
                />
                <span className="inspect-drawer-label" aria-hidden>
                  {d.label}
                  <em>{drawersOpen[i] ? "Click to close" : "Click to open"}</em>
                </span>
              </div>
            ))}
          </div>
          <button
            className="desk-back"
            type="button"
            onClick={() => fadeTo("holo")}
          >
            <Undo2 size={15} /> Back to hologram <kbd>Esc</kbd>
          </button>
          <div className="inspect-head">
            <span className="desk-count">
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(n).padStart(2, "0")} · {p.rev}
            </span>
            <h2>{p.title}</h2>
          </div>
          <div className="inspect-side">
          {/* section view: which way to cut, and a slider to move the cut through the model */}
          {p.model.section && section.on && (
            <div className="inspect-panel inspect-section" role="group" aria-label="Section view">
              <span className="inspect-panel-title">
                <Scissors size={13} aria-hidden /> Section view
              </span>
              <div className="inspect-axes">
                {(
                  [
                    ["z", "Front to back"],
                    ["y", "Top to bottom"],
                    ["x", "Side to side"],
                  ] as const
                ).map(([axis, label]) => (
                  <button
                    key={axis}
                    type="button"
                    aria-pressed={section.axis === axis}
                    onClick={() => setSection((s) => ({ ...s, axis }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="inspect-slider">
                <span>Cut position</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.005}
                  value={section.at}
                  onChange={(e) => setSection((s) => ({ ...s, at: +e.target.value }))}
                />
              </label>
            </div>
          )}
          {/* airflow view: what the colours mean, and where the picture comes from */}
          {p.model.airflow && airflow && (
            <div className="inspect-panel inspect-thermal" role="note" aria-label="Airflow view colour scale">
              <span className="inspect-panel-title">
                <Wind size={13} aria-hidden /> Airflow view
              </span>
              <div className="thermal-scale" style={{ background: `linear-gradient(90deg, ${thermalGradient})` }} />
              <div className="thermal-ticks">
                <span>Slow</span>
                <span>Fast</span>
              </div>
              <p className="thermal-note">{p.model.airflow.note}</p>
            </div>
          )}
          {/* thermal view: the colour scale, and where the colours come from */}
          {p.model.thermal && thermal && (
            <div className="inspect-panel inspect-thermal" role="note" aria-label="Thermal view colour scale">
              <span className="inspect-panel-title">
                <Thermometer size={13} aria-hidden /> Thermal view
              </span>
              <div className="thermal-scale" style={{ background: `linear-gradient(90deg, ${thermalGradient})` }} />
              <div className="thermal-ticks">
                <span>
                  {p.model.thermal.min}
                  {p.model.thermal.unit}
                </span>
                <span>
                  {p.model.thermal.max}
                  {p.model.thermal.unit}
                </span>
              </div>
              <p className="thermal-note">{p.model.thermal.note}</p>
            </div>
          )}
          </div>
          {/* the report's figures, beside the model; each opens in the gallery */}
          {p.model.figures && p.media && (
            <div className="inspect-figures" aria-label="Figures from the report">
              <span className="inspect-panel-title">
                <Images size={13} aria-hidden /> From the report
              </span>
              {p.media.map((m, i) =>
                m.video ? null : (
                  <button key={m.src} type="button" onClick={() => setGallery(i)} aria-label={`Open figure: ${m.caption}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a static export can't optimise images */}
                    <img src={asset(m.src)} alt="" loading="lazy" />
                  </button>
                ),
              )}
            </div>
          )}
          <div className="inspect-bar">
            <span className="inspect-hint">
              <Move3d size={15} aria-hidden /> Drag to orbit · scroll to zoom ·
              right-drag to pan · hover a square for details
            </span>
            {p.model.hinge && (
              <button
                className="btn btn-primary inspect-door"
                type="button"
                onClick={toggleDoor}
              >
                <DoorOpen size={14} />{" "}
                {doorOpen ? "Close the door" : "Open the door"}
              </button>
            )}
            {p.model.testDrive && (
              <button
                className="btn btn-primary inspect-door"
                type="button"
                aria-pressed={driving}
                onClick={() => setDriving((d) => !d)}
              >
                <Gauge size={14} /> {driving ? "End test drive" : "Test drive"}
              </button>
            )}
            {p.model.explode && (
              <button
                className="btn btn-primary inspect-door"
                type="button"
                aria-pressed={exploded}
                onClick={() => {
                  setExploded((x) => !x);
                  setAirflow(false);
                }}
              >
                {exploded ? <FoldVertical size={14} /> : <UnfoldVertical size={14} />}{" "}
                {exploded ? "Collapse" : "Exploded view"}
              </button>
            )}
            {p.model.section && (
              <button
                className="btn btn-primary inspect-door"
                type="button"
                aria-pressed={section.on}
                onClick={() => setSection((s) => ({ ...s, on: !s.on }))}
              >
                <Scissors size={14} /> {section.on ? "End section view" : "Section view"}
              </button>
            )}
            {p.model.thermal && (
              <button
                className={`btn btn-primary inspect-door ${thermal ? "is-thermal" : ""}`}
                type="button"
                aria-pressed={thermal}
                onClick={() => {
                  setThermal((t) => !t);
                  setAirflow(false);
                }}
              >
                <Thermometer size={14} /> {thermal ? "Normal view" : "Thermal view"}
              </button>
            )}
            {p.model.airflow && (
              <button
                className={`btn btn-primary inspect-door ${airflow ? "is-airflow" : ""}`}
                type="button"
                aria-pressed={airflow}
                onClick={() => {
                  setAirflow((a) => !a);
                  setThermal(false);
                  setExploded(false);
                }}
              >
                <Wind size={14} /> {airflow ? "Normal view" : "Airflow view"}
              </button>
            )}
            {p.media && (
              <button className="btn btn-ghost inspect-case" type="button" onClick={() => setGallery(0)}>
                <Images size={14} /> Photos &amp; videos
              </button>
            )}
            <button
              className="btn btn-ghost inspect-case"
              type="button"
              onClick={() => openProject(cardOf(index))}
            >
              <BookOpen size={14} /> Full case study
            </button>
          </div>
        </div>
      )}
      {gallery !== null && p.media && <MediaGallery items={p.media} title={p.title} start={gallery} onClose={() => setGallery(null)} />}
      <div className={`desk-fade ${fade ? "is-on" : ""}`} aria-hidden />
    </section>
  );
}
