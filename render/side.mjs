// Placeholder for the large image on the right of the intro (assets/side.gif).
// Furkan replaces the file with his own GIF under the same name; nothing else needs to change.
// 400 x 356 (about 1.12 : 1), dark, a hairline frame and one quiet "GIF" mark in the middle. Static GIF written by a tiny
// dependency-free encoder (LZW), so the README never depends on an outside service.
import { writeFileSync, mkdirSync } from 'node:fs';
import { FONT } from './pixel.mjs';

const W = 400, H = 356;
const PAL = [[0x12, 0x16, 0x1d], [0x26, 0x2d, 0x38], [0x38, 0x40, 0x4d], [0x12, 0x16, 0x1d]];

function pixels() {
  const p = new Uint8Array(W * H); // 0 = background
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) p[y * W + x] = 1; // hairline frame
    }
  // "GIF" in the 3x5 pixel font, 6 px per dot, centred
  const s = 6, word = 'GIF', gw = (word.length * 4 - 1) * s, gh = 5 * s;
  let ox = Math.round((W - gw) / 2);
  const oy = Math.round((H - gh) / 2);
  for (const ch of word) {
    FONT[ch].forEach((row, j) => [...row].forEach((bit, i) => {
      if (bit !== '1') return;
      for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) p[(oy + j * s + yy) * W + ox + i * s + xx] = 2;
    }));
    ox += 4 * s;
  }
  return p;
}

function lzw(indices, minCode) {
  const clear = 1 << minCode, eoi = clear + 1;
  const out = [];
  let cur = 0, nbits = 0;
  const emit = (code, size) => {
    cur |= code << nbits;
    nbits += size;
    while (nbits >= 8) { out.push(cur & 0xff); cur >>= 8; nbits -= 8; }
  };
  let dict = new Map(), next = eoi + 1, size = minCode + 1;
  emit(clear, size);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = prefix * 4096 + k;
    if (dict.has(key)) { prefix = dict.get(key); continue; }
    emit(prefix, size);
    if (next < 4096) {
      dict.set(key, next++);
      if (next - 1 === 1 << size && size < 12) size++;
    } else {
      emit(clear, size);
      dict = new Map(); next = eoi + 1; size = minCode + 1;
    }
    prefix = k;
  }
  emit(prefix, size);
  emit(eoi, size);
  if (nbits > 0) out.push(cur & 0xff);
  return out;
}

export function gif() {
  const minCode = 2; // 4 colours
  const data = lzw(pixels(), minCode);
  const bytes = [];
  const u16 = (v) => bytes.push(v & 0xff, (v >> 8) & 0xff);
  bytes.push(...Buffer.from('GIF89a'));
  u16(W); u16(H);
  bytes.push(0xf1, 0, 0); // global colour table, 2 bits (4 entries)
  for (const c of PAL) bytes.push(...c);
  bytes.push(0x2c); u16(0); u16(0); u16(W); u16(H); bytes.push(0);
  bytes.push(minCode);
  for (let i = 0; i < data.length; i += 255) {
    const chunk = data.slice(i, i + 255);
    bytes.push(chunk.length, ...chunk);
  }
  bytes.push(0, 0x3b);
  return Buffer.from(bytes);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.env.ASSET_OUT ? process.env.ASSET_OUT + '/' : new URL('../assets/', import.meta.url).pathname;
  mkdirSync(out, { recursive: true });
  writeFileSync(`${out}side.gif`, gif());
  console.log('side.gif ok');
}
