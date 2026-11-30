import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Planche — le quadrillage : Bac S → Parcoursup → 1re année → mur ;
   puis la caméra recule : le quadrillage était la France, sur la carte. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", TONE = "#EFEEEC";
const R = 30;
export const QUADRILLAGE_DURATION = 12 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);
const ez = (t: number, a: number, b: number, e = SMOOTH) => e(cl((t - a) / (b - a)));

/* ---- la scène, en coordonnées écran (grille de 60 px) ---- */
const A = [240, 480], C = [840, 960], E = [240, 1440];
const PTS = [A, [840, 480], C, [240, 960], E, [840 - R, 1440]];
const WALL_X = 840;
const STEPS = [{ p: A, label: "Bac S", box: [240, 360] }, { p: C, label: "Parcoursup", box: [840, 1080] }, { p: E, label: "1re année", box: [240, 1560] }];
const FINAL = [WALL_X - R - 70, 1440 + 60]; // après la chute

/* chemin à angle droit, coins arrondis (rayon 60), échantillonné */
function buildPath() {
  const out: number[][] = [PTS[0]];
  const rad = 60;
  for (let i = 1; i < PTS.length - 1; i++) {
    const [p0, p1, p2] = [PTS[i - 1], PTS[i], PTS[i + 1]];
    const d1 = [Math.sign(p1[0] - p0[0]), Math.sign(p1[1] - p0[1])], d2 = [Math.sign(p2[0] - p1[0]), Math.sign(p2[1] - p1[1])];
    const a = [p1[0] - d1[0] * rad, p1[1] - d1[1] * rad], b = [p1[0] + d2[0] * rad, p1[1] + d2[1] * rad];
    out.push(a);
    for (let k = 1; k < 12; k++) { const u = k / 12; out.push([(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * p1[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * p1[1] + u * u * b[1]]); }
    out.push(b);
  }
  out.push(PTS[PTS.length - 1]);
  const len = [0];
  for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, len };
}
const PATH = buildPath();
const L = PATH.len[PATH.len.length - 1];
const at = (s: number) => {
  s = cl(s, 0, L);
  let i = 1; while (i < PATH.len.length - 1 && PATH.len[i] < s) i++;
  const u = (s - PATH.len[i - 1]) / (PATH.len[i] - PATH.len[i - 1] || 1);
  return [PATH.pts[i - 1][0] + (PATH.pts[i][0] - PATH.pts[i - 1][0]) * u, PATH.pts[i - 1][1] + (PATH.pts[i][1] - PATH.pts[i - 1][1]) * u];
};
const lenAt = (p: number[]) => { let best = 0, d = 1e9; for (let i = 0; i < PATH.pts.length; i++) { const q = PATH.pts[i], e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; best = PATH.len[i]; } } return best; };
const SC = lenAt(C), SE = lenAt(E);
const MOVE = Easing.bezier(0.5, 0, 0.3, 1);
/* abscisse curviligne de la goutte */
function sDrop(t: number) {
  if (t < 2.4) return SC * ez(t, 1.0, 2.4, MOVE);
  if (t < 4.4) return SC + (SE - SC) * ez(t, 3.0, 4.4, MOVE);
  return SE + (L - SE) * ez(t, 5.0, 5.8, Easing.in(Easing.quad));
}
const HIT = 5.8;
function dropScene(t: number) {
  if (t < HIT) return at(sDrop(t));
  const u = cl((t - HIT) / 0.5);
  const x = WALL_X - R - 70 * Math.sin((u * Math.PI) / 2);
  const y = 1440 + 60 * (2.5 * u * u - 1.5 * u * u * u * 0 - 1.5 * u * u + u * u); // chute d'une case
  return [x, 1440 + 60 * u * u + 0 * y];
}

/* ---- la carte autour : la scène est posée dans la France ---- */
const Z = 6; // échelle de la carte quand la scène remplit l'écran
const F = EU.centers.france as number[];
const C0 = [F[0] - (FINAL[0] - 540) / Z, F[1] - (FINAL[1] - 960) / Z]; // centre caméra pendant la scène
const sceneToWorld = (p: number[]) => [C0[0] + (p[0] - 540) / Z, C0[1] + (p[1] - 960) / Z];
function cam(t: number) {
  const k = ez(t, 7.6, 10.6);
  const s = Math.exp(Math.log(Z) + (Math.log(0.9) - Math.log(Z)) * k);
  return { x: C0[0] + (F[0] - C0[0]) * k, y: C0[1] + (F[1] - C0[1]) * k, s };
}

export const PlancheQuadrillage: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = cam(t);
  const sw = (px: number) => px / c.s;
  const toScreen = (w: number[]) => [(w[0] - c.x) * c.s + 540, (w[1] - c.y) * c.s + 960];
  const sceneK = 1 - ez(t, 7.6, 8.6); // aplats, chemin et mur s'effacent
  const gridK = 1 - ez(t, 9.2, 10.4); // le quadrillage s'efface une fois la France révélée
  const mapK = ez(t, 8.2, 9.6); // la carte apparaît
  const lineLen = Math.min(L, t < HIT ? sDrop(t + 0.35) + 0 : L) * ez(t, 0.4, 0.9);
  const linePts = PATH.pts.filter((_, i) => PATH.len[i] <= lineLen).concat([at(lineLen)]);
  // goutte (écran, 60 px constants)
  const dt = 1 / 120;
  const P = toScreen(sceneToWorld(dropScene(t))), Pa = toScreen(sceneToWorld(dropScene(t - dt))), Pb = toScreen(sceneToWorld(dropScene(t + dt)));
  const camMoving = t > 7.6 && t < 10.6;
  const vx = camMoving ? 0 : (Pb[0] - Pa[0]) / (2 * dt), vy = camMoving ? 0 : (Pb[1] - Pa[1]) / (2 * dt);
  const appear = Easing.bezier(0.2, 0.9, 0.25, 1.2)(cl((t - 0.1) / 0.4));
  const d = dropD({ t, cx: P[0], cy: P[1], R: R * Math.max(0.01, appear), vx, vy, lands: [6.3], brakes: [2.4, 4.4, HIT] });
  const stepK = (i: number) => Easing.bezier(0.2, 0.9, 0.25, 1.25)(cl((t - [0.25, 2.0, 3.95][i]) / 0.35));
  const wallK = Easing.bezier(0.2, 0.9, 0.25, 1.15)(cl((t - 4.6) / 0.35));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="fr"><path d={EU.france} /></clipPath>
          <pattern id="grid" patternUnits="userSpaceOnUse" x={C0[0] - 90} y={C0[1] - 160} width={60 / Z} height={60 / Z}>
            <path d={`M0 0 H${60 / Z} M0 0 V${60 / Z}`} stroke="rgba(42,42,39,.1)" strokeWidth={sw(3)} fill="none" />
          </pattern>
        </defs>
        <g transform={`translate(540 960) scale(${c.s}) translate(${-c.x} ${-c.y})`}>
          {/* la carte */}
          <g opacity={mapK}>
            {[44, 30, 16].map((w, i) => (
              <g key={w}>
                <path d={EU.landBig} fill="none" stroke={INK} strokeOpacity={0.22 - i * 0.03} strokeWidth={sw(w + 2.4)} strokeLinejoin="round" />
                <path d={EU.landBig} fill="none" stroke={PAPER} strokeWidth={sw(w)} strokeLinejoin="round" />
              </g>
            ))}
            <path d={EU.borders} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={sw(1.5)} strokeLinejoin="round" />
            <path d={EU.land} fill="none" stroke={INK} strokeWidth={sw(2.6)} strokeLinejoin="round" />
          </g>
          {/* le quadrillage, qui était la France */}
          <rect x={-2000} y={-2000} width={6000} height={6000} fill="url(#grid)" clipPath="url(#fr)" opacity={gridK} />
          <path d={EU.france} fill="none" stroke={INK} strokeWidth={sw(2.6)} opacity={ez(t, 8.0, 9.0) * (1 - mapK) + mapK * 0} />
          {/* la scène */}
          <g transform={`translate(${C0[0]} ${C0[1]}) scale(${1 / Z}) translate(-540 -960)`} opacity={sceneK}>
            <polyline points={linePts.map((q) => q.join(",")).join(" ")} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            {STEPS.map((st, i) => (
              <g key={st.label} transform={`translate(${st.box[0]} ${st.box[1]}) scale(${stepK(i)})`} opacity={cl(stepK(i) * 2)}>
                <rect x={-150} y={-50} width={300} height={100} rx={14} fill={TONE} />
                <text x={0} y={15} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={44} fill={INK}>{st.label}</text>
              </g>
            ))}
            <rect x={WALL_X} y={1440 + R - 210 * wallK} width={30} height={210 * wallK} rx={6} fill={INK} />
          </g>
        </g>
        <path d={d} fill={BROWN} />
      </svg>
    </AbsoluteFill>
  );
};
