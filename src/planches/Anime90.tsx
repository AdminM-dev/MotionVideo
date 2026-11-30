import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/* Planche — style animé années 90 (technique seulement) : encrage à épaisseur variable (plus épais côté ombre),
   aplats de la palette, une ombre franche (cel), reflets et étincelle ; animation limitée (peu de dessins tenus). */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", MINT_S = "#93C2B3", BROWN = "#3B1F1A", BROWN_S = "#24120E", BROWN_L = "#5A3328";
const METAL = "#D8D9D4", METAL_S = "#AEB0AA", PAGE = "#F7F5F0", PAGE_S = "#DEDBD2", BG = "#EFEDE7";
export const ANIME_DURATION = 9 * FPS;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* encrage : contour + même contour décalé vers le bas-droite = trait plus épais côté ombre */
const Ink: React.FC<{ d: string; w?: number; fill?: string }> = ({ d, w = 5, fill = "none" }) => (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={w * 0.8} strokeLinejoin="round" strokeLinecap="round" transform="translate(2.6 3)" />
    <path d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
  </g>
);
const Sparkle: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => s <= 0 ? null : (
  <path d={`M ${x} ${y - 22 * s} L ${x + 5 * s} ${y - 5 * s} L ${x + 22 * s} ${y} L ${x + 5 * s} ${y + 5 * s} L ${x} ${y + 22 * s} L ${x - 5 * s} ${y + 5 * s} L ${x - 22 * s} ${y} L ${x - 5 * s} ${y - 5 * s} Z`} fill={PAPER} stroke={INK} strokeWidth={2} />
);
const ell = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;

/* ---- objets ---- */
const Stetho: React.FC<{ pose: number; spark: number }> = ({ pose, spark }) => {
  const TUBE = "M -60 -130 C -70 -60 -40 -10 0 10 C 40 -10 70 -60 60 -130 M 0 10 C 0 60 -10 90 30 110";
  return (
    <g transform={`rotate(${[-5, 0, 5, 0][pose]} 0 -130)`}>
      <path d={TUBE} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" transform="translate(2 3)" />
      <path d={TUBE} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <path d={TUBE} fill="none" stroke="#56554F" strokeWidth={11} strokeLinecap="round" />
      <path d="M -64 -118 C -70 -70 -52 -32 -22 -8" fill="none" stroke="#86857E" strokeWidth={3.5} strokeLinecap="round" />
      {[-60, 60].map((x) => <g key={x}><Ink d={ell(x, -140, 14)} fill={BROWN} w={4} /><circle cx={x - 5} cy={-145} r={3.5} fill={PAPER} /></g>)}
      <Ink d={ell(52, 124, 40)} fill={METAL} w={5} />
      <path d="M 52 164 A 40 40 0 0 0 92 124 L 80 124 A 28 28 0 0 1 52 152 Z" fill={METAL_S} />
      <Ink d={ell(52, 124, 24)} fill={MINT} w={3.5} />
      <path d="M 52 148 A 24 24 0 0 0 76 124 L 66 124 A 14 14 0 0 1 52 138 Z" fill={MINT_S} />
      <path d="M 26 106 A 30 30 0 0 1 40 92" fill="none" stroke={PAPER} strokeWidth={5} strokeLinecap="round" />
      <Sparkle x={86} y={92} s={spark} />
    </g>
  );
};
const Door: React.FC<{ open: number }> = ({ open }) => {
  const w = [156, 118, 72][open];
  return (
    <g>
      <Ink d="M -92 -152 L 92 -152 L 92 152 L -92 152 Z" fill={INK} w={5} />
      <rect x={-78} y={-138} width={156} height={288} fill={MINT} />
      {/* lumière : rayons francs */}
      {open > 0 && <path d={`M ${-78 + w} -138 L 78 -138 L 78 150 L ${-78 + w} 150 Z`} fill="#D6EDE6" />}
      <Ink d={`M -78 -138 L ${-78 + w} -128 L ${-78 + w} 146 L -78 150 Z`} fill={BROWN} w={4.5} />
      <path d={`M ${-78 + w * 0.72} -131 L ${-78 + w} -128 L ${-78 + w} 146 L ${-78 + w * 0.72} 147 Z`} fill={BROWN_S} />
      <path d={`M ${-68} -120 L ${-78 + w * 0.6} -114`} stroke={BROWN_L} strokeWidth={4} strokeLinecap="round" />
      <Ink d={ell(-78 + w * 0.84, 8, 8)} fill={METAL} w={3} />
    </g>
  );
};
const Book: React.FC<{ flip: number }> = ({ flip }) => (
  <g>
    <Ink d="M -178 -70 L 0 -54 L 178 -70 L 178 122 L 0 138 L -178 122 Z" fill={BROWN} w={5} />
    <Ink d="M -168 -86 Q -84 -104 0 -76 L 0 116 Q -84 92 -168 110 Z" fill={PAGE} w={4.5} />
    <Ink d="M 168 -86 Q 84 -104 0 -76 L 0 116 Q 84 92 168 110 Z" fill={PAGE} w={4.5} />
    <path d="M 0 -76 L 0 116 Q 26 104 40 104 L 40 -84 Q 20 -86 0 -76 Z" fill={PAGE_S} />
    {[-50, -24, 2].map((y, i) => <line key={i} x1={-140} y1={y} x2={-36} y2={y - 6} stroke={INK} strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />)}
    {/* page qui tourne : trois dessins */}
    {flip > 0 && flip < 3 && <Ink d={flip === 1 ? "M 0 -76 Q 70 -150 130 -120 L 120 70 Q 60 40 0 116 Z" : "M 0 -76 Q -10 -170 30 -180 L 24 20 Q 10 40 0 116 Z"} fill={PAGE} w={4} />}
  </g>
);
const Loupe: React.FC<{ spark: number; glint: number }> = ({ spark, glint }) => (
  <g transform="rotate(-35)">
    <Ink d="M -16 60 L 16 60 L 16 172 Q 0 182 -16 172 Z" fill={BROWN} w={5} />
    <path d="M 5 62 L 16 62 L 16 172 Q 10 176 5 176 Z" fill={BROWN_S} />
    <Ink d={ell(0, 0, 82)} fill={METAL} w={5.5} />
    <path d="M 0 82 A 82 82 0 0 0 82 0 L 68 0 A 68 68 0 0 1 0 68 Z" fill={METAL_S} />
    <Ink d={ell(0, 0, 66)} fill={MINT} w={4} />
    <path d="M -46 46 A 66 66 0 0 0 46 46 A 60 60 0 0 1 -46 46 Z" fill={MINT_S} />
    {/* reflet : bande blanche qui passe (animation limitée : 3 positions) */}
    <clipPath id="lens"><circle r={62} /></clipPath>
    <g clipPath="url(#lens)"><rect x={-90 + glint * 60} y={-90} width={22} height={180} fill={PAPER} opacity={0.9} transform="rotate(30)" /><rect x={-56 + glint * 60} y={-90} width={8} height={180} fill={PAPER} opacity={0.9} transform="rotate(30)" /></g>
    <Sparkle x={-40} y={-46} s={spark} />
  </g>
);

export const PlancheAnime: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const f12 = Math.floor(raw * 12);
  const t = f12 / 12;
  const hold = (step: number) => Math.floor(t / step); // animation limitée : un dessin tenu « step » secondes
  const items = [
    { x: 290, y: 600, t0: 0.3, node: <Stetho pose={hold(0.25) % 4} spark={t > 2 && hold(0.25) % 6 === 0 ? 1 : t > 2 && hold(0.25) % 6 === 1 ? 0.6 : 0} /> },
    { x: 790, y: 600, t0: 0.8, node: <Door open={t < 3 ? 0 : t < 3.33 ? 1 : 2} /> },
    { x: 290, y: 1260, t0: 1.3, node: <Book flip={t < 4.5 ? 0 : t < 4.75 ? 1 : t < 5 ? 2 : 3} /> },
    { x: 790, y: 1250, t0: 1.8, node: <Loupe spark={t > 5.6 && t < 6.1 ? (t < 5.85 ? 0.6 : 1) : 0} glint={t < 5.6 ? 0 : t < 5.85 ? 1 : t < 6.1 ? 2 : 3} /> },
  ];
  const weave = { x: (rnd(f12 * 3) - 0.5) * 1.6, y: (rnd(f12 * 7) - 0.5) * 1.6 };
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${weave.x}px, ${weave.y}px)`, filter: `brightness(${1 + (rnd(f12) - 0.5) * 0.02})` }}>
        <svg width={1080} height={1920}>
          <defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f12 % 8} /><feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0.12 0" /></filter></defs>
          {items.map((it, i) => t >= it.t0 && <g key={i} transform={`translate(${it.x} ${it.y}) scale(${(t < it.t0 + 1 / 12 ? 1.08 : 1) * 1.25})`}>{it.node}</g>)}
          <rect width={1080} height={1920} filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
