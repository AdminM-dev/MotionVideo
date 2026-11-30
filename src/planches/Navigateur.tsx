import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS } from "../fonts";
import { dropD } from "../drop";

/* Planche — le navigateur (aucune marque réelle), style doodle : recherches répétées sur l'ordinateur,
   plongée dans l'écran, découverte de l'IMAT sur le téléphone. 12 i/s, pellicule. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C", LIGHT = "#E6E5E1";
export const NAV_DURATION = 15 * FPS;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1);
const IN = Easing.bezier(0.6, 0, 0.9, 0.4);
const ez = (t: number, a: number, b: number, e = OUT) => e(cl((t - a) / (b - a)));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const typed = (s: string, t: number, t0: number, cps = 24) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));

const QUERIES = [
  { q: "médecine à l’étranger", t: 0.6 },
  { q: "médecine sans PACES", t: 2.2 },
  { q: "étudier la médecine en Europe", t: 3.8 },
];
const Bars: React.FC<{ x: number; y: number; w: number; n: number; seed: number; gap?: number }> = ({ x, y, w, n, seed, gap = 92 }) => (
  <g>{Array.from({ length: n }, (_, i) => <g key={i}>
    <rect x={x} y={y + i * gap} width={w * (0.55 + 0.35 * rnd(seed + i))} height={16} rx={4} fill={INK} opacity={0.55} />
    <rect x={x} y={y + i * gap + 28} width={w * (0.8 + 0.15 * rnd(seed + i + 9))} height={10} rx={3} fill={INK} opacity={0.16} />
    <rect x={x} y={y + i * gap + 46} width={w * (0.5 + 0.3 * rnd(seed + i + 19))} height={10} rx={3} fill={INK} opacity={0.16} />
  </g>)}</g>
);

export const PlancheNavigateur: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 12);
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  const flicker = 1 + 0.012 * (rnd(seed) - 0.5) * 2;
  const CUT = 6.0;
  const boil = <filter id="boil" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={Math.floor(seed / 3) % 6} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={5} /></filter>;
  const line = { fill: "none", stroke: INK, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  let body: React.ReactNode;

  if (t < CUT) {
    // ---- l'ordinateur ----
    const push = IN(cl((t - (CUT - 0.45)) / 0.45));
    const s = lerp(1, 3.2, push);
    let qi = 0; while (qi < QUERIES.length - 1 && t >= QUERIES[qi + 1].t) qi++;
    const Q = QUERIES[qi];
    const shown = t >= Q.t + Q.q.length / 24 + 0.12;
    const drop = dropD({ t, cx: 860, cy: 1290, R: 30, vx: 0, vy: 0 });
    const waitU = ((t - 1.0) % 1.3) / 0.35;
    body = (
      <svg width={1080} height={1920}>
        <defs>{boil}<pattern id="hb" patternUnits="userSpaceOnUse" width={10} height={10} patternTransform="rotate(40)"><path d="M0 0V10" stroke={BROWN} strokeWidth={3.5} /></pattern></defs>
        <g transform={`translate(540 860) scale(${s}) translate(-540 -860)`}>
          {/* couleur décalée */}
          <g transform="translate(9 7)">
            <rect x={150} y={600} width={780} height={500} fill={PAPER} />
            <polygon points="110,1120 970,1120 1020,1210 60,1210" fill="url(#hb)" />
          </g>
          {/* écran : interface générique */}
          <rect x={186} y={636} width={708} height={430} fill={PAPER} />
          <rect x={226} y={666} width={628} height={54} rx={27} fill={LIGHT} />
          <circle cx={256} cy={693} r={11} fill="none" stroke={INK} strokeWidth={3} /><line x1={264} y1={701} x2={272} y2={709} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <text x={286} y={703} fontFamily={SANS} fontWeight={500} fontSize={26} fill={INK}>{typed(Q.q, t, Q.t)}{seed % 2 && !shown ? "|" : ""}</text>
          {shown && <Bars x={226} y={760} w={600} n={3} seed={qi * 7} />}
          {/* trait libre */}
          <g filter="url(#boil)">
            <path d="M 150 1100 L 148 602 L 932 598 L 930 1104" {...line} />
            <path d="M 182 1066 L 184 634 L 896 632 L 894 1068 Z" {...line} strokeWidth={3} />
            <path d="M 110 1118 L 972 1122 L 1022 1208 L 58 1212 Z" {...line} />
            <path d="M 440 1166 L 640 1168" {...line} strokeWidth={4} />
          </g>
        </g>
        {/* la goutte attend (ondes discrètes) */}
        {push < 0.2 && <g><path d={drop} fill={BROWN} />
          {t > 1.0 && waitU >= 0 && waitU < 1 && <g stroke={PEN} strokeWidth={4} fill="none" strokeLinecap="round" opacity={1 - waitU}>
            <path d={`M ${905 + 14 * waitU} 1258 Q ${915 + 14 * waitU} 1275 ${905 + 14 * waitU} 1292`} /><path d={`M ${815 - 14 * waitU} 1258 Q ${805 - 14 * waitU} 1275 ${815 - 14 * waitU} 1292`} /></g>}</g>}
      </svg>
    );
  } else {
    // ---- le téléphone ----
    const enter = 1 - OUT(cl((t - CUT) / 0.8));
    const zoom = ez(t, 10.2, 11.6);
    const s = lerp(1, 1.85, zoom) * (1 + 0.3 * enter);
    const cy = lerp(960, 1070, zoom);
    const q = "médecine en anglais";
    const qT = CUT + 0.6;
    const res = t >= qT + q.length / 24 + 0.2;
    const scrollSteps = Math.min(4, Math.max(0, Math.floor((t - 8.3) * 3.2)));
    const scroll = res ? -scrollSteps * 120 + (scrollSteps >= 4 ? 0 : 0) : 0;
    const hl = ez(t, 11.4, 11.9, Easing.bezier(0.4, 0, 0.2, 1));
    const jumpU = (t - 12.2) / 0.5;
    const h = jumpU > 0 && jumpU < 1 ? 90 * 4 * jumpU * (1 - jumpU) : 0;
    const d = dropD({ t, cx: 860, cy: 1560, R: 30, vx: 0, vy: 0, h, lands: [12.7] });
    const joyU = (t - 12.25) / 0.6;
    body = (
      <svg width={1080} height={1920}>
        <defs>{boil}<clipPath id="scr"><rect x={300} y={470} width={480} height={980} rx={30} /></clipPath><clipPath id="list"><rect x={300} y={588} width={480} height={862} /></clipPath><filter id="mk"><feTurbulence type="fractalNoise" baseFrequency="0.04 0.3" seed={2} /><feDisplacementMap in="SourceGraphic" scale={8} /></filter></defs>
        <g transform={`translate(540 ${cy}) scale(${s}) translate(-540 -960)`}>
          <rect x={288} y={440} width={504} height={1040} rx={56} fill={BROWN} opacity={0.9} transform="translate(9 7)" />
          <rect x={300} y={470} width={480} height={980} rx={30} fill={PAPER} />
          <g clipPath="url(#scr)">
            <rect x={322} y={520} width={436} height={50} rx={25} fill={LIGHT} />
            <text x={350} y={554} fontFamily={SANS} fontWeight={500} fontSize={24} fill={INK}>{typed(q, t, qT)}</text>
            {res && <g clipPath="url(#list)"><g transform={`translate(0 ${scroll})`}>
              <Bars x={330} y={610} w={400} n={4} seed={41} gap={120} />
              {/* le résultat qui change tout */}
              <g transform="translate(0 1100)">
                {hl > 0 && <rect x={326} y={-30} width={86 * hl} height={40} fill={MINT} filter="url(#mk)" />}
                <text x={330} y={0} fontFamily={SANS} fontWeight={600} fontSize={26} fill={INK}>IMAT : le concours pour étudier</text>
                <text x={330} y={34} fontFamily={SANS} fontWeight={600} fontSize={26} fill={INK}>la médecine en anglais en Italie</text>
                <rect x={330} y={58} width={380} height={10} rx={3} fill={INK} opacity={0.16} />
                <rect x={330} y={76} width={300} height={10} rx={3} fill={INK} opacity={0.16} />
              </g>
              <Bars x={330} y={1300} w={400} n={2} seed={55} gap={120} />
            </g></g>}
          </g>
          <g filter="url(#boil)">
            <rect x={288} y={440} width={504} height={1040} rx={56} {...line} />
            <path d="M 300 472 Q 296 900 302 1448" {...line} strokeWidth={3} />
            <path d="M 500 462 L 580 462" {...line} strokeWidth={5} />
          </g>
        </g>
        <path d={d} fill={BROWN} />
        {joyU >= 0 && joyU < 1 && <g stroke={PEN} strokeWidth={4} strokeLinecap="round" opacity={1 - cl((joyU - 0.6) / 0.4)}>{[-90, -135, -45].map((deg) => { const a = (deg * Math.PI) / 180, g = Easing.bezier(0.2, 0.9, 0.3, 1)(cl(joyU / 0.45)), r0 = 46 + 10 * g, len = 15 * g + 2, cx = 860, cyy = 1560 - h;
          return <line key={deg} x1={cx + Math.cos(a) * r0} y1={cyy + Math.sin(a) * r0} x2={cx + Math.cos(a) * (r0 + len)} y2={cyy + Math.sin(a) * (r0 + len)} />; })}</g>}
      </svg>
    );
  }
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.08) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.08) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)`, filter: `brightness(${flicker})` }}>{body}</AbsoluteFill>
    </AbsoluteFill>
  );
};
