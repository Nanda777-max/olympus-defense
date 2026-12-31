// The battlefield in 3D. Reads the game, never changes it.
import * as THREE from 'three';
import { structure, rubble, enemy, temple, gate, rock, mat } from './models.js';
import { Effects } from './effects.js';
import { ENEMIES } from '../data/enemies.js';
import { TOWERS } from '../data/towers.js';
import { key } from '../sim/grid.js';

const UP = new THREE.Vector3(0, 1, 0), DIR = new THREE.Vector3(-1, 0.816, 1).normalize(), SKY = '#bfe0e6', STORM = '#6f7f95';
const plain = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: false });
export class View {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 140); this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(SKY); this.sky = 0;
    this.scale = 1; this.look = new THREE.Vector3(); this.pads = { top: 70, bottom: 120 };
    this.scene.add(this.hemi = new THREE.HemisphereLight('#ffffff', '#b9a98f', 1.9)); const sun = this.sun = new THREE.DirectionalLight('#fff0d0', 2); sun.position.set(2, 18, 16); sun.target.position.set(10, 0, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); sun.shadow.normalBias = 0.04; this.scene.add(sun, sun.target);
    this.world = new THREE.Group(); this.scene.add(this.world); this.fx = new Effects(this.scene); this.ray = new THREE.Raycaster(); this.floor = new THREE.Plane(UP, 0);
    this.structs = new Map(); this.foes = new Map(); this.bars = []; this.barGeo = new THREE.PlaneGeometry(1, 1);
    this.dot = new THREE.InstancedMesh(new THREE.CircleGeometry(0.13, 12).rotateX(-Math.PI / 2), plain('#ffffff', 0.85), 260); this.dot.frustumCulled = false; this.scene.add(this.dot);
    this.mark = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98).rotateX(-Math.PI / 2), plain('#ffffff', 0.55)); this.mark.position.y = 0.05; this.mark.visible = false;
    this.reach = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 72).rotateX(-Math.PI / 2), plain('#ffffff', 0.9)); this.reach.position.y = 0.07; this.reach.visible = false; this.scene.add(this.mark, this.reach); this.still = matchMedia('(prefers-reduced-motion: reduce)');
  }
  start(game) { // build the ground for a new level
    this.world.clear(); this.fx.clear(); this.clearGhost(); this.structs.clear(); this.foes.clear(); this.bars.forEach((b) => b.g.removeFromParent()); this.bars = []; this.routeKey = ''; this.shake = 0;
    const { rows, cols, map } = game.grid; this.rows = rows; this.cols = cols; const base = new THREE.Mesh(new THREE.BoxGeometry(cols + 1.2, 1.4, rows + 1.2), mat('#b9a27d')); base.position.set((cols - 1) / 2, -0.75, (rows - 1) / 2); base.receiveShadow = true; this.world.add(base);
    const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.97, 0.1, 0.97), new THREE.MeshLambertMaterial(), rows * cols), m = new THREE.Matrix4(), c = new THREE.Color(); let i = 0;
    for (let r = 0; r < rows; r++) for (let x = 0; x < cols; x++) { m.setPosition(x, -0.05, r); tiles.setMatrixAt(i, m); tiles.setColorAt(i++, c.set((r + x) % 2 ? '#a9c388' : '#9fba7f')); if (map[r][x] === '#') { const k = rock(r * 7 + x); k.position.set(x, 0, r); this.world.add(k); } }
    tiles.receiveShadow = true; this.world.add(tiles); const g = gate(); g.position.set(game.grid.gate[1] - 0.7, 0, game.grid.gate[0]); this.world.add(g);
    this.temple = temple(); this.temple.position.set(game.grid.centre.c, 0, game.grid.centre.r); this.world.add(this.temple); this.recentre();
  }

  // ---------------------------------------------------------------- camera
  recentre() { this.scale = 1; this.look.set((this.cols - 1) / 2, 0, (this.rows - 1) / 2); this.resize(); }
  resize() {
    const w = innerWidth, h = innerHeight, { top, bottom } = this.pads; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); if (!this.cols) return;
    const span = (this.cols + this.rows + 3.2) * Math.SQRT1_2, tall = span * 0.54 + 2.4, room = Math.max(120, h - top - bottom); this.unit = Math.max(span / w, tall / room) / this.scale; // world units per pixel
    const c = this.cam, hw = (w * this.unit) / 2, hh = (h * this.unit) / 2, shift = ((top - bottom) / 2) * this.unit; Object.assign(c, { left: -hw, right: hw, top: hh + shift, bottom: -hh + shift });
    c.position.copy(this.look).addScaledVector(DIR, 60); c.lookAt(this.look); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  zoom(f) { this.scale = Math.min(3, Math.max(1, this.scale * f)); this.keep(); }
  pan(dx, dy) { const k = this.unit * Math.SQRT1_2, u = this.unit * 1.2247; this.look.x += -dx * k + dy * u; this.look.z += -dx * k - dy * u; this.keep(); }
  keep() { const mx = (this.cols - 1) / 2, mz = (this.rows - 1) / 2, f = 1 - 1 / this.scale; this.look.x = Math.min(mx + mx * f, Math.max(mx - mx * f, this.look.x)); this.look.z = Math.min(mz + mz * f, Math.max(mz - mz * f, this.look.z)); this.resize(); }
  pick(px, py) { this.ray.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), this.cam); const p = this.ray.ray.intersectPlane(this.floor, new THREE.Vector3()); if (!p) return null; const r = Math.round(p.z), c = Math.round(p.x); return r >= 0 && c >= 0 && r < this.rows && c < this.cols ? { r, c } : null; }
  touch(px, py) { // the building drawn under this point, which may stand in front of another square
    this.ray.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), this.cam); const list = [...this.structs.values()].map((v) => v.g), [hit] = this.ray.intersectObjects([...list, this.temple], true); if (!hit) return null;
    let o = hit.object; while (o && o !== this.temple && !list.includes(o)) o = o.parent; return { r: Math.round(o.position.z), c: Math.round(o.position.x) };
  }
  screen(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.cam); return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight }; }

  // ---------------------------------------------------------------- hints on the ground
  ghost(kind, r, c, { ok, route, sealed }) {
    const id = `${kind}${r},${c}${ok}`; if (id !== this.ghostId) { this.clearGhost(); this.ghostId = id; const g = this.ghostModel = structure(kind); const m = new THREE.MeshBasicMaterial({ color: ok ? '#ffffff' : '#ff5a4a', transparent: true, opacity: 0.5 }); g.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } }); g.position.set(c, 0, r); this.scene.add(g); }
    this.mark.visible = true; this.mark.material.color.set(ok ? (sealed ? '#ffb02e' : '#ffffff') : '#ff4b38'); this.mark.position.set(c, 0.05, r); if (kind !== 'wall') this.circle(r, c, TOWERS[kind].range); else this.reach.visible = false;
    this.planned = ok ? { route, sealed } : null;
  }
  clearGhost() { this.ghostModel?.removeFromParent(); this.ghostModel = null; this.ghostId = ''; this.planned = null; this.mark.visible = this.reach.visible = false; }
  circle(r, c, range) { this.reach.visible = true; this.reach.position.set(c, 0.07, r); this.reach.scale.setScalar(range); }
  select(s, range) { this.clearGhost(); if (!s) return; this.mark.visible = true; this.mark.material.color.set('#ffe27a'); this.mark.position.set(s.c, 0.05, s.r); if (range) this.circle(s.r, s.c, range); }
  drawRoute(game) {
    const show = this.planned ?? (this.shown?.v === game.version && !game.dirty ? this.shown.way : null) ?? (() => { const way = game.route(); this.shown = { v: game.version, way }; return way; })(), k = show.route.join() + show.sealed; if (k === this.routeKey) return; this.routeKey = k;
    const m = new THREE.Matrix4(); let n = 0; for (let i = 1; i < show.route.length; i++) for (const t of [0.25, 0.75]) { const [a, b] = [show.route[i - 1], show.route[i]]; if (game.grid.isOlympus(...b) && t > 0.5) continue; m.setPosition(a[1] + (b[1] - a[1]) * t, 0.04, a[0] + (b[0] - a[0]) * t); this.dot.setMatrixAt(n++, m); }
    this.dot.count = n; this.dot.instanceMatrix.needsUpdate = true; this.dot.material.color.set(show.sealed ? '#ff4b38' : '#fff7dd');
  }

  // ---------------------------------------------------------------- every frame
  draw(game, dt) {
    const ease = 1 - Math.exp(-dt * 16), seen = new Set();
    for (const s of game.structs.values()) {
      const id = s.id, look = `${s.level}${s.rubble}`; seen.add(id); let v = this.structs.get(id);
      if (!v || v.look !== look) { v?.g.removeFromParent(); const g = s.rubble ? rubble() : structure(s.kind, s.level); g.position.set(s.c, 0, s.r); this.world.add(g); this.structs.set(id, v = { g, look, pop: 0 }); }
      v.pop = Math.min(1, v.pop + dt * 5); const grow = s.building > 0 ? 0.35 + 0.5 * (1 - s.building / 6) : 0.6 + 0.4 * v.pop; v.g.scale.set(1, grow, 1); v.g.rotation.z = s.stun > 0 ? Math.sin(game.tick * 0.9) * 0.05 : 0;
    }
    for (const [id, v] of this.structs) if (!seen.has(id)) { v.g.removeFromParent(); this.structs.delete(id); }
    const alive = new Set();
    for (const e of game.enemies) {
      alive.add(e.id); let v = this.foes.get(e.id); const tx = e.x + e.lane * 0.3, tz = e.z + e.lane * 0.3; if (!v) { v = { g: enemy(e.type), turn: 0 }; v.g.position.set(tx, 0, tz); this.world.add(v.g); this.foes.set(e.id, v); }
      const p = v.g.position, dx = tx - p.x, dz = tz - p.z; p.x += dx * ease; p.z += dz * ease; let face = null; if (Math.hypot(dx, dz) > 0.01) face = Math.atan2(-dz, dx); else if (e.to) face = Math.atan2(-(e.to[0] - e.r), e.to[1] - e.c);
      if (face !== null) { const d = Math.atan2(Math.sin(face - v.turn), Math.cos(face - v.turn)); v.turn += d * ease; } v.g.rotation.y = v.turn;
      const swing = Math.max(0, 1 - (game.tick - (e.swing ?? -99)) / 8); v.g.body.position.set(swing * 0.18, this.still.matches ? 0 : Math.abs(Math.sin((game.tick + e.id * 9) * 0.25)) * 0.06, 0); v.g.body.rotation.z = -swing * 0.25; if (e.type === 'atlas') { const sky = v.g.body.getObjectByName('sky'); if (e.phase === 3 && sky.visible) { sky.visible = false; this.fx.burst(p.x, p.z, 3, '#4f7fd1', 0.8); } v.g.body.position.y += e.warnT > 0 ? (1.5 - e.warnT) * 0.25 : 0; this.fx.fill(1 - e.warnT / ENEMIES.atlas.slamWarn); }
    }
    for (const [id, v] of this.foes) if (!alive.has(id)) { v.g.removeFromParent(); this.foes.delete(id); }
    this.drawBars(game); this.drawRoute(game); this.fx.step(dt);
    const o = game.olympus, fire = this.temple.getObjectByName('fire'); fire.scale.setScalar(0.5 + 0.6 * (o.hp / o.max) + (o.level - 1) * 0.25); this.sky += ((game.weather === 'storm' ? 1 : 0) - this.sky) * Math.min(1, dt * 2); this.scene.background.set(SKY).lerp(new THREE.Color(STORM), this.sky); this.sun.intensity = 2 - this.sky * 1.2; this.hemi.intensity = 1.9 - this.sky * 0.5;
    this.shake = Math.max(0, this.shake - dt); this.cam.position.copy(this.look).addScaledVector(DIR, 60); if (this.shake > 0 && !this.still.matches) this.cam.position.y += Math.sin(this.shake * 90) * 0.12 * this.shake * 4;
    this.r.render(this.scene, this.cam);
  }
  bar(i) { let b = this.bars[i]; if (!b) { const g = new THREE.Group(), back = new THREE.Mesh(this.barGeo, new THREE.MeshBasicMaterial({ color: '#2b2230', depthTest: false })), fill = new THREE.Mesh(this.barGeo, new THREE.MeshBasicMaterial({ color: '#59c14a', depthTest: false })); back.renderOrder = 10; fill.renderOrder = 11; g.add(back, fill); this.scene.add(g); b = this.bars[i] = { g, back, fill }; } b.g.visible = true; return b; }
  drawBars(game) {
    let n = 0; const show = (x, y, z, w, share, color) => { const b = this.bar(n++); b.g.position.set(x, y, z); b.g.quaternion.copy(this.cam.quaternion); b.back.scale.set(w + 0.06, 0.15, 1); b.fill.scale.set(Math.max(0.001, w * share), 0.09, 1); b.fill.position.x = -(w * (1 - share)) / 2; b.fill.material.color.set(color); };
    for (const s of game.structs.values()) { if (s.rubble) continue; const top = s.kind === 'wall' ? 1.35 : 2.6; if (s.building > 0) show(s.c, top, s.r, 0.8, 1 - s.building / 6, '#f2b632'); else if (s.hp < s.max - 0.5) show(s.c, top, s.r, 0.8, s.hp / s.max, s.hp < s.max / 3 ? '#ff4b38' : '#59c14a'); }
    for (const e of game.enemies) { if (e.hp >= e.max || e.type === 'atlas') continue; const p = this.foes.get(e.id)?.g.position; if (p) show(p.x, e.type === 'heavy' ? 1.6 : 1.1, p.z, e.type === 'heavy' ? 0.8 : 0.5, e.hp / e.max, e.slowT > 0 ? '#3fb4e8' : '#ff6a4a'); }
    for (let i = n; i < this.bars.length; i++) this.bars[i].g.visible = false;
  }
  event(e) {
    if (e.type === 'shot') this.fx.shot(e); else if (e.type === 'kill') this.fx.burst(e.x, e.z, ENEMIES[e.enemy].big ? 1 : 0.5, '#f2b632'); else if (e.type === 'wallBroken' || e.type === 'towerDown') this.fx.burst(e.c, e.r, 1, '#8b8078', 0.6);
    else if (e.type === 'slamWarning') this.fx.warn(e); else if (e.type === 'slamOff') this.fx.unwarn(); else if (e.type === 'slam') { this.fx.unwarn(); this.fx.burst(e.x, e.z, e.r, '#ff4b38', 0.5); this.shake = 0.35; }
    else if (e.type === 'push') this.fx.burst(e.x, e.z, 1.8, '#d6f3ff', 0.6); else if (e.type === 'shield') this.fx.burst(e.c, e.r, 0.8, '#ffffff', 0.4); else if (e.type === 'built' || e.type === 'upgraded' && !e.base) this.fx.burst(e.c, e.r, 0.9, '#ffffff', 0.35);
  }
}
