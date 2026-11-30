import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Planche — la bibliothèque (les quatre volumes du site, sans numéros ni monospace).
   On plonge dans l'Italie ; ce vert était le surligneur derrière le volume choisi (ici le 04).
   Le livre sort, se tourne, s'ouvre : « Un nouveau chapitre. » 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C";
const R = 30;
export const BIBLIO_DURATION = Math.round(10.5 * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);
const ez = (t: number, a: number, b: number, e = SMOOTH) => e(cl((t - a) / (b - a)));
const logLerp = (a: number, b: number, k: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);
const SWITCH = 2.4;
const I = EU.centers.italy as number[];

/* ---- l'étagère des quatre volumes ---- */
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
const HL = { x: spineX(CHOSEN) - 22, y: SHELF_Y - SH - 22, w: SW + 44, h: SH + 22 }; // surligneur
const HLC = [HL.x + HL.w / 2, HL.y + HL.h / 2];
/* le livre choisi : du dos (sur l'étagère) à la couverture (devant) */
const COVER = { x: 540, y: 660, w: 420, h: 600 };
function bookRect(t: number) {
  const k = ez(t, 4.6, 5.7);
  return { k, x: lerp(spineX(CHOSEN), COVER.x, k), y: lerp(SHELF_Y - SH, COVER.y, k), w: lerp(SW, COVER.w, k), h: lerp(SH, COVER.h, k) };
}
/* caméra */
const KEYS: [number, number, number, number][] = [[SWITCH, HLC[0], HLC[1], 7.2], [SWITCH + 0.2, HLC[0], HLC[1], 7.2], [4.4, 540, 960, 1], [10.5, 540, 960, 1]];
function cam(t: number) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [t0, x0, y0, s0] = KEYS[i], [t1, x1, y1, s1] = KEYS[i + 1];
  const k = SMOOTH(cl((t - t0) / (t1 - t0)));
  return { x: lerp(x0, x1, k), y: lerp(y0, y1, k), s: logLerp(s0, s1, k) };
}
const FLIPS = [[6.0, 0.8], [7.1, 0.65], [8.0, 0.65]];
const flipK = (t: number, i: number) => Easing.bezier(0.4, 0, 0.2, 1)(cl((t - FLIPS[i][0]) / FLIPS[i][1]));
const hopH = (t: number) => { for (const [t0] of FLIPS.slice(1)) { const u = (t - t0 + 0.05) / 0.5; if (u > 0 && u < 1) return 90 * 4 * u * (1 - u); } return 0; };

/* cascade avec léger rebond */
const POP = Easing.bezier(0.2, 0.9, 0.25, 1.15);
const grow = (t: number, i: number) => POP(cl((t - (3.55 + i * 0.12)) / 0.35));
const GridFill: React.FC<{ x: number; y: number; w: number; h: number; step: number; sw: number }> = ({ x, y, w, h, step, sw }) => {
  const lines: React.ReactNode[] = [];
  for (let gx = x + step; gx < x + w; gx += step) lines.push(<line key={`x${gx}`} x1={gx} y1={y} x2={gx} y2={y + h} />);
  for (let gy = y + step; gy < y + h; gy += step) lines.push(<line key={`y${gy}`} x1={x} y1={gy} x2={x + w} y2={gy} />);
  return <g stroke={INK} strokeOpacity={0.12} strokeWidth={sw}>{lines}</g>;
};

const Spine: React.FC<{ i: number; x: number; y: number; w: number; h: number; o?: number }> = ({ i, x, y, w, h, o = 1 }) => {
  const v = VOLS[i];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={v.bg} />
      {v.grid && <><GridFill x={x} y={y} w={w} h={h} step={14} sw={1} /><rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={2} /></>}
      <text transform={`translate(${x + w / 2 + 14} ${y + h / 2}) rotate(-90)`} textAnchor="middle" fontFamily={SERIF} fontSize={40} fill={v.fg} opacity={o}>{v.title}</text>
    </g>
  );
};

/* page qui tourne autour du dos (x = COVER.x) */
const Leaf: React.FC<{ k: number; fill: string; back: string }> = ({ k, fill, back }) => {
  const sx = Math.cos(Math.PI * k), w = COVER.w * Math.abs(sx), right = sx >= 0;
  return <rect x={right ? COVER.x : COVER.x - w} y={COVER.y} width={Math.max(0.5, w)} height={COVER.h} fill={right ? fill : back} stroke={INK} strokeOpacity={0.14} strokeWidth={1.5} />;
};

const CoverFace: React.FC<{ x: number; y: number; w: number; h: number; o: number }> = ({ x, y, w, h, o }) => {
  const sc = w / COVER.w;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc} ${h / COVER.h})`} opacity={o}>
      <rect x={0} y={0} width={COVER.w} height={COVER.h} fill={PAPER} stroke={INK} strokeOpacity={0.14} strokeWidth={1.5} />
      <rect x={0} y={0} width={30} height={COVER.h} fill={BROWN} />
      {["MÉDE", "CINE", "OU", "RIEN."].map((l, j) => <text key={l} x={62} y={150 + j * 84} fontFamily={SERIF} fontSize={96} letterSpacing={-2} fill={INK}>{l}</text>)}
      <rect x={64} y={470} width={52} height={8} fill={INK} />
      <text x={64} y={520} fontFamily={SANS} fontWeight={500} fontSize={24} fill={INK}>Reprendre, tenir, y arriver</text>
    </g>
  );
};

export const PlancheBibliotheque: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const lib = t >= SWITCH;
  const mk = ez(t, 0.2, SWITCH, Easing.bezier(0.5, 0, 0.9, 0.6));
  const ms = logLerp(0.95, 60, mk);
  const c = cam(t);
  const b = bookRect(t);
  const hlK = 1 - ez(t, 4.6, 5.1);
  const shelfK = ez(t, 3.3, 3.8);
  const dim = 1 - 0.75 * ez(t, 4.6, 5.4); // les autres volumes pâlissent
  const textK = ez(t, 8.75, 9.3, Easing.bezier(0.2, 0.9, 0.25, 1.1));
  const opened = t >= FLIPS[0][0];
  // goutte : au centre pendant la plongée, puis sur le livre
  // posée sur le haut du livre (brun sur brun serait invisible), puis sur la couverture
  const sitK = ez(t, SWITCH + 0.1, 4.0);
  const top = [b.x + b.w / 2, b.y];
  const dw = b.k > 0 ? [lerp(top[0], b.x + b.w / 2, b.k), lerp(top[1], b.y + b.h * 0.83, b.k)] : [lerp(HLC[0], top[0], sitK), lerp(HLC[1], top[1], sitK)];
  const lift = R * (b.k > 0 ? 1 - b.k : sitK);
  const scr = lib ? [(dw[0] - c.x) * c.s + 540, (dw[1] - c.y) * c.s + 960 - lift] : [540, 960];
  const dt = 1 / 120;
  const h = hopH(t), vy = -(hopH(t + dt) - hopH(t - dt)) / (2 * dt);
  const bA = bookRect(t - dt), bB = bookRect(t + dt);
  const vx = lib ? ((bB.x + bB.w / 2) - (bA.x + bA.w / 2)) / (2 * dt) : 0;
  const d = dropD({ t, cx: scr[0], cy: scr[1], R, vx, vy, h, lands: [6.65, 7.55], brakes: [5.7] });
  return (
    <AbsoluteFill style={{ background: PAPER }}>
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
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(540 960) scale(${c.s}) translate(${-c.x} ${-c.y})`}>
            <GridFill x={-1200} y={-1200} w={3480} h={4320} step={60} sw={1.5 / c.s} />
            {(() => { const k = ez(t, SWITCH + 0.1, 4.0); const vw = 1080 / c.s, vh = 1920 / c.s;
              const r = { x: lerp(c.x - vw / 2 - 10, HL.x, k), y: lerp(c.y - vh / 2 - 10, HL.y, k), w: lerp(vw + 20, HL.w, k), h: lerp(vh + 20, HL.h, k) };
              return <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={MINT} opacity={hlK} />; })()}
            <g opacity={dim}>
              {VOLS.map((_, i) => { if (i === CHOSEN) return null; const g = grow(t, i);
                return <g key={i} transform={`translate(0 ${SHELF_Y}) scale(1 ${g}) translate(0 ${-SHELF_Y})`} opacity={cl(g * 3)}><Spine i={i} x={spineX(i)} y={SHELF_Y - SH} w={SW} h={SH} /></g>; })}
              <rect x={X0 - 40 + (1 - shelfK) * 300} y={SHELF_Y} width={(4 * SW + 3 * GAP + 80) * shelfK} height={16} fill={INK} />
            </g>
            {/* le volume choisi */}
            {!opened && b.k < 1 && <g transform={`translate(0 ${SHELF_Y}) scale(1 ${grow(t, CHOSEN)}) translate(0 ${-SHELF_Y})`}><Spine i={CHOSEN} x={b.x} y={b.y} w={b.w} h={b.h} o={1 - cl(b.k * 3)} /></g>}
            {!opened && b.k > 0 && <CoverFace x={b.x} y={b.y} w={b.w} h={b.h} o={cl((b.k - 0.25) * 2)} />}
            {opened && (
              <>
                <rect x={COVER.x} y={COVER.y} width={COVER.w} height={COVER.h} fill={PAPER} stroke={INK} strokeOpacity={0.14} strokeWidth={1.5} />
                <g opacity={textK} transform={`translate(${COVER.x + 48} ${COVER.y + 130 + (1 - textK) * 12})`}>
                  <text x={0} y={0} fontFamily={SANS} fontWeight={500} fontSize={34} fill={INK}>Un nouveau</text>
                  <text x={-3} y={92} fontFamily={SERIF} fontSize={84} letterSpacing={-2} fill={INK}>chapitre.</text>
                </g>
                {flipK(t, 2) < 1 && <Leaf k={flipK(t, 2)} fill={PAPER} back={PAPER} />}
                {flipK(t, 1) < 1 && <Leaf k={flipK(t, 1)} fill={PAPER} back={PAPER} />}
                {(() => { const k = flipK(t, 0); const sx = Math.cos(Math.PI * k); const w = COVER.w * Math.abs(sx);
                  return sx >= 0 ? <CoverFace x={COVER.x} y={COVER.y} w={Math.max(0.5, w)} h={COVER.h} o={1} />
                    : <g><rect x={COVER.x - w} y={COVER.y} width={w} height={COVER.h} fill={PAPER} stroke={INK} strokeOpacity={0.14} strokeWidth={1.5} /><rect x={COVER.x - 30 * Math.abs(sx)} y={COVER.y} width={30 * Math.abs(sx)} height={COVER.h} fill={BROWN} /></g>; })()}
              </>
            )}
          </g>
        </svg>
      )}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {h > 0.5 && <ellipse cx={scr[0]} cy={scr[1] + R} rx={R * (1 - 0.3 * h / 90)} ry={R * 0.2} fill={INK} opacity={0.16 * cl(h / 5)} style={{ filter: "blur(4px)" }} />}
        <path d={d} fill={BROWN} />
      </svg>
    </AbsoluteFill>
  );
};
