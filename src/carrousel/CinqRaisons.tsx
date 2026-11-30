import React from "react";
import { AbsoluteFill } from "remotion";
import { HAND, MONO, SANS, SERIF } from "../fonts";
import EU from "../europe2.json";
import { dropD } from "../drop";

/* Carrousel « 5 raisons de faire médecine en Italie », style de la couverture validée :
   papier quadrillé, titre DM Serif très grand avec un mot en contour, un objet en papier découpé par image
   (fibres, marge, ombre douce), une note Gochi Hand bleue, surligneur vert de bloc, grain. 1080 × 1440. */
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", BLUE = "#22398C", MINT = "#BFE0D6", MINT_D = "#A9D2C5", SHEET = "#F4F2EC", MUTED = "#7C7A73";
const W = 1080, H = 1440;
let LINK: "none" | "dos" | "chapitre" | "action" = "none";
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- matière ---------- */
const Grid: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <AbsoluteFill style={{ background: dark ? BROWN : PAPER, backgroundImage: `linear-gradient(rgba(${dark ? "253,252,251,.04" : "42,42,39,.045"}) 1px, transparent 1px), linear-gradient(90deg, rgba(${dark ? "253,252,251,.04" : "42,42,39,.045"}) 1px, transparent 1px), linear-gradient(rgba(${dark ? "253,252,251,.08" : "42,42,39,.09"}) 1px, transparent 1px), linear-gradient(90deg, rgba(${dark ? "253,252,251,.08" : "42,42,39,.09"}) 1px, transparent 1px)`, backgroundSize: "30px 30px, 30px 30px, 270px 270px, 270px 270px", backgroundPosition: "-1px -1px" }} />
);
const Spine: React.FC = () => LINK !== "dos" ? null : (
  <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 46, background: PAPER, borderRight: `3px solid ${INK}`, backgroundImage: "linear-gradient(rgba(42,42,39,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.3) 1px, transparent 1px)", backgroundSize: "11px 11px" }}>
    <div style={{ position: "absolute", left: 12, top: 760, transform: "rotate(-90deg)", transformOrigin: "0 0", whiteSpace: "nowrap", font: `400 16px/1 ${MONO}`, letterSpacing: "0.22em", color: INK, background: PAPER, padding: "3px 10px" }}>PLAN M. // VOL. 01 · COMPRENDRE</div>
  </div>
);
const GrainOnly: React.FC = () => <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", pointerEvents: "none" }}><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0.08 0" /></filter><rect width={W} height={H} filter="url(#grain)" /></svg>;
const Grain: React.FC = () => <><Spine /><GrainOnly /></>;
const Outline: React.FC<{ children: React.ReactNode; w: number; color?: string }> = ({ children, w, color = INK }) => <span style={{ color: "transparent", WebkitTextStroke: `${w}px ${color}` }}>{children}</span>;
const Mark: React.FC<{ children: React.ReactNode; rot?: number }> = ({ children, rot = -1.2 }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: "-3%", right: "-4%", top: "46%", height: "46%", background: MINT, transform: `rotate(${rot}deg)` }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);
const Hand: React.FC<{ x: number; y: number; size?: number; rot?: number; children: React.ReactNode; color?: string }> = ({ x, y, size = 56, rot = -4, children, color = BLUE }) => (
  <div style={{ position: "absolute", left: x, top: y, font: `400 ${size}px/1.08 ${HAND}`, color, transform: `rotate(${rot}deg)`, transformOrigin: "0 50%", whiteSpace: "pre" }}>{children}</div>
);
const Pen: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={3} /><feDisplacementMap in="SourceGraphic" scale={1.6} /></filter>
    <g fill="none" stroke={BLUE} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" filter="url(#ink)">{children}</g>
  </svg>
);
const head = (tip: [number, number], ang: number, l = 28) => { const a = (ang * Math.PI) / 180; return `M ${tip[0] - l * Math.cos(a - 0.45)} ${tip[1] - l * Math.sin(a - 0.45)} L ${tip[0]} ${tip[1]} L ${tip[0] - l * Math.cos(a + 0.42)} ${tip[1] - l * Math.sin(a + 0.42)}`; };
function ellPath(cx: number, cy: number, w: number, h: number, rot: number, seed = 1) {
  const N = 120, turns = 1.22, a0 = -0.5 - rnd(seed) * 0.6, cr = Math.cos((rot * Math.PI) / 180), sr = Math.sin((rot * Math.PI) / 180);
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, a = a0 - u * turns * Math.PI * 2;
    const rx = (w / 2) * (0.97 + 0.04 * Math.sin(u * 7.3) + 0.09 * u), ry = (h / 2) * (0.97 + 0.05 * Math.cos(u * 5.1) + 0.1 * u);
    const x = 0.02 * w * u + rx * Math.cos(a), y = -0.05 * h * u + ry * Math.sin(a);
    pts.push(`${(cx + x * cr - y * sr).toFixed(1)} ${(cy + x * sr + y * cr).toFixed(1)}`); }
  return "M " + pts.join(" L ");
}
function torn(w: number, h: number, seed: number, amp = 6) {
  const pts: string[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, k: number) => { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 8)); for (let i = 0; i < n; i++) { const u = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny), j = (rnd(seed + k * 97 + i) - 0.5) * amp + Math.sin(u * 9 + seed) * amp * 0.3; pts.push(`${(x0 + (x1 - x0) * u + (nx / l) * j).toFixed(1)},${(y0 + (y1 - y0) * u + (ny / l) * j).toFixed(1)}`); } };
  edge(0, 0, w, 0, 1); edge(w, 0, w, h, 2); edge(w, h, 0, h, 3); edge(0, h, 0, 0, 4);
  return pts.join(" ");
}
/* papier découpé : ombre douce + marge + teinte + fibres ; le contenu est en coordonnées du papier */
const Paper: React.FC<{ x: number; y: number; w: number; h: number; rot: number; seed: number; fill?: string; tornEdges?: boolean; children?: React.ReactNode; shape?: string }> = ({ x, y, w, h, rot, seed, fill = SHEET, tornEdges = true, children, shape }) => {
  const d = shape ?? (tornEdges ? torn(w, h, seed) : `0,0 ${w},2 ${w - 2},${h} 1,${h - 1}`);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id={`s${seed}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={12} /></filter>
        <filter id={`f${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.012 0.18" numOctaves={3} seed={seed} /><feColorMatrix values={fill === SHEET || fill === PAPER ? "0 0 0 0 0.16  0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0.07 0" : "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.1 0"} /><feComposite in2="SourceGraphic" operator="in" /></filter>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})`}>
        <polygon points={d} fill={INK} opacity={0.26} filter={`url(#s${seed})`} transform="translate(10 18)" />
        {tornEdges && <polygon points={torn(w + 10, h + 10, seed + 3, 8)} fill={PAPER} transform="translate(-5 -5)" />}
        <polygon points={d} fill={fill} />
        <polygon points={d} fill={fill} filter={`url(#f${seed})`} />
        {children}
      </g>
    </svg>
  );
};
/* tampon encré */
const Stamp: React.FC<{ cx: number; cy: number; r: number; rot: number; top: string; mid: string; bottom: string; color?: string }> = ({ cx, cy, r, rot, top, mid, bottom, color = BLUE }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <filter id="stamp"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={2} seed={8} result="n" /><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.35" result="m" /><feComposite in="SourceGraphic" in2="m" operator="in" result="c" /><feTurbulence type="fractalNoise" baseFrequency="0.05" seed={2} result="w" /><feDisplacementMap in="c" in2="w" scale={3} /></filter>
      <path id="arcT" d={`M ${cx - r * 0.72} ${cy} A ${r * 0.72} ${r * 0.72} 0 0 1 ${cx + r * 0.72} ${cy}`} />
      <path id="arcB" d={`M ${cx - r * 0.82} ${cy} A ${r * 0.82} ${r * 0.82} 0 0 0 ${cx + r * 0.82} ${cy}`} />
    </defs>
    <g transform={`rotate(${rot} ${cx} ${cy})`} filter="url(#stamp)" fill={color} stroke={color}>
      <circle cx={cx} cy={cy} r={r} fill="none" strokeWidth={8} />
      <circle cx={cx} cy={cy} r={r - 16} fill="none" strokeWidth={3} />
      <text fontFamily={SANS} fontWeight={700} fontSize={r * 0.17} letterSpacing={6} stroke="none"><textPath href="#arcT" startOffset="50%" textAnchor="middle">{top}</textPath></text>
      <text fontFamily={SANS} fontWeight={700} fontSize={r * 0.15} letterSpacing={6} stroke="none"><textPath href="#arcB" startOffset="50%" textAnchor="middle">{bottom}</textPath></text>
      <text x={cx} y={cy + r * 0.13} textAnchor="middle" fontFamily={SERIF} fontSize={r * 0.42} stroke="none">{mid}</text>
    </g>
  </svg>
);

/* la goutte, point final du titre (le point du logo « Plan M. ») ; signe éventuel au stylo */
const Dot: React.FC<{ size: number; sign?: "?" | "joy" }> = ({ size, sign }) => {
  const d = size * 0.2, R = d / 2;
  return (
    <span style={{ position: "relative", display: "inline-block", width: d + size * 0.04, height: d, marginLeft: size * 0.03 }}>
      <svg width={d + 4} height={d + 4} style={{ position: "absolute", left: 0, bottom: -2 }}><path d={dropD({ t: 0.7, cx: R + 2, cy: R + 2, R, vx: 0, vy: 0 })} fill={BROWN} /></svg>
      {sign === "?" && <span style={{ position: "absolute", left: -d * 0.1, bottom: d * 1.5, font: `400 ${size * 0.62}px/1 ${HAND}`, color: BLUE, transform: "rotate(10deg)" }}>?</span>}
      {sign === "joy" && <svg width={d * 3} height={d * 3} style={{ position: "absolute", left: -d * 0.1, bottom: d * 1.5, overflow: "visible" }}><g stroke={BLUE} strokeWidth={6} strokeLinecap="round">
        <line x1={d * 1.5} y1={d * 2.2} x2={d * 1.5} y2={d * 0.6} /><line x1={d * 0.4} y1={d * 2.5} x2={-d * 0.5} y2={d * 1.3} /><line x1={d * 2.6} y1={d * 2.5} x2={d * 3.5} y2={d * 1.3} />
      </g></svg>}
    </span>
  );
};

/* ---------- mise en page d'une raison : l'info d'abord ---------- */
const Reason: React.FC<{ n: number; title: React.ReactNode; size?: number; lines?: number; text: React.ReactNode; note: string; noteY: number; next?: string; children?: React.ReactNode }> = ({ n, title, size = 158, lines = 4, text, note, noteY, next, children }) => (
  <AbsoluteFill><Grid />
    {LINK === "chapitre" ? <><div style={{ position: "absolute", left: 90, top: 104, font: `600 34px/1 ${SANS}`, color: INK }}>Vol. 1 · Comprendre</div><div style={{ position: "absolute", right: 90, top: 96, font: `400 52px/1 ${SERIF}`, color: INK }}>{n}<span style={{ color: MUTED }}> / 5</span></div></> : <div style={{ position: "absolute", left: 90, top: 96, font: `400 52px/1 ${SERIF}`, color: INK }}>{n}<span style={{ color: MUTED }}> / 5</span></div>}
    <div style={{ position: "absolute", left: 84, top: 210, font: `400 ${size}px/0.92 ${SERIF}`, letterSpacing: "-0.035em", color: INK, width: 940 }}>{title}</div>
    <div style={{ position: "absolute", left: 90, top: 210 + size * 0.92 * lines + 60, font: `400 44px/1.4 ${SANS}`, color: INK, width: 880 }}>{text}</div>
    <Hand x={90} y={1110} size={60}>{note}</Hand>
    {children}
    {next && <><Hand x={W - 330} y={H - 120} size={46} rot={-3}>{next}</Hand><Pen><path d={`M ${W - 140} ${H - 104} C ${W - 120} ${H - 112} ${W - 100} ${H - 112} ${W - 76} ${H - 106}`} /><path d={head([W - 76, H - 106], 10, 22)} /></Pen></>}
    <Grain />
  </AbsoluteFill>
);

/* ---------- les images ---------- */
const Cover: React.FC = () => {
  const s = 0.56, cx = 1525, cy = 1225;
  const T = `translate(860 1250) scale(${s}) translate(${-cx} ${-cy})`;
  return (
    <AbsoluteFill><Grid />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="shd" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={14} /></filter>
          <filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.16" numOctaves={3} seed={6} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.11 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
          <filter id="edge"><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={4} /></filter>
          <pattern id="dots" patternUnits="userSpaceOnUse" width={11} height={11} patternTransform="rotate(28)"><circle cx={5.5} cy={5.5} r={2.2} fill={PAPER} opacity={0.13} /></pattern>
          <clipPath id="it"><path d={EU.italy} transform={T} /></clipPath>
        </defs>
        <g transform="translate(14 22)" opacity={0.28} filter="url(#shd)"><path d={EU.italy} transform={T} fill={INK} /></g>
        <g filter="url(#edge)"><path d={EU.italy} transform={T} fill={PAPER} stroke={PAPER} strokeWidth={12 / s} strokeLinejoin="round" /></g>
        <path d={EU.italy} transform={T} fill={INK} />
        <g clipPath="url(#it)"><rect width={W} height={H} fill={INK} filter="url(#fib)" /><rect width={W} height={H} fill="url(#dots)" /></g>
      </svg>
      <div style={{ position: "absolute", left: 82, top: 110, font: `400 178px/0.9 ${SERIF}`, letterSpacing: "-0.04em", color: INK }}>
        5 raisons<br />de faire<br />médecine<br /><Outline w={3.4}>en Italie</Outline><Dot size={178} />
      </div>
      <div style={{ position: "absolute", left: 700, top: 140, width: 230, height: 140, transform: "rotate(8deg)" }}>
        <div style={{ position: "absolute", left: 6, right: 6, bottom: -14, height: 22, background: "rgba(42,42,39,.28)", filter: "blur(9px)", transform: "rotate(-1deg)" }} />
        <div style={{ position: "absolute", inset: 0, background: MINT, clipPath: "polygon(0 0, 100% 0, 100% 78%, 86% 100%, 0 100%)" }} />
        <div style={{ position: "absolute", right: 0, bottom: 0, width: "14%", height: "22%", background: MINT_D, clipPath: "polygon(100% 0, 0 100%, 0 0)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `400 64px/1 ${HAND}`, color: BLUE }}>2027</div>
      </div>
      <Hand x={88} y={930} size={58} rot={-4}>{"je te partage\nle secret le mieux\ngardé d’Europe"}</Hand>
      <Pen><path d="M 300 1150 C 340 1210 430 1230 520 1214" /><path d={head([520, 1214], -8)} /></Pen>
      <Grain />
    </AbsoluteFill>
  );
};

const R1: React.FC = () => (
  <Reason n={1} size={168} lines={4} title={<>Des universités<br />d’État,<br /><Mark>publiques<Dot size={168} /></Mark></>} text={<>À partir de <b style={{ fontWeight: 700 }}>156 € par an</b>.<br />Pas les écoles privées à 20 000 €.</>} note={"même si elles existent\naussi en Italie"} noteY={1090} next="raison 2" />
);
const R2: React.FC = () => (
  <Reason n={2} size={164} lines={4} title={<>Admission,<br />cours et<br />examens<br /><Mark>en anglais<Dot size={164} sign="?" /></Mark></>} text={<>Du concours au diplôme.</>} note={"team espagnol LV2 ?\nmoi aussi, et pourtant\nme voilà"} noteY={1040} next="raison 3" />
);
const R3: React.FC = () => (
  <Reason n={3} size={190} lines={3} title={<>Un cursus<br />de 6 ans,<br /><Mark>reconnu<Dot size={190} /></Mark></>} text={<>En Europe et dans d’autres pays.<br /><b style={{ fontWeight: 700 }}>360 CFU / ECTS</b>.</>} note={"diplôme de Medical\nDoctor, M.D."} noteY={1040} next="raison 4" />
);
const R4: React.FC = () => (
  <Reason n={4} size={132} lines={5} title={<>Admission<br /><Mark>avant</Mark> la<br />rentrée de<br /><span style={{ whiteSpace: "nowrap" }}>première année<Dot size={132} /></span></>} text={<>Pas une année entière à risquer ta place.</>} note={"pas le stress du\nPASS/LAS pendant un an"} noteY={1080} next="raison 5" />
);
const R5: React.FC = () => (
  <AbsoluteFill><Grid />
    {LINK === "chapitre" ? <><div style={{ position: "absolute", left: 90, top: 104, font: `600 34px/1 ${SANS}`, color: INK }}>Vol. 1 · Comprendre</div><div style={{ position: "absolute", right: 90, top: 96, font: `400 52px/1 ${SERIF}`, color: INK }}>5<span style={{ color: MUTED }}> / 5</span></div></> : <div style={{ position: "absolute", left: 90, top: 96, font: `400 52px/1 ${SERIF}`, color: INK }}>5<span style={{ color: MUTED }}> / 5</span></div>}
    <div style={{ position: "absolute", left: 84, top: 210, font: `400 172px/0.92 ${SERIF}`, letterSpacing: "-0.035em", color: INK }}>Un concours<br /><Mark>unique<Dot size={172} sign="joy" /></Mark></div>
    <div style={{ position: "absolute", left: 90, top: 590, font: `400 44px/1.4 ${SANS}`, color: INK, width: 880 }}>L’IMAT, <b style={{ fontWeight: 700 }}>une fois par an</b>.<br />La date 2027 sera fixée par décret.</div>
    <Hand x={90} y={790} size={60}>c’est pas trop tard !</Hand>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: BROWN }}>
      {LINK === "chapitre" ? <>
        <div style={{ position: "absolute", left: 90, top: 80, font: `600 40px/1.2 ${SANS}`, color: MINT }}>La suite : Vol. 1, chapitre 1.1</div>
        <div style={{ position: "absolute", left: 86, top: 145, font: `400 120px/1 ${SERIF}`, letterSpacing: "-0.02em", color: PAPER }}>Pourquoi l’Italie</div>
        <div style={{ position: "absolute", left: 90, top: 310, font: `600 52px/1 ${SANS}`, color: PAPER }}>sur medecineourien.com</div>
      </> : LINK === "action" ? <>
        <div style={{ position: "absolute", left: 90, top: 80, font: `600 40px/1.2 ${SANS}`, color: MINT }}>La bibliothèque est gratuite</div>
        <div style={{ position: "absolute", left: 86, top: 145, font: `400 120px/1 ${SERIF}`, letterSpacing: "-0.02em", color: PAPER }}>Lis le Vol. 1</div>
        <div style={{ position: "absolute", left: 90, top: 310, font: `600 52px/1 ${SANS}`, color: PAPER }}>en entier sur medecineourien.com</div>
      </> : <>
        <div style={{ position: "absolute", left: 90, top: 90, font: `600 40px/1.2 ${SANS}`, color: MINT }}>Par où commencer ?</div>
        <div style={{ position: "absolute", left: 86, top: 160, font: `400 104px/1 ${SERIF}`, letterSpacing: "-0.02em", color: PAPER }}>Toutes les infos sur<br />medecineourien.com</div>
      </>}
    </div>
    <Grain />
  </AbsoluteFill>
);

/* ---------- la bibliothèque : les 4 volumes du site ---------- */
type Vol = { n: string; lines: string[]; sub: string; spine: string; grid?: boolean };
const VOLS: Vol[] = [
  { n: "01", lines: ["COM", "PREN", "DRE."], sub: "Le système, les universités, le diplôme", spine: PAPER, grid: true },
  { n: "02", lines: ["L’", "IM", "AT."], sub: "Format, programme, jour J", spine: "#22398C" },
  { n: "03", lines: ["SUR", "PLA", "CE."], sub: "La vie d’étudiant·e en Italie", spine: INK },
  { n: "04", lines: ["MÉDE", "CINE", "OU", "RIEN."], sub: "Reprendre, tenir, y arriver", spine: BROWN },
];
const MONO_S = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ font: `400 ${size}px/1.35 ${MONO}`, letterSpacing: "0.14em", color: INK, ...extra });
const Book: React.FC<{ v: Vol; x: number; y: number; rot: number }> = ({ v, x, y, rot }) => {
  const w = 420, h = 590, fs = v.lines.length > 3 ? 96 : 132;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)` }}>
      <div style={{ position: "absolute", left: 16, top: 16, width: w, height: h, background: INK }} />
      <div style={{ position: "absolute", inset: 0, background: "#FBFAF7", border: `2px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 50, background: v.spine, borderRight: `2px solid ${INK}`, ...(v.grid ? { backgroundImage: "linear-gradient(rgba(42,42,39,.28) 1px, transparent 1px), linear-gradient(90deg, rgba(42,42,39,.28) 1px, transparent 1px)", backgroundSize: "11px 11px" } : {}) }}>
        <div style={{ position: "absolute", left: 16, top: 250, transform: "rotate(-90deg)", transformOrigin: "0 0", whiteSpace: "nowrap", ...MONO_S(13, { color: v.grid ? INK : PAPER, letterSpacing: "0.22em", background: v.grid ? "#FBFAF7" : "transparent", padding: "0 5px" }) }}>PLAN M. // VOL. {v.n}</div>
        <div style={{ position: "absolute", left: 24, top: 430, width: 1.5, height: 90, background: v.grid ? INK : PAPER, opacity: 0.6 }} />
      </div>
      <div style={{ position: "absolute", left: 72, top: 26, ...MONO_S(14) }}>PLAN M.<br /><span style={{ fontSize: 10, color: MUTED }}>MÉDECINE EN ITALIE</span></div>
      <div style={{ position: "absolute", right: 22, top: 28, background: INK, color: PAPER, padding: "7px 10px", ...MONO_S(13, { color: PAPER }) }}>VOL. {v.n}</div>
      <div style={{ position: "absolute", left: 70, top: 92, font: `400 ${fs}px/0.86 ${SERIF}`, color: INK, transform: "scaleX(0.84)", transformOrigin: "0 0", letterSpacing: "-0.02em" }}>{v.lines.map((l, i) => <div key={i}>{l}</div>)}</div>
      <div style={{ position: "absolute", left: 72, top: 92 + fs * 0.86 * v.lines.length + 22, width: 36, height: 6, background: INK }} />
      <div style={{ position: "absolute", left: 72, top: 92 + fs * 0.86 * v.lines.length + 42, width: 310, font: `400 21px/1.25 ${SERIF}`, color: INK }}>{v.sub}</div>
      <div style={{ position: "absolute", left: 72, right: 24, top: h - 78, height: 1.5, background: INK }} />
      <div style={{ position: "absolute", left: 72, top: h - 68, ...MONO_S(12) }}>BIBLIOTHÈQUE<br /><span style={{ color: MUTED }}>ÉDITION 2026-2027</span></div>
      <div style={{ position: "absolute", right: 26, top: h - 58, width: 14, height: 14, background: v.grid ? "none" : v.spine, border: v.grid ? `1.5px solid ${INK}` : "none" }} />
    </div>
  );
};
const Bibli: React.FC = () => (
  <AbsoluteFill><Grid />
    <Book v={VOLS[0]} x={70} y={50} rot={-4} />
    <Book v={VOLS[1]} x={570} y={80} rot={3} />
    <Book v={VOLS[2]} x={80} y={820} rot={3} />
    <Book v={VOLS[3]} x={580} y={790} rot={-3} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, height: 300, background: BROWN, transform: "rotate(-2deg)", transformOrigin: "50% 50%", boxShadow: "0 18px 26px -16px rgba(42,42,39,.5)" }}>
      <div style={{ position: "absolute", left: 90, top: 34, font: `400 108px/1 ${SERIF}`, letterSpacing: "-0.02em", color: PAPER, whiteSpace: "nowrap" }}>Bibliothèque</div>
      <div style={{ position: "absolute", left: 92, top: 150, font: `400 62px/1 ${SERIF}`, letterSpacing: "-0.01em", color: PAPER, whiteSpace: "nowrap" }}>d’infos gratuites<Dot size={62} /></div>
      <div style={{ position: "absolute", left: 94, top: 232, font: `600 42px/1 ${SANS}`, color: MINT }}>sur medecineourien.com</div>
    </div>
    <Grain />
  </AbsoluteFill>
);

const S = [Cover, R1, R2, R3, R4, R5, Bibli];
export const CinqRaisons: React.FC<{ i: number; link?: "none" | "dos" | "chapitre" | "action" }> = ({ i, link = "none" }) => { LINK = link; const C = S[i]; return <C />; };
