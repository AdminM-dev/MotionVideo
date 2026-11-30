import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SERIF } from "../fonts";
const SHOW = false;
// superposition : logo PNG (rouge, transparent) et texte vectoriel
export const LogoTest: React.FC<{ fs: number; dx: number; dy: number }> = ({ fs, dx, dy }) => (
  <AbsoluteFill style={{ background: "#FDFCFB" }}>
    <div style={{ position: "absolute", left: 100 + dx, top: 100 + dy, font: `400 ${fs}px/1 ${SERIF}`, color: "#2A2A27", whiteSpace: "nowrap", letterSpacing: "-0.037em" }}>Plan M</div>
    <Img src={staticFile("logos/logo-plan-m-charbon.png")} style={{ position: "absolute", left: 100, top: 100, width: 805, opacity: 0.5, filter: "sepia(1) saturate(8)", display: SHOW ? "block" : "none" }} />
  </AbsoluteFill>
);
