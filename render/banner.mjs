// Banner: "the top floor, after hours". Pixel art drawn in code, 230 x 125 cells at 4 px = 920 x 500.
// A dense night study: a red neon crescent on the wall (the only red object), a window over an
// Istanbul skyline with a bridge, three monitors, a man in a short dark suit jacket seen from behind,
// typing. Quiet nods, never logos or quotes: a steel rocket model and a small bronze cannon on the
// shelf, an exoskeleton blueprint, an antique globe, a robot arm, a leather wingback chair, an old
// map of the city, glyph rain on one screen.
// One dark variant for both GitHub themes (thin frame so it does not melt into the dark page).
// Animation is CSS inside the SVG, all under prefers-reduced-motion: no-preference; the static frame is complete.
import { Layer, svgDoc } from './pixel.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

export const W = 230, H = 125, SCALE = 4;
export const ALT =
  'Animated pixel-art night study on a top floor: a man in a dark suit jacket, seen from behind, works at three monitors under a red neon crescent; a window looks over the Istanbul skyline and a bridge.';

// ---------- helpers
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const thr = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
export function ramp(t, x, y, tones) {
  t = Math.max(0, Math.min(1, t));
  const v = t * (tones.length - 1);
  const i = Math.min(tones.length - 1, Math.floor(v));
  if (i >= tones.length - 1) return tones[tones.length - 1];
  return v - i > thr(x, y) ? tones[i + 1] : tones[i];
}
const smooth = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const L = () => new Layer(W, H);

// ---------- palette
const C = {
  ceil: '#0A0C1A', mould: '#252B4D', mouldDk: '#141830',
  wall: ['#0B0E20', '#0F1228', '#13172E', '#171B35'], rail: '#232947', railDk: '#10132A', panel: '#151930', panelHi: '#1F2442',
  base: '#0C0E20', baseHi: '#262B48',
  floor: ['#120E1D', '#171223', '#1C1629'], plank: '#0D0A16',
  rug: '#161A36', rugB: '#6E5A30', rugM: '#2A2F58', rugF: '#8C7A55',
  neon: '#CF0700', neonHot: '#FF4B3A', neonCore: '#FFB3A6', neonScan: '#A30500', neonWash: '#2A1430', neonWash2: '#3A1532',
  warmWash: '#2B2335', warmWash2: '#3A2C35',
  coolWash: '#1A2140',
  sky: ['#09081C', '#0E0C24', '#141136', '#1D1744', '#291F4E', '#38295A', '#4A3466'],
  star: '#8E97C8', starHi: '#E4E7FF',
  hills: '#1A1636', houses: '#151330', mosque: '#3B2F4C', mosqueRim: '#7E6680', mosqueDk: '#251D36', mosqueHi: '#5C4A64',
  tower: '#14163A', towerHi: '#22265A',
  litW: '#FFC977', litC: '#98A8CC', litWh: '#F2EEE6', litDim: '#7C6A55',
  bridge: '#090A1C', bridgeLit: '#FFD08A', cable: '#E9DCC0', hanger: '#1B1C3C',
  water: ['#0B0E28', '#0F1331', '#141A3D'], reflW: '#B08850', reflC: '#5E74B8',
  frame: '#07080F', frameHi: '#252B4C', sill: '#272D4D', sillDk: '#14172C',
  deskHi: '#5E443A', desk: '#3F2C29', deskEdge: '#271A1C', deskFront: '#2A1D20', deskPanel: '#20161A', deskPlinth: '#150F12', brass: '#B08A4A', brassHi: '#E0BC72', brassDk: '#6E5226',
  knee: '#08090F', kneeBack: '#0E0D16',
  bezel: '#07080D', bezelHi: '#1D2131', stand: '#191C28', standHi: '#2C3042',
  glyphBg: '#04110C', g0: '#C2E8D2', g1: '#5BB98A', g2: '#3A8C64', g3: '#285E47', g4: '#1A3D30',
  codeBg: '#0B0F1F', cLine1: '#5C66A0', cLine2: '#8892C4', cLine3: '#C9AE7A', cLine4: '#B6BCD2', cDim: '#272E50', cursor: '#E6EAFF',
  cadBg: '#07131E', cad1: '#3A7088', cad2: '#82B2C2', cadDim: '#163040',
  jacket: '#121726', jacketFold: '#1B2135', jacketRim: '#34416E', jacketRimHi: '#6F84B8', warmRim: '#8C6A50', warmRimDk: '#5A4436', jacketSeam: '#080A12',
  hair: '#08080C', hairHi: '#1E2032', hairRim: '#3A4A80', skin: '#7A5646', skinDk: '#3C2923', skinHi: '#9A7058', collar: '#E2E5EE', collarDk: '#8D92A3',
  chair: '#06070B', chairHi: '#141722', chairRim: '#1D2234', chrome: '#5A6072', chromeHi: '#9AA1B4',
  lea: ['#2E1A12', '#46281B', '#5E3622', '#7A4A2C', '#9A6238'], button: '#24140D', nail: '#B08A4A',
  shade: '#D8AE68', shadeHi: '#F7DA98', shadeDk: '#9C7440', bulb: '#FFF1CC', pole: '#9A7A3C', poleHi: '#D9B35F',
  frameG: '#8A6A30', frameGHi: '#C9A45A', frameGDk: '#4A3818', parch: ['#5E5038', '#6E5E42', '#7E6C4C', '#8E7C58'], ink: '#2E2416',
  bpPaper: '#13213A', bpGrid: '#1A2B46', bp1: '#587FA6', bp2: '#A2BAD2', bpFrame: '#090B16',
  clockRim: '#8A6A30', clockRimHi: '#C9A45A', clockFace: '#141729', clockMark: '#8A8070', clockHand: '#CFC8B6', clockSec: '#C9A45A',
  shelf: '#2E2023', shelfHi: '#4E3832', shelfDk: '#1A1215',
  book: ['#2C3858', '#45385A', '#33463A', '#5A4630', '#3A2E3E'], bookGold: '#B89A55',
  steel: '#B9C1CE', steelHi: '#E8ECF2', steelDk: '#7C8496', steelDk2: '#4C5366',
  bronze: '#8A6A3A', bronzeHi: '#C29A58', bronzeDk: '#5A4224', wood: '#3A2A1E', woodDk: '#241A12',
  globeSea: '#4C4230', globeSeaHi: '#6A5C40', globeLand: '#A08A5A', globeLandHi: '#C2AA72', globeDk: '#2E281C',
  arm: '#C3C9D4', armHi: '#EEF1F6', armDk: '#7A8294', armDk2: '#3E4456', joint: '#D99A3A', jointDk: '#8A5E20',
  mug: '#D2D6E0', mugDk: '#8A90A2', steam: '#9AA2BE',
  pc: '#12141E', pcHi: '#262A3A', ledG: '#3FD38A', ledB: '#7FA8FF',
  border: '#343C64',
};

// ---------- geometry anchors
const NEON = { cx: 28, cy: 26, R: 17 };
const WIN = { x0: 154, y0: 7, x1: 227, y1: 82 }; // outer frame
const DESK_Y = 84;
const FIG_X = 127;

// distance field helper (euclidean) from a mask layer, in a bbox
function distField(mask, x0, y0, x1, y1, maxD) {
  const pts = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask.get(x, y)) pts.push([x, y]);
  const out = new Map();
  for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++)
    for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
      if (mask.get(x, y)) continue;
      let best = 1e9;
      for (const [px, py] of pts) {
        const d = (px - x) ** 2 + (py - y) ** 2;
        if (d < best) best = d;
      }
      best = Math.sqrt(best);
      if (best <= maxD) out.set(y * W + x, best);
    }
  return out;
}

export function banner() {
  const R = rng(20261201);
  const bg = L();

  // ================= WALL, CEILING, WAINSCOT
  for (let y = 0; y < 98; y++)
    for (let x = 0; x < W; x++) {
      const t = 0.25 + 0.75 * smooth((y - 2) / 70);
      bg.px(x, y, ramp(t, x, y, C.wall));
    }
  // light washes on the wall: neon (red), lamp (warm), screens (cool)
  for (let y = 4; y < 98; y++)
    for (let x = 0; x < W; x++) {
      const dn = Math.hypot((x - NEON.cx) / 1.0, (y - NEON.cy) / 0.95);
      const n = 1 - smooth((dn - 14) / 22);
      if (n > thr(x, y) * 1.15) bg.px(x, y, n > 0.75 && (x + y) % 2 === 0 ? C.neonWash2 : C.neonWash);
      const dl = Math.hypot((x - 58) / 1.6, (y - 64) / 1.6);
      const l = 1 - smooth((dl - 4) / 20);
      if (l > thr(x, y) * 1.1) bg.px(x, y, l > 0.7 ? C.warmWash2 : C.warmWash);
      const dc = Math.hypot((x - 127) / 2.2, (y - 62) / 1.2);
      const c = 1 - smooth((dc - 8) / 22);
      if (c > thr(x, y) * 1.25 && x > 58 && x < 154) bg.px(x, y, C.coolWash);
    }
  bg.rect(0, 0, W, 3, C.ceil).rect(0, 3, W, 1, C.mould).rect(0, 4, W, 1, C.mouldDk);
  // chair rail + wainscot panels (only the left part shows; the desk covers the rest)
  bg.rect(0, 74, 62, 1, C.rail).rect(0, 75, 62, 1, C.railDk);
  for (let px = 2; px < 60; px += 14) {
    bg.rect(px, 78, 11, 16, C.panel);
    bg.rect(px, 78, 11, 1, C.railDk).rect(px, 78, 1, 16, C.railDk).rect(px, 93, 11, 1, C.panelHi).rect(px + 10, 78, 1, 16, C.panelHi);
  }
  bg.rect(0, 95, W, 2, C.base).rect(0, 95, W, 1, C.baseHi);

  // ================= FLOOR + RUG + LAMP POOL
  for (let y = 97; y < H; y++)
    for (let x = 0; x < W; x++) {
      const band = Math.floor((y - 97) / 3);
      bg.px(x, y, C.floor[band % 3]);
      if ((y - 97) % 3 === 0) bg.px(x, y, C.plank);
    }
  for (let y = 97; y < H; y += 3) {
    const off = ((y * 37) % 23) + 4;
    for (let x = off; x < W; x += 31) bg.px(x, y + 1, C.plank).px(x, y + 2, C.plank);
  }
  // warm pool from the lamp
  for (let y = 98; y < H; y++)
    for (let x = 20; x < 100; x++) {
      const d = Math.hypot((x - 56) / 3.2, (y - 118) / 1.2);
      const p = 1 - smooth((d - 2) / 9);
      if (p > thr(x, y)) bg.px(x, y, p > 0.6 ? '#3A2C30' : '#2A2029');
    }
  // rug under the desk chair
  const RUG = { x0: 74, x1: 214, y0: 116 };
  bg.rect(RUG.x0, RUG.y0, RUG.x1 - RUG.x0, H - RUG.y0, C.rug);
  for (let x = RUG.x0; x < RUG.x1; x += 2) bg.px(x, RUG.y0 - 1, C.rugF);
  bg.rect(RUG.x0, RUG.y0, RUG.x1 - RUG.x0, 1, C.rugB).rect(RUG.x0, RUG.y0 + 3, RUG.x1 - RUG.x0, 1, C.rugB);
  for (let x = RUG.x0 + 2; x < RUG.x1 - 2; x += 4) bg.px(x, RUG.y0 + 1, C.rugM).px(x + 1, RUG.y0 + 2, C.rugM).px(x + 2, RUG.y0 + 1, C.rugM);
  for (let x = RUG.x0 + 6; x < RUG.x1 - 6; x += 12) {
    // medallions
    bg.px(x + 3, RUG.y0 + 5, C.rugB).rect(x + 2, RUG.y0 + 6, 3, 1, C.rugM).px(x + 3, RUG.y0 + 6, C.rugB).px(x + 3, RUG.y0 + 7, C.rugB);
    bg.px(x + 1, RUG.y0 + 6, C.rugM).px(x + 5, RUG.y0 + 6, C.rugM);
  }
  bg.rect(RUG.x0, RUG.y0, 1, H - RUG.y0, C.rugB).rect(RUG.x1 - 1, RUG.y0, 1, H - RUG.y0, C.rugB);

  // ================= WINDOW (sky, city, bridge, water)
  const gx0 = WIN.x0 + 2, gy0 = WIN.y0 + 2, gx1 = WIN.x1 - 2, gy1 = WIN.y1 - 2; // glass 156..225, 9..80
  const win = L();
  const HOR = 54; // far shore line, just above the lower mullion
  for (let y = gy0; y <= gy1; y++)
    for (let x = gx0; x <= gx1; x++) win.px(x, y, ramp(smooth((y - gy0) / (HOR - gy0)) * 0.97 + 0.02, x, y, C.sky));
  // stars
  for (let i = 0; i < 46; i++) {
    const x = gx0 + Math.floor(R() * (gx1 - gx0)), y = gy0 + 1 + Math.floor(R() * 26);
    win.px(x, y, R() < 0.18 ? C.starHi : C.star);
  }
  // far hills and houses
  for (let x = gx0; x <= gx1; x++) {
    const h = 3 + Math.round(1.5 * Math.sin(x * 0.21) + 1.2 * Math.sin(x * 0.53 + 1));
    win.rect(x, HOR - h, 1, h + 1, C.hills);
  }
  const lights = { a: L(), b: L(), c: L() };
  const staticLit = L();
  let hx = gx0;
  while (hx < gx1) {
    const w = 2 + Math.floor(R() * 4), h = 1 + Math.floor(R() * 3);
    win.rect(hx, HOR - h, w, h + 1, C.houses);
    if (R() < 0.6) staticLit.px(hx + Math.floor(R() * w), HOR - Math.floor(R() * h), R() < 0.6 ? C.litDim : C.litW);
    hx += w;
  }
  // modern towers: left pane and right pane (the business side)
  const towers = [[158, 36, 5], [164, 42, 5], [170, 46, 3], [212, 18, 6], [219, 28, 5], [208, 40, 3]];
  const lit = [];
  for (const [tx, ty, tw] of towers) {
    win.rect(tx, ty, tw, HOR - ty + 1, C.tower);
    win.rect(tx, ty, 1, HOR - ty + 1, C.towerHi);
    for (let yy = ty + 2; yy < HOR - 1; yy += 2)
      for (let xx = tx + 1; xx < tx + tw - 1; xx += 1)
        if (R() < 0.3) lit.push([xx, yy, R() < 0.5 ? C.litC : R() < 0.6 ? C.litW : C.litWh]);
  }
  win.rect(214, 12, 1, 6, C.towerHi).px(214, 11, C.litWh); // spire with beacon
  lit.forEach(([x, y, c], i) => {
    const k = i % 9;
    (k === 0 ? lights.a : k === 4 ? lights.b : k === 7 ? lights.c : staticLit).px(x, y, c);
  });
  // the mosque (dome, half domes, two minarets): a quiet nod to the conqueror's city
  const M = { cx: 191, base: HOR };
  win.rect(M.cx - 10, M.base - 6, 21, 7, C.mosque); // body
  win.disc(M.cx + 0.5, M.base - 9, 7.2, C.mosque); // main dome
  win.rect(M.cx - 7, M.base - 10, 15, 5, C.mosque); // drum
  win.disc(M.cx - 7.5, M.base - 6, 3.6, C.mosque).disc(M.cx + 8.5, M.base - 6, 3.6, C.mosque);
  win.disc(M.cx - 12.5, M.base - 3, 2.4, C.mosque).disc(M.cx + 13.5, M.base - 3, 2.4, C.mosque);
  win.rect(M.cx, M.base - 20, 1, 4, C.mosque); // finial
  // floodlit stone: light from below-left, rim on the top edges, shadow on the right
  const isM = new Set();
  for (let y = M.base - 21; y <= M.base; y++) for (let x = M.cx - 16; x <= M.cx + 16; x++) if (win.get(x, y) === C.mosque) isM.add(y * W + x);
  for (let y = M.base - 21; y <= M.base; y++)
    for (let x = M.cx - 16; x <= M.cx + 16; x++) {
      if (!isM.has(y * W + x)) continue;
      if (!isM.has((y - 1) * W + x)) win.px(x, y, C.mosqueRim);
      else if (x > M.cx + 3 && (x + y) % 2 === 0) win.px(x, y, C.mosqueDk);
      else if (x < M.cx - 2 && y < M.base - 9 && (x + y) % 2 === 0) win.px(x, y, C.mosqueHi);
    }
  // windows of the drum, softly lit
  for (let x = M.cx - 5; x <= M.cx + 5; x += 2) staticLit.px(x, M.base - 8, C.litW);
  for (let x = M.cx - 9; x <= M.cx + 9; x += 3) staticLit.px(x, M.base - 3, C.litDim);
  const minaret = (mx) => {
    win.rect(mx, M.base - 30, 2, 31, C.mosque);
    win.rect(mx, M.base - 33, 2, 3, C.mosque).px(mx, M.base - 35, C.mosque).px(mx + 1, M.base - 34, C.mosque).px(mx, M.base - 34, C.mosque);
    win.rect(mx - 1, M.base - 24, 4, 1, C.mosque).rect(mx - 1, M.base - 15, 4, 1, C.mosque);
    win.rect(mx + 1, M.base - 30, 1, 31, C.mosqueDk).px(mx, M.base - 35, C.mosqueRim);
    staticLit.px(mx - 1, M.base - 25, C.litW).px(mx + 2, M.base - 25, C.litW);
    lights.b.px(mx - 1, M.base - 16, C.litW);
    lights.c.px(mx + 2, M.base - 16, C.litW);
  };
  minaret(M.cx - 15);
  minaret(M.cx + 15);
  // the water
  for (let y = HOR + 1; y <= gy1; y++)
    for (let x = gx0; x <= gx1; x++) win.px(x, y, ramp(1 - (y - HOR) / (gy1 - HOR), x, y, C.water));
  const reflA = L(), reflB = L();
  for (let x = gx0 + 1; x < gx1; x += 2) {
    if (R() < 0.4) continue;
    const c = R() < 0.6 ? C.reflW : C.reflC;
    for (let y = HOR + 2; y < gy1; y += 2) {
      if (R() < 0.4) continue;
      ((x + y) % 4 === 0 ? reflA : reflB).px(x, y, c);
    }
  }
  // the bridge: two slim towers at the edges, the cable sagging under the skyline, a string of lights
  const DECK = 63, T1 = 161, T2 = 221, TT = 46, SAG = 59;
  const cableY = (x) => {
    const u = (x - (T1 + T2) / 2) / ((T2 - T1) / 2);
    if (Math.abs(u) <= 1) return SAG - (SAG - TT) * u * u;
    return TT + (Math.abs(u) - 1) * 18;
  };
  for (let x = gx0; x <= gx1; x++) {
    const y = Math.round(cableY(x));
    if (x % 3 === 0 && y < DECK - 1) win.rect(x, y + 1, 1, DECK - y - 1, C.hanger);
  }
  win.rect(gx0, DECK - 1, gx1 - gx0 + 1, 2, C.bridge);
  for (const tx of [T1, T2]) {
    win.rect(tx - 1, TT - 1, 2, gy1 - TT + 2, C.bridge);
    win.rect(tx - 2, TT + 3, 4, 1, C.bridge).rect(tx - 2, TT + 9, 4, 1, C.bridge);
    staticLit.px(tx - 1, TT - 2, '#FFB08A'); // aviation light, dim and warm (not a red object)
  }
  for (let x = gx0; x <= gx1; x++) {
    const y = Math.round(cableY(x));
    if (y >= gy0 && y < DECK - 1) {
      win.px(x, y, C.bridge);
      if (x % 2 === 0) staticLit.px(x, y, C.cable);
    }
    if (x % 2 === 1) staticLit.px(x, DECK - 1, C.bridgeLit);
    if (x % 4 === 1) reflA.px(x, DECK + 2, C.reflW);
    if (x % 4 === 3) reflB.px(x, DECK + 2, C.reflW);
  }
  // window frame: steel grid
  const frame = L();
  frame.rect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0 + 1, 2, C.frame).rect(WIN.x0, WIN.y1 - 1, WIN.x1 - WIN.x0 + 1, 2, C.frame);
  frame.rect(WIN.x0, WIN.y0, 2, WIN.y1 - WIN.y0 + 1, C.frame).rect(WIN.x1 - 1, WIN.y0, 2, WIN.y1 - WIN.y0 + 1, C.frame);
  for (const mx of [179, 202]) frame.rect(mx, WIN.y0, 2, WIN.y1 - WIN.y0, C.frame).rect(mx + 2, gy0, 1, gy1 - gy0 + 1, C.frameHi);
  for (const my of [32, 56]) frame.rect(WIN.x0, my, WIN.x1 - WIN.x0, 2, C.frame).rect(gx0, my + 2, gx1 - gx0 + 1, 1, C.frameHi);
  frame.rect(gx0, gy0, gx1 - gx0 + 1, 1, C.frameHi).rect(gx0, gy0, 1, gy1 - gy0 + 1, C.frameHi);
  frame.rect(WIN.x0 - 1, WIN.y1 + 1, WIN.x1 - WIN.x0 + 3, 1, C.sill).rect(WIN.x0 - 1, WIN.y1 + 2, WIN.x1 - WIN.x0 + 3, 1, C.sillDk);

  // ================= NEON CRESCENT (mask, glow rings, tube)
  const nm = L();
  nm.crescent(NEON.cx, NEON.cy, NEON.R, '#000');
  const df = distField(nm, NEON.cx - NEON.R - 8, NEON.cy - NEON.R - 8, NEON.cx + NEON.R + 8, NEON.cy + NEON.R + 8, 6);
  const glow1 = L(), glow2 = L(), glow3 = L();
  for (const [k, d] of df) {
    const x = k % W, y = Math.floor(k / W);
    if (d <= 1.5) glow1.px(x, y, C.neon);
    else if (d <= 3.2) glow2.px(x, y, C.neon);
    else if (d <= 5.5 && (x + y) % 2 === 0) glow3.px(x, y, C.neon);
  }
  const tube = L();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!nm.get(x, y)) continue;
      const edge = !nm.get(x - 1, y) || !nm.get(x + 1, y) || !nm.get(x, y - 1) || !nm.get(x, y + 1);
      const edge2 = !nm.get(x - 2, y) || !nm.get(x + 2, y) || !nm.get(x, y - 2) || !nm.get(x, y + 2);
      if (edge) tube.px(x, y, C.neonHot);
      else if (edge2) tube.px(x, y, C.neonCore);
      else tube.px(x, y, y % 2 === 0 ? C.neon : C.neonScan);
    }

  // ================= OLD CITY MAP (under the neon)
  const fx = 6, fy = 49, fw = 38, fh = 23;
  bg.rect(fx, fy, fw, fh, C.frameG).rect(fx, fy, fw, 1, C.frameGHi).rect(fx, fy, 1, fh, C.frameGHi).rect(fx, fy + fh - 1, fw, 1, C.frameGDk).rect(fx + fw - 1, fy, 1, fh, C.frameGDk);
  for (let y = fy + 2; y < fy + fh - 2; y++)
    for (let x = fx + 2; x < fx + fw - 2; x++) {
      const t = 0.75 - 0.5 * Math.hypot((x - fx - fw / 2) / fw, (y - fy - fh / 2) / fh) + (x > 30 ? 0.1 : 0) + (R() - 0.5) * 0.25;
      bg.px(x, y, ramp(t, x, y, C.parch));
    }
  // coastline: peninsula with the Golden Horn (top) and the Bosphorus (right), hatched sea at the bottom
  for (let x = fx + 2; x < fx + fw - 2; x++) {
    const hornY = fy + 7 + Math.round(1.6 * Math.sin((x - fx) * 0.25));
    if (x > fx + 8) {
      bg.px(x, hornY, C.ink);
      if (x > fx + 12) bg.px(x, hornY - 3, C.ink);
    }
    const seaY = fy + 16 + Math.round(1.2 * Math.sin((x - fx) * 0.3 + 1));
    bg.px(x, seaY, C.ink);
    for (let y = seaY + 2; y < fy + fh - 2; y += 2) if ((x + y) % 4 === 0) bg.px(x, y, C.ink);
  }
  for (let y = fy + 2; y < fy + fh - 2; y++) {
    const bx = fx + 31 + Math.round(1.5 * Math.sin(y * 0.6));
    bg.px(bx, y, C.ink).px(bx + 3, y, C.ink);
  }
  for (let x = fx + 6; x < fx + 30; x += 2) bg.px(x, fy + 12 + ((x >> 1) % 2), C.ink); // land walls, dotted
  bg.px(fx + 18, fy + 11, C.ink).rect(fx + 17, fy + 12, 3, 1, C.ink); // a tiny dome mark
  // compass rose
  bg.px(fx + 6, fy + 3, C.ink).rect(fx + 5, fy + 4, 3, 1, C.ink).px(fx + 6, fy + 5, C.ink).px(fx + 6, fy + 6, C.ink);

  // ================= SMALL ETCHING: a galley under sail (the ships that crossed the hill)
  {
    const ex = 53, ey = 10, ew = 17, eh = 15;
    bg.rect(ex, ey, ew, eh, C.frameGDk).rect(ex, ey, ew, 1, C.frameG).rect(ex, ey, 1, eh, C.frameG);
    bg.rect(ex + 1, ey + 1, ew - 2, eh - 2, '#2E281F');
    bg.rect(ex + 2, ey + 2, ew - 4, eh - 4, '#3E3528');
    const ink = '#9A8660', inkDk = '#6E5E42';
    // hull
    bg.rect(ex + 4, ey + 10, 9, 1, ink).rect(ex + 3, ey + 9, 1, 1, ink).rect(ex + 13, ey + 9, 1, 1, ink).rect(ex + 5, ey + 11, 7, 1, inkDk);
    // masts + sails
    for (const [mx, top] of [[6, 4], [9, 3], [12, 5]]) {
      bg.rect(ex + mx, ey + top, 1, 10 - top, inkDk);
      bg.rect(ex + mx - 1, ey + top + 1, 3, 1, ink).rect(ex + mx - 1, ey + top + 2, 3, 2, ink);
    }
    // waves
    for (let x = ex + 2; x < ex + ew - 2; x += 2) bg.px(x, ey + 12, inkDk);
  }

  // ================= WALL CLOCK
  const K = { cx: 82, cy: 21, r: 8.5 };
  bg.disc(K.cx + 0.5, K.cy + 0.5, K.r, C.clockRim).disc(K.cx + 0.5, K.cy + 0.5, K.r - 1, C.clockFace);
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    bg.px(K.cx + Math.round(Math.sin(ang) * (K.r - 2.2)), K.cy - Math.round(Math.cos(ang) * (K.r - 2.2)), a % 3 === 0 ? C.clockHand : C.clockMark);
  }
  for (let y = K.cy - 9; y <= K.cy + 9; y++)
    for (let x = K.cx - 9; x <= K.cx + 9; x++)
      if (bg.get(x, y) === C.clockRim && (x - K.cx) + (y - K.cy) < -3) bg.px(x, y, C.clockRimHi);
  bg.line(K.cx, K.cy, K.cx - 3, K.cy - 3, C.clockHand); // hour hand ~10:30
  bg.line(K.cx, K.cy, K.cx + 1, K.cy - 6, C.clockHand); // minute hand
  const sec = [];
  for (let i = 0; i < 12; i++) {
    const s = L();
    const ang = (i / 12) * Math.PI * 2;
    s.line(K.cx, K.cy, K.cx + Math.round(Math.sin(ang) * 6), K.cy - Math.round(Math.cos(ang) * 6), C.clockSec);
    s.px(K.cx, K.cy, C.clockHand);
    sec.push(s);
  }

  // ================= SHELF: books, bronze cannon, steel rocket
  const SH = { x0: 60, x1: 106, y: 44 };
  bg.rect(SH.x0, SH.y, SH.x1 - SH.x0, 1, C.shelfHi).rect(SH.x0, SH.y + 1, SH.x1 - SH.x0, 1, C.shelf).rect(SH.x0 + 1, SH.y + 2, SH.x1 - SH.x0 - 2, 1, C.shelfDk);
  bg.rect(SH.x0 + 4, SH.y + 2, 1, 3, C.brassDk).rect(SH.x1 - 5, SH.y + 2, 1, 3, C.brassDk);
  let bx = 62;
  [[2, 10], [3, 11], [2, 9], [3, 11], [2, 8]].forEach(([bw, bh], i) => {
    const c = C.book[i % C.book.length];
    bg.rect(bx, SH.y - bh, bw, bh, c);
    bg.px(bx, SH.y - bh + 2, C.bookGold).px(bx + bw - 1, SH.y - bh + 2, C.bookGold);
    bg.rect(bx, SH.y - 3, bw, 1, C.bookGold);
    bx += bw;
  });
  // one book leaning
  bg.line(bx + 1, SH.y - 1, bx + 5, SH.y - 9, C.book[3], 2);
  // bronze cannon: tapered barrel aimed a little upward, a big spoked wheel, the carriage trail on the shelf
  {
    const y0 = SH.y; // shelf top
    bg.line(76, y0 - 1, 83, y0 - 4, C.wood, 2).line(76, y0 - 1, 83, y0 - 4, C.woodDk, 1); // trail
    bg.line(80, y0 - 5, 88, y0 - 7, C.bronze, 3); // breech to chase
    bg.line(88, y0 - 7, 91, y0 - 8, C.bronze, 2);
    bg.rect(92, y0 - 10, 1, 4, C.bronze).px(92, y0 - 10, C.bronzeHi); // muzzle swell
    bg.line(80, y0 - 5, 91, y0 - 8, C.bronzeHi, 1); // top light
    bg.line(81, y0 - 3, 88, y0 - 5, C.bronzeDk, 1); // underside
    bg.rect(79, y0 - 5, 1, 3, C.bronzeDk).px(78, y0 - 4, C.bronze); // base ring + cascabel
    bg.rect(85, y0 - 7, 1, 3, C.bronzeHi); // reinforce ring
    bg.disc(83.5, y0 - 2.5, 2.9, C.woodDk); // wheel
    bg.disc(83.5, y0 - 2.5, 1.9, C.wood);
    bg.line(81, y0 - 3, 86, y0 - 3, C.woodDk).line(83, y0 - 5, 83, y0 - 1, C.woodDk);
    bg.px(83, y0 - 3, C.brassHi);
  }
  // stainless rocket model on a stand
  const rx = 96;
  bg.rect(rx - 1, SH.y - 2, 7, 2, C.steelDk2).rect(rx - 1, SH.y - 2, 7, 1, C.steelDk);
  bg.rect(rx + 2, SH.y - 4, 1, 2, C.steelDk);
  bg.rect(rx, SH.y - 24, 5, 21, C.steel);
  bg.rect(rx, SH.y - 24, 1, 21, C.steelHi).rect(rx + 4, SH.y - 24, 1, 21, C.steelDk);
  bg.rect(rx + 1, SH.y - 26, 3, 2, C.steel).px(rx + 1, SH.y - 26, C.steelHi).px(rx + 3, SH.y - 26, C.steelDk);
  bg.px(rx + 2, SH.y - 28, C.steelHi).px(rx + 2, SH.y - 27, C.steel);
  bg.rect(rx - 1, SH.y - 21, 1, 3, C.steelDk).rect(rx + 5, SH.y - 21, 1, 3, C.steelDk); // forward flaps
  bg.rect(rx - 1, SH.y - 8, 1, 4, C.steelDk).rect(rx + 5, SH.y - 8, 1, 4, C.steelDk); // aft flaps
  bg.rect(rx, SH.y - 12, 5, 1, C.steelDk);
  bg.px(rx + 2, SH.y - 18, C.steelDk2).px(rx + 2, SH.y - 17, C.steelDk2);

  // ================= BLUEPRINT (exoskeleton study) above the main screen
  const B = { x0: 108, y0: 8, w: 41, h: 37 };
  bg.rect(B.x0, B.y0, B.w, B.h, C.bpFrame);
  bg.rect(B.x0 + 1, B.y0 + 1, B.w - 2, B.h - 2, C.bpPaper);
  for (let y = B.y0 + 2; y < B.y0 + B.h - 1; y++)
    for (let x = B.x0 + 2; x < B.x0 + B.w - 1; x++) if (((x - B.x0) % 4 === 0 || (y - B.y0) % 4 === 0) && (x + y) % 2 === 0) bg.px(x, y, C.bpGrid);
  const bpx = B.x0 + 20, bpy = B.y0 + 4; // figure centre / top
  {
    const c = C.bp1;
    // helmet
    bg.rect(bpx - 2, bpy, 5, 1, c).rect(bpx - 3, bpy + 1, 1, 4, c).rect(bpx + 3, bpy + 1, 1, 4, c).rect(bpx - 2, bpy + 5, 5, 1, c);
    bg.rect(bpx - 2, bpy + 2, 5, 1, C.bp2);
    // torso shell
    bg.line(bpx - 7, bpy + 8, bpx + 7, bpy + 8, c).line(bpx - 7, bpy + 8, bpx - 5, bpy + 18, c).line(bpx + 7, bpy + 8, bpx + 5, bpy + 18, c);
    bg.line(bpx - 5, bpy + 18, bpx + 5, bpy + 18, c).line(bpx - 4, bpy + 15, bpx + 4, bpy + 15, c);
    bg.px(bpx, bpy + 11, C.bp2).px(bpx - 1, bpy + 11, c).px(bpx + 1, bpy + 11, c).px(bpx, bpy + 10, c).px(bpx, bpy + 12, c);
    // arms with joints
    bg.line(bpx - 8, bpy + 8, bpx - 10, bpy + 14, c).line(bpx - 10, bpy + 14, bpx - 11, bpy + 20, c);
    bg.line(bpx + 8, bpy + 8, bpx + 10, bpy + 14, c).line(bpx + 10, bpy + 14, bpx + 11, bpy + 20, c);
    // legs
    bg.line(bpx - 3, bpy + 19, bpx - 4, bpy + 25, c).line(bpx - 4, bpy + 25, bpx - 4, bpy + 31, c);
    bg.line(bpx + 3, bpy + 19, bpx + 4, bpy + 25, c).line(bpx + 4, bpy + 25, bpx + 4, bpy + 31, c);
    bg.rect(bpx - 6, bpy + 31, 3, 1, c).rect(bpx + 4, bpy + 31, 3, 1, c);
  }
  for (const [jx, jy] of [[-8, 8], [8, 8], [-10, 14], [10, 14], [-4, 25], [4, 25]]) bg.px(bpx + jx, bpy + jy, C.bp2);
  // dimension lines + title block
  bg.rect(B.x0 + 3, B.y0 + 3, 1, 30, C.bp1).rect(B.x0 + 2, B.y0 + 3, 3, 1, C.bp1).rect(B.x0 + 2, B.y0 + 32, 3, 1, C.bp1);
  bg.rect(B.x0 + 31, B.y0 + 26, 8, 8, C.bpPaper);
  bg.rect(B.x0 + 31, B.y0 + 26, 8, 1, C.bp1).rect(B.x0 + 31, B.y0 + 26, 1, 8, C.bp1);
  bg.rect(B.x0 + 33, B.y0 + 28, 5, 1, C.bp2).rect(B.x0 + 33, B.y0 + 30, 3, 1, C.bp1).rect(B.x0 + 33, B.y0 + 32, 4, 1, C.bp1);
  bg.rect(B.x0 + 31, B.y0 + 4, 6, 1, C.bp1).rect(B.x0 + 31, B.y0 + 6, 4, 1, C.bp1); // notes
  bg.line(B.x0 + 31, B.y0 + 12, B.x0 + 35, B.y0 + 12, C.bp1).px(B.x0 + 36, B.y0 + 12, C.bp2).line(bpx + 10, bpy + 14, B.x0 + 31, B.y0 + 12, C.bpGrid);
  // pins
  bg.px(B.x0 + 1, B.y0 + 1, C.brassHi).px(B.x0 + B.w - 2, B.y0 + 1, C.brassHi);

  // ================= FLOOR LAMP + WINGBACK CHAIR (left corner)
  const fg = L();
  // lamp
  fg.rect(56, 61, 1, 56, C.pole).rect(57, 61, 1, 56, C.poleHi);
  fg.rect(53, 116, 8, 2, C.pole).rect(53, 116, 8, 1, C.poleHi).rect(52, 118, 10, 1, '#1A1410');
  fg.rect(50, 50, 14, 11, C.shade);
  fg.rect(51, 49, 12, 1, C.shadeDk).rect(50, 50, 14, 1, C.shadeDk).rect(50, 60, 14, 1, C.shadeHi);
  for (let y = 51; y < 60; y++) for (let x = 50; x < 64; x++) if (x > 57 && (x + y) % 2 === 0) fg.px(x, y, C.shadeHi);
  fg.rect(50, 51, 1, 9, C.shadeDk);
  // wingback chair (cognac leather, tufted, nail-head trim)
  const A = { top: 77 };
  const lea = C.lea;
  // back
  fg.rrect(10, A.top, 30, 25, lea[2], 3);
  for (let y = A.top + 3; y < A.top + 22; y += 4)
    for (let x = 13 + (((y - A.top - 3) / 4) % 2) * 2; x < 38; x += 4) {
      fg.px(x, y, C.button);
      fg.px(x + 1, y + 1, lea[3]).px(x - 1, y + 1, lea[1]);
      fg.px(x + 2, y + 2, lea[3]);
    }
  fg.rect(11, A.top, 28, 1, lea[3]).rect(12, A.top - 1, 26, 1, lea[2]).rect(14, A.top - 1, 22, 1, lea[3]);
  // wings
  fg.rrect(5, A.top + 6, 8, 20, lea[1], 2).rrect(37, A.top + 6, 8, 20, lea[3], 2);
  fg.rect(6, A.top + 7, 1, 17, lea[2]).rect(43, A.top + 7, 1, 17, lea[4]);
  // rolled arms
  fg.rrect(3, A.top + 20, 11, 15, lea[1], 2).rrect(36, A.top + 20, 11, 15, lea[3], 2);
  fg.rect(4, A.top + 20, 9, 2, lea[2]).rect(37, A.top + 20, 9, 2, lea[4]);
  fg.disc(8, A.top + 27, 2.2, lea[0]).disc(41.5, A.top + 27, 2.2, lea[2]);
  // seat cushion
  fg.rrect(13, A.top + 23, 24, 6, lea[3], 1).rect(14, A.top + 23, 22, 1, lea[4]).rect(13, A.top + 28, 24, 1, lea[1]);
  // skirt with nail heads
  fg.rect(4, A.top + 30, 43, 8, lea[1]).rect(4, A.top + 30, 43, 1, lea[2]);
  for (let x = 5; x < 46; x += 2) fg.px(x, A.top + 32, C.nail);
  fg.rect(4, A.top + 37, 43, 1, lea[0]);
  for (let x = 30; x < 46; x++) for (let y = A.top + 31; y < A.top + 37; y++) if ((x + y) % 3 === 0) fg.px(x, y, lea[2]);
  // legs + shadow
  fg.rect(7, A.top + 38, 2, 3, C.woodDk).rect(42, A.top + 38, 2, 3, C.woodDk);
  for (let x = 5; x < 48; x++) if (x % 2 === 0) fg.px(x, A.top + 41, '#0A0810');
  fg.rect(5, A.top + 42, 43, 1, '#0A0810');

  // ================= DESK
  const D = { x0: 62, x1: 229 };
  const desk = L();
  desk.rect(D.x0, DESK_Y, D.x1 - D.x0 + 1, 1, C.deskHi).rect(D.x0, DESK_Y + 1, D.x1 - D.x0 + 1, 1, C.desk).rect(D.x0, DESK_Y + 2, D.x1 - D.x0 + 1, 1, C.deskEdge);
  desk.rect(D.x0, DESK_Y - 1, D.x1 - D.x0 + 1, 1, '#3A2A2A');
  // knee space
  desk.rect(93, DESK_Y + 3, 98, 30, C.knee).rect(93, DESK_Y + 3, 98, 8, C.kneeBack);
  // pedestals
  const ped = (x, w) => {
    desk.rect(x, DESK_Y + 3, w, 30, C.deskFront);
    desk.rect(x, DESK_Y + 3, 1, 30, C.deskPanel).rect(x + w - 1, DESK_Y + 3, 1, 30, C.deskPanel);
    for (const [y, h] of [[DESK_Y + 5, 8], [DESK_Y + 15, 8], [DESK_Y + 25, 6]]) {
      desk.rect(x + 2, y, w - 4, h, '#2E2023').rect(x + 2, y, w - 4, 1, '#3A2A2A').rect(x + 2, y + h - 1, w - 4, 1, C.deskPanel);
      const hx = x + Math.floor(w / 2) - 2;
      desk.rect(hx, y + Math.floor(h / 2), 4, 1, C.brass).px(hx, y + Math.floor(h / 2), C.brassHi);
    }
    desk.rect(x - 1, DESK_Y + 32, w + 2, 1, C.deskPlinth);
  };
  ped(D.x0 + 1, 30);
  ped(192, 37);
  // PC tower in the knee space
  desk.rect(172, DESK_Y + 9, 14, 24, C.pc).rect(172, DESK_Y + 9, 14, 1, C.pcHi).rect(172, DESK_Y + 9, 1, 24, C.pcHi);
  for (let y = DESK_Y + 16; y < DESK_Y + 30; y += 2) desk.rect(175, y, 8, 1, '#1B1E2B');
  const led = L();
  led.px(184, DESK_Y + 11, C.ledG).px(184, DESK_Y + 13, C.ledB);
  // cables
  desk.line(100, DESK_Y + 3, 104, DESK_Y + 20, '#14151F').line(104, DESK_Y + 20, 108, DESK_Y + 32, '#14151F');
  desk.line(160, DESK_Y + 3, 168, DESK_Y + 28, '#14151F');
  // cool screen light on the desktop
  for (let x = 62; x < 186; x++) {
    const w = 1 - smooth((x - 62) / 70);
    if (w > thr(x, DESK_Y) ) desk.px(x, DESK_Y, w > 0.55 ? '#9A7454' : '#7A5A44');
    else if (x % 2 === 1) desk.px(x, DESK_Y, '#6A5450');
    if (w > thr(x, DESK_Y + 1) * 1.6) desk.px(x, DESK_Y + 1, '#55403A');
  }

  // ================= MONITORS
  const mon = L();
  const monitor = (x0, y0, w, h, standX) => {
    mon.rect(x0, y0, w, h, C.bezel).rect(x0, y0, w, 1, C.bezelHi).rect(x0, y0, 1, h, C.bezelHi);
    mon.rect(standX - 1, y0 + h, 3, DESK_Y - y0 - h, C.stand).rect(standX - 5, DESK_Y - 1, 11, 1, C.standHi);
  };
  monitor(68, 58, 31, 23, 83); // left: glyph rain   screen 70..96 x 60..78
  monitor(102, 47, 51, 34, 127); // centre: code     screen 104..150 x 49..78
  monitor(156, 60, 29, 21, 170); // right: CAD       screen 158..182 x 62..78
  const scr = L();
  scr.rect(70, 60, 27, 19, C.glyphBg);
  scr.rect(104, 49, 47, 30, C.codeBg);
  scr.rect(158, 62, 25, 17, C.cadBg);
  // code screen: gutter, lines of code as coloured runs
  scr.rect(104, 49, 47, 2, '#141A3A').px(106, 49, '#E3C27A').px(108, 49, '#5D6FD6').px(110, 49, '#8FA2FF');
  scr.rect(104, 51, 4, 28, '#0D1330');
  for (let i = 0; i < 12; i++) {
    const y = 53 + i * 2;
    if (y > 75) break;
    scr.rect(105, y, 2, 1, C.cDim);
    const indent = [0, 2, 2, 4, 4, 2, 0, 2, 4, 6, 4, 2][i];
    let x = 109 + indent;
    const runs = 1 + Math.floor(R() * 3);
    for (let r = 0; r < runs && x < 146; r++) {
      const len = 2 + Math.floor(R() * 8);
      const col = [C.cLine1, C.cLine2, C.cLine3, C.cLine4][Math.floor(R() * 4)];
      scr.rect(x, y, Math.min(len, 148 - x), 1, col);
      x += len + 1;
    }
  }
  // typing line (frames) + cursor
  const typeY = 77;
  scr.rect(105, typeY, 2, 1, C.cDim);
  const typeFrames = [2, 5, 9, 13].map((n) => {
    const f = L();
    f.rect(109, typeY, n, 1, C.cLine2);
    if (n > 6) f.rect(109 + 4, typeY, 1, 1, C.codeBg);
    f.rect(109 + n + 1, typeY - 1, 1, 2, C.cursor);
    return f;
  });
  // CAD screen: gear outline, crosshair, axis
  const gcx = 170, gcy = 70;
  for (let y = 62; y < 79; y++)
    for (let x = 158; x < 183; x++) {
      const d = Math.hypot(x + 0.5 - gcx, y + 0.5 - gcy);
      const a = Math.atan2(y + 0.5 - gcy, x + 0.5 - gcx);
      const rr = 6 + (Math.cos(a * 8) > 0.3 ? 1.6 : 0);
      if (Math.abs(d - rr) < 0.55) scr.px(x, y, C.cad2);
      else if (Math.abs(d - 2.5) < 0.5) scr.px(x, y, C.cad1);
      else if ((x === gcx || y === gcy) && (x + y) % 2 === 0) scr.px(x, y, C.cadDim);
    }
  scr.rect(159, 63, 5, 1, C.cad1).rect(159, 65, 3, 1, C.cadDim).rect(176, 77, 6, 1, C.cad1);
  // glyph rain (left screen): one column per two cells, each a looping strip
  const rain = [];
  const RS = { x0: 70, y0: 60, w: 27, h: 19 };
  for (let cx = RS.x0; cx < RS.x0 + RS.w; cx += 2) {
    const col = L();
    const len = 5 + Math.floor(R() * 9);
    const head = Math.floor(R() * RS.h);
    for (let k = 0; k < RS.h; k++) {
      const dist = (head - k + RS.h) % RS.h;
      if (dist >= len) continue;
      if (dist > 0 && R() < 0.22) continue;
      const c = dist === 0 ? C.g0 : dist < 2 ? C.g1 : dist < 5 ? C.g2 : dist < 8 ? C.g3 : C.g4;
      col.px(cx, RS.y0 + k, c);
      col.px(cx, RS.y0 + k - RS.h, c); // copy above for the seamless loop
    }
    rain.push({ col, dur: (1.4 + R() * 2.2).toFixed(2), delay: (-R() * 3).toFixed(2) });
  }

  // ================= DESK OBJECTS: mug, globe, robot arm, keyboard
  const obj = L();
  // mug (left end)
  obj.rect(63, DESK_Y - 5, 4, 5, C.mug).rect(66, DESK_Y - 5, 1, 5, C.mugDk).rect(67, DESK_Y - 4, 1, 2, C.mug).rect(63, DESK_Y - 5, 4, 1, '#2A1A14');
  const steam = [0, 1, 2].map((i) => {
    const s = L();
    const pts = [[[64, -7], [65, -8], [64, -9], [64, -11]], [[65, -7], [64, -9], [65, -10], [65, -12]], [[64, -8], [65, -9], [65, -11], [64, -12]]][i];
    pts.forEach(([x, dy]) => s.px(x, DESK_Y + dy, C.steam));
    return s;
  });
  // antique globe on a brass stand
  const G = { cx: 194, cy: 71, r: 7 };
  obj.rect(G.cx - 4, DESK_Y - 2, 9, 2, C.brassDk).rect(G.cx - 4, DESK_Y - 2, 9, 1, C.brass).rect(G.cx, DESK_Y - 5, 1, 3, C.brass);
  for (let y = G.cy - G.r; y <= G.cy + G.r; y++)
    for (let x = G.cx - G.r; x <= G.cx + G.r; x++) {
      const dx = x + 0.5 - G.cx - 0.5, dy = y + 0.5 - G.cy - 0.5;
      if (dx * dx + dy * dy > G.r * G.r) continue;
      const lon = Math.atan2(dx, Math.sqrt(Math.max(0, G.r * G.r - dx * dx - dy * dy)));
      const lat = dy / G.r;
      const land = Math.sin(lon * 2.3 + 0.6) + Math.cos(lat * 4.2) * 0.8 + Math.sin(lat * 7 + lon) * 0.4 > 0.9;
      const lightSide = dx + dy < -2;
      obj.px(x, y, land ? (lightSide ? C.globeLandHi : C.globeLand) : lightSide ? C.globeSeaHi : C.globeSea);
      if (dx > 3.5 && dx * dx + dy * dy > (G.r - 1.6) ** 2) obj.px(x, y, C.globeDk);
    }
  // meridian ring
  for (let a = -2.4; a <= 2.4; a += 0.05) {
    obj.px(Math.round(G.cx + 0.5 + Math.sin(a) * (G.r + 1.5)), Math.round(G.cy + 0.5 - Math.cos(a) * (G.r + 1.5)), C.brass);
  }
  obj.px(G.cx, G.cy - G.r - 2, C.brassHi);
  // robot arm (desk end, in front of the window)
  obj.rect(209, DESK_Y - 3, 12, 3, C.armDk2).rect(209, DESK_Y - 3, 12, 1, C.armDk);
  obj.rect(211, DESK_Y - 6, 8, 3, C.arm).rect(211, DESK_Y - 6, 8, 1, C.armHi);
  obj.disc(215, DESK_Y - 8, 2.6, C.joint).disc(215, DESK_Y - 8, 1.2, C.jointDk);
  obj.line(215, DESK_Y - 9, 220, DESK_Y - 24, C.arm, 3);
  obj.line(214, DESK_Y - 9, 219, DESK_Y - 24, C.armHi, 1);
  obj.disc(221, DESK_Y - 25, 2.6, C.joint).disc(221, DESK_Y - 25, 1.2, C.jointDk);
  obj.line(219, DESK_Y - 27, 207, DESK_Y - 29, C.arm, 3);
  obj.line(219, DESK_Y - 27, 207, DESK_Y - 29, C.armHi, 1);
  obj.disc(206, DESK_Y - 28, 2, C.joint);
  obj.rect(204, DESK_Y - 26, 4, 2, C.armDk).rect(203, DESK_Y - 24, 1, 3, C.armDk).rect(207, DESK_Y - 24, 1, 3, C.armDk);
  // keyboard (mostly hidden by the man) and mouse
  obj.rect(110, DESK_Y - 1, 34, 1, '#1A1D2A');
  obj.rect(150, DESK_Y - 1, 4, 1, '#1A1D2A');

  // ================= THE MAN (seen from behind) + CHAIR
  const man = L();
  const cx = FIG_X;
  // head: short dark hair with a clean faded nape, ears, neck
  const headRows = [[56, 6], [57, 10], [58, 12], [59, 12], [60, 12], [61, 12], [62, 12], [63, 12], [64, 12], [65, 11], [66, 10]];
  for (const [y, w] of headRows) man.rect(cx - Math.floor(w / 2) + 1, y, w, 1, C.hair);
  // fade: skin shows through the hair on the lowest rows
  for (let x = cx - 5; x <= cx + 6; x++) {
    if ((x + 64) % 2 === 0 && (x < cx - 2 || x > cx + 3)) man.px(x, 64, C.skinDk);
    if ((x + 65) % 2 === 0 || x < cx - 3 || x > cx + 4) man.px(x, 65, C.skinDk);
    man.px(x, 66, (x + 66) % 3 === 0 ? C.hair : C.skinDk);
  }
  man.rect(cx - 3, 57, 3, 1, C.hairHi).rect(cx - 4, 58, 2, 1, C.hairHi).rect(cx + 1, 58, 4, 1, C.hairHi).px(cx - 1, 59, C.hairHi).px(cx + 3, 59, C.hairHi);
  man.rect(cx - 2, 56, 6, 1, C.hairRim).px(cx - 4, 57, C.hairRim).px(cx + 5, 57, C.hairRim).rect(cx - 1, 56, 4, 1, '#8296C8');
  man.px(cx - 5, 58, C.warmRim).px(cx - 5, 59, C.warmRimDk).rect(cx - 5, 60, 1, 4, C.warmRimDk).px(cx + 6, 58, C.hairRim).px(cx + 6, 59, C.hairRim);
  man.rect(cx - 6, 60, 1, 4, C.skinDk).rect(cx + 7, 60, 1, 4, C.skinDk).px(cx - 6, 60, C.skin).px(cx + 7, 60, C.skin).px(cx - 6, 61, C.skin);
  man.rect(cx - 3, 67, 8, 2, C.skinDk).rect(cx - 1, 67, 4, 2, C.skin).px(cx + 1, 67, C.skinHi);
  // white shirt collar, then the jacket collar
  man.rect(cx - 4, 69, 10, 1, C.collar).px(cx - 4, 69, C.collarDk).px(cx + 5, 69, C.collarDk);
  man.rect(cx - 6, 70, 14, 2, C.jacketFold);
  // shoulders + back
  for (let y = 71; y <= 104; y++) {
    const half = y === 71 ? 13 : y === 72 ? 16 : y < 80 ? 18 : y < 88 ? 17 : 16;
    man.rect(cx - half + 1, y, half * 2, 1, C.jacket);
  }
  man.rect(cx - 5, 71, 12, 1, C.jacketFold);
  // sleeves: slightly out, elbows bent forward
  man.rect(cx - 19, 75, 3, 15, C.jacket).rect(cx + 19, 75, 3, 15, C.jacket);
  man.rect(cx - 20, 82, 2, 8, C.jacket).rect(cx + 21, 82, 2, 8, C.jacket);
  man.rect(cx - 16, 76, 1, 13, C.jacketFold).rect(cx + 18, 76, 1, 13, C.jacketFold); // sleeve seams
  // rim light from the screens
  for (let y = 70; y < 105; y++)
    for (let x = cx - 24; x < cx + 26; x++) {
      const c = man.get(x, y);
      if (c !== C.jacket && c !== C.jacketFold) continue;
      if (!man.get(x, y - 1)) man.px(x, y, C.jacketRimHi);
      else if (!man.get(x - 1, y) && y < 92) man.px(x, y, C.warmRim);
      else if (!man.get(x + 1, y) && y < 86) man.px(x, y, C.jacketRim);
    }
  // seams + folds
  man.rect(cx, 73, 1, 22, C.jacketSeam);
  man.line(cx - 12, 73, cx - 9, 86, C.jacketFold).line(cx + 13, 73, cx + 10, 86, C.jacketFold);
  man.rect(cx - 8, 80, 6, 1, C.jacketFold).rect(cx + 3, 80, 6, 1, C.jacketFold);
  // hands at the keyboard: two frames (typing)
  const handA = L(), handB = L();
  // white cuff, then the hand; the two frames lift one hand at a time
  const hand = (Lr, x, y) => Lr.rect(x, y, 3, 2, C.skin).px(x + 1, y, C.skinHi).rect(x, y + 2, 3, 1, C.collarDk);
  hand(handA, cx - 22, 81); hand(handA, cx + 21, 84);
  hand(handB, cx - 22, 84); hand(handB, cx + 21, 81);
  // chair: mid-back executive chair
  man.rrect(cx - 14, 90, 30, 18, C.chair, 3);
  man.rect(cx - 12, 90, 26, 1, C.chairRim).rect(cx - 14, 92, 1, 14, C.chairRim);
  for (let y = 94; y < 106; y += 4) man.rect(cx - 10, y, 22, 1, C.chairHi);
  man.rect(cx, 92, 1, 14, '#090A10');
  man.rect(cx - 18, 99, 5, 2, C.chair).rect(cx + 15, 99, 5, 2, C.chair).rect(cx - 18, 99, 5, 1, C.chairHi).rect(cx + 15, 99, 5, 1, C.chairHi);
  man.rect(cx - 16, 101, 2, 6, C.chair).rect(cx + 16, 101, 2, 6, C.chair);
  man.rect(cx - 15, 107, 32, 2, C.chair).rect(cx - 15, 107, 32, 1, C.chairHi);
  man.rect(cx - 1, 109, 3, 7, C.chrome).rect(cx - 1, 109, 1, 7, C.chromeHi);
  man.line(cx, 116, cx - 15, 119, C.chrome).line(cx, 116, cx + 15, 119, C.chrome).rect(cx - 1, 116, 3, 2, C.chrome);
  man.line(cx, 117, cx - 7, 120, C.chromeHi).line(cx + 1, 117, cx + 8, 120, C.chromeHi);
  for (const wx of [cx - 16, cx - 8, cx + 8, cx + 15]) man.rect(wx, 120, 2, 2, '#06070B');
  for (let x = cx - 18; x < cx + 20; x++) if (x % 2) man.px(x, 122, '#0B0C18');

  // backlight: the main screen glows a little brighter right around the man's head and shoulders
  const aura = L();
  {
    const dfm = distField(man, 104, 49, 150, 78, 4);
    for (const [k, d] of dfm) {
      const x = k % W, y = Math.floor(k / W);
      if (d <= 1.6) aura.px(x, y, '#2A3460');
      else if (d <= 3.2 && (x + y) % 2 === 0) aura.px(x, y, '#1C2446');
    }
  }

  // ================= assemble
  const css = `
@media (prefers-reduced-motion:no-preference){
  .neon{animation:neon 6.5s steps(1,end) infinite}
  .glow{animation:glow 6.5s steps(1,end) infinite}
  .la{animation:blink 3.7s steps(1,end) infinite}
  .lb{animation:blink 5.3s steps(1,end) infinite -1.9s}
  .lc{animation:blink 7.9s steps(1,end) infinite -4.1s}
  .wa{animation:swap 1.6s steps(1,end) infinite}
  .wb{animation:swap 1.6s steps(1,end) infinite -.8s}
  .ha{animation:swap .5s steps(1,end) infinite}
  .hb{animation:swap .5s steps(1,end) infinite -.25s}
  .rn{animation-name:fall;animation-iteration-count:infinite;animation-timing-function:steps(${RS.h},end)}
  .ty{animation:f4 2.4s steps(1,end) infinite}
  .st{animation:f3 1.8s steps(1,end) infinite}
  .sc{animation:f12 60s steps(1,end) infinite}
  .led{animation:led 1.3s steps(1,end) infinite}
  .scr{animation:scr 4s ease-in-out infinite alternate}
}
.hb,.wb,.st1,.st2,.ty0,.ty1,.ty2,.sc1,.sc2,.sc3,.sc4,.sc5,.sc6,.sc7,.sc8,.sc9,.sc10,.sc11{opacity:0}
.scr{opacity:0}
@keyframes neon{0%,61%{opacity:1}62%{opacity:.45}63%{opacity:1}64%{opacity:.6}65%,89%{opacity:1}90%{opacity:.82}91%,100%{opacity:1}}
@keyframes glow{0%,61%{opacity:1}62%{opacity:.3}63%{opacity:1}64%{opacity:.4}65%,89%{opacity:1}90%{opacity:.7}91%,100%{opacity:1}}
@keyframes blink{0%,64%{opacity:1}65%,82%{opacity:.15}83%,100%{opacity:1}}
@keyframes swap{0%,49.9%{opacity:1}50%,100%{opacity:0}}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(${RS.h}px)}}
@keyframes f4{0%,24.9%{opacity:1}25%,100%{opacity:0}}
@keyframes f3{0%,33.2%{opacity:1}33.3%,100%{opacity:0}}
@keyframes f12{0%,8.32%{opacity:1}8.33%,100%{opacity:0}}
@keyframes led{0%,70%{opacity:1}71%,100%{opacity:.2}}
@keyframes scr{from{opacity:0}to{opacity:.06}}
`;
  const g = (layer, opts) => layer.svgGroup(opts);
  const rainSvg = rain
    .map(({ col, dur, delay }) => col.svgGroup({ cls: 'rn', style: `animation-duration:${dur}s;animation-delay:${delay}s` }))
    .join('');
  // frame i is visible during [i*period, (i+1)*period) of each cycle
  const frameAnim = (frames, base, period) =>
    frames.map((f, i) => f.svgGroup({ cls: `${base} ${base}${i}`, style: `animation-delay:${(-(frames.length - i) * period).toFixed(2)}s` })).join('');
  const body = [
    g(bg),
    `<g class="glow">${g(glow3, { opacity: 0.12 })}${g(glow2, { opacity: 0.22 })}${g(glow1, { opacity: 0.42 })}</g>`,
    `<g class="neon">${g(tube)}</g>`,
    frameAnim(sec, 'sc', 5),
    g(win),
    g(staticLit),
    g(lights.a, { cls: 'la' }), g(lights.b, { cls: 'lb' }), g(lights.c, { cls: 'lc' }),
    g(reflA, { cls: 'wa' }), g(reflB, { cls: 'wb' }),
    g(frame),
    g(fg),
    g(desk),
    g(led, { cls: 'led' }),
    g(mon),
    g(scr),
    `<defs><clipPath id="rc"><rect x="${RS.x0}" y="${RS.y0}" width="${RS.w}" height="${RS.h}"/></clipPath></defs>`,
    `<g clip-path="url(#rc)">${rainSvg}</g>`,
    frameAnim(typeFrames, 'ty', 0.6),
    `<rect class="scr" x="104" y="49" width="47" height="30" fill="#A8B4D8"/>`,
    g(aura),
    g(obj),
    frameAnim(steam, 'st', 0.6),
    g(man),
    g(handA, { cls: 'ha' }), g(handB, { cls: 'hb' }),
    `<rect x=".25" y=".25" width="${W - 0.5}" height="${H - 0.5}" fill="none" stroke="${C.border}" stroke-width=".5"/>`,
  ].join('\n');
  return svgDoc({ w: W, h: H, scale: SCALE, css, title: 'Furkan — the top floor, after hours', desc: ALT, body });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.env.ASSET_OUT ? process.env.ASSET_OUT + '/' : new URL('../assets/', import.meta.url).pathname;
  mkdirSync(out, { recursive: true });
  writeFileSync(`${out}banner.svg`, banner());
  console.log('banner ok');
}
