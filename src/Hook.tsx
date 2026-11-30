import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { getLength } from "@remotion/paths";
import M from "./italy.json";
import { SERIF, SANS, MONO, HAND } from "./fonts";

const INK = "#2A2A27", PAPER = "#FDFCFB", PEN = "#22398C", MINT = "#BFE0D6";
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number, from: number, to: number, e = OUT) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });

const COAST = getLength(M.d);
const LANDS: string[] = [...M.neigh, M.d];
const RINGS = 13;
const P = M.pts as Record<string, [number, number]>;
const ORDER = ["Turin", "Milan", "Pavie", "Padoue", "Parme", "Bologne", "Florence", "Ancône", "Rome", "Naples", "Bari", "Cagliari", "Messine", "Catane"];
const LABELS: Record<string, [number, number, "start" | "end"]> = {
  Milan: [18, -14, "start"], Turin: [-18, 6, "end"], Bologne: [18, 4, "start"], Rome: [-26, 34, "end"], Naples: [-20, 10, "end"],
  Bari: [18, -8, "start"], Cagliari: [-20, 6, "end"], Catane: [-20, 8, "end"], Padoue: [16, 30, "start"], Florence: [-18, 26, "end"],
};

/* Un mot qui monte en place */
const Word: React.FC<{ f: number; at: number; children: React.ReactNode }> = ({ f, at, children }) => (
  <span style={{ display: "inline-block", opacity: ease(f, at, at + 14, 0, 1), translate: `0px ${ease(f, at, at + 22, 34, 0)}px`, marginRight: "0.24em" }}>
    {children}
  </span>
);

/* Surligneur posé comme au feutre */
const Highlight: React.FC<{ f: number; at: number; children: React.ReactNode }> = ({ f, at, children }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: "-0.08em", right: "-0.1em", top: "52%", height: "44%", background: MINT, borderRadius: "2px 8px 3px 10px",
      transformOrigin: "left center", scale: `${ease(f, at, at + 16, 0, 1, INOUT)} 1`, rotate: "-1.3deg", zIndex: 0 }} />
    <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
  </span>
);

const Subtitle: React.FC<{ f: number }> = ({ f }) => {
  const lines: [number, number, string][] = [
    [8, 150, "Et si je te disais qu’il existe une porte vers médecine dont presque personne ne parle en France ?"],
    [150, 300, "Des études entièrement en anglais. Dans une université publique."],
    [300, 450, "En 2026, elles étaient 17 à proposer médecine en anglais, du Piémont à la Sicile."],
  ];
  const cur = lines.find(([a, b]) => f >= a && f < b);
  if (!cur) return null;
  const [a, b, text] = cur;
  return (
    <div style={{ position: "absolute", left: "50%", bottom: 54, translate: "-50% 0", font: `500 34px/1.3 ${SANS}`, color: "#fff", background: INK, padding: "12px 26px",
      whiteSpace: "nowrap", opacity: interpolate(f, [a, a + 8, b - 6, b], [0, 1, 1, b === 450 ? 1 : 0], clamp) }}>
      {text}
    </div>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* Caméra : glissement lent, puis entrée dans la carte */
  const camX = ease(f, 120, 175, 0, -60, INOUT);
  const camScale = interpolate(f, [0, 450], [1, 1.035], clamp);

  /* Partie A : l'accroche typographique */
  const hookOut = ease(f, 132, 160, 0, 1, INOUT);

  /* Partie B et C : la carte */
  const mapIn = ease(f, 140, 185, 0, 1, INOUT);
  const coastDraw = ease(f, 150, 215, COAST, 0, INOUT);
  const brush = ease(f, 205, 265, COAST, 0, INOUT);
  const count = Math.round(ease(f, 300, 348, 0, 17));

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {/* Papier quadrillé Plan M : présent sur l'accroche, s'efface quand on passe sur la carte gravée, revient sous le chiffre */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)",
        backgroundSize: "60px 60px", backgroundPosition: `${camX * 0.5}px 0px`,
        opacity: interpolate(f, [0, 140, 175], [1, 1, 0], clamp) }} />
      <AbsoluteFill style={{ scale: `${camScale}`, translate: `${camX}px 0px` }}>

        {/* A · accroche */}
        <div style={{ position: "absolute", left: 150, top: 230, width: 1500, opacity: 1 - hookOut, translate: `${-80 * hookOut}px 0px` }}>
          <div style={{ font: `400 46px/1.1 ${SERIF}`, color: "#8A877F", opacity: ease(f, 6, 22, 0, 1), translate: `0px ${ease(f, 6, 26, 20, 0)}px` }}>
            Et si je te disais…
          </div>
          <div style={{ font: `400 132px/1.0 ${SERIF}`, letterSpacing: "-0.03em", color: INK, marginTop: 30 }}>
            <Word f={f} at={26}>qu’il</Word><Word f={f} at={30}>existe</Word><Word f={f} at={34}>une</Word>
            <Word f={f} at={40}><Highlight f={f} at={58}>porte</Highlight></Word><br />
            <Word f={f} at={50}>vers</Word><Word f={f} at={54}>médecine</Word>
          </div>
          <div style={{ font: `400 132px/1.0 ${SERIF}`, letterSpacing: "-0.03em", color: "#8A877F", marginTop: 14 }}>
            <Word f={f} at={78}>dont</Word><Word f={f} at={82}>presque</Word><Word f={f} at={86}>personne</Word><Word f={f} at={90}>ne</Word><Word f={f} at={93}>parle ?</Word>
          </div>
        </div>

        {/* B/C · la carte gravée */}
        <svg width={1000} height={1080} viewBox="-60 -40 1000 1080" style={{ position: "absolute", left: 920, top: 0, opacity: mapIn, translate: `${(1 - mapIn) * 120}px 0px` }}>
          <defs><clipPath id="it"><path d={M.d} /></clipPath></defs>
          {Array.from({ length: RINGS }, (_, i) => RINGS - i).map((k) => {
            const w = k * 15;
            const o = ease(f, 165 + k * 6, 185 + k * 6, 0, 1);
            return (
              <g key={k} opacity={o}>
                {LANDS.map((d, j) => <path key={"i" + j} d={d} fill="none" stroke={INK} strokeOpacity={0.05 + (14 - k) * 0.012} strokeWidth={w} strokeLinejoin="round" />)}
                {LANDS.map((d, j) => <path key={"p" + j} d={d} fill="none" stroke={PAPER} strokeWidth={w - 3.2} strokeLinejoin="round" />)}
              </g>
            );
          })}
          {M.neigh.map((d: string, j: number) => <path key={j} d={d} fill={PAPER} stroke={INK} strokeOpacity={0.45 * ease(f, 170, 210, 0, 1)} strokeWidth={1.6} />)}
          <path d={M.d} fill={PAPER} />
          <path d={M.d} fill="none" stroke={MINT} strokeWidth={34} clipPath="url(#it)" strokeLinejoin="round" strokeDasharray={COAST} strokeDashoffset={brush} />
          <path d={M.d} fill="none" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" strokeDasharray={COAST} strokeDashoffset={coastDraw} />
          <text x={250} y={690} fontFamily={SERIF} fontSize={30} letterSpacing={14} fill={INK} fillOpacity={0.55 * ease(f, 240, 270, 0, 1)}>MARE TIRRENO</text>
          {ORDER.map((k, i) => {
            const [x, y] = P[k];
            const s = spring({ frame: f - (300 + i * 5), fps, config: { damping: 12, stiffness: 160 } });
            const lab = LABELS[k];
            return (
              <g key={k}>
                <g transform={`translate(${x} ${y}) scale(${s})`}>
                  <circle r={9} fill={PAPER} stroke={INK} strokeWidth={2.6} />
                  <circle r={3.6} fill={INK} />
                </g>
                {lab && <text x={x + lab[0]} y={y + lab[1]} textAnchor={lab[2]} fontFamily={SERIF} fontSize={25} fill={INK}
                  opacity={ease(f, 306 + i * 5, 320 + i * 5, 0, 1)}>{k}</text>}
              </g>
            );
          })}
          <path d={`M ${P.Rome[0] - 46} ${P.Rome[1] + 6} C ${P.Rome[0] - 40} ${P.Rome[1] - 52}, ${P.Rome[0] + 50} ${P.Rome[1] - 50}, ${P.Rome[0] + 44} ${P.Rome[1] + 2} S ${P.Rome[0] - 30} ${P.Rome[1] + 52}, ${P.Rome[0] - 50} ${P.Rome[1] - 4}`}
            fill="none" stroke={PEN} strokeWidth={4.5} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={ease(f, 384, 408, 420, 0, INOUT)} />
        </svg>

        {/* B · ce que l'Italie propose (à gauche de la carte) */}
        <div style={{ position: "absolute", left: 150, top: 330, opacity: interpolate(f, [188, 200, 288, 300], [0, 1, 1, 0], clamp) }}>
          <div style={{ font: `400 104px/1.05 ${SERIF}`, color: INK, letterSpacing: "-0.03em", translate: `0px ${ease(f, 188, 210, 30, 0)}px` }}>En anglais.</div>
          <div style={{ font: `400 104px/1.05 ${SERIF}`, color: INK, letterSpacing: "-0.03em", marginTop: 10, opacity: ease(f, 230, 244, 0, 1), translate: `0px ${ease(f, 230, 252, 30, 0)}px` }}>
            Dans le <Highlight f={f} at={250}>public.</Highlight>
          </div>
        </div>

        {/* C · le chiffre */}
        <div style={{ position: "absolute", left: 120, top: 150, opacity: ease(f, 300, 312, 0, 1) }}>
          <div style={{ font: `400 400px/0.8 ${SERIF}`, letterSpacing: "-0.045em", color: INK, fontVariantNumeric: "tabular-nums" }}>{count}</div>
        </div>
        <div style={{ position: "absolute", left: 128, top: 520, font: `400 88px/1 ${SERIF}`, letterSpacing: "-0.02em", color: INK, opacity: ease(f, 330, 346, 0, 1), translate: `0px ${ease(f, 330, 352, 30, 0)}px` }}>
          universités <Highlight f={f} at={352}>publiques</Highlight><br />en anglais
        </div>
        <div style={{ position: "absolute", left: 130, top: 830, font: `400 21px ${MONO}`, color: "#6B6A62", opacity: ease(f, 362, 378, 0, 1) }}>
          Décret MUR n° 1005 du 6 août 2026
        </div>
        <div style={{ position: "absolute", left: 1520, top: 420, font: `400 52px/1 ${HAND}`, color: PEN, rotate: "-7deg",
          clipPath: `inset(-20px ${ease(f, 404, 432, 100, 0, Easing.linear)}% -20px -20px)` }}>
          deux rien<br />qu’à Rome
        </div>
      </AbsoluteFill>
      <Subtitle f={f} />
    </AbsoluteFill>
  );
};
