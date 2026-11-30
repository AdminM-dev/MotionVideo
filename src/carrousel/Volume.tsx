import React from "react";
import { AbsoluteFill } from "remotion";
import { APPLE, MONO, SANS, SERIF } from "../fonts";
import EU from "../europe2.json";

/* Gabarit carrousel « volume » : chaque carrousel est un extrait d'un volume de la bibliothèque Plan M.
   Couverture = couverture du volume (dos de couleur, titre empilé, un mot en contour) ; intérieur = pages du livre
   (en-tête, folio, figure, note manuscrite en marge, note de bas de page, coin corné) ; fin = quatrième de couverture. */
const INK = "#2A2A27", PAPER = "#FEFEFE", BROWN = "#3B1F1A", BLUE = "#2952A3", HAND_BLUE = "#2B4FA0", YELLOW = "#F4E27C", MUTED = "#8A8880";
const W = 1080, H = 1440;
type Vol = { n: string; name: string; spine: string; grid?: boolean };
const VOLS: Record<string, Vol> = {
  comprendre: { n: "01", name: "Comprendre", spine: PAPER, grid: true },
  imat: { n: "02", name: "L’IMAT", spine: BLUE },
  surplace: { n: "03", name: "Sur place", spine: INK },
  medecine: { n: "04", name: "Médecine ou rien", spine: BROWN },
};
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- matière ---------- */
const Paper: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = PAPER }) => (
  <AbsoluteFill style={{ background: bg }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.055) 1px, transparent 1px), linear-gradient(rgba(42,42,39,.1) 1.2px, transparent 1.2px), linear-gradient(90deg, rgba(42,42,39,.1) 1.2px, transparent 1.2px)", backgroundSize: "30px 30px, 30px 30px, 270px 270px, 270px 270px" }} />
    {children}
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.5 }}><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0.09 0" /></filter><rect width={W} height={H} filter="url(#grain)" /></svg>
  </AbsoluteFill>
);
const Spine: React.FC<{ v: Vol; w?: number }> = ({ v, w = 78 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: w, background: v.spine, borderRight: `3px solid ${INK}`, overflow: "hidden" }}>
    {v.grid && <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(42,42,39,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.25) 1px, transparent 1px)", backgroundSize: "16px 16px" }} />}
    <div style={{ position: "absolute", left: "50%", top: 120, transform: "translateX(-50%) rotate(-90deg) translateX(-100%)", transformOrigin: "0 0", whiteSpace: "nowrap", font: `400 20px/1 ${MONO}`, letterSpacing: "0.18em", color: v.grid ? INK : PAPER }}>PLAN M. // VOL. {v.n}</div>
  </div>
);
/* mot en contour (marque) */
const Outline: React.FC<{ children: React.ReactNode; color?: string; w?: number }> = ({ children, color = INK, w = 3 }) => <span style={{ color: "transparent", WebkitTextStroke: `${w}px ${color}` }}>{children}</span>;
/* surligneur jaune : bande penchée, bords irréguliers, déborde un peu */
const Hl: React.FC<{ children: React.ReactNode; seed?: number }> = ({ children, seed = 1 }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <svg style={{ position: "absolute", left: "-5%", top: "42%", width: "110%", height: "52%", overflow: "visible" }} viewBox="0 0 100 100" preserveAspectRatio="none">
      <filter id={`hl${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.04 0.5" seed={seed} /><feDisplacementMap in="SourceGraphic" scale={7} /></filter>
      <rect x={0} y={5} width={100} height={90} fill={YELLOW} filter={`url(#hl${seed})`} transform={`rotate(${(rnd(seed) - 0.5) * 4} 50 50)`} opacity={0.92} />
    </svg>
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);
const Hand: React.FC<{ x: number; y: number; text: string; size?: number; rot?: number; color?: string; w?: number; align?: "left" | "right" }> = ({ x, y, text, size = 38, rot = -6, color = HAND_BLUE, w = 420, align = "left" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, font: `400 ${size}px/1.55 ${APPLE}`, color, transform: `rotate(${rot}deg)`, transformOrigin: "0 0", whiteSpace: "pre-line", textAlign: align }}>{text}</div>
);
/* trait de renvoi à la main (de la note vers le mot) */
const Lead: React.FC<{ d: string; tip: [number, number]; ang: number }> = ({ d, tip, ang }) => {
  const a = (ang * Math.PI) / 180;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><g fill="none" stroke={HAND_BLUE} strokeWidth={3} strokeLinecap="round">
      <path d={d} /><path d={`M ${tip[0] - 18 * Math.cos(a - 0.5)} ${tip[1] - 18 * Math.sin(a - 0.5)} L ${tip[0]} ${tip[1]} L ${tip[0] - 18 * Math.cos(a + 0.5)} ${tip[1] - 18 * Math.sin(a + 0.5)}`} />
    </g></svg>
  );
};
const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 22, color = INK, style }) => <div style={{ font: `400 ${size}px/1.3 ${MONO}`, letterSpacing: "0.14em", textTransform: "uppercase", color, ...style }}>{children}</div>;
/* coin corné : invite à tourner la page */
const DogEar: React.FC<{ s?: number; under?: string }> = ({ s = 110, under = "#E9E7E1" }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <polygon points={`${W - s},${H} ${W},${H - s} ${W},${H}`} fill={under} />
    <polygon points={`${W - s},${H} ${W},${H - s} ${W - s * 0.92},${H - s * 0.92}`} fill="#F7F6F2" stroke={INK} strokeOpacity={0.25} strokeWidth={1.5} />
    <line x1={W - s} y1={H} x2={W} y2={H - s} stroke={INK} strokeOpacity={0.35} strokeWidth={1.5} />
  </svg>
);
const Header: React.FC<{ v: Vol; page: number }> = ({ v, page }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 14, background: v.spine === PAPER ? INK : v.spine }} />
    <Mono style={{ position: "absolute", left: 110, top: 82 }}>Vol. {v.n} — {v.name}</Mono>
    <Mono style={{ position: "absolute", right: 90, top: 82 }} color={MUTED}>p. {String(page).padStart(2, "0")}</Mono>
    <div style={{ position: "absolute", left: 110, right: 90, top: 126, height: 1.5, background: INK, opacity: 0.6 }} />
  </>
);
const Foot: React.FC<{ n: string; text: string; y?: number }> = ({ n, text, y = H - 150 }) => (
  <div style={{ position: "absolute", left: 110, right: 240, top: y, borderTop: `1.5px solid ${INK}`, paddingTop: 18, font: `400 26px/1.4 ${SANS}`, color: INK }}><sup style={{ font: `400 18px ${MONO}` }}>{n}</sup> {text}</div>
);

/* ---------- figures ---------- */
const Italie: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const I = EU.centers.italy as number[];
  const V = (EU as any).villes as Record<string, [number, number, number]>;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <clipPath id="itc"><rect x={x - 330} y={y - 380} width={660} height={760} /></clipPath>
      <g clipPath="url(#itc)"><g transform={`translate(${x} ${y}) scale(${s}) translate(${-I[0]} ${-I[1] + 60})`}>
        <path d={EU.land} fill="none" stroke={INK} strokeOpacity={0.18} strokeWidth={1.4 / s} />
        <path d={EU.italy} fill={PAPER} stroke={INK} strokeWidth={2.2 / s} />
        {Object.entries(V).map(([k, [vx, vy, n]]) => <g key={k}>
          <circle cx={vx} cy={vy} r={11 / s} fill={HAND_BLUE} />
          {n > 1 && <circle cx={vx + 15 / s} cy={vy - 9 / s} r={11 / s} fill={HAND_BLUE} stroke={PAPER} strokeWidth={2.5 / s} />}
        </g>)}
      </g></g>
    </svg>
  );
};
const Dots: React.FC<{ x: number; y: number; total: number; hi: number; cols: number; gap: number; r: number }> = ({ x, y, total, hi, cols, gap, r }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: total }, (_, k) => { const cx = x + (k % cols) * gap, cy = y + Math.floor(k / cols) * gap, isNew = k >= total - hi;
      return <circle key={k} cx={cx} cy={cy} r={r} fill={isNew ? YELLOW : INK} stroke={isNew ? INK : "none"} strokeWidth={isNew ? 1.2 : 0} opacity={isNew ? 1 : 0.86} />; })}
  </svg>
);
const Calendar: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 330, transform: `rotate(${rot}deg)`, boxShadow: "0 1px 0 rgba(42,42,39,.25)" }}>
    <div style={{ height: 22, background: `repeating-linear-gradient(90deg, ${INK} 0 10px, transparent 10px 30px)`, opacity: 0.85 }} />
    <div style={{ background: BROWN, color: PAPER, padding: "16px 0", textAlign: "center", font: `400 24px/1 ${MONO}`, letterSpacing: "0.2em" }}>SEPTEMBRE 2026</div>
    <div style={{ background: "#FBFAF6", border: `2px solid ${INK}`, borderTop: "none", textAlign: "center", padding: "20px 0 26px" }}>
      <div style={{ font: `400 24px/1 ${MONO}`, letterSpacing: "0.2em", color: MUTED }}>MARDI</div>
      <div style={{ font: `400 210px/0.95 ${SERIF}`, color: INK }}>29</div>
    </div>
  </div>
);

/* ---------- pages ---------- */
const Cover: React.FC<{ v: Vol; lines: React.ReactNode[]; size: number; sub: string; note?: string; noteXY?: [number, number]; dark?: boolean }> = ({ v, lines, size, sub, note, noteXY = [200, 1010] }) => (
  <Paper>
    <Spine v={v} />
    <Mono style={{ position: "absolute", left: 140, top: 92 }}>Plan M.</Mono>
    <Mono size={18} color={MUTED} style={{ position: "absolute", left: 140, top: 124 }}>Médecine en Italie</Mono>
    <div style={{ position: "absolute", right: 80, top: 86, background: INK, color: PAPER, padding: "10px 16px", font: `400 22px/1 ${MONO}`, letterSpacing: "0.14em" }}>VOL. {v.n}</div>
    <div style={{ position: "absolute", left: 140, top: 290, font: `400 ${size}px/0.92 ${SERIF}`, letterSpacing: "-0.03em", color: INK }}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
    <div style={{ position: "absolute", left: 140, top: 290 + lines.length * size * 0.92 + 44, width: 70, height: 9, background: INK }} />
    <div style={{ position: "absolute", left: 140, top: 290 + lines.length * size * 0.92 + 84, font: `500 36px/1.3 ${SERIF}`, color: INK, width: 760 }}>{sub}</div>
    {note && <Hand x={noteXY[0]} y={noteXY[1]} text={note} size={44} rot={-7} w={600} />}
    <Mono size={20} color={MUTED} style={{ position: "absolute", left: 140, bottom: 92 }}>Édition 2026-2027</Mono>
    <Mono size={22} style={{ position: "absolute", right: 150, bottom: 92 }}>Swipe pour découvrir →</Mono>
    <DogEar />
  </Paper>
);

const P: Record<string, React.FC[]> = {
  chiffres: [
    () => <Cover v={VOLS.comprendre} size={176} lines={["Médecine", "en anglais,", <Outline key="o">en Italie</Outline>]} sub="Ce qui t’attend en 2026, en trois chiffres." note={"les chiffres 2026"} noteXY={[560, 1060]} />,
    () => (
      <Paper>
        <Header v={VOLS.comprendre} page={2} />
        <div style={{ position: "absolute", left: 110, top: 200, font: `400 320px/0.85 ${SERIF}`, letterSpacing: "-0.04em", color: INK }}>17<sup style={{ font: `400 40px ${MONO}`, verticalAlign: "top", marginLeft: 8, position: "relative", top: 30 }}>1</sup></div>
        <div style={{ position: "absolute", left: 110, top: 500, font: `400 104px/0.98 ${SERIF}`, color: INK }}>universités<br /><Outline>publiques</Outline></div>
        <Hand x={590} y={240} text={"d’État,\nnon privées"} size={40} rot={-8} w={360} />
        <Lead d="M 610 370 C 600 420 590 450 560 486" tip={[560, 486]} ang={125} />
        <Italie x={730} y={900} s={0.5} />
        <Mono size={18} color={MUTED} style={{ position: "absolute", left: 110, top: 1060, width: 330 }}>Fig. 1 — 15 villes, du nord au sud. Deux points : deux universités.</Mono>
        <Foot n="1" text="+1 par rapport à 2025, avec l’arrivée de Florence." />
        <DogEar />
      </Paper>
    ),
    () => (
      <Paper>
        <Header v={VOLS.comprendre} page={3} />
        <div style={{ position: "absolute", left: 110, top: 200, font: `400 260px/0.85 ${SERIF}`, letterSpacing: "-0.04em", color: INK }}>1 207<sup style={{ font: `400 40px ${MONO}`, verticalAlign: "top", marginLeft: 8, position: "relative", top: 26 }}>2</sup></div>
        <div style={{ position: "absolute", left: 110, top: 450, font: `400 92px/1 ${SERIF}`, color: INK }}>places pour<br /><Outline>candidats UE</Outline></div>
        <Hand x={720} y={560} text="ou assimilés" size={36} rot={-7} w={300} />
        <Dots x={128} y={700} total={1207} hi={255} cols={46} gap={17.4} r={6} />
        <Mono size={18} color={MUTED} style={{ position: "absolute", left: 110, top: 1190, width: 820 }}>Fig. 2 — un point, une place. En jaune : les 255 nouvelles.</Mono>
        <Foot n="2" text="+255 par rapport à 2025, soit une hausse de 27 %." />
        <DogEar />
      </Paper>
    ),
    () => (
      <Paper>
        <Header v={VOLS.comprendre} page={4} />
        <div style={{ position: "absolute", left: 110, top: 200, font: `400 92px/1 ${SERIF}`, color: INK }}>1 examen<br />d’entrée :<br /><Outline>l’IMAT</Outline></div>
        <div style={{ position: "absolute", left: 110, top: 540, font: `400 32px/1.4 ${SANS}`, color: INK, width: 420 }}>International Medical Admissions Test, le <Hl seed={4}><b style={{ fontWeight: 600 }}>29 septembre 2026</b></Hl>.</div>
        <Calendar x={630} y={200} rot={4} />
        <Hand x={660} y={680} text="13h30, même heure en France" size={32} rot={-4} w={360} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.34, background: BROWN, padding: "70px 110px", boxSizing: "border-box" }}>
          <Mono color="#D9CFC9" size={22}>Par où commencer ?</Mono>
          <div style={{ font: `400 76px/1.05 ${SERIF}`, color: PAPER, marginTop: 22 }}>Va sur</div>
          <div style={{ font: `400 76px/1.05 ${SERIF}`, color: PAPER }}><Outline color={PAPER} w={2.5}>medecineourien.com</Outline></div>
        </div>
      </Paper>
    ),
  ],
  couvertures: [
    () => <Cover v={VOLS.imat} size={170} lines={["Comprendre", <Outline key="o">l’IMAT</Outline>]} sub="Format, barème, matières : le test, pièce par pièce." note={"le test d’admission\nmédecine en Italie"} noteXY={[520, 980]} />,
    () => <Cover v={VOLS.medecine} size={168} lines={["Fais", "médecine", <Outline key="o">en Italie</Outline>]} sub="2026/2027 : je l’ai fait, je te montre comment." note={"les inscriptions\nouvrent le 26/08 !"} noteXY={[520, 1000]} />,
  ],
};
export const VOLUME_POSTS = P;
export const Volume: React.FC<{ post: string; i: number }> = ({ post, i }) => { const C = P[post][i]; return <C />; };
