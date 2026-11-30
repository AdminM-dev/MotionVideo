import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SERIF } from "../fonts";
import { mv } from "./Point";

/* Planche — la goutte sort du logo « Plan M. » et y revient. 1080 × 1920.
   Le logo est redessiné en DM Serif Display (249 px, interlettrage −0,0185 em), calé sur le PNG fourni. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A";
const TAU = Math.PI * 2;
export const LOGO_DURATION = Math.round(8.5 * FPS);

/* monde : origine du PNG du logo (805 × 228) */
const LX = 138, LY = 846;
const DOT_X = LX + 759, GROUND = LY + 203, R = 21.5; // point final du logo
const ZOOM = 60 / (2 * R); // la goutte fait 60 px après la plongée
const OUT_X = DOT_X + 120, FAR_X = OUT_X + 240;
const CELL = 60 / ZOOM; // quadrillage du monde = 60 px à l'écran une fois plongé
const CAM_Y = GROUND - 60 / ZOOM; // le sol tombe sur une ligne de l'écran (y = 1020)

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);
const ring = (t: number, te: number, A: number, k = 4, f = 3) => (t < te ? 0 : A * Math.exp(-(t - te) * k) * Math.sin(TAU * f * (t - te)));

/* trajectoire de la goutte */
function hop(t: number, t0: number, T: number, a: number, b: number, H: number) {
  const u = cl((t - t0) / T);
  return { x: a + (b - a) * Easing.bezier(0.3, 0, 0.7, 1)(u), h: u > 0 && u < 1 ? 4 * H * u * (1 - u) : 0 };
}
function path(t: number) {
  if (t < 2.6) return hop(t, 2.0, 0.5, DOT_X, OUT_X, 70);
  if (t < 5.5) return { x: mv(t, 4.2, 5.2, OUT_X, FAR_X).x, h: 0 };
  if (t < 6.6) return { x: mv(t, 5.6, 6.4, FAR_X, OUT_X).x, h: 0 };
  return hop(t, 6.6, 0.45, OUT_X, DOT_X, 60);
}
const LANDS = [2.5, 7.05];
const BRAKES = [5.2, 6.4];

function dropPath(t: number) {
  const dt = 1 / 120;
  const p = path(t), a = path(t - dt), b = path(t + dt);
  const vx = (b.x - a.x) / (2 * dt), vy = -(b.h - a.h) / (2 * dt);
  const k = Math.min(0.5, Math.hypot(vx, vy) / 1100);
  const back = Math.atan2(-vy, -vx);
  const air = p.h > 0.3;
  const pre = Math.max(0, ...[2.0, 6.6].map((t0) => (t < t0 && t > t0 - 0.2 ? Math.sin((Math.PI * (t - t0 + 0.2)) / 0.2) : 0)));
  const sq = -0.12 * pre + LANDS.reduce((s, te) => s + ring(t, te, -0.11, 6, 2.4), 0) + (air ? 0.06 : 0);
  const br = BRAKES.reduce((s, te) => s + ring(t, te, -0.1, 5, 2.5), 0);
  const w3 = [...LANDS, ...BRAKES].reduce((s, te) => s + ring(t, te, 0.05, 4, 3.5), 0);
  const idle = Math.sin((TAU * t) / 2.4);
  // vie : rond parfait et immobile à sa place dans le logo
  const life = Math.min(cl((t - 1.75) / 0.25), 1 - cl((t - 7.3) / 0.5));
  const cy = GROUND - p.h - R;
  const pts: [number, number][] = [];
  for (let i = 0; i < 120; i++) {
    const th = (i / 120) * TAU;
    const c2v = Math.cos(2 * (th - Math.PI / 2));
    const c = Math.cos(th - back);
    let r = 1 + (sq + (air ? 0 : 0.02 * idle * life)) * c2v + br * Math.cos(2 * th) + w3 * Math.cos(3 * th);
    r *= 1 + 1.1 * k * Math.max(0, c) ** 4 - 0.12 * k * Math.max(0, -c);
    r *= 1 + 0.018 * life * Math.sin(3 * th + t * 2.1);
    if (!air) r *= 1 - 0.05 * life * c2v;
    let py = cy + R * r * Math.sin(th);
    if (!air) py = Math.min(py, GROUND);
    pts.push([p.x + R * r * Math.cos(th), py]);
  }
  const shift = air ? 0 : GROUND - Math.max(...pts.map((q) => q[1]));
  return { d: pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(2)} ${(q[1] + shift).toFixed(2)}`).join(" ") + " Z", x: p.x, h: p.h };
}

/* caméra : (temps, centre x, centre y, échelle) */
const KEYS: [number, number, number, number][] = [
  [0, 540, 960, 1],
  [1.9, 540, 960, 1],
  [3.4, OUT_X, CAM_Y, ZOOM],
  [4.25, OUT_X, CAM_Y, ZOOM],
  [5.4, FAR_X, CAM_Y, ZOOM],
  [5.6, FAR_X, CAM_Y, ZOOM],
  [6.5, OUT_X, CAM_Y, ZOOM],
  [6.55, OUT_X, CAM_Y, ZOOM],
  [7.9, 540, 960, 1],
];
function cam(t: number) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [t0, x0, y0, s0] = KEYS[i], [t1, x1, y1, s1] = KEYS[i + 1];
  const k = SMOOTH(cl((t - t0) / (t1 - t0)));
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, s: Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * k) };
}

export const PlancheLogo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = cam(t);
  const logoIn = Easing.bezier(0.2, 0.9, 0.3, 1)(cl(t / 0.7));
  const gridK = Math.min(cl((t - 2.3) / 1.0), 1 - cl((t - 6.5) / 1.0));
  const d = dropPath(t);
  const hn = cl(d.h / 100);
  // quadrillage du monde, phasé sur la goutte posée hors du logo
  const g = CELL * c.s;
  const ox = ((OUT_X - c.x) * c.s + 540) % g, oy = ((GROUND - c.y) * c.s + 960) % g;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: gridK, backgroundImage: "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)", backgroundSize: `${g}px ${g}px`, backgroundPosition: `${ox - 0.75}px ${oy - 0.75}px` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(540px, 960px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)` }}>
        <div style={{ position: "absolute", left: LX + 18, top: LY - 13 + (1 - logoIn) * 24, opacity: logoIn, font: `400 249px/1 ${SERIF}`, letterSpacing: "-0.0185em", color: INK, whiteSpace: "nowrap" }}>Plan M</div>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 2400, height: 1920, overflow: "visible", opacity: logoIn }}>
          {d.h > 0.5 && <ellipse cx={d.x} cy={GROUND} rx={R * (1 - 0.35 * hn)} ry={R * 0.2} fill={INK} opacity={0.16 * cl(d.h / 5) * (1 - 0.45 * hn)} style={{ filter: "blur(3px)" }} />}
          <path d={d.d} fill={BROWN} transform={`translate(0 ${(1 - logoIn) * 24})`} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
