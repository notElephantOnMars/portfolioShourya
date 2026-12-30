import type { DrawerContents } from "./drawerContents";

// How a project's 3D model is shown: on the hologram (spinning) and in the inspect view (fly around, part tabs).
export type ModelPart = {
  match: string[]; // node-name prefixes (as exported from CAD) that make up this part
  title: string;
  body: string;
  around?: number; // for parts centred on a shaft: put the tab on the part's rim, this many degrees round from the front
  pin?: [number, number, number]; // or put the tab here, as fractions (0..1) of the part's bounds along X, Y and Z
};

// A drawer that slides open in the inspect view, with parts inside (see drawerContents.ts).
export type ModelDrawer = {
  node: string; // the drawer's node name, exactly
  contents: DrawerContents;
  label: string;
};

export type ProjectModel = {
  file: string; // in public/models/
  upZ?: boolean; // Onshape exports are Z-up; SolidWorks exports are Y-up
  focus?: string[]; // parts the inspect camera frames first (default: the whole model)
  ghost?: string[]; // parts drawn faint in the inspect view, for context
  hinge?: boolean; // the solar car door: animate slide-out then 30° lift
  parts: ModelPart[];
  drawers?: ModelDrawer[];
  testDrive?: TestDrive;
  explode?: Explode; // an "Exploded view" button in the inspect view
  section?: boolean; // a "Section view" button: a cutting plane that can be slid through the model along any axis
  airflow?: Airflow; // an "Airflow view" button: animated streamlines of the air moving through the model
  thermal?: Thermal; // a "Thermal view" button: colours every part by an approximate temperature field
  figures?: boolean; // show the project's photos (its media) as a strip of thumbnails beside the model
};

// Thermal view: a temperature (in `unit`) for every point of the model, from blue at `min` to red at `max`. Points are
// placed as fractions (0..1) of the assembly's resting bounds: u left to right (X), v bottom to top (Y). The temperature
// starts at `base`, rises by `warm` above v = `above` (blending in over `blend`), leans by `tilt` from left to right,
// and adds a bump for each hot spot (centre, radius and height above the rest; up to 4). Each point is coloured from
// where it sits with the model at rest, so a part keeps its colours as it moves (exploded view). It's an illustration of a simulation result, not
// the result itself: `note` says where it's from.
export type Thermal = {
  min: number;
  max: number;
  unit: string;
  base: number;
  warm: number;
  above: number;
  blend: number;
  tilt: number;
  spots: { u: number; v: number; r: number; rise: number }[];
  note: string;
};

// Exploded view: the assembly's parts spread apart along one axis (the shaft, for a gearbox), each layer of parts in
// the order they stack. Parts sitting at the same height (a ring of pins) form one layer and move together.
export type Explode = {
  axis?: "x" | "y" | "z"; // in the stood-up model (Y is up); default: the assembly's thinnest dimension
  parts?: string[]; // node-name prefixes of the parts that move; default: every part of the assembly
  layers?: string[][]; // or the layers themselves, bottom to top along the axis, each a list of node-name prefixes
  spread?: number; // gap between layers, as a fraction of the assembly's size along the axis (default 0.6)
};

// The delivery robot's test drive: the fork (and the payload on it) tips up about the servo shafts, the payload slides
// down the fork until it meets the body, and the wheels spin in place.
export type TestDrive = {
  lift: string[]; // node names, exactly: what tips up (the fork and the payload)
  payload: string; // node name, exactly: what slides down the tipped fork
  servos: string; // node-name prefix of the two lift servos; their shafts set the pivot
  wheels: string; // node-name prefix of each wheel (with its tyre)
};

// Airflow view: where the air comes in, where it leaves, and the cells it flows between, all in the model file's own
// coordinates. The cells (the parts named `cells`) lie along Z in diagonal columns (the same x + slope * y); the air
// rises up the channels between the columns. `box` is the inside of the casing, `chamber` the height of the air
// chamber under the modules, `modules` the height the cells span, `channelZ` the depth between the module plates.
// `fast` speeds up the channels near the given x + slope * y. `note` says where it's from.
export type Airflow = {
  inlets: { at: [number, number, number]; dir: [number, number, number]; r: number }[];
  outlets: { at: [number, number, number]; r: number }[]; // fans on top, blowing upward
  cells: string;
  slope: number;
  box: { x: [number, number]; z: [number, number] };
  chamber: [number, number];
  modules: [number, number];
  channelZ: [number, number];
  fast: { channel: number; boost: number }[];
  note: string;
};

// the thermal view's colours, blue to red like the simulation's legend (shared by the model and its colour scale)
export const THERMAL_STOPS = ["#1a1ad6", "#1f7bff", "#12c8d8", "#2ee05a", "#d8e62a", "#ff9a1a", "#e8160f"];
export const thermalGradient = THERMAL_STOPS.join(", ");
