// Mouse, touch and wheel on the battlefield.
export class Tap { // tells a tap from a drag or a pinch
  constructor({ slop = 10 } = {}) { this.slop = slop; this.on = new Map(); this.spoilt = false; }
  down(id, x, y) { this.on.set(id, { x, y }); if (this.on.size > 1) this.spoilt = true; }
  move(id, x, y) { const p = this.on.get(id); if (p && Math.hypot(x - p.x, y - p.y) >= this.slop) this.spoilt = true; }
  up(id, x, y) { if (!this.on.has(id)) return null; this.move(id, x, y); this.on.delete(id); const ok = !this.spoilt; if (!this.on.size) this.spoilt = false; return ok ? { x, y } : null; }
  cancel(id) { this.on.delete(id); if (!this.on.size) this.spoilt = false; }
}

// After a mouse or touch click, Space must not press the same button again. Keyboard users keep their place.
export function letGo(e, doc) { if (e.detail > 0) doc.activeElement?.blur?.(); }

// The squares from a to b in one straight row, along the longer side: a finger is never steady enough for more.
export function lineOf(a, b) {
  const dr = b.r - a.r, dc = b.c - a.c, across = Math.abs(dc) >= Math.abs(dr), n = across ? dc : dr;
  return Array.from({ length: Math.abs(n) + 1 }, (_, i) => (across ? { r: a.r, c: a.c + i * Math.sign(n) } : { r: a.r + i * Math.sign(n), c: a.c }));
}

// Drags a building out of the bar. It begins above the bar, so the bar can still be tapped and scrolled.
export function carry(bar, win, { start, move, drop, cancel }) {
  let held = null; const at = (e) => [e.clientX, e.clientY - (e.pointerType === 'touch' ? 48 : 0)]; // above the finger, where it can be seen
  bar.addEventListener('pointerdown', (e) => { const kind = e.button > 0 ? null : e.target.closest('[data-kind]')?.dataset.kind; held = kind ? { id: e.pointerId, kind, out: false } : null; });
  bar.addEventListener('dragstart', (e) => e.preventDefault()); // or the browser drags the picture away
  win.addEventListener('pointermove', (e) => { if (held?.id !== e.pointerId) return; if (!held.out) { if (e.clientY >= bar.getBoundingClientRect().top) return; held.out = true; start(held.kind); } move(...at(e)); });
  win.addEventListener('pointerup', (e) => { if (held?.id !== e.pointerId) return; const { out } = held; held = null; if (out) drop(...at(e)); });
  win.addEventListener('pointercancel', (e) => { if (held?.id !== e.pointerId) return; const { out } = held; held = null; if (out) cancel(); });
}

// draw: says whether a drag from here draws something. If not, it moves the view. So do two fingers and the other mouse buttons.
export function listen(el, view, { tap, hover, leave, draw }) {
  const taps = new Tap(), at = new Map(); let gap = 0, drawing = false; const stop = () => { if (drawing && taps.spoilt) draw.cancel(); drawing = false; };
  const spread = () => { const [a, b] = [...at.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); if (at.size) stop(); taps.down(e.pointerId, e.clientX, e.clientY); if (e.button > 0) taps.spoilt = true; else if (!at.size) drawing = !!draw?.start(e.clientX, e.clientY); at.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (at.size === 2) gap = spread(); });
  el.addEventListener('pointermove', (e) => {
    const p = at.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') hover(e.clientX, e.clientY); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; taps.move(e.pointerId, e.clientX, e.clientY); p.x = e.clientX; p.y = e.clientY;
    if (at.size === 2) { const now = spread(); if (gap > 0) view.zoom(now / gap); gap = now; view.pan(dx / 2, dy / 2); } else if (taps.spoilt && drawing) draw.move(e.clientX, e.clientY); else if (taps.spoilt) view.pan(dx, dy);
  });
  el.addEventListener('pointerup', (e) => { at.delete(e.pointerId); const t = taps.up(e.pointerId, e.clientX, e.clientY), drew = drawing; drawing = false; if (drew && !t) draw.end(e.clientX, e.clientY); if (t) tap(t.x, t.y, e.pointerType !== 'mouse'); });
  el.addEventListener('pointercancel', (e) => { stop(); at.delete(e.pointerId); taps.cancel(e.pointerId); });
  el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !at.size) leave(); }); // a lifted finger also leaves, but its preview must stay
  el.addEventListener('wheel', (e) => { e.preventDefault(); view.zoom(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
