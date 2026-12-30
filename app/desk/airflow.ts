import * as THREE from "three";
import { THERMAL_STOPS, type Airflow } from "./modelSpec";

// The airflow view: streamlines drawn as thin glowing tubes, coloured by speed (blue slow, red fast), with pulses that
// run along them (faster where the air is faster). They're laid out from the model's own geometry, the way the
// report's velocity plot shows the air moving: in through the inlets, swirling round the chamber at the bottom, up the
// diagonal channels between the cells' columns and out through the fans on top. An illustration, not the simulation.

const LINES = 84;
const SAMPLES = 220; // points along each streamline
const TUBE = 0.0012; // tube radius, in the model's units
const SIDES = 5;
const PULSE_SPACING = 0.12; // how far apart the pulses are, in travel time
export const PULSE_RATE = 1.15; // how fast they run

// a fixed random sequence, so the streamlines come out the same every time
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Cell = { x: number; y: number; r: number };

// the cells, as circles in the X-Y plane (they lie along Z), in the model root's space
function cellCircles(root: THREE.Object3D, prefix: string): Cell[] {
  const cells: Cell[] = [];
  root.updateMatrixWorld(true);
  const toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !named(mesh, prefix)) return;
    mesh.geometry.computeBoundingBox();
    const b = mesh.geometry.boundingBox!.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld));
    cells.push({ x: (b.min.x + b.max.x) / 2, y: (b.min.y + b.max.y) / 2, r: (b.max.x - b.min.x) / 2 });
  });
  return cells;
}

const named = (o: THREE.Object3D, prefix: string) => {
  const p = prefix.replace(/ /g, "_");
  for (let n: THREE.Object3D | null = o; n; n = n.parent) if (n.name.startsWith(p) || n.name.startsWith(prefix)) return true;
  return false;
};

// the channels between the cells' diagonal columns: each column is the cells with the same x + slope * y; a channel
// runs midway between two neighbouring columns
function channels(cells: Cell[], slope: number) {
  const cs = cells.map((c) => c.x + slope * c.y).sort((a, b) => a - b);
  const cols: number[][] = [];
  for (const c of cs) {
    const last = cols.at(-1);
    if (last && c - last.at(-1)! < 0.004) last.push(c);
    else cols.push([c]);
  }
  const mid = cols.map((g) => g.reduce((s, x) => s + x, 0) / g.length);
  return mid.slice(1).map((c, i) => (c + mid[i]) / 2);
}

type Line = { points: THREE.Vector3[]; speed: number[] };

function streamlines(af: Airflow, cells: Cell[]): Line[] {
  const rand = seeded(7);
  const between = (a: number, b: number) => a + (b - a) * rand();
  const chans = channels(cells, af.slope);
  const [x0, x1] = af.box.x, [z0, z1] = af.box.z, [c0, c1] = af.chamber, [m0, m1] = af.modules;
  const xAt = (c: number, y: number) => c - af.slope * y; // a channel's centre line
  const lines: Line[] = [];
  for (let i = 0; i < LINES; i++) {
    const inlet = af.inlets[i % af.inlets.length];
    const n = new THREE.Vector3(...inlet.dir).normalize();
    const at = new THREE.Vector3(...inlet.at);
    // a spot across the inlet's opening
    const side = new THREE.Vector3(0, 1, 0).cross(n).normalize();
    const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * inlet.r * 0.8;
    const mouth = at.clone().addScaledVector(side, Math.cos(a) * rr).add(new THREE.Vector3(0, Math.sin(a) * rr, 0));
    // which channel it rises through: mostly ones near its inlet, some further off
    const weights = chans.map((c) => Math.exp(-Math.abs(xAt(c, m0) - at.x) / 0.09) + 0.05);
    let pick = rand() * weights.reduce((s, w) => s + w, 0), ch = 0;
    while ((pick -= weights[ch]) > 0 && ch < chans.length - 1) ch++;
    const c = chans[ch] + between(-0.0035, 0.0035);
    const fastness = af.fast.reduce((s, f) => s + f.boost * Math.exp(-(((chans[ch] - f.channel) / 0.025) ** 2)), 0);
    const inChannel = Math.min(1, 0.36 + fastness + between(-0.05, 0.08));
    // the fan it leaves by: the nearest to the top of its channel
    const top = xAt(c, m1);
    const fan = af.outlets.reduce((best, o) => (Math.abs(o.at[0] - top) < Math.abs(best.at[0] - top) ? o : best));
    const zc = between(af.channelZ[0], af.channelZ[1]);
    const fa = rand() * Math.PI * 2, fr = Math.sqrt(rand()) * fan.r * 0.75;
    const fx = fan.at[0] + Math.cos(fa) * fr, fz = fan.at[2] + Math.sin(fa) * fr;
    const clampX = (x: number) => THREE.MathUtils.clamp(x, x0, x1);
    const swirlX = clampX(at.x + between(-0.16, 0.16));
    const way: [THREE.Vector3, number][] = [
      [mouth.clone().addScaledVector(n, -0.022), 0.6],
      [mouth.clone(), 0.55],
      [mouth.clone().addScaledVector(n, between(0.025, 0.05)).setY(between(c0 + 0.01, c1 - 0.02)), 0.4],
      [new THREE.Vector3(swirlX, between(c0, c0 + 0.02), between(z0, z1)), between(0.08, 0.18)],
      [new THREE.Vector3(clampX((swirlX + xAt(c, m0)) / 2 + between(-0.04, 0.04)), between(c0 + 0.025, c1 - 0.01), between(z0, z1)), between(0.15, 0.25)],
      [new THREE.Vector3(xAt(c, c1 - 0.004), c1 - 0.004, zc), 0.3],
    ];
    // up the channel, drifting a little in depth
    const steps = 5;
    for (let s = 0; s <= steps; s++) {
      const y = THREE.MathUtils.lerp(m0 + 0.002, m1 + 0.001, s / steps);
      way.push([new THREE.Vector3(xAt(c, y), y, zc + Math.sin(s * 1.3 + i) * 0.004), inChannel * (0.85 + 0.15 * (s / steps))]);
    }
    way.push(
      [new THREE.Vector3((xAt(c, m1) + fx) / 2, (m1 + fan.at[1]) / 2, (zc + fz) / 2), Math.max(inChannel, 0.5)],
      [new THREE.Vector3(fx, fan.at[1] + 0.004, fz), 0.62],
      [new THREE.Vector3(fx * 0.9 + fan.at[0] * 0.1, fan.at[1] + 0.035, fz), 0.55],
      [new THREE.Vector3(fx * 0.8 + fan.at[0] * 0.2, fan.at[1] + 0.07, fz), 0.4],
    );
    const curve = new THREE.CatmullRomCurve3(way.map((w) => w[0]), false, "centripetal");
    const points: THREE.Vector3[] = [], speed: number[] = [];
    for (let k = 0; k < SAMPLES; k++) {
      const t = k / (SAMPLES - 1);
      points.push(curve.getPoint(t));
      const f = t * (way.length - 1), j = Math.min(way.length - 2, Math.floor(f));
      speed.push(THREE.MathUtils.lerp(way[j][1], way[j + 1][1], f - j));
    }
    // keep the curve's swings inside the casing once the air is in (from the jet point on, below the modules)
    points.forEach((p, k) => {
      if (k / (SAMPLES - 1) < 2 / (way.length - 1) || p.y > m0) return;
      p.x = THREE.MathUtils.clamp(p.x, x0, x1);
      p.z = THREE.MathUtils.clamp(p.z, z0, z1);
      p.y = Math.max(p.y, c0);
    });
    // keep the curve's swings out of the cells
    for (let pass = 0; pass < 3; pass++)
      for (const p of points) {
        if (p.y < m0 - 0.01 || p.y > m1 + 0.01) continue;
        for (const cell of cells) {
          const dx = p.x - cell.x, dy = p.y - cell.y, d = Math.hypot(dx, dy), min = cell.r + TUBE * 2;
          if (d < min) {
            const k = d > 1e-6 ? min / d : 1;
            p.x = cell.x + (d > 1e-6 ? dx * k : min);
            p.y = cell.y + dy * k;
          }
        }
      }
    lines.push({ points, speed });
  }
  return lines;
}

// one geometry for all the tubes: each vertex carries its speed's colour and its travel time along the line
function tubes(lines: Line[]) {
  const stops = THERMAL_STOPS.map((c) => new THREE.Color(c));
  const colour = (s: number, out: THREE.Color) => {
    const x = THREE.MathUtils.clamp(s, 0, 1) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x));
    return out.copy(stops[i]).lerp(stops[i + 1], x - i);
  };
  const pos: number[] = [], col: number[] = [], tau: number[] = [], phase: number[] = [], index: number[] = [];
  const c = new THREE.Color();
  lines.forEach((line, li) => {
    const curve = new THREE.CatmullRomCurve3(line.points);
    const tube = new THREE.TubeGeometry(curve, SAMPLES - 1, TUBE, SIDES, false);
    // speed by distance along the line
    const along = [0];
    for (let k = 1; k < line.points.length; k++) along.push(along[k - 1] + line.points[k].distanceTo(line.points[k - 1]));
    const total = along.at(-1)!;
    const speedAt = (s: number) => {
      let k = 1;
      while (k < along.length - 1 && along[k] < s) k++;
      const f = (s - along[k - 1]) / Math.max(1e-9, along[k] - along[k - 1]);
      return THREE.MathUtils.lerp(line.speed[k - 1], line.speed[k], THREE.MathUtils.clamp(f, 0, 1));
    };
    const rings = SAMPLES, ringTau: number[] = [], ringSpeed: number[] = [];
    let t = 0;
    for (let r = 0; r < rings; r++) {
      const sp = speedAt((r / (rings - 1)) * total);
      if (r > 0) t += total / (rings - 1) / Math.max(0.08, sp) / PULSE_SPACING;
      ringTau.push(t);
      ringSpeed.push(sp);
    }
    const base = pos.length / 3;
    const p = tube.attributes.position;
    const ph = (li * 0.618) % 1;
    for (let v = 0; v < p.count; v++) {
      const r = Math.floor(v / (SIDES + 1));
      pos.push(p.getX(v), p.getY(v), p.getZ(v));
      colour(ringSpeed[r], c);
      col.push(c.r, c.g, c.b);
      tau.push(ringTau[r]);
      phase.push(ph);
    }
    const idx = tube.index!;
    for (let k = 0; k < idx.count; k++) index.push(base + idx.getX(k));
    tube.dispose();
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("tau", new THREE.Float32BufferAttribute(tau, 1));
  g.setAttribute("phase", new THREE.Float32BufferAttribute(phase, 1));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}

export type AirflowRig = {
  lines: THREE.Mesh;
  show: (on: boolean, advance: number) => void; // show the streamlines (or not), and run the pulses on by this much
  ghosts: Map<THREE.Mesh, THREE.Material>; // what each part of the model is drawn with while the air is shown
};

export function rigAirflow(root: THREE.Object3D, af: Airflow): AirflowRig {
  const cells = cellCircles(root, af.cells);
  const time = { value: 0 };
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float tau;\nattribute float phase;\nvarying float vPulse;\nuniform float uTime;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPulse = tau - uTime + phase * 7.0;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vPulse;")
      // each pulse: a bright head with a tail fading out behind it, over a faint trace of the whole line
      .replace(
        "vec4 diffuseColor = vec4( diffuse, opacity );",
        "float f = fract(vPulse);\nfloat glow = pow(f, 7.0) * smoothstep(1.0, 0.97, f);\nvec4 diffuseColor = vec4( diffuse * (0.16 + 2.2 * glow), 1.0 );",
      );
  };
  material.customProgramCacheKey = () => "airflow";
  const lines = new THREE.Mesh(tubes(streamlines(af, cells)), material);
  lines.name = "airflow";
  lines.renderOrder = 3;
  lines.visible = false;
  lines.raycast = () => {}; // never in the way of hovering the parts
  root.add(lines);
  // the model goes see-through, like the simulation's view: the cells a little stronger than the casing
  const glass = (color: string, opacity: number) =>
    new THREE.MeshStandardMaterial({ color, transparent: true, opacity, depthWrite: false, roughness: 0.5, metalness: 0 });
  const cellGlass = glass("#6f8597", 0.28), caseGlass = glass("#a9c6da", 0.07);
  const ghosts = new Map<THREE.Mesh, THREE.Material>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh !== lines) ghosts.set(mesh, named(mesh, af.cells) ? cellGlass : caseGlass);
  });
  const show = (on: boolean, advance: number) => {
    lines.visible = on;
    if (on) time.value += advance;
  };
  return { lines, show, ghosts };
}
