// Erzeugt die Platzhalterbilder für den Pixel-Reveal (960 × 540, PNG).
// Aufruf: node scripts/generate-placeholders.mjs
// Die Bilder liegen bewusst NICHT in public/, damit das scharfe Bild nicht direkt abrufbar ist.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const titles = {
  "ph-matrix": "Matrix",
  "ph-titanic": "Titanic",
  "ph-jurassic-park": "Jurassic Park",
  "ph-der-weisse-hai": "Der weisse Hai",
  "ph-inception": "Inception",
  "ph-forrest-gump": "Forrest Gump",
  "ph-toy-story": "Toy Story",
  "ph-findet-nemo": "Findet Nemo",
  "ph-der-pate": "Der Pate",
  "ph-interstellar": "Interstellar",
};

const palettes = [
  ["#ff2bd6", "#22e6ff"],
  ["#ffd23f", "#ff2bd6"],
  ["#22e6ff", "#2bff88"],
  ["#ff3b5c", "#ffd23f"],
  ["#8c7bff", "#22e6ff"],
];

function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

function svg(title, seed) {
  const [a, b] = palettes[seed % palettes.length];
  const circles = Array.from({ length: 7 }, (_, i) => {
    const s = hash(`${title}${i}`);
    return `<circle cx="${s % 960}" cy="${(s >>> 9) % 540}" r="${40 + (s % 140)}" fill="${i % 2 ? a : b}" opacity="0.35"/>`;
  }).join("");
  const size = title.length > 12 ? 92 : 120;
  const escaped = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#070a1c"/><stop offset="1" stop-color="#222a5e"/></linearGradient></defs>
  <rect width="960" height="540" fill="url(#g)"/>${circles}
  <text x="480" y="300" text-anchor="middle" font-family="Inter Display, Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="${size}" fill="#ffffff" stroke="${a}" stroke-width="3">${escaped}</text>
  <text x="480" y="500" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="22" fill="#9aa3d0">Quizit! Platzhalter · kein Filmmaterial</text>
</svg>`;
}

const dir = path.resolve("assets/pixel-placeholders");
await mkdir(dir, { recursive: true });
for (const [id, title] of Object.entries(titles)) {
  const png = await sharp(Buffer.from(svg(title, hash(id))))
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(path.join(dir, `${id}.png`), png);
  console.log(`✓ ${id}.png`);
}
