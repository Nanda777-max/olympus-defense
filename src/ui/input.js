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

export function listen(el, view, { tap, hover, leave }) {
  const taps = new Tap(), at = new Map(); let gap = 0;
  const spread = () => { const [a, b] = [...at.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  el.addEventListener('pointerdown', (e) => { if (e.button > 0 && e.pointerType === 'mouse') return; el.setPointerCapture(e.pointerId); taps.down(e.pointerId, e.clientX, e.clientY); at.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (at.size === 2) gap = spread(); });
  el.addEventListener('pointermove', (e) => {
    const p = at.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') hover(e.clientX, e.clientY); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; taps.move(e.pointerId, e.clientX, e.clientY); p.x = e.clientX; p.y = e.clientY;
    if (at.size === 2) { const now = spread(); if (gap > 0) view.zoom(now / gap); gap = now; view.pan(dx / 2, dy / 2); } else if (taps.spoilt) view.pan(dx, dy);
  });
  el.addEventListener('pointerup', (e) => { at.delete(e.pointerId); const t = taps.up(e.pointerId, e.clientX, e.clientY); if (t) tap(t.x, t.y, e.pointerType !== 'mouse'); });
  el.addEventListener('pointercancel', (e) => { at.delete(e.pointerId); taps.cancel(e.pointerId); });
  el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !at.size) leave(); }); // a lifted finger also leaves, but its preview must stay
  el.addEventListener('wheel', (e) => { e.preventDefault(); view.zoom(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
