import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Planche — les volumes, version « carnet » (tout à plat, vu de dessus, une seule caméra, aucun fondu).
   La carte était une page de carnet ; la page tourne ; les quatre volumes tombent comme des papiers découpés ;
   le stylo entoure le 04 ; la goutte saute dessus ; la couverture s'ouvre : « Un nouveau chapitre. » 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C";
const PAGE2 = "#FAF8F4", COVERP = "#FBFAF7"; // papiers légèrement différents d'une couche à l'autre
const R = 30;
export const VOLUMES_DURATION = Math.round(13.5 * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1); // départ immédiat, arrivée longue
const ez = (t: number, a: number, b: number, e = OUT) => e(cl((t - a) / (b - a)));
const logLerp = (a: number, b: number, k: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type P = [number, number];

/* ---- le carnet ouvert (monde) ---- */
const SPINE = 540, PT = 610, PB = 1310, PW = 470, PH = PB - PT;
const LEFT = { x: SPINE - PW, y: PT }, RIGHT = { x: SPINE, y: PT };
const PAGEC: P = [SPINE + PW / 2, PT + PH / 2];
const I = EU.centers.italy as number[];
const Z0 = Math.max(1080 / PW, 1920 / PH); // la page remplit l'écran
const MS = 0.95 / Z0; // échelle de la carte sur la page (raccord exact avec la fin de la planche carte)

/* ---- page qui tourne (coin bas-droit → gauche), polygones ---- */
function clipHalf(poly: P[], q: P, n: P, keepPositive: boolean): P[] {
  const side = (p: P) => ((p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1]) * (keepPositive ? 1 : -1);
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
    if (sa >= 0) out.push(a);
    if (sa * sb < 0) { const k = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return out;
}
const reflect = (p: P, q: P, n: P): P => { const d = 2 * ((p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1]); return [p[0] - d * n[0], p[1] - d * n[1]]; };
function curl(W: number, H: number, k: number) {
  const page: P[] = [[0, 0], [W, 0], [W, H], [0, H]];
  if (k <= 0) return { rest: page, flap: [] as P[], q: null as P | null, n: null as P | null };
  if (k >= 1) return { rest: [] as P[], flap: page.map((p) => [-p[0], p[1]] as P), q: [0, 0] as P, n: [1, 0] as P };
  const C: P = [W, H], M: P = [W - 2 * W * k, H - 0.22 * H * Math.sin(Math.PI * k)];
  const q: P = [(C[0] + M[0]) / 2, (C[1] + M[1]) / 2];
  const len = Math.hypot(C[0] - M[0], C[1] - M[1]) || 1, n: P = [(C[0] - M[0]) / len, (C[1] - M[1]) / len];
  return { rest: clipHalf(page, q, n, false), flap: clipHalf(page, q, n, true).map((p) => reflect(p, q, n)), q, n };
}
const pts = (poly: P[]) => poly.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/* ---- les quatre volumes (couvertures à plat, d'après le site, sans numéros) ---- */
const CW = 200, CH = 280;
const VOLS = [
  { lines: ["COM", "PREN", "DRE."], band: "grid", c: [230, 830], r: -5, t: 3.3 },
  { lines: ["L’", "IM", "AT."], band: PEN, c: [440, 1085], r: 4, t: 3.72 },
  { lines: ["SUR", "PLA", "CE."], band: INK, c: [655, 835], r: -2.5, t: 4.12 },
  { lines: ["MÉDE", "CINE", "OU", "RIEN."], band: BROWN, c: [850, 1095], r: 6, t: 4.55 },
];
const CHOSEN = 3;
const Cover: React.FC<{ i: number }> = ({ i }) => {
  const v = VOLS[i];
  const fs = v.lines.length > 3 ? 40 : 48;
  return (
    <g>
      <rect x={0} y={0} width={CW} height={CH} fill={COVERP} stroke={INK} strokeOpacity={0.18} strokeWidth={1.2} />
      {v.band === "grid" ? (
        <g>{Array.from({ length: 20 }, (_, k) => <line key={k} x1={0} y1={k * 14} x2={18} y2={k * 14} stroke={INK} strokeOpacity={0.25} strokeWidth={0.8} />)}
          {[0, 9, 18].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={CH} stroke={INK} strokeOpacity={0.25} strokeWidth={0.8} />)}
          <line x1={18} y1={0} x2={18} y2={CH} stroke={INK} strokeWidth={1.4} /></g>
      ) : <rect x={0} y={0} width={14} height={CH} fill={v.band} />}
      {v.lines.map((l, j) => <text key={j} x={30} y={58 + j * fs * 0.9} fontFamily={SERIF} fontSize={fs} letterSpacing={-1} fill={INK}>{l}</text>)}
      <rect x={31} y={CH - 58} width={26} height={4} fill={INK} />
    </g>
  );
};
/* chute d'un papier : il tombe d'un peu plus haut, se pose de travers, petite oscillation */
/* assemblage en stop-motion (Chris Moran) : le papier apparaît d'un coup, puis se pose par poses tenues ~0,15 s */
function fall(t: number, t0: number) {
  const tq = t0 + Math.floor(Math.max(0, t - t0) * 6.5) / 6.5;
  const lift = 1 - ez(tq, t0, t0 + 0.62, Easing.bezier(0.3, 0, 0.6, 1));
  const wob = tq > t0 + 0.45 ? 1.4 * Math.exp(-(tq - t0 - 0.45) * 5) * Math.cos((tq - t0 - 0.45) * 9) : 0;
  return { on: t >= t0, k: 1 - lift, lift, wob };
}

/* ---- annotation au stylo (celle qui a plu) ---- */
/* ellipse à la Moran : ~1,2 tour, le trait déborde et repasse sans se refermer.
   Les points sont calculés directement dans la boîte (sans transformation) pour que le tracé reste juste. */
function ellPath(cx: number, cy: number, w: number, h: number, rot: number) {
  const N = 120, turns = 1.22, a0 = -0.5, cr = Math.cos((rot * Math.PI) / 180), sr = Math.sin((rot * Math.PI) / 180);
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 - u * turns * Math.PI * 2;
    const rx = (w / 2) * (0.97 + 0.04 * Math.sin(u * 7.3) + 0.09 * u), ry = (h / 2) * (0.97 + 0.05 * Math.cos(u * 5.1) + 0.1 * u);
    const x = 0.02 * w * u + rx * Math.cos(a), y = -0.05 * h * u + ry * Math.sin(a);
    pts.push(`${(cx + x * cr - y * sr).toFixed(1)} ${(cy + x * sr + y * cr).toFixed(1)}`);
  }
  return "M " + pts.join(" L ");
}
const Pen: React.FC<{ p: number; seed: number; box: [number, number, number, number, number]; id: string; disp?: number; w?: number; from?: number; k?: number }> = ({ p, seed, box, id, disp = 3.2, w = 1, from = 0, k = 1 }) => {
  if (p <= from + 0.001) return null;
  const d = ellPath(...box);
  const seg = (end: number, sw: number) => <path d={d} pathLength={1} fill="none" stroke={PEN} strokeWidth={(sw * w) / k} strokeLinecap="round" strokeDasharray={`0 ${from} ${Math.max(0, end - from)} 2`} />;
  return (
    <g>
      <filter id={id} x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={Math.floor(seed / 3) % 6} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={disp} result="boil" /><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={3} result="hi" /><feDisplacementMap in="boil" in2="hi" scale={1.6} /></filter>
      <g filter={`url(#${id})`}>{seg(p - 0.05, 3.6)}{seg(p - 0.02, 2.8)}{seg(p, 2)}</g>
    </g>
  );
};

/* flèche courbe tracée de la base vers la pointe (pointe ouverte en dernier) + mot manuscrit lettre par lettre */
const ARROW = "M 560 1392 C 640 1404 760 1388 812 1300";
const Arrow: React.FC<{ p: number; from: number; word: number; seed: number; k: number }> = ({ p, from, word, seed, k }) => {
  const txt = "ton histoire";
  const n = Math.floor(word * txt.length);
  if (p <= 0 && n === 0) return null;
  const head = cl((p - 0.85) / 0.15) * (1 - from);
  return (
    <g>
      <filter id="arw" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={Math.floor(seed / 3) % 6} /><feDisplacementMap in="SourceGraphic" scale={2.4} /></filter>
      <g filter="url(#arw)" opacity={1 - from}>
        <text x={372} y={1402} fontFamily={HAND} fontSize={38} fill={PEN}>{txt.slice(0, n)}</text>
        {p > 0 && <path d={ARROW} pathLength={1} fill="none" stroke={PEN} strokeWidth={2.4 / k} strokeLinecap="round" strokeDasharray={`${Math.min(p, 1)} 2`} />}
        {head > 0 && <path d={`M ${812 - 22 * head} ${1300 + 6 * head} L 812 1300 L ${812 - 2 * head} ${1300 + 24 * head}`} fill="none" stroke={PEN} strokeWidth={2.4 / k} strokeLinecap="round" strokeLinejoin="round" />}
      </g>
    </g>
  );
};

/* ombre de fenêtre qui dérive lentement sur le carnet */
const WindowShadow: React.FC<{ t: number }> = ({ t }) => {
  const dx = -60 + 18 * t, dy = -20 + 6 * t;
  const panes = [[0, 0], [190, 0], [0, 250], [190, 250]];
  return (
    <g opacity={0.07} transform={`translate(${dx} ${dy}) rotate(-14 540 960)`} style={{ mixBlendMode: "multiply" }}>
      <filter id="win" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={22} /></filter>
      <g filter="url(#win)">{panes.map(([x, y], i) => <rect key={i} x={250 + x} y={560 + y} width={170} height={230} fill={INK} />)}</g>
    </g>
  );
};

/* ---- caméra ---- */
const V4 = VOLS[CHOSEN];
const KEYS: [number, number, number, number, Easing][] = [];
function cam(t: number) {
  // recul : la carte était une page ; puis lente approche ; puis plongée vers le volume 04
  const back = ez(t, 0.3, 1.9);
  let x = lerp(PAGEC[0], 540, back), y = lerp(PAGEC[1], 960, back), s = logLerp(Z0, 1.08, back);
  s *= 1 + 0.035 * ez(t, 1.9, 8.2, Easing.linear);
  const dive = ez(t, 8.2, 9.6, Easing.bezier(0.5, 0, 0.2, 1));
  x = lerp(x, V4.c[0], dive); y = lerp(y, V4.c[1], dive); s = logLerp(s, 3.6, dive);
  return { x, y, s };
}

/* ---- goutte : chemin dans le monde ---- */
function hop(t: number, t0: number, T: number, a: P, b: P, H: number) {
  const u = cl((t - t0) / T); const e = Easing.bezier(0.3, 0, 0.6, 1)(u);
  return { p: [lerp(a[0], b[0], e), lerp(a[1], b[1], e)] as P, h: u > 0 && u < 1 ? 4 * H * u * (1 - u) : 0 };
}
const L1: P = [300, 1150];
const ON4: P = [V4.c[0] - 30, V4.c[1] + 70];
function drop(t: number): { p: P; h: number } {
  if (t < 1.45) return { p: [I[0], I[1]].map((v, k) => (k === 0 ? PAGEC[0] : PAGEC[1])) as P, h: 0 };
  if (t < 2.4) return hop(t, 1.45, 0.55, PAGEC, L1, 150);
  if (t < 3.1) return { p: L1, h: hop(t, 2.45, 0.6, L1, L1, 110).h }; // saute par-dessus la page qui tourne
  if (t < 7.5) return { p: L1, h: 0 };
  if (t < 9.6) return hop(t, 7.55, 0.65, L1, ON4, 210);
  if (t < 10.6) return { p: ON4, h: hop(t, 9.75, 0.7, ON4, ON4, 70).h }; // saute pendant que la couverture s'ouvre
  return { p: ON4, h: 0 };
}

export const PlancheVolumes: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12; // 12 images/s
  const c = cam(t);
  const sc = (p: P): P => [(p[0] - c.x) * c.s + 540, (p[1] - c.y) * c.s + 960];
  // pellicule
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  const flicker = 1 + 0.012 * (rnd(Math.floor(raw * 12)) - 0.5) * 2;
  const seed = Math.floor(raw * 12);
  // page de la carte qui tourne
  const turnK = ez(t, 1.9, 3.1, Easing.bezier(0.2, 0.55, 0.1, 1));
  const cu = curl(PW, PH, turnK);
  // couverture du 04 qui s'ouvre
  const openK = ez(t, 9.7, 10.9, Easing.bezier(0.2, 0.55, 0.1, 1));
  const co = curl(CW, CH, openK);
  const textA = ez(t, 10.85, 12.0), textB = ez(t, 11.1, 12.3);
  // goutte
  const dt = 1 / 120, dd = drop(t), da = drop(t - dt), db = drop(t + dt);
  const P0 = sc(dd.p), Pa = sc(da.p), Pb = sc(db.p);
  const hS = dd.h * Math.min(c.s, 1.6);
  const vx = (Pb[0] - Pa[0]) / (2 * dt), vy = (Pb[1] - Pa[1]) / (2 * dt) - (db.h - da.h) / (2 * dt);
  const d = dropD({ t, cx: P0[0], cy: P0[1] - R, R, vx: t < 1.9 ? 0 : vx, vy: t < 1.9 ? 0 : vy, h: hS, lands: [2.0, 3.05, 8.2, 10.45] });
  const pageEdges = (x: number, flip: boolean) => [1, 2, 3].map((k) => <line key={k} x1={x + (flip ? -k * 3 : k * 3)} y1={PT + k * 2} x2={x + (flip ? -k * 3 : k * 3)} y2={PB - k * 2} stroke={INK} strokeOpacity={0.12} strokeWidth={1.2} />);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)`, filter: `brightness(${flicker})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="g60" patternUnits="userSpaceOnUse" width={60} height={60}><path d="M0 0H60M0 0V60" stroke="rgba(42,42,39,.1)" strokeWidth={1.5 / c.s} fill="none" /></pattern>
            <pattern id="g20" patternUnits="userSpaceOnUse" width={20} height={20}><path d="M0 0H20M0 0V20" stroke="rgba(42,42,39,.09)" strokeWidth={1 / c.s} fill="none" /></pattern>
            <clipPath id="restClip"><polygon points={pts(cu.rest.length ? cu.rest : [[0, 0], [0, 0], [0, 0]])} /></clipPath>
            <clipPath id="pageClip"><rect x={0} y={0} width={PW} height={PH} /></clipPath>
            <clipPath id="leftClip"><rect x={-PW} y={0} width={PW} height={PH} /></clipPath>
            <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={10} /></filter>
            <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={9} /></filter>
          </defs>
          <g transform={`translate(540 960) scale(${c.s}) translate(${-c.x} ${-c.y})`}>
            {/* le bureau : papier quadrillé */}
            <rect x={-2000} y={-2000} width={5000} height={6000} fill="url(#g60)" />
            {/* le carnet : couverture charbon, deux pages, tranche des pages */}
            <rect x={LEFT.x - 16} y={PT - 16} width={2 * PW + 32} height={PH + 32} rx={10} fill={INK} />
            <rect x={LEFT.x} y={PT} width={PW} height={PH} fill={PAGE2} />
            <rect x={LEFT.x} y={PT} width={PW} height={PH} fill="url(#g20)" />
            <rect x={RIGHT.x} y={PT} width={PW} height={PH} fill={PAGE2} />
            <rect x={RIGHT.x} y={PT} width={PW} height={PH} fill="url(#g20)" />
            {pageEdges(LEFT.x, false)}{pageEdges(RIGHT.x + PW, true)}
            <line x1={SPINE} y1={PT} x2={SPINE} y2={PB} stroke={INK} strokeOpacity={0.35} strokeWidth={1.5} />
            {/* la page de la carte (au-dessus), qui tourne */}
            <g transform={`translate(${RIGHT.x} ${RIGHT.y})`}>
              {cu.rest.length > 2 && (
                <g clipPath="url(#restClip)">
                  <rect x={0} y={0} width={PW} height={PH} fill={PAPER} />
                  <g clipPath="url(#pageClip)">
                    <g transform={`translate(${PW / 2} ${PH / 2}) scale(${MS}) translate(${-I[0]} ${-I[1]})`}>
                      <path d={EU.land} fill={PAPER} />
                      <path d={EU.italy} fill={MINT} />
                      <path d={EU.borders} fill="none" stroke={INK} strokeOpacity={0.1} strokeWidth={1.5 / MS / Z0} />
                      <path d={EU.land} fill="none" stroke={INK} strokeOpacity={0.28} strokeWidth={2.6 / MS / Z0} />
                      <path d={EU.italy} fill="none" stroke={INK} strokeWidth={2.6 / MS / Z0} />
                    </g>
                  </g>
                </g>
              )}
              {cu.q && turnK < 1 && <g clipPath="url(#pageClip)"><line x1={cu.q[0] - cu.n![1] * 2000} y1={cu.q[1] + cu.n![0] * 2000} x2={cu.q[0] + cu.n![1] * 2000} y2={cu.q[1] - cu.n![0] * 2000} stroke={INK} strokeWidth={40} opacity={0.1 * Math.sin(Math.PI * turnK)} filter="url(#soft)" /></g>}
              {cu.flap.length > 2 && (
                <g>
                  <polygon points={pts(cu.flap)} fill={PAPER} stroke={INK} strokeOpacity={0.16} strokeWidth={1.5} />
                  {/* au dos, la carte se devine à l'envers (le papier laisse passer la lumière) */}
                  {turnK >= 1 && <g clipPath="url(#leftClip)"><g opacity={0.07} transform={`translate(${-PW / 2} ${PH / 2}) scale(${-MS} ${MS}) translate(${-I[0]} ${-I[1]})`}><path d={EU.italy} fill={INK} /><path d={EU.land} fill="none" stroke={INK} strokeWidth={4} /></g></g>}
                </g>
              )}
            </g>
            {/* les volumes tombent, un à un */}
            {VOLS.map((v, i) => {
              const f = fall(t, v.t);
              if (!f.on) return null;
              const isChosen = i === CHOSEN;
              const sc2 = 1 + 0.12 * f.lift;
              return (
                <g key={i}>
                  {f.lift > 0.02 && <rect x={v.c[0] - CW / 2 + 10} y={v.c[1] - CH / 2 + 14 + 26 * f.lift} width={CW} height={CH} fill={INK} opacity={0.18 * f.lift} filter="url(#shadow)" transform={`rotate(${v.r} ${v.c[0]} ${v.c[1]})`} />}
                  <g transform={`translate(${v.c[0]} ${v.c[1] - 40 * f.lift}) rotate(${v.r + f.wob + 9 * f.lift}) scale(${sc2}) translate(${-CW / 2} ${-CH / 2})`}>
                    {isChosen ? (
                      <g>
                        {/* première page sous la couverture */}
                        <rect x={0} y={0} width={CW} height={CH} fill={PAPER} stroke={INK} strokeOpacity={0.18} strokeWidth={1.2} />
                        <g opacity={textA} transform={`translate(0 ${(1 - textA) * 4})`}><text x={24} y={62} fontFamily={SANS} fontWeight={500} fontSize={17} fill={INK}>Un nouveau</text></g>
                        <g opacity={cl(textB * 1.5)}><text x={22} y={104} fontFamily={SERIF} fontSize={42} letterSpacing={-1} fill={INK}>chapitre.</text></g>
                        <Pen p={ez(t, 12.2, 13.0, Easing.bezier(0.35, 0, 0.2, 1))} seed={seed} box={[108, 99, 222, 54, -2]} id="pen2" disp={1.4} w={2.3} k={c.s} />
                        {/* la couverture qui s'ouvre (pli depuis le coin) */}
                        {co.rest.length > 2 && <g><clipPath id="coverRest"><polygon points={pts(co.rest)} /></clipPath><g clipPath="url(#coverRest)"><Cover i={i} /></g></g>}
                        {co.q && openK < 1 && <g><clipPath id="cv"><rect x={0} y={0} width={CW} height={CH} /></clipPath><g clipPath="url(#cv)"><line x1={co.q[0] - co.n![1] * 900} y1={co.q[1] + co.n![0] * 900} x2={co.q[0] + co.n![1] * 900} y2={co.q[1] - co.n![0] * 900} stroke={INK} strokeWidth={22} opacity={0.1 * Math.sin(Math.PI * openK)} filter="url(#soft)" /></g></g>}
                        {co.flap.length > 2 && <polygon points={pts(co.flap)} fill={PAPER} stroke={INK} strokeOpacity={0.18} strokeWidth={1.2} />}
                      </g>
                    ) : <Cover i={i} />}
                  </g>
                </g>
              );
            })}
            <WindowShadow t={t} />
            <Arrow p={ez(t, 7.75, 8.15, Easing.bezier(0.35, 0, 0.2, 1))} word={cl((t - 7.25) / 0.55)} from={ez(t, 8.2, 8.6, Easing.bezier(0.5, 0, 0.6, 1))} seed={seed} k={c.s} />
            {/* le stylo entoure le volume 04 */}
            <Pen p={ez(t, 6.3, 7.2, Easing.bezier(0.35, 0, 0.2, 1))} from={ez(t, 8.2, 8.75, Easing.bezier(0.5, 0, 0.6, 1))} seed={seed} box={[V4.c[0] + 4, V4.c[1] - 4, CW + 70, CH + 60, V4.r - 3]} id="pen1" w={1.6} k={c.s} />
          </g>
          {/* goutte (60 px à l'écran) */}
          {dd.h > 0.5 && <ellipse cx={P0[0]} cy={P0[1]} rx={R * (1 - 0.3 * Math.min(1, hS / 160))} ry={R * 0.2} fill={INK} opacity={0.16 * cl(hS / 5)} style={{ filter: "blur(4px)" }} />}
          <path d={d} fill={BROWN} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
