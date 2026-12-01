import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { HAND, SANS } from "../fonts";
import { dropD } from "../drop";

/* Planche — émotions de la goutte (v2, d'après les retours). Signes par trois, stylo bleu ; bras et corps en brun. 12 i/s. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", MUTED = "#8E8B84";
let BROWN = "#3B1F1A", BLUE = "#22398C", HOLE = "#FDFCFB"; // couleurs du corps, des signes, et du fond des signes creux
export const EMO11_DURATION = 9 * FPS;
const R = 26;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pop = (t: number, t0: number) => Easing.bezier(0.2, 0.9, 0.25, 1.25)(cl((t - t0) / 0.3));
let S = { stroke: BLUE, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };

const EMOS = ["hésiter", "surprise", "joie", "attendre", "tristesse", "découragement", "épuisement", "frustration", "inquiétude", "perdue", "déclic (étincelles)", "déclic (ampoule)", "détermination", "fierté", "soulagement", "gratitude"];
const FAN: [number, number, number, number][] = [[-38, -16, -18, 0.8], [0, -34, 0, 1], [38, -16, 18, 0.8]];
const star = (x: number, y: number, r: number) => { const p: string[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; p.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`); } return p.join(" "); };
const tear = (x: number, y: number, s: number, rot = 0) => `M ${x} ${y - 10 * s} C ${x + 6 * s} ${y - 2 * s} ${x + 7 * s} ${y + 3 * s} ${x} ${y + 7 * s} C ${x - 7 * s} ${y + 3 * s} ${x - 6 * s} ${y - 2 * s} ${x} ${y - 10 * s} Z`;
/* cœur dessiné à la main : asymétrique, un lobe plus gros, pointe décalée */
const heart = (x: number, y: number, s: number, k: number) => {
  const j = (n: number) => (rnd(k * 7 + n) - 0.5) * 3 * s;
  return `M ${x + j(1)} ${y + 8 * s} C ${x - 14 * s} ${y + j(2)} ${x - 12 * s} ${y - 13 * s} ${x - 1 * s} ${y - 6 * s + j(3)} C ${x + 8 * s} ${y - 14 * s} ${x + 15 * s + j(4)} ${y - 3 * s} ${x + j(1)} ${y + 8 * s} Z`;
};
/* éclair vertical */
const bolt = (x: number, y: number, s: number) => `M ${x + 3 * s} ${y - 16 * s} L ${x - 5 * s} ${y + 1 * s} L ${x + 2 * s} ${y + 1 * s} L ${x - 4 * s} ${y + 16 * s} L ${x + 7 * s} ${y - 3 * s} L ${x} ${y - 3 * s} Z`;
/* losange étincelle */
const diamond = (x: number, y: number, s: number) => `M ${x} ${y - 14 * s} Q ${x + 2 * s} ${y - 2 * s} ${x + 9 * s} ${y} Q ${x + 2 * s} ${y + 2 * s} ${x} ${y + 14 * s} Q ${x - 2 * s} ${y + 2 * s} ${x - 9 * s} ${y} Q ${x - 2 * s} ${y - 2 * s} ${x} ${y - 14 * s} Z`;
/* spirale dessinée à la main (rayon irrégulier) */
const spiral = (x: number, y: number, s: number, a0: number, k: number) => {
  // spirale d'Archimède lissée par des courbes de Bézier (tangentes continues), comme un trait de Gochi Hand
  const N = 22, P = (i: number) => { const r = (2 + i * 0.62) * s, an = a0 + i * 0.6; return [x + r * Math.cos(an), y + r * Math.sin(an) * 0.92]; };
  let d = `M ${P(0)[0].toFixed(1)} ${P(0)[1].toFixed(1)}`;
  for (let i = 1; i < N; i++) { const [x1, y1] = P(i), [x2, y2] = P(i + 1); d += ` Q ${x1.toFixed(1)} ${y1.toFixed(1)} ${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)}`; }
  return d;
};

function Emotion({ name, cx, base, t, t0, seed }: { name: string; cx: number; base: number; t: number; t0: number; seed: number }) {
  const lt = Math.max(0, t - t0);
  let x = cx, h = 0, dx = 0, sx = 1, sy = 1, vx = 0, back = 0;
  const cy = base - R;
  switch (name) {
    case "hésiter": dx = 9 * Math.sin(lt * 4); vx = 36 * Math.cos(lt * 4); break;
    case "surprise": { const u = (lt - 0.15) / 0.3; h = u > 0 && u < 1 ? 46 * 4 * u * (1 - u) : 0; break; }
    case "joie": { const u = (lt % 0.9) / 0.5; h = u < 1 ? 70 * 4 * u * (1 - u) : 0; break; }
    case "attendre": sy = 1 + 0.035 * Math.sin(lt * 2.6); break;
    case "tristesse": sy = 0.92; sx = 1.04; break;
    case "découragement": x = cx - 30 + 60 * cl(lt / 6); sy = 0.88; sx = 1.08; vx = 10; break;
    case "épuisement": sy = 0.92 + 0.04 * Math.sin(lt * 1.6); sx = 2 - sy; break;
    case "frustration": dx = lt > 0 ? (Math.floor(lt * 12) % 2 ? 3 : -3) : 0; break;
    case "inquiétude": dx = 3 * Math.sin(lt * 9); break;
    case "perdue": back = 18 * Math.sin(lt * 2.2); break;
    case "déclic (étincelles)": case "déclic (ampoule)": { const u = (lt - 0.1) / 0.3; h = u > 0 && u < 1 ? 40 * 4 * u * (1 - u) : 0; break; }
    case "détermination": sy = 1.04; break;
    case "fierté": sy = 1 + 0.1 * cl(lt / 0.6); sx = 1 - 0.04 * cl(lt / 0.6); break;
    case "soulagement": break;
    case "gratitude": sy = 1 + 0.04 * Math.sin(lt * 3); break;
  }
  const X = x + dx;
  const d = dropD({ t, cx: X, cy, R, vx, vy: 0, h, lands: name.startsWith("déclic") ? [t0 + 0.4] : [] });
  const top = base - h - R * 2 * sy;
  const g = pop(t, t0);
  const sign = (i: number) => { const [ox, oy, rot, sc] = FAN[i]; const k = pop(t, t0 + 0.2 + i * 0.08); return { x: X + ox * k, y: top + oy * k - 8, rot, sc: sc * k }; };
  const three = (fn: (p: { x: number; y: number; rot: number; sc: number }, i: number) => React.ReactNode) => [0, 1, 2].map((i) => { const p = sign(i); return p.sc > 0.01 ? <g key={i}>{fn(p, i)}</g> : null; });
  let signs: React.ReactNode = null, body: React.ReactNode = null, boil = false;
  switch (name) {
    case "hésiter": signs = three((p) => <text x={p.x} y={p.y + 12} textAnchor="middle" fontFamily={HAND} fontSize={38 * p.sc} fill={BLUE} transform={`rotate(${p.rot + 4 * Math.sin(lt * 5)} ${p.x} ${p.y})`}>?</text>); break;
    case "surprise": signs = three((p) => <text x={p.x} y={p.y + 12} textAnchor="middle" fontFamily={HAND} fontSize={38 * p.sc} fill={BLUE} transform={`rotate(${p.rot} ${p.x} ${p.y})`}>!</text>); break;
    case "joie": signs = [-90, -135, -45].map((deg) => { const a = (deg * Math.PI) / 180, r0 = R + 10, len = 16 * g * (1 + 0.15 * Math.max(0, Math.sin(lt * 9))); return <line key={deg} {...S} x1={X + Math.cos(a) * r0} y1={cy - h + Math.sin(a) * r0} x2={X + Math.cos(a) * (r0 + len)} y2={cy - h + Math.sin(a) * (r0 + len)} />; }); break;
    case "attendre": { // de chaque côté, 3 arcs alignés, tracés à la main, qui s'allument à tour de rôle vers l'extérieur
      boil = true;
      signs = [-1, 1].flatMap((side) => [0, 1, 2].map((i) => {
        const on = ((lt * 2.2) % 3.6) > i ? 1 : 0.35;
        const off = R + 10 + i * 11, hh = R * (0.38 + 0.2 * i), j = 0;
        return <path key={`${side}${i}`} {...S} strokeWidth={4} opacity={g * on} d={`M ${X + side * off + j} ${cy - hh} Q ${X + side * (off + 7 + i * 2)} ${cy + j} ${X + side * off - j * 0.6} ${cy + hh + j * 0.5}`} />;
      }));
      break;
    }
    case "tristesse": { // de chaque côté, une seule courbe : les 3 larmes se suivent dessus, comme un jet qui retombe
      const P = 1.1;
      signs = [-1, 1].flatMap((side) => [0, 1, 2].map((i) => {
        const tt = ((lt + i * (P / 3)) % P) * 0.75; // même trajectoire, décalées d'un tiers de cycle
        const vx0 = side * 70, vy0 = -110, gy = 360;
        const px = X + side * R * 0.9 + vx0 * tt, py = cy - R * 0.3 + vy0 * tt + 0.5 * gy * tt * tt;
        const ang = (Math.atan2(-vx0, vy0 + gy * tt) * 180) / Math.PI;
        const u = tt / (P * 0.75);
        return <path key={`${side}${i}`} d={tear(px, py, 1.0)} fill={BLUE} stroke={HOLE} strokeWidth={4} paintOrder="stroke" opacity={g * (u < 0.1 ? u / 0.1 : u > 0.8 ? (1 - u) / 0.2 : 1)} transform={`rotate(${ang} ${px} ${py})`} />;
      }));
      break;
    }
    case "découragement": { // petit nuage dessiné à main levée, trois traits de pluie
      const cyc = top - 62, k = g; boil = true;
      const cloud = (seedk: number, j: number) => {
        const J = (n: number) => 0 * n;
        // contour fermé de bosses arrondies, dessus plus gros, dessous petites bosses douces
        const P: [number, number, number][] = [[-34, 4, 9], [-24, -6, 11], [-4, -14, 13], [17, -8, 12], [32, 3, 9], [24, 15, 8], [4, 17, 9], [-16, 16, 8], [-34, 4, 0]];
        let d = `M ${X + P[0][0] + J(0)} ${cyc + P[0][1] + J(1)}`;
        for (let i = 1; i < P.length; i++) { const r = P[i - 1][2] + J(i + 30); d += ` A ${r} ${r} 0 0 1 ${X + P[i][0] + J(i * 2)} ${cyc + P[i][1] + J(i * 2 + 1)}`; }
        return d + " Z";
      };
      signs = k > 0.01 && <g transform={`translate(${X} ${cyc}) scale(${k}) translate(${-X} ${-cyc})`}>
        <path d={cloud(3, 0)} fill={HOLE} stroke="none" />
        <path {...S} strokeWidth={4} d={cloud(3, 0)} />
        {[-16, 0, 16].map((ox, i) => { const u = ((lt * 1.6 + i / 3) % 1); return <line key={i} {...S} strokeWidth={3.5} x1={X + ox} y1={cyc + 28 + u * 20} x2={X + ox} y2={cyc + 38 + u * 20} opacity={1 - u} />; })}
      </g>;
      break;
    }
    case "épuisement": signs = [0, 1, 2].map((i) => { const u = ((lt * 0.45 + i / 3) % 1); const px = X + 22 + u * 62, py = top + 6 - u * 90; return <text key={i} x={px} y={py + 10} fontFamily={HAND} fontSize={22 + u * 22} fill={BLUE} opacity={Math.sin(Math.PI * u) * g}>Z</text>; }); break;
    case "frustration": signs = three((p) => <path d={bolt(p.x, p.y - 4, 1.0 * p.sc)} fill={BLUE} stroke={BLUE} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${p.rot * 0.6 + (Math.floor(lt * 12) % 2 ? 5 : -5)} ${p.x} ${p.y})`} />); break;
    case "inquiétude": { // une seule goutte de sueur, qui glisse le long de la tempe
      const u = (lt % 1.6) / 1.6;
      const px = X + R * 0.78 + 3 * u, py = cy - R * 0.45 + u * 26;
      signs = <path d={tear(px, py, 0.95)} fill={BLUE} stroke={HOLE} strokeWidth={4} paintOrder="stroke" opacity={g * (u < 0.8 ? 1 : (1 - u) / 0.2)} />;
      break;
    }
    case "perdue": boil = true; signs = three((p, i) => <path {...S} strokeWidth={4.5} d={spiral(p.x, p.y, p.sc * 1.1, lt * 3 + i * 2, i * 50)} />); break;
    case "déclic (étincelles)": signs = three((p) => { const s = p.sc * (1 + 0.3 * Math.max(0, Math.sin(lt * 10))); return <path d={diamond(p.x, p.y, s)} fill={BLUE} stroke={BLUE} strokeWidth={3} strokeLinejoin="round" />; }); break;
    case "déclic (ampoule)": { // une ampoule, trois rayons
      const k = pop(t, t0 + 0.2), bx = X, by = top - 34 * k, s = k;
      signs = k > 0.01 && <g>
        <path d={`M ${bx - 13 * s} ${by + 4 * s} C ${bx - 22 * s} ${by - 12 * s} ${bx - 10 * s} ${by - 26 * s} ${bx} ${by - 26 * s} C ${bx + 10 * s} ${by - 26 * s} ${bx + 22 * s} ${by - 12 * s} ${bx + 13 * s} ${by + 4 * s} L ${bx + 8 * s} ${by + 12 * s} L ${bx - 8 * s} ${by + 12 * s} Z`} fill={HOLE} {...{ stroke: BLUE, strokeWidth: 4, strokeLinejoin: "round" }} />
        <path {...S} strokeWidth={3.5} d={`M ${bx - 7 * s} ${by + 17 * s} h ${14 * s} M ${bx - 5 * s} ${by + 22 * s} h ${10 * s} M ${bx - 4 * s} ${by - 6 * s} l 4 ${-6 * s} l 4 ${6 * s}`} />
        {[-140, -90, -40].map((deg, i) => { const a = (deg * Math.PI) / 180, r0 = 32 * s, len = 12 * s * (1 + 0.4 * Math.max(0, Math.sin(lt * 9 + i))); return <line key={i} {...S} x1={bx + Math.cos(a) * r0} y1={by - 8 * s + Math.sin(a) * r0} x2={bx + Math.cos(a) * (r0 + len)} y2={by - 8 * s + Math.sin(a) * (r0 + len)} />; })}
      </g>;
      break;
    }
    case "détermination": { // deux bras pliés à 90° vers le haut, biceps qui gonflent (flex)
      const flex = 0.6 + 0.4 * Math.max(0, Math.sin(lt * 3.2));
      body = [-1, 1].map((side) => {
        const sxp = X + side * R * 0.85, syp = cy + 4, ex = X + side * (R + 34), ey = cy + 6, fx = ex + side * 2, fy = cy - 30;
        return <g key={side}>
          <path d={`M ${sxp} ${syp} L ${ex} ${ey} L ${fx} ${fy}`} fill="none" stroke={BROWN} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={(sxp + ex) / 2 + side * 2} cy={ey - 7 * flex} rx={11} ry={7 + 5 * flex} fill={BROWN} />
          <circle cx={fx} cy={fy - 4} r={8.5} fill={BROWN} />
        </g>;
      });
      signs = g > 0.3 && [-1, 0, 1].map((k) => <line key={k} {...S} strokeWidth={3.5} x1={X + k * 16} y1={top - 10 - (k === 0 ? 8 : 0)} x2={X + k * 22} y2={top - 22 - (k === 0 ? 8 : 0)} opacity={flex} />);
      break;
    }
    case "fierté": signs = three((p, i) => <polygon points={star(p.x, p.y, 11.5 * p.sc * (1 + 0.15 * Math.max(0, Math.sin(lt * 4 + i * 2))))} fill={BLUE} stroke={BLUE} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${p.rot + lt * 30} ${p.x} ${p.y})`} />); break;
    case "soulagement": { // forme de fondant + « Aaaah » écrit à la main, qui s'étire en apparaissant
      const k = cl((lt - 0.35) / 0.9), txt = "Pfiou…", n = Math.max(0, Math.ceil(k * txt.length));
      signs = n > 0 && <text x={X + 4} y={base - 2 * R - 18} textAnchor="middle" fontFamily={HAND} fontSize={30} fill={BLUE} transform={`rotate(-6 ${X} ${base - 2 * R})`}>{txt.slice(0, n)}</text>;
      break;
    }
    case "gratitude": signs = three((p, i) => <path d={heart(p.x, p.y, 1.15 * p.sc * (1 + 0.1 * Math.sin(lt * 6 + i)), i + 1)} fill={BLUE} stroke={BLUE} strokeWidth={3.5} strokeLinejoin="round" transform={`rotate(${p.rot} ${p.x} ${p.y})`} />); break;
  }
  return (
    <g>
      {h > 0.5 && <ellipse cx={X} cy={base} rx={R * 0.85} ry={R * 0.2} fill={INK} opacity={0.14} style={{ filter: "blur(3px)" }} />}
      {body}
      {name === "soulagement" ? (() => {
        const sink = Easing.bezier(0.3, 1.4, 0.4, 1)(cl(lt / 0.9));          // s'affaisse avec un léger rebond
        const br = lt > 0.9 ? 0.035 * Math.sin((lt - 0.9) * 2.2) : 0;           // respire lentement
        const k = sink + br, b = base;
        const hg = 2 * R * (1 - 0.26 * k), wt = R * (0.95 + 0.1 * k), wb = R * (1 + 0.55 * k);
        // version coulante : dôme rond, flancs qui s'évasent, bords de la flaque arrondis
        const melt = `M ${X} ${b - hg}
          C ${X + 0.6 * wt} ${b - hg} ${X + wt} ${b - 0.8 * hg} ${X + wt} ${b - 0.52 * hg}
          C ${X + wt} ${b - 0.32 * hg} ${X + wb * 0.82} ${b - 0.28 * hg} ${X + wb} ${b - 0.15 * hg}
          C ${X + wb * 1.12} ${b - 0.06 * hg} ${X + wb * 1.02} ${b} ${X + wb * 0.8} ${b}
          L ${X - wb * 0.8} ${b}
          C ${X - wb * 1.02} ${b} ${X - wb * 1.12} ${b - 0.06 * hg} ${X - wb} ${b - 0.15 * hg}
          C ${X - wb * 0.82} ${b - 0.28 * hg} ${X - wt} ${b - 0.32 * hg} ${X - wt} ${b - 0.52 * hg}
          C ${X - wt} ${b - 0.8 * hg} ${X - 0.6 * wt} ${b - hg} ${X} ${b - hg} Z`;
        return <path d={melt} fill={BROWN} />;
      })() : <g transform={`translate(${X} ${base}) scale(${sx} ${sy}) rotate(${back}) translate(${-X} ${-base})`}><path d={d} fill={BROWN} /></g>}
      <g className="sig" transform={`translate(${X} ${cy}) scale(1.35) translate(${-X} ${-cy})`} >{signs}</g>
    </g>
  );
}

export const PlancheEmotions11: React.FC = () => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 4);
  const pos = (i: number) => [160 + (i % 4) * 253, 450 + Math.floor(i / 4) * 360] as [number, number];
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.09) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.09) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 90, top: 110, font: `600 50px/1.2 ${SANS}`, color: INK }}>Les émotions de la goutte</div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="boil" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves={2} seed={seed % 6} /><feDisplacementMap in="SourceGraphic" scale={2.2} /></filter></defs>
        {EMOS.map((e, i) => { const [cx, base] = pos(i); return <Emotion key={e} name={e} cx={cx} base={base} t={t} t0={0.4 + i * 0.12} seed={seed} />; })}
      </svg>
      {EMOS.map((e, i) => { const [cx, base] = pos(i); return <div key={e} style={{ position: "absolute", left: cx, top: base + 40, transform: "translateX(-50%)", font: `600 28px/1 ${SANS}`, color: MUTED, whiteSpace: "nowrap" }}>{e}</div>; })}
    </AbsoluteFill>
  );
};

/* Planche fixe pour carrousel (1080 × 1440) : chaque émotion figée à son meilleur instant. */
const BEST: Record<string, number> = {
  "hésiter": 1.0, "surprise": 0.95, "joie": 0.16, "attendre": 0.55,
  "tristesse": 0.85, "découragement": 1.3, "épuisement": 1.2, "frustration": 1.0, "inquiétude": 0.95, "perdue": 1.1,
  "déclic (étincelles)": 1.25, "déclic (ampoule)": 1.25, "détermination": 0.49, "fierté": 1.3, "soulagement": 1.45, "gratitude": 1.0,
};
export const EmotionsFixe: React.FC<{ dark?: "" | "mint" | "paper" }> = ({ dark = "" }) => {
  const BG = dark ? "#3B1F1A" : PAPER;
  BROWN = dark ? PAPER : "#3B1F1A"; BLUE = dark === "mint" ? "#BFE0D6" : dark === "paper" ? PAPER : "#22398C"; HOLE = BG;
  S = { ...S, stroke: BLUE };
  const pos = (i: number) => [150 + (i % 4) * 260, 390 + Math.floor(i / 4) * 270] as [number, number];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${dark ? "rgba(253,252,251,.06)" : "rgba(42,42,39,.09)"} 1.5px, transparent 1.5px), linear-gradient(90deg, ${dark ? "rgba(253,252,251,.06)" : "rgba(42,42,39,.09)"} 1.5px, transparent 1.5px)`, backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 90, top: 100, font: `600 52px/1.2 ${SANS}`, color: dark ? PAPER : INK }}>Les émotions de la goutte</div>
      <svg width={1080} height={1440} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="boil" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves={2} seed={2} /><feDisplacementMap in="SourceGraphic" scale={2.2} /></filter></defs>
        <style>{`.sig, .sig * { opacity: 1 !important; }`}</style>
        {EMOS.map((e, i) => { const [cx, base] = pos(i); return <Emotion key={e} name={e} cx={cx} base={base} t={2 + BEST[e]} t0={2} seed={0} />; })}
      </svg>
      {EMOS.map((e, i) => { const [cx, base] = pos(i); return <div key={e} style={{ position: "absolute", left: cx, top: base + 38, transform: "translateX(-50%)", font: `600 24px/1 ${SANS}`, color: dark ? "#BFB2AC" : MUTED, whiteSpace: "nowrap" }}>{e}</div>; })}
    </AbsoluteFill>
  );
};
