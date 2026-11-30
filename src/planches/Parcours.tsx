import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import { dropD } from "../drop";

/* Planche — typographie + personnage : la goutte tombe de ligne en ligne le long d'une page, à travers le parcours public,
   et finit en point final de « médecine. ». Un seul plan continu, 12 i/s, pellicule. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C", SHEET = "#F3F2EE";
const R = 30;
export const PARCOURS_DURATION = 19 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1);
const ez = (t: number, a: number, b: number, e = OUT) => e(cl((t - a) / (b - a)));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* mesure du texte (police chargée par fonts.ts) */
let ctx: CanvasRenderingContext2D | null = null;
function mw(txt: string, fs: number, ls = -0.03) {
  if (!ctx) ctx = document.createElement("canvas").getContext("2d");
  ctx!.font = `400 ${fs}px "PM Serif"`;
  return ctx!.measureText(txt).width + ls * fs * txt.length;
}

/* ---- les lignes de la page (monde) ---- */
const X0 = 110;
type Beat = { y: number; small: string; big: string; fs: number; t: number; rest: string; on: string };
const B: Beat[] = [
  { y: 900, small: "Bac S, mention", big: "très bien.", fs: 190, t: 0.3, rest: "très bi", on: "e" },
  { y: 2000, small: "Puis, deux fois :", big: "PACES.", fs: 230, t: 3.2, rest: "PA", on: "C" },
  { y: 3100, small: "Une licence,", big: "arrêtée.", fs: 210, t: 6.4, rest: "arrêté", on: "e" },
  { y: 4200, small: "Préparatrice de commandes,", big: "en entrepôt.", fs: 150, t: 9.6, rest: "en entr", on: "e" },
  { y: 5300, small: "Et puis, j’ai découvert", big: "l’IMAT.", fs: 230, t: 12.6, rest: "l’IM", on: "A" },
  { y: 6400, small: "Aujourd’hui, étudiante en", big: "médecine", fs: 200, t: 15.6, rest: "", on: "" },
];
const xh = (b: Beat) => (/^[A-ZÉ’l]/.test(b.big) && b.big !== "l’IMAT." ? 0.47 : 0.7) * b.fs; // hauteur où la goutte se pose
/* la goutte se pose au-dessus d'une lettre (centre = haut de la lettre − rayon) */
const restAt = (b: Beat): [number, number] => {
  const capTop = /[A-Z]/.test(b.on) ? 0.74 * b.fs : 0.6 * b.fs;
  return [X0 + mw(b.rest, b.fs) + mw(b.on, b.fs) / 2, b.y - capTop - R + 2];
};

/* papier découpé aux bords irréguliers */
function torn(x: number, y: number, w: number, h: number, seed: number) {
  const pts: string[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, n: number, k: number) => {
    for (let i = 0; i < n; i++) { const u = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny); const j = (rnd(seed + k * 31 + i) - 0.5) * 7; pts.push(`${(x0 + (x1 - x0) * u + (nx / l) * j).toFixed(1)},${(y0 + (y1 - y0) * u + (ny / l) * j).toFixed(1)}`); }
  };
  edge(x, y, x + w, y + 3, 22, 1); edge(x + w, y + 3, x + w - 4, y + h, 9, 2); edge(x + w - 4, y + h, x + 2, y + h - 2, 22, 3); edge(x + 2, y + h - 2, x, y, 9, 4);
  return pts.join(" ");
}
function ellPath(cx: number, cy: number, w: number, h: number, rot: number) {
  const N = 120, turns = 1.22, a0 = -0.5, cr = Math.cos((rot * Math.PI) / 180), sr = Math.sin((rot * Math.PI) / 180);
  const out: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 - u * turns * Math.PI * 2;
    const rx = (w / 2) * (0.97 + 0.04 * Math.sin(u * 7.3) + 0.09 * u), ry = (h / 2) * (0.97 + 0.05 * Math.cos(u * 5.1) + 0.1 * u);
    const x = 0.02 * w * u + rx * Math.cos(a), y = -0.05 * h * u + ry * Math.sin(a);
    out.push(`${(cx + x * cr - y * sr).toFixed(1)} ${(cy + x * sr + y * cr).toFixed(1)}`);
  }
  return "M " + out.join(" L ");
}
/* gribouillis qui barre (zigzag serré) */
function scribble(x: number, y: number, w: number, h: number, seed: number) {
  const pts: string[] = [];
  const n = 13;
  for (let i = 0; i <= n; i++) pts.push(`${(x + (w * i) / n + (rnd(seed + i) - 0.5) * 14).toFixed(1)} ${(y + (i % 2 ? -h / 2 : h / 2) + (rnd(seed + i + 50) - 0.5) * 16).toFixed(1)}`);
  return "M " + pts.join(" L ");
}
const Stroke: React.FC<{ d: string; p: number; w?: number }> = ({ d, p, w = 1 }) => p <= 0 ? null : (
  <>{[[p - 0.05, 7], [p - 0.02, 5.4], [p, 3.6]].map(([e, sw], i) => <path key={i} d={d} pathLength={1} fill="none" stroke={PEN} strokeWidth={(sw as number) * w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${Math.max(0, e as number)} 2`} />)}</>
);

/* ---- la goutte : posée sur chaque grand mot, puis glisse et tombe sur le suivant ---- */
function dropPath(t: number): { x: number; y: number; h: number; lands: number[] } {
  const rests = B.map(restAt);
  // fin : le point final de « médecine »
  const last = B[5];
  const period: [number, number] = [X0 + mw(last.big, last.fs) + 34, last.y - R + 2];
  rests[5] = period;
  const fallT = [2.55, 5.75, 8.95, 11.95, 14.95]; // départs des chutes
  for (let i = 0; i < 5; i++) {
    const t0 = fallT[i], T = 0.75;
    if (t < t0) {
      // posée sur le mot i (sauf la ligne « arrêtée. » où elle marche sous le mot qui s'écrit)
      if (i === 2 && t > 6.75) { const k = ez(t, 6.75, 8.3, Easing.bezier(0.3, 0.1, 0.7, 1)); return { x: lerp(X0 + 40, rests[2][0], k), y: rests[2][1], h: 0, lands: [] }; }
      if (i === 4 && t > 13.55 && t < 14.4) { const u = (t - 13.6) / 0.5; const u2 = (t - 14.05) / 0.35; const h = u > 0 && u < 1 ? 4 * 110 * u * (1 - u) : u2 > 0 && u2 < 1 ? 4 * 60 * u2 * (1 - u2) : 0; return { x: rests[4][0], y: rests[4][1], h, lands: [14.1, 14.4] }; }
      return { x: rests[i][0], y: rests[i][1], h: 0, lands: [] };
    }
    if (t < t0 + T) {
      // glisse vers le bord du mot puis chute en parabole jusqu'au mot suivant
      const u = (t - t0) / T;
      const a = rests[i], b = rests[i + 1];
      const x = lerp(a[0], b[0], Easing.bezier(0.2, 0, 0.4, 1)(u));
      const y = a[1] + (b[1] - a[1]) * u * u - 90 * Math.sin(Math.PI * u) * 0.4;
      return { x, y, h: 0, lands: [t0 + T] };
    }
  }
  return { x: rests[5][0], y: rests[5][1], h: 0, lands: [15.7] };
}
/* caméra : suit les lignes, arrivées longues */
function camY(t: number) {
  const ys = B.map((b) => b.y - 40);
  const starts = [2.65, 5.85, 9.05, 12.05, 15.05];
  let y = ys[0];
  for (let i = 0; i < 5; i++) y = lerp(y, ys[i + 1], ez(t, starts[i], starts[i] + 1.3));
  return y;
}

export const PlancheParcours: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 12);
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  const flicker = 1 + 0.012 * (rnd(seed) - 0.5) * 2;
  const cy = camY(t);
  const s = 1;
  const sc = (x: number, y: number): [number, number] => [x, y - cy + 960];
  const dp = dropPath(t), da = dropPath(t - 1 / 60), db = dropPath(t + 1 / 60);
  const P = sc(dp.x, dp.y);
  const vx = (db.x - da.x) * 30, vy = (db.y - da.y) * 30 - (db.h - da.h) * 30;
  const d = dropD({ t, cx: P[0], cy: P[1], R, vx, vy: vy, h: dp.h, lands: [3.3, 6.5, 9.7, 12.7, 14.1, 14.4, 15.7], brakes: [8.3] });
  const boil = (id: string) => <filter id={id} x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={Math.floor(seed / 3) % 6} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={3} result="b" /><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={3} result="hi" /><feDisplacementMap in="b" in2="hi" scale={1.6} /></filter>;
  // « arrêtée. » s'écrit lettre par lettre, puis s'arrête net
  const arr = B[2].big;
  const nArr = t < 6.75 ? 0 : Math.min(arr.length, 1 + Math.floor((t - 6.75) * 5.2));
  const joy = [13.65, 14.1].map((t0) => (t - t0) / 0.6).find((u) => u >= 0 && u < 1);
  const paperPose = (() => { if (t < 9.75) return null; const tq = 9.75 + Math.floor((t - 9.75) * 6.5) / 6.5; const k = ez(tq, 9.75, 10.35); return { s: 1 + 0.12 * (1 - k), r: -2 + 7 * (1 - k), lift: 1 - k }; })();
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)`, filter: `brightness(${flicker})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="g" patternUnits="userSpaceOnUse" width={60} height={60} y={-cy % 60}><path d="M0 0H60M0 0V60" stroke="rgba(42,42,39,.1)" strokeWidth={1.5} fill="none" /></pattern>
            {boil("bo")}
            <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={12} /></filter>
            <filter id="mk"><feTurbulence type="fractalNoise" baseFrequency="0.04 0.3" seed={2} /><feDisplacementMap in="SourceGraphic" scale={10} /></filter>
          </defs>
          <rect width={1080} height={1920} fill="url(#g)" />
          <g transform={`translate(0 ${960 - cy})`}>
            {B.map((b, i) => {
              const on = t >= b.t;
              const big = t >= b.t + 0.45;
              const tq = b.t + 0.45 + Math.floor(Math.max(0, t - b.t - 0.45) * 6.5) / 6.5;
              const k = ez(tq, b.t + 0.45, b.t + 1.0);
              const bigTxt = i === 2 ? arr.slice(0, nArr) : b.big;
              return (
                <g key={i}>
                  {/* 4 : papier découpé qui se pose en stop-motion */}
                  {i === 3 && paperPose && (
                    <g transform={`translate(540 ${b.y - 60}) rotate(${paperPose.r}) scale(${paperPose.s}) translate(-540 ${-(b.y - 60)})`}>
                      {paperPose.lift > 0.05 && <polygon points={torn(70, b.y - 300, 940, 380, 7)} fill={INK} opacity={0.16 * paperPose.lift} filter="url(#sh)" transform="translate(10 18)" />}
                      <polygon points={torn(70, b.y - 300, 940, 380, 7)} fill={SHEET} stroke={INK} strokeOpacity={0.15} strokeWidth={1.2} />
                    </g>
                  )}
                  {/* 5 : surligneur derrière « l'IMAT. » */}
                  {i === 4 && <rect x={X0 - 14} y={b.y - 0.62 * b.fs} width={(mw(b.big, b.fs) + 30) * ez(t, 13.15, 13.55, Easing.bezier(0.4, 0, 0.2, 1))} height={0.66 * b.fs} fill={MINT} filter="url(#mk)" transform={`rotate(-1.2 ${X0} ${b.y})`} />}
                  <g transform={i === 3 && paperPose ? `translate(540 ${b.y - 60}) rotate(${paperPose.r}) scale(${paperPose.s}) translate(-540 ${-(b.y - 60)})` : undefined}>
                    {on && <text x={X0 + 4} y={b.y - b.fs * 0.86 - (/[A-Z]/.test(b.on) ? 70 : 20)} fontFamily={SANS} fontWeight={600} fontSize={54} fill={INK}>{b.small}</text>}
                    {(big || i === 2) && <text x={X0} y={b.y} fontFamily={SERIF} fontSize={b.fs} letterSpacing={-0.03 * b.fs} fill={INK}
                      transform={i === 2 || i === 3 ? undefined : `translate(0 ${-12 * (1 - k)}) rotate(${4 * (1 - k)} ${X0} ${b.y}) scale(${1 + 0.08 * (1 - k)})`} style={{ transformOrigin: `${X0}px ${b.y}px` }}>{bigTxt}</text>}
                  </g>
                </g>
              );
            })}
            {/* 2 : le stylo barre « PACES. », deux fois */}
            <g filter="url(#bo)">
              <Stroke d={scribble(X0 - 10, B[1].y - 0.4 * B[1].fs, mw(B[1].big, B[1].fs) + 10, 64, 3)} p={ez(t, 4.25, 4.7, Easing.bezier(0.3, 0, 0.3, 1))} w={0.9} />
              <Stroke d={scribble(X0 - 4, B[1].y - 0.26 * B[1].fs, mw(B[1].big, B[1].fs) + 4, 56, 9)} p={ez(t, 4.95, 5.4, Easing.bezier(0.3, 0, 0.3, 1))} w={0.9} />
            </g>
            {/* 5 : ondes de joie (discrètes) */}
            {joy !== undefined && (() => { const g = Easing.bezier(0.2, 0.9, 0.3, 1)(cl(joy / 0.45)), fo = 1 - cl((joy - 0.6) / 0.4); const c = [dp.x, dp.y - dp.h];
              return <g stroke={PEN} strokeWidth={4} strokeLinecap="round" opacity={fo}>{[-90, -135, -45].map((deg) => { const an = (deg * Math.PI) / 180, r0 = R + 16 + 10 * g, len = 15 * g * fo + 2;
                return <line key={deg} x1={c[0] + Math.cos(an) * r0} y1={c[1] + Math.sin(an) * r0} x2={c[0] + Math.cos(an) * (r0 + len)} y2={c[1] + Math.sin(an) * (r0 + len)} />; })}</g>; })()}
          </g>
          {dp.h > 0.5 && <ellipse cx={P[0]} cy={P[1] + R} rx={R * 0.85} ry={R * 0.2} fill={INK} opacity={0.14} style={{ filter: "blur(4px)" }} />}
          <path d={d} fill={BROWN} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
