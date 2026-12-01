// Tiny pixel-art toolkit: draw into a cell grid, emit merged SVG paths.
// No dependencies, no network, no image models. Everything on the page comes from this code.

export class Layer {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.cells = new Array(w * h).fill(null);
  }
  px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    this.cells[y * this.w + x] = c; // c === null erases
    return this;
  }
  get(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.cells[y * this.w + x];
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
    return this;
  }
  // rectangle with the four corner cells knocked out (pixel-art rounding)
  rrect(x, y, w, h, c, r = 1) {
    this.rect(x, y, w, h, c);
    for (let k = 0; k < r; k++) {
      for (let i = 0; i < r - k; i++) {
        this.px(x + i, y + k, null);
        this.px(x + w - 1 - i, y + k, null);
        this.px(x + i, y + h - 1 - k, null);
        this.px(x + w - 1 - i, y + h - 1 - k, null);
      }
    }
    return this;
  }
  line(x0, y0, x1, y1, c, t = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.rect(x0, y0, t, t, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }
  disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) this.px(x, y, c);
    return this;
  }
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.px(x, y, c);
    return this;
  }
  // crescent that matches the official hilal: opening toward the upper right
  crescent(cx, cy, R, c) {
    const ox = cx + R * 0.5, oy = cy - R * 0.5, r2 = R * 0.72;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++)
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const inO = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= R * R;
        const inC = (x + 0.5 - ox) ** 2 + (y + 0.5 - oy) ** 2 <= r2 * r2;
        if (inO && !inC) this.px(x, y, c);
      }
    return this;
  }
  // checkerboard / ordered dither inside a rect. density: 1 = solid, 2 = checker, 4 = sparse
  dither(x, y, w, h, c, density = 2) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const X = x + i, Y = y + j;
        let on;
        if (density === 1) on = true;
        else if (density === 2) on = (X + Y) % 2 === 0;
        else on = X % 2 === 0 && Y % 2 === 0;
        if (on) this.px(X, Y, c);
      }
    return this;
  }
  // rows of chars, palette maps char -> colour, '.' and ' ' are transparent
  stamp(rows, x, y, pal, flip = false) {
    rows.forEach((row, j) => {
      const chars = [...row];
      chars.forEach((ch, i) => {
        if (ch === '.' || ch === ' ') return;
        const col = pal[ch];
        if (col === undefined) throw new Error(`no palette entry for "${ch}"`);
        this.px(x + (flip ? chars.length - 1 - i : i), y + j, col);
      });
    });
    return this;
  }
  text(str, x, y, c, scale = 1, gap = 1) {
    let cx = x;
    for (const ch of str.toUpperCase()) {
      const g = FONT[ch];
      if (g) {
        g.forEach((row, j) =>
          [...row].forEach((bit, i) => {
            if (bit === '1') this.rect(cx + i * scale, y + j * scale, scale, scale, c);
          }),
        );
      }
      cx += (3 + gap) * scale;
    }
    return this;
  }
  // merged SVG path data, one path per colour (horizontal runs, then identical stacked runs merged)
  paths() {
    const byColor = new Map();
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const c = this.cells[y * this.w + x];
        if (!c) { x++; continue; }
        let e = x + 1;
        while (e < this.w && this.cells[y * this.w + e] === c) e++;
        if (!byColor.has(c)) byColor.set(c, []);
        byColor.get(c).push({ x, y, w: e - x, h: 1 });
        x = e;
      }
    }
    const out = [];
    for (const [c, runs] of byColor) {
      // merge vertically stacked identical runs
      const key = (r) => `${r.x}:${r.w}`;
      const open = new Map();
      const done = [];
      runs.sort((a, b) => a.y - b.y || a.x - b.x);
      for (const r of runs) {
        const k = key(r);
        const prev = open.get(k);
        if (prev && prev.y + prev.h === r.y) prev.h++;
        else { const n = { ...r }; open.set(k, n); done.push(n); }
      }
      const d = done.map((r) => `M${r.x} ${r.y}h${r.w}v${r.h}h-${r.w}z`).join('');
      out.push({ c, d });
    }
    return out;
  }
  svgGroup({ id, cls, opacity, style } = {}) {
    const attrs = [id && `id="${id}"`, cls && `class="${cls}"`, opacity != null && `opacity="${opacity}"`, style && `style="${style}"`]
      .filter(Boolean).join(' ');
    return `<g${attrs ? ' ' + attrs : ''}>${this.paths().map((p) => `<path fill="${p.c}" d="${p.d}"/>`).join('')}</g>`;
  }
}

const F = (s) => s.split('/');
export const FONT = {
  A: F('010/101/111/101/101'), B: F('110/101/110/101/110'), C: F('011/100/100/100/011'),
  D: F('110/101/101/101/110'), E: F('111/100/110/100/111'), F: F('111/100/110/100/100'),
  G: F('011/100/101/101/011'), H: F('101/101/111/101/101'), I: F('111/010/010/010/111'),
  J: F('001/001/001/101/010'), K: F('101/101/110/101/101'), L: F('100/100/100/100/111'),
  M: F('111/111/101/101/101'), N: F('111/101/101/101/101'), O: F('010/101/101/101/010'),
  P: F('110/101/110/100/100'), Q: F('010/101/101/110/011'), R: F('110/101/110/101/101'),
  S: F('011/100/010/001/110'), T: F('111/010/010/010/010'), U: F('101/101/101/101/111'),
  V: F('101/101/101/101/010'), W: F('101/101/101/111/111'), X: F('101/101/010/101/101'),
  Y: F('101/101/010/010/010'), Z: F('111/001/010/100/111'),
  0: F('111/101/101/101/111'), 1: F('010/110/010/010/111'), 2: F('110/001/010/100/111'),
  3: F('110/001/010/001/110'), 4: F('101/101/111/001/001'), 5: F('111/100/110/001/110'),
  6: F('011/100/111/101/111'), 7: F('111/001/010/010/010'), 8: F('111/101/111/101/111'),
  9: F('111/101/111/001/110'),
  '.': F('000/000/000/000/010'), '+': F('000/010/111/010/000'), '!': F('010/010/010/000/010'),
  '-': F('000/000/111/000/000'), ':': F('000/010/000/010/000'), ' ': F('000/000/000/000/000'),
};

export function svgDoc({ w, h, scale, title, desc, css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}" shape-rendering="crispEdges" role="img" aria-labelledby="t d">
<title id="t">${title}</title><desc id="d">${desc}</desc>
<style>${css}</style>
${body}
</svg>
`;
}
