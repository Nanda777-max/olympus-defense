// The battlefield in 3D. Reads the game, never changes it.
import * as THREE from 'three';
import { structure, rubble, enemy, shade, temple, gate, rock, stone, lightning, claw, boulder, etna, mat } from './models.js';
import { Effects } from './effects.js';
import { ENEMIES } from '../data/enemies.js';
import { TOWERS } from '../data/towers.js';
import { key } from '../sim/grid.js';
import { dawnSpot, ringOf, landing } from '../sim/bosses.js';
import { grey } from '../sim/combat.js';

// How high above the ground the health bar, the burning flame and the shots meet each kind of enemy.
const HEIGHT = { heavy: { bar: 1.6, fire: 1.4, wide: 0.8 }, menoetius: { bar: 2.15, fire: 1.7, wide: 0.8 }, atlas: { fire: 2 }, iapetus: { fire: 2 }, hyperion: { fire: 2 }, harpy: { bar: 2.2, fire: 1.95 }, ker: { bar: 2.4, fire: 1.95 }, empousa: { bar: 1.4, fire: 1.1 }, karkinos: { bar: 1, fire: 0.7 }, kampe: { bar: 2.5, fire: 1.9, wide: 0.9 }, cronus: { fire: 2.3 }, wind: { bar: 2.2, fire: 1.95 }, hydra: { bar: 1.75, fire: 1.3, wide: 0.8 }, delphyne: { bar: 2.2, fire: 1.7, wide: 0.9 }, typhon: { fire: 2.5 } };
const LOW = { bar: 1.1, fire: 0.9, wide: 0.5 }, FLY = 1.3, DOTS = 700, ROOF = 4.45; // ROOF: how high the lightning stands over the temple
const UP = new THREE.Vector3(0, 1, 0), SKY = '#bfe0e6', STORM = '#6f7f95';
// Background, sunlight and daylight while Hyperion turns the sky, and the colour of his ring.
const SKIES = { sun: ['#f6dca2', '#ffd98a', 2.2, 1.8, '#ff7a1f'], last: ['#f5bf7c', '#ffc070', 2.3, 1.7, '#ff4a1f'], moon: ['#33406e', '#b9c8ff', 0.9, 1.35, '#e4ecff'], dawn: ['#f4b7bd', '#ffc4b8', 1.7, 1.8, '#ff4f8b'], dazed: ['#f4c9b7', '#ffd0b0', 1.9, 1.8, '#ff4f8b'] };
const plain = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: false });
export class View {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 140); this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(SKY); this.sky = 0;
    this.scale = 1; this.look = new THREE.Vector3(); this.pads = { top: 70, bottom: 120 };
    this.scene.add(this.hemi = new THREE.HemisphereLight('#ffffff', '#b9a98f', 1.9)); const sun = this.sun = new THREE.DirectionalLight('#fff0d0', 2); sun.position.set(2, 18, 16); sun.target.position.set(10, 0, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); sun.shadow.normalBias = 0.04; this.scene.add(sun, sun.target);
    this.mood = 0; this.light = 2; this.day = 1.9; this.tint = new THREE.Color(SKY); this.glow = new THREE.Color('#fff0d0'); // how far Hyperion has taken over the sky
    this.world = new THREE.Group(); this.scene.add(this.world); this.fx = new Effects(this.scene); this.ray = new THREE.Raycaster(); this.floor = new THREE.Plane(UP, 0);
    this.dir = new THREE.Vector3(); this.right = new THREE.Vector3(); this.structs = new Map(); this.kept = new Map(); this.pics = {}; this.foes = new Map(); this.ghosts = new Map(); this.bars = []; this.barGeo = new THREE.PlaneGeometry(1, 1);
    this.dot = new THREE.InstancedMesh(new THREE.CircleGeometry(0.13, 12).rotateX(-Math.PI / 2), plain('#ffffff', 0.85), DOTS); this.dot.frustumCulled = false; for (let i = 0; i < DOTS; i++) this.dot.setColorAt(i, new THREE.Color('#ffffff')); this.dot.count = 0; this.scene.add(this.dot);
    this.fire = new THREE.InstancedMesh(new THREE.ConeGeometry(0.12, 0.4, 6), new THREE.MeshBasicMaterial({ color: '#ff8a2a' }), 80); this.fire.frustumCulled = false; this.fire.count = 0; this.scene.add(this.fire);
    this.mark = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98).rotateX(-Math.PI / 2), plain('#ffffff', 0.55)); this.mark.position.y = 0.05; this.mark.visible = false;
    this.reach = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 72).rotateX(-Math.PI / 2), plain('#ffffff', 0.9)); this.reach.position.y = 0.07; this.reach.visible = false; this.arrow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#b04bff' })); this.arrow.visible = false; this.scene.add(this.mark, this.reach, this.arrow); this.still = matchMedia('(prefers-reduced-motion: reduce)');
  }
  start(game) { // build the ground for a new level
    this.world.clear(); this.fx.clear(); this.clearGhost(); this.structs.clear(); this.kept.clear(); this.foes.clear(); this.ghosts.clear(); this.bars.forEach((b) => b.g.removeFromParent()); this.bars = []; this.routeKey = null; this.shown = null; this.shake = 0; this.mood = 0; this.tint.set(SKY); this.glow.set('#fff0d0');
    const { rows, cols, map } = game.grid; this.rows = rows; this.cols = cols; const base = new THREE.Mesh(new THREE.BoxGeometry(cols + 1.2, 1.4, rows + 1.2), mat('#b9a27d')); base.position.set((cols - 1) / 2, -0.75, (rows - 1) / 2); base.receiveShadow = true; this.world.add(base);
    const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.97, 0.1, 0.97), new THREE.MeshLambertMaterial(), rows * cols), m = new THREE.Matrix4(), c = new THREE.Color(); let i = 0;
    for (let r = 0; r < rows; r++) for (let x = 0; x < cols; x++) { m.setPosition(x, -0.05, r); tiles.setMatrixAt(i, m); tiles.setColorAt(i++, c.set((r + x) % 2 ? '#a9c388' : '#9fba7f')); if (map[r][x] === '#') { const k = rock(r * 7 + x); k.position.set(x, 0, r); this.world.add(k); } }
    tiles.receiveShadow = true; this.world.add(tiles); 
    this.doors = game.grid.gates.map((at, i) => { const g = gate(), side = game.grid.side(at); if (side !== 'west') { g.rotation.y = Math.PI / 2; g.position.set(at[1], 0, at[0] + (side === 'north' ? -0.7 : 0.7)); } else g.position.set(at[1] - 0.7, 0, at[0]); this.world.add(g); return { at, door: g.getObjectByName('door') }; }); // The first gate is on the west edge, the second on the south or north edge.
    this.home = game.grid.centre; this.temple = temple(); this.temple.position.set(game.grid.centre.c, 0, game.grid.centre.r); this.world.add(this.temple); this.recentre();
    this.roof = this.rock = null; this.stolen = false; this.flying = 0; this.arrow.visible = false; if (game.level.theft) { this.roof = lightning(); this.roof.position.set(this.home.c, ROOF, this.home.r); this.world.add(this.roof); } // where the lightning is kept until it is stolen
  }

  // ---------------------------------------------------------------- camera
  recentre() { this.scale = 1; this.look.set((this.cols - 1) / 2, 0, (this.rows - 1) / 2); this.resize(); }
  resize() {
    const w = innerWidth, h = innerHeight, { top, bottom } = this.pads; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); if (!this.cols) return;
    // Wide screens get the classic diagonal view. Tall ones turn the field so that Olympus is at the top.
    const up = h > w * 1.15, yaw = up ? 0.22 : Math.PI / 4, tilt = up ? 0.86 : 0.615, sin = Math.sin(yaw), cos = Math.cos(yaw); this.dir.set(-cos * Math.cos(tilt), Math.sin(tilt), sin * Math.cos(tilt)); this.right.set(sin, 0, cos); this.lean = Math.sin(tilt);
    const long = this.cols + 1.6, wide = this.rows + 1.6, span = long * sin + wide * cos, tall = (long * cos + wide * sin) * this.lean + (up ? 3.4 : 2.6), room = Math.max(120, h - top - bottom); this.unit = Math.max(span / w, tall / room) / this.scale; // world units per pixel
    const c = this.cam, hw = (w * this.unit) / 2, hh = (h * this.unit) / 2, shift = ((top - bottom) / 2) * this.unit; Object.assign(c, { left: -hw, right: hw, top: hh + shift, bottom: -hh + shift });
    c.position.copy(this.look).addScaledVector(this.dir, 60); c.lookAt(this.look); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  zoom(f) { this.scale = Math.min(3, Math.max(1, this.scale * f)); this.keep(); }
  pan(dx, dy) { const k = this.unit, u = this.unit / this.lean, { x, z } = this.right; this.look.x += -dx * x * k + dy * z * u; this.look.z += -dx * z * k - dy * x * u; this.keep(); }
  keep() { const mx = (this.cols - 1) / 2, mz = (this.rows - 1) / 2, f = 1 - 1 / this.scale; this.look.x = Math.min(mx + mx * f, Math.max(mx - mx * f, this.look.x)); this.look.z = Math.min(mz + mz * f, Math.max(mz - mz * f, this.look.z)); this.resize(); }
  pick(px, py) { this.ray.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), this.cam); const p = this.ray.ray.intersectPlane(this.floor, new THREE.Vector3()); if (!p) return null; const r = Math.round(p.z), c = Math.round(p.x); return r >= 0 && c >= 0 && r < this.rows && c < this.cols ? { r, c } : null; }
  touch(px, py) { // the building drawn under this point, which may stand in front of another square
    this.ray.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), this.cam); const list = [...this.structs.values()].map((v) => v.g), [hit] = this.ray.intersectObjects([...list, this.temple], true); if (!hit) return null;
    let o = hit.object; while (o && o !== this.temple && !list.includes(o)) o = o.parent; return { r: Math.round(o.position.z), c: Math.round(o.position.x) };
  }
  screen(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.cam); return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight }; }

  // ---------------------------------------------------------------- hints on the ground
  ghost(kind, r, c, { ok, sealed, routes = [] }) {
    const id = `${kind}${r},${c}${ok}`; if (id !== this.ghostId) { this.clearGhost(); this.ghostId = id; const g = this.ghostModel = structure(kind); const m = new THREE.MeshBasicMaterial({ color: ok ? '#ffffff' : '#ff5a4a', transparent: true, opacity: 0.5 }); g.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } }); g.position.set(c, 0, r); this.scene.add(g); }
    this.mark.visible = true; this.mark.material.color.set(ok ? (sealed ? '#ffb02e' : '#ffffff') : '#ff4b38'); this.mark.position.set(c, 0.05, r); if (kind !== 'wall') this.circle(r, c, grey({ stolen: this.stolen }, { kind }) ? TOWERS.zeus.sickle.range : TOWERS[kind].range); else this.reach.visible = false;
    this.planned = ok ? { routes } : null;
  }
  row(cells, { sealed, routes }) { // walls about to be built in a row
    const id = `row${cells.map((p) => `${p.r},${p.c}`).join()}`; if (id !== this.ghostId) { this.clearGhost(); this.ghostId = id; const g = this.ghostModel = new THREE.Group(), m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6 }); for (const p of cells) { const w = structure('wall'); w.position.set(p.c, 0, p.r); g.add(w); } g.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } }); this.scene.add(g); }
    this.ghostModel.traverse((o) => { if (o.isMesh) o.material.color.set(sealed ? '#ffcf7a' : '#ffffff'); }); this.planned = { routes };
  }
  clearGhost() { this.ghostModel?.removeFromParent(); this.ghostModel = null; this.ghostId = ''; this.planned = null; this.mark.visible = this.reach.visible = false; }
  circle(r, c, range) { this.reach.visible = true; this.reach.position.set(c, 0.07, r); this.reach.scale.setScalar(range); }
  select(s, range) { this.clearGhost(); if (!s) return; this.mark.visible = true; this.mark.material.color.set('#ffe27a'); this.mark.position.set(s.c, 0.05, s.r); if (range) this.circle(s.r, s.c, range); }
  drawRoute(game) {
    const open = game.gates.length, show = this.planned ?? (this.shown && this.shown.v === game.version && this.shown.open === open && !game.dirty ? this.shown.way : null) ?? (() => { const way = game.route(); this.shown = { v: game.version, open, way }; return way; })(), next = landing(game), k = show.routes.map((w) => w.route?.join() + w.sealed).join('|') + (next ? `>${next.route?.join()}` : ''); if (k === this.routeKey) return; this.routeKey = k;
    const dots = new Map(); // Routes share squares, so each spot gets one dot, and a sealed route wins the colour.
    for (const { route, sealed } of show.routes) for (let i = 1; i < (route?.length ?? 0); i++) for (const t of [0.25, 0.75]) { const [a, b] = [route[i - 1], route[i]]; if (game.grid.isOlympus(...b) && t > 0.5) continue; const x = a[1] + (b[1] - a[1]) * t, z = a[0] + (b[0] - a[0]) * t, id = `${x},${z}`; dots.set(id, { x, z, sealed: sealed || !!dots.get(id)?.sealed }); }
    const way = next?.route ?? []; for (let i = 1; i < way.length; i++) for (const t of [0, 0.25, 0.5, 0.75]) { const [a, b] = [way[i - 1], way[i]], x = a[1] + (b[1] - a[1]) * t, z = a[0] + (b[0] - a[0]) * t; dots.set(`${x},${z}`, { x, z, his: true }); } // the way Typhon will take
    const m = new THREE.Matrix4(), red = new THREE.Color('#ff4b38'), his = new THREE.Color('#b04bff'), pale = new THREE.Color('#fff7dd'); let n = 0; for (const d of dots.values()) { if (n >= DOTS) break; m.setPosition(d.x, 0.04, d.z); this.dot.setMatrixAt(n, m); this.dot.setColorAt(n++, d.his ? his : d.sealed ? red : pale); }
    this.dot.count = n; this.dot.instanceMatrix.needsUpdate = true; this.dot.instanceColor.needsUpdate = true;
  }

  // ---------------------------------------------------------------- every frame
  draw(game, dt) {
    const ease = 1 - Math.exp(-dt * 16), seen = new Set(); this.stolen = game.stolen;
    for (const s of game.structs.values()) {
      const id = s.id, look = `${s.level}${s.rubble}${s.r},${s.c}${grey(game, s)}`; seen.add(id); let v = this.structs.get(id);
      if (!v || v.look !== look) { v?.g.removeFromParent(); const g = s.rubble ? rubble() : structure(grey(game, s) ? 'greyZeus' : s.kind, s.level); g.position.set(s.c, 0, s.r); this.world.add(g); this.structs.set(id, v = { g, look, pop: 0 }); }
      v.pop = Math.min(1, v.pop + dt * 5); const grow = s.building > 0 ? 0.35 + 0.5 * (1 - s.building / 6) : 0.6 + 0.4 * v.pop; v.g.scale.set(1, grow, 1); v.g.rotation.z = s.stun > 0 || s.held ? Math.sin(game.tick * 0.9) * 0.05 : 0;
    }
    for (const [id, v] of this.structs) if (!seen.has(id)) { v.g.removeFromParent(); this.structs.delete(id); }
    const openGates = game.gates; for (const d of this.doors) d.door.visible = !openGates.includes(d.at);
    const alive = new Set();
    for (const e of game.enemies) {
      alive.add(e.id); let v = this.foes.get(e.id); const tx = e.x + e.lane * 0.3, tz = e.z + e.lane * 0.3; if (!v) { v = { g: enemy(e.type), type: e.type, turn: 0 }; v.g.position.set(tx, 0, tz); this.world.add(v.g); this.foes.set(e.id, v); }
      const p = v.g.position, dx = tx - p.x, dz = tz - p.z; p.x += dx * ease; p.z += dz * ease; let face = null; if (Math.hypot(dx, dz) > 0.01) face = Math.atan2(-dz, dx); else if (e.to) face = Math.atan2(-(e.to[0] - e.r), e.to[1] - e.c);
      if (e.type === 'iapetus' && e.warnT > 0 && e.aim) face = Math.atan2(-e.aim.dz, e.aim.dx);
      if (face !== null) { const d = Math.atan2(Math.sin(face - v.turn), Math.cos(face - v.turn)); v.turn += d * ease; } v.g.rotation.y = v.turn;
      const swing = Math.max(0, 1 - (game.tick - (e.swing ?? -99)) / 8); v.g.body.position.set(swing * 0.18, this.still.matches ? 0 : Math.abs(Math.sin((game.tick + e.id * 9) * 0.25)) * 0.06, 0); v.g.body.rotation.z = -swing * 0.25; if (e.type === 'atlas') { const sky = v.g.body.getObjectByName('sky'); if (e.phase === 3 && sky.visible) { sky.visible = false; this.fx.burst(p.x, p.z, 3, '#4f7fd1', 0.8); } v.g.body.position.y += e.warnT > 0 ? (1.5 - e.warnT) * 0.25 : 0; this.fx.fill(1 - e.warnT / ENEMIES.atlas.slamWarn); }
      if (ENEMIES[e.type].fly) { const calm = this.still.matches, beat = game.tick + e.id * 9; p.y = FLY + (calm ? 0 : Math.sin(beat * 0.12) * 0.1); v.g.body.position.y = 0; v.g.body.scale.z = calm ? 1 : 1 + Math.sin(beat * 0.6) * 0.3; }
      if (e.type === 'iapetus') { // He draws the spear back while he aims, and it is gone for a moment after the throw.
        const spear = v.g.body.getObjectByName('spear'), pull = e.warnT > 0 ? 1 - e.warnT / ENEMIES.iapetus.slamWarn : 0; if (v.aiming && !(e.warnT > 0)) v.away = 0.6; else v.away = Math.max(0, (v.away ?? 0) - dt); v.aiming = e.warnT > 0;
        spear.visible = !(v.away > 0); spear.position.x = spear.userData.x - pull * 0.8; v.g.body.rotation.z += pull * 0.18; if (e.warnT > 0) this.fx.fillStrip(pull);
      }
    }
    this.drawSky(game, dt); this.drawBelly(game, dt); this.drawTyphon(game, dt);
    for (const [id, v] of this.foes) if (!alive.has(id)) { v.g.removeFromParent(); this.foes.delete(id); }
    let n = 0; const m = new THREE.Matrix4(); for (const e of game.enemies) if (e.burnT > 0 && n < 80) { const p = this.foes.get(e.id).g.position; m.makeScale(1, 0.8 + 0.4 * Math.abs(Math.sin(game.tick * 0.5 + e.id)), 1).setPosition(p.x, HEIGHT[e.type]?.fire ?? LOW.fire, p.z); this.fire.setMatrixAt(n++, m); } this.fire.count = n; this.fire.instanceMatrix.needsUpdate = true;
    const up = new Set(); for (const s of game.shades) { up.add(s.id); let g = this.ghosts.get(s.id); if (!g) { g = shade(); g.position.set(s.x, 0, s.z); this.world.add(g); this.ghosts.set(s.id, g); } const dx = s.x - g.position.x, dz = s.z - g.position.z; if (Math.hypot(dx, dz) > 0.01) g.rotation.y = Math.atan2(-dz, dx); g.position.x += dx * ease; g.position.z += dz * ease; g.position.y = 0.12 + Math.sin(game.tick * 0.15 + s.id) * 0.06; }
    for (const [id, g] of this.ghosts) if (!up.has(id)) { g.removeFromParent(); this.ghosts.delete(id); }
    this.drawBars(game); this.drawRoute(game); this.fx.step(dt);
    const o = game.olympus, fire = this.temple.getObjectByName('fire'); fire.scale.setScalar(0.5 + 0.6 * (o.hp / o.max) + (o.level - 1) * 0.25); this.sky += ((game.weather === 'storm' || game.stolen ? 1 : 0) - this.sky) * Math.min(1, dt * 2); this.scene.background.set(SKY).lerp(new THREE.Color(STORM), this.sky).lerp(this.tint, this.mood); this.sun.intensity = (2 - this.sky * 1.2) * (1 - this.mood) + this.light * this.mood; this.hemi.intensity = (1.9 - this.sky * 0.5) * (1 - this.mood) + this.day * this.mood; this.sun.color.set('#fff0d0').lerp(this.glow, this.mood);
    this.shake = Math.max(0, this.shake - dt); this.cam.position.copy(this.look).addScaledVector(this.dir, 60); if (this.shake > 0 && !this.still.matches) this.cam.position.y += Math.sin(this.shake * 90) * 0.12 * this.shake * 4;
    this.r.render(this.scene, this.cam);
  }
  drawTyphon(game, dt) { // the stolen lightning, where he lands next, and the mountain in the air
    const e = game.boss, calm = this.still.matches, next = landing(game), beat = calm ? 0 : Math.sin(game.tick * 0.2); this.fx.chain(game.bolt?.marks ?? null, calm ? 1 : 0.8 + 0.2 * Math.cos(game.tick * 0.9));
    if (this.roof) { this.roof.visible = !game.stolen && !(this.flying > 0); this.flying = Math.max(0, (this.flying ?? 0) - dt); this.roof.scale.setScalar(game.prize ? 1.35 + beat * 0.1 : 1.1); this.roof.rotation.y = Math.atan2(this.dir.x, this.dir.z) + beat * 0.25; } // it faces the camera
    this.arrow.visible = !!next; if (next) this.arrow.position.set(next.gate[1], 3.3 + beat * 0.3, next.gate[0]); if (e?.type !== 'typhon') { this.rock?.removeFromParent(); this.rock = null; return; }
    const v = this.foes.get(e.id), M = ENEMIES.typhon.mountain; v.g.visible = !(e.gone > 0); if (e.gone > 0) v.g.position.set(e.x, 0, e.z);
    if (!e.aim) { this.rock?.removeFromParent(); this.rock = null; return; } const k = 1 - e.warnT / M.warn, p = v.g.position; this.fx.fill(k); if (!this.rock) { this.rock = boulder(); this.world.add(this.rock); }
    this.rock.position.set(p.x + (e.aim.c - p.x) * k, 2.6 * (1 - k) + Math.sin(k * Math.PI) * 4 + 0.4, p.z + (e.aim.r - p.z) * k); this.rock.scale.setScalar(0.4 + 0.45 * k); if (!calm) this.rock.rotation.x = k * 5; v.g.body.rotation.z += k < 0.2 ? -0.25 * (1 - k * 5) : 0;
  }
  drawSky(game, dt) { // Hyperion's sky, the ring around him, and the mark where he will stand at Dawn
    const e = game.boss, look = e?.sky ? SKIES[e.sky] : null, k = Math.min(1, dt * 2.5), calm = this.still.matches; this.mood += ((look ? 1 : 0) - this.mood) * k;
    if (look) { this.tint.lerp(new THREE.Color(look[0]), k); this.glow.lerp(new THREE.Color(look[1]), k); this.light += (look[2] - this.light) * k; this.day += (look[3] - this.day) * k; }
    const spot = dawnSpot(game); this.fx.dawn(spot, calm ? 0 : Math.sin(game.tick * 0.12)); if (!look) { this.fx.sky(null); return; }
    const v = this.foes.get(e.id), D = ENEMIES[e.type], dawn = e.sky === 'dawn', p = v.g.position, soon = e.told && !calm ? 0.55 + 0.45 * Math.cos(game.tick * 0.5) : 1; // it blinks when the sky is about to turn
    this.fx.sky(e.sky === 'dazed' ? null : { x: p.x, z: p.z, r: ringOf(e), share: dawn ? Math.max(0, e.light / D.breakAt) : 1, color: look[4], fill: e.sky === 'moon' ? 0.2 : dawn ? 0.5 : 0.3, edge: 0.95 * soon });
    const night = e.sky === 'moon', sun = v.g.body.getObjectByName('sun'); sun.visible = !night; v.g.body.getObjectByName('moon').visible = night; if (!calm) sun.rotation.x += dt * (dawn ? 2.4 : 0.5); if (e.sky === 'dazed') v.g.body.rotation.z += calm ? 0.25 : 0.25 + Math.sin(game.tick * 0.3) * 0.06; if (dawn) v.g.body.position.y += 0.12;
    if (v.night !== night) { v.night = night; const seen = new Set(); v.g.body.traverse((o) => { if (o.isMesh && !seen.has(o.material)) { seen.add(o.material); o.material.opacity = night ? 0.6 : 1; } }); }
  }
  drawBelly(game, dt) { // Cronus: the rings around what he wants, his mouth and belly, and a picture on each square whose tower is away
    const e = game.boss, D = e && ENEMIES[e.type], away = new Set(), calm = this.still.matches;
    if (D?.gives) {
      const open = e.marks ? 1 - e.warnT / D.slamWarn : 0, v = this.foes.get(e.id), jaw = v.g.body.getObjectByName('jaw'), belly = v.g.body.getObjectByName('belly'), full = 1 + game.belly.length * 0.16, k = Math.min(1, dt * 6), sick = e.stillT > 0; v.jaw = (v.jaw ?? 0) + ((e.marks ? 0.35 + open * 0.55 : sick ? 0.9 : 0.05) - (v.jaw ?? 0)) * k;
      jaw.rotation.z = -v.jaw; belly.scale.setScalar(belly.scale.x + (full - belly.scale.x) * k); if (sick) v.g.body.rotation.z = calm ? -0.3 : -0.3 + Math.sin(game.tick * 0.8) * 0.06; if (e.aim) v.g.body.rotation.z += 0.3 * (1 - e.warnT / D.sickleWarn);
      this.fx.wants(e.marks ?? (e.aim ? [e.aim] : null), e.marks ? open : e.aim ? 1 - e.warnT / D.sickleWarn : 0, e.marks ? '#ffc81f' : '#ff2d1f');
    } else this.fx.wants(null);
    for (const s of [...game.belly, ...game.landing]) { away.add(s.id); if (this.kept.has(s.id)) continue; const g = new THREE.Group(), tile = new THREE.Mesh(this.mark.geometry, plain('#ffd35a', 0.6)), pic = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.pics[s.kind] ??= Object.assign(new THREE.TextureLoader().load(this.icon[s.kind]), { colorSpace: THREE.SRGBColorSpace }), transparent: true, opacity: 0.85, depthTest: false })); tile.position.y = 0.05; pic.position.y = 0.5; pic.scale.setScalar(1.1); g.add(tile, pic); g.position.set(s.c, 0, s.r); this.world.add(g); this.kept.set(s.id, g); }
    for (const [id, g] of this.kept) if (!away.has(id)) { g.removeFromParent(); for (const m of g.children) m.material.dispose(); this.kept.delete(id); }
    for (const x of game.enemies) if (x.grip && !calm) { const b = this.foes.get(x.id).g.body; b.position.x += Math.sin(game.tick * 0.7) * 0.04; }
  }
  bar(i) { let b = this.bars[i]; if (!b) { const g = new THREE.Group(), back = new THREE.Mesh(this.barGeo, new THREE.MeshBasicMaterial({ color: '#2b2230', depthTest: false })), fill = new THREE.Mesh(this.barGeo, new THREE.MeshBasicMaterial({ color: '#59c14a', depthTest: false })); back.renderOrder = 10; fill.renderOrder = 11; g.add(back, fill); this.scene.add(g); b = this.bars[i] = { g, back, fill }; } b.g.visible = true; return b; }
  drawBars(game) {
    let n = 0; const show = (x, y, z, w, share, color) => { const b = this.bar(n++); b.g.position.set(x, y, z); b.g.quaternion.copy(this.cam.quaternion); b.back.scale.set(w + 0.06, 0.15, 1); b.fill.scale.set(Math.max(0.001, w * share), 0.09, 1); b.fill.position.x = -(w * (1 - share)) / 2; b.fill.material.color.set(color); };
    for (const s of game.structs.values()) { if (s.rubble) continue; const top = s.kind === 'wall' ? 1.35 : 2.6; if (s.building > 0) show(s.c, top, s.r, 0.8, 1 - s.building / 6, '#f2b632'); else if (s.hp < s.max - 0.5) show(s.c, top, s.r, 0.8, s.hp / s.max, s.hp < s.max / 3 ? '#ff4b38' : '#59c14a'); }
    for (const e of game.enemies) { if (e.hp >= e.max || ENEMIES[e.type].boss) continue; const p = this.foes.get(e.id)?.g.position, h = HEIGHT[e.type] ?? LOW; if (p) show(p.x, h.bar, p.z, h.wide ?? LOW.wide, e.hp / e.max, e.markT > 0 ? '#e9f04a' : e.slowT > 0 ? '#3fb4e8' : '#ff6a4a'); }
    for (let i = n; i < this.bars.length; i++) this.bars[i].g.visible = false;
  }
  icons(kinds, size = 144) { // small pictures of the buildings for buttons and cards
    const out = {}, scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1.36, 1.36, 1.56, -1.16, 0.1, 50); scene.add(new THREE.HemisphereLight('#ffffff', '#b9a98f', 2.2)); const sun = new THREE.DirectionalLight('#fff0d0', 2); sun.position.set(-3, 8, 7); scene.add(sun);
    cam.position.set(-8, 7.5, 8); cam.lookAt(0, 0.9, 0); this.r.setPixelRatio(1); this.r.setSize(size, size, false); this.r.setClearColor(0, 0);
    for (const k of kinds) { const g = structure(k); if (k === 'wall') g.scale.setScalar(1.15); scene.add(g); this.r.render(scene, cam); out[k] = this.r.domElement.toDataURL(); scene.remove(g); } this.resize(); return this.icon = out;
  }
  rob() { // a claw of cloud comes down and pulls the lightning out of the temple
    const { r, c } = this.home, g = new THREE.Group(), held = lightning(); held.position.y = -0.1; held.scale.setScalar(1.4); held.rotation.y = Math.atan2(this.dir.x, this.dir.z); g.add(claw(), held); g.position.set(c, 12, r); this.fx.burst(c, r, 3, '#59627a', 0.8, 4); this.shake = 0.3;
    this.fx.put(g, 3.2, (k) => { const down = Math.min(1, k / 0.35), up = Math.max(0, (k - 0.5) / 0.5); g.position.y = ROOF + 7.5 * (1 - down) ** 2 + 9 * up * up; g.position.x = c - up * up * 5; g.rotation.y = this.still.matches ? 0 : Math.sin(k * 24) * 0.12; });
  }
  bury(e) { // the temple throws one last bolt, and Etna comes down on him
    const { r, c } = this.home, m = etna(), y = this.still.matches ? 0 : 13; m.position.set(e.x, y, e.z); this.world.add(m); this.fx.flash([new THREE.Vector3(c, ROOF, r), new THREE.Vector3(e.x, 1.4, e.z)], '#ffe04a', 0.6, 0.12);
    this.fx.put(new THREE.Object3D(), 0.7, (k) => { m.position.y = y * (1 - k * k); if (k >= 1) { this.fx.burst(e.x, e.z, 4, '#8b8078', 0.8); this.shake = 0.5; } });
  }
  event(e) {
    if (e.type === 'shot') { for (const t of e.to) { const v = this.foes.get(t.id); if (v && ENEMIES[v.type].fly) t.y = v.g.position.y + 0.35; } this.fx.shot(grey({ stolen: this.stolen }, e) ? { ...e, kind: 'sickle' } : e); }
    else if (e.type === 'kill') { if (ENEMIES[e.enemy].boss) { this.fx.unwarn(); this.fx.unstrip(); } this.fx.burst(e.x, e.z, ENEMIES[e.enemy].big ? 1 : 0.5, '#f2b632'); if (e.enemy === 'typhon') this.bury(e); }
    else if (e.type === 'theft') this.rob(); else if (e.type === 'bolt') { const at = (m, y) => new THREE.Vector3(m.c, y, m.r), him = this.foes.get([...this.foes.keys()].find((id) => this.foes.get(id).type === 'typhon')), p = him?.g.position; this.fx.flash([p ? new THREE.Vector3(p.x, 2.4, p.z) : at(e.marks[0], 9), ...e.marks.map((m) => at(m, 1.2))], '#ffffff', 0.35, 0.09); for (const m of e.marks) this.fx.burst(m.c, m.r, 1, '#ffffff', 0.45); this.shake = 0.2; }
    else if (e.type === 'lightningBack') { const { r, c } = this.home; this.flying = 0.9; this.fx.fly(lightning(), [e.x, 1.5, e.z], [c, ROOF, r], 0.9, [0.9, 1.3], () => { this.fx.burst(c, r, 3.4, '#ffd35a', 0.8, 0.5); this.fx.burst(c, r, 2, '#ffffff', 0.5, ROOF); }); }
    else if (e.type === 'leaves') { const v = this.foes.get(e.id), p = v?.g.position; this.fx.unwarn(); if (p) for (const [d, l] of [[1.6, 0.6], [2.6, 0.9], [3.4, 1.2]]) this.fx.burst(p.x, p.z, d, '#59627a', l, d * 0.5); } else if (e.type === 'lands') { this.fx.burst(e.x, e.z, 3, '#b04bff', 0.7); this.shake = 0.4; }
    else if (e.type === 'mountainWarning') this.fx.warn({ x: e.c, z: e.r, r: e.reach }, '#b04bff', '#2a1636', 0.6); else if (e.type === 'mountain') { this.fx.unwarn(); this.fx.burst(e.c, e.r, e.reach * 1.3, '#8b8078', 0.6); this.fx.burst(e.c, e.r, e.reach, '#2a1636', 0.5, 0.6); this.shake = 0.4; } else if (e.type === 'gust') this.fx.burst(e.c, e.r, 0.8, '#dfe9f0', 0.5, 1);
    else if (e.type === 'spearWarning') this.fx.warnStrip(e); else if (e.type === 'spear') { this.fx.unstrip(); this.fx.spear(e); this.shake = 0.25; }
    else if (e.type === 'stolen') { const p = this.foes.get(e.id)?.g.position; if (p) this.fx.burst(p.x, p.z, 0.6, '#f2b632', 0.4, p.y + 0.3); } else if (e.type === 'wallBroken' || e.type === 'towerDown') this.fx.burst(e.c, e.r, 1, '#8b8078', 0.6);
    else if (e.type === 'slamWarning') this.fx.warn(e); else if (e.type === 'slamOff') this.fx.unwarn(); else if (e.type === 'slam') { this.fx.unwarn(); this.fx.burst(e.x, e.z, e.r, '#ff4b38', 0.5); this.shake = 0.35; }
    else if (e.type === 'scorch') this.fx.burst(e.c, e.r, 0.75, '#ff7a1f', 0.45, 0.5); else if (e.type === 'preys') this.fx.burst(e.c, e.r, 0.7, '#8a1f33', 0.35, 0.6);
    else if (e.type === 'sky' && e.from) this.fx.burst(e.x, e.z, 3.4, SKIES[e.sky][4], 0.7);
    else if (e.type === 'swallow') { this.fx.fly(structure(e.kind, e.level), [e.c, 0, e.r], [e.x, 1.7, e.z], 0.6, [1, 0.12]); this.fx.burst(e.c, e.r, 1, '#ffc81f', 0.5); }
    else if (e.type === 'gaveBack') { this.fx.fly(structure(e.kind, e.level), [e.x, 1.7, e.z], [e.c, 0, e.r], 0.5, [0.12, 0.9], () => this.fx.burst(e.c, e.r, 1.2, '#ffc81f', 0.5)); }
    else if (e.type === 'choke') { const { r, c } = this.home; this.fx.fly(stone(), [c, 3, r], [e.x, 1.9, e.z], 0.45, [1.2, 0.8], () => this.fx.burst(e.x, e.z, 1.6, '#efe6d2', 0.6)); this.shake = 0.2; } else if (e.type === 'drug') { this.fx.burst(e.x, e.z, 3, '#a9d86a', 0.8); this.shake = 0.3; }
    else if (e.type === 'sickle') this.fx.burst(e.c, e.r, 0.9, '#ff4b38', 0.4); else if (e.type === 'gripped') this.fx.burst(e.c, e.r, 0.9, '#e0683a', 0.45); else if (e.type === 'cyclopes') for (const v of this.structs.values()) this.fx.burst(v.g.position.x, v.g.position.z, 0.8, '#59c14a', 0.7);
    else if (e.type === 'lucky') this.fx.burst(e.x, e.z, 0.8, '#4fae6b', 0.4); else if (e.type === 'shade') this.fx.burst(e.x, e.z, 0.7, '#7de0b0', 0.5);
    else if (e.type === 'push') this.fx.burst(e.x, e.z, 1.8, '#d6f3ff', 0.6); else if (e.type === 'shield') this.fx.burst(e.c, e.r, 0.8, '#ffffff', 0.4); else if (e.type === 'built' || e.type === 'upgraded' && !e.base) this.fx.burst(e.c, e.r, 0.9, '#ffffff', 0.35);
  }
}
