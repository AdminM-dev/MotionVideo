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
const find = (n) => countries.features.find((f) => f.properties.name === n);
// sans trous intérieurs (Saint-Marin, Vatican…)
const outer = (f) => ({ ...f, geometry: f.geometry.type === "Polygon" ? { type: "Polygon", coordinates: [f.geometry.coordinates[0]] } : { type: "MultiPolygon", coordinates: f.geometry.coordinates.map((p) => [p[0]]) } });
const get = (n) => r(path(outer(find(n))));
const landF = feature(topo, topo.objects.land);
const land = r(path(landF));
// côtes des grandes terres seulement, pour les lignes d'eau
const big = { type: "MultiPolygon", coordinates: landF.features.flatMap((f) => f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).filter((c) => path.area({ type: "Polygon", coordinates: c }) > 1500) };
const landBig = r(path(big));
const borders = r(path(mesh(topo, topo.objects.countries, (a, b) => a !== b)));
const [w, h] = [2160, Math.round(proj([19, 36])[1] - proj([-5, 52])[1])];
writeFileSync("src/europe2.json", JSON.stringify({ land, landBig, centers: { france: proj([2.4, 46.7]).map(Math.round), italy: proj([12.9, 42.4]).map(Math.round), romania: proj([24.9, 45.9]).map(Math.round) }, borders, france: get("France"), italy: get("Italy"), romania: get("Romania"), top: proj([-5, 52])[1], bottom: proj([19, 36])[1] }));
console.log("ok", w, h, proj([-5, 52]), proj([19, 36]));
