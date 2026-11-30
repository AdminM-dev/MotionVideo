// Villes des universités publiques (posts du compte) projetées avec la même projection que europe2.json
import { readFileSync, writeFileSync } from "node:fs";
import { geoConicConformal } from "d3-geo";
const box = { type: "Feature", geometry: { type: "MultiPoint", coordinates: [[-5, 36], [19, 52], [-5, 52], [19, 36]] } };
const proj = geoConicConformal().rotate([-8, 0]).parallels([38, 50]).fitWidth(2160, box);
const villes = { Milan: [9.19, 45.46, 2], "Padoue": [11.88, 45.41, 1], Pavie: [9.16, 45.19, 1], Turin: [7.69, 45.07, 1], Parme: [10.33, 44.80, 1], Bologne: [11.34, 44.49, 1], Florence: [11.26, 43.77, 1], "Ancône": [13.52, 43.62, 1], Rome: [12.50, 41.90, 2], Bari: [16.87, 41.12, 1], Naples: [14.27, 40.85, 2], Cagliari: [9.11, 39.22, 1], Messine: [15.55, 38.19, 1], Catane: [15.09, 37.50, 1] };
const out = Object.fromEntries(Object.entries(villes).map(([k, [lon, lat, n]]) => [k, [...proj([lon, lat]).map((v) => Math.round(v)), n]]));
const eu = JSON.parse(readFileSync("src/europe2.json", "utf8"));
eu.villes = out;
writeFileSync("src/europe2.json", JSON.stringify(eu));
console.log(out);
