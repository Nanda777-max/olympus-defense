// The squares of the battlefield and the ways through it.
const STEPS = [[0, 1], [1, 0], [-1, 0], [0, -1]]; // right, down, up, left: also the order ties resolve in
export const key = (r, c) => `${r},${c}`;

export class Grid {
  constructor(map) {
    this.map = map; this.rows = map.length; this.cols = map[0].length; this.olympus = [];
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      if (map[r][c] === 'G') this.gate = [r, c];
      if (map[r][c] === 'O') this.olympus.push([r, c]);
    }
    const n = this.olympus.length;
    this.centre = { r: this.olympus.reduce((a, o) => a + o[0], 0) / n, c: this.olympus.reduce((a, o) => a + o[1], 0) / n };
  }
  at(r, c) { return this.map[r]?.[c]; }
  free(r, c) { return this.at(r, c) === '.'; }
  isOlympus(r, c) { return this.at(r, c) === 'O'; }

  // Distances to Olympus and the next square, from every square that can reach it.
  // open: structures are solid. breach: they cost more the healthier they are. direct: they are ignored.
  field(mode, structs) {
    const { rows, cols } = this, size = rows * cols, dist = new Array(size).fill(Infinity), next = new Array(size).fill(null), done = new Array(size).fill(false);
    const solid = (r, c) => { const s = structs.get(key(r, c)); return s && !s.rubble ? s : null; };
    const enter = (r, c) => { const s = mode === 'direct' ? null : solid(r, c); return s ? (mode === 'open' ? Infinity : 1 + s.hp / 20) : 1; };
    for (const [r, c] of this.olympus) dist[r * cols + c] = 0;
    for (;;) {
      let best = -1; for (let i = 0; i < size; i++) if (!done[i] && dist[i] < Infinity && (best < 0 || dist[i] < dist[best])) best = i;
      if (best < 0) break;
      done[best] = true; const r = Math.floor(best / cols), c = best % cols, through = dist[best] + enter(r, c);
      if (through === Infinity) continue;
      for (const [dr, dc] of STEPS) {
        const y = r + dr, x = c + dc, tile = this.at(y, x); if (tile === undefined || tile === '#' || tile === 'O') continue;
        const i = y * cols + x; if (through < dist[i]) dist[i] = through;
      }
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c; if (!(dist[i] > 0 && dist[i] < Infinity)) continue;
      let low = Infinity;
      for (const [dr, dc] of STEPS) {
        const y = r + dr, x = c + dc; if (this.at(y, x) === undefined || this.at(y, x) === '#') continue;
        const d = dist[y * cols + x] + enter(y, x); if (d < low - 1e-9) { low = d; next[i] = [y, x]; }
      }
    }
    return { dist: (r, c) => dist[r * cols + c] ?? Infinity, next: (r, c) => next[r * cols + c] };
  }

  route(mode, structs, field = this.field(mode, structs)) {
    let at = this.gate; const way = [at];
    while (!this.isOlympus(...at)) { at = field.next(...at); if (!at) return null; way.push(at); }
    return way;
  }
}
