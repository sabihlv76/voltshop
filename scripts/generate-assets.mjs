// Generates the PWA icons and the sample product images. Run: node scripts/generate-assets.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const pub = (...p) => path.join(root, "public", ...p);

const bolt = (s = 1) =>
  `<path transform="scale(${s})" d="M290 60 L150 290 H245 L215 452 L365 205 H268 Z" fill="#fff"/>`;

function iconSvg(size, { maskable = false } = {}) {
  const pad = maskable ? 0 : 0; // full bleed background either way
  const inner = maskable ? 0.72 : 0.9;
  const off = (512 - 512 * inner) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2F6BFF"/><stop offset="1" stop-color="#7A3CFF"/></linearGradient></defs>
    <rect x="${pad}" y="${pad}" width="512" height="512" rx="${maskable ? 0 : 112}" fill="url(#g)"/>
    <g transform="translate(${off} ${off}) scale(${inner})">${bolt()}</g>
  </svg>`;
}

const devices = {
  phones: `<rect x="300" y="110" width="200" height="380" rx="34" fill="#11141b" stroke="#3b4252" stroke-width="6"/>
           <rect x="314" y="124" width="172" height="352" rx="24" fill="url(#s)"/>
           <circle cx="400" cy="146" r="7" fill="#0b0d12"/>`,
  laptops: `<rect x="210" y="150" width="380" height="240" rx="16" fill="#11141b" stroke="#3b4252" stroke-width="6"/>
            <rect x="226" y="166" width="348" height="208" rx="6" fill="url(#s)"/>
            <path d="M160 400 H640 L612 440 H188 Z" fill="#2a303c"/>`,
  tablets: `<rect x="250" y="120" width="300" height="360" rx="28" fill="#11141b" stroke="#3b4252" stroke-width="6"/>
            <rect x="266" y="136" width="268" height="328" rx="14" fill="url(#s)"/>`,
  audio: `<path d="M260 330 V280 a140 140 0 0 1 280 0 V330" fill="none" stroke="#2a303c" stroke-width="26"/>
          <rect x="226" y="300" width="80" height="140" rx="36" fill="url(#s)"/>
          <rect x="494" y="300" width="80" height="140" rx="36" fill="url(#s)"/>`,
  watches: `<rect x="350" y="70" width="100" height="120" rx="20" fill="#2a303c"/>
            <rect x="350" y="410" width="100" height="120" rx="20" fill="#2a303c"/>
            <rect x="310" y="180" width="180" height="240" rx="48" fill="#11141b" stroke="#3b4252" stroke-width="6"/>
            <rect x="328" y="198" width="144" height="204" rx="34" fill="url(#s)"/>`,
  gaming: `<path d="M250 250 h300 a90 90 0 0 1 82 126 l-30 64 a40 40 0 0 1 -66 8 l-46 -58 h-180 l-46 58 a40 40 0 0 1 -66 -8 l-30 -64 a90 90 0 0 1 82 -126z" fill="url(#s)"/>
           <circle cx="300" cy="320" r="18" fill="#0b0d12"/><circle cx="500" cy="300" r="14" fill="#0b0d12"/><circle cx="530" cy="335" r="14" fill="#0b0d12"/>`,
  tv: `<rect x="140" y="120" width="520" height="310" rx="12" fill="#11141b" stroke="#3b4252" stroke-width="6"/>
       <rect x="154" y="134" width="492" height="282" rx="4" fill="url(#s)"/>
       <rect x="370" y="430" width="60" height="40" fill="#2a303c"/><rect x="300" y="468" width="200" height="14" rx="7" fill="#2a303c"/>`,
  accessories: `<rect x="290" y="140" width="220" height="320" rx="36" fill="url(#s)"/>
                <rect x="370" y="420" width="60" height="16" rx="8" fill="#0b0d12"/>
                <path d="M400 140 C400 80 560 80 560 160 V420" fill="none" stroke="#2a303c" stroke-width="14"/>`,
};

const palettes = {
  a: ["#1b2a55", "#0b0d12", "#2F6BFF", "#7A3CFF"],
  b: ["#123a33", "#0b0d12", "#00E58F", "#2F6BFF"],
};

function productSvg(device, [bg1, bg2, s1, s2]) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <radialGradient id="bg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></radialGradient>
      <linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#bg)"/>
    <ellipse cx="400" cy="530" rx="240" ry="18" fill="#000" opacity="0.35"/>
    ${devices[device]}
  </svg>`;
}

const out = [];
for (const [device] of Object.entries(devices)) {
  for (const [variant, pal] of Object.entries(palettes)) {
    const file = pub("seed", `${device}-${variant}.webp`);
    await sharp(Buffer.from(productSvg(device, pal))).webp({ quality: 85 }).toFile(file);
    out.push(file);
  }
}

const icons = [
  ["icons/icon-192.png", 192, false],
  ["icons/icon-512.png", 512, false],
  ["icons/maskable-512.png", 512, true],
  ["icons/apple-touch-icon.png", 180, true],
  ["icons/badge-96.png", 96, false],
];
for (const [name, size, maskable] of icons) {
  await sharp(Buffer.from(iconSvg(size, { maskable }))).resize(size, size).png().toFile(pub(name));
  out.push(pub(name));
}
fs.writeFileSync(path.join(root, "src", "app", "icon.svg"), iconSvg(512));
console.log(`Wrote ${out.length} files`);
