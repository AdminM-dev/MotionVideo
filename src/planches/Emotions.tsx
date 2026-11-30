import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";
import { jump } from "./Point";

/* Planche — comparer les ondes d'émotion. 1080 × 1920, quatre variantes jouées en même temps.
   Déformation allégée (direction « mélange »). */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", PEN = "#22398C", MUTED = "#8E8B84";
const GRID = "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)";
const TAU = Math.PI * 2;
const DEF = 0.6; // déformation allégée
const R = 30;
export const EMOTIONS_DURATION = 8 * FPS;

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
type Style = { name: string; color: string; w: number; len: number; arcs: number; arcH: number };
const VARIANTS: Style[] = [
  { name: "Actuelles", color: PEN, w: 6, len: 26, arcs: 1, arcH: 0.55 },
  { name: "Plus marquées", color: PEN, w: 9, len: 42, arcs: 2, arcH: 0.75 },
  { name: "Plus discrètes", color: PEN, w: 4, len: 15, arcs: 1, arcH: 0.4 },
  { name: "En charbon", color: INK, w: 6, len: 26, arcs: 1, arcH: 0.55 },
];
const CELLS = [[270, 840], [810, 840], [270, 1620], [810, 1620]]; // centre x, ligne de sol

/* Attendre de 0 à 3 s, sauter de joie de 3 à 7 s. */
function pose(t: number) {
  const idle = Math.sin((TAU * t) / 2.4);
  if (t < 3) {
    const c = t % 1.5;
    let h = 0, dy = 0.035 * idle;
    for (const k of [0.3, 0.55, 0.8]) {
      const u = (c - k) / 0.2;
      if (u >= 0 && u < 1) { h = 10 * 4 * u * (1 - u); dy = 0.05; }
      const sl = c - k - 0.2;
      if (sl >= 0 && sl < 0.12) dy = -0.1 * Math.sin((Math.PI * sl) / 0.12);
    }
    return { h, dy };
  }
  const s = t - 3;
  if (s < 1.6) { const j = jump(s, 0.6, 0.5, 120); return { h: j.h, dy: j.dy }; }
  const j = jump(s, 1.7, 0.38, 70);
  return { h: j.h, dy: j.dy + (s > 2.5 ? 0.035 * idle : 0) };
}
function emotion(t: number) {
  for (const t0 of [3.6, 4.7]) { const u = (t - t0 - 0.05) / 0.6; if (u >= 0 && u < 1) return { kind: "joy" as const, u }; }
  if (t < 3) {
    const c = t % 1.5;
    for (const k of [0.3, 0.55, 0.8]) { const u = (c - k - 0.2) / 0.35; if (u >= 0 && u < 1) return { kind: "wait" as const, u }; }
  }
  return null;
}

const Signs: React.FC<{ t: number; cx: number; cy: number; st: Style }> = ({ t, cx, cy, st }) => {
  const e = emotion(t);
  if (!e) return null;
  const grow = Easing.bezier(0.2, 0.9, 0.3, 1)(cl(e.u / 0.45));
  const fade = 1 - cl((e.u - 0.6) / 0.4);
  let body: React.ReactNode;
  if (e.kind === "joy") {
    body = [-90, -135, -45].map((deg) => {
      const a = (deg * Math.PI) / 180, r0 = R + 16 + 10 * grow, len = st.len * grow * fade + 2;
      return <line key={deg} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * (r0 + len)} y2={cy + Math.sin(a) * (r0 + len)} />;
    });
  } else {
    body = [];
    for (let i = 0; i < st.arcs; i++) {
      const off = R + 12 + 18 * grow + i * 16, hh = R * st.arcH * (1 + i * 0.4);
      for (const side of [1, -1]) (body as React.ReactNode[]).push(<path key={`${i}${side}`} d={`M ${cx + side * off} ${cy - hh} Q ${cx + side * (off + 10)} ${cy} ${cx + side * off} ${cy + hh}`} />);
    }
  }
  return <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}><g stroke={st.color} strokeWidth={st.w} strokeLinecap="round" fill="none" opacity={fade}>{body}</g></svg>;
};

export const PlancheEmotions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const p = pose(t);
  const dx = 1, dy = 1 + p.dy * DEF;
  const sx = dx / Math.sqrt(dy), sy = dy / Math.sqrt(dx);
  const hn = cl(p.h / 120);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: GRID, backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 120, top: 120, font: `500 60px/1.1 ${SANS}`, color: INK }}>{t < 3 ? "Attendre" : "Sauter de joie"}</div>
      {VARIANTS.map((st, i) => {
        const [x, g] = CELLS[i];
        const cy = g - p.h - R * sy;
        return (
          <React.Fragment key={st.name}>
            <div style={{ position: "absolute", left: x - 210, top: g - 420, font: `500 34px/1 ${SANS}`, color: MUTED }}>{st.name}</div>
            {p.h > 0.5 && <div style={{ position: "absolute", left: x - R * (1 - 0.35 * hn), top: g - R * 0.22, width: 2 * R * (1 - 0.35 * hn), height: R * 0.44, borderRadius: "50%", background: INK, opacity: 0.16 * cl(p.h / 6) * (1 - 0.45 * hn), filter: "blur(5px)" }} />}
            <div style={{ position: "absolute", left: x - R, top: cy - R, width: 2 * R, height: 2 * R, borderRadius: "50%", background: BROWN, transform: `scale(${sx}, ${sy})` }} />
            <Signs t={t} cx={x} cy={cy} st={st} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
