import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND, SANS } from "../fonts";
import { dropD } from "../drop";

/* Planche — les signes de la goutte, toujours par 3, au-dessus de la tête :
   hésiter (? ? ?), surprise (! ! !), joie (3 traits), attente (3 ondes). 12 i/s. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", BLUE = "#22398C", MUTED = "#8E8B84";
export const SIGNES_DURATION = 8 * FPS;
const R = 30;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pop = (t: number, t0: number) => Easing.bezier(0.2, 0.9, 0.25, 1.25)(cl((t - t0) / 0.3));

/* trois signes en éventail au-dessus de la tête, apparition décalée (60 ms), petite oscillation */
const Three: React.FC<{ cx: number; cy: number; t: number; t0: number; ch: string; size?: number }> = ({ cx, cy, t, t0, ch, size = 84 }) => {
  const slots = [[-50, -22, -18, 0.8], [0, -44, 0, 1], [50, -22, 18, 0.8]];
  return <>{slots.map(([dx, dy, rot, sc], i) => {
    const k = pop(t, t0 + i * 0.08);
    if (k <= 0) return null;
    const wob = Math.sin((t - t0) * 5 + i * 1.7) * 4;
    return <div key={i} style={{ position: "absolute", left: cx + dx * k, top: cy + dy * k - R, transform: `translate(-50%, -100%) rotate(${rot + wob}deg) scale(${k * sc})`, transformOrigin: "50% 100%", font: `400 ${size}px/1 ${HAND}`, color: BLUE }}>{ch}</div>;
  })}</>;
};
const JoyLines: React.FC<{ cx: number; cy: number; t: number; t0: number }> = ({ cx, cy, t, t0 }) => {
  const g = pop(t, t0), pulse = 1 + 0.12 * Math.max(0, Math.sin((t - t0) * 9));
  if (g <= 0) return null;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g stroke={BLUE} strokeWidth={6} strokeLinecap="round">
    {[-90, -135, -45].map((deg) => { const a = (deg * Math.PI) / 180, r0 = R + 18, len = 30 * g * pulse; return <line key={deg} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * (r0 + len)} y2={cy + Math.sin(a) * (r0 + len)} />; })}
  </g></svg>;
};
const Waves: React.FC<{ cx: number; cy: number; t: number; t0: number }> = ({ cx, cy, t, t0 }) => {
  if (t < t0) return null;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g stroke={BLUE} strokeWidth={5} strokeLinecap="round" fill="none">
    {[0, 1, 2].map((i) => { const u = (((t - t0) * 1.1 + i / 3) % 1); const off = R + 14 + u * 46, hh = R * (0.5 + 0.5 * u), o = 1 - u;
      return [1, -1].map((side) => <path key={`${i}${side}`} opacity={o} d={`M ${cx + side * off} ${cy - hh} Q ${cx + side * (off + 12)} ${cy} ${cx + side * off} ${cy + hh}`} />); })}
  </g></svg>;
};

const STATES = [
  { name: "hésiter", t0: 0.6 }, { name: "surprise", t0: 0.9 }, { name: "joie", t0: 1.2 }, { name: "attendre", t0: 1.5 },
];
const POS: [number, number][] = [[290, 760], [790, 760], [290, 1360], [790, 1360]];

export const PlancheSignes: React.FC = () => {
  const t = Math.floor((useCurrentFrame() / FPS) * 12) / 12;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.09) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.09) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 90, top: 150, font: `600 54px/1.2 ${SANS}`, color: INK }}>Les signes, toujours par trois</div>
      {STATES.map((s, i) => {
        const [cx, base] = POS[i];
        // gestes : hésiter = penche à gauche/droite ; surprise = petit bond ; joie = sauts ; attendre = respiration
        let h = 0, vx = 0, dx = 0;
        if (s.name === "surprise") { const u = (t - s.t0) / 0.3; h = u > 0 && u < 1 ? 50 * 4 * u * (1 - u) : 0; }
        if (s.name === "joie") { const u = ((t - s.t0) % 0.9) / 0.5; h = t > s.t0 && u < 1 ? 80 * 4 * u * (1 - u) : 0; }
        if (s.name === "hésiter") { dx = t > s.t0 ? 10 * Math.sin((t - s.t0) * 4) : 0; vx = dx * 30; }
        const cy = base - R;
        const d = dropD({ t, cx: cx + dx, cy, R, vx, vy: 0, h, lands: s.name === "joie" ? [s.t0 + 0.5, s.t0 + 1.4, s.t0 + 2.3, s.t0 + 3.2, s.t0 + 4.1, s.t0 + 5] : s.name === "surprise" ? [s.t0 + 0.3] : [] });
        const top = cy - h;
        return (
          <React.Fragment key={s.name}>
            {h > 0.5 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><ellipse cx={cx} cy={base} rx={R * 0.85} ry={R * 0.2} fill={INK} opacity={0.14} style={{ filter: "blur(4px)" }} /></svg>}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={d} fill={BROWN} /></svg>
            {s.name === "hésiter" && <Three cx={cx + dx} cy={top} t={t} t0={s.t0} ch="?" />}
            {s.name === "surprise" && <Three cx={cx} cy={top} t={t} t0={s.t0} ch="!" />}
            {s.name === "joie" && <JoyLines cx={cx} cy={top} t={t} t0={s.t0} />}
            {s.name === "attendre" && <Waves cx={cx} cy={cy} t={t} t0={s.t0} />}
            <div style={{ position: "absolute", left: cx, top: base + 50, transform: "translateX(-50%)", font: `600 34px/1 ${SANS}`, color: MUTED }}>{s.name}</div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
