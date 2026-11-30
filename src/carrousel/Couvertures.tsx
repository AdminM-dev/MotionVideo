import React from "react";
import { AbsoluteFill } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import EU from "../europe2.json";

/* Trois couvertures, une idée chacune. Branding de l'ancien gabarit : blanc à carreaux, DM Serif, un mot en contour,
   Gochi Hand bleu, jaune. 1080 × 1440. */
const INK = "#2A2A27", WHITE = "#FDFCFB", BLUE = "#22398C", YELLOW = "#BFE0D6";
const UP: React.CSSProperties = { textTransform: "uppercase", transform: "scaleX(0.86)", transformOrigin: "0 0" };
const W = 1080, H = 1440;

const Grid: React.FC = () => (
  <AbsoluteFill style={{ background: WHITE, backgroundImage: "linear-gradient(rgba(42,42,39,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.045) 1px, transparent 1px), linear-gradient(rgba(42,42,39,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.09) 1px, transparent 1px)", backgroundSize: "30px 30px, 30px 30px, 270px 270px, 270px 270px", backgroundPosition: "-1px -1px" }} />
);
const Outline: React.FC<{ children: React.ReactNode; w: number }> = ({ children, w }) => <span style={{ color: "transparent", WebkitTextStroke: `${w}px ${INK}` }}>{children}</span>;
const Hand: React.FC<{ x: number; y: number; size: number; rot: number; children: React.ReactNode }> = ({ x, y, size, rot, children }) => (
  <div style={{ position: "absolute", left: x, top: y, font: `400 ${size}px/1.05 ${HAND}`, color: BLUE, transform: `rotate(${rot}deg)`, transformOrigin: "0 50%", whiteSpace: "pre" }}>{children}</div>
);
/* flèche au stylo : une courbe franche, pointe ouverte */
const Arrow: React.FC<{ d: string; tip: [number, number]; ang: number; w?: number }> = ({ d, tip, ang, w = 4.5 }) => {
  const a = (ang * Math.PI) / 180, l = 30;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={3} /><feDisplacementMap in="SourceGraphic" scale={1.6} /></filter>
      <g fill="none" stroke={BLUE} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" filter="url(#ink)">
        <path d={d} />
        <path d={`M ${tip[0] - l * Math.cos(a - 0.45)} ${tip[1] - l * Math.sin(a - 0.45)} L ${tip[0]} ${tip[1]} L ${tip[0] - l * Math.cos(a + 0.42)} ${tip[1] - l * Math.sin(a + 0.42)}`} />
      </g>
    </svg>
  );
};

/* A — la typographie seule */
const A: React.FC = () => (
  <AbsoluteFill><Grid />
    <div style={{ position: "absolute", left: 88, top: 430, font: `400 150px/0.92 ${SERIF}`, letterSpacing: "-0.02em", color: INK, ...UP }}>
      Médecine<br />en anglais,<br /><Outline w={3.4}>en Italie</Outline>
    </div>
    <Hand x={100} y={1000} size={72} rot={-4}>les chiffres 2026</Hand>
    <Arrow d="M 640 1022 C 720 1000 800 996 880 1012" tip={[880, 1012]} ang={10} />
  </AbsoluteFill>
);

/* B — le chiffre en héros, coupé par le bord */
const B: React.FC = () => (
  <AbsoluteFill><Grid />
    <div style={{ position: "absolute", left: 70, top: 250, font: `400 560px/0.8 ${SERIF}`, letterSpacing: "-0.05em", whiteSpace: "nowrap" }}><Outline w={4}>1 207</Outline></div>
    <div style={{ position: "absolute", left: 96, top: 820, font: `400 78px/0.98 ${SERIF}`, letterSpacing: "-0.01em", color: INK, ...UP }}>
      places en médecine<br />en anglais, <span style={{ position: "relative", display: "inline-block" }}>
        <span style={{ position: "absolute", left: -10, right: -14, top: "48%", height: "44%", background: YELLOW, transform: "rotate(-1.2deg)" }} />
        <span style={{ position: "relative" }}>en Italie.</span></span>
    </div>
    <div style={{ position: "absolute", left: 100, top: 1060, font: `400 38px/1.4 ${SANS}`, color: INK }}>pour les candidats européens en 2026</div>
    <Hand x={430} y={1222} size={60} rot={-4}>et 2 autres chiffres</Hand>
    <Arrow d="M 918 1222 C 948 1212 978 1210 1008 1216" tip={[1008, 1216]} ang={10} w={4} />
  </AbsoluteFill>
);

/* C — l'objet : l'Italie en silhouette pleine */
const C: React.FC = () => {
  const s = 0.8, cx = 1525, cy = 1225;
  return (
    <AbsoluteFill><Grid />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(780 ${1030}) scale(${s}) translate(${-cx} ${-cy})`}><path d={EU.italy} fill={INK} /></g>
      </svg>
      <div style={{ position: "absolute", left: 88, top: 130, font: `400 124px/0.92 ${SERIF}`, letterSpacing: "-0.02em", color: INK, ...UP }}>
        Médecine<br />en anglais,<br /><Outline w={3}>en Italie</Outline>
      </div>
      <div style={{ position: "absolute", left: 470, top: 1080, width: 290, height: 176, background: YELLOW, transform: "rotate(-6deg)", boxShadow: "0 16px 20px -12px rgba(42,42,39,.45), 0 1px 2px rgba(42,42,39,.15)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", font: `400 52px/1.05 ${HAND}`, color: BLUE }}>les chiffres<br />2026</div>
    </AbsoluteFill>
  );
};

/* D — le mélange, travaillé : la carte est un papier charbon découpé (marge de papier, fibres, trame, ombre douce),
   les villes en points, le post-it décollé, le grain sur tout. */
const D: React.FC = () => {
  const s = 0.86, cx = 1525, cy = 1225;
  const V = (EU as any).villes as Record<string, [number, number, number]>;
  const T = `translate(880 1190) scale(${s}) translate(${-cx} ${-cy})`;
  return (
    <AbsoluteFill><Grid />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="shd" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={14} /></filter>
          <filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.16" numOctaves={3} seed={6} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.11 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
          <filter id="edge"><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={4} /></filter>
          <pattern id="dots" patternUnits="userSpaceOnUse" width={11} height={11} patternTransform="rotate(28)"><circle cx={5.5} cy={5.5} r={2.2} fill="#FDFCFB" opacity={0.13} /></pattern>
          <clipPath id="it"><path d={EU.italy} transform={T} /></clipPath>
        </defs>
        {/* ombre douce : le papier est légèrement soulevé */}
        <g transform="translate(14 22)" opacity={0.28} filter="url(#shd)"><path d={EU.italy} transform={T} fill={INK} /></g>
        {/* marge de papier découpée aux ciseaux */}
        <g filter="url(#edge)"><path d={EU.italy} transform={T} fill="#FDFCFB" stroke="#FDFCFB" strokeWidth={12 / s} strokeLinejoin="round" /></g>
        <path d={EU.italy} transform={T} fill={INK} />
        <g clipPath="url(#it)">
          <rect width={W} height={H} fill={INK} filter="url(#fib)" />
          {/* trame plus dense vers le haut gauche : du relief sans dégradé */}
          <rect x={0} y={0} width={W} height={H} fill="url(#dots)" />
        </g>
        {/* les villes */}
        <g transform={T}>{Object.entries(V).map(([k, [x, y, n]]) => <g key={k}>
          <circle cx={x} cy={y} r={8 / s} fill={YELLOW} />{n > 1 && <circle cx={x + 13 / s} cy={y - 8 / s} r={8 / s} fill={YELLOW} stroke={INK} strokeWidth={2 / s} />}
        </g>)}</g>
      </svg>
      <div style={{ position: "absolute", left: 80, top: 110, font: `400 212px/0.88 ${SERIF}`, letterSpacing: "-0.04em", color: INK }}>
        Médecine<br />en anglais,<br /><Outline w={3.6}>en Italie</Outline>
      </div>
      {/* post-it : coin bas qui se décolle */}
      <div style={{ position: "absolute", left: 650, top: 960, width: 240, height: 150, transform: "rotate(7deg)" }}>
        <div style={{ position: "absolute", inset: 0, background: YELLOW, clipPath: "polygon(0 0, 100% 0, 100% 78%, 86% 100%, 0 100%)", boxShadow: "none" }} />
        <div style={{ position: "absolute", right: 0, bottom: 0, width: "14%", height: "22%", background: "#A9D2C5", clipPath: "polygon(100% 0, 0 100%, 0 0)" }} />
        <div style={{ position: "absolute", left: 6, right: 6, bottom: -16, height: 24, background: "rgba(42,42,39,.28)", filter: "blur(9px)", zIndex: -1, transform: "rotate(-1deg)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `400 66px/1 ${HAND}`, color: BLUE }}>2026</div>
      </div>
      <Hand x={96} y={930} size={64} rot={-4}>{"les 3 chiffres\nà retenir"}</Hand>
      <Arrow d="M 150 1090 C 190 1150 300 1170 420 1150" tip={[420, 1150]} ang={-10} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply" }}><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0.08 0" /></filter><rect width={W} height={H} filter="url(#grain)" /></svg>
    </AbsoluteFill>
  );
};

const V: Record<string, React.FC> = { A, B, C, D };
export const Couverture: React.FC<{ v: string }> = ({ v }) => { const X = V[v]; return <X />; };
