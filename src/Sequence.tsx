import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { getLength } from "@remotion/paths";
import M from "./italy.json";
import { SERIF, SANS, MONO, HAND } from "./fonts";

const INK = "#2A2A27", PAPER = "#FDFCFB", PEN = "#22398C", MINT = "#BFE0D6", MUTED = "#8E8B84", TONE = "#EFEDE8";
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const EXPO = Easing.bezier(0.87, 0, 0.13, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number, from: number, to: number, e = OUT) => interpolate(f, [a, b], [from, to], { ...clamp, easing: e });

const COAST = getLength(M.d);
const LANDS: string[] = [...M.neigh, M.d];
const P = M.pts as Record<string, [number, number]>;
const ORDER = ["Turin", "Milan", "Pavie", "Padoue", "Parme", "Bologne", "Florence", "Ancône", "Rome", "Naples", "Bari", "Cagliari", "Messine", "Catane"];
const LABELS: Record<string, [number, number, "start" | "end"]> = {
  Milan: [18, -14, "start"], Turin: [-18, 6, "end"], Bologne: [18, 4, "start"], Rome: [-26, 34, "end"], Naples: [-20, 10, "end"],
  Bari: [18, -8, "start"], Cagliari: [-20, 6, "end"], Catane: [-20, 8, "end"], Padoue: [16, 30, "start"], Florence: [-18, 26, "end"],
};
// carte : svg posé à x=920, viewBox décalé de (-60,-40)
const MAPX = 920 + 60, MAPY = 40;
const ROME = { x: MAPX + P.Rome[0], y: MAPY + P.Rome[1] };
const G = 60, NODE = { x: 10 * G, y: 8.5 * G };

const GRID = "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)";

const Word: React.FC<{ f: number; at: number; children: React.ReactNode }> = ({ f, at, children }) => (
  <span style={{ display: "inline-block", opacity: ease(f, at, at + 14, 0, 1), translate: `0px ${ease(f, at, at + 22, 34, 0)}px`, marginRight: "0.24em" }}>{children}</span>
);

const Sub: React.FC<{ f: number }> = ({ f }) => {
  const L: [number, number, string][] = [
    [6, 150, "Et si je te disais qu’il existe une porte vers médecine dont presque personne ne parle en France ?"],
    [168, 330, "En 2026, elles étaient 17 à proposer médecine en anglais, du Piémont à la Sicile."],
    [400, 660, "En Italie, médecine existe en italien et en anglais : deux cursus, avec deux voies d’accès."],
  ];
  const c = L.find(([a, b]) => f >= a && f < b); if (!c) return null; const [a, b, t] = c;
  return <div style={{ position: "absolute", left: "50%", bottom: 54, translate: "-50% 0", font: `500 32px/1.3 ${SANS}`, color: "#fff", background: INK, padding: "12px 26px", whiteSpace: "nowrap",
    opacity: interpolate(f, [a, a + 8, b - 6, b], [0, 1, 1, b === 660 ? 1 : 0], clamp), zIndex: 20 }}>{t}</div>;
};

export const Sequence: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ---------- T1 · le surligneur devient volet (frames 112-168) ---------- */
  // le surligneur de « porte » occupe ~ (500..660, 196..228) à l'écran ; il grandit jusqu'à couvrir l'écran puis sort par la droite
  const grow = ease(f, 112, 140, 0, 1, EXPO);
  const exit = ease(f, 146, 172, 0, 1, EXPO);
  const wipe = {
    left: interpolate(grow, [0, 1], [995, -40]) + exit * 1960,
    top: interpolate(grow, [0, 1], [262, -40]),
    width: interpolate(grow, [0, 1], [327, 2000]),
    height: interpolate(grow, [0, 1], [60, 1160]),
  };

  /* ---------- carte (168-340) ---------- */
  const coastDraw = ease(f, 168, 222, COAST, 0, INOUT);
  const brush = ease(f, 212, 262, COAST, 0, INOUT);
  const count = Math.round(ease(f, 262, 300, 0, 17));

  /* ---------- T2 · zoom dans Rome, le point devient le nœud (338-400) ---------- */
  const z = ease(f, 338, 392, 0, 1, EXPO);
  const zoom = interpolate(z, [0, 1], [1, 9]);
  const mapFade = ease(f, 360, 392, 1, 0, Easing.linear);
  const nodeT = ease(f, 352, 396, 0, 1, EXPO);
  const node = { x: interpolate(nodeT, [0, 1], [ROME.x, NODE.x]), y: interpolate(nodeT, [0, 1], [ROME.y, NODE.y]) };
  const gridIn = ease(f, 370, 400, 0, 1, Easing.linear);

  /* ---------- diagramme (396-660) ---------- */
  const B1 = getLength(`M ${7 * G} ${8.5 * G} H ${10 * G - 30} Q ${10 * G} ${8.5 * G} ${10 * G} ${8.5 * G - 30} V ${5.5 * G + 30} Q ${10 * G} ${5.5 * G} ${10 * G + 30} ${5.5 * G} H ${13 * G}`);
  const B2 = getLength(`M ${10 * G} ${8.5 * G} V ${11.5 * G - 30} Q ${10 * G} ${11.5 * G} ${10 * G + 30} ${11.5 * G} H ${13 * G}`);

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {/* quadrillage : accroche, puis diagramme */}
      <AbsoluteFill style={{ backgroundImage: GRID, backgroundSize: "60px 60px", opacity: f < 168 ? 1 : gridIn }} />

      {/* ===== A · accroche ===== */}
      {f < 172 && (
        <div style={{ position: "absolute", left: 150, top: 120, width: 1700 }}>
          <div style={{ font: `400 46px/1.1 ${SERIF}`, color: "#8A877F", opacity: ease(f, 6, 22, 0, 1), translate: `0px ${ease(f, 6, 26, 20, 0)}px` }}>Et si je te disais…</div>
          <div style={{ font: `400 132px/1 ${SERIF}`, letterSpacing: "-0.03em", color: INK, marginTop: 30 }}>
            <Word f={f} at={24}>qu’il</Word><Word f={f} at={28}>existe</Word><Word f={f} at={32}>une</Word>
            <Word f={f} at={38}><span style={{ position: "relative", display: "inline-block" }}>
              <span style={{ position: "absolute", left: "-0.08em", right: "-0.1em", top: "52%", height: "44%", background: MINT, transformOrigin: "left center",
                scale: `${ease(f, 56, 72, 0, 1, INOUT)} 1`, rotate: "-1.3deg", opacity: f < 112 ? 1 : 0 }} />
              <span style={{ position: "relative" }}>porte</span></span></Word><br />
            <Word f={f} at={48}>vers</Word><Word f={f} at={52}>médecine</Word>
          </div>
          <div style={{ font: `400 120px/1 ${SERIF}`, letterSpacing: "-0.03em", color: "#8A877F", marginTop: 14, whiteSpace: "nowrap" }}>
            <Word f={f} at={74}>dont</Word><Word f={f} at={78}>presque</Word><Word f={f} at={82}>personne</Word><Word f={f} at={86}>ne</Word><Word f={f} at={89}>parle ?</Word>
          </div>
        </div>
      )}

      {/* ===== B · carte gravée (zoomée vers Rome pendant T2) ===== */}
      {f >= 160 && f < 396 && (
        <AbsoluteFill style={{ opacity: mapFade, transformOrigin: `${ROME.x}px ${ROME.y}px`, scale: `${zoom}` }}>
          <svg width={1000} height={1080} viewBox="-60 -40 1000 1080" style={{ position: "absolute", left: 920, top: 0 }}>
            <defs><clipPath id="it"><path d={M.d} /></clipPath></defs>
            {Array.from({ length: 13 }, (_, i) => 13 - i).map((k) => (
              <g key={k} opacity={ease(f, 176 + k * 5, 194 + k * 5, 0, 1)}>
                {LANDS.map((d, j) => <path key={"i" + j} d={d} fill="none" stroke={INK} strokeOpacity={0.05 + (14 - k) * 0.012} strokeWidth={k * 15} strokeLinejoin="round" />)}
                {LANDS.map((d, j) => <path key={"p" + j} d={d} fill="none" stroke={PAPER} strokeWidth={k * 15 - 3.2} strokeLinejoin="round" />)}
              </g>
            ))}
            {M.neigh.map((d: string, j: number) => <path key={j} d={d} fill={PAPER} stroke={INK} strokeOpacity={0.45 * ease(f, 180, 214, 0, 1)} strokeWidth={1.6} />)}
            <path d={M.d} fill={PAPER} />
            <path d={M.d} fill="none" stroke={MINT} strokeWidth={34} clipPath="url(#it)" strokeDasharray={COAST} strokeDashoffset={brush} />
            <path d={M.d} fill="none" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" strokeDasharray={COAST} strokeDashoffset={coastDraw} />
            {ORDER.map((k, i) => {
              const [x, y] = P[k]; const s = spring({ frame: f - (250 + i * 4), fps, config: { damping: 12, stiffness: 160 } }); const lab = LABELS[k];
              return (<g key={k}>
                <g opacity={k === "Rome" && f >= 352 ? 0 : 1} transform={`translate(${x} ${y}) scale(${s})`}><circle r={9} fill={PAPER} stroke={INK} strokeWidth={2.6} /><circle r={3.6} fill={INK} /></g>
                {lab && <text x={x + lab[0]} y={y + lab[1]} textAnchor={lab[2]} fontFamily={SERIF} fontSize={25} fill={INK} opacity={ease(f, 256 + i * 4, 270 + i * 4, 0, 1) * ease(f, 338, 352, 1, 0)}>{k}</text>}
              </g>);
            })}
          </svg>
        </AbsoluteFill>
      )}
      {f >= 258 && f < 372 && (
        <div style={{ opacity: ease(f, 258, 270, 0, 1) * ease(f, 338, 360, 1, 0), translate: `${ease(f, 338, 370, 0, -120, INOUT)}px 0px` }}>
          <div style={{ position: "absolute", left: 120, top: 150, font: `400 400px/0.8 ${SERIF}`, letterSpacing: "-0.045em", color: INK, fontVariantNumeric: "tabular-nums" }}>{count}</div>
          <div style={{ position: "absolute", left: 128, top: 520, font: `400 88px/1 ${SERIF}`, letterSpacing: "-0.02em", color: INK, opacity: ease(f, 286, 300, 0, 1) }}>universités publiques<br />en anglais</div>
          <div style={{ position: "absolute", left: 130, top: 790, font: `400 21px ${MONO}`, color: "#6B6A62", opacity: ease(f, 300, 314, 0, 1) }}>Décret MUR n° 1005 du 6 août 2026</div>
        </div>
      )}

      {/* ===== T2 · le point de Rome qui voyage et devient le nœud ===== */}
      {f >= 340 && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 6 }}>
          <circle cx={node.x} cy={node.y} r={interpolate(nodeT, [0, 1], [9, 11])} fill={PAPER} stroke={INK} strokeWidth={interpolate(nodeT, [0, 1], [2.6, 5])} />
        </svg>
      )}

      {/* ===== C · diagramme propre, calé sur la grille ===== */}
      {f >= 392 && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 2 * G, top: 2 * G - 12, font: `400 96px/1 ${SERIF}`, letterSpacing: "-0.02em", color: INK, opacity: ease(f, 400, 414, 0, 1), translate: `0px ${ease(f, 400, 422, 30, 0)}px` }}>Deux cursus, deux portes</div>
          {/* bloc de départ : s'étire depuis le nœud vers la gauche */}
          <div style={{ position: "absolute", left: 2 * G, top: 7 * G, width: 5 * G, height: 3 * G, background: INK, transformOrigin: "right center", scale: `${ease(f, 404, 426, 0, 1, EXPO)} 1` }} />
          <div style={{ position: "absolute", left: 2 * G + 36, top: 7 * G + 44, font: `400 46px/1 ${SERIF}`, color: PAPER, opacity: ease(f, 420, 432, 0, 1) }}>Médecine<br />en Italie</div>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 5 }}>
            <path d={`M ${7 * G} ${8.5 * G} H ${10 * G - 30} Q ${10 * G} ${8.5 * G} ${10 * G} ${8.5 * G - 30} V ${5.5 * G + 30} Q ${10 * G} ${5.5 * G} ${10 * G + 30} ${5.5 * G} H ${13 * G}`}
              fill="none" stroke={MUTED} strokeWidth={5} strokeDasharray={B1} strokeDashoffset={ease(f, 430, 466, B1, 0, INOUT)} />
            <path d={`M ${10 * G} ${8.5 * G} V ${11.5 * G - 30} Q ${10 * G} ${11.5 * G} ${10 * G + 30} ${11.5 * G} H ${13 * G}`}
              fill="none" stroke={INK} strokeWidth={5} strokeDasharray={B2} strokeDashoffset={ease(f, 448, 480, B2, 0, INOUT)} />
          </svg>
          {/* champs : s'ouvrent depuis le bout de chaque branche */}
          <div style={{ position: "absolute", left: 13 * G, top: 4 * G, width: 16 * G, height: 3 * G, background: TONE, transformOrigin: "left center", scale: `${ease(f, 462, 490, 0, 1, EXPO)} 1` }} />
          <div style={{ position: "absolute", left: 13 * G + 40, top: 4 * G + 38, font: `400 56px/1 ${SERIF}`, color: "#6B6A62", opacity: ease(f, 480, 494, 0, 1), translate: `${ease(f, 480, 500, -24, 0)}px 0px` }}>Médecine en italien</div>
          <div style={{ position: "absolute", left: 13 * G + 42, top: 4 * G + 112, font: `600 30px/1.3 ${SANS}`, color: "#6B6A62", opacity: ease(f, 488, 502, 0, 1) }}>Cours en italien · sa propre voie d’accès</div>
          <div style={{ position: "absolute", left: 13 * G, top: 10 * G, width: 16 * G, height: 3 * G, background: MINT, transformOrigin: "left center", scale: `${ease(f, 476, 506, 0, 1, EXPO)} 1` }} />
          <div style={{ position: "absolute", left: 13 * G + 40, top: 10 * G + 38, font: `400 56px/1 ${SERIF}`, color: INK, opacity: ease(f, 496, 510, 0, 1), translate: `${ease(f, 496, 516, -24, 0)}px 0px` }}>Médecine en anglais</div>
          <div style={{ position: "absolute", left: 13 * G + 42, top: 10 * G + 112, font: `600 30px/1.3 ${SANS}`, color: INK, opacity: ease(f, 504, 518, 0, 1) }}>Cours en anglais · un concours : l’IMAT</div>
          {/* la main, en dernier */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 7 }}>
            <path opacity={f >= 548 ? 1 : 0} d="M 1450 548 C 1400 560, 1380 600, 1395 640" fill="none" stroke={PEN} strokeWidth={5} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={ease(f, 548, 564, 120, 0, INOUT)} />
            <path opacity={f >= 562 ? 1 : 0} d="M 1376 618 L 1395 642 L 1414 620" fill="none" stroke={PEN} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70} strokeDashoffset={ease(f, 562, 572, 70, 0)} />
          </svg>
          <div style={{ position: "absolute", left: 1470, top: 470, font: `400 48px/1 ${HAND}`, color: PEN, rotate: "-6deg", clipPath: `inset(-20px ${ease(f, 524, 550, 100, 0, Easing.linear)}% -20px -20px)` }}>c’est ici<br />qu’on va</div>
        </AbsoluteFill>
      )}

      {/* ===== T1 · volet vert ===== */}
      {f >= 112 && f < 176 && <div style={{ position: "absolute", left: wipe.left, top: wipe.top, width: wipe.width, height: wipe.height, background: MINT, rotate: `${interpolate(grow, [0, 1], [-1.3, 0])}deg`, zIndex: 10 }} />}

      <Sub f={f} />
    </AbsoluteFill>
  );
};
