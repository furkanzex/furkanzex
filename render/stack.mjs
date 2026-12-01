// Icons for the two README rows, all local SVG (no skillicons.dev, no external service).
//  tools/   — "Languages and Tools": a dark rounded tile with the coloured logo (skillicons-like), one file for both themes.
//  connect/ — "Connect with me": a small filled brand-coloured rounded square with a white glyph, one file for both themes.
// 14 tools: Fusion 360 (no free icon of its own) and Google Cloud (colours only approximate) were dropped on review.
// Logo geometry: Simple Icons (CC0), copied to render/icons-src/. Figma, LinkedIn, Instagram, globe and envelope are drawn here.
// Brand marks stay their owners' trademarks (nominative use).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const src = (name) => [...readFileSync(new URL(`./icons-src/${name}.svg`, import.meta.url), 'utf8').matchAll(/\sd="([^"]+)"/g)].map((m) => m[1]);
const one = (name, fill) => src(name).map((d) => `<path fill="${fill}" d="${d}"/>`).join('');

// each entry: [file, name, svg-inner (24x24 box), defs]
export const TOOLS = [
  ['flutter', 'Flutter', () => one('flutter', '#54C5F8')],
  ['dart', 'Dart', () => one('dart', '#40C4FF')],
  ['nextjs', 'Next.js', () => one('nextdotjs', '#FFFFFF')],
  ['typescript', 'TypeScript', () => `<rect x="1.5" y="1.5" width="21" height="21" fill="#FFFFFF"/>${one('typescript', '#3178C6')}`],
  ['react', 'React', () => one('react', '#61DAFB')],
  ['nodejs', 'Node.js', () => one('nodedotjs', '#6CC24A')],
  ['python', 'Python', () => {
    // the Simple Icons path holds both snakes; split it at the second snake's relative move
    const d = src('python')[0];
    const cut = d.indexOf('m9.656 4.364');
    const a = d.slice(0, cut), b = 'M18.418 6.119' + d.slice(cut + 'm9.656 4.364'.length);
    return `<path fill="#4B8BBE" d="${a}"/><path fill="#FFD43B" d="${b}"/>`;
  }],
  ['firebase', 'Firebase', () => one('firebase', 'url(#g)'), '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFCA28"/><stop offset="1" stop-color="#FF8F00"/></linearGradient>'],
  ['n8n', 'n8n', () => one('n8n', '#EA4B71')],
  ['gemini', 'Gemini', () => one('googlegemini', 'url(#g)'), '<linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4796E3"/><stop offset=".55" stop-color="#9177C7"/><stop offset="1" stop-color="#CA6673"/></linearGradient>'],
  ['cplusplus', 'C++', () => one('cplusplus', '#659AD2')],
  ['arduino', 'Arduino', () => one('arduino', '#00A3AA')],
  ['raspberrypi', 'Raspberry Pi', () => one('raspberrypi', '#D6295A')],
  ['figma', 'Figma', () =>
    '<path fill="#F24E1E" d="M8 0h4v8H8a4 4 0 0 1 0-8z"/><path fill="#FF7262" d="M12 0h4a4 4 0 0 1 0 8h-4z"/>' +
    '<path fill="#A259FF" d="M8 8h4v8H8a4 4 0 0 1 0-8z"/><circle fill="#1ABCFE" cx="16" cy="12" r="4"/>' +
    '<path fill="#0ACF83" d="M8 16h4v4a4 4 0 1 1-4-4z"/>'],
];

export const CONNECT = [
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/furkanzex', '#0A66C2',
    '<path fill="#fff" d="M6.2 9.6h2.6V18H6.2zM7.5 5.4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM10.4 9.6h2.5v1.15c.4-.7 1.3-1.35 2.6-1.35 2.7 0 3.2 1.7 3.2 4V18h-2.6v-4.1c0-1-.1-2.2-1.4-2.2s-1.7 1-1.7 2.2V18h-2.6z"/>'],
  ['instagram', 'Instagram', 'https://www.instagram.com/furkanzex', 'url(#ig)',
    '<rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.1" cy="7.9" r="1" fill="#fff"/>',
    '<radialGradient id="ig" cx=".3" cy="1.05" r="1.25"><stop offset="0" stop-color="#FDD776"/><stop offset=".25" stop-color="#F77737"/><stop offset=".5" stop-color="#E1306C"/><stop offset=".75" stop-color="#C13584"/><stop offset="1" stop-color="#5851DB"/></radialGradient>'],
  ['website', 'apptoic.com', 'https://apptoic.com', '#CF0700',
    '<g fill="none" stroke="#fff" stroke-width="1.5"><circle cx="12" cy="12" r="6.6"/><ellipse cx="12" cy="12" rx="2.9" ry="6.6"/><path d="M5.4 12h13.2M6.4 8.6h11.2M6.4 15.4h11.2"/></g>'],
  ['email', 'Email', 'mailto:furkan@apptoic.com', '#57606A',
    '<g fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"><rect x="5.2" y="7.2" width="13.6" height="9.6" rx="1.2"/><path d="m5.6 7.8 6.4 5 6.4-5"/></g>'],
];

const doc = (title, defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="${title}"><title>${title}</title>${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;

function toolTile([, name, inner, defs]) {
  // 48 x 48 tile, radius 11, logo in a 28 px box (like skillicons' dark set)
  return doc(name, defs, `<rect width="48" height="48" rx="11" fill="#242938"/><g transform="translate(10 10) scale(1.1667)">${inner()}</g>`);
}
function connectIcon([, name, , fill, glyph, defs]) {
  return doc(name, defs, `<rect x="2" y="2" width="44" height="44" rx="10" fill="${fill}"/><g transform="scale(2)">${glyph}</g>`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const base = process.env.ASSET_OUT ? process.env.ASSET_OUT + '/' : new URL('../assets/', import.meta.url).pathname;
  mkdirSync(base + 'tools', { recursive: true });
  mkdirSync(base + 'connect', { recursive: true });
  for (const t of TOOLS) writeFileSync(`${base}tools/${t[0]}.svg`, toolTile(t));
  for (const c of CONNECT) writeFileSync(`${base}connect/${c[0]}.svg`, connectIcon(c));
  console.log(`icons ok: ${TOOLS.length} tools, ${CONNECT.length} connect`);
}
