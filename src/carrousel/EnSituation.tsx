import React from "react";
import { AbsoluteFill } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import { dropD } from "../drop";

/* Planche — les émotions « en situation » : la goutte en point final après un « e », signes vers le haut à droite. */
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", BLUE = "#22398C", MUTED = "#6E6C66";
const FS = 150, R = 15;
const W = { stroke: BLUE, strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
// éventail vers le haut à droite (dx, dy depuis le centre de la goutte, rotation, échelle)
const FAN: [number, number, number, number][] = [[14, -30, -8, 0.82], [36, -44, 4, 1], [56, -24, 16, 0.86]];
const tear = (x: number, y: number, s: number) => `M ${x} ${y - 10 * s} C ${x + 6 * s} ${y - 2 * s} ${x + 7 * s} ${y + 3 * s} ${x} ${y + 7 * s} C ${x - 7 * s} ${y + 3 * s} ${x - 6 * s} ${y - 2 * s} ${x} ${y - 10 * s} Z`;
const bolt = (x: number, y: number, s: number) => `M ${x + 3 * s} ${y - 14 * s} L ${x - 4 * s} ${y + 1 * s} L ${x + 2 * s} ${y + 1 * s} L ${x - 3 * s} ${y + 14 * s} L ${x + 6 * s} ${y - 3 * s} L ${x} ${y - 3 * s} Z`;
const diamond = (x: number, y: number, s: number) => `M ${x} ${y - 12 * s} Q ${x + 2 * s} ${y - 2 * s} ${x + 8 * s} ${y} Q ${x + 2 * s} ${y + 2 * s} ${x} ${y + 12 * s} Q ${x - 2 * s} ${y + 2 * s} ${x - 8 * s} ${y} Q ${x - 2 * s} ${y - 2 * s} ${x} ${y - 12 * s} Z`;
const star = (x: number, y: number, r: number) => { const p: string[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; p.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`); } return p.join(" "); };
const heart = (x: number, y: number, s: number) => `M ${x} ${y + 8 * s} C ${x - 14 * s} ${y} ${x - 12 * s} ${y - 13 * s} ${x - 1 * s} ${y - 6 * s} C ${x + 8 * s} ${y - 14 * s} ${x + 15 * s} ${y - 3 * s} ${x} ${y + 8 * s} Z`;
const spiral = (x: number, y: number, s: number, a0: number) => { const P = (i: number) => { const r = (1.5 + i * 0.5) * s, an = a0 + i * 0.6; return [x + r * Math.cos(an), y + r * Math.sin(an)]; }; let d = `M ${P(0)[0]} ${P(0)[1]}`; for (let i = 1; i < 18; i++) { const [x1, y1] = P(i), [x2, y2] = P(i + 1); d += ` Q ${x1} ${y1} ${(x1 + x2) / 2} ${(y1 + y2) / 2}`; } return d; };

const EMOS = ["hésiter", "surprise", "joie", "attendre", "tristesse", "découragement", "épuisement", "frustration", "inquiétude", "perdue", "déclic", "eurêka", "détermination", "fierté", "soulagement", "gratitude"];

function Signs({ name, x, y }: { name: string; x: number; y: number }) {
  const fan = (fn: (px: number, py: number, rot: number, sc: number, i: number) => React.ReactNode) => FAN.map(([dx, dy, rot, sc], i) => <g key={i}>{fn(x + dx, y + dy, rot, sc, i)}</g>);
  const txt = (t: string, px: number, py: number, size: number, rot: number) => <text x={px} y={py} fontFamily={HAND} fontSize={size} fill={BLUE} textAnchor="middle" transform={`rotate(${rot} ${px} ${py})`}>{t}</text>;
  switch (name) {
    case "hésiter": return <>{fan((px, py, r, s) => txt("?", px, py + 10, 36 * s, r))}</>;
    case "surprise": return <>{fan((px, py, r, s) => txt("!", px, py + 10, 36 * s, r))}</>;
    case "joie": return <>{[-100, -55, -12].map((deg) => { const a = (deg * Math.PI) / 180; return <line key={deg} {...W} x1={x + Math.cos(a) * (R + 9)} y1={y + Math.sin(a) * (R + 9)} x2={x + Math.cos(a) * (R + 25)} y2={y + Math.sin(a) * (R + 25)} />; })}</>;
    case "attendre": return <>{[0, 1, 2].map((i) => <circle key={i} cx={x + R + 12 + i * 13} cy={y + 4} r={3.8} fill={BLUE} />)}</>;
    case "tristesse": return <>{[-1, 1].map((side) => { const px = x + side * (R + 4), py = y - 12; return <path key={side} d={tear(px, py, 0.75)} fill={BLUE} transform={`rotate(${side * -25} ${px} ${py})`} />; })}</>;
    case "découragement": { const cx = x + 30, cy = y - 50; return <g>
      <path {...W} strokeWidth={4} fill={PAPER} d={`M ${cx - 22} ${cy + 4} A 7 7 0 0 1 ${cx - 16} ${cy - 5} A 9 9 0 0 1 ${cx - 2} ${cy - 11} A 9 9 0 0 1 ${cx + 13} ${cy - 5} A 7 7 0 0 1 ${cx + 22} ${cy + 3} A 6 6 0 0 1 ${cx + 16} ${cy + 11} A 7 7 0 0 1 ${cx + 2} ${cy + 13} A 6 6 0 0 1 ${cx - 12} ${cy + 12} A 6 6 0 0 1 ${cx - 22} ${cy + 4} Z`} />
      {[-10, 2, 14].map((o) => <line key={o} {...W} strokeWidth={3.5} x1={cx + o} y1={cy + 21} x2={cx + o} y2={cy + 29} />)}
    </g>; }
    case "épuisement": return <>{[["Z", 22, 0, 0], ["Z", 30, 16, -16], ["Z", 40, 36, -36]].map(([c, sz, dx, dy], i) => <text key={i} x={x + R + 8 + (dx as number)} y={y + 2 + (dy as number)} fontFamily={HAND} fontSize={sz as number} fill={BLUE}>{c}</text>)}</>;
    case "frustration": return <path d={bolt(x + 30, y - 32, 1.15)} fill={BLUE} stroke={BLUE} strokeWidth={3.5} strokeLinejoin="round" />;
    case "inquiétude": return <path d={tear(x + R + 4, y - R * 0.35, 0.9)} fill={BLUE} />;
    case "perdue": return <path {...W} strokeWidth={3.6} d={spiral(x + 30, y - 32, 1.3, 0)} />;
    case "déclic": return <>{fan((px, py, r, s) => <path d={diamond(px, py, 0.95 * s)} fill={BLUE} stroke={BLUE} strokeWidth={3} strokeLinejoin="round" />)}</>;
    case "eurêka": { const bx = x + 32, by = y - 38, s2 = 0.62; return <g>
      <path d={`M ${bx - 13 * s2} ${by + 4 * s2} C ${bx - 22 * s2} ${by - 12 * s2} ${bx - 10 * s2} ${by - 26 * s2} ${bx} ${by - 26 * s2} C ${bx + 10 * s2} ${by - 26 * s2} ${bx + 22 * s2} ${by - 12 * s2} ${bx + 13 * s2} ${by + 4 * s2} L ${bx + 8 * s2} ${by + 12 * s2} L ${bx - 8 * s2} ${by + 12 * s2} Z`} fill={PAPER} stroke={BLUE} strokeWidth={3.2} strokeLinejoin="round" />
      <path {...W} strokeWidth={2.8} d={`M ${bx - 7 * s2} ${by + 17 * s2} h ${14 * s2} M ${bx - 5 * s2} ${by + 22 * s2} h ${10 * s2}`} />
      {[-140, -90, -40].map((deg) => { const a = (deg * Math.PI) / 180, r0 = 22 * s2 + 4, len = 8; return <line key={deg} {...W} strokeWidth={3} x1={bx + Math.cos(a) * r0} y1={by - 8 * s2 + Math.sin(a) * r0} x2={bx + Math.cos(a) * (r0 + len)} y2={by - 8 * s2 + Math.sin(a) * (r0 + len)} />; })}
    </g>; }
    case "détermination": return txt("go !", x + 46, y - 26, 40, -8);
    case "fierté": return <>{fan((px, py, r, s) => <polygon points={star(px, py, 10 * s)} fill={BLUE} stroke={BLUE} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${r} ${px} ${py})`} />)}</>;
    case "soulagement": return txt("pfiou…", x + 62, y - 26, 38, -8);
    case "gratitude": return <path d={heart(x + 30, y - 30, 1.15)} fill={BLUE} stroke={BLUE} strokeWidth={2.5} strokeLinejoin="round" transform={`rotate(10 ${x + 30} ${y - 30})`} />;
  }
  return null;
}

let EW = 0;
export const EnSituation: React.FC = () => {
  if (!EW) { const ctx = document.createElement("canvas").getContext("2d")!; ctx.font = `400 ${FS}px "PM Serif"`; EW = ctx.measureText("e").width; }
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.07) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.07) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 80, top: 72, font: `400 84px/1 ${SERIF}`, letterSpacing: "-0.02em", color: INK }}>Les émotions de la goutte</div>
      <div style={{ position: "absolute", left: 82, top: 168, font: `400 26px/1 ${SANS}`, color: MUTED }}>En point final : goutte bordeaux, signes bleu stylo, vers le haut à droite</div>
      <svg width={1080} height={1440} style={{ position: "absolute", inset: 0 }}>
        {EMOS.map((e, i) => {
          const lx = 110 + (i % 4) * 245, base = 400 + Math.floor(i / 4) * 300;
          const dx = lx + EW + 6 + R, dy = base - R;
          const melt = e === "soulagement";
          return (
            <g key={e}>
              <text x={lx} y={base} fontFamily={SERIF} fontSize={FS} fill={INK} letterSpacing={-3}>e</text>
              {melt ? <path d={`M ${dx} ${base - 22} C ${dx + 9} ${base - 22} ${dx + 14} ${base - 18} ${dx + 14} ${base - 12} C ${dx + 14} ${base - 7} ${dx + 18} ${base - 5} ${dx + 21} ${base - 3} C ${dx + 24} ${base - 1} ${dx + 22} ${base} ${dx + 18} ${base} L ${dx - 18} ${base} C ${dx - 22} ${base} ${dx - 24} ${base - 1} ${dx - 21} ${base - 3} C ${dx - 18} ${base - 5} ${dx - 14} ${base - 7} ${dx - 14} ${base - 12} C ${dx - 14} ${base - 18} ${dx - 9} ${base - 22} ${dx} ${base - 22} Z`} fill={BROWN} />
                : <path d={dropD({ t: 0.7, cx: dx, cy: dy, R, vx: 0, vy: 0 })} fill={BROWN} />}
              {e === "soulagement" || e === "détermination" ? <Signs name={e} x={dx} y={dy} /> : <g transform={`translate(${dx} ${dy}) scale(1.4) translate(${-dx} ${-dy})`}><Signs name={e} x={dx} y={dy} /></g>}
              <text x={lx + 60} y={base + 56} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={28} fill={MUTED}>{e}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
