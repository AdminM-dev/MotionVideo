import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Planche — la bibliothèque. On plonge dans l'Italie (vert de bloc) ; ce vert était la couverture d'un livre.
   Le livre s'ouvre, deux pages tournent : « Un nouveau chapitre. » 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", WALL = "#EFEEEC", MID = "#D9D7D2";
const R = 30;
export const BIBLIO_DURATION = Math.round(10.5 * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);
const ez = (t: number, a: number, b: number, e = SMOOTH) => e(cl((t - a) / (b - a)));
const logLerp = (a: number, b: number, k: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);

const SWITCH = 2.4; // la carte cède la place à la couverture (vert sur vert)
const I = EU.centers.italy as number[];

/* ---- bibliothèque (coordonnées monde, échelle 1 = cadre entier) ---- */
const SHELF_Y = 1200;
const COVER = { x: 620, w: 240, h: 340 }; // livre posé de face
const CC = [COVER.x + COVER.w / 2, SHELF_Y - COVER.h / 2]; // centre de la couverture
const BOOKS: [number, number, number, string][] = [ // x, largeur, hauteur, couleur (dos)
  [120, 70, 330, INK], [195, 56, 290, MID], [256, 84, 360, BROWN], [345, 60, 300, INK], [410, 48, 250, MID], [462, 90, 390, INK], [556, 52, 310, MID],
  [880, 64, 340, BROWN], [948, 54, 280, INK],
];
const LKEYS: [number, number, number, number][] = [
  [SWITCH, CC[0], CC[1], 7], [SWITCH + 0.2, CC[0], CC[1], 7],
  [4.4, 540, 1000, 1], [5.0, 540, 1000, 1],
  [6.2, COVER.x, CC[1], 2.15], [10.5, COVER.x, CC[1], 2.15],
];
function lcam(t: number) {
  let i = 0; while (i < LKEYS.length - 2 && t > LKEYS[i + 1][0]) i++;
  const [t0, x0, y0, s0] = LKEYS[i], [t1, x1, y1, s1] = LKEYS[i + 1];
  const k = SMOOTH(cl((t - t0) / (t1 - t0)));
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, s: logLerp(s0, s1, k) };
}
const FLIPS = [[6.0, 0.8], [7.1, 0.65], [8.0, 0.65]]; // couverture, page, page
const flipK = (t: number, i: number) => Easing.bezier(0.4, 0, 0.2, 1)(cl((t - FLIPS[i][0]) / FLIPS[i][1]));
/* la goutte saute par-dessus chaque page qui tourne */
const hopH = (t: number) => {
  for (const [t0] of FLIPS.slice(1)) { const u = (t - t0 + 0.05) / 0.5; if (u > 0 && u < 1) return 90 * 4 * u * (1 - u); }
  return 0;
};

/* une feuille qui tourne autour du dos (x = COVER.x) : 1 → fermée à droite, −1 → ouverte à gauche */
const Leaf: React.FC<{ k: number; fill: string; back: string }> = ({ k, fill, back }) => {
  const sx = Math.cos(Math.PI * k);
  const w = COVER.w * Math.abs(sx);
  const right = sx >= 0;
  return <rect x={right ? COVER.x : COVER.x - w} y={SHELF_Y - COVER.h} width={Math.max(0.5, w)} height={COVER.h} fill={right ? fill : back} stroke={INK} strokeOpacity={0.12} strokeWidth={1} />;
};

export const PlancheBibliotheque: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const lib = t >= SWITCH;
  // ---- phase carte : plongée dans l'Italie
  const mk = ez(t, 0.2, SWITCH, Easing.bezier(0.5, 0, 0.9, 0.6));
  const ms = logLerp(0.95, 60, mk);
  // ---- phase bibliothèque
  const c = lcam(t);
  const textK = ez(t, 8.75, 9.3, Easing.bezier(0.2, 0.9, 0.25, 1.1));
  // goutte : centre de l'écran pendant la plongée, puis posée sur la couverture / la page
  const dropWorld = [CC[0], CC[1]];
  const scr = lib ? [(dropWorld[0] - c.x) * c.s + 540, (dropWorld[1] - c.y) * c.s + 960] : [540, 960];
  const h = hopH(t);
  const dt = 1 / 120;
  const vy = -(hopH(t + dt) - hopH(t - dt)) / (2 * dt);
  const d = dropD({ t, cx: scr[0], cy: scr[1], R, vx: 0, vy, h, lands: [6.65, 7.55] });
  return (
    <AbsoluteFill style={{ background: lib ? WALL : PAPER }}>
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
            {BOOKS.map(([x, w, hh, col], i) => <rect key={i} x={x} y={SHELF_Y - hh} width={w} height={hh} rx={3} fill={col} />)}
            {/* pages sous la couverture */}
            <rect x={COVER.x} y={SHELF_Y - COVER.h} width={COVER.w} height={COVER.h} fill={PAPER} stroke={INK} strokeOpacity={0.12} strokeWidth={1} />
            <g opacity={textK} transform={`translate(${COVER.x + 26} ${SHELF_Y - COVER.h + 70 + (1 - textK) * 10})`}>
              <text x={0} y={0} fontFamily={SANS} fontWeight={500} fontSize={21} fill={INK}>Un nouveau</text>
              <text x={-2} y={56} fontFamily={SERIF} fontSize={50} letterSpacing={-1.2} fill={INK}>chapitre.</text>
            </g>
            {/* deux pages qui tournent, puis la couverture (dessus) */}
            {flipK(t, 2) < 1 && <Leaf k={flipK(t, 2)} fill={PAPER} back={PAPER} />}
            {flipK(t, 1) < 1 && <Leaf k={flipK(t, 1)} fill={PAPER} back={PAPER} />}
            {flipK(t, 2) >= 1 && <Leaf k={1} fill={PAPER} back={PAPER} />}
            <Leaf k={flipK(t, 0)} fill={MINT} back="#D5EBE4" />
            {/* l'étagère */}
            <rect x={60} y={SHELF_Y} width={960} height={26} fill={INK} />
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
