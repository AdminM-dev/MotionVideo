import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getLength, getPointAtLength, getTangentAtLength } from "@remotion/paths";
import EU from "./europe.json";
import { SERIF, SANS, HAND } from "./fonts";

/* Format vertical 1080 × 1920. Un monde continu (la carte), un point (toi), une caméra qui ne coupe pas. */
const FPS = 30;
const INK = "#2A2A27", PAPER = "#FDFCFB", PEN = "#22398C", MINT = "#BFE0D6", BROWN = "#3B1F1A", MUTED = "#8E8B84", TONE = "#ECE9E3", LAND = "#F3F1EC";
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sec = (t: number) => Math.round(t * FPS);
const SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);   // caméra : départ doux, arrivée très douce
const POP = Easing.bezier(0.2, 0.9, 0.25, 1.15);  // léger dépassement
const ez = (f: number, a: number, b: number, x: number, y: number, e = SMOOTH) => interpolate(f, [sec(a), sec(b)], [x, y], { ...C, easing: e });
const sp = (f: number, t: number, damping = 14, stiffness = 170) => spring({ frame: f - sec(t), fps: FPS, config: { damping, stiffness } });

/* ---------- caméra : clés (temps, centre x, centre y, échelle) dans les coordonnées du monde ---------- */
const [PX, PY] = EU.paris as [number, number];
const [BX, BY] = EU.buc as [number, number];
const [FX, FY] = EU.center as [number, number];
const S1 = { x: FX - 34, y: FY + 22 }, S2 = { x: FX - 6, y: FY }, S3 = { x: FX + 22, y: FY - 22 };
const WALL = { x: FX + 38, y: FY - 34 }, END = { x: FX + 32, y: FY - 29 };
const KEYS: [number, number, number, number][] = [
  [3.3, S1.x, S1.y, 26],
  [4.6, S1.x + 8, S1.y - 5, 23],
  [7.6, S3.x - 2, S3.y + 2, 21],
  [8.9, WALL.x - 8, WALL.y + 6, 26],
  [11.6, END.x, END.y, 26],
  [12.3, END.x, END.y, 18],
  [14.0, (FX + BX) / 2, (FY + BY) / 2 - 60, 0.95],
  [18.8, BX - 80, BY - 40, 1.35],
  [23.4, (FX + BX) / 2, (FY + BY) / 2, 0.8],
];
function camAt(f: number) {
  const t = f / FPS;
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [t0, x0, y0, s0] = KEYS[i], [t1, x1, y1, s1] = KEYS[i + 1];
  const k = SMOOTH(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  // interpolation de l'échelle en logarithme : un zoom régulier à l'œil
  const s = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * k);
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, s };
}

/* ---------- typographie à deux voix ---------- */
const Small: React.FC<{ f: number; words: [string, number][]; size?: number; color?: string }> = ({ f, words, size = 64, color = INK }) => (
  <div style={{ font: `600 ${size}px/1.1 ${SANS}`, color, letterSpacing: "-0.01em" }}>
    {words.map(([w, t], i) => <span key={i} style={{ display: "inline-block", marginRight: "0.25em", opacity: f >= sec(t) ? 1 : 0, translate: `0px ${(1 - sp(f, t, 18, 260)) * 18}px` }}>{w}</span>)}
  </div>
);
const Big: React.FC<{ f: number; t: number; children: React.ReactNode; size?: number; color?: string }> = ({ f, t, children, size = 230, color = INK }) => {
  const s = sp(f, t, 13, 190);
  return <div style={{ font: `400 ${size}px/0.9 ${SERIF}`, letterSpacing: "-0.04em", color, opacity: f >= sec(t) ? 1 : 0, scale: `${0.86 + 0.14 * s}`, transformOrigin: "left bottom", translate: `0px ${(1 - s) * 40}px` }}>{children}</div>;
};

/* ---------- un repère du monde (étiquette posée) ---------- */
const Tag: React.FC<{ f: number; t: number; x: number; y: number; label: string; dark?: boolean; scale: number }> = ({ f, t, x, y, label, dark, scale }) => {
  const s = sp(f, t, 12, 200);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -100%", scale: `${s / scale}`, transformOrigin: "50% 100%", opacity: f >= sec(t) ? 1 : 0,
      background: dark ? INK : PAPER, color: dark ? PAPER : INK, font: `600 40px/1 ${SANS}`, padding: "16px 24px", whiteSpace: "nowrap",
      boxShadow: "0 1px 0 rgba(42,42,39,.06), 0 6px 16px rgba(42,42,39,.10)" }}>{label}</div>
  );
};

/* ---------- sous-titres nus, mot à mot ---------- */
const CAPS: [string, number][][] = [
  [["J’ai", 0], ["grandi", 0.54], ["avec", 0.74], ["une", 0.94], ["obsession :", 1.16]],
  [["devenir", 2.2], ["médecin.", 2.42]],
  [["Le", 3.46], ["plan", 3.62], ["était", 3.78], ["simple.", 3.92]],
  [["Bac S,", 4.88], ["Parcoursup,", 5.72]],
  [["première", 6.48], ["année", 6.66], ["de", 6.9], ["médecine.", 6.96]],
  [["Et", 7.98], ["puis", 7.98], ["les", 8.08], ["résultats", 8.2], ["sont", 8.52], ["tombés.", 8.66]],
  [["Ajournée.", 9.85]],
  [["J’ai", 11.16], ["commencé", 11.3], ["à", 11.5], ["chercher", 11.68], ["d’autres", 11.88], ["options.", 12.2]],
  [["Ce", 13.24], ["que", 13.4], ["je", 13.52], ["trouvais,", 13.62], ["c’était", 14.22], ["la", 14.56], ["Roumanie.", 14.74]],
  [["Ça", 16.02], ["me", 16.28], ["paraissait", 16.4], ["compliqué,", 16.64]],
  [["trop", 17.52], ["loin,", 17.7], ["trop", 18.38], ["cher.", 18.5]],
  [["Alors", 19.66], ["je", 19.9], ["me", 20.04], ["suis", 20.1], ["faite", 20.2], ["à", 20.34], ["l’idée", 20.42]],
  [["d’abandonner", 20.76], ["mon", 21.1], ["rêve.", 21.26]],
  [["Je", 21.78], ["deviendrai", 21.78], ["jamais", 22.16], ["médecin.", 22.34]],
];
const Caption: React.FC<{ f: number; dark: boolean; hidden: boolean; top: number; size: number }> = ({ f, dark, hidden, top, size }) => {
  const t = f / FPS;
  let cur: [string, number][] | null = null;
  for (const c of CAPS) if (c[0][1] <= t + 0.02) cur = c;
  if (!cur || hidden) return null;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top, textAlign: "center", font: `600 ${size}px/1.25 ${SANS}`, color: dark ? PAPER : INK }}>
      {cur.map(([w, s], i) => <span key={i} style={{ marginRight: "0.25em", opacity: t >= s ? 1 : 0.28 }}>{w}</span>)}
    </div>
  );
};

export const Opening: React.FC = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const wide = W > H;
  const PAD = wide ? 150 : 90;
  const ZOOM = wide ? 0.82 : 1;
  const t = f / FPS;
  const cam0 = camAt(f);
  const cam = { ...cam0, s: cam0.s * ZOOM };
  const world = { tx: (wide ? W * 0.62 : W / 2) - cam.x * cam.s, ty: (wide ? H * 0.5 : H * 0.44) - cam.y * cam.s };

  /* le point : parcours du plan simple, puis le mur, puis l'exploration vers la Roumanie */
  const route = `M ${S1.x} ${S1.y} L ${S2.x} ${S2.y} L ${S3.x} ${S3.y} L ${END.x} ${END.y}`;
  const RL = getLength(route);
  const p1 = interpolate(t, [4.4, 5.0, 5.4, 5.9, 6.3, 6.9, 7.9, 8.75], [0, 0.27, 0.27, 0.58, 0.58, 0.86, 0.86, 1], { ...C, easing: SMOOTH });
  const arc = `M ${END.x} ${END.y} C ${END.x + 320} ${END.y - 320}, ${BX - 300} ${BY - 330}, ${BX - 40} ${BY - 10}`;
  const AL = getLength(arc);
  const p2 = ez(f, 13.6, 15.4, 0, 1);
  const back = ez(f, 18.9, 20.6, 0, 1);
  let dot: { x: number; y: number };
  if (t < 9.6) { const q = getPointAtLength(route, p1 * RL); dot = { x: q.x, y: q.y }; }
  else dot = { x: END.x, y: END.y };
  /* l'option envisagée : un avion trace l'itinéraire, puis le chemin se rétracte quand tu renonces */
  const fly = ez(f, 13.6, 15.5, 0, 1);
  const erase = ez(f, 19.5, 20.9, 0, 1);
  const head = fly * (1 - erase);
  const plane = getPointAtLength(arc, Math.max(0.001, head) * AL);
  const tan = getTangentAtLength(arc, Math.max(0.001, head) * AL);
  const planeAngle = (Math.atan2(tan.y, tan.x) * 180) / Math.PI + (erase > 0 ? 180 : 0);
  const tilt = ez(f, 13.2, 14.0, 0, 34) * (1 - ez(f, 15.7, 16.4, 0, 1));
  const spot = ez(f, 13.2, 13.9, 0, 1) * (1 - ez(f, 20.6, 21.4, 0, 1));
  const bump = t > 8.75 && t < 9.3 ? Math.sin((t - 8.75) * 30) * 6 * (1 - (t - 8.75) / 0.55) : 0;

  const grey = ez(f, 20.4, 22.0, 0, 1);
  const punchAjournee = t >= 9.6 && t < 11.1;
  const punchJamais = t >= 21.7;

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Audio src={staticFile("voix.mp3")} endAt={sec(23.4)} />

      {/* ===== 0-3,3 s · ouverture typographique ===== */}
      {t < 3.5 && (
        <AbsoluteFill style={{ padding: `0 ${PAD}px`, justifyContent: "center", opacity: interpolate(f, [sec(3.15), sec(3.4)], [1, 0], C) }}>
          <Small f={f} words={[["J’ai", 0], ["grandi", 0.54], ["avec", 0.74], ["une", 0.94], ["obsession", 1.16]]} />
          <div style={{ marginTop: 10 }}><Big f={f} t={2.3}>médecin.</Big></div>
        </AbsoluteFill>
      )}

      {/* ===== le monde ===== */}
      {t >= 3.2 && (
        <AbsoluteFill style={{ opacity: interpolate(f, [sec(3.2), sec(3.5)], [0, 1], C), filter: `grayscale(${grey})` }}>
          <AbsoluteFill style={{ perspective: 1600, perspectiveOrigin: "50% 40%" }}>
          <AbsoluteFill style={{ transform: `rotateX(${tilt}deg)`, transformOrigin: "50% 60%", transformStyle: "preserve-3d" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0",
            translate: `${world.tx + bump}px ${world.ty}px`, scale: `${cam.s}` }}>
            {/* la carte, cachée sous le papier tant qu'on est dans le plan abstrait */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <rect x={-3000} y={-3000} width={8000} height={7000} fill={PAPER} />
              {EU.others.map((d: string, i: number) => <path key={i} d={d} fill={LAND} fillOpacity={1 - spot * 0.7} stroke={PAPER} strokeWidth={2.6 / cam.s} />)}
              <path d={EU.romania} fill={t > 14.8 ? "#E7E3DB" : LAND} stroke={PAPER} strokeWidth={3 / cam.s} />
              <path d={EU.france} fill={TONE} stroke={PAPER} strokeWidth={3 / cam.s} />
            </svg>
            {/* le papier quadrillé : prend la couleur de la France, puis s'efface */}
            {t < 12.4 && (
              <div style={{ position: "absolute", left: -3000, top: -3000, width: 8000, height: 7000,
                backgroundColor: interpolate(f, [sec(11.1), sec(11.6)], [0, 1], C) > 0.5 ? TONE : PAPER,
                opacity: 1 - ez(f, 11.65, 12.3, 0, 1) }}>
                <div style={{ position: "absolute", inset: 0, background: TONE, opacity: ez(f, 11.1, 11.6, 0, 1) }} />
                <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(42,42,39,.1) ${1.5 / cam.s}px, transparent ${1.5 / cam.s}px), linear-gradient(90deg, rgba(42,42,39,.1) ${1.5 / cam.s}px, transparent ${1.5 / cam.s}px)`,
                  backgroundSize: `${60 / cam.s}px ${60 / cam.s}px`, backgroundPosition: `${-3000 % (60 / cam.s)}px ${-3000 % (60 / cam.s)}px`, opacity: 1 - ez(f, 11.1, 11.6, 0, 1) }} />
              </div>
            )}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <path d={route} fill="none" stroke={INK} strokeOpacity={0.22} strokeWidth={5 / cam.s} strokeDasharray={`0.1 ${16 / cam.s}`} strokeLinecap="round" opacity={ez(f, 3.6, 4.2, 0, 1) * (1 - ez(f, 11.1, 11.6, 0, 1))} />
              <g transform={`translate(${WALL.x} ${WALL.y}) rotate(-40) scale(${(f >= sec(8.55) ? sp(f, 8.55, 11, 240) : 0) / cam.s})`} opacity={1 - ez(f, 11.1, 11.6, 0, 1)}><rect x={-9} y={-70} width={18} height={140} fill={BROWN} /></g>
              <defs><mask id="arcmask" maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={8000} height={7000}>
                <path d={arc} fill="none" stroke="#fff" strokeWidth={30 / cam.s} strokeLinecap="round" strokeDasharray={`${head * AL} ${AL * 2}`} />
              </mask></defs>
              <path d={arc} fill="none" stroke={PEN} strokeWidth={6 / cam.s} strokeLinecap="round" strokeDasharray={`0.1 ${16 / cam.s}`} mask="url(#arcmask)" opacity={t >= 13.6 ? 1 : 0} />
              {t >= 13.6 && head > 0.002 && (
                <g opacity={Math.min(1, 1 - ez(f, 15.45, 15.8, 0, 1) + ez(f, 19.45, 19.7, 0, 1)) * (1 - ez(f, 20.55, 20.85, 0, 1))} transform={`translate(${plane.x} ${plane.y}) rotate(${planeAngle}) scale(${2.2 / cam.s})`}>
                  <path d="M 17 0 C 15 -2, 9 -2.6, -9 -2.4 L -13 -9 L -16 -9 L -13.5 -1.8 L -15 0 L -13.5 1.8 L -16 9 L -13 9 L -9 2.4 C 9 2.6, 15 2, 17 0 Z" fill={PEN} />
                  <path d="M 4 -2 L -3 -15 L -7 -15 L -3 -2 Z M 4 2 L -3 15 L -7 15 L -3 2 Z" fill={PEN} />
                </g>
              )}
              {[S1, S2, S3].map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={12 / cam.s} fill={PAPER} stroke={INK} strokeWidth={4 / cam.s} opacity={ez(f, 3.7 + i * 0.12, 4.0 + i * 0.12, 0, 1) * (1 - ez(f, 11.1, 11.6, 0, 1))} />)}
              <circle cx={BX - 40} cy={BY - 10} r={12 / cam.s} fill={PAPER} stroke={INK} strokeWidth={4 / cam.s} opacity={ez(f, 14.6, 14.9, 0, 1) * (1 - ez(f, 20.4, 20.9, 0, 1))} />
              <circle cx={dot.x} cy={dot.y + 4 / cam.s} r={22 / cam.s} fill="rgba(42,42,39,.16)" style={{ filter: `blur(${4 / cam.s}px)` }} />
              <circle cx={dot.x} cy={dot.y} r={20 / cam.s} fill={INK} />
            </svg>
            <div style={{ opacity: 1 - ez(f, 11.1, 11.5, 0, 1) }}>
              <Tag f={f} t={4.85} x={S1.x} y={S1.y - 16 / cam.s} label="Bac S" scale={cam.s} />
              <Tag f={f} t={5.7} x={S2.x} y={S2.y - 16 / cam.s} label="Parcoursup" scale={cam.s} />
              <Tag f={f} t={6.45} x={S3.x} y={S3.y - 16 / cam.s} label="Première année" scale={cam.s} dark />
            </div>
            <div style={{ opacity: 1 - ez(f, 20.4, 20.9, 0, 1) }}><Tag f={f} t={14.7} x={BX - 40} y={BY - 10 - 16 / cam.s} label="Roumanie" scale={cam.s} dark /></div>
          </div>
          </AbsoluteFill>
          </AbsoluteFill>
          {(() => {
            const sx = (wx: number) => world.tx + wx * cam.s, sy = (wy: number) => world.ty + wy * cam.s;
            const notes: [string, number, number, number, number][] = [["compliqué", 16.6, -330, -210, -7], ["trop loin", 17.5, 110, 40, 5], ["trop cher", 18.4, -300, 150, -4]];
            return notes.map(([n, at, dx, dy, r]) => (
              <div key={n} style={{ position: "absolute", left: sx(BX - 40) + dx, top: sy(BY - 10) + dy, font: `400 64px/1 ${HAND}`, color: PEN, rotate: `${r}deg`,
                opacity: (f >= sec(at) ? 1 : 0) * (1 - ez(f, 19.2, 19.8, 0, 1)), scale: `${0.7 + 0.3 * sp(f, at, 12, 220)}`, whiteSpace: "nowrap" }}>{n} ?</div>
            ));
          })()}
          <div style={{ position: "absolute", left: PAD, top: wide ? 130 : 220, opacity: interpolate(f, [sec(3.4), sec(3.6), sec(7.6), sec(7.9)], [0, 1, 1, 0], C) }}>
            <Small f={f} words={[["Le", 3.46], ["plan", 3.62], ["était", 3.78]]} size={60} />
            <Big f={f} t={3.92} size={190}>simple.</Big>
          </div>
          <div style={{ position: "absolute", left: PAD, top: wide ? 130 : 220, opacity: interpolate(f, [sec(11.2), sec(11.4), sec(13.2), sec(13.5)], [0, 1, 1, 0], C) }}>
            <Small f={f} words={[["J’ai", 11.16], ["cherché", 11.3], ["d’autres", 11.88]]} size={60} />
            <Big f={f} t={12.2} size={190}>options.</Big>
          </div>
        </AbsoluteFill>
      )}

      {/* ===== cartons de couleur ===== */}
      {punchAjournee && (
        <AbsoluteFill style={{ background: BROWN, padding: `0 ${PAD}px`, justifyContent: "center", clipPath: `inset(${(1 - ez(f, 9.6, 9.85, 0, 1, POP)) * 100}% 0 0 0)` }}>
          <Small f={f} words={[["Les", 9.62], ["résultats :", 9.66]]} color="#EFE7E2" />
          <Big f={f} t={9.85} color={PAPER}>Ajournée.</Big>
        </AbsoluteFill>
      )}
      {punchJamais && (
        <AbsoluteFill style={{ background: INK, padding: `0 ${PAD}px`, justifyContent: "center", clipPath: `inset(0 0 ${(1 - ez(f, 21.7, 21.95, 0, 1, POP)) * 100}% 0)` }}>
          <Small f={f} words={[["Je", 21.78], ["deviendrai", 21.8], ["jamais", 22.16]]} color="#CFCBC3" />
          <div style={{ position: "relative", display: "inline-block", alignSelf: "flex-start" }}>
            <Big f={f} t={22.34} color={PAPER}>médecin.</Big>
            <svg width={900} height={300} style={{ position: "absolute", left: -20, top: 40, overflow: "visible" }}>
              <path d="M 10 150 C 260 120, 560 170, 860 128" fill="none" stroke={MUTED} strokeWidth={14} strokeLinecap="round"
                strokeDasharray={900} strokeDashoffset={interpolate(f, [sec(22.75), sec(23.15)], [900, 0], { ...C, easing: SMOOTH })} />
            </svg>
          </div>
        </AbsoluteFill>
      )}

      <Caption f={f} dark={punchAjournee || punchJamais} hidden={t < 3.4 || punchAjournee} top={wide ? H - 170 : 1470} size={wide ? 44 : 50} />
    </AbsoluteFill>
  );
};
