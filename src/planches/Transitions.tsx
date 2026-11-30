import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../fonts";
import { dropD } from "../drop";

/* Planche — sept transitions, 3 s chacune. 12 i/s, pellicule. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", MUTED = "#8E8B84";
const SEG = 3;
const NAMES = ["Coupe au pic de vitesse", "Coupe dans la même direction", "Page qui tourne", "Feuille qui balaie en diagonale", "Zoom dans le point", "Surligneur qui devient volet", "La goutte traverse le cadre"];
export const TRANSITIONS_DURATION = NAMES.length * SEG * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1);
const IN = Easing.bezier(0.6, 0, 0.9, 0.4);
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type P = [number, number];

const gridBg = { backgroundImage: "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" };
const Simple: React.FC<{ hl?: number }> = ({ hl = 0 }) => (
  <AbsoluteFill style={{ background: PAPER, ...gridBg }}>
    <div style={{ position: "absolute", left: 120, top: 770, font: `600 54px/1.2 ${SANS}`, color: INK }}>Et si je te disais que c’était</div>
    {hl > 0 && <div style={{ position: "absolute", left: 96, top: 940, width: 860 * Math.min(1, hl), height: 150, background: MINT, transform: "rotate(-1.2deg)" }} />}
    <div style={{ position: "absolute", left: 104, top: 850, font: `400 280px/1 ${SERIF}`, letterSpacing: "-0.03em", color: INK }}>simple.</div>
  </AbsoluteFill>
);
const Ajournee: React.FC<{ show?: number }> = ({ show = 1 }) => (
  <AbsoluteFill style={{ background: BROWN }}>
    <div style={{ position: "absolute", left: 120, top: 740, font: `600 54px/1.2 ${SANS}`, color: PAPER, opacity: show > 0.2 ? 1 : 0 }}>Deuxième PACES :</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center", font: `400 196px/1 ${SERIF}`, letterSpacing: "-0.02em", color: PAPER, transform: "rotate(-4deg)", opacity: show > 0.5 ? 1 : 0 }}>Ajournée.</div>
  </AbsoluteFill>
);
const Imat: React.FC<{ show?: number }> = ({ show = 1 }) => (
  <AbsoluteFill style={{ background: MINT }}>
    <div style={{ position: "absolute", left: 120, top: 770, font: `600 54px/1.2 ${SANS}`, color: INK, opacity: show > 0.2 ? 1 : 0 }}>Et puis, j’ai découvert</div>
    <div style={{ position: "absolute", left: 104, top: 850, font: `400 280px/1 ${SERIF}`, letterSpacing: "-0.03em", color: INK, opacity: show > 0.5 ? 1 : 0 }}>l’IMAT.</div>
  </AbsoluteFill>
);
const DropScene: React.FC<{ t: number; x?: number; vx?: number }> = ({ t, x = 540, vx = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={dropD({ t, cx: x, cy: 960, R: 30, vx, vy: 0 })} fill={BROWN} /></svg>
);

/* page qui tourne en plein écran */
function clipHalf(poly: P[], q: P, n: P, keepPositive: boolean): P[] {
  const side = (p: P) => ((p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1]) * (keepPositive ? 1 : -1);
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b); if (sa >= 0) out.push(a); if (sa * sb < 0) { const k = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }
  return out;
}
const reflect = (p: P, q: P, n: P): P => { const d = 2 * ((p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1]); return [p[0] - d * n[0], p[1] - d * n[1]]; };
function curl(k: number) {
  const W = 1080, H = 1920, page: P[] = [[0, 0], [W, 0], [W, H], [0, H]];
  if (k <= 0) return { rest: page, flap: [] as P[] };
  const C: P = [W, H], M: P = [W - 2.3 * W * k, H - 0.25 * H * Math.sin(Math.PI * k)];
  const q: P = [(C[0] + M[0]) / 2, (C[1] + M[1]) / 2], len = Math.hypot(C[0] - M[0], C[1] - M[1]) || 1, n: P = [(C[0] - M[0]) / len, (C[1] - M[1]) / len];
  return { rest: clipHalf(page, q, n, false), flap: clipHalf(page, q, n, true).map((p) => reflect(p, q, n)) };
}
const poly = (p: P[]) => p.map((v) => `${v[0].toFixed(1)}px ${v[1].toFixed(1)}px`).join(", ");
/* bord irrégulier de papier */
function tornRect(w: number, h: number, seed: number) {
  const pts: string[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, n: number, k: number) => { for (let i = 0; i < n; i++) { const u = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny), j = (rnd(seed + k * 31 + i) - 0.5) * 10; pts.push(`${(x0 + (x1 - x0) * u + (nx / l) * j).toFixed(1)},${(y0 + (y1 - y0) * u + (ny / l) * j).toFixed(1)}`); } };
  edge(0, 0, w, 0, 40, 1); edge(w, 0, w, h, 30, 2); edge(w, h, 0, h, 40, 3); edge(0, h, 0, 0, 30, 4);
  return pts.join(" ");
}

export const PlancheTransitions: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 12);
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  const flicker = 1 + 0.012 * (rnd(seed) - 0.5) * 2;
  const i = Math.min(NAMES.length - 1, Math.floor(t / SEG));
  const u = t - i * SEG; // temps local
  const T0 = 1.0; // début de la transition
  let body: React.ReactNode;

  if (i === 0) { // zoom qui accélère, coupe au pic, le suivant finit le mouvement
    const cut = T0 + 0.3;
    body = u < cut
      ? <AbsoluteFill style={{ transform: `scale(${1 + 1.4 * IN(cl((u - T0) / 0.3))})`, transformOrigin: "50% 52%" }}><Simple /></AbsoluteFill>
      : <AbsoluteFill style={{ transform: `scale(${1 + 0.45 * (1 - OUT(cl((u - cut) / 0.8)))})` }}><Ajournee /></AbsoluteFill>;
  } else if (i === 1) { // même direction
    const cut = T0 + 0.28;
    body = u < cut
      ? <AbsoluteFill style={{ transform: `translateX(${-620 * IN(cl((u - T0) / 0.28))}px)` }}><Ajournee /></AbsoluteFill>
      : <AbsoluteFill style={{ transform: `translateX(${360 * (1 - OUT(cl((u - cut) / 0.8)))}px)` }}><Imat /></AbsoluteFill>;
  } else if (i === 2) { // page qui tourne
    const k = Easing.bezier(0.25, 0.4, 0.1, 1)(cl((u - T0) / 1.1));
    const c = curl(k);
    body = (
      <>
        <Simple />
        {c.rest.length > 2 && <AbsoluteFill style={{ clipPath: `polygon(${poly(c.rest)})` }}><Imat /></AbsoluteFill>}
        {c.flap.length > 2 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><polygon points={c.flap.map((p) => p.join(",")).join(" ")} fill="#A9CFC3" /></svg>}
      </>
    );
  } else if (i === 3) { // feuille qui balaie en diagonale
    const k = Easing.bezier(0.5, 0, 0.3, 1)(cl((u - T0) / 0.9));
    const x = 1500 - 3600 * k, y = 2300 - 3300 * k;
    body = (
      <>
        {k < 0.5 ? <Simple /> : <Ajournee />}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs><pattern id="sg" patternUnits="userSpaceOnUse" width={60} height={60}><path d="M0 0H60M0 0V60" stroke="rgba(42,42,39,.12)" strokeWidth={1.5} fill="none" /></pattern></defs>
          <g transform={`translate(${x} ${y}) rotate(-32)`}>
            <polygon points={tornRect(2600, 1500, 5)} fill="#F3F2EE" />
            <polygon points={tornRect(2600, 1500, 5)} fill="url(#sg)" />
          </g>
        </svg>
      </>
    );
  } else if (i === 4) { // zoom dans le point : le brun devient le carton
    const z = cl((u - T0) / 0.7);
    const s = Math.exp(Math.log(1) + Math.log(70) * IN(z));
    body = u < T0 + 0.7
      ? <AbsoluteFill style={{ background: PAPER, ...gridBg }}><AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "540px 960px" }}><DropScene t={t} /></AbsoluteFill></AbsoluteFill>
      : <Ajournee show={(u - T0 - 0.7) / 0.6} />;
  } else if (i === 5) { // surligneur qui devient volet
    const hl = cl((u - 0.3) / 0.45);
    const grow = Easing.bezier(0.6, 0, 0.2, 1)(cl((u - T0) / 0.8));
    body = (
      <>
        <Simple hl={hl} />
        {grow > 0 && <div style={{ position: "absolute", left: 96 - 200 * grow, top: 940 - 1000 * grow, width: 860 + 600 * grow, height: 150 + 2100 * grow, background: MINT, transform: `rotate(${-1.2 * (1 - grow)}deg)` }} />}
        {u > T0 + 0.8 && <Imat show={(u - T0 - 0.8) / 0.5} />}
      </>
    );
  } else { // la goutte traverse le cadre et dévoile le plan suivant
    const k = Easing.bezier(0.55, 0, 0.45, 1)(cl((u - T0) / 0.9));
    const x = -80 + 1240 * k;
    const vx = 1240 / 0.9 * 1.6 * Math.sin(Math.PI * k);
    const edge = Array.from({ length: 24 }, (_, j) => `${(x - 40 + (rnd(j + 3) - 0.5) * 12).toFixed(1)}px ${(j * 1920 / 23).toFixed(1)}px`).join(", ");
    body = (
      <>
        <Simple />
        <AbsoluteFill style={{ clipPath: `polygon(0px 0px, ${edge}, 0px 1920px)` }}><Imat /></AbsoluteFill>
        {k > 0 && k < 1 && <DropScene t={t} x={x} vx={vx} />}
      </>
    );
  }
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)`, filter: `brightness(${flicker})` }}>{body}</AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 60, font: `600 30px/1 ${SANS}`, color: MUTED, background: "rgba(253,252,251,.9)", padding: "10px 16px" }}>{NAMES[i]}</div>
    </AbsoluteFill>
  );
};
