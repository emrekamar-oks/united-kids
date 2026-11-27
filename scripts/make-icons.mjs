// Uygulama simgelerini Pıtır'ın yüzünden üretir (PNG).
// Kullanım: node scripts/make-icons.mjs
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const BG = "#FDE2A8";

// Avatarın kafası (app/cocuk/[id]/sohbet/baby-avatar.tsx ile aynı çizim)
const head = `
  <circle cx="44" cy="104" r="16" fill="#FFDCC7"/>
  <circle cx="196" cy="104" r="16" fill="#FFDCC7"/>
  <circle cx="44" cy="104" r="8" fill="#FFC4AA"/>
  <circle cx="196" cy="104" r="8" fill="#FFC4AA"/>
  <circle cx="120" cy="104" r="78" fill="#FFDCC7"/>
  <path d="M112 30 C126 18 142 30 134 42 C128 50 116 46 120 38" fill="none" stroke="#8A5A3C" stroke-width="6" stroke-linecap="round"/>
  <path d="M104 34 C100 26 106 20 112 22" fill="none" stroke="#8A5A3C" stroke-width="5" stroke-linecap="round"/>
  <g transform="translate(150 40) rotate(18)">
    <path d="M0 0 L-22 -12 L-22 12 Z" fill="#FF7FA8"/>
    <path d="M0 0 L22 -12 L22 12 Z" fill="#FF7FA8"/>
    <circle cx="0" cy="0" r="7" fill="#FF5C93"/>
  </g>
  <ellipse cx="90" cy="102" rx="13" ry="16" fill="#2B2350"/>
  <circle cx="95" cy="95" r="5" fill="#fff"/>
  <circle cx="86" cy="108" r="2.5" fill="#fff"/>
  <ellipse cx="150" cy="102" rx="13" ry="16" fill="#2B2350"/>
  <circle cx="155" cy="95" r="5" fill="#fff"/>
  <circle cx="146" cy="108" r="2.5" fill="#fff"/>
  <ellipse cx="70" cy="130" rx="14" ry="9" fill="#FF9EBB" opacity="0.55"/>
  <ellipse cx="170" cy="130" rx="14" ry="9" fill="#FF9EBB" opacity="0.55"/>
  <path d="M104 134 Q120 150 136 134" fill="none" stroke="#C2475F" stroke-width="5" stroke-linecap="round"/>
`;

// scale: kafanın simgeyi ne kadar doldurduğu (maskable için daha küçük; güvenli alan)
function svg({ rounded, scale }) {
  const size = 512;
  const headW = 200; // kafa çiziminin yaklaşık genişliği (x: 20..220)
  const s = (size * scale) / headW;
  const tx = size / 2 - 120 * s;
  const ty = size / 2 - 100 * s;
  const bg = rounded
    ? `<rect width="${size}" height="${size}" rx="112" fill="${BG}"/>`
    : `<rect width="${size}" height="${size}" fill="${BG}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${bg}<g transform="translate(${tx} ${ty}) scale(${s})">${head}</g></svg>`;
}

async function png(file, width, opts) {
  await sharp(Buffer.from(svg(opts))).resize(width, width).png().toFile(file);
  console.log("yazıldı:", file);
}

await mkdir("public/icons", { recursive: true });
// Android / manifest
await png("public/icons/icon-192.png", 192, { rounded: true, scale: 0.78 });
await png("public/icons/icon-512.png", 512, { rounded: true, scale: 0.78 });
// Maskable: köşesiz, kafa güvenli alanda (%60)
await png("public/icons/maskable-512.png", 512, { rounded: false, scale: 0.6 });
// iOS ana ekran (köşeleri iOS yuvarlar) ve sekme simgesi
await png("app/apple-icon.png", 180, { rounded: false, scale: 0.74 });
await png("app/icon.png", 64, { rounded: true, scale: 0.82 });
