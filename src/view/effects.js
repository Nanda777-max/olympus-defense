// Shots, blasts and warnings. Everything here is decoration: it never changes the game.
import * as THREE from 'three';
import { TOWERS } from '../data/towers.js';
const SHOT = { archer: ['#5b3a1f', 0.06, 0.16], athena: ['#ffffff', 0.09, 0.16], ares: ['#ff4b38', 0.13, 0.12], poseidon: ['#3fb4e8', 0.18, 0.22], olympus: ['#ffd35a', 0.12, 0.14], tyche: ['#4fae6b', 0.1, 0.16], hephaestus: ['#ff7a2a', 0.15, 0.2], artemis: ['#dfe8ff', 0.08, 0.12], hermes: ['#ffffff', 0.06, 0.09], hades: ['#7de0b0', 0.14, 0.2] };
const flat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
export class Effects {
  constructor(scene) { this.scene = scene; this.list = []; this.ball = new THREE.SphereGeometry(1, 10, 8); this.beam = new THREE.BoxGeometry(0.16, 0.16, 1); this.disc = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2); this.ring = new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2); this.strip = null;
    this.band = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0); this.shaft = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8).rotateZ(-Math.PI / 2); this.tip = new THREE.ConeGeometry(0.17, 0.5, 6).rotateZ(-Math.PI / 2); }
  put(mesh, life, update, own = false) { this.scene.add(mesh); this.list.push({ mesh, life, t: 0, update, own }); return mesh; }
  step(dt) { const now = this.list; this.list = []; const kept = now.filter((e) => { e.t += dt; const k = Math.min(1, e.t / e.life); e.update(k, e.mesh); if (k < 1) return true; this.drop(e); return false; }); this.list = kept.concat(this.list); } // An update may add a new effect, which must be kept.
  drop(e) { this.scene.remove(e.mesh); e.mesh.material?.dispose(); if (e.own) e.mesh.geometry.dispose(); }
  clear() { this.list.forEach((e) => this.drop(e)); this.list = []; this.unwarn(); this.unstrip(); this.sky(null); this.dawn(null); this.wants(null); this.chain(null); }
  flash(points, color = '#ffe04a', life = 0.2, wide = 0.045) { // lightning through these points
    const pts = [points[0]]; let a = points[0]; for (const b of points.slice(1)) { for (let i = 1; i < 5; i++) pts.push(a.clone().lerp(b, i / 5).add(new THREE.Vector3((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35))); pts.push(b); a = b; }
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), pts.length * 2, wide, 5); this.put(new THREE.Mesh(tube, flat(color, 1)), life, (k, m) => { m.material.opacity = 1 - k; }, true);
  }
  shot(e) {
    const top = new THREE.Vector3(e.c, e.kind === 'olympus' ? 3.7 : e.kind === 'temple' ? 4.3 : 1.9, e.r);
    if (e.kind === 'zeus' || e.kind === 'temple') { this.flash([top, ...e.to.map((t) => new THREE.Vector3(t.x, t.y ?? 0.5, t.z))], '#ffe04a', 0.2, e.kind === 'temple' ? 0.07 : 0.045); return; }
    if (e.kind === 'sickle') { const [t] = e.to, m = new THREE.Mesh(this.slash ??= new THREE.RingGeometry(0.5, 0.72, 20, 1, 0, Math.PI * 0.9).rotateX(-Math.PI / 2), flat('#ffffff', 0.95)), a = Math.atan2(-(t.z - e.r), t.x - e.c); m.position.set(t.x, (t.y ?? 0.5) + 0.2, t.z); this.put(m, 0.25, (k) => { m.rotation.y = a - 2.2 + k * 2.6; m.material.opacity = 0.95 * (1 - k); }); return; } // Zeus without his lightning
    if (e.kind === 'apollo') { // the beam runs on to the edge of his range
      const t = e.to[0], end = new THREE.Vector3(t.x - e.c, 0, t.z - e.r).normalize().multiplyScalar(TOWERS.apollo.range).add(new THREE.Vector3(e.c, t.y ?? 0.5, e.r)), from = new THREE.Vector3(e.c, 1.4, e.r), m = new THREE.Mesh(this.beam, flat('#ffcf4a', 0.95)); m.position.copy(from).lerp(end, 0.5); m.lookAt(end); m.scale.set(1, 1, from.distanceTo(end)); this.put(m, 0.22, (k) => { m.scale.x = m.scale.y = 1 - k * 0.8; m.material.opacity = 0.95 * (1 - k); }); return;
    }
    const [color, size, life] = SHOT[e.kind];
    for (const t of e.kind === 'poseidon' ? e.to.slice(0, 1) : e.to) { const end = new THREE.Vector3(t.x, t.y ?? 0.45, t.z), m = new THREE.Mesh(this.ball, flat(color, 1)); m.scale.setScalar(size); m.position.copy(top); this.put(m, life, (k) => m.position.lerpVectors(top, end, k)); }
    if (e.kind === 'poseidon') this.burst(e.to[0].x, e.to[0].z, 1.2, '#3fb4e8', 0.4);
  }
  burst(x, z, r, color, life = 0.45, y = 0.12) { const m = new THREE.Mesh(this.ring, flat(color, 0.9)); m.position.set(x, y, z); this.put(m, life, (k) => { m.scale.setScalar(Math.max(0.01, r * (0.3 + 0.7 * k))); m.material.opacity = 0.9 * (1 - k); }); }
  warn({ x, z, r }, color = '#ff2d1f', fillColor = color, dark = 0.4) { this.unwarn(); const edge = new THREE.Mesh(this.ring, flat(color, 0.9)), fill = new THREE.Mesh(this.disc, flat(fillColor, dark)); if (fillColor !== color) [fill, edge].forEach((m, i) => { m.material.depthTest = false; m.renderOrder = 5 + i; }); // a mountain falls into a crowd, so its circle shows through towers
    edge.position.set(x, 0.1, z); edge.scale.setScalar(r); fill.position.set(x, 0.09, z); this.scene.add(edge, fill); this.warning = { edge, fill, r }; }
  fill(share) { this.warning?.fill.scale.setScalar(Math.max(0.01, this.warning.r * share)); }
  unwarn() { if (!this.warning) return; for (const m of [this.warning.edge, this.warning.fill]) { this.scene.remove(m); m.material.dispose(); } this.warning = null; }
  warnStrip({ x, z, dx, dz, reach, width }) { // A red outlined strip along the line of the spear.
    this.unstrip(); const g = new THREE.Group(), edge = flat('#ff2d1f', 0.9), paint = flat('#ff2d1f', 0.4), t = 0.08;
    const part = (material, px, py, pz, sx, sz) => { const m = new THREE.Mesh(this.band, material); m.position.set(px, py, pz); m.scale.set(sx, 1, sz); g.add(m); return m; };
    for (const side of [-width, width]) part(edge, 0, 0.01, side, reach, t); for (const end of [0, reach - t]) part(edge, end, 0.01, 0, t, width * 2);
    const fill = part(paint, 0, 0, 0, 0.01, width * 2); g.position.set(x, 0.09, z); g.rotation.y = Math.atan2(-dz, dx); this.scene.add(g); this.strip = { g, fill, edge, paint, reach };
  }
  // Hyperion's ring follows him, and the rose mark waits where he will stand at Dawn. Both show through towers, so that a crowd cannot hide them.
  sky(look) { // look: { x, z, r, color, edge, fill } or null
    if (!look) { if (this.halo) this.halo.visible = false; return; } if (!this.halo) { this.halo = new THREE.Group(); this.halo.add(new THREE.Mesh(this.disc, flat('#ffffff', 1)), new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 72).rotateX(-Math.PI / 2), flat('#ffffff', 1))); this.halo.children.forEach((m, i) => { m.position.y = 0.08 + i * 0.01; m.renderOrder = 1 + i; m.material.depthTest = !i; }); this.scene.add(this.halo); }
    const [fill, edge] = this.halo.children; this.halo.visible = true; this.halo.position.set(look.x, 0, look.z); fill.scale.setScalar(Math.max(0.01, look.r * look.share)); edge.scale.setScalar(look.r); fill.material.color.set(look.color); edge.material.color.set(look.color); fill.material.opacity = look.fill; edge.material.opacity = look.edge;
  }
  dawn(at, beat) {
    if (!at) { if (this.rose) this.rose.visible = false; return; } if (!this.rose) { const g = this.rose = new THREE.Group(), pink = flat('#ff4f8b', 0.85), pale = flat('#fff3d6', 0.95); pink.depthTest = pale.depthTest = false; g.add(new THREE.Mesh(this.disc, pale), new THREE.Mesh(this.disc, pink)); g.children[0].scale.setScalar(0.5); g.children[1].scale.setScalar(0.36); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, m = new THREE.Mesh(this.band, pink); m.scale.set(0.34, 1, 0.14); m.rotation.y = a; m.position.set(Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6); g.add(m); } g.children.forEach((m, i) => { m.position.y = 0.1 + (i ? 0.01 : 0); m.renderOrder = i ? 4 : 3; }); this.scene.add(g); }
    this.rose.visible = true; this.rose.position.set(at.x, 0, at.z); this.rose.scale.setScalar(1 + beat * 0.15); this.rose.rotation.y = beat * 0.2;
  }
  // A gold ring closes around each tower Cronus wants, a red one around the tower his sickle aims at. They show through towers.
  wants(list, share = 0, color = '#ffc81f') {
    if (!this.rings) { const edge = new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2); this.rings = [0, 1].map(() => { const g = new THREE.Group(); g.add(new THREE.Mesh(this.disc, flat('#ffffff', 0.35)), new THREE.Mesh(edge, flat('#ffffff', 1)), new THREE.Mesh(edge, flat('#33283a', 0.9))); g.children.forEach((m, i) => { m.position.y = 0.11 + i * 0.01; m.renderOrder = 6 + i; m.material.depthTest = false; }); g.visible = false; this.scene.add(g); return g; }); }
    this.rings.forEach((g, i) => { const m = list?.[i]; g.visible = !!m; if (!m) return; const [fill, ring, edge] = g.children, r = 2 - 1.25 * share; g.position.set(m.c, 0, m.r); fill.scale.setScalar(0.75); ring.scale.setScalar(r); edge.scale.setScalar(r * 1.03); edge.renderOrder = 6; fill.material.color.set(color); ring.material.color.set(color); });
  }
  // The stolen lightning: a white line through the towers it will strike, and a flickering ring around each.
  chain(marks, glow = 1) {
    const id = marks?.map((m) => m.id).join() ?? ''; if (id !== this.chained) { this.chained = id; if (this.links) { this.scene.remove(this.links); this.links.traverse((o) => o.material?.dispose()); this.links = null; } if (marks) {
      const g = this.links = new THREE.Group(), on = (geometry, color, opacity, x, z, order) => { const m = new THREE.Mesh(geometry, flat(color, opacity)); m.position.set(x, 0.12 + order * 0.01, z); m.renderOrder = 6 + order; m.material.depthTest = false; m.userData.full = opacity; g.add(m); return m; };
      marks.forEach((m, i) => { on(this.disc, '#ffffff', 0.45, m.c, m.r, 0).scale.setScalar(0.46); on(this.ring, '#33283a', 0.9, m.c, m.r, 1).scale.setScalar(0.56); on(this.ring, '#ffffff', 1, m.c, m.r, 2).scale.setScalar(0.51); const n = marks[i + 1]; if (!n) return; for (const [color, wide, order] of [['#33283a', 0.3, 1], ['#ffffff', 0.17, 2]]) { const l = on(this.band, color, 1, m.c, m.r, order); l.scale.set(Math.hypot(n.c - m.c, n.r - m.r), 1, wide); l.rotation.y = Math.atan2(-(n.r - m.r), n.c - m.c); } }); this.scene.add(g); } }
    if (this.links) for (const m of this.links.children) m.material.opacity = m.userData.full * glow;
  }
  fly(mesh, from, to, secs, size, done) { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to); mesh.position.copy(a); this.put(mesh, secs, (k) => { mesh.position.lerpVectors(a, b, k); mesh.position.y += Math.sin(k * Math.PI) * 0.9; mesh.scale.setScalar(size[0] + (size[1] - size[0]) * k); mesh.rotation.y = k * 4; if (k >= 1) done?.(); }); }
  fillStrip(share) { if (this.strip) this.strip.fill.scale.x = Math.max(0.01, this.strip.reach * share); }
  unstrip() { if (!this.strip) return; this.scene.remove(this.strip.g); this.strip.edge.dispose(); this.strip.paint.dispose(); this.strip = null; }
  spear({ x, z, dx, dz, reach }) {
    const m = new THREE.Mesh(this.shaft, flat('#e8d9b0', 1)), tip = new THREE.Mesh(this.tip, m.material); tip.position.x = 1.4; m.add(tip); m.rotation.y = Math.atan2(-dz, dx);
    const from = new THREE.Vector3(x + dx * 0.5, 1.2, z + dz * 0.5), to = new THREE.Vector3(x + dx * Math.max(0.5, reach - 1.4), 0.3, z + dz * Math.max(0.5, reach - 1.4)); m.position.copy(from);
    this.put(m, 0.2, (k) => { m.position.lerpVectors(from, to, k); if (k >= 1) this.burst(x + dx * reach, z + dz * reach, 0.9, '#ff4b38', 0.4); });
  }
}
