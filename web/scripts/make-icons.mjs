// Генерує іконки застосунку з одного SVG: node scripts/make-icons.mjs
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const INK = "#1c1b17";
const PLATE = "#fffdf8";
const YELLOW = "#ffc928";

/** Тарілка зверху з виделкою та ножем. Усе в межах кола r≈0.4 — безпечна зона maskable-іконки. */
function art(fg, plate, well) {
  return `
  <circle cx="256" cy="256" r="164" fill="${plate}" stroke="${fg}" stroke-width="18"/>
  <circle cx="256" cy="256" r="114" fill="none" stroke="${well}" stroke-width="8"/>
  <g fill="${fg}">
    <rect x="198" y="160" width="10" height="66" rx="5"/>
    <rect x="216" y="160" width="10" height="66" rx="5"/>
    <rect x="234" y="160" width="10" height="66" rx="5"/>
    <path d="M198 218 h46 v14 a23 23 0 0 1 -23 23 a23 23 0 0 1 -23 -23 z"/>
    <rect x="213" y="246" width="16" height="108" rx="8"/>
    <path d="M276 160 c30 12 38 62 30 112 h-30 z"/>
    <rect x="276" y="262" width="16" height="92" rx="8"/>
  </g>`;
}

const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${YELLOW}"/>${art(INK, PLATE, "#e9e5da")}
</svg>`;

/** Для вкладки браузера: заокруглений квадрат, щоб на темній панелі не був «плиткою». */
const rounded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="${YELLOW}"/>${art(INK, PLATE, "#e9e5da")}
</svg>`;

/** Монохромний бейдж для сповіщень Android: важить лише альфа-канал. */
const badge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${art("#fff", "none", "#fff")}</svg>`;

const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** ICO з вбудованими PNG (підтримують усі сучасні браузери). */
async function ico(svg, sizes) {
  const images = await Promise.all(sizes.map((s) => png(svg, s)));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((s, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(s >= 256 ? 0 : s, e);
    header.writeUInt8(s >= 256 ? 0 : s, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(images[i].length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += images[i].length;
  });
  return Buffer.concat([header, ...images]);
}

await writeFile("src/app/favicon.ico", await ico(rounded, [16, 32, 48]));
await writeFile("src/app/icon.svg", rounded);
await writeFile("src/app/apple-icon.png", await png(full, 180));
await writeFile("public/icons/icon-192.png", await png(full, 192));
await writeFile("public/icons/icon-512.png", await png(full, 512));
await writeFile("public/icons/badge-96.png", await png(badge, 96));
console.log("icons written");
