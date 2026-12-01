import React from "react";
import { AbsoluteFill } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import { dropD } from "../drop";

/* Planche « en situation », version finale : la goutte en point final après un « e », signes vers le haut à droite.
   Tous les signes sont tracés comme au stylo : traits pleins à épaisseur variable (appui au départ, pointe effilée),
   courbes légèrement irrégulières, aucune forme géométrique parfaite. */
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", BLUE = "#22398C", MUTED = "#6E6C66";
const FS = 165, R = 17;
type P = [number, number];

/* ---- trait de stylo : spline passant par les points, épaisseur qui varie (appui, puis s'effile) ---- */
function catmull(pts: P[], sub = 10): P[] {
  if (pts.length < 3) { const out: P[] = []; for (let i = 0; i <= sub; i++) { const u = i / sub; out.push([pts[0][0] + (pts[1][0] - pts[0][0]) * u, pts[0][1] + (pts[1][1] - pts[0][1]) * u]); } return out; }
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < sub; k++) { const t = k / sub, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function ink(pts: P[], w: number, taper = 0.45): string {
  const c = catmull(pts), n = c.length, L: P[] = [], Rr: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const u = i / (n - 1), press = Math.min(1, 0.55 + u * 4) * (1 - taper * u * u); // appui au départ, pointe qui s'affine
    const h = (w / 2) * press;
    L.push([c[i][0] - (dy / l) * h, c[i][1] + (dx / l) * h]); Rr.push([c[i][0] + (dy / l) * h, c[i][1] - (dx / l) * h]);
  }
  const f = (p: P) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const e = c[n - 1], s = c[0];
  return `M ${f(L[0])} ` + L.slice(1).map((p) => `L ${f(p)}`).join(" ") +
    ` Q ${f([e[0] + (e[0] - c[n - 2][0]) * 0.6, e[1] + (e[1] - c[n - 2][1]) * 0.6])} ${f(Rr[n - 1])} ` +
    Rr.slice(0, -1).reverse().map((p) => `L ${f(p)}`).join(" ") +
    ` Q ${f([s[0] - (c[1][0] - s[0]) * 1.2, s[1] - (c[1][1] - s[1]) * 1.2])} ${f(L[0])} Z`;
}
const Ink: React.FC<{ pts: P[]; w?: number; taper?: number; color?: string }> = ({ pts, w = 5, taper = 0.45, color = BLUE }) => <path d={ink(pts, w, taper)} fill={color} />;
/* forme pleine au contour irrégulier (cœur, étoile, goutte…) : on adoucit les points et on remplit */
const blob = (pts: P[]) => { const c = catmull([...pts, pts[0], pts[1]], 8).slice(0, -8); return "M " + c.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + " Z"; };
const tearPts = (x: number, y: number, s: number, rot: number): P[] => {
  const raw: P[] = [[0, -11], [3.5, -4], [6.8, 2.5], [5, 6.6], [0, 8], [-5.2, 6.4], [-6.6, 2], [-3.2, -4.5]];
  const a = (rot * Math.PI) / 180;
  return raw.map(([px, py]) => [x + (px * Math.cos(a) - py * Math.sin(a)) * s, y + (px * Math.sin(a) + py * Math.cos(a)) * s]);
};
const Hand: React.FC<{ x: number; y: number; t: string; size: number; rot: number }> = ({ x, y, t, size, rot }) => <text x={x} y={y} fontFamily={HAND} fontSize={size} fill={BLUE} textAnchor="middle" transform={`rotate(${rot} ${x} ${y})`}>{t}</text>;

const EMOS = ["hésiter", "surprise", "joie", "attendre", "tristesse", "découragement", "épuisement", "frustration", "inquiétude", "perdue", "déclic", "eurêka", "détermination", "fierté", "soulagement", "gratitude"];

function Signs({ name, x, y }: { name: string; x: number; y: number }) {
  // (x, y) = centre de la goutte
  switch (name) {
    case "hésiter": return <><Hand x={x + 4} y={y - 30} t="?" size={34} rot={-12} /><Hand x={x + 38} y={y - 40} t="?" size={46} rot={4} /><Hand x={x + 62} y={y - 6} t="?" size={30} rot={20} /></>;
    case "surprise": return <><Hand x={x + 2} y={y - 32} t="!" size={36} rot={-10} /><Hand x={x + 36} y={y - 40} t="!" size={46} rot={4} /><Hand x={x + 62} y={y - 6} t="!" size={32} rot={22} /></>;
    case "joie": return <>
      <Ink pts={[[x - 4, y - 28], [x - 3, y - 40], [x - 1, y - 52]]} w={6} />
      <Ink pts={[[x + 16, y - 24], [x + 23, y - 33], [x + 31, y - 44]]} w={6} />
      <Ink pts={[[x + 26, y - 8], [x + 38, y - 12], [x + 51, y - 17]]} w={6} />
    </>;
    case "attendre": return <>
      <Ink pts={[[x + 24, y - 14], [x + 30, y - 2], [x + 25, y + 11]]} w={5} taper={0.3} />
      <Ink pts={[[x + 35, y - 22], [x + 44, y - 2], [x + 36, y + 18]]} w={5} taper={0.3} />
      <Ink pts={[[x + 46, y - 30], [x + 58, y - 3], [x + 47, y + 25]]} w={5} taper={0.3} />
    </>;
    case "tristesse": return <><path d={blob(tearPts(x - R - 7, y + 2, 1.05, 24))} fill={BLUE} stroke={PAPER} strokeWidth={4} paintOrder="stroke" /><path d={blob(tearPts(x + R + 9, y - 2, 1.05, -26))} fill={BLUE} /><path d={blob(tearPts(x + R + 22, y + 10, 0.8, -36))} fill={BLUE} /></>;
    case "découragement": { const cx = x + 40, cy = y - 46;
      const cloud: P[] = [[-21, 6], [-24, -1], [-17, -8], [-10, -7], [-6, -15], [4, -17], [10, -11], [17, -13], [23, -6], [23, 3], [16, 8], [5, 8], [-6, 8.5]];
      return <>
        <path d={ink([...cloud.map(([px, py]) => [cx + px, cy + py] as P), [cx - 21, cy + 6], [cx - 23.5, cy]], 4.2, 0.25)} fill={BLUE} />
        <Ink pts={[[cx - 9, cy + 14], [cx - 10, cy + 20], [cx - 10.5, cy + 26]]} w={4} />
        <Ink pts={[[cx + 1, cy + 14], [cx + 0.5, cy + 21], [cx, cy + 28]]} w={4} />
        <Ink pts={[[cx + 11, cy + 14], [cx + 10.5, cy + 20], [cx + 10, cy + 25]]} w={4} />
      </>; }
    case "épuisement": return <><Hand x={x + 26} y={y - 2} t="Z" size={28} rot={-8} /><Hand x={x + 50} y={y - 20} t="Z" size={40} rot={-6} /><Hand x={x + 80} y={y - 42} t="Z" size={54} rot={-4} /></>;
    case "frustration": return <Ink pts={[[x + 50, y - 58], [x + 34, y - 36], [x + 52, y - 33], [x + 32, y - 8]]} w={6} taper={0.55} />;
    case "inquiétude": return <path d={blob(tearPts(x + R + 10, y - 9, 1.25, -14))} fill={BLUE} />;
    case "perdue": { const pts: P[] = []; for (let i = 0; i <= 26; i++) { const r = 2.5 + i * 0.95, a = 3.2 - i * 0.58; pts.push([x + 36 + r * Math.cos(a) * (1 + 0.05 * Math.sin(i * 1.7)), y - 40 + r * Math.sin(a) * 0.95]); } return <Ink pts={pts.reverse()} w={5.5} taper={0.2} />; }
    case "déclic": {
      const spark = (cx: number, cy: number, s: number, rot: number) => { const pts: P[] = []; for (let i = 0; i < 8; i++) { const a = (rot * Math.PI) / 180 + (i * Math.PI) / 4, r = (i % 2 ? 3.6 + (i % 3) * 0.5 : [17, 12, 15, 11][(i / 2) | 0]) * s; pts.push([cx + r * Math.sin(a), cy - r * Math.cos(a)]); } return <path d={blob(pts)} fill={BLUE} />; };
      return <>{spark(x + 2, y - 34, 0.95, -6)}{spark(x + 36, y - 40, 1.25, 4)}{spark(x + 60, y - 8, 0.8, 10)}</>;
    }
    case "eurêka": { const bx = x + 34, by = y - 40;
      const bulb: P[] = [[bx - 6, by + 12], [bx - 11, by + 2], [bx - 13, by - 8], [bx - 8, by - 16], [bx + 1, by - 18], [bx + 10, by - 14], [bx + 13, by - 5], [bx + 10, by + 4], [bx + 6, by + 12]];
      return <>
        <path d={ink(bulb, 4.4, 0.15)} fill={BLUE} />
        <Ink pts={[[bx - 6, by + 16], [bx, by + 17], [bx + 6, by + 15.5]]} w={4} taper={0.2} />
        <Ink pts={[[bx - 4, by + 21], [bx + 1, by + 22], [bx + 4, by + 20.5]]} w={3.6} taper={0.2} />
        <Ink pts={[[bx - 4, by + 1], [bx - 1, by - 5], [bx + 2, by + 1]]} w={3} taper={0.1} />
        <Ink pts={[[bx - 1, by - 24], [bx, by - 30], [bx + 0.5, by - 35]]} w={4.4} />
        <Ink pts={[[bx - 16, by - 18], [bx - 20, by - 22], [bx - 25, by - 26]]} w={4.4} />
        <Ink pts={[[bx + 16, by - 18], [bx + 21, by - 22], [bx + 25, by - 27]]} w={4.4} />
      </>; }
    case "détermination": { // deux bras pliés vers le haut, biceps arrondis, poings ; trois traits d'effort
      const arm = (side: number) => {
        const sx = x + side * R * 0.85, by = y + 3, ex = x + side * (R + 26), fy = y - 26;
        return <g key={side}>
          <path stroke={PAPER} strokeWidth={4} paintOrder="stroke" d={ink([[sx, by], [x + side * (R + 12), by + 1.5], [ex, by - 1], [ex + side * 1.5, y - 12], [ex, fy]], 9, 0.05)} fill={BROWN} />
          <path stroke={PAPER} strokeWidth={4} paintOrder="stroke" d={blob([[sx + side * 2, by - 2], [x + side * (R + 4), by - 12], [x + side * (R + 14), by - 13], [ex - side * 3, by - 5], [x + side * (R + 12), by - 1]])} fill={BROWN} />
          <path stroke={PAPER} strokeWidth={4} paintOrder="stroke" d={blob([[ex - 5, fy - 1], [ex - 3, fy - 8], [ex + 4, fy - 8], [ex + 6, fy - 1], [ex + 1, fy + 3]])} fill={BROWN} />
        </g>;
      };
      return <>{arm(-1)}{arm(1)}
        <Ink pts={[[x - 14, y - 30], [x - 17, y - 37], [x - 20, y - 44]]} w={4.6} />
        <Ink pts={[[x + 1, y - 34], [x + 1, y - 42], [x + 2, y - 50]]} w={4.6} />
        <Ink pts={[[x + 15, y - 30], [x + 19, y - 37], [x + 22, y - 43]]} w={4.6} />
      </>; }
    case "fierté": {
      const st = (cx: number, cy: number, r: number, rot: number, k: number) => { const pts: P[] = []; for (let i = 0; i < 10; i++) { const a = (rot * Math.PI) / 180 - Math.PI / 2 + (i * Math.PI) / 5, rr = (i % 2 ? r * 0.46 : r * (0.9 + 0.2 * Math.sin(i + k))); pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return <path d={blob(pts)} fill={BLUE} />; };
      return <>{st(x - 4, y - 36, 11, -8, 1)}{st(x + 30, y - 42, 14, 6, 2)}{st(x + 54, y - 12, 10.5, 14, 3)}</>;
    }
    case "soulagement": return <Hand x={x + 64} y={y - 30} t="Pfiou…" size={44} rot={-8} />;
    case "gratitude": return <path d={blob([[x + 34, y - 6], [x + 22, y - 18], [x + 18, y - 30], [x + 22, y - 40], [x + 31, y - 41], [x + 36, y - 33], [x + 42, y - 43], [x + 52, y - 42], [x + 56, y - 32], [x + 50, y - 18]])} fill={BLUE} />;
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
          const lx = 58 + (i % 4) * 250, base = 395 + Math.floor(i / 4) * 300;
          const dx = lx + EW + 6 + R, dy = base - R;
          return (
            <g key={e}>
              <text x={lx} y={base} fontFamily={SERIF} fontSize={FS} fill={INK} letterSpacing={-3}>e</text>
              {e === "soulagement"
                ? <path d={`M ${dx} ${base - 24} C ${dx + 10} ${base - 24} ${dx + 15} ${base - 19} ${dx + 15} ${base - 13} C ${dx + 15} ${base - 7} ${dx + 20} ${base - 5} ${dx + 23} ${base - 3} C ${dx + 26} ${base - 1} ${dx + 24} ${base} ${dx + 20} ${base} L ${dx - 20} ${base} C ${dx - 24} ${base} ${dx - 26} ${base - 1} ${dx - 23} ${base - 3} C ${dx - 20} ${base - 5} ${dx - 15} ${base - 7} ${dx - 15} ${base - 13} C ${dx - 15} ${base - 19} ${dx - 10} ${base - 24} ${dx} ${base - 24} Z`} fill={BROWN} />
                : <path d={dropD({ t: 0.7, cx: dx, cy: dy, R, vx: 0, vy: 0 })} fill={BROWN} />}
              <Signs name={e} x={dx} y={dy} />
              <text x={lx + 90} y={base + 58} textAnchor="middle" fontFamily={HAND} fontSize={36} fill={MUTED}>{e}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
