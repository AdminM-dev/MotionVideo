import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence as Seq, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getLength, getPointAtLength } from "@remotion/paths";
import IT from "./italy.json";
import EU from "./europe.json";
import { SERIF, SANS, HAND } from "./fonts";

/* ---------- charte ---------- */
const INK = "#2A2A27", PAPER = "#FDFCFB", PEN = "#22398C", MINT = "#BFE0D6", BROWN = "#3B1F1A", MUTED = "#8E8B84", TONE = "#EFEDE8";
const OUT = Easing.bezier(0.16, 1, 0.3, 1), INOUT = Easing.bezier(0.65, 0, 0.35, 1), EXPO = Easing.bezier(0.87, 0, 0.13, 1);
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FPS = 30, sec = (t: number) => Math.round(t * FPS);
const ez = (f: number, a: number, b: number, x: number, y: number, e = OUT) => interpolate(f, [a, b], [x, y], { ...C, easing: e });
const GRID = "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)";

/* un trait qui se dessine (t0..t1 en secondes locales) */
const Draw: React.FC<{ d: string; f: number; t0: number; t1: number; color?: string; w?: number; undo?: [number, number]; dash?: string; e?: (n: number) => number }> =
  ({ d, f, t0, t1, color = INK, w = 5, undo, dash, e = INOUT }) => {
    const L = getLength(d);
    let off = ez(f, sec(t0), sec(t1), L, 0, e);
    if (undo) off = off + ez(f, sec(undo[0]), sec(undo[1]), 0, -L, INOUT);
    return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={off} opacity={f >= sec(t0) ? 1 : 0} />;
  };

/* pointillé qui avance : on dessine un trait plein masqué par un pointillé */
let MID = 0;
const DotPath: React.FC<{ d: string; f: number; t0: number; t1: number; color?: string; w?: number; gap?: number }> = ({ d, f, t0, t1, color = PEN, w = 7, gap = 18 }) => {
  const id = React.useMemo(() => "m" + (MID++), []);
  const L = getLength(d);
  return (
    <g>
      <defs><mask id={id} maskUnits="userSpaceOnUse"><path d={d} fill="none" stroke="#fff" strokeWidth={w * 3} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={ez(f, sec(t0), sec(t1), L, 0, INOUT)} /></mask></defs>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={`0.1 ${gap}`} mask={`url(#${id})`} />
    </g>
  );
};

const Hand: React.FC<{ f: number; t0: number; t1: number; x: number; y: number; size?: number; rot?: number; color?: string; children: React.ReactNode }> =
  ({ f, t0, t1, x, y, size = 50, rot = -6, color = PEN, children }) => (
    <div style={{ position: "absolute", left: x, top: y, font: `400 ${size}px/1 ${HAND}`, color, rotate: `${rot}deg`, whiteSpace: "nowrap",
      clipPath: `inset(-30px ${ez(f, sec(t0), sec(t1), 100, 0, Easing.linear)}% -30px -30px)` }}>{children}</div>
  );

const Paper: React.FC<{ grid?: boolean; children?: React.ReactNode; bg?: string }> = ({ grid = true, children, bg = PAPER }) => (
  <AbsoluteFill style={{ background: bg }}>{grid && <AbsoluteFill style={{ backgroundImage: GRID, backgroundSize: "60px 60px" }} />}{children}</AbsoluteFill>
);

/* légère respiration de caméra commune à tous les plans */
const Cam: React.FC<{ f: number; dur: number; from?: number; to?: number; ox?: string; children: React.ReactNode }> = ({ f, dur, from = 1, to = 1.045, ox = "50% 50%", children }) => (
  <AbsoluteFill style={{ scale: `${interpolate(f, [0, dur], [from, to], C)}`, transformOrigin: ox }}>{children}</AbsoluteFill>
);

/* ================= S1 / S5 · le stéthoscope ================= */
const STETHO = [
  "M 850 230 C 850 330, 905 400, 960 440",
  "M 1070 230 C 1070 330, 1015 400, 960 440",
  "M 960 440 C 960 560, 1130 590, 1130 700 C 1130 800, 1040 840, 985 806",
];
const Stetho: React.FC<{ erase?: boolean }> = ({ erase }) => {
  const f = useCurrentFrame();
  const col = erase ? interpolate(f, [sec(0.4), sec(2.2)], [0, 1], C) : 0;
  const ink = col > 0 ? `rgb(${42 + (142 - 42) * col},${42 + (139 - 42) * col},${39 + (132 - 39) * col})` : INK;
  const u = erase ? ([1.4, 3.4] as [number, number]) : undefined;
  return (
    <Paper>
      <Cam f={f} dur={sec(3.5)} from={erase ? 1.06 : 1} to={erase ? 1 : 1.06}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {STETHO.map((d, i) => <Draw key={i} d={d} f={f} t0={erase ? -1 : 0.1 + i * 0.35} t1={erase ? -0.5 : 1.2 + i * 0.4} color={ink} w={9} undo={u} />)}
          {[850, 1070].map((x, i) => <circle key={x} cx={x} cy={222} r={14} fill={ink} opacity={erase ? 1 - ez(f, sec(1.4), sec(2.4), 0, 1) : ez(f, sec(0.3 + i * 0.3), sec(0.6 + i * 0.3), 0, 1)} />)}
          <g opacity={erase ? 1 - ez(f, sec(2.6), sec(3.3), 0, 1) : 1} transform={`translate(950 790) scale(${erase ? 1 : spring({ frame: f - sec(1.9), fps: FPS, config: { damping: 11, stiffness: 140 } })})`}>
            <circle r={54} fill={PAPER} stroke={ink} strokeWidth={9} />
            <circle r={30} fill={erase ? TONE : MINT} />
          </g>
        </svg>
      </Cam>
    </Paper>
  );
};

/* ================= S2-S3 · le plan simple, puis le tampon ================= */
const Plan: React.FC = () => {
  const f = useCurrentFrame();
  const items: [string, number][] = [["Bac S", 1.45], ["Parcoursup", 2.3], ["Première année", 3.1]];
  const stamp = spring({ frame: f - sec(6.4), fps: FPS, config: { damping: 9, stiffness: 220, mass: 0.7 } });
  const shake = f >= sec(6.4) && f < sec(6.75) ? Math.sin(f * 2.3) * 6 * (1 - (f - sec(6.4)) / sec(0.35)) : 0;
  return (
    <Paper>
      <AbsoluteFill style={{ translate: `${shake}px ${shake * 0.6}px` }}>
        {items.map(([t, at], i) => {
          const y = 300 + i * 180;
          return (
            <div key={t}>
              <div style={{ position: "absolute", left: 540, top: y, width: 120, height: 120, background: i === 2 && f > sec(4.6) ? TONE : PAPER, outline: `6px solid ${INK}`, outlineOffset: -6,
                scale: `${ez(f, sec(at - 0.9), sec(at - 0.55), 0.6, 1)}`, opacity: ez(f, sec(at - 0.9), sec(at - 0.6), 0, 1) }} />
              <div style={{ position: "absolute", left: 720, top: y + 18, font: `400 92px/1 ${SERIF}`, letterSpacing: "-0.02em", color: i === 2 && f > sec(6.4) ? MUTED : INK,
                opacity: ez(f, sec(at - 0.8), sec(at - 0.45), 0, 1), translate: `${ez(f, sec(at - 0.8), sec(at - 0.3), -24, 0)}px 0px` }}>{t}</div>
              <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
                <Draw d={`M ${560} ${y + 64} L ${592} ${y + 96} L ${648} ${y + 22}`} f={f} t0={at} t1={at + 0.28} color={PEN} w={11} e={OUT} />
              </svg>
            </div>
          );
        })}
        {/* le tampon tombe sur la troisième case */}
        <div style={{ position: "absolute", left: 660, top: 610, padding: "18px 40px", border: `10px solid ${BROWN}`, color: BROWN, font: `400 120px/1 ${SERIF}`, letterSpacing: "0.04em",
          rotate: "-9deg", scale: `${interpolate(stamp, [0, 1], [2.2, 1])}`, opacity: f >= sec(6.4) ? Math.min(1, stamp * 1.6) : 0, background: "rgba(253,252,251,.75)" }}>AJOURNÉE</div>
      </AbsoluteFill>
    </Paper>
  );
};

/* ================= S4 · d'autres options : la Roumanie ================= */
const Options: React.FC = () => {
  const f = useCurrentFrame();
  const [px, py] = EU.paris as [number, number], [bx, by] = EU.buc as [number, number];
  const camX = ez(f, sec(2.6), sec(4.6), 0, -260, INOUT);
  const arc = `M ${px} ${py} C ${px + 300} ${py - 260}, ${bx - 300} ${by - 300}, ${bx} ${by}`;
  return (
    <Paper grid={false}>
      <AbsoluteFill style={{ translate: `${camX}px 0px`, scale: `${ez(f, 0, sec(8.5), 1.08, 1.0, Easing.linear)}` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {EU.others.map((d: string, i: number) => <path key={i} d={d} fill="none" stroke={INK} strokeOpacity={0.22 * ez(f, sec(0.2), sec(1.4), 0, 1)} strokeWidth={1.8} />)}
          <path d={EU.france} fill={TONE} stroke={INK} strokeWidth={3} opacity={ez(f, 0, sec(0.8), 0, 1)} />
          <path d={EU.romania} fill={f > sec(3.4) ? "#E6E2DA" : PAPER} stroke={INK} strokeWidth={3} opacity={ez(f, sec(2.6), sec(3.4), 0, 1)} />
          <DotPath d={arc} f={f} t0={1.6} t1={3.6} color={PEN} w={8} gap={20} />
          <circle cx={px} cy={py} r={13} fill={INK} opacity={ez(f, sec(0.4), sec(0.8), 0, 1)} />
          <circle cx={bx} cy={by} r={13} fill={INK} opacity={ez(f, sec(3.4), sec(3.7), 0, 1)} />
        </svg>
        <Hand f={f} t0={5.0} t1={5.6} x={bx - 330} y={by - 330} size={56} rot={-8}>compliqué</Hand>
        <Hand f={f} t0={6.3} t1={6.8} x={bx + 60} y={by - 210} size={56} rot={5}>trop loin</Hand>
        <Hand f={f} t0={7.2} t1={7.7} x={bx - 110} y={by + 70} size={56} rot={-4}>trop cher</Hand>
      </AbsoluteFill>
    </Paper>
  );
};

/* ================= S6 · la licence : chaque jour, l'échec ================= */
const Days: React.FC = () => {
  const f = useCurrentFrame();
  const cols = 22, rows = 9, x0 = 300, y0 = 240;
  return (
    <Paper>
      <Cam f={f} dur={sec(4)} from={1.0} to={1.12} ox="50% 45%">
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: cols * rows }, (_, i) => {
            const c = i % cols, r = Math.floor(i / cols), x = x0 + c * 60, y = y0 + r * 60;
            const t = 0.6 + i * 0.012;
            const o = ez(f, sec(t), sec(t) + 3, 0, 1);
            return <path key={i} d={`M ${x + 16} ${y + 16} L ${x + 44} ${y + 44} M ${x + 44} ${y + 16} L ${x + 16} ${y + 44}`} stroke={MUTED} strokeWidth={4} strokeLinecap="round" opacity={o} />;
          })}
        </svg>
      </Cam>
    </Paper>
  );
};

/* ================= S7 · dépression, retour à la case départ ================= */
const Depart: React.FC = () => {
  const f = useCurrentFrame();
  const rise = ez(f, 0, sec(1.6), 0, 1, INOUT);
  const back = ez(f, sec(3.4), sec(5.2), 0, 1, INOUT);
  const path = "M 1500 560 C 1300 420, 1100 700, 900 560 S 560 420, 420 560";
  const L = getLength(path);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ background: BROWN, clipPath: `inset(${(1 - rise) * 100}% 0 0 0)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={path} fill="none" stroke="#EFE7E2" strokeOpacity={0.35} strokeWidth={6} strokeDasharray="0.1 18" strokeLinecap="round" opacity={ez(f, sec(2.6), sec(3.2), 0, 1)} />
        <rect x={330} y={470} width={180} height={180} fill="none" stroke="#EFE7E2" strokeWidth={6} opacity={ez(f, sec(2.6), sec(3.2), 0, 1)} />
        {(() => { const p = f >= sec(2.6) ? back : 0; const q = getPointAtLength(path, p * L); return <circle cx={q.x} cy={q.y} r={20} fill={MINT} opacity={ez(f, sec(2.8), sec(3.1), 0, 1)} />; })()}
      </svg>
      <div style={{ position: "absolute", left: 340, top: 690, font: `400 46px/1 ${SERIF}`, color: "#EFE7E2", opacity: ez(f, sec(4.6), sec(5.2), 0, 1) }}>Départ</div>
    </AbsoluteFill>
  );
};
/* ================= S8 · l'entrepôt : les cartons s'empilent ================= */
const Box: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 90 }) => {
  const h = s * 0.5;
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M 0 ${h} L ${s} 0 L ${2 * s} ${h} L ${s} ${2 * h} Z`} fill="#E9E3D8" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M 0 ${h} L ${s} ${2 * h} L ${s} ${2 * h + s} L 0 ${h + s} Z`} fill="#DED6C8" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M ${2 * s} ${h} L ${s} ${2 * h} L ${s} ${2 * h + s} L ${2 * s} ${h + s} Z`} fill="#CFC5B4" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M ${s * 0.5} ${h * 0.5} L ${s * 1.5} ${h * 1.5}`} stroke={BROWN} strokeOpacity={0.5} strokeWidth={6} />
  </g>;
};
const Warehouse: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // vagues d'empilement calées sur « deux mois… 5… 10… 18 »
  const waves = [0.4, 4.9, 5.9, 6.7, 7.5];
  const rowsPerWave = [1, 1, 1, 2, 2];
  let boxes: { x: number; y: number; t: number }[] = [];
  let row = 0;
  waves.forEach((w, wi) => { for (let r = 0; r < rowsPerWave[wi]; r++, row++) { for (let c = 0; c < 6; c++) boxes.push({ x: 360 + c * 180 + (row % 2) * 90, y: 820 - row * 135, t: w + c * 0.05 + r * 0.12 }); } });
  const camY = ez(f, sec(4.8), sec(8.2), 0, 220, INOUT);
  return (
    <Paper>
      <AbsoluteFill style={{ translate: `0px ${camY}px` }}>
        <svg width={1920} height={1600} style={{ position: "absolute", left: 0, top: -400 }} viewBox="0 -400 1920 1600">
          {boxes.map((b, i) => {
            const s = spring({ frame: f - sec(b.t), fps, config: { damping: 13, stiffness: 180 } });
            return <g key={i} opacity={f >= sec(b.t) ? 1 : 0} transform={`translate(0 ${(1 - s) * -160})`}><Box x={b.x} y={b.y} /></g>;
          })}
        </svg>
      </AbsoluteFill>
      <Hand f={f} t0={3.0} t1={3.8} x={1300} y={170} size={54} rot={-5}>préparatrice de commandes</Hand>
    </Paper>
  );
};

/* ================= S9 · dans 6 ans : ici, ou un diplôme ================= */
const Fork: React.FC = () => {
  const f = useCurrentFrame();
  const G = 60;
  const up = `M ${4 * G} ${9 * G} H ${12 * G - 30} Q ${12 * G} ${9 * G} ${12 * G} ${9 * G - 30} V ${5 * G + 30} Q ${12 * G} ${5 * G} ${12 * G + 30} ${5 * G} H ${18 * G}`;
  const dn = `M ${12 * G} ${9 * G} V ${13 * G - 30} Q ${12 * G} ${13 * G} ${12 * G + 30} ${13 * G} H ${18 * G}`;
  const pick = ez(f, sec(4.1), sec(4.6), 0, 1, EXPO);
  return (
    <Paper>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Draw d={up} f={f} t0={0.6} t1={1.6} color={MUTED} w={6} />
        <Draw d={dn} f={f} t0={1.2} t1={2.0} color={INK} w={6} />
        <circle cx={12 * G} cy={9 * G} r={13} fill={PAPER} stroke={INK} strokeWidth={6} opacity={ez(f, sec(1.1), sec(1.3), 0, 1)} />
        {/* ici : une pile de cartons, grise */}
        <g opacity={ez(f, sec(1.8), sec(2.3), 0, 1) * (1 - pick * 0.55)} transform={`translate(${18.3 * G} ${3.2 * G}) scale(.62)`}>
          <Box x={0} y={60} /><Box x={180} y={60} /><Box x={90} y={-75} />
        </g>
        {/* ou : le diplôme */}
        <g transform={`translate(${18.6 * G} ${11.6 * G})`} opacity={ez(f, sec(3.9), sec(4.3), 0, 1)}>
          <rect x={0} y={0} width={300} height={170} fill={pick > 0.5 ? MINT : PAPER} stroke={INK} strokeWidth={5} />
          <path d="M 40 54 H 260 M 40 90 H 220 M 40 126 H 180" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <circle cx={250} cy={130} r={26} fill={BROWN} />
          <path d="M 236 150 L 230 190 L 250 178 L 270 190 L 264 150" fill={BROWN} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 4 * G, top: 2 * G, font: `400 120px/1 ${SERIF}`, letterSpacing: "-0.03em", color: INK, opacity: ez(f, sec(1.1), sec(1.5), 0, 1), translate: `0px ${ez(f, sec(1.1), sec(1.7), 30, 0)}px` }}>Dans 6 ans ?</div>
    </Paper>
  );
};

/* ================= S10 / S18 · Médecine ou rien ================= */
const Signature: React.FC<{ words: [string, number][]; lead?: string; final?: boolean }> = ({ words, lead, final }) => {
  const f = useCurrentFrame();
  return (
    <Paper grid={!final} bg={final ? INK : PAPER}>
      <div style={{ position: "absolute", left: 160, top: 360, width: 1700 }}>
        {lead && <div style={{ font: `400 52px/1 ${SERIF}`, color: final ? "#BDB9B1" : MUTED, marginBottom: 36, opacity: ez(f, 0, sec(0.6), 0, 1) }}>{lead}</div>}
        <div style={{ font: `400 200px/0.95 ${SERIF}`, letterSpacing: "-0.04em", color: final ? PAPER : INK }}>
          {words.map(([w, t], i) => (
            <span key={i} style={{ display: "inline-block", marginRight: "0.22em", opacity: ez(f, sec(t), sec(t) + 6, 0, 1), translate: `0px ${ez(f, sec(t), sec(t) + 12, 60, 0)}px` }}>
              {w === "rien." ? <span style={{ position: "relative", display: "inline-block" }}>
                <span style={{ position: "absolute", left: "-0.06em", right: "-0.08em", top: "54%", height: "40%", background: MINT, transformOrigin: "left", scale: `${ez(f, sec(t) + 6, sec(t) + 20, 0, 1, INOUT)} 1`, rotate: "-1.2deg", opacity: final ? 0.9 : 1 }} />
                <span style={{ position: "relative", color: final ? INK : INK, mixBlendMode: "normal" }}>{final ? <span style={{ color: PAPER }}>rien.</span> : "rien."}</span></span> : w}
            </span>
          ))}
        </div>
      </div>
    </Paper>
  );
};

/* ================= S11 · l'Italie, et surtout l'IMAT ================= */
const Italy: React.FC = () => {
  const f = useCurrentFrame();
  const LANDS: string[] = [...IT.neigh, IT.d];
  const COAST = getLength(IT.d);
  const imat = ez(f, sec(6.2), sec(6.6), 0, 1, EXPO);
  return (
    <Paper grid={false}>
      <Cam f={f} dur={sec(6.8)} from={1.12} to={1.0} ox="72% 50%">
        <svg width={1000} height={1080} viewBox="-60 -40 1000 1080" style={{ position: "absolute", left: 920, top: 0 }}>
          <defs><clipPath id="itx"><path d={IT.d} /></clipPath></defs>
          {Array.from({ length: 13 }, (_, i) => 13 - i).map((k) => (
            <g key={k} opacity={ez(f, sec(1.3) + k * 4, sec(1.9) + k * 4, 0, 1)}>
              {LANDS.map((d, j) => <path key={"i" + j} d={d} fill="none" stroke={INK} strokeOpacity={0.05 + (14 - k) * 0.012} strokeWidth={k * 15} strokeLinejoin="round" />)}
              {LANDS.map((d, j) => <path key={"p" + j} d={d} fill="none" stroke={PAPER} strokeWidth={k * 15 - 3.2} strokeLinejoin="round" />)}
            </g>
          ))}
          {IT.neigh.map((d: string, j: number) => <path key={j} d={d} fill={PAPER} stroke={INK} strokeOpacity={0.4} strokeWidth={1.6} opacity={ez(f, sec(1.2), sec(2), 0, 1)} />)}
          <path d={IT.d} fill={PAPER} />
          <path d={IT.d} fill="none" stroke={MINT} strokeWidth={34} clipPath="url(#itx)" strokeDasharray={COAST} strokeDashoffset={ez(f, sec(2.2), sec(3.6), COAST, 0, INOUT)} />
          <path d={IT.d} fill="none" stroke={INK} strokeWidth={2.8} strokeDasharray={COAST} strokeDashoffset={ez(f, sec(1.0), sec(2.6), COAST, 0, INOUT)} />
        </svg>
      </Cam>
      <div style={{ position: "absolute", left: 150, top: 380, font: `400 260px/0.9 ${SERIF}`, letterSpacing: "-0.04em", color: INK, opacity: imat, scale: `${interpolate(imat, [0, 1], [1.25, 1])}`, transformOrigin: "left center" }}>
        <span style={{ position: "relative", display: "inline-block" }}>
          <span style={{ position: "absolute", left: "-0.04em", right: "-0.06em", top: "56%", height: "38%", background: MINT, transformOrigin: "left", scale: `${ez(f, sec(6.5), sec(6.8), 0, 1, INOUT)} 1`, rotate: "-1.2deg" }} />
          <span style={{ position: "relative" }}>IMAT</span>
        </span>
      </div>
    </Paper>
  );
};

/* ================= S12 · des mois de préparation ================= */
const Months: React.FC = () => {
  const f = useCurrentFrame();
  const n = 12;
  return (
    <Paper>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: n }, (_, i) => {
          const x = 240 + (i % 6) * 240, y = 300 + Math.floor(i / 6) * 260, t = 1.2 + i * 0.14;
          return <g key={i}>
            <rect x={x} y={y} width={180} height={180} fill={f > sec(t + 0.2) ? MINT : PAPER} stroke={INK} strokeWidth={5} opacity={ez(f, sec(0.2 + i * 0.04), sec(0.5 + i * 0.04), 0, 1)} />
            <Draw d={`M ${x + 46} ${y + 96} L ${x + 80} ${y + 130} L ${x + 138} ${y + 52}`} f={f} t0={t} t1={t + 0.2} color={PEN} w={12} e={OUT} />
          </g>;
        })}
      </svg>
    </Paper>
  );
};

/* ================= S13 · le jour J : la grille de réponses ================= */
const Sheet: React.FC = () => {
  const f = useCurrentFrame();
  const rows = 20, cols = 3, letters = "ABCDE";
  const ans = (i: number) => (i * 7 + 3) % 5;
  return (
    <Paper grid={false} bg="#F6F4EF">
      <Cam f={f} dur={sec(3.9)} from={1.0} to={1.18} ox="30% 30%">
        <div style={{ position: "absolute", left: 360, top: 70, width: 1200, height: 940, background: PAPER, outline: `3px solid ${INK}` }} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: rows * cols }, (_, i) => {
            const c = Math.floor(i / rows), r = i % rows, x0 = 430 + c * 380, y = 120 + r * 44;
            const t = 0.5 + i * 0.045;
            return <g key={i}>
              <text x={x0} y={y + 8} fontFamily={SANS} fontSize={20} fill={MUTED}>{i + 1}</text>
              {letters.split("").map((L, k) => {
                const cx = x0 + 60 + k * 52;
                const filled = k === ans(i) && f >= sec(t);
                return <circle key={k} cx={cx} cy={y} r={14} fill={filled ? PEN : "none"} stroke={INK} strokeOpacity={0.55} strokeWidth={2.2} />;
              })}
            </g>;
          })}
        </svg>
      </Cam>
    </Paper>
  );
};

/* ================= S14-S15 · l'attente, la porte, la nouvelle vie ================= */
const Door: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 0.6 + 0.4 * Math.sin(f / 9);
  const open = ez(f, sec(2.4), sec(6.4), 0, 1, INOUT);
  const fill = ez(f, sec(6.7), sec(7.5), 0, 1, EXPO);
  const LANDS: string[] = [...IT.neigh, IT.d];
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {/* l'attente : un seul point qui respire */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 1 - ez(f, sec(1.6), sec(2.1), 0, 1) }}>
        <circle cx={960} cy={540} r={16} fill={INK} opacity={pulse} />
      </svg>
      {/* la porte se dessine puis s'ouvre ; derrière, le vert */}
      <div style={{ position: "absolute", left: 810, top: 260, width: 300, height: 520, perspective: 1600, opacity: ez(f, sec(1.7), sec(2.2), 0, 1) }}>
        <div style={{ position: "absolute", inset: 0, background: MINT }} />
        <div style={{ position: "absolute", inset: 0, background: BROWN, transformOrigin: "left center", rotate: `0 1 0 ${-open * 105}deg` }} />
        <div style={{ position: "absolute", inset: -8, outline: `8px solid ${INK}`, outlineOffset: -8 }} />
      </div>
      {/* le vert envahit l'écran depuis la porte */}
      <AbsoluteFill style={{ background: MINT, clipPath: `inset(${interpolate(fill, [0, 1], [260, 0])}px ${interpolate(fill, [0, 1], [810, 0])}px ${interpolate(fill, [0, 1], [300, 0])}px ${interpolate(fill, [0, 1], [810, 0])}px)`, opacity: f >= sec(6.7) ? 1 : 0 }} />
      {/* la nouvelle vie : la carte, et le chemin qui arrive en Italie */}
      {f >= sec(7.6) && (
        <AbsoluteFill style={{ background: PAPER, clipPath: `circle(${ez(f, sec(7.6), sec(8.6), 0, 1400, EXPO)}px at 960px 540px)` }}>
          <svg width={1000} height={1080} viewBox="-60 -40 1000 1080" style={{ position: "absolute", left: 920, top: 0 }}>
            {Array.from({ length: 10 }, (_, i) => 10 - i).map((k) => (
              <g key={k}>
                {LANDS.map((d, j) => <path key={"i" + j} d={d} fill="none" stroke={INK} strokeOpacity={0.05 + (11 - k) * 0.012} strokeWidth={k * 15} strokeLinejoin="round" />)}
                {LANDS.map((d, j) => <path key={"p" + j} d={d} fill="none" stroke={PAPER} strokeWidth={k * 15 - 3.2} strokeLinejoin="round" />)}
              </g>
            ))}
            {IT.neigh.map((d: string, j: number) => <path key={j} d={d} fill={PAPER} stroke={INK} strokeOpacity={0.4} strokeWidth={1.6} />)}
            <path d={IT.d} fill={MINT} fillOpacity={0.35} stroke={INK} strokeWidth={2.8} />
          </svg>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <DotPath d="M -40 380 C 300 300, 600 520, 980 420 S 1260 360, 1330 560" f={f} t0={8.0} t1={9.6} color={PEN} w={9} gap={22} />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ================= S16-S17 · Plan M, pour ceux qui cherchent ================= */
const PlanM: React.FC = () => {
  const f = useCurrentFrame();
  const paths = [
    "M -60 140 C 300 160, 600 380, 900 520", "M -60 980 C 300 900, 640 700, 900 600", "M 1980 120 C 1600 200, 1300 380, 1080 520",
    "M 1980 960 C 1640 900, 1340 720, 1080 600", "M 960 -60 C 980 200, 940 330, 970 470", "M 600 1140 C 700 900, 860 760, 930 640",
  ];
  return (
    <Paper>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {paths.map((d, i) => <DotPath key={i} d={d} f={f} t0={2.6 + i * 0.18} t1={4.6 + i * 0.18} color={i % 2 ? PEN : MUTED} w={7} gap={20} />)}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", font: `400 210px/1 ${SERIF}`, letterSpacing: "-0.03em", color: INK,
        clipPath: `inset(-40px ${ez(f, sec(0.9), sec(1.9), 100, 0, Easing.linear)}% -40px -40px)` }}>
        <span style={{ background: PAPER, padding: "0 30px" }}>Plan M<span style={{ color: BROWN }}>.</span></span>
      </div>
    </Paper>
  );
};

/* ================= sous-titres courts ================= */
const CAP: [number, string][] = [
  [0.0, "J’ai grandi avec"], [0.9, "une obsession :"], [1.9, "devenir médecin."], [3.4, "Le plan était simple."], [4.8, "Bac S, Parcoursup,"], [6.4, "première année de médecine."],
  [7.95, "Et puis les résultats"], [8.6, "sont tombés."], [9.8, "Ajournée."], [11.1, "J’ai commencé à chercher"], [11.9, "d’autres options."], [13.2, "Ce que je trouvais,"],
  [14.2, "c’était la Roumanie."], [16.0, "Ça me paraissait compliqué,"], [17.5, "trop loin,"], [18.35, "trop cher."], [19.6, "Alors je me suis faite"], [20.4, "à l’idée d’abandonner mon rêve."],
  [21.75, "Je deviendrai jamais médecin."], [23.4, "Comme beaucoup,"], [23.9, "j’ai signé en licence."], [25.0, "Mais chaque jour"], [25.6, "me rappelait l’échec."], [27.4, "Dépression."],
  [28.4, "J’ai quitté la fac."], [30.1, "Je suis rentrée chez mes parents."], [31.7, "Retour à la case départ."], [34.3, "En été, j’ai accepté"], [35.5, "une mission d’intérim."],
  [37.2, "Préparatrice de commandes."], [39.0, "Deux mois sont devenus 5,"], [40.7, "puis 10, puis 18."], [42.6, "C’est là que je me suis dit :"], [43.7, "dans 6 ans,"],
  [44.6, "je peux être encore pointée ici"], [46.6, "ou obtenir un diplôme."], [48.1, "Le soir même,"], [49.1, "je décide de revenir à mon plan de base."], [50.8, "Ce sera médecine ou rien."],
  [52.6, "Je reprends les recherches."], [53.8, "Donc, sur l’Italie."], [54.5, "Les écoles privées, publiques,"], [56.5, "les bourses."], [57.3, "Mais surtout,"], [58.1, "le concours de l’IMAT."],
  [59.3, "Je décide de le passer."], [60.45, "Je le prépare pendant des mois."], [62.7, "Le jour de l’examen,"], [63.8, "j’étais prête."], [64.8, "J’y ai donné tout ce que je pouvais."],
  [66.6, "Puis j’ai attendu."], [68.35, "Puis c’est arrivé."], [70.2, ""], [73.25, "Je l’ai fait."], [74.6, "J’ai commencé une nouvelle vie."], [76.9, "Et puis j’ai décidé"], [77.8, "de créer Plan M."],
  [79.35, "Pour ceux qui cherchent une alternative"], [81.0, "pour réaliser un rêve qui ne les lâche pas."], [82.45, "Faire médecine ou rien."],
];
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let i = -1; for (let k = 0; k < CAP.length; k++) if (CAP[k][0] <= t) i = k;
  if (i < 0 || !CAP[i][1]) return null;
  const local = f - sec(CAP[i][0]);
  const dark = (t >= 27.35 && t < 34.2) || t >= 82.45;
  return (
    <div style={{ position: "absolute", left: "50%", bottom: 60, translate: `-50% ${interpolate(local, [0, 5], [10, 0], C)}px`, opacity: interpolate(local, [0, 4], [0, 1], C),
      font: `500 36px/1.25 ${SANS}`, color: dark ? INK : PAPER, background: dark ? "#EFE7E2" : INK, padding: "10px 22px", whiteSpace: "nowrap", zIndex: 30 }}>{CAP[i][1]}</div>
  );
};

/* ================= montage ================= */
const CUTS: [number, number, React.FC][] = [
  [0, 3.4, () => <Stetho />],
  [3.4, 11.1, () => <Plan />],
  [11.1, 19.6, () => <Options />],
  [19.6, 23.4, () => <Stetho erase />],
  [23.4, 27.35, () => <Days />],
  [27.35, 34.2, () => <Depart />],
  [34.2, 42.5, () => <Warehouse />],
  [42.5, 48.0, () => <Fork />],
  [48.0, 52.55, () => <Signature lead="Le soir même…" words={[["Médecine", 3.08], ["ou", 3.68], ["rien.", 3.92]]} />],
  [52.55, 59.25, () => <Italy />],
  [59.25, 62.7, () => <Months />],
  [62.7, 66.6, () => <Sheet />],
  [66.6, 76.9, () => <Door />],
  [76.9, 82.45, () => <PlanM />],
  [82.45, 85.3, () => <Signature final words={[["Médecine", 1.3], ["ou", 1.89], ["rien.", 2.2]]} />],
];

export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Audio src={staticFile("voix.mp3")} />
    {CUTS.map(([a, b, S], i) => (
      <Seq key={i} from={sec(a)} durationInFrames={sec(b) - sec(a)}><S /></Seq>
    ))}
    <Captions />
  </AbsoluteFill>
);
