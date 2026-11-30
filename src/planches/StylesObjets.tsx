import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";

/* Planche — trois styles pour les objets : actuel (autocollant, marge affinée), anime (contours nets, cel-shading), doodle (trait libre, couleur décalée). */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", MUTED = "#7A7872", BG = "#E9E9E6";
const MINT_D = "#97C7B8", BROWN_D = "#26130F", SHEET = "#F4F3EF";
export const STYLES_DURATION = 8 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1);
const ez = (t: number, a: number, b: number, e = OUT) => e(cl((t - a) / (b - a)));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const TUBE = "M -60 -130 C -70 -60 -40 -10 0 10 C 40 -10 70 -60 60 -130 M 0 10 C 0 60 -10 90 30 110";

/* ---------- actuel ---------- */
const Actuel = [
  () => <g filter="url(#margin)"><path d={TUBE} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" /><circle cx={-60} cy={-138} r={12} fill={BROWN} /><circle cx={60} cy={-138} r={12} fill={BROWN} /><circle cx={52} cy={124} r={34} fill={INK} /><circle cx={52} cy={124} r={20} fill={MINT} /></g>,
  () => <g filter="url(#margin)"><rect x={-90} y={-150} width={180} height={300} fill={INK} /><rect x={-78} y={-138} width={156} height={288} fill={MINT} /><g transform="translate(-78 0) scale(0.55 1) translate(78 0)"><rect x={-78} y={-138} width={156} height={288} fill={BROWN} /><circle cx={56} cy={6} r={9} fill={SHEET} /></g></g>,
  () => <g filter="url(#margin)" transform="rotate(-35)"><rect x={-14} y={60} width={28} height={110} rx={10} fill={BROWN} /><circle r={78} fill={INK} /><circle r={62} fill={MINT} /></g>,
];

/* ---------- anime : contour épais net, aplat, ombre franche (cel), reflets ---------- */
const O = 7; // contour
const Anime = [
  () => <g>
    <path d={TUBE} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
    <path d={TUBE} fill="none" stroke="#55544E" strokeWidth={12} strokeLinecap="round" />
    <path d="M -64 -120 C -70 -70 -50 -30 -20 -6" fill="none" stroke={PAPER} strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />
    {[-60, 60].map((x) => <g key={x}><circle cx={x} cy={-138} r={15} fill={BROWN} stroke={INK} strokeWidth={O - 2} /><circle cx={x - 5} cy={-143} r={4} fill={PAPER} /></g>)}
    <circle cx={52} cy={124} r={40} fill={INK} />
    <circle cx={52} cy={124} r={27} fill={MINT} />
    <path d="M 52 151 A 27 27 0 0 0 79 124 A 22 22 0 0 1 52 145 Z" fill={MINT_D} />
    <ellipse cx={42} cy={113} rx={8} ry={5} fill={PAPER} transform="rotate(-30 42 113)" />
  </g>,
  () => <g>
    <rect x={-92} y={-152} width={184} height={304} rx={8} fill={INK} />
    <rect x={-78} y={-138} width={156} height={288} fill={MINT} />
    <rect x={-78} y={-138} width={156} height={40} fill={MINT_D} />
    <g transform="translate(-78 0) scale(0.55 1) translate(78 0)">
      <rect x={-78} y={-138} width={156} height={288} fill={BROWN} stroke={INK} strokeWidth={O} />
      <rect x={30} y={-138} width={48} height={288} fill={BROWN_D} />
      <circle cx={52} cy={6} r={11} fill={SHEET} stroke={INK} strokeWidth={4} /><circle cx={49} cy={3} r={3.5} fill={PAPER} />
    </g>
    <path d="M -10 -120 L 30 -120 L -40 120 L -78 120 Z" fill={PAPER} opacity={0.35} />
  </g>,
  () => <g transform="rotate(-35)">
    <rect x={-17} y={58} width={34} height={116} rx={14} fill={BROWN} stroke={INK} strokeWidth={O} />
    <rect x={4} y={64} width={8} height={104} rx={4} fill={BROWN_D} />
    <circle r={82} fill={INK} />
    <circle r={64} fill={MINT} />
    <path d="M 0 64 A 64 64 0 0 0 64 0 A 52 52 0 0 1 0 54 Z" fill={MINT_D} />
    <path d="M -40 -22 L -22 -44" stroke={PAPER} strokeWidth={10} strokeLinecap="round" />
    <path d="M -38 2 L -8 -36" stroke={PAPER} strokeWidth={5} strokeLinecap="round" />
  </g>,
];

/* ---------- doodle : trait libre vivant, couleur décalée en hachures ---------- */
const Doodle: ((seed: number) => React.ReactNode)[] = [
  () => <g>
    <g transform="translate(7 6)"><circle cx={52} cy={124} r={24} fill={MINT} /></g>
    <g filter="url(#boil)" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <path d={TUBE} /><path d="M -56 -128 C -64 -64 -36 -14 2 6 C 44 -14 66 -64 64 -126" opacity={0.7} />
      <circle cx={-60} cy={-138} r={11} /><circle cx={60} cy={-138} r={11} />
      <path d="M 18 124 A 34 34 0 1 0 52 90 A 36 36 0 0 0 20 112" />
    </g>
  </g>,
  () => <g>
    <g transform="translate(8 6)"><rect x={-78} y={-138} width={156} height={288} fill={MINT} /><rect x={-78} y={-138} width={86} height={288} fill="url(#hatchB)" /></g>
    <g filter="url(#boil)" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -90 152 L -92 -150 L 92 -148 L 90 154" />
      <path d="M -78 150 L -78 -138 L 8 -126 L 6 140 Z" />
      <circle cx={-6} cy={8} r={6} />
    </g>
  </g>,
  () => <g transform="rotate(-35)">
    <g transform="translate(7 5)"><circle r={58} fill={MINT} /><rect x={-12} y={64} width={24} height={104} fill="url(#hatchB)" /></g>
    <g filter="url(#boil)" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 70 -10 A 72 72 0 1 0 64 30 A 74 74 0 0 0 72 -6" />
      <path d="M -14 66 L -12 172 L 14 170 L 14 66" />
      <path d="M -36 -18 C -30 -30 -24 -36 -14 -42" />
    </g>
  </g>,
];

export const PlancheStyles: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 12);
  const rows = [{ name: "Actuel (marge affinée)", items: Actuel.map((f) => f()) }, { name: "Anime", items: Anime.map((f) => f()) }, { name: "Doodle", items: Doodle.map((f) => f(seed)) }];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="margin" x="-30%" y="-30%" width="160%" height="160%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={7} result="n" />
            <feDisplacementMap in="d" in2="n" scale={5} result="dd" />
            <feFlood floodColor={PAPER} /><feComposite in2="dd" operator="in" result="m" />
            <feMerge><feMergeNode in="m" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="boil" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={Math.floor(seed / 3) % 6} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={5} /></filter>
          <pattern id="hatchB" patternUnits="userSpaceOnUse" width={9} height={9} patternTransform="rotate(40)"><path d="M0 0V9" stroke={BROWN} strokeWidth={3.5} /></pattern>
        </defs>
        {rows.map((row, r) => (
          <g key={r}>
            <text x={60} y={150 + r * 600} fontFamily={SANS} fontWeight={600} fontSize={34} fill={MUTED}>{row.name}</text>
            {row.items.map((it, c) => {
              const t0 = 0.3 + r * 0.9 + c * 0.25;
              if (t < t0) return null;
              const tq = t0 + Math.floor((t - t0) * 6.5) / 6.5, k = ez(tq, t0, t0 + 0.6);
              return <g key={c} transform={`translate(${200 + c * 340} ${400 + r * 600 - 20 * (1 - k)}) scale(${0.78 * (1 + 0.1 * (1 - k))}) rotate(${(rnd(r * 9 + c) - 0.5) * 8 * (1 - k)})`}>{it}</g>;
            })}
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
