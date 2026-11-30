import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS, HAND } from "../fonts";
import { jump, mv } from "./Point";

/* Planche — rond (logo) contre goutte d'eau. 1080 × 1920, mêmes gestes sur deux lignes. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", PEN = "#22398C", MUTED = "#8E8B84";
const GRID = "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)";
const TAU = Math.PI * 2;
const R = 30;
const DEF = 0.6;
export const GOUTTE_DURATION = 8 * FPS;
const LANES: { name: string; g: number; drop: boolean }[] = [
  { name: "Rond (le point du logo)", g: 840, drop: false },
  { name: "Goutte", g: 1560, drop: true },
];
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const bump = (t: number, a: number, b: number) => { const u = cl((t - a) / (b - a)); return Math.sin(Math.PI * u) ** 2; };

/* trajectoire commune : x et hauteur */
function X(t: number) {
  const m = mv(t, 1.0, 2.2, 300, 780).x;
  return m + 18 * bump(t, 3.2, 3.7) + 14 * bump(t, 3.95, 4.4) - 10 * bump(t, 4.6, 5.0);
}
function H(t: number) {
  if (t < 6.2) return { h: jump(t, 5.6, 0.5, 120).h, dy: jump(t, 5.6, 0.5, 120).dy };
  const j = jump(t, 6.3, 0.38, 70);
  return { h: j.h, dy: j.dy };
}
const ring = (t: number, te: number, A: number, k = 5, f = 2.5) => (t < te ? 0 : A * Math.exp(-(t - te) * k) * Math.sin(TAU * f * (t - te)));

function shape(t: number, ground: number, drop: boolean) {
  const dt = 1 / 120;
  const x = X(t), { h, dy } = H(t);
  const vx = (X(t + dt) - X(t - dt)) / (2 * dt);
  const vy = -(H(t + dt).h - H(t - dt).h) / (2 * dt); // vers le bas positif
  const speed = Math.hypot(vx, vy);
  const back = Math.atan2(-vy, -vx); // direction de la traîne
  const idle = Math.sin((TAU * t) / 2.4);
  const air = h > 0.5;
  // mode 2 : étirement/écrasement (horizontal au freinage, vertical au saut)
  const brake = ring(t, 2.2, -0.16);
  const land = ring(t, 6.1, -0.18) + ring(t, 6.68, -0.12);
  const k = Math.min(0.5, speed / 1500);
  const cy = ground - h - R;
  const pts: [number, number][] = [];
  for (let i = 0; i < 96; i++) {
    const th = (i / 96) * TAU;
    const c2v = Math.cos(2 * (th - Math.PI / 2));
    let r = 1 + DEF * ((dy + land + (air ? 0 : 0.03 * idle)) * c2v + brake * Math.cos(2 * th));
    if (drop) {
      const c = Math.cos(th - back);
      r *= 1 + 1.1 * k * Math.max(0, c) ** 4 - 0.12 * k * Math.max(0, -c);
      r *= 1 + 0.018 * Math.sin(3 * th + t * 2.1) + ring(t, 2.2, 0.06, 4, 3.5) * Math.cos(3 * th) + ring(t, 6.1, 0.07, 4, 3.5) * Math.cos(4 * th);
      if (!air) r *= 1 - 0.05 * c2v; // posée : un peu plus large que haute
    } else {
      r *= 1 + 0.35 * k * Math.cos(2 * (th - back));
    }
    let px = x + R * r * Math.cos(th), py = cy + R * r * Math.sin(th);
    if (drop && !air) py = Math.min(py, ground); // base posée à plat
    pts.push([px, py]);
  }
  // ancrer le bas au sol quand il est posé
  const maxY = Math.max(...pts.map((p) => p[1]));
  const shift = !air ? ground - maxY : 0;
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(2)} ${(p[1] + shift).toFixed(2)}`).join(" ") + " Z";
  return { d, x, cy: cy + shift, h };
}

const Question: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  if (t < 2.7 || t > 5.1) return null;
  const pop = Easing.bezier(0.2, 0.9, 0.25, 1.2)(cl((t - 2.7) / 0.3));
  const out = 1 - cl((t - 4.8) / 0.3);
  return <div style={{ position: "absolute", left: x - 20, top: y - 130, font: `400 76px/1 ${HAND}`, color: PEN, opacity: out, scale: `${0.6 + 0.4 * pop}`, rotate: `${6 * Math.sin(t * 3)}deg`, transformOrigin: "50% 100%" }}>?</div>;
};

const Joy: React.FC<{ t: number; x: number; cy: number }> = ({ t, x, cy }) => {
  let u = -1;
  for (const t0 of [5.65, 6.35]) { const v = (t - t0) / 0.6; if (v >= 0 && v < 1) u = v; }
  if (u < 0) return null;
  const grow = Easing.bezier(0.2, 0.9, 0.3, 1)(cl(u / 0.45)), fade = 1 - cl((u - 0.6) / 0.4);
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <g stroke={PEN} strokeWidth={4} strokeLinecap="round" opacity={fade}>
        {[-90, -135, -45].map((deg) => { const a = (deg * Math.PI) / 180, r0 = R + 16 + 10 * grow, len = 15 * grow * fade + 2;
          return <line key={deg} x1={x + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={x + Math.cos(a) * (r0 + len)} y2={cy + Math.sin(a) * (r0 + len)} />; })}
      </g>
    </svg>
  );
};

export const PlancheGoutte: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const title = t < 2.6 ? "Se déplacer" : t < 5.3 ? "Hésiter" : "Sauter de joie";
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: GRID, backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 120, top: 120, font: `500 60px/1.1 ${SANS}`, color: INK }}>{title}</div>
      {LANES.map((l) => {
        const s = shape(t, l.g, l.drop);
        const hn = cl(s.h / 120);
        return (
          <React.Fragment key={l.name}>
            <div style={{ position: "absolute", left: 120, top: l.g - 420, font: `500 34px/1 ${SANS}`, color: MUTED }}>{l.name}</div>
            {s.h > 0.5 && <div style={{ position: "absolute", left: s.x - R * (1 - 0.35 * hn), top: l.g - R * 0.22, width: 2 * R * (1 - 0.35 * hn), height: R * 0.44, borderRadius: "50%", background: INK, opacity: 0.16 * cl(s.h / 6) * (1 - 0.45 * hn), filter: "blur(5px)" }} />}
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}><path d={s.d} fill={BROWN} /></svg>
            <Question t={t} x={s.x} y={s.cy} />
            <Joy t={t} x={s.x} cy={s.cy} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
