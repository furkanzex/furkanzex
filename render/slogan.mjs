// The slogan as an image with a slow shine sweep (GitHub strips CSS from READMEs, an SVG keeps it).
// Letters are converted to paths from Instrument Sans Bold Italic (SIL OFL, render/fonts/), so the line
// looks the same on every OS and in both GitHub themes. Four files:
//   slogan-{dark,light}.svg     two lines, for wider screens
//   slogan-sm-{dark,light}.svg  three lines, for phones (README switches with <picture> media queries)
// The shine is a soft band clipped to the letters, CSS only, every few seconds; under
// prefers-reduced-motion the band never appears and the text stays fully readable.
// Build-time only dependency: fontkit (from the APPTOIC video runtime; override with FONTKIT=/path/to/fontkit).
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const fontkit = require(process.env.FONTKIT || '/Users/zex/Desktop/Apptoic/.claude/skills/video-production/runtime/node_modules/fontkit');
const font = fontkit.create(readFileSync(new URL('./fonts/InstrumentSans-BoldItalic.ttf', import.meta.url)));

export const SLOGAN = 'The best way to predict the future is to create it.';
const LAYOUTS = {
  '': { lines: ['The best way to predict the future', 'is to create it.'], size: 22, lh: 29 },
  '-sm': { lines: ['The best way to predict', 'the future is', 'to create it.'], size: 17, lh: 22 },
};
const THEMES = {
  // dark page: warm silver letters, a white-gold glint
  dark: { base: '#D9D3C6', edge: '#F2D79A', core: '#FFFFFF', coreOp: 0.95 },
  // light page: near-black letters, a cool silver glint with a hint of gold
  light: { base: '#1F2328', edge: '#9C7A2E', core: '#7D8796', coreOp: 0.85 },
};

function linePath(text, size, x0, baseline) {
  const run = font.layout(text);
  const k = size / font.unitsPerEm;
  let x = 0, d = '';
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i];
    const path = g.path.toSVG();
    if (path) d += `<path transform="translate(${(x0 + (x + p.xOffset) * k).toFixed(2)} ${(baseline - p.yOffset * k).toFixed(2)}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})" d="${path}"/>`;
    x += p.xAdvance;
  });
  return { d, width: x * k };
}

export function slogan(layout, theme) {
  const L = LAYOUTS[layout], T = THEMES[theme];
  const pad = 2;
  const asc = (font.ascent / font.unitsPerEm) * L.size;
  let inner = '', w = 0;
  L.lines.forEach((ln, i) => {
    const { d, width } = linePath(ln, L.size, pad, pad + asc + i * L.lh);
    inner += d;
    w = Math.max(w, width);
  });
  const W = Math.ceil(w + pad * 2 + 3), H = Math.ceil(pad * 2 + asc + (L.lines.length - 1) * L.lh + L.size * 0.28);
  const band = Math.round(W * 0.22);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${SLOGAN}">
<title>${SLOGAN}</title>
<style>
.shine{opacity:0}
@media (prefers-reduced-motion:no-preference){
  .shine{opacity:1;animation:sweep 6.5s cubic-bezier(.45,0,.25,1) infinite 1.2s;transform:translateX(-${band * 2}px)}
}
@keyframes sweep{0%{transform:translateX(-${band * 2}px)}38%,100%{transform:translateX(${W + band}px)}}
</style>
<defs>
<clipPath id="t">${inner}</clipPath>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="${T.edge}" stop-opacity="0"/>
<stop offset=".35" stop-color="${T.edge}" stop-opacity=".55"/>
<stop offset=".5" stop-color="${T.core}" stop-opacity="${T.coreOp}"/>
<stop offset=".65" stop-color="${T.edge}" stop-opacity=".55"/>
<stop offset="1" stop-color="${T.edge}" stop-opacity="0"/>
</linearGradient>
</defs>
<g fill="${T.base}">${inner}</g>
<g clip-path="url(#t)"><g class="shine"><rect x="0" y="-${H}" width="${band}" height="${H * 3}" fill="url(#g)" transform="skewX(-20)"/></g></g>
</svg>
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.env.ASSET_OUT ? process.env.ASSET_OUT + '/' : new URL('../assets/', import.meta.url).pathname;
  mkdirSync(out, { recursive: true });
  for (const lay of Object.keys(LAYOUTS)) for (const th of Object.keys(THEMES)) writeFileSync(`${out}slogan${lay}-${th}.svg`, slogan(lay, th));
  console.log('slogan ok: 4 files');
}
