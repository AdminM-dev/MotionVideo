import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoMercator, geoPath } from "d3-geo";
const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));
const all = feature(topo, topo.objects.countries);
// cadre : de la Bretagne à la mer Noire
const box = { type: "Feature", geometry: { type: "Polygon", coordinates: [[[-5, 40.5], [-5, 52.5], [31, 52.5], [31, 40.5], [-5, 40.5]]] } };
const proj = geoMercator().fitExtent([[80, 120], [1840, 980]], box);
const path = geoPath(proj);
const get = n => path(all.features.find(f => f.properties.name === n));
const others = ["Germany","Italy","Spain","Switzerland","Austria","Hungary","Serbia","Bulgaria","Ukraine","Poland","Czechia","Slovakia","Slovenia","Croatia","Bosnia and Herz.","Belgium","Netherlands","Luxembourg","Moldova","Montenegro","Albania","Macedonia","Greece","United Kingdom","Denmark"]
  .map(n => all.features.find(f => f.properties.name === n)).filter(Boolean).map(f => path(f));
const paris = proj([2.35, 48.85]), buc = proj([26.1, 44.43]), center = proj([2.6, 46.8]);
writeFileSync("src/europe.json", JSON.stringify({ france: get("France"), romania: get("Romania"), others, paris, buc, center }));
console.log("ok", paris, buc);
