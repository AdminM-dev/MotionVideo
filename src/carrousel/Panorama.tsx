import React from "react";
import { AbsoluteFill } from "remotion";
import { HAND, MONO, SANS, SERIF } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Carrousel panoramique : 4 images de 1080 × 1440 composées sur une seule toile (4320 × 1440), puis découpées.
   Un trait bleu continu (l'itinéraire) traverse les images ; papiers déchirés teintés, fibres, ombres douces, trame. */
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", BLUE = "#2952A3", YELLOW = "#F4E27C", MUTED = "#8A8880";
const SHEET = "#F3F1EB", SHEET2 = "#F7F5EF";
export const PW = 4320, PH = 1440;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- matière ---------- */
function tornPts(w: number, h: number, seed: number, amp = 7) {
  const pts: string[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, k: number) => {
    const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 8));
    for (let i = 0; i < n; i++) { const u = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny), j = (rnd(seed + k * 97 + i) - 0.5) * amp + Math.sin(u * 11 + seed) * amp * 0.35;
      pts.push(`${(x0 + (x1 - x0) * u + (nx / l) * j).toFixed(1)},${(y0 + (y1 - y0) * u + (ny / l) * j).toFixed(1)}`); }
  };
  edge(0, 0, w, 0, 1); edge(w, 0, w, h, 2); edge(w, h, 0, h, 3); edge(0, h, 0, 0, 4);
  return pts.join(" ");
}
/* papier déchiré : ombre douce, fibre blanche à la déchirure, teinte, fibres */
const Scrap: React.FC<{ x: number; y: number; w: number; h: number; rot: number; seed: number; fill?: string; children?: React.ReactNode; pad?: number }> = ({ x, y, w, h, rot, seed, fill = SHEET, children, pad = 44 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)` }}>
    <svg width={w + 80} height={h + 80} style={{ position: "absolute", left: -40, top: -40, overflow: "visible" }}>
      <defs>
        <filter id={`sh${seed}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={9} /></filter>
        <filter id={`fb${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.012 0.18" numOctaves={3} seed={seed} /><feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0.07 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
      </defs>
      <g transform="translate(40 40)">
        <polygon points={tornPts(w, h, seed)} fill={INK} opacity={0.2} filter={`url(#sh${seed})`} transform="translate(6 12)" />
        <polygon points={tornPts(w + 8, h + 8, seed + 3, 9)} fill={PAPER} transform="translate(-4 -4)" />
        <polygon points={tornPts(w, h, seed)} fill={fill} />
        <polygon points={tornPts(w, h, seed)} fill={fill} filter={`url(#fb${seed})`} />
      </g>
    </svg>
    <div style={{ position: "relative", padding: pad }}>{children}</div>
  </div>
);
const Outline: React.FC<{ children: React.ReactNode; color?: string; w?: number }> = ({ children, color = INK, w = 3 }) => <span style={{ color: "transparent", WebkitTextStroke: `${w}px ${color}` }}>{children}</span>;
const Hl: React.FC<{ children: React.ReactNode; seed?: number }> = ({ children, seed = 1 }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <svg style={{ position: "absolute", left: "-6%", top: "40%", width: "112%", height: "56%", overflow: "visible" }} viewBox="0 0 100 100" preserveAspectRatio="none">
      <filter id={`hl${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.04 0.5" seed={seed} /><feDisplacementMap in="SourceGraphic" scale={7} /></filter>
      <rect x={0} y={6} width={100} height={88} fill={YELLOW} filter={`url(#hl${seed})`} transform={`rotate(${(rnd(seed) - 0.5) * 4} 50 50)`} />
    </svg>
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);
const Mono: React.FC<{ x: number; y: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, children, size = 22, color = INK }) => (
  <div style={{ position: "absolute", left: x, top: y, font: `400 ${size}px/1.3 ${MONO}`, letterSpacing: "0.16em", textTransform: "uppercase", color, whiteSpace: "nowrap" }}>{children}</div>
);
const Hand: React.FC<{ x: number; y: number; children: React.ReactNode; size?: number; rot?: number; color?: string }> = ({ x, y, children, size = 56, rot = -5, color = BLUE }) => (
  <div style={{ position: "absolute", left: x, top: y, font: `400 ${size}px/1.1 ${HAND}`, color, transform: `rotate(${rot}deg)`, transformOrigin: "0 0", whiteSpace: "pre" }}>{children}</div>
);

/* ---------- trait de stylo (calque global) ---------- */
function spline(p: [number, number][]) {
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function ellPath(cx: number, cy: number, w: number, h: number, rot: number, seed = 1) {
  const N = 120, turns = 1.22, a0 = -0.5 - rnd(seed) * 0.6, cr = Math.cos((rot * Math.PI) / 180), sr = Math.sin((rot * Math.PI) / 180);
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, a = a0 - u * turns * Math.PI * 2;
    const rx = (w / 2) * (0.97 + 0.04 * Math.sin(u * 7.3) + 0.09 * u), ry = (h / 2) * (0.97 + 0.05 * Math.cos(u * 5.1) + 0.1 * u);
    const x = 0.02 * w * u + rx * Math.cos(a), y = -0.05 * h * u + ry * Math.sin(a);
    pts.push(`${(cx + x * cr - y * sr).toFixed(1)} ${(cy + x * sr + y * cr).toFixed(1)}`); }
  return "M " + pts.join(" L ");
}
const arrowHead = (tip: [number, number], ang: number, l = 26) => { const a = (ang * Math.PI) / 180; return `M ${tip[0] - l * Math.cos(a - 0.5)} ${tip[1] - l * Math.sin(a - 0.5)} L ${tip[0]} ${tip[1]} L ${tip[0] - l * Math.cos(a + 0.5)} ${tip[1] - l * Math.sin(a + 0.5)}`; };

/* l'itinéraire : traverse les 4 images */
const ROUTE: [number, number][] = [[560, 1040], [760, 1130], [960, 1170], [1080, 1172], [1320, 1190], [1640, 1250], [1980, 1190], [2160, 1150], [2420, 1230], [2800, 1260], [3120, 1080], [3240, 980], [3460, 890], [3700, 830], [3850, 790]];

/* ---------- objets ---------- */
const Book: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => {
  const w = 380, h = 540;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)` }}>
      <div style={{ position: "absolute", left: 16, top: 16, width: w, height: h, background: INK }} />
      <div style={{ position: "absolute", inset: 0, background: "#FBFAF6", border: `2px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 44, borderRight: `2px solid ${INK}`, backgroundImage: "linear-gradient(rgba(42,42,39,.28) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.28) 1px, transparent 1px)", backgroundSize: "11px 11px", background: "#FBFAF6" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(42,42,39,.28) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.28) 1px, transparent 1px)", backgroundSize: "11px 11px" }} />
        <div style={{ position: "absolute", left: 13, top: 210, transform: "rotate(-90deg)", transformOrigin: "0 0", whiteSpace: "nowrap", font: `400 13px/1 ${MONO}`, letterSpacing: "0.2em", color: INK, background: "#FBFAF6", padding: "2px 6px" }}>PLAN M. // VOL. 01</div>
      </div>
      <div style={{ position: "absolute", left: 66, top: 24, font: `400 14px/1.4 ${MONO}`, letterSpacing: "0.14em", color: INK }}>PLAN M.<br /><span style={{ fontSize: 10, color: MUTED }}>MÉDECINE EN ITALIE</span></div>
      <div style={{ position: "absolute", right: 20, top: 26, background: INK, color: PAPER, font: `400 13px/1 ${MONO}`, letterSpacing: "0.12em", padding: "7px 9px" }}>VOL. 01</div>
      <div style={{ position: "absolute", left: 62, top: 88, font: `400 118px/0.86 ${SERIF}`, color: INK, transform: "scaleX(0.82)", transformOrigin: "0 0", letterSpacing: "-0.02em" }}>COM<br />PREN<br />DRE.</div>
      <div style={{ position: "absolute", left: 66, top: 418, width: 34, height: 6, background: INK }} />
      <div style={{ position: "absolute", left: 66, top: 438, width: 280, font: `400 19px/1.25 ${SERIF}`, color: INK }}>Le système, les universités, le diplôme</div>
      <div style={{ position: "absolute", left: 66, right: 20, top: 492, height: 1.5, background: INK }} />
      <div style={{ position: "absolute", left: 66, top: 500, font: `400 11px/1.4 ${MONO}`, letterSpacing: "0.14em", color: INK }}>BIBLIOTHÈQUE<br /><span style={{ color: MUTED }}>ÉDITION 2026-2027</span></div>
      <div style={{ position: "absolute", right: 22, top: 506, width: 12, height: 12, border: `1.5px solid ${INK}` }} />
    </div>
  );
};
const PostIt: React.FC<{ x: number; y: number; rot: number; children: React.ReactNode }> = ({ x, y, rot, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 250, height: 150, transform: `rotate(${rot}deg)`, background: YELLOW, boxShadow: "0 14px 18px -10px rgba(42,42,39,.35), 0 2px 3px rgba(42,42,39,.12)", display: "flex", alignItems: "center", justifyContent: "center", font: `400 62px/1 ${HAND}`, color: BLUE }}>{children}</div>
);
const Italy: React.FC<{ cx: number; cy: number; s: number }> = ({ cx, cy, s }) => {
  const I = EU.centers.italy as number[];
  const V = (EU as any).villes as Record<string, [number, number, number]>;
  return (
    <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="ht" patternUnits="userSpaceOnUse" width={9} height={9} patternTransform="rotate(28)"><circle cx={4.5} cy={4.5} r={1.9} fill={INK} opacity={0.42} /></pattern>
        <clipPath id="mapclip"><rect x={cx - 280} y={cy - 330} width={560} height={660} /></clipPath>
      </defs>
      <g clipPath="url(#mapclip)"><g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-I[0] - 60} ${-I[1] + 90})`}>
        <path d={EU.land} fill="none" stroke={INK} strokeOpacity={0.16} strokeWidth={1.3 / s} />
        <path d={EU.italy} fill="url(#ht)" />
        <path d={EU.italy} fill="none" stroke={INK} strokeWidth={2.2 / s} />
        {Object.entries(V).map(([k, [vx, vy, n]]) => <g key={k}>
          <circle cx={vx} cy={vy} r={10 / s} fill={BLUE} stroke={SHEET} strokeWidth={2.5 / s} />
          {n > 1 && <circle cx={vx + 14 / s} cy={vy - 9 / s} r={10 / s} fill={BLUE} stroke={SHEET} strokeWidth={2.5 / s} />}
        </g>)}
      </g></g>
    </svg>
  );
};

export const Panorama: React.FC = () => {
  const s2 = 1080, s3 = 2160, s4 = 3240;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.05) 1px, transparent 1px), linear-gradient(rgba(42,42,39,.1) 1.2px, transparent 1.2px), linear-gradient(90deg, rgba(42,42,39,.1) 1.2px, transparent 1.2px)", backgroundSize: "30px 30px, 30px 30px, 270px 270px, 270px 270px" }} />

      {/* ===== 1 · couverture ===== */}
      <Mono x={96} y={110}>Objectif 2026</Mono>
      <div style={{ position: "absolute", left: 90, top: 158, font: `400 168px/0.94 ${SERIF}`, letterSpacing: "-0.035em", color: INK }}>
        Médecine<br />en anglais,<br /><Outline w={3.2}>en Italie</Outline>
      </div>
      <PostIt x={690} y={500} rot={8}>2026</PostIt>
      <Book x={110} y={720} rot={-5} />
      <Hand x={600} y={880} rot={-6} size={60}>{"les chiffres\nà retenir"}</Hand>

      {/* ===== 2 · 17 universités ===== */}
      <Mono x={s2 + 96} y={110}>Les chiffres 2026 · 1/3</Mono>
      <Scrap x={s2 + 70} y={170} w={560} h={560} rot={-3} seed={12}>
        <div style={{ font: `400 330px/0.82 ${SERIF}`, letterSpacing: "-0.045em", color: INK, marginTop: 6 }}>17</div>
        <div style={{ font: `400 82px/1 ${SERIF}`, color: INK, marginTop: 20 }}>universités</div>
        <div style={{ font: `400 82px/1 ${SERIF}`, marginTop: 4 }}><Outline w={2.6}>publiques</Outline></div>
      </Scrap>
      <Scrap x={s2 + 600} y={250} w={420} h={560} rot={4} seed={18} fill={SHEET2} pad={0} />
      <Italy cx={s2 + 812} cy={500} s={0.37} />
      <Mono x={s2 + 640} y={800} size={15} color={MUTED}>Fig. 1 — 15 villes</Mono>
      <div style={{ position: "absolute", left: s2 + 96, top: 905, width: 520, font: `400 36px/1.4 ${SANS}`, color: INK }}>+1 par rapport à 2025 : <Hl seed={3}>Florence</Hl> rejoint la liste.</div>

      {/* ===== 3 · 1 207 places ===== */}
      <Mono x={s3 + 96} y={110}>Les chiffres 2026 · 2/3</Mono>
      <Scrap x={s3 + 70} y={170} w={760} h={520} rot={2.5} seed={27}>
        <div style={{ font: `400 290px/0.82 ${SERIF}`, letterSpacing: "-0.045em", color: INK, marginTop: 6 }}>1 207</div>
        <div style={{ font: `400 82px/1 ${SERIF}`, color: INK, marginTop: 22 }}>places pour</div>
        <div style={{ font: `400 82px/1 ${SERIF}`, marginTop: 4 }}><Outline w={2.6}>candidats UE</Outline></div>
      </Scrap>
      {/* figure : deux bandes de papier, 2025 et 2026 */}
      <div style={{ position: "absolute", left: s3 + 100, top: 790 }}>
        {[["2025", 952, 0], ["2026", 1207, 255]].map(([y, n, add], k) => {
          const L = (n as number) * 0.62, A = (add as number) * 0.62;
          return (
            <div key={k} style={{ position: "relative", height: 96, marginBottom: 18 }}>
              <svg width={L + 30} height={96} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
                <polygon points={tornPts(L - A, 70, 40 + k * 7, 5)} fill={k ? INK : "#5C5A55"} transform="translate(0 12)" />
                {A > 0 && <polygon points={tornPts(A, 70, 60, 5)} fill={YELLOW} transform={`translate(${L - A + 2} 10) rotate(-1.5)`} />}
              </svg>
              <div style={{ position: "absolute", left: 22, top: 33, font: `400 22px/1 ${MONO}`, letterSpacing: "0.14em", color: PAPER, whiteSpace: "nowrap" }}>{y} · {(n as number).toLocaleString("fr-FR").replace(/ /g, " ")}</div>
            </div>
          );
        })}
      </div>
      <Hand x={s3 + 700} y={700} rot={-5} size={54}>+255 en un an</Hand>
      <div style={{ position: "absolute", left: s3 + 96, top: 1030, width: 700, font: `400 36px/1.4 ${SANS}`, color: INK }}>Soit <Hl seed={5}><b style={{ fontWeight: 700 }}>+27 %</b></Hl> de places pour les candidats européens.</div>

      {/* ===== 4 · l'IMAT + action ===== */}
      <Mono x={s4 + 96} y={110}>Les chiffres 2026 · 3/3</Mono>
      <div style={{ position: "absolute", left: s4 + 90, top: 170, font: `400 300px/0.82 ${SERIF}`, letterSpacing: "-0.045em", color: INK }}>1</div>
      <div style={{ position: "absolute", left: s4 + 96, top: 440, font: `400 80px/1 ${SERIF}`, color: INK }}>examen<br />d’entrée :<br /><Outline w={2.6}>l’IMAT</Outline></div>
      {/* page de calendrier arrachée */}
      <Scrap x={s4 + 590} y={190} w={380} h={520} rot={5} seed={44} fill="#FBFAF6" pad={0}>
        <div style={{ height: 26, background: `repeating-linear-gradient(90deg, ${INK} 0 12px, transparent 12px 34px)`, opacity: 0.8, margin: "0 18px" }} />
        <div style={{ background: BROWN, color: PAPER, textAlign: "center", padding: "18px 0", font: `400 24px/1 ${MONO}`, letterSpacing: "0.22em" }}>SEPTEMBRE 2026</div>
        <div style={{ textAlign: "center", font: `400 24px/1 ${MONO}`, letterSpacing: "0.22em", color: MUTED, marginTop: 34 }}>MARDI</div>
        <div style={{ textAlign: "center", font: `400 250px/0.95 ${SERIF}`, color: INK }}>29</div>
        <div style={{ textAlign: "center", font: `400 24px/1 ${MONO}`, letterSpacing: "0.22em", color: INK, marginTop: 6 }}>13H30</div>
      </Scrap>
      <div style={{ position: "absolute", left: s4, right: 0, bottom: 0, height: 432, background: BROWN }}>
        <svg width={1080} height={432} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 0.6 }}><filter id="gb"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={9} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0" /></filter><rect width={1080} height={432} filter="url(#gb)" /></svg>
        <div style={{ position: "absolute", left: 96, top: 70, font: `400 22px/1 ${MONO}`, letterSpacing: "0.18em", color: "#D9CFC9" }}>PAR OÙ COMMENCER ?</div>
        <div style={{ position: "absolute", left: 92, top: 118, font: `400 88px/1.02 ${SERIF}`, color: PAPER, letterSpacing: "-0.02em" }}>Toutes les infos sur<br /><Outline color={PAPER} w={2.4}>medecineourien.com</Outline></div>
      </div>

      {/* ===== la main de Plan M : itinéraire + annotations ===== */}
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={2} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={3.2} result="b" /><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={3} result="hi" /><feDisplacementMap in="b" in2="hi" scale={1.8} /></filter></defs>
        <g filter="url(#chalk)" fill="none" stroke={BLUE} strokeLinecap="round" strokeLinejoin="round">
          <path d={spline(ROUTE)} strokeWidth={6} />
          <path d={spline(ROUTE.map(([x, y], i) => [x + (rnd(i) - 0.5) * 6, y + (rnd(i + 9) - 0.5) * 6]))} strokeWidth={2.4} opacity={0.6} />
          <path d={arrowHead([3850, 790], -18, 34)} strokeWidth={6} />
          {/* 1 : flèche de la note vers le départ */}
          <path d="M 700 1010 C 680 1040 640 1050 606 1046" strokeWidth={4} /><path d={arrowHead([606, 1046], 178)} strokeWidth={4} />
          {/* 2 : ellipse autour de « publiques » + note */}
          {[[0.95, 6], [0.98, 4.4], [1, 2.8]].map(([e, w], i) => <path key={i} d={ellPath(s2 + 262, 650, 430, 96, -3, 7)} pathLength={1} strokeWidth={w} strokeDasharray={`${e} 2`} />)}
          {/* 3 : flèche vers les 255 nouvelles places */}
          <path d={`M ${s3 + 820} 790 C ${s3 + 830} 830 ${s3 + 790} 870 ${s3 + 760} 900`} strokeWidth={4} /><path d={arrowHead([s3 + 760, 900], 135)} strokeWidth={4} />
          {/* 4 : ellipse autour du 29 */}
          {[[0.95, 6], [0.98, 4.4], [1, 2.8]].map(([e, w], i) => <path key={`c${i}`} d={ellPath(s4 + 788, 478, 250, 196, 5, 3)} pathLength={1} strokeWidth={w} strokeDasharray={`${e} 2`} />)}
        </g>
        {/* la goutte (toi) au départ de l'itinéraire */}
        <path d={dropD({ t: 0.7, cx: 548, cy: 1000, R: 26, vx: 0, vy: 0 })} fill={BROWN} />
      </svg>
      <Hand x={s2 + 80} y={790} rot={-4} size={50}>{"d’État, non privées"}</Hand>

      {/* grain sur tout */}
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", pointerEvents: "none" }}><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0.07 0" /></filter><rect width={PW} height={PH} filter="url(#grain)" /></svg>
    </AbsoluteFill>
  );
};
