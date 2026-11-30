/* La goutte « Traîne » : forme calculée à chaque image.
   (cx, cy) = centre au repos ; le sol est à cy + R ; h la soulève. */
const TAU = Math.PI * 2;
const ring = (t: number, te: number, A: number, k: number, f: number) => (t < te ? 0 : A * Math.exp(-(t - te) * k) * Math.sin(TAU * f * (t - te)));

export function dropD(o: { t: number; cx: number; cy: number; R: number; vx: number; vy: number; h?: number; lands?: number[]; brakes?: number[]; pre?: number; life?: number }) {
  const { t, cx, cy, R, vx, vy } = o;
  const h = o.h ?? 0, life = o.life ?? 1, lands = o.lands ?? [], brakes = o.brakes ?? [];
  const air = h > 0.3;
  const k = Math.min(0.5, Math.hypot(vx, vy) / (1100 * (R / 30)));
  const back = Math.atan2(-vy, -vx);
  const sq = -0.12 * (o.pre ?? 0) + lands.reduce((s, te) => s + ring(t, te, -0.11, 6, 2.4), 0) + (air ? 0.06 : 0);
  const br = brakes.reduce((s, te) => s + ring(t, te, -0.1, 5, 2.5), 0);
  const w3 = [...lands, ...brakes].reduce((s, te) => s + ring(t, te, 0.05, 4, 3.5), 0);
  const idle = Math.sin((TAU * t) / 2.4);
  const ground = cy + R;
  const y0 = cy - h;
  const pts: [number, number][] = [];
  for (let i = 0; i < 120; i++) {
    const th = (i / 120) * TAU;
    const c2v = Math.cos(2 * (th - Math.PI / 2));
    const c = Math.cos(th - back);
    let r = 1 + (sq + (air ? 0 : 0.02 * idle * life)) * c2v + br * Math.cos(2 * th) + w3 * Math.cos(3 * th);
    r *= 1 + 1.1 * k * Math.max(0, c) ** 4 - 0.12 * k * Math.max(0, -c);
    r *= 1 + 0.018 * life * Math.sin(3 * th + t * 2.1);
    if (!air) r *= 1 - 0.05 * life * c2v;
    let py = y0 + R * r * Math.sin(th);
    if (!air) py = Math.min(py, ground);
    pts.push([cx + R * r * Math.cos(th), py]);
  }
  const shift = air ? 0 : ground - Math.max(...pts.map((q) => q[1]));
  return pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(2)} ${(q[1] + shift).toFixed(2)}`).join(" ") + " Z";
}
