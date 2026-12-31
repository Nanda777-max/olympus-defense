// Shots, blasts and warnings. Everything here is decoration: it never changes the game.
import * as THREE from 'three';
import { TOWERS } from '../data/towers.js';
const SHOT = { archer: ['#5b3a1f', 0.06, 0.16], athena: ['#ffffff', 0.09, 0.16], ares: ['#ff4b38', 0.13, 0.12], poseidon: ['#3fb4e8', 0.18, 0.22], olympus: ['#ffd35a', 0.12, 0.14], tyche: ['#4fae6b', 0.1, 0.16], hephaestus: ['#ff7a2a', 0.15, 0.2], artemis: ['#dfe8ff', 0.08, 0.12], hermes: ['#ffffff', 0.06, 0.09], hades: ['#7de0b0', 0.14, 0.2] };
const flat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
export class Effects {
  constructor(scene) { this.scene = scene; this.list = []; this.ball = new THREE.SphereGeometry(1, 10, 8); this.beam = new THREE.BoxGeometry(0.16, 0.16, 1); this.disc = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2); this.ring = new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2); }
  put(mesh, life, update, own = false) { this.scene.add(mesh); this.list.push({ mesh, life, t: 0, update, own }); return mesh; }
  step(dt) { this.list = this.list.filter((e) => { e.t += dt; const k = Math.min(1, e.t / e.life); e.update(k, e.mesh); if (k < 1) return true; this.drop(e); return false; }); }
  drop(e) { this.scene.remove(e.mesh); e.mesh.material.dispose(); if (e.own) e.mesh.geometry.dispose(); }
  clear() { this.list.forEach((e) => this.drop(e)); this.list = []; this.warning = null; }
  shot(e) {
    const top = new THREE.Vector3(e.c, e.kind === 'olympus' ? 3.7 : 1.9, e.r);
    if (e.kind === 'zeus') {
      const pts = [top]; let a = top; for (const t of e.to) { const b = new THREE.Vector3(t.x, 0.5, t.z); for (let i = 1; i < 5; i++) pts.push(a.clone().lerp(b, i / 5).add(new THREE.Vector3((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35))); pts.push(b); a = b; }
      const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), pts.length * 2, 0.045, 5); this.put(new THREE.Mesh(tube, flat('#ffe04a', 1)), 0.2, (k, m) => { m.material.opacity = 1 - k; }, true); return;
    }
    if (e.kind === 'apollo') { // the beam runs on to the edge of his range
      const t = e.to[0], end = new THREE.Vector3(t.x - e.c, 0, t.z - e.r).normalize().multiplyScalar(TOWERS.apollo.range).add(new THREE.Vector3(e.c, 0.5, e.r)), from = new THREE.Vector3(e.c, 1.4, e.r), m = new THREE.Mesh(this.beam, flat('#ffcf4a', 0.95)); m.position.copy(from).lerp(end, 0.5); m.lookAt(end); m.scale.set(1, 1, from.distanceTo(end)); this.put(m, 0.22, (k) => { m.scale.x = m.scale.y = 1 - k * 0.8; m.material.opacity = 0.95 * (1 - k); }); return;
    }
    const [color, size, life] = SHOT[e.kind];
    for (const t of e.kind === 'poseidon' ? e.to.slice(0, 1) : e.to) { const end = new THREE.Vector3(t.x, 0.45, t.z), m = new THREE.Mesh(this.ball, flat(color, 1)); m.scale.setScalar(size); m.position.copy(top); this.put(m, life, (k) => m.position.lerpVectors(top, end, k)); }
    if (e.kind === 'poseidon') this.burst(e.to[0].x, e.to[0].z, 1.2, '#3fb4e8', 0.4);
  }
  burst(x, z, r, color, life = 0.45) { const m = new THREE.Mesh(this.ring, flat(color, 0.9)); m.position.set(x, 0.12, z); this.put(m, life, (k) => { m.scale.setScalar(Math.max(0.01, r * (0.3 + 0.7 * k))); m.material.opacity = 0.9 * (1 - k); }); }
  warn({ x, z, r }) { this.unwarn(); const edge = new THREE.Mesh(this.ring, flat('#ff2d1f', 0.9)), fill = new THREE.Mesh(this.disc, flat('#ff2d1f', 0.4)); edge.position.set(x, 0.1, z); edge.scale.setScalar(r); fill.position.set(x, 0.09, z); this.scene.add(edge, fill); this.warning = { edge, fill, r }; }
  fill(share) { this.warning?.fill.scale.setScalar(Math.max(0.01, this.warning.r * share)); }
  unwarn() { if (!this.warning) return; for (const m of [this.warning.edge, this.warning.fill]) { this.scene.remove(m); m.material.dispose(); } this.warning = null; }
}
