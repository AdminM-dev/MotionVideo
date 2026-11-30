import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoMercator, geoPath } from "d3-geo";
const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));
const all = feature(topo, topo.objects.countries);
const italy = all.features.find(f => f.properties.name === "Italy");
const [W, H] = [process.argv[2] ? +process.argv[2] : 700, process.argv[3] ? +process.argv[3] : 860];
const proj = geoMercator().fitExtent([[20, 20], [W - 20, H - 20]], italy);
const path = geoPath(proj);
const cities = { Milan:[9.19,45.46], Pavie:[9.16,45.19], Turin:[7.69,45.07], Padoue:[11.88,45.41], Parme:[10.33,44.80], Bologne:[11.34,44.49], Florence:[11.25,43.77], Ancône:[13.52,43.62], Rome:[12.50,41.90], Naples:[14.27,40.85], Bari:[16.87,41.12], Cagliari:[9.12,39.22], Messine:[15.55,38.19], Catane:[15.09,37.50] };
const pts = Object.fromEntries(Object.entries(cities).map(([k, v]) => [k, proj(v).map(n => +n.toFixed(1))]));
// neighbours outline for context (France, Switzerland, Austria, Slovenia)
const neigh = all.features.filter(f => ["France","Switzerland","Austria","Slovenia","Croatia"].includes(f.properties.name)).map(f => path(f));
writeFileSync(`italy-${W}x${H}.json`, JSON.stringify({ W, H, d: path(italy), pts, neigh }));
console.log("ok", path(italy).length);
