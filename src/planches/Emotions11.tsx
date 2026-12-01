import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND, SANS } from "../fonts";
import { dropD } from "../drop";

/* Planche — onze émotions de la goutte, signes toujours par trois, tous au stylo bleu. 12 i/s. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", BLUE = "#22398C", MUTED = "#8E8B84";
export const EMO11_DURATION = 9 * FPS;
const R = 26;
const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pop = (t: number, t0: number) => Easing.bezier(0.2, 0.9, 0.25, 1.25)(cl((t - t0) / 0.3));
const S = { stroke: BLUE, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };

type Emo = { name: string; group: 0 | 1 };
const EMOS: Emo[] = [
  { name: "tristesse", group: 0 }, { name: "découragement", group: 0 }, { name: "épuisement", group: 0 },
  { name: "frustration", group: 0 }, { name: "inquiétude", group: 0 }, { name: "perdue", group: 0 },
  { name: "déclic", group: 1 }, { name: "détermination", group: 1 }, { name: "fierté", group: 1 },
  { name: "soulagement", group: 1 }, { name: "gratitude", group: 1 },
];
/* trois emplacements en éventail au-dessus de la tête */
const FAN: [number, number, number, number][] = [[-38, -16, -18, 0.8], [0, -34, 0, 1], [38, -16, 18, 0.8]];

const star = (x: number, y: number, r: number) => { const p: string[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; p.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`); } return p.join(" "); };
const heart = (x: number, y: number, s: number) => `M ${x} ${y + 6 * s} C ${x - 12 * s} ${y - 2 * s} ${x - 9 * s} ${y - 12 * s} ${x} ${y - 6 * s} C ${x + 9 * s} ${y - 12 * s} ${x + 12 * s} ${y - 2 * s} ${x} ${y + 6 * s} Z`;
const dropShape = (x: number, y: number, s: number) => `M ${x} ${y - 10 * s} C ${x + 6 * s} ${y - 2 * s} ${x + 7 * s} ${y + 3 * s} ${x} ${y + 7 * s} C ${x - 7 * s} ${y + 3 * s} ${x - 6 * s} ${y - 2 * s} ${x} ${y - 10 * s} Z`;

function Emotion({ e, cx, base, t, t0 }: { e: Emo; cx: number; base: number; t: number; t0: number }) {
  const lt = Math.max(0, t - t0);
  let x = cx, h = 0, dy = 0, dx = 0, sy = 0, vx = 0, rotDrop = 0;
  const cyR = base - R;
  // gestes
  switch (e.name) {
    case "tristesse": dy = -0.32 * cl(lt / 0.6); break;
    case "découragement": x = cx - 30 + 60 * cl(lt / 6); dy = -0.15; vx = 10; break;
    case "épuisement": dy = -0.12 + 0.05 * Math.sin(lt * 1.6); break;
    case "frustration": dx = lt > 0 ? (Math.floor(lt * 12) % 2 ? 3 : -3) : 0; break;
    case "inquiétude": dx = 6 * Math.sin(lt * 9); break;
    case "perdue": rotDrop = lt * 260; break;
    case "déclic": { const u = (lt - 0.1) / 0.3; h = u > 0 && u < 1 ? 40 * 4 * u * (1 - u) : 0; sy = 0.08 * Math.exp(-lt * 3); break; }
    case "détermination": { const k = (lt % 2.2); dx = k < 0.6 ? -10 * Math.sin((Math.PI * k) / 0.6) : 0; vx = k < 0.6 ? -120 : 0; break; }
    case "fierté": sy = 0.1 * cl(lt / 0.6); break;
    case "soulagement": sy = 0.12 * Math.sin(Math.min(Math.PI, lt * 1.5)) - 0.06 * cl((lt - 2) / 0.6); break;
    case "gratitude": sy = 0.04 * Math.sin(lt * 3); break;
  }
  const d = dropD({ t, cx: x + dx, cy: cyR, R, vx, vy: 0, h, lands: e.name === "déclic" ? [t0 + 0.4] : [] });
  const top = cyR - h - R;
  const g = pop(t, t0);
  const sign = (i: number) => { const [ox, oy, rot, sc] = FAN[i]; const k = pop(t, t0 + 0.2 + i * 0.08); return { x: x + dx + ox * k, y: top + oy * k - 6, rot, sc: sc * k }; };
  const three = (fn: (p: { x: number; y: number; rot: number; sc: number }, i: number) => React.ReactNode) => [0, 1, 2].map((i) => { const p = sign(i); return p.sc > 0.01 ? <g key={i}>{fn(p, i)}</g> : null; });
  let signs: React.ReactNode = null;
  switch (e.name) {
    case "tristesse": signs = [0, 1, 2].map((i) => { const u = ((lt * 0.7 + i / 3) % 1); return <path key={i} d={dropShape(x + 44 + i * 10 - 10, cyR - 10 + u * 50, 1.1)} fill={BLUE} stroke="none" opacity={(1 - u) * g} />; }); break;
    case "découragement": signs = three((p) => <path {...S} d={`M ${p.x - 12 * p.sc} ${p.y - 6 * p.sc} Q ${p.x} ${p.y + 10 * p.sc} ${p.x + 12 * p.sc} ${p.y - 6 * p.sc}`} transform={`rotate(${p.rot} ${p.x} ${p.y})`} />); break;
    case "épuisement": signs = [0, 1, 2].map((i) => { const u = ((lt * 0.45 + i / 3) % 1); const z = 8 + i * 3, px = x + 30 + u * 40, py = top - u * 60; return <path key={i} {...S} strokeWidth={4} opacity={Math.sin(Math.PI * u) * g} d={`M ${px} ${py} h ${z} l ${-z} ${z} h ${z}`} />; }); break;
    case "frustration": signs = three((p, i) => <path {...S} d={`M ${p.x - 12} ${p.y} l 8 -10 l 6 12 l 8 -12 l 6 10`} transform={`rotate(${p.rot + (Math.floor(lt * 12) % 2 ? 4 : -4)} ${p.x} ${p.y}) scale(1)`} opacity={p.sc} />); break;
    case "inquiétude": signs = three((p) => <path d={dropShape(p.x, p.y, 1.1 * p.sc)} fill={BLUE} stroke="none" transform={`rotate(${p.rot} ${p.x} ${p.y})`} />); break;
    case "perdue": signs = three((p, i) => { const a = lt * 4 + i; const pts: string[] = []; for (let k = 0; k <= 30; k++) { const r = 1 + k * 0.45, an = a + k * 0.5; pts.push(`${(p.x + r * Math.cos(an) * p.sc).toFixed(1)} ${(p.y + r * Math.sin(an) * p.sc).toFixed(1)}`); } return <path {...S} strokeWidth={4} d={"M " + pts.join(" L ")} />; }); break;
    case "déclic": signs = three((p) => { const s = p.sc * (1 + 0.25 * Math.max(0, Math.sin(lt * 10))); return <g transform={`translate(${p.x} ${p.y}) scale(${s})`}><path {...S} d="M 0 -14 L 0 -4 M 0 4 L 0 14 M -14 0 L -4 0 M 4 0 L 14 0" /></g>; }); break;
    case "détermination": signs = [0, 1, 2].map((i) => <line key={i} {...S} x1={x - 46 - i * 6} y1={cyR - 14 + i * 14} x2={x - 76 - i * 12} y2={cyR - 14 + i * 14} opacity={g} />); break;
    case "fierté": signs = three((p) => <polygon points={star(p.x, p.y, 13 * p.sc)} fill={BLUE} stroke={BLUE} strokeWidth={2} strokeLinejoin="round" transform={`rotate(${p.rot + Math.sin(lt * 3) * 6} ${p.x} ${p.y})`} />); break;
    case "soulagement": signs = [0, 1, 2].map((i) => { const u = ((lt * 0.6 + i / 3) % 1); const px = x + 34 + u * 34, py = cyR - 6 - u * 20; return <path key={i} {...S} strokeWidth={4} opacity={(1 - u) * g} d={`M ${px} ${py} q 8 -8 16 0 q 8 8 16 0`} />; }); break;
    case "gratitude": signs = three((p) => <path d={heart(p.x, p.y, 1.1 * p.sc * (1 + 0.1 * Math.sin(lt * 6)))} fill={BLUE} stroke="none" transform={`rotate(${p.rot} ${p.x} ${p.y})`} />); break;
  }
  return (
    <g>
      {h > 0.5 && <ellipse cx={x} cy={base} rx={R * 0.85} ry={R * 0.2} fill={INK} opacity={0.14} style={{ filter: "blur(3px)" }} />}
      <g transform={`translate(${x + dx} ${base}) scale(${1 - sy * 0.5} ${1 + sy}) translate(${-(x + dx)} ${-base}) rotate(${rotDrop} ${x + dx} ${cyR})`}><path d={d} fill={BROWN} /></g>
      <g transform={`translate(${x + dx} ${cyR}) scale(1.45) translate(${-(x + dx)} ${-cyR})`}>{signs}</g>
    </g>
  );
}

export const PlancheEmotions11: React.FC = () => {
  const t = Math.floor((useCurrentFrame() / FPS) * 12) / 12;
  const pos = (i: number) => { const col = i % 3, row = Math.floor(i / 3); return [210 + col * 330, 470 + row * 380] as [number, number]; };
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.09) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.09) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 90, top: 110, font: `600 50px/1.2 ${SANS}`, color: INK }}>Les émotions de la goutte</div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {EMOS.map((e, i) => { const [cx, base] = pos(i); return <Emotion key={e.name} e={e} cx={cx} base={base} t={t} t0={0.4 + i * 0.15} />; })}
      </svg>
      {EMOS.map((e, i) => { const [cx, base] = pos(i); return <div key={e.name} style={{ position: "absolute", left: cx, top: base + 40, transform: "translateX(-50%)", font: `600 30px/1 ${SANS}`, color: MUTED, whiteSpace: "nowrap" }}>{e.name}</div>; })}
    </AbsoluteFill>
  );
};
