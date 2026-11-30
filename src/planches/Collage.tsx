import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Planche — collage tout dessiné : papiers déchirés (fibre visible) ou coupés, une texture par papier,
   assemblage en stop-motion, dézoom révélateur, annotation au stylo, la goutte se pose. 12 i/s, pellicule. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C";
export const COLLAGE_DURATION = 11 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1);
const ez = (t: number, a: number, b: number, e = OUT) => e(cl((t - a) / (b - a)));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const I = EU.centers.italy as number[];

/* contour de papier : déchiré (irrégulier, fin) ou coupé (presque droit) */
function shape(w: number, h: number, seed: number, torn: boolean) {
  const pts: string[] = [];
  const amp = torn ? 9 : 2.2, step = torn ? 9 : 60;
  const edge = (x0: number, y0: number, x1: number, y1: number, k: number) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let i = 0; i < n; i++) {
      const u = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny);
      const j = (rnd(seed + k * 97 + i) - 0.5) * amp + (torn ? Math.sin(u * 9 + seed) * amp * 0.4 : 0);
      pts.push(`${(x0 + (x1 - x0) * u + (nx / l) * j).toFixed(1)},${(y0 + (y1 - y0) * u + (ny / l) * j).toFixed(1)}`);
    }
  };
  const c = torn ? 0 : 3;
  edge(0, c, w, 0, 1); edge(w, 0, w - c, h, 2); edge(w - c, h, 0, h - c, 3); edge(0, h - c, 0, c, 4);
  return pts.join(" ");
}
/* pose en stop-motion */
function pose(t: number, t0: number) {
  if (t < t0) return null;
  const tq = t0 + Math.floor((t - t0) * 6.5) / 6.5;
  const k = ez(tq, t0, t0 + 0.62);
  return { lift: 1 - k, r: (rnd(t0 * 13) - 0.5) * 12 * (1 - k), s: 1 + 0.1 * (1 - k) };
}

type Piece = { id: string; x: number; y: number; w: number; h: number; r: number; t: number; torn: boolean; fill: string; tex: string; seed: number };
const PIECES: Piece[] = [
  { id: "base", x: 80, y: 430, w: 920, h: 1120, r: -1.5, t: -1, torn: true, fill: "#F4F3EF", tex: "grid", seed: 3 },
  { id: "map", x: 300, y: 560, w: 520, h: 620, r: 4, t: 0.35, torn: true, fill: "#FAF9F6", tex: "none", seed: 11 },
  { id: "s1", x: 120, y: 520, w: 400, h: 96, r: -5, t: 1.45, torn: false, fill: INK, tex: "grain", seed: 21 },
  { id: "s2", x: 560, y: 640, w: 420, h: 96, r: 6, t: 2.2, torn: false, fill: "#FAF9F6", tex: "grain", seed: 27 },
  { id: "qcm", x: 130, y: 1110, w: 330, h: 270, r: -7, t: 3.0, torn: true, fill: "#FBFAF7", tex: "lines", seed: 33 },
  { id: "it", x: 430, y: 1200, w: 560, h: 210, r: 3, t: 3.85, torn: true, fill: BROWN, tex: "fibers", seed: 41 },
];

const Content: React.FC<{ p: Piece }> = ({ p }) => {
  if (p.id === "map") return (
    <g>
      <clipPath id="mapclip"><polygon points={shape(p.w, p.h, p.seed, true)} /></clipPath>
      <g clipPath="url(#mapclip)">
        <g transform={`translate(${p.w / 2 + 10} ${p.h / 2 + 10}) scale(0.62) translate(${-I[0]} ${-I[1]})`}>
          <path d={EU.land} fill="none" stroke={INK} strokeOpacity={0.25} strokeWidth={2.4} />
          <path d={EU.italy} fill={MINT} />
          <path d={EU.italy} fill="url(#halftone)" />
          <path d={EU.italy} fill="none" stroke={INK} strokeWidth={2.6} />
        </g>
      </g>
    </g>
  );
  if (p.id === "s1") return <text x={26} y={66} fontFamily={SANS} fontWeight={600} fontSize={56} fill={PAPER}>Médecine,</text>;
  if (p.id === "s2") return <text x={26} y={66} fontFamily={SANS} fontWeight={600} fontSize={56} fill={INK}>en anglais,</text>;
  if (p.id === "it") return <text x={34} y={150} fontFamily={SERIF} fontSize={128} letterSpacing={-3} fill={PAPER}>en Italie.</text>;
  if (p.id === "qcm") return (
    <g>
      {["A", "B", "C", "D", "E"].map((l, j) => <text key={l} x={70 + j * 50} y={52} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={22} fill={INK} opacity={0.7}>{l}</text>)}
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <text x={26} y={100 + r * 46} fontFamily={SANS} fontWeight={600} fontSize={20} fill={INK} opacity={0.5}>{r + 1}</text>
          {[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={70 + j * 50} cy={93 + r * 46} r={13} fill={(r * 2 + 1) % 5 === j ? INK : "none"} stroke={INK} strokeOpacity={0.55} strokeWidth={1.6} />)}
        </g>
      ))}
    </g>
  );
  return null;
};

export const PlancheCollage: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 12);
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  const flicker = 1 + 0.012 * (rnd(seed) - 0.5) * 2;
  // dézoom révélateur, lent
  const back = ez(t, 0.6, 7.0);
  const cx = lerp(560, 540, back), cy = lerp(870, 980, back), s = Math.exp(lerp(Math.log(1.9), Math.log(1.0), back)) * (1 + 0.03 * ez(t, 7, 11, Easing.linear));
  // la goutte tombe sur le papier brun
  const it = PIECES[5];
  const land: [number, number] = [it.x + 380, it.y - 30 + 4];
  const fallK = cl((t - 8.6) / 0.5);
  const dy = t < 8.6 ? -1400 : -1400 * (1 - fallK * fallK);
  const P: [number, number] = [(land[0] - cx) * s + 540, (land[1] + dy - cx * 0 - cy) * s + 960];
  const d = dropD({ t, cx: P[0], cy: P[1], R: 30, vx: 0, vy: t > 8.6 && t < 9.1 ? 1800 : 0, lands: [9.1] });
  const penP = ez(t, 7.55, 7.95, Easing.bezier(0.35, 0, 0.2, 1));
  const word = "le plan", nW = Math.floor(cl((t - 7.0) / 0.5) * word.length);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)`, filter: `brightness(${flicker})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="g60" patternUnits="userSpaceOnUse" width={60} height={60}><path d="M0 0H60M0 0V60" stroke="rgba(42,42,39,.09)" strokeWidth={1.5} fill="none" /></pattern>
            <pattern id="g20" patternUnits="userSpaceOnUse" width={24} height={24}><path d="M0 0H24M0 0V24" stroke="rgba(42,42,39,.08)" strokeWidth={1} fill="none" /></pattern>
            <pattern id="halftone" patternUnits="userSpaceOnUse" width={10} height={10} patternTransform="rotate(30)"><circle cx={5} cy={5} r={2.1} fill={INK} opacity={0.14} /></pattern>
            <pattern id="lines" patternUnits="userSpaceOnUse" width={10} height={46}><path d="M0 46H10" stroke="rgba(42,42,39,.12)" strokeWidth={1} /></pattern>
            <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={5} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.18 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
            <filter id="fibers"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.25" numOctaves={3} seed={8} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.16 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
            <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={14} /></filter>
            <filter id="boil" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={Math.floor(seed / 3) % 6} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={3} result="b" /><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={3} result="hi" /><feDisplacementMap in="b" in2="hi" scale={1.6} /></filter>
          </defs>
          <rect width={1080} height={1920} fill={INK} /><rect width={1080} height={1920} fill={INK} filter="url(#grain)" opacity={0.6} />
          <g transform={`translate(540 960) scale(${s}) translate(${-cx} ${-cy})`}>
            {PIECES.map((p) => {
              const ps = p.t < 0 ? { lift: 0, r: 0, s: 1 } : pose(t, p.t);
              if (!ps) return null;
              const sh = shape(p.w, p.h, p.seed, p.torn);
              const tr = `translate(${p.x + p.w / 2} ${p.y + p.h / 2 - 30 * ps.lift}) rotate(${p.r + ps.r}) scale(${ps.s}) translate(${-p.w / 2} ${-p.h / 2})`;
              return (
                <g key={p.id}>
                  {ps.lift > 0.03 && <polygon points={sh} fill={INK} opacity={0.18 * ps.lift} filter="url(#sh)" transform={`translate(${p.x + 14} ${p.y + 22}) `} />}
                  <g transform={tr} opacity={0.97}>
                    {/* fibre blanche visible le long de la déchirure */}
                    {p.torn && <polygon points={sh} fill={PAPER} transform={`translate(-3 -3) scale(${(p.w + 6) / p.w} ${(p.h + 6) / p.h})`} />}
                    <polygon points={sh} fill={p.fill} />
                    {p.tex === "grid" && <polygon points={sh} fill="url(#g20)" />}
                    {p.tex === "lines" && <polygon points={sh} fill="url(#lines)" />}
                    {(p.tex === "grain" || p.id === "base" || p.id === "map") && <polygon points={sh} fill={p.fill} filter="url(#grain)" />}
                    {p.tex === "fibers" && <polygon points={sh} fill={p.fill} filter="url(#fibers)" />}
                    <polygon points={sh} fill="none" stroke={INK} strokeOpacity={p.fill === BROWN || p.fill === INK ? 0 : 0.12} strokeWidth={1.2} />
                    <Content p={p} />
                  </g>
                </g>
              );
            })}
            {/* annotation : « le plan » + flèche vers la carte */}
            <g filter="url(#boil)">
              <text x={92} y={1010} fontFamily={HAND} fontSize={48} fill={PEN} transform="rotate(-6 92 1010)">{word.slice(0, nW)}</text>
              {penP > 0 && <path d="M 150 950 C 170 880 230 850 318 852" pathLength={1} fill="none" stroke={PEN} strokeWidth={4} strokeLinecap="round" strokeDasharray={`${penP} 2`} />}
              {penP > 0.85 && <path d={`M 296 836 L 318 852 L 294 870`} fill="none" stroke={PEN} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          </g>
          {t > 8.6 && t < 9.1 && <ellipse cx={(land[0] - cx) * s + 540} cy={(land[1] + 30 - cy) * s + 960} rx={30 * fallK} ry={6 * fallK} fill={INK} opacity={0.16 * fallK} style={{ filter: "blur(4px)" }} />}
          {t > 8.6 && <path d={d} fill={BROWN} />}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
