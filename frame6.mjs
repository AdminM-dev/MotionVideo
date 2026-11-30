import { writeFileSync } from "node:fs";
const INK = "#2A2A27", PAPER = "#FDFCFB", PEN = "#22398C", MINT = "#BFE0D6", MUTED = "#8E8B84", TONE = "#EFEDE8";
const font = (n, f) => `@font-face{font-family:"${n}";src:url(public/fonts/${f})}`;
// tout est posé sur la grille de 60 px
const G = 60;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${font("PM Serif","dm-serif-display-latin-400-normal.woff2")}${font("PM Sans","dm-sans-latin-600-normal.woff2")}${font("PM Mono","dm-mono-latin-400-normal.woff2")}${font("PM Hand","gochi-hand.woff2")}
*{margin:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden;background:${PAPER}}
body{background-image:linear-gradient(rgba(42,42,39,.1) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(42,42,39,.1) 1.5px,transparent 1.5px);background-size:${G}px ${G}px}
.t{position:absolute;font-family:"PM Serif",serif;color:${INK};letter-spacing:-.02em;line-height:1}
.s{position:absolute;font-family:"PM Sans",sans-serif;font-weight:600;color:${INK};font-size:30px;line-height:1.3}
.field{position:absolute}
.h{position:absolute;font-family:"PM Hand",cursive;color:${PEN};line-height:1}
.sub{position:absolute;left:50%;bottom:54px;transform:translateX(-50%);font:500 32px/1.3 "PM Sans",sans-serif;color:#fff;background:${INK};padding:12px 26px;white-space:nowrap}
</style></head><body>
<div class="t" style="left:${2*G}px;top:${2*G-12}px;font-size:96px">Deux cursus, deux portes</div>
<!-- le point de départ -->
<div class="field" style="left:${2*G}px;top:${7*G}px;width:${5*G}px;height:${3*G}px;background:${INK}"></div>
<div class="t" style="left:${2*G+36}px;top:${7*G+44}px;font-size:46px;color:${PAPER}">Médecine<br>en Italie</div>
<!-- les deux cursus -->
<div class="field" style="left:${13*G}px;top:${4*G}px;width:${16*G}px;height:${3*G}px;background:${TONE}"></div>
<div class="t" style="left:${13*G+40}px;top:${4*G+38}px;font-size:56px;color:#6B6A62">Médecine en italien</div>
<div class="s" style="left:${13*G+42}px;top:${4*G+112}px;color:#6B6A62">Cours en italien · sa propre voie d’accès</div>
<div class="field" style="left:${13*G}px;top:${10*G}px;width:${16*G}px;height:${3*G}px;background:${MINT}"></div>
<div class="t" style="left:${13*G+40}px;top:${10*G+38}px;font-size:56px">Médecine en anglais</div>
<div class="s" style="left:${13*G+42}px;top:${10*G+112}px">Cours en anglais · un concours : l’IMAT</div>
<svg width="1920" height="1080" style="position:absolute;inset:0">
 <!-- branches orthogonales, calées sur la grille, angles arrondis -->
 <path d="M ${7*G} ${8.5*G} H ${10*G - 30} Q ${10*G} ${8.5*G} ${10*G} ${8.5*G - 30} V ${5.5*G + 30} Q ${10*G} ${5.5*G} ${10*G + 30} ${5.5*G} H ${13*G}" fill="none" stroke="${MUTED}" stroke-width="5"/>
 <path d="M ${10*G} ${8.5*G} V ${11.5*G - 30} Q ${10*G} ${11.5*G} ${10*G + 30} ${11.5*G} H ${13*G}" fill="none" stroke="${INK}" stroke-width="5"/>
 <circle cx="${10*G}" cy="${8.5*G}" r="11" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>
 <!-- la seule trace de main : une flèche au stylo -->
 <path d="M 1450 548 C 1400 560, 1380 600, 1395 640" fill="none" stroke="${PEN}" stroke-width="5" stroke-linecap="round"/>
 <path d="M 1376 618 L 1395 642 L 1414 620" fill="none" stroke="${PEN}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
<div class="h" style="left:1470px;top:470px;font-size:48px;transform:rotate(-6deg)">c’est ici<br>qu’on va</div>
<div class="sub">En Italie, médecine existe en italien et en anglais : deux cursus, avec deux voies d’accès.</div>
</body></html>`;
writeFileSync("frame-6.html", html); console.log("ok");
