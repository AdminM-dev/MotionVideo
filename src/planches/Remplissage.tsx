import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../fonts";
import { dropD } from "../drop";

/* Planche — la goutte atterrit sur les lettres en contour de « en Italie » et l'encre les remplit,
   lettre par lettre (« lettres ») ou en vague depuis le premier contact (« vague ») ; elle finit en point final.
   12 i/s, pellicule. 1080 × 1920. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", BROWN = "#3B1F1A";
export const REMPLISSAGE_DURATION = Math.round(7.5 * FPS);
const WORD = "en Italie", FS = 250, BASE = 1110, R = 25, LS = -0.03;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type L = { ch: string; x: number; w: number; top: number; cx: number };
let LAYOUT: { letters: L[]; x0: number; end: number } | null = null;
function layout() {
  if (LAYOUT) return LAYOUT;
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = `400 ${FS}px "PM Serif"`;
  const ws = [...WORD].map((c) => ctx.measureText(c).width + LS * FS);
  const total = ws.reduce((a, b) => a + b, 0) + FS * 0.22;
  const x0 = (1080 - total) / 2;
  let x = x0;
  const letters = [...WORD].map((ch, i) => {
    const m = ctx.measureText(ch);
    const l = { ch, x, w: ws[i], top: BASE - m.actualBoundingBoxAscent, cx: x + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 };
    x += ws[i];
    return l;
  });
  LAYOUT = { letters, x0, end: x };
  return LAYOUT;
}

export const PlancheRemplissage: React.FC<{ mode: "lettres" | "vague" }> = ({ mode }) => {
  const raw = useCurrentFrame() / FPS;
  const t = Math.floor(raw * 12) / 12;
  const seed = Math.floor(raw * 12);
  const { letters, end } = layout();
  const idx = letters.map((l, i) => i).filter((i) => letters[i].ch !== " ");
  const period: [number, number] = [end + FS * 0.11, BASE - R];
  // cibles : sommets des lettres, puis le point final
  const tops = idx.map((i) => [letters[i].cx, letters[i].top - R - 2] as [number, number]);
  const LAND0 = 1.0;
  // horaires des atterrissages
  const lands: number[] = [];
  const targets: [number, number][] = [];
  if (mode === "lettres") { tops.forEach((p, k) => { targets.push(p); lands.push(LAND0 + k * 0.58); }); }
  else { targets.push(tops[0]); lands.push(LAND0); }
  targets.push(period); lands.push(mode === "lettres" ? lands[lands.length - 1] + 0.75 : 3.2);
  // position de la goutte
  let cx = targets[0][0], cy = targets[0][1], h = 0, vx = 0, vy = 0;
  if (t < LAND0) { const u = cl((t - 0.45) / (LAND0 - 0.45)); h = 900 * (1 - u * u); vy = 2000; }
  else {
    let k = 0; while (k < lands.length - 1 && t >= lands[k + 1]) k++;
    if (k < lands.length - 1) {
      const T = mode === "lettres" ? 0.42 : 0.7, t1 = lands[k + 1], t0 = t1 - T;
      if (t > t0) {
        const u = (t - t0) / T, e = Easing.bezier(0.3, 0, 0.6, 1)(u);
        const a = targets[k], b = targets[k + 1];
        cx = lerp(a[0], b[0], e); cy = lerp(a[1], b[1], e);
        h = (mode === "lettres" ? 120 : 150) * 4 * u * (1 - u);
        vx = (b[0] - a[0]) / T; vy = (1 - 2 * u) * -600;
      } else { cx = targets[k][0]; cy = targets[k][1]; }
    } else { cx = targets[k][0]; cy = targets[k][1]; }
  }
  const d = dropD({ t, cx, cy, R, vx, vy, h, lands });
  // remplissage
  const fillOf = (i: number) => {
    const L = letters[i];
    if (mode === "lettres") {
      const k = idx.indexOf(i); const tl = lands[k];
      return { r: t < tl ? 0 : 340 * Easing.bezier(0.2, 0.7, 0.3, 1)(cl((t - tl) / 0.35)), c: [L.cx, L.top] as [number, number], t0: tl };
    }
    const c = tops[0]; const dist = Math.hypot(L.cx - c[0], L.top - c[1]);
    const r = t < LAND0 ? 0 : (t - LAND0) * 1150;
    return { r, c: [c[0], c[1] + R] as [number, number], t0: LAND0 + dist / 1150 };
  };
  const wv = (k: number) => Math.sin(t * 3.1 + k) * 0.6 + Math.sin(t * 7.7 + k * 2) * 0.4;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${0.9 * wv(1)}px, ${0.9 * wv(4)}px) scale(1.004)`, filter: `brightness(${1 + 0.012 * (rnd(seed) - 0.5) * 2})` }}>
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.09) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.09) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />
        <div style={{ position: "absolute", left: letters[0].x + 6, top: BASE - FS - 120, font: `600 56px/1 ${SANS}`, color: INK }}>Médecine en anglais,</div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>{letters.map((l, i) => { const f = fillOf(i); return <clipPath key={i} id={`c${i}`}><circle cx={f.c[0]} cy={f.c[1]} r={Math.max(0.01, f.r)} /></clipPath>; })}</defs>
          {letters.map((l, i) => {
            if (l.ch === " ") return null;
            const f = fillOf(i);
            const s = t > f.t0 ? 1 + 0.07 * Math.exp(-(t - f.t0) * 7) * Math.cos((t - f.t0) * 18) : 1;
            const tr = `translate(${l.cx} ${BASE}) scale(${s} ${2 - s}) translate(${-l.cx} ${-BASE})`;
            return (
              <g key={i} transform={tr}>
                <text x={l.x} y={BASE} fontFamily={SERIF} fontSize={FS} fill="none" stroke={INK} strokeWidth={3.6}>{l.ch}</text>
                <text x={l.x} y={BASE} fontFamily={SERIF} fontSize={FS} fill={INK} stroke={INK} strokeWidth={3.6} clipPath={`url(#c${i})`}>{l.ch}</text>
              </g>
            );
          })}
          {h > 0.5 && <ellipse cx={cx} cy={cy + R} rx={R * (1 - 0.3 * cl(h / 300))} ry={R * 0.2} fill={INK} opacity={0.14 * cl(h / 8)} style={{ filter: "blur(4px)" }} />}
          <path d={d} fill={BROWN} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
