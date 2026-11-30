import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";

/* Planche — kit d'accessoires, même écriture que le collage : aplats de la palette découpés comme des autocollants
   (marge de papier), détails au trait charbon, posés en stop-motion sur fond charbon ; un petit geste chacun. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C", MUTED = "#8E8B84", SHEET = "#F4F3EF";
export const ACCESSOIRES_DURATION = 12 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1);
const ez = (t: number, a: number, b: number, e = OUT) => e(cl((t - a) / (b - a)));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const M = 14; // marge « autocollant »

/* chaque objet : silhouette (pour la marge) + dessin, centré sur 0,0, ~300 px */
type Prop = { name: string; draw: (t: number, seed: number) => React.ReactNode };
const Sticker: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <g filter="url(#margin)">{children}</g>
    <g>{children}</g>
  </g>
);
const PROPS: Prop[] = [
  { name: "Stéthoscope", draw: (t) => { const sw = 6 * Math.sin(t * 2.2) * Math.exp(-Math.max(0, t - 1.5) * 0.25);
    return <g transform={`rotate(${sw} 0 -120)`}>
      <path d="M -60 -130 C -70 -60 -40 -10 0 10 C 40 -10 70 -60 60 -130" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M 0 10 C 0 60 -10 90 30 110" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle cx={-60} cy={-138} r={12} fill={BROWN} /><circle cx={60} cy={-138} r={12} fill={BROWN} />
      <circle cx={52} cy={124} r={34} fill={INK} /><circle cx={52} cy={124} r={20} fill={MINT} />
    </g>; } },
  { name: "Diplôme", draw: (t) => <g transform={`translate(0 ${3 * Math.sin(t * 1.7)}) rotate(-12)`}>
      <rect x={-130} y={-34} width={260} height={68} rx={34} fill={SHEET} />
      <ellipse cx={-130} cy={0} rx={18} ry={34} fill="#E7E5DF" /><ellipse cx={-130} cy={0} rx={7} ry={20} fill={INK} opacity={0.25} />
      <rect x={-14} y={-38} width={30} height={76} fill={BROWN} />
      <path d="M 1 38 L -16 96 L 1 84 L 18 96 Z" fill={BROWN} />
    </g> },
  { name: "Carton", draw: (t) => { const o = ez(t, 5.4, 6.4); return <g>
      <rect x={-120} y={-50} width={240} height={150} fill={BROWN} />
      <rect x={-40} y={-10} width={80} height={40} fill={SHEET} /><rect x={-28} y={2} width={56} height={4} fill={INK} /><rect x={-28} y={14} width={38} height={4} fill={INK} />
      <g transform={`translate(-120 -50) scale(1 ${1 - 1.6 * o}) translate(120 50)`}><polygon points="-120,-50 0,-50 -10,-92 -126,-86" fill="#4A2A23" /></g>
      <g transform={`translate(120 -50) scale(1 ${1 - 1.6 * o}) translate(-120 50)`}><polygon points="0,-50 120,-50 126,-86 10,-92" fill="#4A2A23" /></g>
    </g>; } },
  { name: "Porte", draw: (t) => { const o = ez(t, 6.2, 7.6); return <g>
      <rect x={-90} y={-150} width={180} height={300} fill={INK} />
      <rect x={-78} y={-138} width={156} height={288} fill={MINT} />
      <g transform={`translate(-78 0) scale(${1 - 0.62 * o} 1) translate(78 0)`}>
        <rect x={-78} y={-138} width={156} height={288} fill={BROWN} />
        <rect x={-58} y={-112} width={116} height={100} fill="none" stroke="#4A2A23" strokeWidth={6} />
        <rect x={-58} y={8} width={116} height={110} fill="none" stroke="#4A2A23" strokeWidth={6} />
        <circle cx={56} cy={6} r={9} fill={SHEET} />
      </g>
    </g>; } },
  { name: "Calendrier", draw: (t, seed) => { const p = ez(t, 7.2, 7.9, Easing.bezier(0.35, 0, 0.2, 1));
    return <g>
      <rect x={-120} y={-130} width={240} height={260} fill={SHEET} />
      <rect x={-120} y={-130} width={240} height={56} fill={INK} />
      {[-70, 70].map((x) => <rect key={x} x={x - 6} y={-146} width={12} height={34} rx={6} fill={BROWN} />)}
      {Array.from({ length: 20 }, (_, k) => <rect key={k} x={-100 + (k % 5) * 42} y={-56 + Math.floor(k / 5) * 44} width={30} height={30} fill={INK} opacity={0.12} />)}
      {p > 0 && <circle cx={-100 + 3 * 42 + 15} cy={-56 + 2 * 44 + 15} r={26} pathLength={1} fill="none" stroke={PEN} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${p * 1.1} 2`} transform={`rotate(-80 ${-100 + 3 * 42 + 15} ${-56 + 2 * 44 + 15})`} filter="url(#boil)" />}
    </g>; } },
  { name: "Grille de réponses", draw: (t) => { const n = Math.floor(cl((t - 5.0) / 2.4) * 8);
    const fills = [1, 3, 0, 4, 2, 2, 1, 3];
    return <g>
      <rect x={-110} y={-140} width={220} height={280} fill={SHEET} />
      {Array.from({ length: 8 }, (_, r) => <g key={r}>{[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={-64 + j * 32} cy={-106 + r * 30} r={10} fill={r < n && fills[r] === j ? INK : "none"} stroke={INK} strokeOpacity={0.5} strokeWidth={2} />)}</g>)}
    </g>; } },
  { name: "Loupe", draw: (t) => { const x = 18 * Math.sin(t * 0.9), y = 10 * Math.sin(t * 1.3);
    return <g transform={`translate(${x} ${y}) rotate(-35)`}>
      <rect x={-14} y={60} width={28} height={110} rx={10} fill={BROWN} />
      <circle cx={0} cy={0} r={78} fill={INK} /><circle cx={0} cy={0} r={62} fill={MINT} opacity={0.85} />
      <path d="M -34 -30 A 46 46 0 0 1 10 -50" fill="none" stroke={PAPER} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
    </g>; } },
  { name: "Livre", draw: (t) => { const o = ez(t, 6.0, 7.2, Easing.bezier(0.2, 0.55, 0.1, 1)); const sx = Math.cos(Math.PI * o);
    return <g>
      <rect x={-110} y={-140} width={220} height={280} fill={SHEET} />
      {[0, 1, 2].map((k) => <line key={k} x1={-80} y1={-60 + k * 30} x2={80} y2={-60 + k * 30} stroke={INK} strokeOpacity={0.25} strokeWidth={4} />)}
      <g transform={`translate(-110 0) scale(${sx} 1) translate(110 0)`}>
        <rect x={-110} y={-140} width={220} height={280} fill={sx > 0 ? BROWN : "#E7E5DF"} />
        {sx > 0 && <><rect x={-110} y={-140} width={22} height={280} fill="#4A2A23" /><rect x={-60} y={-70} width={120} height={10} fill={SHEET} /><rect x={-60} y={-46} width={80} height={10} fill={SHEET} /></>}
      </g>
    </g>; } },
];

export const PlancheAccessoires: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 12);
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  const flicker = 1 + 0.012 * (rnd(seed) - 0.5) * 2;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)`, filter: `brightness(${flicker})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={5} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.18 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
            {/* marge de papier : on épaissit la silhouette, on la rend irrégulière, on la passe en papier */}
            <filter id="margin" x="-30%" y="-30%" width="160%" height="160%">
              <feMorphology in="SourceAlpha" operator="dilate" radius={M} result="d" />
              <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={7} result="n" />
              <feDisplacementMap in="d" in2="n" scale={8} result="dd" />
              <feFlood floodColor={PAPER} /><feComposite in2="dd" operator="in" />
            </filter>
            <filter id="boil" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={Math.floor(seed / 3) % 6} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={3} /></filter>
            <filter id="sh" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={14} /></filter>
          </defs>
          <rect width={1080} height={1920} fill={INK} filter="url(#grain)" opacity={0.6} />
          {PROPS.map((p, i) => {
            const cx = 270 + (i % 2) * 540, cy = 300 + Math.floor(i / 2) * 430;
            const t0 = 0.3 + i * 0.42;
            if (t < t0) return null;
            const tq = t0 + Math.floor((t - t0) * 6.5) / 6.5;
            const k = ez(tq, t0, t0 + 0.62), lift = 1 - k;
            const r = (rnd(i * 7 + 1) - 0.5) * 10 + (rnd(i * 3) - 0.5) * 14 * lift;
            return (
              <g key={i}>
                {lift > 0.03 && <circle cx={cx + 12} cy={cy + 30} r={150} fill="#000" opacity={0.25 * lift} filter="url(#sh)" />}
                <g transform={`translate(${cx} ${cy - 26 * lift}) rotate(${r}) scale(${1 + 0.1 * lift})`}>
                  <Sticker>{p.draw(t - t0, seed)}</Sticker>
                </g>
                <text x={cx} y={cy + 195} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={26} fill={MUTED} opacity={k}>{p.name}</text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
