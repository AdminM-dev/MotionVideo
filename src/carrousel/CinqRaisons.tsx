import React from "react";
import { AbsoluteFill } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import EU from "../europe2.json";

/* Carrousel « 5 raisons de faire médecine en Italie », style de la couverture validée :
   papier quadrillé, titre DM Serif très grand avec un mot en contour, un objet en papier découpé par image
   (fibres, marge, ombre douce), une note Gochi Hand bleue, surligneur vert de bloc, grain. 1080 × 1440. */
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A", BLUE = "#22398C", MINT = "#BFE0D6", MINT_D = "#A9D2C5", SHEET = "#F4F2EC", MUTED = "#7C7A73";
const W = 1080, H = 1440;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- matière ---------- */
const Grid: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <AbsoluteFill style={{ background: dark ? BROWN : PAPER, backgroundImage: `linear-gradient(rgba(${dark ? "253,252,251,.04" : "42,42,39,.045"}) 1px, transparent 1px), linear-gradient(90deg, rgba(${dark ? "253,252,251,.04" : "42,42,39,.045"}) 1px, transparent 1px), linear-gradient(rgba(${dark ? "253,252,251,.08" : "42,42,39,.09"}) 1px, transparent 1px), linear-gradient(90deg, rgba(${dark ? "253,252,251,.08" : "42,42,39,.09"}) 1px, transparent 1px)`, backgroundSize: "30px 30px, 30px 30px, 270px 270px, 270px 270px", backgroundPosition: "-1px -1px" }} />
);
const Grain: React.FC = () => <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", pointerEvents: "none" }}><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0.08 0" /></filter><rect width={W} height={H} filter="url(#grain)" /></svg>;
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

/* ---------- mise en page d'une raison ---------- */
const Reason: React.FC<{ n: number; title: React.ReactNode; size?: number; text: React.ReactNode; note: string; noteXY: [number, number]; children?: React.ReactNode; next?: string }> = ({ n, title, size = 132, text, note, noteXY, children, next }) => (
  <AbsoluteFill><Grid />
    <div style={{ position: "absolute", left: 76, top: 60, font: `400 250px/1 ${SERIF}`, letterSpacing: "-0.04em" }}><Outline w={3}>{n}</Outline></div>
    <div style={{ position: "absolute", left: 84, top: 330, font: `400 ${size}px/0.92 ${SERIF}`, letterSpacing: "-0.035em", color: INK, width: 940 }}>{title}</div>
    <div style={{ position: "absolute", left: 90, top: 330 + size * 0.92 * 3 + 40, font: `400 38px/1.4 ${SANS}`, color: INK, width: 760 }}>{text}</div>
    {children}
    <Hand x={noteXY[0]} y={noteXY[1]}>{note}</Hand>
    {next && <><Hand x={W - 330} y={H - 120} size={46} rot={-3}>{next}</Hand><Pen><path d={`M ${W - 140} ${H - 104} C ${W - 120} ${H - 112} ${W - 100} ${H - 112} ${W - 76} ${H - 106}`} /><path d={head([W - 76, H - 106], 10, 22)} /></Pen></>}
    <Grain />
  </AbsoluteFill>
);

/* ---------- les images ---------- */
const Cover: React.FC = () => {
  const s = 0.6, cx = 1525, cy = 1225;
  const T = `translate(790 1150) scale(${s}) translate(${-cx} ${-cy})`;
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
      <div style={{ position: "absolute", left: 80, top: 90, font: `400 280px/0.85 ${SERIF}`, letterSpacing: "-0.05em", color: INK }}>5</div>
      <div style={{ position: "absolute", left: 82, top: 340, font: `400 150px/0.9 ${SERIF}`, letterSpacing: "-0.04em", color: INK }}>
        raisons de faire<br />médecine<br /><Outline w={3.2}>en Italie</Outline>
      </div>
      <div style={{ position: "absolute", left: 560, top: 140, width: 230, height: 140, transform: "rotate(6deg)" }}>
        <div style={{ position: "absolute", left: 6, right: 6, bottom: -14, height: 22, background: "rgba(42,42,39,.28)", filter: "blur(9px)", transform: "rotate(-1deg)" }} />
        <div style={{ position: "absolute", inset: 0, background: MINT, clipPath: "polygon(0 0, 100% 0, 100% 78%, 86% 100%, 0 100%)" }} />
        <div style={{ position: "absolute", right: 0, bottom: 0, width: "14%", height: "22%", background: MINT_D, clipPath: "polygon(100% 0, 0 100%, 0 0)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `400 64px/1 ${HAND}`, color: BLUE }}>2026</div>
      </div>
      <Hand x={90} y={930} size={58} rot={-4}>{"je te partage\nle secret le mieux\ngardé d’Europe"}</Hand>
      <Pen><path d="M 300 1150 C 340 1210 430 1230 520 1214" /><path d={head([520, 1214], -8)} /></Pen>
      <Grain />
    </AbsoluteFill>
  );
};

const R1: React.FC = () => (
  <Reason n={1} title={<>Universités<br />d’État,<br /><Outline w={3}>publiques</Outline></>} text={<>À partir de <b style={{ fontWeight: 700 }}>156 €</b> par an.<br />Pas les écoles privées à 20 000 €.</>} note={"même si elles existent\naussi en Italie"} noteXY={[90, 1150]} next="raison 2">
    {/* étiquette de prix */}
    <Paper x={640} y={820} w={330} h={420} rot={-8} seed={51} fill={SHEET} tornEdges={false} shape="40,0 290,0 330,40 330,420 0,420 0,40">
      <circle cx={165} cy={46} r={14} fill={PAPER} stroke={INK} strokeOpacity={0.4} strokeWidth={2} />
      <text x={165} y={150} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={30} fill={MUTED}>dès</text>
      <text x={165} y={270} textAnchor="middle" fontFamily={SERIF} fontSize={140} letterSpacing={-4} fill={INK}>156 €</text>
      <text x={165} y={320} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={30} fill={INK}>par an</text>
      <text x={165} y={382} textAnchor="middle" fontFamily={SANS} fontSize={28} fill={MUTED} textDecoration="line-through">20 000 €</text>
    </Paper>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d="M 805 846 C 790 760 840 700 900 690" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" /></svg>
  </Reason>
);
const R2: React.FC = () => (
  <Reason n={2} size={124} title={<>Admission,<br />cours et examens<br /><Mark>en anglais.</Mark></>} text={<>Toute la formation, du concours<br />au diplôme, se fait en anglais.</>} note={"team espagnol LV2 ?\nmoi aussi, et pourtant\nme voilà"} noteXY={[90, 1060]} next="raison 3">
    <Stamp cx={800} cy={1040} r={170} rot={-12} top="ADMISSION · COURS" mid="EN" bottom="EXAMENS" />
  </Reason>
);
const R3: React.FC = () => (
  <Reason n={3} title={<>Un cursus<br />de 6 ans,<br /><Outline w={3}>reconnu</Outline></>} text={<>En Europe et dans d’autres pays :<br /><Mark rot={0.8}>360 CFU / ECTS</Mark>.</>} note={"diplôme de Medical\nDoctor, M.D."} noteXY={[90, 1160]} next="raison 4">
    {/* diplôme roulé avec ruban */}
    <Paper x={560} y={960} w={430} h={300} rot={-6} seed={61} fill={SHEET} tornEdges={false}>
      <rect x={24} y={24} width={382} height={252} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={2} />
      <text x={215} y={92} textAnchor="middle" fontFamily={SERIF} fontSize={30} fill={INK}>Medical Doctor</text>
      <text x={215} y={140} textAnchor="middle" fontFamily={SERIF} fontSize={56} fill={INK}>M.D.</text>
      {[0, 1, 2, 3, 4, 5].map((k) => <g key={k}><rect x={82 + k * 46} y={176} width={34} height={34} fill={k < 6 ? MINT : "none"} stroke={INK} strokeOpacity={0.5} strokeWidth={1.6} /><text x={99 + k * 46} y={199} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={18} fill={INK}>{k + 1}</text></g>)}
      <text x={215} y={246} textAnchor="middle" fontFamily={SANS} fontSize={18} fill={MUTED}>6 années · 360 crédits</text>
      <circle cx={360} cy={232} r={34} fill={BROWN} /><path d="M 344 262 L 336 300 L 352 290 L 362 304 L 366 264" fill={BROWN} />
    </Paper>
  </Reason>
);
const R4: React.FC = () => (
  <Reason n={4} title={<>Admission<br /><Mark>avant</Mark> la rentrée<br /><Outline w={3}>de 1re année</Outline></>} text={<>Une fois admis·e, ta place est à toi<br />pour tout le cursus.</>} note={"pas le stress\ndu PASS/LAS\npendant un an"} noteXY={[90, 1120]} next="raison 5">
    {/* deux billets : avant / après */}
    <Paper x={560} y={920} w={420} h={150} rot={-4} seed={71} fill={SHEET} tornEdges={false}>
      <text x={30} y={62} fontFamily={SANS} fontWeight={700} fontSize={24} fill={MUTED}>SEPT. · CONCOURS</text>
      <text x={30} y={118} fontFamily={SERIF} fontSize={56} fill={INK}>Admis·e</text>
      <line x1={300} y1={16} x2={300} y2={134} stroke={INK} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="6 8" />
      <text x={360} y={94} textAnchor="middle" fontFamily={SERIF} fontSize={52} fill={INK}>1</text>
    </Paper>
    <Paper x={600} y={1110} w={380} h={150} rot={3} seed={73} fill={MINT} tornEdges={false}>
      <text x={30} y={62} fontFamily={SANS} fontWeight={700} fontSize={24} fill={INK} opacity={0.6}>PUIS · RENTRÉE</text>
      <text x={30} y={118} fontFamily={SERIF} fontSize={56} fill={INK}>1re année</text>
    </Paper>
  </Reason>
);
const R5: React.FC = () => (
  <AbsoluteFill><Grid />
    <div style={{ position: "absolute", left: 76, top: 40, font: `400 220px/1 ${SERIF}`, letterSpacing: "-0.04em" }}><Outline w={3}>5</Outline></div>
    <div style={{ position: "absolute", left: 84, top: 270, font: `400 118px/0.92 ${SERIF}`, letterSpacing: "-0.035em", color: INK }}>Admission via<br />un concours<br /><Outline w={3}>unique</Outline></div>
    <div style={{ position: "absolute", left: 90, top: 650, font: `400 36px/1.4 ${SANS}`, color: INK, width: 470 }}>L’IMAT, une fois par an.<br />Cette année :</div>
    {/* page de calendrier arrachée */}
    <Paper x={620} y={560} w={340} h={430} rot={5} seed={81} fill="#FBFAF6">
      <rect x={18} y={0} width={304} height={18} fill={INK} opacity={0.75} />
      <rect x={0} y={34} width={340} height={66} fill={BROWN} />
      <text x={170} y={77} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={24} letterSpacing={5} fill={PAPER}>SEPTEMBRE 2026</text>
      <text x={170} y={142} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={22} letterSpacing={5} fill={MUTED}>MARDI</text>
      <text x={170} y={330} textAnchor="middle" fontFamily={SERIF} fontSize={220} fill={INK}>29</text>
    </Paper>
    <Pen>{[[0.95, 6], [0.98, 4.4], [1, 2.8]].map(([e, w], i) => <path key={i} d={ellPath(798, 780, 270, 200, 5, 3)} pathLength={1} strokeWidth={w} strokeDasharray={`${e} 2`} />)}</Pen>
    <Hand x={96} y={800} size={56} rot={-5}>{"c’est pas\ntrop tard !"}</Hand>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 400, background: BROWN }}>
      <div style={{ position: "absolute", left: 90, top: 70, font: `600 36px/1.2 ${SANS}`, color: MINT }}>Par où commencer ?</div>
      <div style={{ position: "absolute", left: 86, top: 130, font: `400 92px/1 ${SERIF}`, letterSpacing: "-0.02em", color: PAPER }}>Toutes les infos sur<br /><Outline w={2.4} color={PAPER}>medecineourien.com</Outline></div>
    </div>
    <Grain />
  </AbsoluteFill>
);

const S = [Cover, R1, R2, R3, R4, R5];
export const CinqRaisons: React.FC<{ i: number }> = ({ i }) => { const C = S[i]; return <C />; };
