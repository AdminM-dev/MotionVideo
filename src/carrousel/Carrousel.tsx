import React from "react";
import { AbsoluteFill } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import { dropD } from "../drop";

/* Gabarit carrousel Plan M, aligné sur la charte motion. 1080 × 1440 (3:4).
   Papier quadrillé, DM Serif droite, chiffres charbon + surligneur vert de bloc, main de Plan M au stylo bleu (Gochi Hand,
   ellipses « à la Moran », flèches), goutte brune en point final, carton brun pour l'action. Aucun monospace, aucun « 01 ». */
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C", MUTED = "#6E6C66", SHEET = "#F4F3EF";
const W = 1080, H = 1440, M = 96;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- éléments de la charte ---------- */
const Grid: React.FC<{ dark?: boolean }> = ({ dark }) => <AbsoluteFill style={{ backgroundImage: `linear-gradient(${dark ? "rgba(253,252,251,.06)" : "rgba(42,42,39,.09)"} 1.5px, transparent 1.5px), linear-gradient(90deg, ${dark ? "rgba(253,252,251,.06)" : "rgba(42,42,39,.09)"} 1.5px, transparent 1.5px)`, backgroundSize: "60px 60px" }} />;
const Drop: React.FC<{ size: number; color?: string }> = ({ size, color = BROWN }) => {
  const R = size / 2;
  return <svg width={size + 4} height={size + 4} style={{ display: "inline-block", verticalAlign: "baseline", marginLeft: size * 0.08 }}><path d={dropD({ t: 0.7, cx: R + 2, cy: R + 2, R, vx: 0, vy: 0 })} fill={color} /></svg>;
};
/* titre : un « . » final devient la goutte */
const Title: React.FC<{ lines: string[]; size: number; color?: string; dot?: boolean; lh?: number; style?: React.CSSProperties }> = ({ lines, size, color = INK, dot, lh = 1.0, style }) => (
  <div style={{ font: `400 ${size}px/${lh} ${SERIF}`, letterSpacing: "-0.02em", color, ...style }}>
    {lines.map((l, i) => {
      const last = i === lines.length - 1 && dot && l.endsWith(".");
      return <div key={i}>{last ? <>{l.slice(0, -1)}<Drop size={size * 0.2} color={color === PAPER ? MINT : BROWN} /></> : l}</div>;
    })}
  </div>
);
function ellPath(cx: number, cy: number, w: number, h: number, rot: number, seed = 1) {
  const N = 120, turns = 1.22, a0 = -0.5 - rnd(seed) * 0.6, cr = Math.cos((rot * Math.PI) / 180), sr = Math.sin((rot * Math.PI) / 180);
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 - u * turns * Math.PI * 2;
    const rx = (w / 2) * (0.97 + 0.04 * Math.sin(u * 7.3) + 0.09 * u), ry = (h / 2) * (0.97 + 0.05 * Math.cos(u * 5.1) + 0.1 * u);
    const x = 0.02 * w * u + rx * Math.cos(a), y = -0.05 * h * u + ry * Math.sin(a);
    pts.push(`${(cx + x * cr - y * sr).toFixed(1)} ${(cy + x * sr + y * cr).toFixed(1)}`);
  }
  return "M " + pts.join(" L ");
}
/* calque de la main de Plan M (stylo bleu), en coordonnées de l'image */
const PenLayer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <filter id="chalk" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={2} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={3} result="b" /><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={3} result="hi" /><feDisplacementMap in="b" in2="hi" scale={1.6} /></filter>
    <g filter="url(#chalk)" fill="none" stroke={PEN} strokeLinecap="round" strokeLinejoin="round">{children}</g>
  </svg>
);
const Ellipse: React.FC<{ cx: number; cy: number; w: number; h: number; rot?: number; seed?: number }> = ({ cx, cy, w, h, rot = -3, seed = 1 }) => {
  const d = ellPath(cx, cy, w, h, rot, seed);
  return <>{[[0.95, 6], [0.98, 4.6], [1, 3]].map(([e, sw], i) => <path key={i} d={d} pathLength={1} strokeWidth={sw} strokeDasharray={`${e} 2`} />)}</>;
};
const Arrow: React.FC<{ d: string; tip: [number, number]; ang: number }> = ({ d, tip, ang }) => {
  const a = (ang * Math.PI) / 180, l = 22, s = 0.5;
  return <><path d={d} strokeWidth={4} /><path d={`M ${tip[0] - l * Math.cos(a - s)} ${tip[1] - l * Math.sin(a - s)} L ${tip[0]} ${tip[1]} L ${tip[0] - l * Math.cos(a + s)} ${tip[1] - l * Math.sin(a + s)}`} strokeWidth={4} /></>;
};
const Note: React.FC<{ x: number; y: number; text: string; size?: number; rot?: number; color?: string; w?: number }> = ({ x, y, text, size = 44, rot = -4, color = PEN, w = 520 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, font: `400 ${size}px/1.15 ${HAND}`, color, transform: `rotate(${rot}deg)`, transformOrigin: "0 0", whiteSpace: "pre-line" }}>{text}</div>
);
/* surligneur vert de bloc, bord irrégulier, légèrement penché */
const Marker: React.FC<{ children: React.ReactNode; seed?: number; pad?: number }> = ({ children, seed = 1, pad = 0.12 }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <svg style={{ position: "absolute", left: "-4%", top: `${52 - pad * 100}%`, width: "108%", height: `${40 + pad * 100}%`, overflow: "visible", zIndex: 0 }} viewBox="0 0 100 100" preserveAspectRatio="none">
      <filter id={`mk${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.05 0.4" seed={seed} /><feDisplacementMap in="SourceGraphic" scale={6} /></filter>
      <rect x={0} y={8} width={100} height={84} fill={MINT} filter={`url(#mk${seed})`} transform={`rotate(${(rnd(seed) - 0.5) * 3} 50 50)`} />
    </svg>
    <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
  </span>
);
const Kicker: React.FC<{ text: string; color?: string }> = ({ text, color = MUTED }) => <div style={{ font: `600 30px/1.2 ${SANS}`, color, letterSpacing: "0.01em" }}>{text}</div>;
const Swipe: React.FC<{ color?: string }> = ({ color = PEN }) => (
  <>
    <Note x={W - M - 250} y={H - M - 70} text="swipe" size={46} rot={-3} color={color} w={200} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><g fill="none" stroke={color} strokeWidth={4} strokeLinecap="round"><path d={`M ${W - M - 130} ${H - M - 34} C ${W - M - 90} ${H - M - 56} ${W - M - 50} ${H - M - 50} ${W - M - 18} ${H - M - 40}`} /><path d={`M ${W - M - 38} ${H - M - 58} L ${W - M - 18} ${H - M - 40} L ${W - M - 42} ${H - M - 28}`} /></g></svg>
  </>
);
/* papier déchiré (fibre visible) */
function torn(w: number, h: number, seed: number) {
  const pts: string[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, k: number) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 9); for (let i = 0; i < n; i++) { const u = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny), j = (rnd(seed + k * 97 + i) - 0.5) * 10; pts.push(`${(x0 + (x1 - x0) * u + (nx / l) * j).toFixed(1)},${(y0 + (y1 - y0) * u + (ny / l) * j).toFixed(1)}`); } };
  edge(0, 0, w, 0, 1); edge(w, 0, w, h, 2); edge(w, h, 0, h, 3); edge(0, h, 0, 0, 4);
  return pts.join(" ");
}
const Torn: React.FC<{ x: number; y: number; w: number; h: number; rot: number; fill: string; seed: number; children?: React.ReactNode }> = ({ x, y, w, h, rot, fill, seed, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)` }}>
    <svg width={w + 12} height={h + 12} style={{ position: "absolute", left: -6, top: -6, overflow: "visible" }}>
      <polygon points={torn(w + 12, h + 12, seed)} fill={PAPER} />
      <polygon points={torn(w, h, seed + 5)} fill={fill} transform="translate(6 6)" />
    </svg>
    <div style={{ position: "relative", padding: 36 }}>{children}</div>
  </div>
);
const Cta: React.FC<{ lead: string; action: string; url: string }> = ({ lead, action, url }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.3, background: BROWN, padding: `56px ${M}px`, boxSizing: "border-box" }}>
    <div style={{ font: `600 36px/1.2 ${SANS}`, color: MINT }}>{lead}</div>
    <div style={{ font: `400 70px/1.05 ${SERIF}`, color: PAPER, marginTop: 18 }}>{action}</div>
    <div style={{ font: `700 50px/1.1 ${SANS}`, color: PAPER, marginTop: 26, display: "inline-block", borderBottom: `8px solid ${MINT}`, paddingBottom: 6 }}>{url}</div>
  </div>
);

/* ---------- les images ---------- */
export type Slide = { post: string; i: number };
const S: Record<string, React.FC[]> = {
  chiffres: [
    () => (
      <AbsoluteFill style={{ background: PAPER }}><Grid />
        <div style={{ position: "absolute", left: M, top: 330 }}>
          <Kicker text="Objectif" />
          <div style={{ font: `600 56px/1.15 ${SANS}`, color: INK, marginTop: 26 }}>Médecine en anglais,</div>
          <Title lines={["en Italie."]} size={210} dot style={{ marginTop: 6 }} />
        </div>
        <Note x={M + 10} y={760} text="les chiffres 2026" size={64} rot={-5} />
        <PenLayer><Arrow d="M 540 830 C 600 860 660 860 712 822" tip={[712, 822]} ang={-35} /></PenLayer>
        <Swipe />
      </AbsoluteFill>
    ),
    () => (
      <AbsoluteFill style={{ background: PAPER }}><Grid />
        <div style={{ position: "absolute", left: M, top: 200 }}>
          <Kicker text="Médecine en anglais en Italie · 2026" />
          <div style={{ font: `400 330px/0.9 ${SERIF}`, color: INK, marginTop: 60, letterSpacing: "-0.03em" }}><Marker seed={2}>17</Marker></div>
          <div style={{ font: `400 96px/1.02 ${SERIF}`, color: INK, marginTop: 30 }}>universités<br />publiques</div>
          <div style={{ width: 120, height: 4, background: INK, margin: "54px 0 40px" }} />
          <div style={{ font: `400 44px/1.4 ${SANS}`, color: INK }}>+1 par rapport à 2025,<br />avec l’arrivée de Florence.</div>
        </div>
        <Note x={640} y={560} text={"d’État,\nnon privées"} size={46} rot={-8} w={360} />
        <Swipe />
      </AbsoluteFill>
    ),
    () => (
      <AbsoluteFill style={{ background: PAPER }}><Grid />
        <div style={{ position: "absolute", left: M, top: 200 }}>
          <Kicker text="Médecine en anglais en Italie · 2026" />
          <div style={{ font: `400 300px/0.9 ${SERIF}`, color: INK, marginTop: 60, letterSpacing: "-0.03em" }}>1 207</div>
          <div style={{ font: `400 96px/1.02 ${SERIF}`, color: INK, marginTop: 30 }}>places pour<br />candidats UE</div>
          <div style={{ width: 120, height: 4, background: INK, margin: "54px 0 40px" }} />
          <div style={{ font: `400 44px/1.4 ${SANS}`, color: INK }}>+255 par rapport à 2025,<br />soit <Marker seed={3}><b style={{ fontWeight: 700 }}>+27 %</b></Marker>.</div>
        </div>
        <Note x={600} y={860} text="ou assimilés" size={44} rot={-6} w={300} />
        <Swipe />
      </AbsoluteFill>
    ),
    () => (
      <AbsoluteFill style={{ background: PAPER }}><Grid />
        <div style={{ position: "absolute", left: M, top: 170 }}>
          <Kicker text="Médecine en anglais en Italie · 2026" />
          <div style={{ font: `400 300px/0.9 ${SERIF}`, color: INK, marginTop: 40 }}>1</div>
          <div style={{ font: `400 92px/1.02 ${SERIF}`, color: INK, marginTop: 18 }}>examen d’entrée :<br />l’IMAT</div>
          <div style={{ font: `400 42px/1.4 ${SANS}`, color: INK, marginTop: 36 }}>International Medical Admissions Test,<br />le <b style={{ fontWeight: 700 }}>29 septembre 2026</b>.</div>
        </div>
        <PenLayer><Ellipse cx={258} cy={684} w={390} h={96} rot={-2} seed={4} /></PenLayer>
        <Cta lead="Par où commencer ?" action="Toutes les infos sur" url="medecineourien.com" />
      </AbsoluteFill>
    ),
  ],
  couvertures: [
    () => ( // thème vie : collage sur fond charbon
      <AbsoluteFill style={{ background: INK }}><Grid dark />
        <Torn x={70} y={250} w={900} h={640} rot={-2.5} fill={SHEET} seed={11}>
          <Kicker text="Objectif 2026" />
          <Title lines={["Où faire", "médecine", "en anglais", "en Italie."]} size={128} dot lh={0.98} style={{ marginTop: 24 }} />
        </Torn>
        <Torn x={430} y={880} w={540} h={130} rot={4} fill={MINT} seed={23}>
          <div style={{ font: `400 52px/1 ${HAND}`, color: PEN, marginTop: -6 }}>et vivre la dolce vita</div>
        </Torn>
        <div style={{ position: "absolute", left: M, top: 1140, font: `600 34px/1.2 ${SANS}`, color: PAPER }}>Les universités publiques, du nord au sud</div>
        <Swipe color={MINT} />
      </AbsoluteFill>
    ),
    () => ( // thème IMAT
      <AbsoluteFill style={{ background: PEN }}><Grid dark />
        <div style={{ position: "absolute", left: M, top: 360 }}>
          <div style={{ font: `600 56px/1.15 ${SANS}`, color: PAPER }}>Comprendre</div>
          <Title lines={["l’IMAT."]} size={250} dot color={PAPER} style={{ marginTop: 6 }} />
          <div style={{ font: `600 38px/1.3 ${SANS}`, color: MINT, marginTop: 30 }}>Format, barème, matières</div>
        </div>
        <Torn x={520} y={960} w={460} h={230} rot={-5} fill={SHEET} seed={31}>
          <div style={{ font: `400 44px/1.15 ${HAND}`, color: PEN, marginTop: -8 }}>le test d’admission<br />médecine en Italie</div>
        </Torn>
        <Swipe color={PAPER} />
      </AbsoluteFill>
    ),
  ],
};
export const CARROUSEL_POSTS = S;
export const Carrousel: React.FC<Slide> = ({ post, i }) => { const C = S[post][i]; return <C />; };
