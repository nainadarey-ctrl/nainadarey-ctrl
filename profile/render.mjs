import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as simpleIcons from "simple-icons";
import subsetFont from "subset-font";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CONFIG_PATH = path.join(__dirname, "config.json");
const DATA_PATH = path.join(__dirname, "data", "github.json");
const CARDS_DIR = path.join(__dirname, "cards");
const README_PATH = path.join(ROOT, "README.md");

const LOOP_SECONDS = 12;

const FONT_400_PATH = path.join(
  ROOT,
  "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2"
);
const FONT_700_PATH = path.join(
  ROOT,
  "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2"
);

const FONT_400_RAW = fs.readFileSync(FONT_400_PATH);
const FONT_700_RAW = fs.readFileSync(FONT_700_PATH);

const ICON_BY_SLUG = new Map();
for (const entry of Object.values(simpleIcons)) {
  if (entry && typeof entry === "object" && entry.slug && entry.path) {
    ICON_BY_SLUG.set(entry.slug, entry);
  }
}

// Minimal crisp fallback icons when a brand logo is unavailable in simple-icons
const FALLBACK_ICONS = {
  linkedin: {
    type: "fill",
    viewBox: "0 0 24 24",
    body: `<path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V23h-4V8zm7.5 0h3.8v2.05h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V23h-4v-7.9c0-1.88-.03-4.3-2.62-4.3-2.62 0-3.02 2.05-3.02 4.16V23h-4V8z"/>`,
  },
  mail: {
    type: "stroke",
    viewBox: "0 0 24 24",
    body: `<rect x="2" y="4" width="20" height="16" rx="2.5" stroke-width="2" fill="none"/><path d="M3 6.5l9 6.5 9-6.5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  },
  code: {
    type: "stroke",
    viewBox: "0 0 24 24",
    body: `<path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  },
};

const PIXEL_FONT_5X7 = {
  A: [
    "01110",
    "10001",
    "10001",
    "11111",
    "10001",
    "10001",
    "10001",
  ],
  B: [
    "11110",
    "10001",
    "10001",
    "11110",
    "10001",
    "10001",
    "11110",
  ],
  C: [
    "01110",
    "10001",
    "10000",
    "10000",
    "10000",
    "10001",
    "01110",
  ],
  D: [
    "11110",
    "10001",
    "10001",
    "10001",
    "10001",
    "10001",
    "11110",
  ],
  E: [
    "11111",
    "10000",
    "10000",
    "11110",
    "10000",
    "10000",
    "11111",
  ],
  F: [
    "11111",
    "10000",
    "10000",
    "11110",
    "10000",
    "10000",
    "10000",
  ],
  G: [
    "01110",
    "10001",
    "10000",
    "10111",
    "10001",
    "10001",
    "01110",
  ],
  H: [
    "10001",
    "10001",
    "10001",
    "11111",
    "10001",
    "10001",
    "10001",
  ],
  I: [
    "11111",
    "00100",
    "00100",
    "00100",
    "00100",
    "00100",
    "11111",
  ],
  J: [
    "00111",
    "00010",
    "00010",
    "00010",
    "10010",
    "10010",
    "01100",
  ],
  K: [
    "10001",
    "10010",
    "10100",
    "11000",
    "10100",
    "10010",
    "10001",
  ],
  L: [
    "10000",
    "10000",
    "10000",
    "10000",
    "10000",
    "10000",
    "11111",
  ],
  M: [
    "10001",
    "11011",
    "10101",
    "10101",
    "10001",
    "10001",
    "10001",
  ],
  N: [
    "10001",
    "11001",
    "10101",
    "10011",
    "10001",
    "10001",
    "10001",
  ],
  O: [
    "01110",
    "10001",
    "10001",
    "10001",
    "10001",
    "10001",
    "01110",
  ],
  P: [
    "11110",
    "10001",
    "10001",
    "11110",
    "10000",
    "10000",
    "10000",
  ],
  Q: [
    "01110",
    "10001",
    "10001",
    "10001",
    "10101",
    "10010",
    "01101",
  ],
  R: [
    "11110",
    "10001",
    "10001",
    "11110",
    "10100",
    "10010",
    "10001",
  ],
  S: [
    "01111",
    "10000",
    "10000",
    "01110",
    "00001",
    "00001",
    "11110",
  ],
  T: [
    "11111",
    "00100",
    "00100",
    "00100",
    "00100",
    "00100",
    "00100",
  ],
  U: [
    "10001",
    "10001",
    "10001",
    "10001",
    "10001",
    "10001",
    "01110",
  ],
  V: [
    "10001",
    "10001",
    "10001",
    "10001",
    "10001",
    "01010",
    "00100",
  ],
  W: [
    "10001",
    "10001",
    "10001",
    "10101",
    "10101",
    "11011",
    "10001",
  ],
  X: [
    "10001",
    "10001",
    "01010",
    "00100",
    "01010",
    "10001",
    "10001",
  ],
  Y: [
    "10001",
    "10001",
    "01010",
    "00100",
    "00100",
    "00100",
    "00100",
  ],
  Z: [
    "11111",
    "00001",
    "00010",
    "00100",
    "01000",
    "10000",
    "11111",
  ],
  " ": [
    "000",
    "000",
    "000",
    "000",
    "000",
    "000",
    "000",
  ],
};

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shortHash(text) {
  return crypto.createHash("sha1").update(String(text)).digest("hex").slice(0, 7);
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = String(text ?? "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    // Append remaining words if we hit maxLines? Trim cleanly with ellipsis if truncated
    const consumedCount = lines.join(" ").split(/\s+/).filter(Boolean).length + current.split(/\s+/).filter(Boolean).length;
    if (consumedCount < words.length) {
      const rest = words.slice(lines.join(" ").split(/\s+/).filter(Boolean).length).join(" ");
      current = rest.length > maxChars ? `${rest.slice(0, maxChars - 1).trimEnd()}…` : rest;
    }
    lines.push(current);
  }
  return lines;
}

function formatDateShort(iso) {
  if (!iso) return "—";
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function allocateSquares(languages, totalSquares = 100) {
  if (!languages.length) return [];
  const exact = languages.map((l) => (l.percentage / 100) * totalSquares);
  const floors = exact.map((v) => Math.floor(v));
  let remainder = totalSquares - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < order.length && remainder > 0; k += 1) {
    floors[order[k].i] += 1;
    remainder -= 1;
  }
  // Ensure any non-zero language with tiny share gets visibility when possible?
  // Rounding to exact largest-remainder strictly matches actual % per square.
  return languages.map((lang, i) => ({
    ...lang,
    squares: floors[i],
  }));
}

function buildWaveKeyframes({
  prefix = "w",
  waves = 20,
  buildStart = 0,
  buildSpan = 26,
  fadeSpan = 5,
  clearStart = 84,
  clearSpan = 9,
  clearFade = 5,
  fromTransform = "scale(0.35)",
  toTransform = "scale(1)",
  extraReset = "",
  origin = "center",
}) {
  const rules = [];
  for (let i = 0; i < waves; i += 1) {
    const t = waves > 1 ? i / (waves - 1) : 0;
    const s = Number((buildStart + t * buildSpan).toFixed(2));
    const e = Number(Math.min(clearStart - 1, s + fadeSpan).toFixed(2));
    const cs = Number((clearStart + t * clearSpan).toFixed(2));
    const ce = Number(Math.min(99.5, cs + clearFade).toFixed(2));
    rules.push(`
@keyframes ${prefix}k${i} {
  0%, ${s}% { opacity: 0; transform: ${fromTransform}; ${extraReset} }
  ${e}%, ${cs}% { opacity: 1; transform: ${toTransform}; }
  ${ce}%, 100% { opacity: 0; transform: ${fromTransform}; ${extraReset} }
}
.${prefix}${i} {
  transform-box: fill-box;
  transform-origin: ${origin};
  animation: ${prefix}k${i} ${LOOP_SECONDS}s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}`);
  }
  return rules.join("\n");
}

function renderIconSvg(slug, x, y, size, color) {
  const si = ICON_BY_SLUG.get(slug);
  if (si) {
    return `<g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(size / 24).toFixed(4)})"><path fill="${color}" d="${si.path}"/></g>`;
  }
  const fb = FALLBACK_ICONS[slug] || FALLBACK_ICONS.code;
  const paintAttr = fb.type === "fill" ? `fill="${color}"` : `stroke="${color}" fill="none"`;
  return `<g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(size / 24).toFixed(4)})" ${paintAttr}>${fb.body}</g>`;
}

const fontSubsetCache = new Map();

async function buildFontCss(textSample) {
  const baseChars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?@#%&*()[]{}<>/-_+='\"$→↗✓•·|—–… ";
  const uniqueChars = [...new Set(`${baseChars}${textSample}`)].sort().join("");
  if (fontSubsetCache.has(uniqueChars)) {
    return fontSubsetCache.get(uniqueChars);
  }
  const [sub400, sub700] = await Promise.all([
    subsetFont(FONT_400_RAW, uniqueChars, { targetFormat: "woff2" }),
    subsetFont(FONT_700_RAW, uniqueChars, { targetFormat: "woff2" }),
  ]);
  const b400 = Buffer.from(sub400).toString("base64");
  const b700 = Buffer.from(sub700).toString("base64");
  const css = `
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 400;
  font-display: block;
  src: url(data:font/woff2;base64,${b400}) format('woff2');
}
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 700;
  font-display: block;
  src: url(data:font/woff2;base64,${b700}) format('woff2');
}`;
  fontSubsetCache.set(uniqueChars, css);
  return css;
}

function wrapSvg({ width, height, title, css, defs = "", body, fontCss }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <defs>${defs}</defs>
  <style>${fontCss}
* { box-sizing: border-box; }
.mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
${css}
@media (prefers-reduced-motion: reduce) {
  .anim, [class^="wp"], [class^="wl"], [class^="wt"], [class^="wc"], [class^="wb"], [class^="st"], [class^="sd"], [class^="sn"], [class^="lg"], [class^="cg"], [class^="sk"], [class^="ph"], [class^="pr"], .pc-main, [class^="sb"], [class^="fb"], .fd-done, .pulse-dot {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
  .sweep-bar { animation: none !important; opacity: 0 !important; }
}
  </style>
  ${body}
</svg>
`;
}

function cardFrame(width, height, p, { rx = 16, showTopBar = true, barSquares = 12 } = {}) {
  const parts = [
    `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${rx}" fill="${p.bg}" stroke="${p.border}" stroke-width="1"/>`,
  ];
  if (showTopBar) {
    const segW = 10;
    const gap = 4;
    const startX = 24;
    for (let i = 0; i < barSquares; i += 1) {
      const shadeIdx = Math.min(p.shades.length - 1, Math.floor((i / barSquares) * p.shades.length));
      parts.push(
        `<rect x="${startX + i * (segW + gap)}" y="0" width="${segW}" height="3" rx="1" fill="${p.shades[p.shades.length - 1 - shadeIdx]}" opacity="${(0.95 - i * 0.06).toFixed(2)}"/>`
      );
    }
  }
  return parts.join("");
}

function getBrandIconColor(slug, mode, fallbackColor) {
  const si = ICON_BY_SLUG.get(slug);
  if (!si?.hex) return fallbackColor;
  const hex = `#${si.hex}`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Lift very dark brand icons (Next.js, Express, GitHub) on dark cards
  if (mode === "dark" && lum < 45) return "#FCE7F3";
  // Darken ultra-light brand icons on light cards
  if (mode === "light" && lum > 235) return "#1F1019";
  return hex;
}

// ---------- Avatar 40x40 pixelization (flood-filled bg + natural contrast) ----------
async function computePortraitGrid(avatarPath, gridSize = 40) {
  const fullPath = path.resolve(ROOT, avatarPath);
  const meta = await sharp(fullPath).metadata();
  const w = meta.width;
  const h = meta.height;

  // Tight portrait crop centered cleanly on Naina's face, hair crown, eyes, and smile
  const cropSide = Math.round(Math.min(w, h) * 0.62);
  const left = Math.max(0, Math.min(w - cropSide, Math.round(w * 0.27)));
  const top = Math.max(0, Math.min(h - cropSide, Math.round(h * 0.05)));
  const origCx = w * 0.5;
  const origCy = h * 0.5;
  const bezelRadius = Math.min(w, h) * 0.482;

  const { data } = await sharp(fullPath)
    .extract({ left, top, width: cropSide, height: cropSide })
    .sharpen({ sigma: 0.9, m1: 0.8, m2: 1.8 })
    .resize(gridSize, gridSize, { fit: "cover", kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Flood-fill neutral white studio background & outer circular bezel from crop edges
  // so interior face catchlights (eyes, nose bridge, cheek highlights) stay completely intact!
  const isBg = new Uint8Array(gridSize * gridSize);
  const isBgCandidate = (row, col) => {
    const idx = (row * gridSize + col) * 3;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const ox = left + ((col + 0.5) / gridSize) * cropSide;
    const oy = top + ((row + 0.5) / gridSize) * cropSide;
    if (Math.hypot(ox - origCx, oy - origCy) > bezelRadius) return true;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    return lum > 240 && sat < 14;
  };

  const queue = [];
  for (let i = 0; i < gridSize; i += 1) {
    for (const [r, c] of [
      [0, i],
      [gridSize - 1, i],
      [i, 0],
      [i, gridSize - 1],
    ]) {
      const k = r * gridSize + c;
      if (!isBg[k] && isBgCandidate(r, c)) {
        isBg[k] = 1;
        queue.push([r, c]);
      }
    }
  }
  while (queue.length > 0) {
    const [r, c] = queue.pop();
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;
      const k = nr * gridSize + nc;
      if (!isBg[k] && isBgCandidate(nr, nc)) {
        isBg[k] = 1;
        queue.push([nr, nc]);
      }
    }
  }

  const cells = [];
  const luminances = [];
  for (let row = 0; row < gridSize; row += 1) {
    for (let col = 0; col < gridSize; col += 1) {
      const k = row * gridSize + col;
      if (isBg[k]) {
        cells.push({ row, col, empty: true, lum: 0 });
      } else {
        const idx = k * 3;
        const lum = 0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2];
        luminances.push(lum);
        cells.push({ row, col, empty: false, lum });
      }
    }
  }

  const sorted = [...luminances].sort((a, b) => a - b);
  const low = sorted[Math.floor(sorted.length * 0.02)] ?? 10;
  const high = sorted[Math.floor(sorted.length * 0.995)] ?? 248;
  const span = Math.max(50, high - low);

  return cells.map((cell) => {
    if (cell.empty) return { ...cell, shadeIndex: -1 };
    const norm = Math.max(0, Math.min(1, (cell.lum - low) / span));
    // Natural portrait gamma so mid-skin keeps rich pink gradients and highlights pop cleanly
    const toned = Math.pow(norm, 1.38);
    const shadeIndex = Math.max(0, Math.min(6, Math.round(toned * 6)));
    return { ...cell, shadeIndex };
  });
}

// ---------- Card 1: Animated Header (1280 x 420) ----------
async function renderHeaderCard(config, portraitCells, mode) {
  const p = config.theme[mode];
  const W = 1280;
  const H = 420;
  const isDark = mode === "dark";

  // Left: 40x40 portrait (tight cell gap for crisp, photographic square-grid portrait)
  const grid = 40;
  const cell = 8.1;
  const gap = 0.9;
  const pitch = cell + gap;
  const pSize = grid * pitch - gap; // 359.1
  const pX = 48;
  const pY = Math.round((H - pSize) / 2);

  const portraitNodes = [];
  // Subtle frame backdrop behind portrait squares
  portraitNodes.push(
    `<rect x="${pX - 10}" y="${pY - 10}" width="${(pSize + 20).toFixed(1)}" height="${(pSize + 20).toFixed(1)}" rx="14" fill="${p.surface}" stroke="${p.border}" stroke-width="1"/>`
  );
  // Subtle empty micro-grid slots so the portrait rests on a true square canvas
  for (const item of portraitCells) {
    const x = pX + item.col * pitch;
    const y = pY + item.row * pitch;
    if (item.empty) {
      portraitNodes.push(
        `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="1.4" fill="${p.emptyCell}" opacity="${isDark ? "0.42" : "0.55"}"/>`
      );
      continue;
    }
    // Dark mode: 0=deepest plum-pink (hair/eyes), 6=luminous blush pink (skin highlights)
    // Light mode: invert so hair/eyes use deep berry pink and skin highlights use soft pale pink
    const idx = isDark ? item.shadeIndex : 6 - item.shadeIndex;
    const fill = p.shades[idx];
    const wave = Math.min(23, Math.floor(((item.row + item.col) / ((grid - 1) * 2)) * 24));
    portraitNodes.push(
      `<rect class="wp${wave}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="1.5" fill="${fill}"/>`
    );
  }

  // Right: 5x7 pixel font for headerName (NAINA)
  const word = String(config.headerName || "NAINA").toUpperCase();
  const cols = [];
  for (let i = 0; i < word.length; i += 1) {
    const ch = word[i];
    const glyph = PIXEL_FONT_5X7[ch] || PIXEL_FONT_5X7[" "];
    const gw = glyph[0].length;
    for (let c = 0; c < gw; c += 1) {
      cols.push(glyph.map((row) => row[c] === "1"));
    }
    if (i < word.length - 1) {
      cols.push(Array(7).fill(false));
    }
  }
  const totalCols = cols.length;
  const rows = 7;
  const lCell = 20;
  const lGap = 4;
  const lPitch = lCell + lGap;
  const wordW = totalCols * lPitch - lGap;
  const wordH = rows * lPitch - lGap;
  const wordX = 468 + Math.round((760 - wordW) / 2);
  const wordY = 104;

  const rand = mulberry32(hashSeed(`${config.username}-header`));
  const letterRects = [];
  const bgLetterRects = [];
  const clipRects = [];

  for (let c = 0; c < totalCols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const x = wordX + c * lPitch;
      const y = wordY + r * lPitch;
      const lit = cols[c][r];
      if (lit) {
        const wave = Math.min(23, Math.floor((c / Math.max(1, totalCols - 1)) * 24));
        const shade =
          r <= 1 ? p.shades[isDark ? 6 : 6] : r <= 3 ? p.shades[isDark ? 5 : 5] : p.shades[isDark ? 4 : 4];
        letterRects.push(
          `<rect class="wl${wave}" x="${x}" y="${y}" width="${lCell}" height="${lCell}" rx="4" fill="${shade}"/>`
        );
        clipRects.push(`<rect x="${x}" y="${y}" width="${lCell}" height="${lCell}" rx="4"/>`);
      } else {
        // Random contribution-style ambient background squares
        const v = rand();
        const op = v > 0.78 ? (isDark ? 0.32 : 0.4) : v > 0.52 ? (isDark ? 0.18 : 0.25) : 0.08;
        const fill = v > 0.8 ? p.shades[isDark ? 1 : 1] : p.emptyCell;
        bgLetterRects.push(
          `<rect x="${x}" y="${y}" width="${lCell}" height="${lCell}" rx="4" fill="${fill}" opacity="${op.toFixed(2)}"/>`
        );
      }
    }
  }

  // Subtle decorative background dots in top-right corner
  const cornerDots = [];
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 10; c += 1) {
      if (rand() > 0.58) {
        cornerDots.push(
          `<rect x="${1090 + c * 15}" y="${28 + r * 15}" width="9" height="9" rx="2" fill="${p.accent}" opacity="${(0.06 + rand() * 0.1).toFixed(2)}"/>`
        );
      }
    }
  }

  const badgeText = `@${config.username}`;
  const roleLines = config.roleLines?.length
    ? config.roleLines
    : wrapText(config.role, 52, 3);

  const css = `
${buildWaveKeyframes({ prefix: "wp", waves: 24, buildStart: 0, buildSpan: 20, fadeSpan: 5, clearStart: 84, clearSpan: 9, clearFade: 5, fromTransform: "scale(0.25)" })}
${buildWaveKeyframes({ prefix: "wl", waves: 24, buildStart: 8, buildSpan: 22, fadeSpan: 5, clearStart: 84, clearSpan: 8, clearFade: 5, fromTransform: "scale(0.3)" })}
@keyframes sweepMove {
  0%, 34% { transform: translateX(-260px); opacity: 0; }
  38% { opacity: 0.9; }
  58% { transform: translateX(${wordW + 260}px); opacity: 0.9; }
  62%, 100% { transform: translateX(${wordW + 260}px); opacity: 0; }
}
.sweep-bar {
  animation: sweepMove ${LOOP_SECONDS}s ease-in-out infinite;
}
@keyframes fadeText {
  0%, 16% { opacity: 0; transform: translateY(8px); }
  26%, 84% { opacity: 1; transform: translateY(0); }
  94%, 100% { opacity: 0; transform: translateY(6px); }
}
.wt0 {
  animation: fadeText ${LOOP_SECONDS}s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}
@keyframes pulseDot {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 1; }
}
.pulse-dot {
  animation: pulseDot 2.2s ease-in-out infinite;
}
`;

  const defs = `
<clipPath id="naina-clip">${clipRects.join("")}</clipPath>
<linearGradient id="sweep-grad" x1="0%" y1="0%" x2="100%" y2="0%">
  <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
  <stop offset="50%" stop-color="#FFFFFF" stop-opacity="${isDark ? "0.62" : "0.75"}"/>
  <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
</linearGradient>`;

  const rightX = wordX;
  const roleStartY = 302;
  const roleSvg = roleLines
    .map(
      (line, i) =>
        `<text class="mono" x="${rightX}" y="${roleStartY + i * 23}" font-size="14.5" font-weight="400" fill="${p.muted}">${escapeXml(line)}</text>`
    )
    .join("");

  // Divider line between portrait and content
  const divider = `<line x1="440" y1="42" x2="440" y2="${H - 42}" stroke="${p.border}" stroke-width="1" stroke-dasharray="4 6"/>`;

  const body = `
${cardFrame(W, H, p, { barSquares: 18 })}
${cornerDots.join("")}
${portraitNodes.join("")}
${divider}
<g class="mono" transform="translate(${rightX}, 54)">
  <rect class="pulse-dot" x="0" y="3" width="10" height="10" rx="2" fill="${p.accent}"/>
  <text x="18" y="12.5" font-size="13" font-weight="700" fill="${p.accent}" letter-spacing="1.2">PROFILE</text>
  <text x="90" y="12.5" font-size="13" fill="${p.muted}">//</text>
  <text x="114" y="12.5" font-size="13" font-weight="400" fill="${p.text}">${escapeXml(badgeText)}</text>
</g>
<g>
  ${bgLetterRects.join("")}
  ${letterRects.join("")}
  <g clip-path="url(#naina-clip)">
    <rect class="sweep-bar" x="${wordX - 180}" y="${wordY - 10}" width="180" height="${wordH + 20}" fill="url(#sweep-grad)" transform="skewX(-18)"/>
  </g>
</g>
<g class="wt0">
  ${roleSvg}
  <g transform="translate(${rightX}, ${roleStartY + roleLines.length * 23 + 12})">
    <rect x="0" y="1" width="14" height="14" rx="3" fill="${p.surface}" stroke="${p.accent}" stroke-width="1.2"/>
    <rect x="4.5" y="5.5" width="5" height="5" rx="1" fill="${p.accent}"/>
    <text class="mono" x="22" y="13" font-size="13.5" font-weight="700" fill="${p.text}">${escapeXml(config.location)}</text>
    <text class="mono" x="${Math.round(22 + config.location.length * 8.4 + 14)}" y="13" font-size="13" fill="${p.muted}">·  ${escapeXml(config.fullName)}</text>
  </g>
</g>`;

  const fontCss = await buildFontCss(
    `${badgeText}PROFILE//${config.location}${config.fullName}${roleLines.join("")}`
  );
  return wrapSvg({
    width: W,
    height: H,
    title: `${config.fullName} — ${config.location}`,
    css,
    defs,
    body,
    fontCss,
  });
}

// ---------- Card 2: About Me (Git Log Graph) ----------
async function renderAboutCard(config, mode) {
  const p = config.theme[mode];
  const commits = config.aboutCommits || [];
  const W = 1280;
  const headerH = 54;
  const rowH = 62;
  const padBottom = 26;
  const H = headerH + commits.length * rowH + padBottom;
  const branch = config.branch || "main";

  const css = `
${buildWaveKeyframes({ prefix: "wc", waves: Math.max(4, commits.length * 2), buildStart: 2, buildSpan: 24, fadeSpan: 7, clearStart: 84, clearSpan: 8, clearFade: 6, fromTransform: "translateX(-10px)" })}
${buildWaveKeyframes({ prefix: "wb", waves: Math.max(4, commits.length), buildStart: 0, buildSpan: 20, fadeSpan: 6, clearStart: 84, clearSpan: 8, clearFade: 6, fromTransform: "scaleY(0)", origin: "top center" })}
`;

  const lineX = 48;
  const nodes = [];
  let textSample = `git log --graph --oneline --decorate ${branch} HEAD ->`;

  commits.forEach((commit, i) => {
    const hash = shortHash(`${commit.date}|${commit.tag}|${commit.message}`);
    const rowY = headerH + i * rowH + 14;
    const nodeY = rowY + 22;
    const isHead = i === 0;
    const waveIdx = i * 2;
    const lineH = i < commits.length - 1 ? rowH : 18;
    const lineColor = isHead ? p.accent : p.border;

    textSample += `${hash}${commit.date}${commit.tag}${commit.message}`;

    // Vertical branch rail segment (animated downwards)
    nodes.push(
      `<rect class="wb${i}" x="${lineX - 1.5}" y="${nodeY}" width="3" height="${lineH}" rx="1.5" fill="${lineColor}"/>`
    );

    // Subtle row surface container
    nodes.push(
      `<rect class="wc${waveIdx}" x="76" y="${rowY}" width="${W - 108}" height="${rowH - 12}" rx="8" fill="${p.surface}" stroke="${isHead ? p.accent : p.border}" stroke-width="${isHead ? "1.2" : "1"}"/>`
    );

    // Square commit node (wrapped so translucent halo preserves opacity under reduced-motion)
    nodes.push(
      isHead
        ? `<g class="wc${waveIdx}">
             <rect x="${lineX - 9}" y="${nodeY - 9}" width="18" height="18" rx="4" fill="${p.accent}" opacity="0.24"/>
             <rect x="${lineX - 6}" y="${nodeY - 6}" width="12" height="12" rx="3" fill="${p.accent}"/>
           </g>`
        : `<rect class="wc${waveIdx}" x="${lineX - 5.5}" y="${nodeY - 5.5}" width="11" height="11" rx="2.5" fill="${p.bg}" stroke="${p.accent}" stroke-width="2"/>`
    );

    // Metadata + message inside row
    const xBase = 96;
    let curX = xBase;
    nodes.push(`<g class="wc${waveIdx + 1}">`);
    // Hash
    nodes.push(
      `<text class="mono" x="${curX}" y="${rowY + 22}" font-size="13" font-weight="700" fill="${p.accent}">${hash}</text>`
    );
    curX += 70;
    // Tag badge
    const tagLabel = `${commit.tag}:`;
    nodes.push(
      `<text class="mono" x="${curX}" y="${rowY + 22}" font-size="12.5" font-weight="700" fill="${p.muted}">${escapeXml(tagLabel)}</text>`
    );
    curX += Math.max(46, tagLabel.length * 8.2 + 8);
    // HEAD -> main badge on newest commit
    if (isHead) {
      const badgeLabel = `HEAD -> ${branch}`;
      const badgeW = badgeLabel.length * 7.2 + 20;
      nodes.push(
        `<rect x="${curX}" y="${rowY + 7}" width="${badgeW.toFixed(0)}" height="21" rx="5" fill="${p.accent}" opacity="0.16"/>` +
          `<rect x="${curX}" y="${rowY + 7}" width="${badgeW.toFixed(0)}" height="21" rx="5" fill="none" stroke="${p.accent}" stroke-width="1"/>` +
          `<text class="mono" x="${(curX + badgeW / 2).toFixed(1)}" y="${rowY + 21.5}" font-size="11.5" font-weight="700" text-anchor="middle" fill="${p.accent}">${escapeXml(badgeLabel)}</text>`
      );
      curX += badgeW + 14;
    }
    // Date on right
    nodes.push(
      `<text class="mono" x="${W - 52}" y="${rowY + 22}" font-size="12" text-anchor="end" fill="${p.muted}">${escapeXml(commit.date)}</text>`
    );
    // Message line
    nodes.push(
      `<text class="mono" x="${xBase}" y="${rowY + 41}" font-size="13.5" font-weight="400" fill="${p.text}">${escapeXml(commit.message)}</text>`
    );
    nodes.push(`</g>`);
  });

  const body = `
${cardFrame(W, H, p, { barSquares: 14 })}
<g class="mono">
  <rect x="28" y="21" width="10" height="10" rx="2" fill="${p.accent}"/>
  <rect x="42" y="21" width="10" height="10" rx="2" fill="${p.accent}" opacity="0.55"/>
  <rect x="56" y="21" width="10" height="10" rx="2" fill="${p.accent}" opacity="0.25"/>
  <text x="80" y="31" font-size="13.5" font-weight="700" fill="${p.text}" letter-spacing="0.8">ABOUT ME</text>
  <text x="168" y="31" font-size="12.5" fill="${p.muted}">$ git log --graph --oneline --decorate</text>
  <text x="${W - 32}" y="31" font-size="12" text-anchor="end" fill="${p.accent}">${commits.length} commits</text>
</g>
<line x1="24" y1="${headerH}" x2="${W - 24}" y2="${headerH}" stroke="${p.border}" stroke-width="1"/>
${nodes.join("")}`;

  const fontCss = await buildFontCss(textSample);
  return wrapSvg({
    width: W,
    height: H,
    title: `About ${config.fullName} — Git commit log`,
    css,
    body,
    fontCss,
  });
}

// ---------- Card 3: Tech Stack (8 tiles per row) ----------
async function renderStackCard(config, mode) {
  const p = config.theme[mode];
  const stack = config.techStack || [];
  const cols = 8;
  const rows = Math.ceil(stack.length / cols);
  const W = 1280;
  const tileW = 138;
  const tileH = 108;
  const gapX = 14;
  const gapY = 14;
  const gridW = cols * tileW + (cols - 1) * gapX; // 1202
  const startX = Math.round((W - gridW) / 2);
  const headerH = 56;
  const startY = headerH + 18;
  const H = startY + rows * tileH + (rows - 1) * gapY + 28;

  const css = buildWaveKeyframes({
    prefix: "st",
    waves: stack.length,
    buildStart: 0,
    buildSpan: 28,
    fadeSpan: 6,
    clearStart: 83,
    clearSpan: 10,
    clearFade: 5,
    fromTransform: "scaleX(0)",
    toTransform: "scaleX(1)",
  });

  const nodes = [];
  let textSample = `TECH STACK ${stack.length} technologies`;

  stack.forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (tileW + gapX);
    const y = startY + row * (tileH + gapY);
    textSample += item.name;

    const iconSize = 36;
    const iconX = x + (tileW - iconSize) / 2;
    const iconY = y + 22;

    nodes.push(`<g class="st${i}">`);
    nodes.push(
      `<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="10" fill="${p.surface}" stroke="${p.border}" stroke-width="1"/>`
    );
    // Tiny top-right corner accent square inside every tile
    nodes.push(
      `<rect x="${x + tileW - 14}" y="${y + 8}" width="6" height="6" rx="1.5" fill="${p.accent}" opacity="0.45"/>`
    );
    // Subtle icon frame square
    nodes.push(
      `<rect x="${iconX - 8}" y="${iconY - 8}" width="${iconSize + 16}" height="${iconSize + 16}" rx="10" fill="${p.bg}" stroke="${p.border}" stroke-width="1" opacity="0.85"/>`
    );
    nodes.push(renderIconSvg(item.slug, iconX, iconY, iconSize, getBrandIconColor(item.slug, mode, p.accent)));
    nodes.push(
      `<text class="mono" x="${x + tileW / 2}" y="${y + tileH - 16}" font-size="12" font-weight="700" text-anchor="middle" fill="${p.text}">${escapeXml(item.name)}</text>`
    );
    nodes.push(`</g>`);
  });

  const body = `
${cardFrame(W, H, p, { barSquares: 16 })}
<g class="mono">
  <rect x="28" y="22" width="10" height="10" rx="2" fill="${p.accent}"/>
  <text x="48" y="32" font-size="13.5" font-weight="700" fill="${p.text}" letter-spacing="0.8">TECH STACK</text>
  <text x="${W - 36}" y="32" font-size="12" text-anchor="end" fill="${p.muted}">${stack.length} technologies</text>
</g>
<line x1="24" y1="${headerH}" x2="${W - 24}" y2="${headerH}" stroke="${p.border}" stroke-width="1"/>
${nodes.join("")}`;

  const fontCss = await buildFontCss(textSample);
  return wrapSvg({
    width: W,
    height: H,
    title: `${config.fullName} — Tech Stack`,
    css,
    body,
    fontCss,
  });
}

// ---------- Card 4: GitHub Stats (630 x 336) ----------
async function renderStatsCard(config, data, mode) {
  const p = config.theme[mode];
  const W = 630;
  const H = 336;
  const stats = data?.stats ?? {
    commits: 0,
    pullRequests: 0,
    issues: 0,
    stars: 0,
    repositories: 0,
  };

  const items = [
    { label: "Commits", value: Number(stats.commits || 0) },
    { label: "PRs", value: Number(stats.pullRequests || 0) },
    { label: "Issues", value: Number(stats.issues || 0) },
    { label: "Stars", value: Number(stats.stars || 0) },
    { label: "Repos", value: Number(stats.repositories || 0) },
  ];

  const maxLog = Math.max(
    Math.log10(1 + Math.max(...items.map((i) => i.value))),
    Math.log10(2)
  );
  const maxBlocks = 10;
  const blockW = 46;
  const blockH = 14;
  const blockGap = 4;
  const pitchY = blockH + blockGap;
  const baseBottomY = 278;
  const colSpacing = 112;
  const startCenterX = 91;

  const css = `
${buildWaveKeyframes({
    prefix: "sd",
    waves: maxBlocks,
    buildStart: 2,
    buildSpan: 24,
    fadeSpan: 6,
    clearStart: 83,
    clearSpan: 9,
    clearFade: 5,
    fromTransform: "translateY(-18px)",
    toTransform: "translateY(0)",
  })}
${buildWaveKeyframes({
    prefix: "sn",
    waves: items.length,
    buildStart: 12,
    buildSpan: 14,
    fadeSpan: 6,
    clearStart: 83,
    clearSpan: 8,
    clearFade: 5,
    fromTransform: "translateY(-6px)",
    toTransform: "translateY(0)",
  })}
`;

  const nodes = [];
  let textSample = "GITHUB STATS Commits PRs Issues Stars Repos log scale";

  items.forEach((item, colIdx) => {
    const cx = startCenterX + colIdx * colSpacing;
    const x = cx - blockW / 2;
    const filled =
      item.value <= 0
        ? 0
        : Math.max(1, Math.min(maxBlocks, Math.round((Math.log10(1 + item.value) / maxLog) * maxBlocks)));

    textSample += `${item.value}${item.label}`;

    // Empty tower guide slots (10 levels)
    for (let lvl = 0; lvl < maxBlocks; lvl += 1) {
      const y = baseBottomY - (lvl + 1) * pitchY + blockGap;
      nodes.push(
        `<rect x="${x}" y="${y}" width="${blockW}" height="${blockH}" rx="3" fill="${p.emptyCell}" opacity="0.55"/>`
      );
    }

    // Filled dropping blocks (bottom-to-top)
    for (let lvl = 0; lvl < filled; lvl += 1) {
      const y = baseBottomY - (lvl + 1) * pitchY + blockGap;
      const shadeIdx = Math.min(6, Math.floor((lvl / Math.max(1, maxBlocks - 1)) * 6));
      nodes.push(
        `<rect class="sd${lvl}" x="${x}" y="${y}" width="${blockW}" height="${blockH}" rx="3" fill="${p.shades[shadeIdx]}"/>`
      );
    }

    // Number positioned cleanly above the filled stack (with subtle bg pill so guide tracks never interfere)
    const numY =
      filled === 0
        ? baseBottomY - pitchY - 6
        : baseBottomY - filled * pitchY - 6;
    const pillW = Math.max(26, String(item.value).length * 11 + 12);
    nodes.push(
      `<g class="sn${colIdx}">` +
        `<rect x="${cx - pillW / 2}" y="${numY - 16}" width="${pillW}" height="20" rx="4" fill="${p.bg}" opacity="0.92"/>` +
        `<text class="mono" x="${cx}" y="${numY}" font-size="16" font-weight="700" text-anchor="middle" fill="${item.value > 0 ? p.text : p.muted}">${item.value.toLocaleString("en-US")}</text>` +
        `</g>`
    );

    // Column baseline + label
    nodes.push(
      `<rect x="${x - 4}" y="${baseBottomY + 4}" width="${blockW + 8}" height="2" rx="1" fill="${item.value > 0 ? p.accent : p.border}"/>`
    );
    nodes.push(
      `<text class="mono" x="${cx}" y="${baseBottomY + 26}" font-size="12" font-weight="700" text-anchor="middle" fill="${p.muted}">${escapeXml(item.label)}</text>`
    );
  });

  const body = `
${cardFrame(W, H, p, { barSquares: 10 })}
<g class="mono">
  <rect x="24" y="22" width="10" height="10" rx="2" fill="${p.accent}"/>
  <text x="44" y="32" font-size="13.5" font-weight="700" fill="${p.text}" letter-spacing="0.8">GITHUB STATS</text>
  <text x="${W - 24}" y="32" font-size="11" text-anchor="end" fill="${p.muted}">log scale</text>
</g>
<line x1="20" y1="54" x2="${W - 20}" y2="54" stroke="${p.border}" stroke-width="1"/>
${nodes.join("")}`;

  const fontCss = await buildFontCss(textSample);
  return wrapSvg({
    width: W,
    height: H,
    title: `${config.fullName} — GitHub Stats`,
    css,
    body,
    fontCss,
  });
}

// ---------- Card 5: Programming Languages (630 x 336) ----------
async function renderLanguagesCard(config, data, mode) {
  const p = config.theme[mode];
  const W = 630;
  const H = 336;
  const rawLangs = data?.languages ?? [];
  const langs = allocateSquares(rawLangs.slice(0, 6), 100);

  // Build 100 colored cells
  const cellColors = [];
  for (const lang of langs) {
    for (let i = 0; i < lang.squares; i += 1) {
      cellColors.push(lang.color || p.accent);
    }
  }
  while (cellColors.length < 100) {
    cellColors.push(p.emptyCell);
  }

  const cell = 18;
  const gap = 4;
  const pitch = cell + gap;
  const gridX = 34;
  const gridY = 82;

  const waves = 25;
  const css = buildWaveKeyframes({
    prefix: "lg",
    waves,
    buildStart: 0,
    buildSpan: 28,
    fadeSpan: 4,
    clearStart: 83,
    clearSpan: 10,
    clearFade: 5,
    fromTransform: "scale(0.25)",
    toTransform: "scale(1)",
  });

  const nodes = [];
  // Empty grid track behind animation
  for (let i = 0; i < 100; i += 1) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    nodes.push(
      `<rect x="${gridX + c * pitch}" y="${gridY + r * pitch}" width="${cell}" height="${cell}" rx="3.5" fill="${p.emptyCell}" opacity="0.5"/>`
    );
  }
  // Animated squares (one by one across waves)
  for (let i = 0; i < 100; i += 1) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const wave = Math.min(waves - 1, Math.floor((i / 100) * waves));
    nodes.push(
      `<rect class="lg${wave}" x="${gridX + c * pitch}" y="${gridY + r * pitch}" width="${cell}" height="${cell}" rx="3.5" fill="${cellColors[i]}"/>`
    );
  }

  // Right legend
  let textSample = "LANGUAGES 1 sq = 1%";
  const legendX = 290;
  const legendStartY = 92;
  const rowGap = Math.min(48, Math.max(36, Math.floor(200 / Math.max(1, langs.length))));

  if (!langs.length) {
    textSample += "No language data available yet.";
    nodes.push(
      `<text class="mono" x="${legendX}" y="${legendStartY + 24}" font-size="13" fill="${p.muted}">No language data available yet.</text>`
    );
  } else {
    langs.forEach((lang, idx) => {
      const y = legendStartY + idx * rowGap;
      const pct = `${lang.percentage.toFixed(1)}%`;
      const sizeText = formatBytes(lang.size);
      textSample += `${lang.name}${pct}${sizeText}${lang.squares}`;

      nodes.push(
        `<rect x="${legendX}" y="${y}" width="14" height="14" rx="3" fill="${lang.color || p.accent}"/>` +
          `<text class="mono" x="${legendX + 24}" y="${y + 12}" font-size="13.5" font-weight="700" fill="${p.text}">${escapeXml(lang.name)}</text>` +
          `<text class="mono" x="${W - 30}" y="${y + 12}" font-size="13" font-weight="700" text-anchor="end" fill="${p.text}">${pct}</text>` +
          `<text class="mono" x="${legendX + 24}" y="${y + 28}" font-size="11" fill="${p.muted}">${lang.squares} sq · ${escapeXml(sizeText)}</text>`
      );
      // Mini progress bar
      const barW = W - 30 - (legendX + 160);
      if (barW > 40) {
        const fillW = Math.max(2, Math.round((lang.percentage / 100) * barW));
        nodes.push(
          `<rect x="${legendX + 160}" y="${y + 21}" width="${barW}" height="5" rx="2.5" fill="${p.emptyCell}"/>` +
            `<rect x="${legendX + 160}" y="${y + 21}" width="${fillW}" height="5" rx="2.5" fill="${lang.color || p.accent}"/>`
        );
      }
    });
  }

  const body = `
${cardFrame(W, H, p, { barSquares: 10 })}
<g class="mono">
  <rect x="24" y="22" width="10" height="10" rx="2" fill="${p.accent}"/>
  <text x="44" y="32" font-size="13.5" font-weight="700" fill="${p.text}" letter-spacing="0.8">LANGUAGES</text>
  <text x="${W - 24}" y="32" font-size="11" text-anchor="end" fill="${p.muted}">1 sq = 1%</text>
</g>
<line x1="20" y1="54" x2="${W - 20}" y2="54" stroke="${p.border}" stroke-width="1"/>
${nodes.join("")}`;

  const fontCss = await buildFontCss(textSample);
  return wrapSvg({
    width: W,
    height: H,
    title: `${config.fullName} — Programming Languages`,
    css,
    body,
    fontCss,
  });
}

// ---------- Card 6: Contribution Streak (1280 x 392) ----------
async function renderStreakCard(config, data, mode) {
  const p = config.theme[mode];
  const W = 1280;
  const H = 392;
  const isDark = mode === "dark";

  const contrib = data?.contributions ?? {
    total: 0,
    currentStreak: { count: 0, start: null, end: null },
    longestStreak: { count: 0, start: null, end: null },
    weeks: [],
  };

  // Ensure up to 53 weeks
  const weeks = (contrib.weeks || []).slice(-53);
  const longestStart = contrib.longestStreak?.start;
  const longestEnd = contrib.longestStreak?.end;

  // Determine contribution count max for shading
  const counts = weeks.flatMap((w) => (w.days || []).map((d) => d.count));
  const maxCount = Math.max(1, ...counts);

  // Build KPI tiles
  const kpiY = 66;
  const kpiH = 74;
  const kpiGap = 18;
  const kpiW = Math.round((W - 64 - kpiGap * 2) / 3);
  const kpis = [
    {
      label: "TOTAL CONTRIBUTIONS",
      value: `${contrib.total.toLocaleString("en-US")}`,
      sub: "Last 12 months",
      accent: false,
    },
    {
      label: "CURRENT STREAK",
      value: `${contrib.currentStreak?.count ?? 0} days`,
      sub: contrib.currentStreak?.start
        ? `${formatDateShort(contrib.currentStreak.start)} – ${formatDateShort(contrib.currentStreak.end)}`
        : "No active streak",
      accent: true,
    },
    {
      label: "LONGEST STREAK",
      value: `${contrib.longestStreak?.count ?? 0} days`,
      sub: longestStart
        ? `${formatDateShort(longestStart)} – ${formatDateShort(longestEnd)}`
        : "No streak recorded",
      accent: true,
    },
  ];

  const kpiNodes = [];
  let textSample = "CONTRIBUTION STREAK Less More Mon Wed Fri ";
  kpis.forEach((k, i) => {
    const x = 32 + i * (kpiW + kpiGap);
    textSample += `${k.label}${k.value}${k.sub}`;
    kpiNodes.push(
      `<rect x="${x}" y="${kpiY}" width="${kpiW}" height="${kpiH}" rx="10" fill="${p.surface}" stroke="${k.accent ? p.accent : p.border}" stroke-width="${k.accent ? "1.1" : "1"}"/>` +
        `<text class="mono" x="${x + 18}" y="${kpiY + 23}" font-size="11" font-weight="700" fill="${p.muted}" letter-spacing="0.8">${escapeXml(k.label)}</text>` +
        `<text class="mono" x="${x + 18}" y="${kpiY + 47}" font-size="22" font-weight="700" fill="${k.accent ? p.accent : p.text}">${escapeXml(k.value)}</text>` +
        `<text class="mono" x="${x + 18}" y="${kpiY + 64}" font-size="11" fill="${p.muted}">${escapeXml(k.sub)}</text>`
    );
  });

  // Full-year contribution graph
  const cell = 19;
  const gap = 3;
  const pitch = cell + gap;
  const numWeeks = Math.max(weeks.length, 53);
  const gridW = numWeeks * pitch - gap;
  const gridX = Math.round((W - gridW + 30) / 2);
  const gridY = 178;

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthLabels = [];
  let lastMonth = -1;
  const cellNodes = [];
  const streakNodes = [];
  const streakCoords = [];

  weeks.forEach((week, wi) => {
    const days = week.days || [];
    if (days[0]?.date) {
      const m = new Date(`${days[0].date}T00:00:00Z`).getUTCMonth();
      if (m !== lastMonth && wi > 0 && wi < numWeeks - 1) {
        const label = monthNames[m];
        textSample += label;
        monthLabels.push(
          `<text class="mono" x="${gridX + wi * pitch}" y="${gridY - 10}" font-size="11" fill="${p.muted}">${label}</text>`
        );
        lastMonth = m;
      } else if (wi === 0) {
        lastMonth = m;
      }
    }

    const wave = Math.min(25, Math.floor((wi / Math.max(1, numWeeks - 1)) * 26));
    days.forEach((day, di) => {
      const x = gridX + wi * pitch;
      const y = gridY + di * pitch;
      const count = Number(day.count || 0);
      let fill = p.emptyCell;
      if (count > 0) {
        const level = Math.min(6, Math.max(1, Math.ceil((count / maxCount) * 6)));
        fill = p.shades[level];
      }
      const inLongest =
        longestStart &&
        longestEnd &&
        day.date >= longestStart &&
        day.date <= longestEnd &&
        count > 0;

      // Empty static background slot
      cellNodes.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.5" fill="${p.emptyCell}" opacity="${isDark ? "0.45" : "0.75"}"/>`
      );
      if (count > 0) {
        cellNodes.push(
          `<rect class="cg${wave}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.5" fill="${fill}"/>`
        );
      }
      if (inLongest) {
        streakCoords.push({ x, y, date: day.date });
      }
    });
  });

  // Sort longest streak squares chronologically and animate sequentially AFTER graph builds
  streakCoords.sort((a, b) => a.date.localeCompare(b.date));
  const streakCssParts = [];
  streakCoords.forEach((pt, idx) => {
    const start = 36 + idx * Math.min(4, 18 / Math.max(1, streakCoords.length));
    const end = Math.min(82, start + 6);
    streakCssParts.push(`
@keyframes sk${idx} {
  0%, ${start.toFixed(1)}% { opacity: 0; transform: scale(0.7); }
  ${(start + 3).toFixed(1)}%, ${end.toFixed(1)}% { opacity: 1; transform: scale(1.12); }
  ${(end + 4).toFixed(1)}%, 84% { opacity: 0.95; transform: scale(1); }
  93%, 100% { opacity: 0; transform: scale(0.7); }
}
.sk${idx} {
  transform-box: fill-box;
  transform-origin: center;
  animation: sk${idx} ${LOOP_SECONDS}s ease-out infinite;
}`);
    streakNodes.push(
      `<rect class="sk${idx}" x="${pt.x - 1.5}" y="${pt.y - 1.5}" width="${cell + 3}" height="${cell + 3}" rx="4.5" fill="none" stroke="${isDark ? "#FBCFE8" : "#831843"}" stroke-width="2.2"/>`
    );
  });

  const dayLabels = [
    { row: 1, text: "Mon" },
    { row: 3, text: "Wed" },
    { row: 5, text: "Fri" },
  ]
    .map(
      (d) =>
        `<text class="mono" x="${gridX - 10}" y="${gridY + d.row * pitch + 13.5}" font-size="10.5" text-anchor="end" fill="${p.muted}">${d.text}</text>`
    )
    .join("");

  // Legend bottom right
  const legX = W - 180;
  const legY = 362;
  const legendSwatches = [p.emptyCell, p.shades[1], p.shades[3], p.shades[4], p.shades[6]]
    .map(
      (c, i) => `<rect x="${legX + 38 + i * 16}" y="${legY - 10}" width="12" height="12" rx="2.5" fill="${c}"/>`
    )
    .join("");

  const css = `
${buildWaveKeyframes({ prefix: "cg", waves: 26, buildStart: 0, buildSpan: 26, fadeSpan: 5, clearStart: 84, clearSpan: 9, clearFade: 5, fromTransform: "scale(0.3)" })}
${streakCssParts.join("\n")}
`;

  const body = `
${cardFrame(W, H, p, { barSquares: 18 })}
<g class="mono">
  <rect x="28" y="22" width="10" height="10" rx="2" fill="${p.accent}"/>
  <text x="48" y="32" font-size="13.5" font-weight="700" fill="${p.text}" letter-spacing="0.8">CONTRIBUTION STREAK</text>
  <text x="${W - 32}" y="32" font-size="12" text-anchor="end" fill="${p.muted}">github.com/${escapeXml(config.username)}</text>
</g>
<line x1="24" y1="52" x2="${W - 24}" y2="52" stroke="${p.border}" stroke-width="1"/>
${kpiNodes.join("")}
${monthLabels.join("")}
${dayLabels}
${cellNodes.join("")}
${streakNodes.join("")}
<g class="mono">
  <text x="${gridX}" y="${legY}" font-size="11" fill="${p.muted}">Source: GitHub GraphQL API${data?.fetchedAt ? ` · Updated ${escapeXml(data.fetchedAt.slice(0, 10))}` : ""}</text>
  <text x="${legX + 30}" y="${legY}" font-size="11" text-anchor="end" fill="${p.muted}">Less</text>
  ${legendSwatches}
  <text x="${legX + 124}" y="${legY}" font-size="11" fill="${p.muted}">More</text>
</g>`;

  const fontCss = await buildFontCss(
    `${textSample}github.com/${config.username}Source: GitHub GraphQL API Updated 2026-12-27`
  );
  return wrapSvg({
    width: W,
    height: H,
    title: `${config.fullName} — Contribution Calendar and Streak`,
    css,
    body,
    fontCss,
  });
}

// ---------- Card 7a: Projects Header (1280 x 68) ----------
async function renderProjectsHeaderCard(config, mode) {
  const p = config.theme[mode];
  const W = 1280;
  const H = 68;
  const count = (config.projects || []).length;
  const squares = Array.from({ length: 6 }, (_, i) => {
    const shade = p.shades[Math.min(6, 1 + i)];
    return `<rect class="ph${i}" x="${W - 140 + i * 18}" y="26" width="14" height="14" rx="3" fill="${shade}"/>`;
  }).join("");

  const css = buildWaveKeyframes({
    prefix: "ph",
    waves: 6,
    buildStart: 0,
    buildSpan: 20,
    fadeSpan: 6,
    clearStart: 85,
    clearSpan: 8,
    clearFade: 5,
    fromTransform: "scale(0.3)",
  });

  const body = `
${cardFrame(W, H, p, { barSquares: 12 })}
<g class="mono">
  <rect x="28" y="29" width="10" height="10" rx="2" fill="${p.accent}"/>
  <text x="48" y="39" font-size="14" font-weight="700" fill="${p.text}" letter-spacing="1">SELECTED PROJECTS</text>
  <text x="234" y="39" font-size="12.5" fill="${p.muted}">·  ${count} repositories from github.com/${escapeXml(config.username)}</text>
</g>
${squares}`;

  const fontCss = await buildFontCss(
    `SELECTED PROJECTS ${count} repositories from github.com/${config.username}`
  );
  return wrapSvg({
    width: W,
    height: H,
    title: `Selected Projects — ${config.fullName}`,
    css,
    body,
    fontCss,
  });
}

// ---------- Card 7b: Single Project Card (630 x 214) ----------
async function renderProjectCard(config, project, index, mode) {
  const p = config.theme[mode];
  const W = 630;
  const H = 214;
  const rand = mulberry32(hashSeed(project.name));

  // Decorative mini contribution strip across top-right
  const stripNodes = [];
  for (let i = 0; i < 8; i += 1) {
    const shade = p.shades[Math.floor(rand() * 5) + 2];
    stripNodes.push(
      `<rect class="pr${i}" x="${W - 154 + i * 16}" y="24" width="12" height="12" rx="2.5" fill="${shade}" opacity="${(0.35 + rand() * 0.6).toFixed(2)}"/>`
    );
  }

  const descLines = wrapText(project.description, 60, 2);
  const tags = (project.tags || []).slice(0, 3);
  let tagX = 28;
  const tagY = 132;
  const tagNodes = tags.map((tag) => {
    const tw = Math.max(54, tag.length * 7.6 + 22);
    const svg =
      `<rect x="${tagX}" y="${tagY}" width="${tw.toFixed(0)}" height="24" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="1"/>` +
      `<text class="mono" x="${(tagX + tw / 2).toFixed(1)}" y="${tagY + 16}" font-size="11.5" font-weight="700" text-anchor="middle" fill="${p.accent}">${escapeXml(tag)}</text>`;
    tagX += tw + 10;
    return svg;
  });

  const css = `
${buildWaveKeyframes({
    prefix: "pr",
    waves: 8,
    buildStart: index * 3,
    buildSpan: 20,
    fadeSpan: 6,
    clearStart: 84,
    clearSpan: 8,
    clearFade: 5,
    fromTransform: "scale(0.3)",
  })}
@keyframes pcBody {
  0%, ${(index * 4).toFixed(1)}% { opacity: 0; transform: translateY(8px); }
  ${(index * 4 + 12).toFixed(1)}%, 84% { opacity: 1; transform: translateY(0); }
  94%, 100% { opacity: 0; transform: translateY(6px); }
}
.pc-main {
  animation: pcBody ${LOOP_SECONDS}s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}`;

  const descSvg = descLines
    .map(
      (line, i) =>
        `<text class="mono" x="28" y="${84 + i * 21}" font-size="13" fill="${p.muted}">${escapeXml(line)}</text>`
    )
    .join("");

  const body = `
${cardFrame(W, H, p, { barSquares: 8 })}
<g class="pc-main">
  <g transform="translate(28, 22)">
    <rect x="0" y="0" width="22" height="22" rx="5" fill="${p.surface}" stroke="${p.accent}" stroke-width="1.2"/>
    <rect x="6" y="6" width="10" height="10" rx="2" fill="${p.accent}"/>
  </g>
  <text class="mono" x="62" y="38" font-size="16" font-weight="700" fill="${p.text}">${escapeXml(project.name)}</text>
  ${stripNodes.join("")}
  <line x1="28" y1="58" x2="${W - 28}" y2="58" stroke="${p.border}" stroke-width="1"/>
  ${descSvg}
  ${tagNodes.join("")}
  <line x1="28" y1="170" x2="${W - 28}" y2="170" stroke="${p.border}" stroke-width="1" stroke-dasharray="3 5"/>
  <rect x="28" y="183" width="11" height="11" rx="2.5" fill="${project.languageColor || p.accent}"/>
  <text class="mono" x="46" y="193" font-size="12" font-weight="700" fill="${p.text}">${escapeXml(project.language)}</text>
  <text class="mono" x="${W - 28}" y="193" font-size="12" font-weight="700" text-anchor="end" fill="${p.accent}">View repo ↗</text>
</g>`;

  const fontCss = await buildFontCss(
    `${project.name}${descLines.join("")}${tags.join("")}${project.language}View repo ↗`
  );
  return wrapSvg({
    width: W,
    height: H,
    title: `${project.name} — ${project.description}`,
    css,
    body,
    fontCss,
  });
}

// ---------- Card 8: Social Button Card (304 x 96) ----------
async function renderSocialCard(config, social, index, mode) {
  const p = config.theme[mode];
  const W = 304;
  const H = 96;

  const css = buildWaveKeyframes({
    prefix: "sb",
    waves: 4,
    buildStart: index * 4,
    buildSpan: 14,
    fadeSpan: 6,
    clearStart: 85,
    clearSpan: 8,
    clearFade: 5,
    fromTransform: "scale(0.85)",
  });

  const handle = social.handle || social.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  const body = `
${cardFrame(W, H, p, { rx: 14, barSquares: 6 })}
<g class="sb${index % 4}">
  <rect x="18" y="20" width="56" height="56" rx="12" fill="${p.surface}" stroke="${p.accent}" stroke-width="1.2"/>
  ${renderIconSvg(social.slug, 32, 34, 28, p.accent)}
  <text class="mono" x="90" y="44" font-size="16" font-weight="700" fill="${p.text}">${escapeXml(social.name)}</text>
  <text class="mono" x="90" y="65" font-size="12" fill="${p.muted}">${escapeXml(handle.slice(0, 22))}</text>
  <rect x="${W - 28}" y="38" width="10" height="10" rx="2" fill="${p.accent}" opacity="0.65"/>
  <rect x="${W - 28}" y="52" width="10" height="10" rx="2" fill="${p.accent}" opacity="0.28"/>
</g>`;

  const fontCss = await buildFontCss(`${social.name}${handle}`);
  return wrapSvg({
    width: W,
    height: H,
    title: `${social.name} — ${handle}`,
    css,
    body,
    fontCss,
  });
}

// ---------- Card 9: Animated Footer (1280 x 120) ----------
async function renderFooterCard(config, mode) {
  const p = config.theme[mode];
  const W = 1280;
  const H = 120;
  const branch = config.branch || "main";
  const barCount = 38;
  const cellW = 24;
  const gap = 7.6;
  const barX = 48;
  const barY = 56;

  const barRects = [];
  for (let i = 0; i < barCount; i += 1) {
    const x = barX + i * (cellW + gap);
    const shadeIdx = Math.min(6, Math.floor((i / (barCount - 1)) * 6));
    barRects.push(
      `<rect x="${x}" y="${barY}" width="${cellW}" height="14" rx="3" fill="${p.emptyCell}" opacity="0.55"/>` +
        `<rect class="fb${i}" x="${x}" y="${barY}" width="${cellW}" height="14" rx="3" fill="${p.shades[shadeIdx]}"/>`
    );
  }

  const css = `
${buildWaveKeyframes({
    prefix: "fb",
    waves: barCount,
    buildStart: 4,
    buildSpan: 32,
    fadeSpan: 4,
    clearStart: 84,
    clearSpan: 9,
    clearFade: 5,
    fromTransform: "scale(0.35)",
  })}
@keyframes doneText {
  0%, 36% { opacity: 0; transform: translateX(-8px); }
  44%, 84% { opacity: 1; transform: translateX(0); }
  94%, 100% { opacity: 0; transform: translateX(-6px); }
}
.fd-done {
  animation: doneText ${LOOP_SECONDS}s ease-out infinite;
}`;

  const body = `
${cardFrame(W, H, p, { barSquares: 16 })}
<g class="mono">
  <rect x="28" y="25" width="10" height="10" rx="2" fill="${p.accent}"/>
  <text x="48" y="35" font-size="14" font-weight="700" fill="${p.accent}">$</text>
  <text x="66" y="35" font-size="14" font-weight="700" fill="${p.text}">git push origin ${escapeXml(branch)}</text>
  <text x="${W - 36}" y="35" font-size="12" text-anchor="end" fill="${p.muted}">${escapeXml(config.location)}</text>
</g>
${barRects.join("")}
<g class="mono fd-done">
  <rect x="48" y="88" width="10" height="10" rx="2" fill="${p.accent}"/>
  <text x="66" y="97.5" font-size="13" font-weight="700" fill="${p.text}">Everything up-to-date</text>
  <text x="${W - 36}" y="97.5" font-size="12" text-anchor="end" fill="${p.muted}">github.com/${escapeXml(config.username)}</text>
</g>`;

  const fontCss = await buildFontCss(
    `$ git push origin ${branch} Everything up-to-date ${config.location} github.com/${config.username}`
  );
  return wrapSvg({
    width: W,
    height: H,
    title: `git push origin ${branch} — Everything up-to-date`,
    css,
    body,
    fontCss,
  });
}

// ---------- README Generator ----------
function pictureTag(name, alt, width = "100%") {
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg"><img alt="${escapeXml(alt)}" src="profile/cards/${name}-dark.svg" width="${width}"></picture>`;
}

function generateReadme(config, activeSocials) {
  const projectCards = (config.projects || []).map((proj, i) => ({
    card: `project-${i + 1}`,
    url: proj.url,
    alt: `${proj.name} — ${proj.description} (${proj.language})`,
  }));

  const projectRows = [];
  for (let i = 0; i < projectCards.length; i += 2) {
    const pair = projectCards.slice(i, i + 2);
    const links = pair
      .map((item) => `<a href="${escapeXml(item.url)}">${pictureTag(item.card, item.alt, "49%")}</a>`)
      .join(" ");
    projectRows.push(`<p align="center">\n  ${links}\n</p>`);
  }

  const socialLinksHtml = activeSocials
    .map((social, i) => {
      const alt = `${social.name} — ${social.handle || social.url}`;
      return `<a href="${escapeXml(social.url)}">${pictureTag(`social-${i + 1}`, alt, "23%")}</a>`;
    })
    .join(" ");

  return `<p align="center">
  ${pictureTag("header", `${config.fullName} (${config.username}) — ${config.role} Based in ${config.location}.`, "100%")}
</p>

<p align="center">
  ${pictureTag("about", `About ${config.fullName} displayed as a Git commit log graph.`, "100%")}
</p>

<p align="center">
  ${pictureTag("stack", `Tech stack: ${(config.techStack || []).map((t) => t.name).join(", ")}.`, "100%")}
</p>

<p align="center">
  ${pictureTag("stats", `GitHub statistics for ${config.username}: commits, pull requests, issues, stars, and repositories.`, "49%")}
  ${pictureTag("languages", `Programming language breakdown for ${config.username} across public repositories.`, "49%")}
</p>

<p align="center">
  ${pictureTag("streak", `Full-year GitHub contribution graph and streak stats for ${config.username}.`, "100%")}
</p>

<p align="center">
  ${pictureTag("projects-header", `Selected GitHub projects by ${config.fullName}.`, "100%")}
</p>

${projectRows.join("\n\n")}

<p align="center">
  ${socialLinksHtml}
</p>

<p align="center">
  ${pictureTag("footer", `Animated footer showing git push origin ${config.branch || "main"} — Everything up-to-date.`, "100%")}
</p>
`;
}

// ---------- Main ----------
async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  let data = null;
  if (fs.existsSync(DATA_PATH)) {
    data = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
    console.log(`Loaded GitHub data (${data.source || "unknown"}, fetched ${data.fetchedAt || "n/a"}).`);
  } else {
    console.warn("No profile/data/github.json found — rendering zeroed placeholders for live GitHub metrics.");
    data = {
      source: "unavailable",
      stats: { commits: 0, pullRequests: 0, issues: 0, stars: 0, repositories: 0, followers: 0 },
      contributions: { total: 0, currentStreak: { count: 0 }, longestStreak: { count: 0 }, weeks: [] },
      languages: [],
    };
  }

  fs.mkdirSync(CARDS_DIR, { recursive: true });

  // Clean stale generated cards inside profile/cards before writing
  for (const file of fs.readdirSync(CARDS_DIR)) {
    if (file.endsWith(".svg")) {
      fs.unlinkSync(path.join(CARDS_DIR, file));
    }
  }

  const portraitCells = await computePortraitGrid(config.avatar, 40);
  const activeSocials = (config.socials || []).filter((s) => Boolean(s.url && s.url.trim()));

  const outputs = [];
  for (const mode of ["dark", "light"]) {
    outputs.push([`header-${mode}.svg`, await renderHeaderCard(config, portraitCells, mode)]);
    outputs.push([`about-${mode}.svg`, await renderAboutCard(config, mode)]);
    outputs.push([`stack-${mode}.svg`, await renderStackCard(config, mode)]);
    outputs.push([`stats-${mode}.svg`, await renderStatsCard(config, data, mode)]);
    outputs.push([`languages-${mode}.svg`, await renderLanguagesCard(config, data, mode)]);
    outputs.push([`streak-${mode}.svg`, await renderStreakCard(config, data, mode)]);
    outputs.push([`projects-header-${mode}.svg`, await renderProjectsHeaderCard(config, mode)]);

    for (let i = 0; i < (config.projects || []).length; i += 1) {
      outputs.push([
        `project-${i + 1}-${mode}.svg`,
        await renderProjectCard(config, config.projects[i], i, mode),
      ]);
    }

    for (let i = 0; i < activeSocials.length; i += 1) {
      outputs.push([
        `social-${i + 1}-${mode}.svg`,
        await renderSocialCard(config, activeSocials[i], i, mode),
      ]);
    }

    outputs.push([`footer-${mode}.svg`, await renderFooterCard(config, mode)]);
  }

  for (const [filename, svg] of outputs) {
    fs.writeFileSync(path.join(CARDS_DIR, filename), svg, "utf8");
  }

  const readme = generateReadme(config, activeSocials);
  fs.writeFileSync(README_PATH, readme, "utf8");

  console.log(
    `Generated ${outputs.length} SVG cards in profile/cards/ (${activeSocials.length} active social buttons) and updated README.md.`
  );
}

main().catch((err) => {
  console.error("Failed to render profile cards:", err);
  process.exit(1);
});
