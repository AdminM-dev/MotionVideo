import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Planche — la carte en mouvement : France, Roumanie envisagée puis écartée, Italie. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", PEN = "#22398C", BROWN = "#3B1F1A";
const TAU = Math.PI * 2;
const R = 30; // goutte : 60 px à l'écran, quelle que soit l'échelle
export const CARTE_DURATION = 13 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);
const ez = (t: number, a: number, b: number, e = SMOOTH) => e(cl((t - a) / (b - a)));

const F = EU.centers.france as number[], I = EU.centers.italy as number[], RO = EU.centers.romania as number[];
const ROUTE_RO = [F, [(F[0] + RO[0]) / 2, Math.min(F[1], RO[1]) - 260], RO];
const ROUTE_IT = [F, [(F[0] + I[0]) / 2 + 60, (F[1] + I[1]) / 2 - 220], I];
const bez = (P: number[][], u: number) => [0, 1].map((k) => (1 - u) ** 2 * P[0][k] + 2 * u * (1 - u) * P[1][k] + u * u * P[2][k]);

/* progression sur chaque trajet */
const MOVE = Easing.bezier(0.5, 0, 0.3, 1);
const pRo = (t: number) => (t < 5.5 ? 0.62 * ez(t, 2.2, 4.0, MOVE) : 0.62 * (1 - ez(t, 5.5, 6.3, MOVE)));
const pIt = (t: number) => ez(t, 6.6, 9.0, MOVE);
function pos(t: number) {
  if (t < 6.4) return bez(ROUTE_RO, pRo(t));
  return bez(ROUTE_IT, pIt(t));
}
const jumpH = (t: number) => {
  for (const [t0, T, H] of [[10.3, 0.5, 70], [10.95, 0.38, 40]]) { const u = (t - t0) / T; if (u > 0 && u < 1) return 4 * H * u * (1 - u); }
  return 0;
};

/* caméra : (temps, centre x, centre y, échelle) */
const KEYS: [number, number, number, number][] = [
  [0, F[0], F[1], 0.9], [1.4, F[0], F[1], 0.9],
  [2.8, (F[0] + RO[0]) / 2, 680, 0.5], [6.4, (F[0] + RO[0]) / 2, 680, 0.5],
  [8.4, (F[0] + I[0]) / 2, (F[1] + I[1]) / 2, 0.75],
  [10.0, I[0], I[1], 0.95], [13, I[0], I[1], 0.95],
];
function cam(t: number) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [t0, x0, y0, s0] = KEYS[i], [t1, x1, y1, s1] = KEYS[i + 1];
  const k = SMOOTH(cl((t - t0) / (t1 - t0)));
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, s: Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * k) };
}

const routeD = (P: number[][], u: number) => {
  if (u <= 0.001) return "";
  const n = Math.max(2, Math.ceil(64 * u));
  return Array.from({ length: n + 1 }, (_, i) => bez(P, (u * i) / n)).map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
};

export const PlancheCarte: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = cam(t);
  const sw = (px: number) => px / c.s;
  const toScreen = (q: number[]) => [(q[0] - c.x) * c.s + 540, (q[1] - c.y) * c.s + 960];
  const roK = Math.min(ez(t, 2.4, 3.2), 1 - ez(t, 5.6, 6.4));
  const itK = ez(t, 9.0, 9.9);
  const fade = 1 - 0.72 * itK; // le reste s'efface
  // goutte
  const dt = 1 / 120;
  const a = toScreen(pos(t - dt)), b = toScreen(pos(t + dt)), p = toScreen(pos(t));
  const h = jumpH(t);
  const vy = -(jumpH(t + dt) - jumpH(t - dt)) / (2 * dt);
  const appear = Easing.bezier(0.2, 0.9, 0.25, 1.2)(cl((t - 0.3) / 0.4));
  const d = dropD({ t, cx: p[0], cy: p[1], R: R * Math.max(0.01, appear), vx: (b[0] - a[0]) / (2 * dt), vy: (b[1] - a[1]) / (2 * dt) + vy, h, lands: [0.7, 9.0, 10.8, 11.33], brakes: [4.0, 6.3] });
  // « ? » pendant l'hésitation
  const q = t > 4.1 && t < 5.5 ? { pop: Easing.bezier(0.2, 0.9, 0.25, 1.2)(cl((t - 4.1) / 0.3)), out: 1 - cl((t - 5.2) / 0.3) } : null;
  // ondes de joie (discrètes)
  const joy = [10.35, 11.0].map((t0) => (t - t0) / 0.6).find((u) => u >= 0 && u < 1);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 960) scale(${c.s}) translate(${-c.x} ${-c.y})`}>
          <g opacity={fade}>
            {[44, 30, 16].map((w, i) => (
              <g key={w}>
                <path d={EU.landBig} fill="none" stroke={INK} strokeOpacity={0.22 - i * 0.03} strokeWidth={sw(w + 2.4)} strokeLinejoin="round" />
                <path d={EU.landBig} fill="none" stroke={PAPER} strokeWidth={sw(w)} strokeLinejoin="round" />
              </g>
            ))}
          </g>
          <path d={EU.land} fill={PAPER} />
          <path d={EU.romania} fill={BROWN} fillOpacity={0.2 * roK} />
          <path d={EU.italy} fill={MINT} fillOpacity={itK} />
          <path d={EU.borders} fill="none" stroke={INK} strokeOpacity={0.35 * fade} strokeWidth={sw(1.5)} strokeLinejoin="round" />
          <path d={EU.land} fill="none" stroke={INK} strokeOpacity={fade} strokeWidth={sw(2.6)} strokeLinejoin="round" />
          <path d={EU.italy} fill="none" stroke={INK} strokeOpacity={itK} strokeWidth={sw(2.6)} strokeLinejoin="round" />
          <path d={routeD(ROUTE_RO, t < 6.4 ? pRo(t) : 0)} fill="none" stroke={PEN} strokeWidth={sw(6)} strokeLinecap="round" />
          <path d={routeD(ROUTE_IT, pIt(t))} fill="none" stroke={PEN} strokeWidth={sw(6)} strokeLinecap="round" />
        </g>
        {h > 0.5 && <ellipse cx={p[0]} cy={p[1] + R} rx={R * (1 - 0.3 * h / 70)} ry={R * 0.2} fill={INK} opacity={0.16 * cl(h / 5)} style={{ filter: "blur(4px)" }} />}
        <path d={d} fill={BROWN} />
        {joy !== undefined && (() => {
          const grow = Easing.bezier(0.2, 0.9, 0.3, 1)(cl(joy / 0.45)), fo = 1 - cl((joy - 0.6) / 0.4), cy = p[1] - h;
          return <g stroke={PEN} strokeWidth={4} strokeLinecap="round" opacity={fo}>{[-90, -135, -45].map((deg) => { const an = (deg * Math.PI) / 180, r0 = R + 16 + 10 * grow, len = 15 * grow * fo + 2;
            return <line key={deg} x1={p[0] + Math.cos(an) * r0} y1={cy + Math.sin(an) * r0} x2={p[0] + Math.cos(an) * (r0 + len)} y2={cy + Math.sin(an) * (r0 + len)} />; })}</g>;
        })()}
      </svg>
      {q && <div style={{ position: "absolute", left: p[0] - 20, top: p[1] - 130, font: `400 76px/1 ${HAND}`, color: PEN, opacity: q.out, scale: `${0.6 + 0.4 * q.pop}`, rotate: `${6 * Math.sin(t * 3)}deg`, transformOrigin: "50% 100%" }}>?</div>}
    </AbsoluteFill>
  );
};
