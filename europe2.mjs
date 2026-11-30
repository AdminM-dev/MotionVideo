// Carte d'Europe pour les planches : terre (côtes), frontières intérieures, pays d'emphase. Projection conique conforme.
import { readFileSync, writeFileSync } from "node:fs";
import { feature, mesh } from "topojson-client";
import { geoConicConformal, geoPath } from "d3-geo";
const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));
const countries = feature(topo, topo.objects.countries);
const box = { type: "Feature", geometry: { type: "MultiPoint", coordinates: [[-5, 36], [19, 52], [-5, 52], [19, 36]] } };
const proj = geoConicConformal().rotate([-8, 0]).parallels([38, 50]).fitWidth(2160, box);
proj.clipExtent([[-1200, -1200], [3400, 3600]]);
const path = geoPath(proj);
const r = (s) => s.replace(/(\d+\.\d)\d+/g, "$1");
const get = (n) => r(path(countries.features.find((f) => f.properties.name === n)));
const land = r(path(feature(topo, topo.objects.land)));
const borders = r(path(mesh(topo, topo.objects.countries, (a, b) => a !== b)));
const [w, h] = [2160, Math.round(proj([19, 36])[1] - proj([-5, 52])[1])];
writeFileSync("src/europe2.json", JSON.stringify({ land, borders, france: get("France"), italy: get("Italy"), romania: get("Romania"), top: proj([-5, 52])[1], bottom: proj([19, 36])[1] }));
console.log("ok", w, h, proj([-5, 52]), proj([19, 36]));
