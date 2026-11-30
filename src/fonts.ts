import { continueRender, delayRender, staticFile } from "remotion";

const faces: [string, string, string, string][] = [
  ["PM Serif", "dm-serif-display-latin-400-normal.woff2", "normal", "400"],
  ["PM Sans", "dm-sans-latin-600-normal.woff2", "normal", "500"],
  ["PM Sans", "dm-sans-latin-400-normal.woff2", "normal", "400"],
  ["PM Sans", "dm-sans-latin-700-normal.woff2", "normal", "700"],
  ["PM Mono", "dm-mono-latin-400-normal.woff2", "normal", "400"],
  ["PM Hand", "gochi-hand.woff2", "normal", "400"],
  ["PM Apple", "homemade-apple-latin-400-normal.woff2", "normal", "400"],
];

const handle = delayRender("Polices Plan M");
let done = false;
const finish = () => { if (!done) { done = true; continueRender(handle); } };
setTimeout(finish, 15000);
Promise.all(
  faces.map(([family, file, style, weight]) => {
    const ff = new FontFace(family, `url(${staticFile("fonts/" + file)})`, { style, weight });
    return ff.load().then((loaded) => document.fonts.add(loaded));
  })
).then(finish).catch(finish);

export const SERIF = '"PM Serif", Georgia, serif';
export const SANS = '"PM Sans", sans-serif';
export const MONO = '"PM Mono", monospace';
export const HAND = '"PM Hand", cursive';
export const APPLE = '"PM Apple", cursive';
