import { readFileSync, writeFileSync } from "node:fs";
const M = JSON.parse(readFileSync("italy-880x940.json", "utf8"));
const FONTS = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono&family=DM+Sans:wght@500&family=DM+Serif+Display:ital@0;1&family=Gochi+Hand&display=swap">`;
const INK = "#2A2A27", PAPER = "#FDFCFB", PEN = "#22398C", MINT = "#BFE0D6";
const lands = [...M.neigh, M.d];
// lignes d'eau : traits concentriques autour des côtes (technique des cartes gravées)
let water = "";
for (let k = 13; k >= 1; k--) {
  const w = k * 15;
  water += lands.map(d => `<path d="${d}" fill="none" stroke="${INK}" stroke-opacity="${(0.05 + (14 - k) * 0.012).toFixed(3)}" stroke-width="${w}" stroke-linejoin="round"/>`).join("");
  water += lands.map(d => `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${w - 3.2}" stroke-linejoin="round"/>`).join("");
}
const cities = Object.entries(M.pts);
const named = { Milan: [18, -14, "start"], Turin: [-18, 6, "end"], Bologne: [18, 4, "start"], Rome: [-26, 34, "end"], Naples: [-20, 10, "end"], Bari: [18, -8, "start"], Cagliari: [-20, 6, "end"], Catane: [-20, 8, "end"], Padoue: [16, 30, "start"], Florence: [-18, 26, "end"] };
const sym = ([k, [x, y]]) => `<g><circle cx="${x}" cy="${y}" r="9" fill="${PAPER}" stroke="${INK}" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="3.6" fill="${INK}"/>${named[k] ? `<text x="${x + named[k][0]}" y="${y + named[k][1]}" text-anchor="${named[k][2]}" font-family="DM Serif Display" font-size="25" fill="${INK}">${k}</text>` : ""}</g>`;
const html = `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
*{margin:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden;background:${PAPER}}
.num{position:absolute;left:120px;top:150px;font:400 400px/0.8 "DM Serif Display",serif;letter-spacing:-.045em;color:${INK}}
.lab{position:absolute;left:128px;top:520px;font:400 88px/1 "DM Serif Display",serif;letter-spacing:-.02em;color:${INK};width:780px}
.hl{position:relative;display:inline-block;z-index:0}
.hl::before{content:"";position:absolute;left:-10px;right:-12px;top:50%;height:46%;background:${MINT};z-index:-1;transform:rotate(-1.3deg);border-radius:2px 8px 3px 10px}
.src{position:absolute;left:130px;top:830px;font:400 21px "DM Mono",monospace;color:#6B6A62}
.note{position:absolute;font:400 52px/1 "Gochi Hand",cursive;color:${PEN}}
.sub{position:absolute;left:50%;bottom:54px;transform:translateX(-50%);font:500 34px/1.3 "DM Sans",sans-serif;color:#fff;background:${INK};padding:12px 26px;white-space:nowrap}
</style></head><body>
<svg width="1000" height="1080" viewBox="-60 -40 1000 1080" style="position:absolute;left:920px;top:0">
 <defs><clipPath id="it"><path d="${M.d}"/></clipPath></defs>
 ${water}
 ${M.neigh.map(d => `<path d="${d}" fill="${PAPER}" stroke="${INK}" stroke-opacity=".45" stroke-width="1.6"/>`).join("")}
 <path d="${M.d}" fill="${PAPER}"/>
 <path d="${M.d}" fill="none" stroke="${MINT}" stroke-width="34" clip-path="url(#it)" stroke-linejoin="round"/>
 <path d="${M.d}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
 ${cities.map(sym).join("")}
 <text x="250" y="690" font-family="DM Serif Display" font-size="30" letter-spacing="14" fill="${INK}" fill-opacity=".55">MARE TIRRENO</text>
 <path d="M ${M.pts.Rome[0] - 46} ${M.pts.Rome[1] + 6} C ${M.pts.Rome[0] - 40} ${M.pts.Rome[1] - 52}, ${M.pts.Rome[0] + 50} ${M.pts.Rome[1] - 50}, ${M.pts.Rome[0] + 44} ${M.pts.Rome[1] + 2} S ${M.pts.Rome[0] - 30} ${M.pts.Rome[1] + 52}, ${M.pts.Rome[0] - 50} ${M.pts.Rome[1] - 4}" fill="none" stroke="${PEN}" stroke-width="4.5" stroke-linecap="round"/>
</svg>
<div class="num">17</div>
<div class="lab">universités <span class="hl">publiques</span><br>en anglais</div>
<div class="src">Décret MUR n° 1005 du 6 août 2026</div>
<div class="note" style="left:1520px;top:420px;transform:rotate(-7deg)">deux rien<br>qu’à Rome</div>
<div class="sub">En 2026, elles étaient 17 à proposer médecine en anglais, du Piémont à la Sicile.</div>
</body></html>`;
writeFileSync("frame-4.html", html); console.log("ok");
