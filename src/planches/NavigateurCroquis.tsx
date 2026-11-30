import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND } from "../fonts";
import { dropD } from "../drop";

/* Planche — navigateur « croqué » : traits doublés qui débordent, épaisseur variable, hachures, formes de travers,
   dessin qui se redessine ~4 fois par seconde. Deux encres : feutre charbon (doodle) ou stylo bille bleu (bic). */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C", BIC = "#1E3A9A";
export const CROQUIS_DURATION = 15 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1);
const IN = Easing.bezier(0.6, 0, 0.9, 0.4);
const ez = (t: number, a: number, b: number, e = OUT) => e(cl((t - a) / (b - a)));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const typed = (s: string, t: number, t0: number, cps = 24) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
type P = [number, number];
type Look = { color: string; w: number; passes: number; jit: number; over: number; hatch: number; op: [number, number] };
const LOOKS: Record<"doodle" | "bic", Look> = {
  doodle: { color: INK, w: 5, passes: 2, jit: 4, over: 14, hatch: 3, op: [0.85, 1] },
  bic: { color: BIC, w: 2.6, passes: 3, jit: 3, over: 18, hatch: 1.8, op: [0.55, 0.95] },
};

/* un segment croqué : extrémités qui débordent, légère courbe, plusieurs passages */
function seg(a: P, b: P, s: number, L: Look) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const out: { d: string; w: number; o: number }[] = [];
  for (let p = 0; p < L.passes; p++) {
    const r = (k: number) => (rnd(s * 13.7 + p * 5.1 + k) - 0.5) * 2;
    const o1 = L.over * (0.3 + 0.7 * Math.abs(r(1))), o2 = L.over * (0.3 + 0.7 * Math.abs(r(2)));
    const A: P = [a[0] - ux * o1 + r(3) * L.jit, a[1] - uy * o1 + r(4) * L.jit];
    const B: P = [b[0] + ux * o2 + r(5) * L.jit, b[1] + uy * o2 + r(6) * L.jit];
    const bow = r(7) * Math.min(10, len * 0.03);
    const C: P = [(A[0] + B[0]) / 2 - uy * bow, (A[1] + B[1]) / 2 + ux * bow];
    out.push({ d: `M ${A[0].toFixed(1)} ${A[1].toFixed(1)} Q ${C[0].toFixed(1)} ${C[1].toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`, w: L.w * (p === 0 ? 1 : 0.6 + 0.3 * Math.abs(r(8))), o: lerp(L.op[0], L.op[1], Math.abs(r(9))) });
  }
  return out;
}
const Poly: React.FC<{ pts: P[]; closed?: boolean; s: number; L: Look; scale?: number }> = ({ pts, closed = true, s, L, scale = 1 }) => {
  const segs: React.ReactNode[] = [];
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) seg(pts[i], pts[(i + 1) % pts.length], s + i * 3.3, L).forEach((g, j) => segs.push(<path key={`${i}-${j}`} d={g.d} fill="none" stroke={L.color} strokeWidth={g.w * scale} strokeOpacity={g.o} strokeLinecap="round" />));
  return <g>{segs}</g>;
};
/* ovale croqué (pas tout à fait fermé) */
const Oval: React.FC<{ cx: number; cy: number; rx: number; ry: number; s: number; L: Look }> = ({ cx, cy, rx, ry, s, L }) => {
  const paths: React.ReactNode[] = [];
  for (let p = 0; p < L.passes; p++) {
    const a0 = rnd(s + p) * 6.28, pts: string[] = [];
    for (let i = 0; i <= 40; i++) { const a = a0 + (i / 40) * 6.28 * 1.08; const j = 1 + (rnd(s * 3 + p * 7 + i) - 0.5) * 0.08; pts.push(`${(cx + rx * j * Math.cos(a)).toFixed(1)} ${(cy + ry * j * Math.sin(a)).toFixed(1)}`); }
    paths.push(<path key={p} d={"M " + pts.join(" L ")} fill="none" stroke={L.color} strokeWidth={L.w * (p ? 0.7 : 1)} strokeOpacity={L.op[1] - p * 0.2} strokeLinecap="round" />);
  }
  return <g>{paths}</g>;
};
/* hachures dans une zone (polygone), irrégulières, éventuellement croisées */
const Hatch: React.FC<{ pts: P[]; s: number; L: Look; gap?: number; angle?: number; cross?: boolean; id: string }> = ({ pts, s, L, gap = 14, angle = 40, cross = false, id }) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs) - 40, x1 = Math.max(...xs) + 40, y0 = Math.min(...ys) - 40, y1 = Math.max(...ys) + 40;
  const lines = (ang: number, k0: number) => {
    const out: React.ReactNode[] = [], tan = Math.tan((ang * Math.PI) / 180);
    for (let x = x0 - (y1 - y0) * tan, i = 0; x < x1; x += gap, i++) {
      const j = (rnd(s + k0 + i) - 0.5) * gap * 0.5;
      out.push(<path key={`${k0}-${i}`} d={`M ${x + j} ${y1} L ${x + j + (y1 - y0) * tan} ${y0}`} stroke={L.color} strokeWidth={L.hatch * (0.7 + 0.6 * rnd(s + i))} strokeOpacity={lerp(L.op[0], L.op[1], rnd(s * 2 + i)) * 0.8} strokeLinecap="round" />);
    }
    return out;
  };
  return <g><clipPath id={id}><polygon points={pts.map((p) => p.join(",")).join(" ")} /></clipPath><g clipPath={`url(#${id})`}>{lines(angle, 0)}{cross && lines(angle - 80, 500)}</g></g>;
};
/* ombrage griffonné : un trait continu en allers-retours, irrégulier, qui ne s'arrête pas net au bord.
   Zone = parallélogramme (origine o, axe de progression u, axe des allers-retours v). */
const Shade: React.FC<{ o: P; u: P; v: P; s: number; L: Look; gap?: number; fade?: boolean }> = ({ o, u, v, s, L, gap = 8 }) => {
  if (SHADING === "none") return null;
  const lu = Math.hypot(u[0], u[1]), n = Math.floor(lu / (gap * 1.6));
  const paths: React.ReactNode[] = [];
  let d = "", run = 0;
  const flush = (k: number) => { if (d) paths.push(<path key={k} d={d} fill="none" stroke={L.color} strokeWidth={L.hatch * (0.6 + 0.4 * rnd(s + k))} strokeOpacity={0.35 + 0.3 * rnd(s + k * 3)} strokeLinecap="round" strokeLinejoin="round" />); d = ""; run = 0; };
  for (let i = 0; i <= n; i++) {
    if (rnd(s + i * 11) < 0.12) { flush(i); continue; } // le stylo se lève parfois
    const k = (i + (rnd(s + i) - 0.5) * 0.5) / n;
    const fadeEnd = 1 - 0.5 * k * k;
    const top = 0.05 + 0.15 * rnd(s + i * 3), bot = Math.min(1.03, fadeEnd * (0.8 + 0.2 * rnd(s + i * 7)));
    const A: P = [o[0] + u[0] * k + v[0] * top, o[1] + u[1] * k + v[1] * top];
    const B: P = [o[0] + u[0] * (k + 0.35 / n) + v[0] * bot, o[1] + u[1] * (k + 0.35 / n) + v[1] * bot];
    if (!d) d = `M ${A[0].toFixed(1)} ${A[1].toFixed(1)}`; else d += ` Q ${(A[0] - u[0] * 0.15 / n).toFixed(1)} ${(A[1] - u[1] * 0.15 / n + 2).toFixed(1)} ${A[0].toFixed(1)} ${A[1].toFixed(1)}`;
    d += ` L ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
    if (++run > 6) flush(i);
  }
  flush(9999);
  return <g>{paths}</g>;
};

/* gribouillis d'une ligne de texte (résultat illisible) */
const Squiggle: React.FC<{ x: number; y: number; w: number; s: number; L: Look; amp?: number; width?: number }> = ({ x, y, w, s, L, amp = 6, width }) => {
  const pts: string[] = [];
  const n = Math.max(6, Math.round(w / 12));
  for (let i = 0; i <= n; i++) pts.push(`${(x + (w * i) / n).toFixed(1)} ${(y + Math.sin(i * 1.9 + s) * amp * (0.6 + 0.4 * rnd(s + i))).toFixed(1)}`);
  return <path d={"M " + pts.join(" L ")} fill="none" stroke={L.color} strokeWidth={width ?? L.w * 0.8} strokeOpacity={0.75} strokeLinecap="round" strokeLinejoin="round" />;
};

let SHADING: "none" | "scribble" = "scribble";
const QUERIES = [{ q: "médecine à l’étranger", t: 0.6 }, { q: "médecine sans PACES", t: 2.2 }, { q: "étudier la médecine en Europe", t: 3.8 }];

export const PlancheCroquis: React.FC<{ look: "doodle" | "bic"; shading?: "none" | "scribble" }> = ({ look, shading = "scribble" }) => {
  SHADING = shading;
  const L = LOOKS[look];
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const s = Math.floor(raw * 4) * 17 + 3; // le dessin se redessine ~4 fois par seconde
  const CUT = 6.0;
  const txtColor = look === "bic" ? BIC : INK;
  let body: React.ReactNode;
  if (t < CUT) {
    const push = IN(cl((t - (CUT - 0.45)) / 0.45)), sc = lerp(1, 3.2, push);
    let qi = 0; while (qi < QUERIES.length - 1 && t >= QUERIES[qi + 1].t) qi++;
    const Q = QUERIES[qi], shown = t >= Q.t + Q.q.length / 24 + 0.12;
    const waitU = ((t - 1.0) % 1.3) / 0.35;
    body = (
      <g>
        <g transform={`translate(540 860) scale(${sc}) translate(-540 -860)`}>
          <Shade o={[80, 1204]} u={[520, 0]} v={[34, -74]} s={s} L={L} gap={look === "bic" ? 7 : 11} />
          <Shade o={[916, 610]} u={[0, 300]} v={[-30, 0]} s={s + 9} L={L} gap={look === "bic" ? 8 : 12} />
          <Poly pts={[[150, 1100], [150, 600], [930, 600], [930, 1100]]} closed={false} s={s} L={L} />
          <Poly pts={[[184, 634], [896, 634], [896, 1066], [184, 1066]]} s={s + 40} L={{ ...L, w: L.w * 0.7 }} />
          <Poly pts={[[110, 1120], [970, 1120], [1020, 1210], [60, 1210]]} s={s + 80} L={L} />
          <Poly pts={[[440, 1166], [640, 1166]]} closed={false} s={s + 99} L={{ ...L, w: L.w * 0.7 }} />
          {/* interface croquée */}
          <Poly pts={[[226, 668], [854, 664], [856, 720], [228, 722]]} s={s + 120} L={{ ...L, w: L.w * 0.6 }} />
          <Oval cx={256} cy={693} rx={11} ry={11} s={s + 7} L={{ ...L, w: L.w * 0.6 }} />
          <text x={284} y={706} fontFamily={HAND} fontSize={34} fill={txtColor}>{typed(Q.q, t, Q.t)}</text>
          {shown && [0, 1, 2].map((i) => <g key={i}>
            <Squiggle x={232} y={790 + i * 92} w={260 + 160 * rnd(qi * 5 + i)} s={s + i} L={L} width={L.w * 1.1} />
            <Squiggle x={232} y={818 + i * 92} w={420 + 120 * rnd(qi * 7 + i)} s={s + i + 30} L={L} amp={4} width={L.w * 0.6} />
          </g>)}
        </g>
        {push < 0.2 && <g><path d={dropD({ t, cx: 860, cy: 1290, R: 30, vx: 0, vy: 0 })} fill={BROWN} />
          {t > 1.0 && waitU >= 0 && waitU < 1 && <g stroke={PEN} strokeWidth={4} fill="none" strokeLinecap="round" opacity={1 - waitU}><path d={`M ${905 + 14 * waitU} 1258 Q ${915 + 14 * waitU} 1275 ${905 + 14 * waitU} 1292`} /><path d={`M ${815 - 14 * waitU} 1258 Q ${805 - 14 * waitU} 1275 ${815 - 14 * waitU} 1292`} /></g>}</g>}
      </g>
    );
  } else {
    const enter = 1 - OUT(cl((t - CUT) / 0.8));
    const zoom = ez(t, 10.2, 11.6);
    const sc = lerp(1, 1.85, zoom) * (1 + 0.3 * enter), cy = lerp(960, 1070, zoom);
    const q = "médecine en anglais", qT = CUT + 0.6, res = t >= qT + q.length / 24 + 0.2;
    const scroll = res ? -Math.min(4, Math.max(0, Math.floor((t - 8.3) * 3.2))) * 120 : 0;
    const hl = ez(t, 11.4, 11.9, Easing.bezier(0.4, 0, 0.2, 1));
    const jumpU = (t - 12.2) / 0.5, h = jumpU > 0 && jumpU < 1 ? 90 * 4 * jumpU * (1 - jumpU) : 0;
    const joyU = (t - 12.25) / 0.6;
    body = (
      <g>
        <defs><clipPath id="list"><rect x={300} y={588} width={480} height={862} /></clipPath><filter id="mk"><feTurbulence type="fractalNoise" baseFrequency="0.04 0.3" seed={2} /><feDisplacementMap in="SourceGraphic" scale={8} /></filter></defs>
        <g transform={`translate(540 ${cy}) scale(${sc}) translate(-540 -960)`}>
          <Shade o={[800, 560]} u={[0, 700]} v={[-22, 0]} s={s} L={L} gap={look === "bic" ? 7 : 11} />
          <Shade o={[770, 1490]} u={[-340, 0]} v={[0, -30]} s={s + 5} L={L} gap={look === "bic" ? 7 : 11} />
          <Poly pts={[[288, 470], [300, 442], [770, 438], [794, 468], [792, 1452], [770, 1482], [306, 1480], [286, 1452]]} s={s} L={L} />
          <Poly pts={[[300, 470], [780, 470], [780, 1450], [300, 1450]]} s={s + 50} L={{ ...L, w: L.w * 0.6 }} />
          <Poly pts={[[500, 458], [580, 458]]} closed={false} s={s + 70} L={L} />
          <Poly pts={[[322, 522], [758, 518], [760, 570], [324, 572]]} s={s + 90} L={{ ...L, w: L.w * 0.55 }} />
          <text x={340} y={556} fontFamily={HAND} fontSize={30} fill={txtColor}>{typed(q, t, qT)}</text>
          {res && <g clipPath="url(#list)"><g transform={`translate(0 ${scroll})`}>
            {[0, 1, 2, 3].map((i) => <g key={i}><Squiggle x={330} y={640 + i * 120} w={220 + 120 * rnd(i + 3)} s={s + i} L={L} width={L.w * 1.0} /><Squiggle x={330} y={668 + i * 120} w={360} s={s + i + 9} L={L} amp={4} width={L.w * 0.55} /></g>)}
            <g transform="translate(0 1100)">
              {hl > 0 && <rect x={326} y={-34} width={74 * hl} height={44} fill={MINT} filter="url(#mk)" />}
              <text x={330} y={0} fontFamily={HAND} fontSize={33} fill={txtColor}>IMAT : le concours pour étudier</text>
              <text x={330} y={40} fontFamily={HAND} fontSize={33} fill={txtColor}>la médecine en anglais en Italie</text>
              <Squiggle x={330} y={74} w={330} s={s + 77} L={L} amp={4} width={L.w * 0.55} />
            </g>
            {[0, 1].map((i) => <g key={i}><Squiggle x={330} y={1300 + i * 120} w={260} s={s + i + 60} L={L} width={L.w} /><Squiggle x={330} y={1328 + i * 120} w={340} s={s + i + 70} L={L} amp={4} width={L.w * 0.55} /></g>)}
          </g></g>}
        </g>
        <path d={dropD({ t, cx: 860, cy: 1560, R: 30, vx: 0, vy: 0, h, lands: [12.7] })} fill={BROWN} />
        {joyU >= 0 && joyU < 1 && <g stroke={PEN} strokeWidth={4} strokeLinecap="round" opacity={1 - cl((joyU - 0.6) / 0.4)}>{[-90, -135, -45].map((deg) => { const a = (deg * Math.PI) / 180, g = Easing.bezier(0.2, 0.9, 0.3, 1)(cl(joyU / 0.45)), r0 = 46 + 10 * g, len = 15 * g + 2, cyy = 1560 - h;
          return <line key={deg} x1={860 + Math.cos(a) * r0} y1={cyy + Math.sin(a) * r0} x2={860 + Math.cos(a) * (r0 + len)} y2={cyy + Math.sin(a) * (r0 + len)} />; })}</g>}
      </g>
    );
  }
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.07) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.07) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)` }}>
        <svg width={1080} height={1920}>{body}</svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
