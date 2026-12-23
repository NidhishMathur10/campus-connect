// Renders the PWA icons from the logo in src/app/icon.svg. Run: node scripts/build-icons.mjs
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const logo = readFileSync(new URL("../src/app/icon.svg", import.meta.url));
const BG = "#0A111E";

async function icon(file, size, logoScale) {
  const inner = Math.round(size * logoScale);
  const mark = await sharp(logo, { density: 600 }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: mark, gravity: "centre" }])
    .png()
    .toFile(new URL(`../public/icons/${file}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
}

await icon("icon-192.png", 192, 0.78);
await icon("icon-512.png", 512, 0.78);
// Maskable: logo kept inside the central 80% "safe zone".
await icon("icon-maskable-512.png", 512, 0.6);
await icon("apple-touch-icon.png", 180, 0.74);
// favicon.ico: what browsers ask for by themselves (and Safari, which skips SVG icons). PNGs inside an ICO.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(logo, { density: 600 }).resize(s, s).ensureAlpha().png().toBuffer()));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(s, at);
  head.writeUInt8(s, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(pngs[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += pngs[i].length;
});
writeFileSync(new URL("../src/app/favicon.ico", import.meta.url), Buffer.concat([head, ...pngs]));

console.log("icons written");
