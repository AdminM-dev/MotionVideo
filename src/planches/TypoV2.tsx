import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND, SANS, SERIF } from "../fonts";
import { dropD } from "../drop";

/* Planche — typographie animée. 12 i/s, pellicule, coupes au pic de vitesse (aucun fondu).
   1 deux voix · 2 carton brun + tampon · 3 pavés + surligneur · 4 contrast callout + soulignement · 5 sous-titres nus. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", BROWN = "#3B1F1A", PEN = "#22398C";
export const TYPO2_DURATION = Math.round(17.5 * FPS);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const OUT = Easing.bezier(0.08, 0.82, 0.17, 1);
const IN = Easing.bezier(0.6, 0, 0.9, 0.4);
const ez = (t: number, a: number, b: number, e = OUT) => e(cl((t - a) / (b - a)));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SCENES = [0, 3.6, 6.6, 10.2, 13.8, 17.5];

/* pose en stop-motion : apparaît d'un coup, se pose par poses tenues ~0,15 s */
function pose(t: number, t0: number, big = 1) {
  if (t < t0) return null;
  const tq = t0 + Math.floor((t - t0) * 6.5) / 6.5;
  const k = ez(tq, t0, t0 + 0.6);
  return { s: 1 + 0.1 * big * (1 - k), r: (rnd(t0 * 7) - 0.5) * 6 * (1 - k), y: -14 * big * (1 - k) };
}
/* la goutte : point final du grand mot, elle tombe à sa place (même règle que les carrousels) */
const FallDot: React.FC<{ size: number; t: number; t0: number }> = ({ size, t, t0 }) => {
  if (t < t0) return <span style={{ display: "inline-block", width: size * 0.24 }} />;
  const R = size * 0.1, H = size * 1.4, u = cl((t - t0) / 0.33);
  const h = H * (1 - u * u);
  const d = dropD({ t, cx: R + 2, cy: R + 2, R, vx: 0, vy: u < 1 ? 1600 : 0, h: Math.max(0, h), lands: [t0 + 0.33] });
  return (
    <span style={{ position: "relative", display: "inline-block", width: size * 0.24, height: 1 }}>
      <svg width={2 * R + 4} height={2 * R + 4} style={{ position: "absolute", left: size * 0.02, bottom: -size * 0.02, overflow: "visible" }}><path d={d} fill={BROWN} /></svg>
    </span>
  );
};
const Out: React.FC<{ children: React.ReactNode; w: number }> = ({ children, w }) => <span style={{ color: "transparent", WebkitTextStroke: `${w}px ${INK}` }}>{children}</span>;

/* traits au stylo (approuvés) : bord crayeux vivant, tracé, débordement */
const Boil: React.FC<{ id: string; seed: number; children: React.ReactNode }> = ({ id, seed, children }) => (
  <g>
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={Math.floor(seed / 3) % 6} result="lo" /><feDisplacementMap in="SourceGraphic" in2="lo" scale={3} result="b" /><feTurbulence type="fractalNoise" baseFrequency="0.9" seed={3} result="hi" /><feDisplacementMap in="b" in2="hi" scale={1.6} /></filter>
    <g filter={`url(#${id})`}>{children}</g>
  </g>
);
function ellPath(cx: number, cy: number, w: number, h: number, rot: number) {
  const N = 120, turns = 1.22, a0 = -0.5, cr = Math.cos((rot * Math.PI) / 180), sr = Math.sin((rot * Math.PI) / 180);
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 - u * turns * Math.PI * 2;
    const rx = (w / 2) * (0.97 + 0.04 * Math.sin(u * 7.3) + 0.09 * u), ry = (h / 2) * (0.97 + 0.05 * Math.cos(u * 5.1) + 0.1 * u);
    const x = 0.02 * w * u + rx * Math.cos(a), y = -0.05 * h * u + ry * Math.sin(a);
    pts.push(`${(cx + x * cr - y * sr).toFixed(1)} ${(cy + x * sr + y * cr).toFixed(1)}`);
  }
  return "M " + pts.join(" L ");
}
const Stroke: React.FC<{ d: string; p: number; w?: number }> = ({ d, p, w = 1 }) => p <= 0 ? null : (
  <>{[[p - 0.05, 7], [p - 0.02, 5.4], [p, 3.6]].map(([e, sw], i) => <path key={i} d={d} pathLength={1} fill="none" stroke={PEN} strokeWidth={(sw as number) * w} strokeLinecap="round" strokeDasharray={`${Math.max(0, e as number)} 2`} />)}</>
);
const Grid: React.FC = () => <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />;

/* coupe au pic de vitesse : la scène sort en accélérant, la suivante entre avec l'élan restant */
function exitMove(t: number, end: number, kind: "zoom" | "left" | "up") {
  const k = IN(cl((t - (end - 0.28)) / 0.28));
  return kind === "zoom" ? `scale(${1 + 0.9 * k})` : kind === "left" ? `translateX(${-520 * k}px)` : `translateY(${-640 * k}px)`;
}
function enterMove(t: number, start: number, kind: "zoom" | "left" | "up") {
  const k = 1 - OUT(cl((t - start) / 0.7));
  return kind === "zoom" ? `scale(${1 + 0.35 * k})` : kind === "left" ? `translateX(${260 * k}px)` : `translateY(${320 * k}px)`;
}

export const PlancheTypoV2: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 12);
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  const flicker = 1 + 0.012 * (rnd(seed) - 0.5) * 2;
  let sc = 0; while (sc < SCENES.length - 2 && t >= SCENES[sc + 1]) sc++;
  let body: React.ReactNode = null;

  if (sc === 0) {
    const words = ["Et", "si", "je", "te", "disais", "que", "c’était"];
    const p = pose(t, 1.8, 1.6);
    body = (
      <AbsoluteFill style={{ background: PAPER, transform: exitMove(t, SCENES[1], "zoom"), transformOrigin: "50% 52%" }}>
        <Grid />
        <div style={{ position: "absolute", left: 120, top: 760, width: 840, font: `600 54px/1.2 ${SANS}`, color: INK }}>
          {words.map((w, i) => <span key={i} style={{ opacity: t >= 0.3 + i * 0.19 ? 1 : 0, marginRight: "0.26em" }}>{w}</span>)}
        </div>
        {p && <div style={{ position: "absolute", left: 104, top: 850, font: `400 280px/1 ${SERIF}`, letterSpacing: "-0.03em", color: INK, transform: `translateY(${p.y}px) rotate(${p.r}deg) scale(${p.s})`, transformOrigin: "20% 80%", whiteSpace: "nowrap" }}><Out w={4}>simple</Out><FallDot size={280} t={t} t0={2.25} /></div>}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Boil id="b1" seed={seed}><Stroke d={ellPath(430, 1035, 760, 220, -3)} p={ez(t, 2.7, 3.3, Easing.bezier(0.35, 0, 0.2, 1))} /></Boil></svg>
      </AbsoluteFill>
    );
  } else if (sc === 1) {
    const t0 = 4.55;
    const stamp = t >= t0;
    const f = Math.floor((t - t0) * 12); // images affichées depuis le coup
    const s = !stamp ? 0 : f === 0 ? 1.32 : f === 1 ? 0.95 : f === 2 ? 1.02 : 1;
    const sh = stamp && f < 4 ? (rnd(f + 11) - 0.5) * 10 : 0;
    body = (
      <AbsoluteFill style={{ background: BROWN, transform: `${enterMove(t, SCENES[1], "zoom")} ${exitMove(t, SCENES[2], "left")}` }}>
        <div style={{ position: "absolute", left: 120, top: 740, font: `600 54px/1.2 ${SANS}`, color: PAPER, opacity: t >= 3.95 ? 1 : 0 }}>Deuxième PACES :</div>
        {stamp && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={4} /></filter>
            <g transform={`translate(${540 + sh} ${1010 + sh * 0.6}) rotate(-4) scale(${s})`} filter="url(#ink)">
              <text x={0} y={0} textAnchor="middle" dominantBaseline="middle" fontFamily={SERIF} fontSize={196} letterSpacing={-4} fill={PAPER}>Ajournée.</text>
            </g>
          </svg>
        )}
      </AbsoluteFill>
    );
  } else if (sc === 2) {
    const lines: { txt: string; kind: "pave" | "serif"; t0: number; x: number }[] = [
      { txt: "Une université", kind: "pave", t0: 7.0, x: 120 },
      { txt: "publique", kind: "serif", t0: 7.4, x: 150 },
      { txt: "en anglais,", kind: "pave", t0: 8.25, x: 210 },
      { txt: "en Italie.", kind: "pave", t0: 8.6, x: 160 },
    ];
    const ys = [620, 760, 1020, 1140];
    const hl = ez(t, 7.75, 8.15, Easing.bezier(0.4, 0, 0.2, 1));
    body = (
      <AbsoluteFill style={{ background: PAPER, transform: `${enterMove(t, SCENES[2], "left")} ${exitMove(t, SCENES[3], "up")}` }}>
        <Grid />
        {lines.map((l, i) => {
          const p = pose(t, l.t0);
          if (!p) return null;
          const rot = p.r + (i % 2 ? 1.2 : -1.4);
          if (l.kind === "pave") return <div key={i} style={{ position: "absolute", left: l.x, top: ys[i], padding: "10px 22px 14px", background: INK, color: PAPER, font: `600 64px/1.1 ${SANS}`, transform: `translateY(${p.y}px) rotate(${rot}deg) scale(${p.s})`, transformOrigin: "0 50%" }}>{l.txt}</div>;
          return (
            <div key={i} style={{ position: "absolute", left: l.x, top: ys[i], transform: `translateY(${p.y}px) rotate(${p.r}deg) scale(${p.s})`, transformOrigin: "0 60%" }}>
              {/* surligneur : un aplat vert qui passe derrière le mot, bord légèrement irrégulier */}
              <svg width={760} height={240} style={{ position: "absolute", left: -20, top: 40 }}>
                <filter id="mk"><feTurbulence type="fractalNoise" baseFrequency="0.04 0.3" seed={2} /><feDisplacementMap in="SourceGraphic" scale={10} /></filter>
                <rect x={0} y={40} width={700 * hl} height={120} fill={MINT} filter="url(#mk)" transform="rotate(-1.5)" />
              </svg>
              <div style={{ position: "relative", font: `400 200px/1 ${SERIF}`, letterSpacing: "-0.03em", color: INK, whiteSpace: "nowrap" }}>{l.txt}<FallDot size={200} t={t} t0={8.0} /></div>
            </div>
          );
        })}
      </AbsoluteFill>
    );
  } else if (sc === 3) {
    const lines = [["J’ai", "découvert"], ["l’IMAT", "tard."], ["Des", "mois", "de", "préparation"], ["plus", "tard,", "je", "suis"], ["étudiante", "en", "médecine"], ["en", "Italie."]];
    const key = new Set(["l’IMAT", "étudiante", "en#4", "médecine"]);
    const call = t >= 11.55; // contrast callout (avec un clic)
    const dim = call ? (t < 11.65 ? 0.6 : 0.28) : 1;
    body = (
      <AbsoluteFill style={{ background: PAPER, transform: `${enterMove(t, SCENES[3], "up")} ${exitMove(t, SCENES[4], "zoom")}`, transformOrigin: "50% 40%" }}>
        <Grid />
        <div style={{ position: "absolute", left: 120, top: 560, font: `600 66px/86px ${SANS}`, color: INK }}>
          {lines.map((ln, i) => (
            <div key={i} style={{ opacity: t >= 10.45 + i * 0.16 ? 1 : 0 }}>
              {ln.map((w, j) => { const k = key.has(w) || key.has(`${w}#${i}`); return <span key={j} style={{ opacity: k ? 1 : dim, marginRight: "0.26em" }}>{w}</span>; })}
            </div>
          ))}
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Boil id="b4" seed={seed}><Stroke d="M 116 978 C 300 988 520 970 700 982 S 860 986 880 972" p={ez(t, 12.05, 12.6, Easing.bezier(0.35, 0, 0.2, 1))} w={0.8} /></Boil>
        </svg>
      </AbsoluteFill>
    );
  } else {
    const chunks = [
      { words: ["Je", "l’ai", "fait."], t: [14.3, 14.5, 14.75] },
      { words: ["Et", "je", "vais", "te", "montrer"], t: [15.3, 15.45, 15.6, 15.75, 15.9] },
      { words: ["comment."], t: [16.5] },
    ];
    let ci = 0; while (ci < chunks.length - 1 && t >= chunks[ci + 1].t[0] - 0.05) ci++;
    const ch = chunks[ci];
    const d = dropD({ t, cx: 540, cy: 960, R: 30, vx: 0, vy: 0 });
    body = (
      <AbsoluteFill style={{ background: PAPER, transform: enterMove(t, SCENES[4], "zoom") }}>
        <Grid />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={d} fill={BROWN} /></svg>
        {t >= ch.t[0] - 0.05 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", font: `600 60px/1.2 ${SANS}`, color: INK }}>
            {ch.words.map((w, i) => <span key={i} style={{ opacity: t >= ch.t[i] ? 1 : 0.3, marginRight: i < ch.words.length - 1 ? "0.26em" : 0 }}>{w}</span>)}
          </div>
        )}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)`, filter: `brightness(${flicker})` }}>{body}</AbsoluteFill>
    </AbsoluteFill>
  );
};
