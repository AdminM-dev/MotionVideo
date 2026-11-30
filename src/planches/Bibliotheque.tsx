import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Planche — la bibliothèque, version « naturelle » :
   caméra qui dérive, départs décalés, livre en volume (3D CSS) qui sort en arc et pivote,
   pages qui tournent en perspective et se courbent, arrivées longues. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C", EDGE = "#EFEDE8";
const R = 30;
export const BIBLIO_DURATION = 13 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1); // pic de vitesse immédiat, arrivée très longue (Chris Moran)
const SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);
const POP = Easing.bezier(0.2, 0.9, 0.25, 1.15);
const ez = (t: number, a: number, b: number, e = SMOOTH) => e(cl((t - a) / (b - a)));
const logLerp = (a: number, b: number, k: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);
const bump = (t: number, a: number, b: number) => Math.sin(Math.PI * cl((t - a) / (b - a)));
const SWITCH = 2.4;
const I = EU.centers.italy as number[];

/* ---- étagère ---- */
const SHELF_Y = 1260, SW = 110, SH = 520, GAP = 18;
const X0 = 540 - (4 * SW + 3 * GAP) / 2;
const VOLS = [
  { title: "COMPRENDRE", bg: PAPER, fg: INK, grid: true },
  { title: "L’IMAT", bg: PEN, fg: PAPER },
  { title: "SUR PLACE", bg: INK, fg: PAPER },
  { title: "MÉDECINE OU RIEN", bg: BROWN, fg: PAPER },
];
const CHOSEN = 3;
const spineX = (i: number) => X0 + i * (SW + GAP);
const HL = { x: spineX(CHOSEN) - 22, y: SHELF_Y - SH - 22, w: SW + 44, h: SH + 22 };
const HLC = [HL.x + HL.w / 2, HL.y + HL.h / 2];
const grow = (t: number, i: number) => POP(cl((t - (3.55 + i * 0.12)) / 0.35));

/* ---- le livre en volume ---- */
const BW = 364, BH = 520, BT = 110; // couverture, hauteur, épaisseur (= largeur du dos)
const END = [750, 960]; // centre du livre devant nous (dos à x = 540 une fois mis à l'échelle)
const END_S = 600 / BH;
function book(t: number) {
  const tip = bump(t, 4.6, 5.25); // il bascule d'abord hors de l'étagère
  const u = ez(t, 4.95, 6.9, OUT);
  const v = ez(t, 5.05, 7.1, OUT); // la rotation suit, un peu en retard
  const start = [spineX(CHOSEN) + SW / 2, SHELF_Y - SH / 2];
  const ctrl = [start[0] + 40, start[1] - 260];
  const x = (1 - u) ** 2 * start[0] + 2 * u * (1 - u) * ctrl[0] + u * u * END[0];
  const y = (1 - u) ** 2 * start[1] + 2 * u * (1 - u) * ctrl[1] + u * u * END[1];
  const settle = t > 6.0 ? Math.exp(-(t - 6.0) * 3) * Math.sin((t - 6.0) * 9) : 0;
  return { u, x, y, z: 260 * Math.sin(Math.PI * u) * (1 - u * 0.3), ry: 90 * (1 - v), rx: -9 * tip + 1.5 * settle, rz: -4 * bump(t, 5.0, 6.0) + 1.2 * settle, s: lerp(1, END_S, u) };
}
/* caméra : recul, puis dérive lente et légère approche */
const KEYS: [number, number, number, number][] = [[SWITCH, HLC[0], HLC[1], 7.2], [SWITCH + 0.15, HLC[0], HLC[1], 7.2], [4.6, 540, 980, 1]];
function cam(t: number) {
  const k = OUT(cl((t - KEYS[1][0]) / (KEYS[2][0] - KEYS[1][0])));
  const base = t < KEYS[1][0] ? { x: KEYS[0][1], y: KEYS[0][2], s: KEYS[0][3] } : { x: lerp(KEYS[1][1], KEYS[2][1], k), y: lerp(KEYS[1][2], KEYS[2][2], k), s: logLerp(KEYS[1][3], KEYS[2][3], k) };
  const drift = cl((t - SWITCH) / 1.5);
  const push = 1 + 0.06 * ez(t, 6.0, 13, Easing.linear);
  return { x: base.x + drift * (7 * Math.sin(0.55 * t) + (960 - 980) * ez(t, 6, 9)), y: base.y + drift * 5 * Math.sin(0.4 * t + 1) + (960 - 980) * ez(t, 6, 9) * 0, s: base.s * push * (1 + 0.006 * drift * Math.sin(0.3 * t)) };
}
/* pages : départs qui se chevauchent, montée vive, pose lente */
const TURN = Easing.bezier(0.2, 0.55, 0.1, 1);
const FLIPS = [[6.9, 1.3], [8.0, 1.2], [8.75, 1.2]];
const flipK = (t: number, i: number) => TURN(cl((t - FLIPS[i][0]) / FLIPS[i][1]));
const hopH = (t: number) => { for (const [t0] of FLIPS.slice(1)) { const u = (t - t0 + 0.05) / 0.5; if (u > 0 && u < 1) return 80 * 4 * u * (1 - u); } return 0; };

/* ---- éléments ---- */
const gridBg = (step: number, w: number) => ({ backgroundImage: `linear-gradient(rgba(42,42,39,.12) ${w}px, transparent ${w}px), linear-gradient(90deg, rgba(42,42,39,.12) ${w}px, transparent ${w}px)`, backgroundSize: `${step}px ${step}px` });
const SpineFace: React.FC<{ i: number; style?: React.CSSProperties }> = ({ i, style }) => {
  const v = VOLS[i];
  return (
    <div style={{ position: "absolute", width: SW, height: SH, background: v.bg, ...(v.grid ? { ...gridBg(14, 1), boxShadow: `inset 0 0 0 2px ${INK}` } : {}), ...style }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%) rotate(-90deg)", whiteSpace: "nowrap", font: `400 40px/1 ${SERIF}`, color: v.fg }}>{v.title}</div>
    </div>
  );
};
const CoverArt: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: PAPER }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 26, height: "100%", background: BROWN }} />
    <div style={{ position: "absolute", left: 54, top: 50, font: `400 82px/0.92 ${SERIF}`, letterSpacing: "-0.02em", color: INK }}>MÉDE<br />CINE<br />OU<br />RIEN.</div>
    <div style={{ position: "absolute", left: 56, top: 400, width: 46, height: 7, background: INK }} />
    <div style={{ position: "absolute", left: 56, top: 428, font: `500 21px/1.2 ${SANS}`, color: INK }}>Reprendre, tenir, y arriver</div>
  </div>
);
/* une feuille qui tourne autour du bord gauche, en deux moitiés pour se courber */
const Leaf: React.FC<{ k: number; front: React.ReactNode; back: React.ReactNode; z: number }> = ({ k, front, back, z }) => {
  const a = -180 * k;
  const bend = -28 * Math.sin(Math.PI * k); // la moitié libre traîne : la page se courbe
  const half = BW / 2;
  const face = (node: React.ReactNode, offset: number, isBack: boolean) => (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", backfaceVisibility: "hidden", transform: isBack ? "rotateY(180deg)" : undefined }}>
      <div style={{ position: "absolute", left: isBack ? -(BW - half - offset) : -offset, top: 0, width: BW, height: BH }}>{node}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: -BW / 2, top: -BH / 2, width: half, height: BH, transformStyle: "preserve-3d", transformOrigin: "0 50%", transform: `translateZ(${z}px) rotateY(${a}deg)` }}>
      {face(front, 0, false)}{face(back, 0, true)}
      <div style={{ position: "absolute", left: half, top: 0, width: BW - half, height: BH, transformStyle: "preserve-3d", transformOrigin: "0 50%", transform: `rotateY(${bend}deg)` }}>
        {face(front, half, false)}{face(back, half, true)}
      </div>
    </div>
  );
};
const Page: React.FC<{ children?: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", inset: 0, background: PAPER, boxShadow: "inset 0 0 0 1.5px rgba(42,42,39,.12)" }}>{children}</div>;

/* annotation : ellipse au stylo bleu, ouverte, qui se trace ; bord rugueux qui bouge (edge boil) et bout effilé */
const ELL = "M 300 150 C 340 118 300 108 196 112 C 96 116 22 132 26 168 C 30 206 140 214 236 206 C 320 199 352 178 330 150 C 318 136 296 128 262 124";
const PenEllipse: React.FC<{ p: number; seed: number }> = ({ p, seed }) => {
  if (p <= 0) return null;
  const seg = (end: number, w: number, o = 1) => <path d={ELL} pathLength={1} fill="none" stroke={PEN} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${Math.max(0, end)} 2`} opacity={o} />;
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <filter id="boil" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={seed % 6} /><feDisplacementMap in="SourceGraphic" scale={3.2} /></filter>
      <g filter="url(#boil)"><g transform="translate(0 47) scale(1 0.8)">{seg(p - 0.06, 5.5)}{seg(p - 0.025, 4)}{seg(p, 2.4)}</g></g>
    </svg>
  );
};

/* hasard déterministe pour la saccade */
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---- vraie page qui tourne : le coin bas-droit traverse la page, pli adouci ---- */
type P = [number, number];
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
const pts = (poly: P[]) => poly.map((p) => p.join(",")).join(" ");
function curl(k: number) {
  const W = BW, H = BH, page: P[] = [[0, 0], [W, 0], [W, H], [0, H]];
  if (k <= 0) return { rest: page, flap: [] as P[], fold: null as null | [P, P] };
  if (k >= 1) return { rest: [] as P[], flap: page.map((p) => [-p[0], p[1]] as P), fold: null };
  const C: P = [W, H];
  const M: P = [W - 2 * W * k, H - 0.22 * H * Math.sin(Math.PI * k)];
  const q: P = [(C[0] + M[0]) / 2, (C[1] + M[1]) / 2];
  const len = Math.hypot(C[0] - M[0], C[1] - M[1]) || 1;
  const n: P = [(C[0] - M[0]) / len, (C[1] - M[1]) / len];
  const rest = clipHalf(page, q, n, false);
  const flap = clipHalf(page, q, n, true).map((p) => reflect(p, q, n));
  const dir: P = [-n[1], n[0]];
  return { rest, flap, fold: [[q[0] - dir[0] * 2000, q[1] - dir[1] * 2000], [q[0] + dir[0] * 2000, q[1] + dir[1] * 2000]] as [P, P] };
}
const CurlPages: React.FC<{ k1: number; k2: number }> = ({ k1, k2 }) => {
  const a = curl(k1), b = curl(k2);
  const back = "#F4F2ED";
  const shadow = (c: ReturnType<typeof curl>, k: number, id: string) => c.fold && (
    <g clipPath="url(#pg)"><line x1={c.fold[0][0]} y1={c.fold[0][1]} x2={c.fold[1][0]} y2={c.fold[1][1]} stroke={INK} strokeWidth={34} opacity={0.1 * Math.sin(Math.PI * k)} filter="url(#soft)" key={id} /></g>
  );
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <clipPath id="pg"><rect x={0} y={0} width={BW} height={BH} /></clipPath>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={10} /></filter>
      </defs>
      {b.rest.length > 2 && <polygon points={pts(b.rest)} fill={PAPER} stroke={INK} strokeOpacity={0.12} strokeWidth={1.5} />}
      {shadow(b, k2, "sb")}
      {a.rest.length > 2 && <polygon points={pts(a.rest)} fill={PAPER} stroke={INK} strokeOpacity={0.12} strokeWidth={1.5} />}
      {shadow(a, k1, "sa")}
      {a.flap.length > 2 && <polygon points={pts(a.flap)} fill={back} stroke={INK} strokeOpacity={0.16} strokeWidth={1.5} strokeLinejoin="round" />}
      {b.flap.length > 2 && <polygon points={pts(b.flap)} fill={back} stroke={INK} strokeOpacity={0.16} strokeWidth={1.5} strokeLinejoin="round" />}
    </svg>
  );
};

export const PlancheBibliotheque: React.FC<{ grain?: boolean; tactile?: boolean }> = ({ grain, tactile }) => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12; // 12 images/s
  const tick = Math.floor(raw * 6);
  const jit = (i: number, a = 1.6) => (false && tactile ? { x: (rnd(tick + i * 31) - 0.5) * 2 * a, y: (rnd(tick + i * 57 + 3) - 0.5) * 2 * a, r: (rnd(tick + i * 91 + 7) - 0.5) * 0.7 } : { x: 0, y: 0, r: 0 });
  const jb = jit(9, 1.4);
  const lib = t >= SWITCH;
  const mk = ez(t, 0.2, SWITCH, Easing.bezier(0.5, 0, 0.9, 0.6));
  const ms = logLerp(0.95, 60, mk);
  const c = cam(t);
  const b = book(t);
  const hlK = 1 - ez(t, 4.7, 5.2);
  const shelfK = ez(t, 3.3, 3.8, OUT);
  const dim = 1 - 0.7 * ez(t, 4.9, 5.8);
  const inA = ez(t, 9.7, 10.9, OUT), inB = OUT(cl((t - 9.95) / 1.2));
  const moving = t >= 4.6;
  // goutte : posée sur le haut du livre, puis sur la page
  const sitK = ez(t, SWITCH + 0.1, 4.5, OUT);
  const bookTop = [b.x, b.y - (BH * b.s) / 2];
  const onPage = ez(t, 6.6, 7.6, OUT);
  const dw = !moving ? [lerp(HLC[0], spineX(CHOSEN) + SW / 2, sitK), lerp(HLC[1], SHELF_Y - SH, sitK)] : [lerp(bookTop[0], END[0], onPage), lerp(bookTop[1], END[1] + 210, onPage)];
  const lift = R * (!moving ? sitK : 1 - onPage);
  const scr = lib ? [(dw[0] - c.x) * c.s + 540, (dw[1] - c.y) * c.s + 960 - lift] : [540, 960];
  const dt = 1 / 120;
  const h = hopH(t), vy = -(hopH(t + dt) - hopH(t - dt)) / (2 * dt);
  const b2 = book(t + dt), b1 = book(t - dt);
  const vx = moving && t < 7 ? ((b2.x - b1.x) / (2 * dt)) * c.s : 0;
  const d = dropD({ t, cx: scr[0], cy: scr[1], R, vx, vy, h, lands: [8.45, 9.2], brakes: [] });
  // voisins : petite oscillation quand le volume part
  const wob = (i: number) => (i === 2 ? 2.2 : i === 1 ? 0.8 : 0.3) * Math.exp(-Math.max(0, t - 4.9) * 3.5) * Math.sin(Math.max(0, t - 4.9) * 11) * (t > 4.9 ? 1 : 0);
  const coverK = flipK(t, 0);
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  const weave = { x: 0.9 * wv(1), y: 0.9 * wv(4) };
  const flicker = 1 + 0.012 * (rnd(Math.floor(raw * 12)) - 0.5) * 2;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: PAPER, transform: `translate(${weave.x}px, ${weave.y}px) scale(1.004)`, filter: `brightness(${flicker})` }}>
      {!lib && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(540 960) scale(${ms}) translate(${-I[0]} ${-I[1]})`}>
            <path d={EU.land} fill={PAPER} />
            <path d={EU.italy} fill={MINT} />
            <path d={EU.borders} fill="none" stroke={INK} strokeOpacity={0.1} strokeWidth={1.5 / ms} />
            <path d={EU.land} fill="none" stroke={INK} strokeOpacity={0.28} strokeWidth={2.6 / ms} />
            <path d={EU.italy} fill="none" stroke={INK} strokeWidth={2.6 / ms} />
          </g>
        </svg>
      )}
      {lib && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(540px, 960px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)` }}>
          <div style={{ position: "absolute", left: -1200, top: -1200, width: 3480, height: 4320, ...gridBg(60, 1.5 / c.s) }} />
          {(() => { const k = ez(t, SWITCH + 0.1, 4.5, OUT); const vw = 1080 / c.s, vh = 1920 / c.s;
            return <div style={{ position: "absolute", left: lerp(c.x - vw / 2 - 10, HL.x, k), top: lerp(c.y - vh / 2 - 10, HL.y, k), width: lerp(vw + 20, HL.w, k), height: lerp(vh + 20, HL.h, k), background: MINT, opacity: hlK }} />; })()}
          <div style={{ opacity: dim }}>
            {VOLS.map((_, i) => (i === CHOSEN ? null : <SpineFace key={i} i={i} style={{ left: spineX(i), top: SHELF_Y - SH, transformOrigin: "50% 100%", transform: `translate(${jit(i).x}px, ${jit(i).y}px) scaleY(${grow(t, i)}) rotate(${wob(i) + jit(i).r}deg)`, opacity: cl(grow(t, i) * 3) }} />))}
            <div style={{ position: "absolute", left: X0 - 40 + (1 - shelfK) * 300, top: SHELF_Y, width: (4 * SW + 3 * GAP + 80) * shelfK, height: 16, background: INK }} />
          </div>
          {!moving && <SpineFace i={CHOSEN} style={{ left: spineX(CHOSEN), top: SHELF_Y - SH, transformOrigin: "50% 100%", transform: `translate(${jit(CHOSEN).x}px, ${jit(CHOSEN).y}px) scaleY(${grow(t, CHOSEN)}) rotate(${jit(CHOSEN).r}deg)`, opacity: cl(grow(t, CHOSEN) * 3) }} />}
          {moving && (
            <>
              {/* ombre douce sous le livre qui flotte */}
              <div style={{ position: "absolute", left: b.x - (BW * b.s) / 2, top: b.y - (BH * b.s) / 2 + 30, width: BW * b.s, height: BH * b.s, background: INK, opacity: 0.12 * cl(b.z / 120), filter: "blur(28px)" }} />
              <div style={{ position: "absolute", left: b.x + jb.x, top: b.y + jb.y, width: 0, height: 0, perspective: 1800, perspectiveOrigin: "0 0", rotate: `${jb.r}deg` }}>
                <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `translateZ(${b.z}px) scale(${b.s}) rotateX(${b.rx}deg) rotateZ(${b.rz}deg) rotateY(${b.ry}deg)` }}>
                  {/* dos (côté gauche) */}
                  <SpineFace i={CHOSEN} style={{ left: -SW / 2, top: -BH / 2, transform: `rotateY(-90deg) translateZ(${BW / 2}px)`, backfaceVisibility: "hidden" }} />
                  {/* tranche des pages (côté droit), haut et bas */}
                  <div style={{ position: "absolute", left: -BT / 2, top: -BH / 2, width: BT, height: BH, background: EDGE, transform: `rotateY(90deg) translateZ(${BW / 2}px)`, backgroundImage: "repeating-linear-gradient(90deg, rgba(42,42,39,.08) 0 1px, transparent 1px 6px)" }} />
                  <div style={{ position: "absolute", left: -BW / 2, top: -BT / 2, width: BW, height: BT, background: EDGE, transform: `rotateX(90deg) translateZ(${BH / 2}px)` }} />
                  <div style={{ position: "absolute", left: -BW / 2, top: -BT / 2, width: BW, height: BT, background: EDGE, transform: `rotateX(-90deg) translateZ(${BH / 2}px)` }} />
                  {/* bloc des pages : la dernière page */}
                  <div style={{ position: "absolute", left: -BW / 2, top: -BH / 2, width: BW, height: BH, transform: `translateZ(${BT / 2 - 3}px)` }}>
                    <Page>
                      <div style={{ position: "absolute", left: 44, top: 96, opacity: inA, translate: `0px ${(1 - inA) * 10}px`, font: `500 30px/1 ${SANS}`, color: INK }}>Un nouveau</div>
                      <div style={{ position: "absolute", left: 40, top: 136, opacity: cl(inB * 2), scale: `${0.94 + 0.06 * inB}`, transformOrigin: "0 100%", font: `400 74px/1 ${SERIF}`, letterSpacing: "-0.02em", color: INK }}>chapitre.</div>
                      <PenEllipse p={ez(t, 10.7, 11.5, Easing.bezier(0.35, 0, 0.2, 1))} seed={Math.floor(raw * 12)} />
                    </Page>
                    {/* ombre de la page qui tourne */}
                    <div style={{ position: "absolute", left: 0, top: 0, width: BW * 0.3, height: BH, background: INK, filter: "blur(16px)", opacity: 0.05 * Math.max(Math.sin(Math.PI * flipK(t, 1)), Math.sin(Math.PI * flipK(t, 2)), Math.sin(Math.PI * coverK)) }} />
                  </div>
                  {coverK >= 1 && <div style={{ position: "absolute", left: -BW / 2, top: -BH / 2, width: BW, height: BH, transform: `translateZ(${BT / 2 + 1}px)` }}><CurlPages k1={flipK(t, 1)} k2={flipK(t, 2)} /></div>}
                  <Leaf k={coverK} z={BT / 2} front={<CoverArt />} back={<div style={{ position: "absolute", inset: 0, background: PAPER, boxShadow: "inset 0 0 0 1.5px rgba(42,42,39,.12)" }}><div style={{ position: "absolute", right: 0, top: 0, width: 26, height: "100%", background: BROWN }} /></div>} />
                </div>
              </div>
            </>
          )}
        </div>
      )}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {h > 0.5 && <ellipse cx={scr[0]} cy={scr[1] + R} rx={R * (1 - 0.3 * h / 80)} ry={R * 0.2} fill={INK} opacity={0.16 * cl(h / 5)} style={{ filter: "blur(4px)" }} />}
        <path d={d} fill={BROWN} />
      </svg>
    </AbsoluteFill>
      {grain && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.5 }}>
          <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * 10)} /><feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0.22 0" /></filter>
          <rect width="100%" height="100%" filter="url(#g)" />
        </svg>
      )}
    </AbsoluteFill>
  );
};
