import React from "react";
import { AbsoluteFill } from "remotion";
import { SANS } from "../fonts";
import EU from "../europe2.json";

/* Planche — la carte dans la palette. Quatre traitements de la mer (images fixes). */
const INK = "#2A2A27", PAPER = "#FDFCFB", MINT = "#BFE0D6", PEN = "#22398C";
export type Sea = "lignes" | "gris" | "bleu" | "quadrillage";
const SEA_BG: Record<Sea, string> = { lignes: PAPER, gris: "#EEEFED", bleu: "#E6E9F2", quadrillage: PAPER };
const NAMES: Record<Sea, string> = { lignes: "A. Lignes d'eau", gris: "B. Gris froid", bleu: "C. Bleu pâle", quadrillage: "D. Quadrillage" };

export const CarteMer: React.FC<{ sea: Sea; cx: number; cy: number; s: number }> = ({ sea, cx, cy, s }) => {
  const sw = (px: number) => px / s; // épaisseur constante à l'écran
  return (
    <AbsoluteFill style={{ background: SEA_BG[sea] }}>
      {sea === "quadrillage" && <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(42,42,39,.1) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(42,42,39,.1) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px" }} />}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 960) scale(${s}) translate(${-cx} ${-cy})`}>
          {sea === "lignes" && [44, 30, 16].map((w, i) => (
            <g key={w}>
              <path d={EU.land} fill="none" stroke={INK} strokeOpacity={0.22 - i * 0.03} strokeWidth={sw(w + 2.4)} strokeLinejoin="round" />
              <path d={EU.land} fill="none" stroke={PAPER} strokeWidth={sw(w)} strokeLinejoin="round" />
            </g>
          ))}
          <path d={EU.land} fill={PAPER} />
          <path d={EU.italy} fill={MINT} />
          <path d={EU.borders} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={sw(1.5)} strokeLinejoin="round" />
          <path d={EU.land} fill="none" stroke={INK} strokeWidth={sw(2.6)} strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 60, top: 60, font: `500 44px/1 ${SANS}`, color: INK, background: PAPER, padding: "14px 20px" }}>{NAMES[sea]}</div>
    </AbsoluteFill>
  );
};
