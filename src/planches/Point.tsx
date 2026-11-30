import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";

/* Planche — le point brun et ses états. 1080 × 1920, 30 i/s.
   Trois tailles jouent les mêmes états en même temps, pour comparer. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", MUTED = "#8E8B84";
const GRID = "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)";

const SIZES = [20, 30, 60];
const LANES = [600, 1080, 1560]; // lignes du quadrillage sur lesquelles le point est posé
const WALL_X = 900;
const TAU = Math.PI * 2;

const STATES: { t: number; name: string; note: string }[] = [
  { t: 0, name: "Respirer", note: "au repos" },
  { t: 3, name: "Se déplacer", note: "s'étire en accélérant, s'écrase au freinage" },
  { t: 6.5, name: "Hésiter", note: "avance, se penche, recule, repart" },
  { t: 10.5, name: "Attendre", note: "petits appuis d'impatience" },
  { t: 13.5, name: "Sauter de joie", note: "élan, saut, réception" },
  { t: 16.5, name: "Buter et tomber", note: "choc, recul, à terre, se relève" },
];
export const POINT_DURATION = 21 * FPS;

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const bump = (t: number, a: number, b: number) => { const u = cl((t - a) / (b - a)); return Math.sin(Math.PI * u) ** 2; };
const breath = (t: number) => Math.sin((TAU * t) / 2.4);

/* Déplacement horizontal : accélère, arrive avec un reste de vitesse, freine net (dépassement + écrasement). */
const EM = Easing.bezier(0.55, 0, 0.75, 0.9);
function mv(t: number, t0: number, t1: number, a: number, b: number) {
  const T = t1 - t0, L = b - a, V = Math.abs(L) / T, dir = Math.sign(L);
  const p = (tt: number) => a + L * EM(cl((tt - t0) / T));
  if (t <= t0) return { x: a, d: 0, active: false };
  if (t < t1) {
    const dt = 1 / 120;
    const v = Math.abs(p(t + dt) - p(t - dt)) / (2 * dt);
    return { x: p(t), d: 0.1 * (v / V), active: true };
  }
  const u = t - t1, w = TAU * 2.5, endV = 0.4 * V;
  const x = b + dir * (endV / w) * Math.exp(-u * 6) * Math.sin(w * u);
  const d = 0.04 * Math.exp(-u * 20) - 0.26 * Math.exp(-u * 5) * Math.sin(TAU * 2.2 * u);
  return { x, d, active: u < 0.8 };
}

/* Saut : élan (écrasé), vol (étiré verticalement), réception (écrasé, rebond). */
function jump(t: number, t0: number, T: number, H: number) {
  const pre = -0.22 * bump(t, t0 - 0.22, t0 + 0.04);
  if (t < t0) return { h: 0, dy: pre };
  const u = (t - t0) / T;
  if (u < 1) {
    const vy = Math.abs(1 - 2 * u);
    return { h: 4 * H * u * (1 - u), dy: 0.16 * vy * Math.min(1, u * 8) };
  }
  const s = t - t0 - T;
  return { h: 0, dy: -0.3 * (H / 120) * Math.exp(-s * 6) * Math.sin(TAU * 2.4 * s + 0.35) / Math.sin(0.35 + 0.6) };
}

type Pose = { cx?: number; x: number; h: number; dx: number; dy: number; wall?: number };

function pose(t: number, r: number): Pose {
  const idle = breath(t);
  // 1. Respirer
  if (t < 3) return { x: 540, h: 0, dx: 0, dy: 0.045 * idle };
  // 2. Se déplacer
  if (t < 6.5) {
    const s = t - 3;
    const m1 = mv(s, 0.2, 1.0, 540, 240);
    if (s < 1.4) return { x: m1.x, h: 0, dx: m1.d, dy: m1.active ? 0 : 0.045 * idle };
    const m2 = mv(s, 1.4, 2.8, 240, 840);
    return { x: m2.x, h: 0, dx: m2.d, dy: m2.active ? 0 : 0.045 * idle };
  }
  // 3. Hésiter
  if (t < 10.5) {
    const s = t - 6.5;
    if (s < 1.9) { const m = mv(s, 0, 0.9, 840, 600); return { x: m.x - 18 * bump(s, 1.15, 1.7), h: 0, dx: m.d + 0.09 * bump(s, 1.15, 1.7), dy: m.active ? 0 : 0.03 * idle }; }
    if (s < 2.5) return { x: 600 - 12 * bump(s, 1.9, 2.4), h: 0, dx: 0.06 * bump(s, 1.9, 2.4), dy: 0 };
    if (s < 3.0) { const m = mv(s, 2.5, 2.8, 600, 624); return { x: m.x, h: 0, dx: m.d * 0.6, dy: 0 }; }
    const m = mv(s, 3.0, 3.8, 624, 300);
    return { x: m.x, h: 0, dx: m.d, dy: m.active ? 0 : 0.045 * idle };
  }
  // 4. Attendre
  if (t < 13.5) {
    const s = t - 10.5;
    const c = s % 1.5; // trois petits appuis, puis une pause
    let h = 0, dy = 0.035 * idle;
    for (const k of [0.3, 0.55, 0.8]) {
      const u = (c - k) / 0.2;
      if (u >= 0 && u < 1) { h = 10 * 4 * u * (1 - u); dy = 0.05; }
      const sl = c - k - 0.2;
      if (sl >= 0 && sl < 0.12) dy = -0.1 * Math.sin((Math.PI * sl) / 0.12);
    }
    return { x: 300, h, dx: 0, dy };
  }
  // 5. Sauter de joie
  if (t < 16.5) {
    const s = t - 13.5;
    if (s < 1.0) { const m = mv(s, 0, 0.7, 300, 540); return { x: m.x, h: 0, dx: m.d, dy: 0 }; }
    const j1 = jump(s, 1.15, 0.5, 120);
    if (s < 1.95) return { x: 540, h: j1.h, dx: 0, dy: j1.dy };
    const j2 = jump(s, 2.05, 0.38, 70);
    return { x: 540, h: j2.h, dx: 0, dy: j2.dy + (s > 2.8 ? 0.045 * idle : 0) };
  }
  // 6. Buter et tomber
  const s = t - 16.5;
  const contact = WALL_X - r;
  const tHit = 0.85;
  if (s < tHit) {
    const u = cl((s - 0.15) / (tHit - 0.15));
    const x = 540 + (contact - 540) * u * u;
    return { x, h: 0, dx: 0.22 * u, dy: 0, wall: WALL_X };
  }
  if (s < 1.0) { // écrasé contre le mur
    const k = (s - tHit) / 0.15;
    return { x: contact, h: 0, dx: interpolate(k, [0, 0.4, 1], [0.22, -0.45, -0.45]), dy: 0, wall: WALL_X };
  }
  if (s < 1.45) { // rebond en arrière
    const u = (s - 1.0) / 0.45;
    return { x: contact - 90 * Math.sin((u * Math.PI) / 2), h: 36 * 4 * u * (1 - u), dx: -0.45 * Math.exp(-u * 6), dy: 0.08 * (1 - u), wall: WALL_X };
  }
  const x = contact - 90;
  const sl = s - 1.45;
  // à terre : écrasé, puis se relève avec un petit sursaut
  const flat = interpolate(sl, [0, 0.12, 1.3, 1.6], [0, -0.38, -0.36, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const up = sl > 1.6 ? 0.14 * Math.exp(-(sl - 1.6) * 5) * Math.sin(TAU * 2 * (sl - 1.6)) : 0;
  const hop = sl > 1.5 && sl < 1.8 ? 14 * Math.sin((Math.PI * (sl - 1.5)) / 0.3) : 0;
  return { x, h: hop, dx: 0, dy: flat + up + (sl > 2.3 ? 0.04 * idle : 0), wall: WALL_X };
}

const Dot: React.FC<{ t: number; size: number; ground: number }> = ({ t, size, ground }) => {
  const r = size / 2;
  const p = pose(t, r);
  // déformation à volume constant
  const dx = 1 + p.dx, dy = 1 + p.dy;
  const sx = dx / Math.sqrt(dy), sy = dy / Math.sqrt(dx);
  let cx = p.x;
  if (p.wall !== undefined) cx = Math.min(cx, p.wall - r * sx);
  const cy = ground - p.h - r * sy;
  const hn = cl(p.h / 120);
  return (
    <>
      {p.h > 0.5 && (
        <div style={{ position: "absolute", left: cx - r * (1 - 0.35 * hn), top: ground - r * 0.22, width: size * (1 - 0.35 * hn), height: r * 0.44,
          borderRadius: "50%", background: INK, opacity: 0.16 * cl(p.h / 6) * (1 - 0.45 * hn), filter: `blur(${Math.max(1.5, r * 0.18)}px)` }} />
      )}
      <div style={{ position: "absolute", left: cx - r, top: cy - r, width: size, height: size, borderRadius: "50%", background: BROWN, transform: `scale(${sx}, ${sy})` }} />
    </>
  );
};

const Wall: React.FC<{ t: number; ground: number }> = ({ t, ground }) => {
  const s = t - 16.5;
  if (s < 0) return null;
  const k = interpolate(s, [0, 0.3, 3.7, 4.0], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.9, 0.25, 1.15) });
  return <div style={{ position: "absolute", left: WALL_X, top: ground - 180 * k, width: 30, height: 180 * k, background: INK, borderRadius: "6px 6px 0 0" }} />;
};

export const PlanchePoint: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let i = 0; while (i < STATES.length - 1 && t >= STATES[i + 1].t) i++;
  const st = STATES[i];
  const ls = t - st.t;
  const inK = Easing.bezier(0.2, 0.9, 0.25, 1)(cl(ls / 0.35));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: GRID, backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 120, top: 150, opacity: inK, translate: `0px ${(1 - inK) * 16}px` }}>
        <div style={{ font: `500 60px/1.1 ${SANS}`, color: INK }}>{st.name}</div>
        <div style={{ font: `500 34px/1.3 ${SANS}`, color: MUTED, marginTop: 14 }}>{st.note}</div>
      </div>
      {SIZES.map((size, k) => (
        <React.Fragment key={size}>
          <div style={{ position: "absolute", left: 120, top: LANES[k] + 36, font: `500 30px/1 ${SANS}`, color: MUTED }}>{size} px</div>
          <Wall t={t} ground={LANES[k]} />
          <Dot t={t} size={size} ground={LANES[k]} />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
