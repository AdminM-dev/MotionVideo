import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND } from "../fonts";

/* Planche — style bic sur des objets : chaque objet se dessine trait par trait (droites qui débordent,
   courbes repassées 2–3 fois), puis le trait vit. Ombrage : aucun ou griffonné. 1080 × 1920. */
const FPS = 30;
const PAPER = "#FDFCFB", MINT = "#BFE0D6", BIC = "#1E3A9A", BROWN = "#3B1F1A";
export const BIC_DURATION = 9 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type P = [number, number];

/* droite qui déborde (un passage) */
function line(a: P, b: P, s: number, over = 16, jit = 2.5) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const r = (k: number) => (rnd(s * 9.1 + k) - 0.5) * 2;
  const o1 = over * Math.abs(r(1)), o2 = over * Math.abs(r(2)), bow = r(3) * Math.min(6, l * 0.02);
  const A: P = [a[0] - ux * o1 + r(4) * jit, a[1] - uy * o1 + r(5) * jit], B: P = [b[0] + ux * o2 + r(6) * jit, b[1] + uy * o2 + r(7) * jit];
  return `M ${A[0].toFixed(1)} ${A[1].toFixed(1)} Q ${((A[0] + B[0]) / 2 - uy * bow).toFixed(1)} ${((A[1] + B[1]) / 2 + ux * bow).toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
}
type Stroke = { d: string; w: number; o: number };
/* un objet = liste de traits ; les courbes sont repassées avec un léger décalage */
function curve(d: string, s: number, passes = 2): Stroke[] {
  return Array.from({ length: passes }, (_, p) => ({ d: p === 0 ? d : `M0 0` + "", w: p ? 1.6 : 2.6, o: p ? 0.55 : 0.92, dx: (rnd(s + p) - 0.5) * 5, dy: (rnd(s + p + 9) - 0.5) * 5, base: d } as any)).map((x: any) => ({ d: x.base, w: x.w, o: x.o, dx: x.dx, dy: x.dy } as any));
}
function lines(pts: P[], closed: boolean, s: number, passes = 2): Stroke[] {
  const out: Stroke[] = [];
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) for (let p = 0; p < passes; p++) out.push({ d: line(pts[i], pts[(i + 1) % pts.length], s + i * 7 + p * 31), w: p ? 1.6 : 2.6, o: p ? 0.5 : 0.92 });
  return out;
}
const ell = (cx: number, cy: number, rx: number, ry: number, a0 = 0, turns = 1.06) => {
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) { const a = a0 + (i / 48) * Math.PI * 2 * turns; pts.push(`${(cx + rx * Math.cos(a)).toFixed(1)} ${(cy + ry * Math.sin(a)).toFixed(1)}`); }
  return "M " + pts.join(" L ");
};
/* ombrage griffonné adouci */
function scribble(o: P, u: P, v: P, s: number, gap = 11): Stroke[] {
  const lu = Math.hypot(u[0], u[1]), n = Math.floor(lu / gap), out: Stroke[] = [];
  let d = "", run = 0;
  const flush = (k: number) => { if (d) out.push({ d, w: 1.3 + 0.5 * rnd(s + k), o: 0.35 + 0.3 * rnd(s + k * 3) }); d = ""; run = 0; };
  for (let i = 0; i <= n; i++) {
    if (rnd(s + i * 11) < 0.12) { flush(i); continue; }
    const k = (i + (rnd(s + i) - 0.5) * 0.5) / n, top = 0.05 + 0.15 * rnd(s + i * 3), bot = Math.min(1.03, (1 - 0.5 * k * k) * (0.8 + 0.2 * rnd(s + i * 7)));
    const A: P = [o[0] + u[0] * k + v[0] * top, o[1] + u[1] * k + v[1] * top], B: P = [o[0] + u[0] * (k + 0.35 / n) + v[0] * bot, o[1] + u[1] * (k + 0.35 / n) + v[1] * bot];
    d += d ? ` Q ${(A[0] - 1).toFixed(1)} ${(A[1] + 2).toFixed(1)} ${A[0].toFixed(1)} ${A[1].toFixed(1)}` : `M ${A[0].toFixed(1)} ${A[1].toFixed(1)}`;
    d += ` L ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
    if (++run > 6) flush(i);
  }
  flush(999);
  return out;
}

type Obj = { name: string; cx: number; cy: number; t0: number; fills: (s: number) => React.ReactNode; strokes: (s: number) => Stroke[]; shade: (s: number) => Stroke[] };
const TUBE = "M -60 -130 C -70 -60 -40 -10 0 10 C 40 -10 70 -60 60 -130";
const TUBE2 = "M 0 10 C 0 60 -10 90 30 110";
const OBJS: Obj[] = [
  { name: "stéthoscope", cx: 290, cy: 560, t0: 0.4,
    fills: () => <circle cx={60} cy={130} r={26} fill={MINT} transform="translate(6 5)" />,
    strokes: (s) => [...curve(TUBE, s, 3), ...curve(TUBE2, s + 5, 3), ...curve(ell(-60, -140, 11, 11), s + 7), ...curve(ell(60, -140, 11, 11), s + 8), ...curve(ell(52, 124, 34, 34, 1), s + 9, 3), ...curve(ell(52, 124, 20, 20, 2), s + 10)],
    shade: (s) => scribble([70, 100], [0, 52], [14, 0], s, 9) },
  { name: "porte", cx: 790, cy: 560, t0: 1.6,
    fills: () => <rect x={14} y={-150} width={60} height={300} fill={MINT} transform="translate(8 6)" />,
    strokes: (s) => [...lines([[-90, 160], [-90, -170], [90, -170], [90, 160]], false, s), ...lines([[-76, 150], [-76, -156], [10, -140], [12, 136]], true, s + 20), ...curve(ell(-6, 0, 6, 6), s + 33)],
    shade: (s) => scribble([-72, -148], [0, 290], [78, 6], s, 12) },
  { name: "livre", cx: 290, cy: 1190, t0: 2.9,
    fills: () => null,
    strokes: (s) => [...curve("M -170 -80 Q -90 -110 0 -80 Q 90 -110 170 -80 L 170 110 Q 90 80 0 110 Q -90 80 -170 110 Z", s, 3), ...curve("M 0 -80 L 0 110", s + 3, 2), ...lines([[-140, -40], [-30, -46]], false, s + 5, 1), ...lines([[-140, -10], [-40, -14]], false, s + 6, 1), ...lines([[30, -44], [140, -40]], false, s + 7, 1), ...lines([[30, -14], [130, -10]], false, s + 8, 1)],
    shade: (s) => scribble([-30, -76], [0, 180], [26, 0], s, 10) },
  { name: "loupe", cx: 790, cy: 1180, t0: 4.1,
    fills: () => <circle cx={-20} cy={-20} r={66} fill={MINT} transform="translate(7 6)" />,
    strokes: (s) => [...curve(ell(-20, -20, 82, 82, 0.4, 1.12), s, 3), ...curve(ell(-20, -20, 68, 68, 2.2, 1.05), s + 4, 2), ...lines([[38, 40], [120, 122], [138, 104], [56, 22]], false, s + 9), ...curve("M -66 -40 Q -60 -70 -32 -84", s + 12, 1)],
    shade: (s) => scribble([60, 60], [60, 60], [-16, 16], s, 9) },
];

export const PlancheBic: React.FC<{ shading: "none" | "scribble" }> = ({ shading }) => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const s = Math.floor(raw * 4) * 17 + 3; // le trait vit ~4 fois par seconde
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.07) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.07) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {OBJS.map((ob, i) => {
          if (t < ob.t0) return null;
          const strokes = [...ob.strokes(s), ...(shading === "scribble" ? ob.shade(s + 50) : [])];
          const P = cl((t - ob.t0) / 1.1); // l'objet se dessine en ~1,1 s
          const N = strokes.length;
          const fillK = cl((t - ob.t0 - 0.9) / 0.3);
          return (
            <g key={i} transform={`translate(${ob.cx} ${ob.cy})`}>
              <g opacity={fillK}>{ob.fills(s)}</g>
              {strokes.map((st: any, k) => {
                const local = cl(P * N * 0.55 - k * 0.55 + 0.55 * 0 + 0) ;
                const prog = cl(P * (N + 2) / 1 - k) ;
                if (prog <= 0) return null;
                return <path key={k} d={st.d} transform={st.dx ? `translate(${st.dx} ${st.dy})` : undefined} pathLength={1} fill="none" stroke={BIC} strokeWidth={st.w} strokeOpacity={st.o} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${cl(prog)} 2`} />;
              })}
              <text x={0} y={240} textAnchor="middle" fontFamily={HAND} fontSize={40} fill={BIC} opacity={cl((t - ob.t0 - 1.1) / 0.3)}>{ob.name}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
