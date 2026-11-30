import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";
import { mv } from "./Point";

/* Planche — huit variantes de goutte, même boucle. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", MUTED = "#8E8B84";
const GRID = "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)";
const TAU = Math.PI * 2;
const R = 30;
export const GOUTTES_DURATION = 6 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

type V = { name: string; dome?: boolean; tail: number; pow: number; lag: number; tip: number; flat: number; wob: number; wf: number; wk: number; shim: number; sf: number; squash: number; trail?: boolean; splash?: boolean };
const VARIANTS: V[] = [
  { name: "Traîne", tail: 1.1, pow: 4, lag: 0, tip: 0, flat: 0.05, wob: 1, wf: 3.5, wk: 4, shim: 0.018, sf: 2.1, squash: 1 },
  { name: "Larme", tail: 0.5, pow: 4, lag: 0, tip: 0.45, flat: 0.02, wob: 0.8, wf: 3, wk: 4, shim: 0.012, sf: 2, squash: 0.8 },
  { name: "Dôme", dome: true, tail: 0.6, pow: 3, lag: 0, tip: 0, flat: 0.22, wob: 1, wf: 3, wk: 4, shim: 0.015, sf: 2, squash: 1 },
  { name: "Gelée", tail: 0.8, pow: 3, lag: 0, tip: 0, flat: 0.06, wob: 2.4, wf: 2.6, wk: 2.2, shim: 0.03, sf: 1.6, squash: 1.8 },
  { name: "Miel", tail: 1.8, pow: 3, lag: 0.22, tip: 0, flat: 0.1, wob: 0.4, wf: 1.5, wk: 3, shim: 0.008, sf: 1, squash: 0.6 },
  { name: "Mercure", tail: 0.35, pow: 6, lag: 0, tip: 0, flat: 0.03, wob: 0.8, wf: 6, wk: 7, shim: 0.012, sf: 5, squash: 0.6 },
  { name: "Trace", tail: 1.1, pow: 4, lag: 0, tip: 0, flat: 0.05, wob: 1, wf: 3.5, wk: 4, shim: 0.018, sf: 2.1, squash: 1, trail: true },
  { name: "Éclaboussure", tail: 1.1, pow: 4, lag: 0, tip: 0, flat: 0.05, wob: 1, wf: 3.5, wk: 4, shim: 0.018, sf: 2.1, squash: 1, splash: true },
];

/* boucle commune, coordonnées locales à la case (x de 150 à 390) */
const X = (t: number) => (t < 4 ? mv(t, 0.6, 1.5, 150, 390).x : mv(t, 4.2, 5.1, 390, 150).x);
const JT = 2.3, JD = 0.55, JH = 100;
const H = (t: number) => { const u = (t - JT) / JD; return u > 0 && u < 1 ? 4 * JH * u * (1 - u) : 0; };
const ring = (t: number, te: number, A: number, k: number, f: number) => (t < te ? 0 : A * Math.exp(-(t - te) * k) * Math.sin(TAU * f * (t - te)));

function drop(t: number, v: V, ox: number, ground: number) {
  const dt = 1 / 120, tl = t - v.lag;
  const x = ox + X(t), h = H(t);
  const vx = (X(tl + dt) - X(tl - dt)) / (2 * dt), vy = -(H(tl + dt) - H(tl - dt)) / (2 * dt);
  const k = Math.min(0.5, Math.hypot(vx, vy) / 1500);
  const back = Math.atan2(-vy, -vx);
  const air = h > 0.5;
  const pre = -0.2 * Math.sin(Math.PI * cl((t - (JT - 0.2)) / 0.2)) * (t < JT ? 1 : 0);
  const sq = v.squash * (pre + ring(t, JT + JD, -0.18, v.wk + 1, 2.4)) + (air ? 0.1 * v.squash : 0);
  const w2 = v.wob * (ring(t, 1.5, -0.08, v.wk, v.wf) + ring(t, 5.1, -0.08, v.wk, v.wf));
  const w3 = v.wob * (ring(t, 1.5, 0.05, v.wk, v.wf * 1.3) + ring(t, JT + JD, 0.06, v.wk, v.wf * 1.3) + ring(t, 5.1, 0.05, v.wk, v.wf * 1.3));
  const tipDir = -Math.PI / 2 - Math.max(-0.6, Math.min(0.6, vx / 900));
  const cy = ground - h - R;
  const pts: [number, number][] = [];
  for (let i = 0; i < 120; i++) {
    const th = (i / 120) * TAU;
    const c2v = Math.cos(2 * (th - Math.PI / 2));
    const c = Math.cos(th - back);
    let r = 1 + sq * c2v + w2 * Math.cos(2 * th) + w3 * Math.cos(3 * th);
    r *= 1 + v.tail * k * Math.max(0, c) ** v.pow - 0.12 * k * Math.max(0, -c);
    if (v.tip) r *= 1 + v.tip * Math.max(0, Math.cos(th - tipDir)) ** 8;
    r *= 1 + v.shim * Math.sin(3 * th + t * v.sf * TAU * 0.35);
    if (!air) r *= 1 - v.flat * c2v;
    if (v.dome && !air) r *= 1 + 0.3 * Math.max(0, Math.sin(th)) ** 2;
    let py = cy + R * r * Math.sin(th);
    if (!air) py = Math.min(py, ground + 4);
    pts.push([x + R * r * Math.cos(th), py]);
  }
  const maxY = Math.max(...pts.map((p) => p[1]));
  const shift = air ? 0 : ground - maxY;
  return { d: pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(2)} ${(p[1] + shift).toFixed(2)}`).join(" ") + " Z", x, h };
}

const Cell: React.FC<{ t: number; v: V; ox: number; oy: number }> = ({ t, v, ox, oy }) => {
  const ground = oy + 360;
  const s = drop(t, v, ox, ground);
  const hn = cl(s.h / 120);
  let trail: React.ReactNode = null;
  if (v.trail) {
    const segs: React.ReactNode[] = [];
    for (let i = 0; i < 24; i++) {
      const a = t - 1.2 + (i / 24) * 1.2, b = a + 1.2 / 24;
      if (a < 0 || H(a) > 0.5 || H(b) > 0.5) continue;
      const age = (t - b) / 1.2;
      segs.push(<line key={i} x1={ox + X(a)} y1={ground - 4} x2={ox + X(b)} y2={ground - 4} stroke={BROWN} strokeOpacity={0.2 * (1 - age)} strokeWidth={14} strokeLinecap="butt" />);
    }
    trail = segs;
  }
  let splash: React.ReactNode = null;
  if (v.splash) {
    const u = (t - (JT + JD)) / 0.7;
    if (u > 0 && u < 1) {
      const xl = ox + X(JT + JD);
      splash = [-1, -0.4, 0.4, 1].map((d, i) => {
        const out = Math.sin(Math.PI * u); // sort puis revient
        const px = xl + d * (R + 55) * out, py = ground - 7 - (70 - 30 * Math.abs(d)) * Math.sin(Math.PI * cl(u * 1.4));
        return <circle key={i} cx={px} cy={Math.min(py, ground - 7)} r={7 * (1 - u * 0.5)} fill={BROWN} />;
      });
    }
  }
  return (
    <>
      <div style={{ position: "absolute", left: ox + 60, top: oy + 60, font: `500 34px/1 ${SANS}`, color: INK }}>{v.name}</div>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {trail}
        {s.h > 0.5 && <ellipse cx={s.x} cy={ground} rx={R * (1 - 0.35 * hn)} ry={R * 0.2} fill={INK} opacity={0.16 * cl(s.h / 6) * (1 - 0.45 * hn)} style={{ filter: "blur(4px)" }} />}
        <path d={s.d} fill={BROWN} />
        {splash}
      </svg>
    </>
  );
};

export const PlancheGouttes: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: GRID, backgroundSize: "60px 60px" }} />
      {VARIANTS.map((v, i) => <Cell key={v.name} t={t} v={v} ox={(i % 2) * 540} oy={Math.floor(i / 2) * 480} />)}
      <div style={{ position: "absolute", left: 539, top: 0, width: 2, height: 1920, background: INK, opacity: 0.12 }} />
      {[480, 960, 1440].map((y) => <div key={y} style={{ position: "absolute", left: 0, top: y - 1, width: 1080, height: 2, background: INK, opacity: 0.12 }} />)}
      <div style={{ position: "absolute", left: 0, top: 0, font: `500 1px ${SANS}`, color: MUTED }} />
    </AbsoluteFill>
  );
};
