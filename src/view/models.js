// Placeholder shapes. Each tower and enemy can be told apart by outline as well as colour.
import * as THREE from 'three';
const mats = new Map(), geos = new Map();
export const mat = (color, glow = 0) => { const k = `${color}${glow}`; if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: glow })); return mats.get(k); };
const geo = (k, make) => { if (!geos.has(k)) geos.set(k, make()); return geos.get(k); };
const add = (g, geometry, material, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const box = (w, h, d) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (a, b, h, n = 12) => geo(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
const ball = (r) => geo(`s${r}`, () => new THREE.IcosahedronGeometry(r, 2));
const cone = (r, h, n = 10) => geo(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
const ring = (r, t) => geo(`t${r},${t}`, () => new THREE.TorusGeometry(r, t, 6, 24));
const C = { marble: '#efe9dc', stone: '#c9bda6', wood: '#8a5a36', gold: '#f2b632', blue: '#2f86d6', red: '#c8372d', dark: '#3b2f3f', skin: '#d9a379', bronze: '#b3783a', green: '#5f7a4a' };

const TOWER = {
  archer(g) { for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) add(g, cyl(0.05, 0.06, 1), mat(C.wood), x, 0.65, z); add(g, box(0.8, 0.12, 0.8), mat(C.wood), 0, 1.15, 0); add(g, cone(0.55, 0.4, 4), mat('#5d8a4a'), 0, 1.75, 0, 0, Math.PI / 4); add(g, cyl(0.12, 0.15, 0.4), mat(C.skin), 0, 1.4, 0); },
  athena(g) { add(g, cyl(0.3, 0.36, 0.9), mat(C.marble), 0, 0.6, 0); add(g, cyl(0.46, 0.46, 0.12, 24), mat('#dfe6ee'), -0.12, 1.45, 0.12, Math.PI / 2, 0, Math.PI / 4); add(g, ball(0.14), mat(C.gold, 0.3), -0.2, 1.45, 0.2); add(g, cyl(0.03, 0.03, 1.5), mat(C.gold), 0.32, 1.3, -0.1); add(g, cone(0.08, 0.25), mat(C.gold), 0.32, 2.15, -0.1); },
  ares(g) { add(g, box(0.72, 0.8, 0.72), mat('#6d3a34'), 0, 0.55, 0); add(g, cyl(0.2, 0.28, 0.6), mat(C.red), 0, 1.2, 0); add(g, ball(0.2), mat(C.dark), 0, 1.62, 0); add(g, box(0.06, 0.22, 0.42), mat(C.red, 0.3), 0, 1.88, 0); add(g, cyl(0.04, 0.04, 1.7), mat(C.dark), 0.36, 1.3, 0.1); add(g, cone(0.12, 0.35, 4), mat('#d8dde2'), 0.36, 2.3, 0.1); },
  poseidon(g) { add(g, cyl(0.42, 0.46, 0.4, 20), mat(C.stone), 0, 0.35, 0); add(g, cyl(0.36, 0.36, 0.1, 20), mat('#3fb4e8', 0.35), 0, 0.57, 0); add(g, cyl(0.05, 0.05, 1.4), mat(C.blue), 0, 1.25, 0); add(g, box(0.1, 0.08, 0.7), mat(C.blue), 0, 1.95, 0, 0, Math.PI / 4); for (const d of [-0.22, 0, 0.22]) add(g, cone(0.07, 0.4), mat(C.blue, 0.2), d, 2.18, d); },
  zeus(g) { for (const [x, z] of [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]]) add(g, cyl(0.08, 0.09, 1.1), mat(C.marble), x, 0.7, z); add(g, box(0.85, 0.14, 0.85), mat(C.marble), 0, 1.3, 0); const b = new THREE.Group(); add(b, box(0.16, 0.6, 0.16), mat(C.gold, 0.7), 0.1, 0.42, 0, 0, 0, -0.45); add(b, box(0.42, 0.13, 0.16), mat(C.gold, 0.7), 0, 0.12, 0); add(b, box(0.16, 0.6, 0.16), mat(C.gold, 0.7), -0.1, -0.18, 0, 0, 0, -0.45); b.position.y = 1.95; b.rotation.y = -Math.PI / 4; g.add(b); },
};
Object.assign(TOWER, {
  greyZeus(g) { // his lightning is stolen, and he fights with the sickle
    for (const [x, z] of [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]]) add(g, cyl(0.08, 0.09, 1.1), mat('#9c98a0'), x, 0.7, z); add(g, box(0.85, 0.14, 0.85), mat('#8b8790'), 0, 1.3, 0); add(g, cyl(0.05, 0.05, 0.5), mat('#5f5560'), 0, 1.6, 0); add(g, geo('reaper', () => new THREE.TorusGeometry(0.34, 0.055, 6, 18, Math.PI * 1.1)), mat('#e3e9ee', 0.15), 0, 2.1, 0, 0, Math.PI / 4, -0.5);
  },
  tyche(g) { add(g, cyl(0.32, 0.38, 0.5), mat('#d8c7a0'), 0, 0.4, 0); add(g, ring(0.42, 0.06), mat(C.gold, 0.3), -0.05, 1.2, 0.05, 0, -Math.PI / 4, 0); for (let i = 0; i < 3; i++) add(g, box(0.8, 0.05, 0.05), mat(C.gold), -0.05, 1.2, 0.05, 0, -Math.PI / 4, 0).rotateZ((i * Math.PI) / 3); add(g, box(0.24, 0.24, 0.24), mat('#4fae6b', 0.2), 0, 1.85, 0, 0.6, 0.6, 0); },
  hestia(g) { add(g, cyl(0.46, 0.34, 0.45, 8), mat('#b5654a'), 0, 0.55, 0); add(g, cyl(0.4, 0.4, 0.08, 8), mat('#5a3328'), 0, 0.8, 0); for (const [x, z, h, c] of [[0, 0, 0.75, '#ff8a2a'], [-0.16, 0.1, 0.5, '#ffc23a'], [0.16, -0.08, 0.5, '#ffc23a']]) add(g, cone(0.16, h, 7), mat(c, 0.8), x, 0.84 + h / 2, z); },
  hephaestus(g) { add(g, box(0.8, 0.7, 0.7), mat('#6b5a55'), 0, 0.5, 0); add(g, box(0.3, 0.3, 0.05), mat('#ff6a2a', 0.9), -0.1, 0.45, 0.35); add(g, box(0.62, 0.16, 0.3), mat('#4a4f58'), 0, 0.95, 0.05); add(g, cyl(0.05, 0.05, 0.8), mat(C.wood), 0.12, 1.4, 0, 0, 0, -0.5); add(g, box(0.42, 0.24, 0.24), mat('#8d949e'), 0.32, 1.75, 0, 0, 0, -0.5); },
  apollo(g) { add(g, cyl(0.22, 0.32, 0.95), mat(C.marble), 0, 0.62, 0); add(g, ball(0.3), mat('#ffb52e', 0.8), 0, 1.6, 0); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; add(g, box(0.07, 0.26, 0.07), mat('#ffd35a', 0.8), Math.cos(a) * 0.36, 1.6 + Math.sin(a) * 0.48, -Math.cos(a) * -0.36 * 1, 0, Math.PI / 4 * -1, a - Math.PI / 2); } },
  artemis(g) { add(g, cyl(0.12, 0.3, 1), mat('#5f7a4a'), 0, 0.65, 0); add(g, geo('bow', () => new THREE.TorusGeometry(0.55, 0.05, 6, 18, Math.PI)), mat('#cfd8e6', 0.3), 0, 1.5, 0, 0, -Math.PI / 4, -Math.PI / 2); add(g, cyl(0.015, 0.015, 1.1), mat('#ffffff'), 0, 1.5, 0); add(g, cyl(0.025, 0.025, 0.9), mat(C.wood), 0.12, 1.5, 0.12, 0, -Math.PI / 4, Math.PI / 2); add(g, ball(0.1), mat('#eef3ff', 0.6), 0, 2.2, 0); },
  hermes(g) { add(g, cyl(0.26, 0.34, 0.5), mat('#7bb7a8'), 0, 0.4, 0); add(g, cyl(0.04, 0.04, 1.5), mat(C.gold), 0, 1.3, 0); add(g, ring(0.16, 0.035), mat('#4fae9a'), 0, 1.3, 0, 0, -Math.PI / 4); add(g, ring(0.2, 0.035), mat('#4fae9a'), 0, 1.6, 0, 0, -Math.PI / 4); for (const d of [-1, 1]) add(g, box(0.5, 0.16, 0.04), mat('#ffffff'), d * 0.22, 2, d * -0.22 * -1, 0, -Math.PI / 4, d * 0.35); },
  hades(g) { add(g, cyl(0.34, 0.46, 0.7, 6), mat('#2e2440'), 0, 0.5, 0); add(g, cyl(0.18, 0.3, 0.6, 6), mat('#4a3a68'), 0, 1.1, 0); add(g, ball(0.2), mat('#1c1628'), 0, 1.52, 0); for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; add(g, cone(0.05, 0.3, 5), mat('#7de0b0', 0.7), Math.cos(a) * 0.17, 1.78, Math.sin(a) * 0.17); } add(g, cyl(0.03, 0.03, 1.6), mat('#7de0b0', 0.4), 0.36, 1.2, 0.1); for (const d of [-0.1, 0.1]) add(g, cone(0.05, 0.35, 5), mat('#7de0b0', 0.6), 0.36 + d, 2.1, 0.1 + d); },
});
// Joins a model into one mesh for the lit parts and one for the glowing parts, so a crowd stays cheap to draw.
const lit = new THREE.MeshLambertMaterial({ vertexColors: true }), glow = new THREE.MeshBasicMaterial({ vertexColors: true }), baked = new Map();
function bake(id, make) {
  if (!baked.has(id)) {
    const g = make(); g.updateMatrixWorld(true); const parts = { lit: [[], [], []], glow: [[], [], []] }, normal = new THREE.Matrix3(), v = new THREE.Vector3();
    g.traverse((o) => {
      if (!o.isMesh) return; const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = src.attributes.position, n = src.attributes.normal, [P, N, K] = parts[o.material.emissiveIntensity > 0.25 ? 'glow' : 'lit'], c = o.material.color; normal.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(normal).normalize(); N.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); }
    });
    baked.set(id, Object.entries(parts).filter(([, [P]]) => P.length).map(([k, [P, N, K]]) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return [b, k === 'lit' ? lit : glow]; }));
  }
  const out = new THREE.Group(); for (const [b, m] of baked.get(id)) { const mesh = new THREE.Mesh(b, m); mesh.castShadow = m === lit; mesh.receiveShadow = m === lit; out.add(mesh); } return out;
}
export const structure = (kind, level = 1) => bake(`${kind}${level}`, () => raw(kind, level));
function raw(kind, level) {
  const g = new THREE.Group();
  if (kind === 'wall') { const h = [0.7, 0.9, 1.1][level - 1]; add(g, box(0.98, h, 0.98), mat(['#d9cdb4', '#c2b7a8', '#9d95a3'][level - 1]), 0, h / 2, 0); for (const [x, z] of [[-0.33, -0.33], [0.33, -0.33], [-0.33, 0.33], [0.33, 0.33]]) add(g, box(0.28, 0.2, 0.28), mat(['#e8dcc4', '#d6cbbb', '#b3abb8'][level - 1]), x, h + 0.1, z); return g; }
  add(g, box(0.94, 0.16, 0.94), mat(C.stone), 0, 0.08, 0); TOWER[kind](g);
  for (let i = 1; i < level; i++) add(g, ring(0.52, 0.045), mat(C.gold, 0.4), 0, 0.14 + i * 0.14, 0, Math.PI / 2);
  return g;
}
export const rubble = () => bake('rubble', rawRubble);
function rawRubble() { const g = new THREE.Group(); for (const [x, z, s, a] of [[-0.2, -0.1, 0.34, 0.4], [0.22, 0.12, 0.28, 1.1], [0.02, 0.28, 0.2, 2], [0.18, -0.26, 0.22, 0.2]]) add(g, box(s, s * 0.7, s), mat('#8b8078'), x, s * 0.3, z, 0.3, a, 0.2); return g; }

const soldier = (g, body, s = 1) => { add(g, cyl(0.13 * s, 0.17 * s, 0.38 * s, 8), mat(body), 0, 0.3 * s, 0); add(g, ball(0.12 * s), mat(C.skin), 0, 0.6 * s, 0); };
const ENEMY = {
  infantry(g) { soldier(g, '#8c4a8f'); add(g, cyl(0.17, 0.17, 0.05), mat(C.bronze), 0.15, 0.34, 0.08, 0, 0, Math.PI / 2); add(g, cone(0.1, 0.14), mat(C.bronze), 0, 0.72, 0); },
  fast(g) { add(g, cone(0.15, 0.5, 6), mat('#e9803a'), 0, 0.32, 0, 0, 0, -0.5); add(g, ball(0.1), mat(C.skin), 0.18, 0.55, 0); add(g, box(0.3, 0.03, 0.4), mat('#ffd9a8'), -0.16, 0.42, 0, 0, 0, 0.5); },
  heavy(g) { soldier(g, '#5b5f7d', 1.7); add(g, box(0.5, 0.2, 0.5), mat('#3f4260'), 0, 0.72, 0); add(g, box(0.1, 0.62, 0.5), mat(C.bronze), 0.36, 0.45, 0); add(g, cone(0.07, 0.2), mat(C.marble), 0, 1.24, 0.14); add(g, cone(0.07, 0.2), mat(C.marble), 0, 1.24, -0.14); },
  siege(g) { add(g, box(0.75, 0.2, 0.5), mat(C.wood), 0, 0.3, 0); for (const x of [-0.25, 0.25]) for (const z of [-0.28, 0.28]) add(g, cyl(0.15, 0.15, 0.07), mat(C.dark), x, 0.16, z, Math.PI / 2); add(g, cyl(0.11, 0.11, 1.1), mat('#6b4526'), 0.12, 0.6, 0, 0, 0, Math.PI / 2); add(g, ball(0.18), mat('#9aa0a8'), 0.7, 0.6, 0); add(g, box(0.5, 0.06, 0.6), mat('#7a3f3a'), -0.05, 0.9, 0); },
  atlas(g) {
    for (const z of [-0.24, 0.24]) add(g, cyl(0.17, 0.2, 0.7), mat('#7d6a9c'), 0, 0.35, z);
    add(g, cyl(0.5, 0.34, 0.9, 8), mat('#8f7bb3'), 0, 1.1, 0); add(g, ball(0.26), mat('#a58fc7'), 0.12, 1.68, 0); for (const z of [-0.5, 0.5]) add(g, cyl(0.12, 0.14, 0.8), mat('#8f7bb3'), 0, 1.75, z * 1.1, z > 0 ? 0.25 : -0.25);
    const sky = add(g, ball(0.75), mat('#4f7fd1', 0.35), 0, 2.75, 0); sky.name = 'sky'; const band = add(sky, ring(0.78, 0.04), mat(C.gold, 0.5), 0, 0, 0, 1.1, 0.4); band.castShadow = false;
  },
  harpy(g) { // The scene lifts her into the air, so she is modelled just above the ground.
    add(g, cyl(0.13, 0.07, 0.3, 8), mat('#5e7f80'), 0, 0.27, 0, 0, 0, -0.25); add(g, ball(0.11), mat('#eaded2'), 0.08, 0.5, 0); add(g, cone(0.1, 0.2, 6), mat('#6e6257'), 0.02, 0.6, 0, 0, 0, 0.6); add(g, cone(0.09, 0.34, 4), mat('#6e6257'), -0.22, 0.2, 0, 0, 0, Math.PI / 2 + 0.3);
    for (const d of [-1, 1]) { add(g, box(0.28, 0.04, 0.34), mat('#5e7f80'), -0.02, 0.38, d * 0.27, -d * 0.25); add(g, box(0.18, 0.035, 0.28), mat('#6e6257'), -0.06, 0.47, d * 0.55, -d * 0.35); add(g, cyl(0.02, 0.02, 0.14), mat(C.gold), 0.02, 0.07, d * 0.06); }
  },
  menoetius(g) {
    for (const z of [-0.18, 0.18]) add(g, cyl(0.12, 0.15, 0.5), mat('#4a1f24'), 0, 0.25, z); add(g, cyl(0.38, 0.25, 0.7, 8), mat('#7a2a2c'), 0, 0.85, 0); add(g, ball(0.22), mat(C.skin), 0.08, 1.36, 0);
    for (const [x, y, z, h] of [[0, 1.66, 0, 0.36], [-0.12, 1.58, 0.12, 0.28], [-0.12, 1.58, -0.12, 0.28], [-0.2, 1.46, 0, 0.3]]) add(g, cone(0.1, h, 6), mat('#ff8a2a', 0.8), x, y, z, 0, 0, 0.3);
    for (const d of [-1, 1]) { add(g, cyl(0.1, 0.12, 0.62), mat('#7a2a2c'), 0.06, 0.82, d * 0.48, -d * 0.2); add(g, cone(0.09, 0.32, 6), mat('#3b2f3f'), 0, 1.34, d * 0.38, d * 0.5); add(g, cone(0.05, 0.24, 5), mat(C.marble), 0.14, 1.56, d * 0.17, d * 0.6); }
  },
  ker(g) { // A flyer like the harpy: dark, clawed and ragged.
    add(g, cone(0.17, 0.55, 6), mat('#3a1520'), 0, 0.32, 0, 0, 0, Math.PI - 0.35); add(g, ball(0.11), mat('#cfc4bd'), 0.12, 0.62, 0); add(g, cone(0.12, 0.22, 6), mat('#1f1420'), 0.05, 0.73, 0, 0, 0, 0.7); for (const d of [-1, 1]) { add(g, ball(0.03), mat('#ff3b2a', 0.9), 0.21, 0.65, d * 0.05); add(g, cone(0.16, 0.62, 3), mat('#6b1a26'), -0.08, 0.52, d * 0.36, d * 1.25); add(g, cone(0.035, 0.2, 5), mat('#e8dfd2'), 0.2, 0.36, d * 0.15, 0, 0, -Math.PI / 2 - 0.4); }
  },
  empousa(g) { // One leg of bronze, and a face like fire.
    add(g, cyl(0.045, 0.06, 0.34, 8), mat(C.bronze), 0, 0.17, 0.08); add(g, cyl(0.045, 0.05, 0.34, 8), mat('#6d5a4a'), 0, 0.17, -0.08); add(g, cone(0.22, 0.5, 8), mat('#6a4c93'), 0, 0.52, 0); add(g, ball(0.12), mat('#ff9a3a', 0.8), 0.03, 0.86, 0); for (const [z, h] of [[-0.08, 0.2], [0, 0.3], [0.08, 0.2]]) add(g, cone(0.05, h, 5), mat('#ffc23a', 0.8), -0.03, 1.02, z, 0, 0, 0.25);
  },
  karkinos(g) { // A low shell, six legs and two big claws in front.
    add(g, ball(0.3), mat('#c4552f'), -0.04, 0.3, 0).scale.set(1.05, 0.55, 1.25); add(g, ball(0.2), mat('#dd7a48'), -0.06, 0.4, 0).scale.set(1, 0.6, 1.2);
    for (const d of [-1, 1]) { for (const x of [-0.24, -0.06, 0.12]) add(g, cyl(0.03, 0.02, 0.36, 6), mat('#8f3a20'), x, 0.17, d * 0.42, d * 0.9); add(g, cyl(0.05, 0.05, 0.3, 6), mat('#8f3a20'), 0.27, 0.34, d * 0.27, 0, d * 0.5, Math.PI / 2); add(g, ball(0.13), mat('#e0683a'), 0.46, 0.38, d * 0.3).scale.set(1.25, 0.8, 0.9); add(g, cone(0.06, 0.24, 5), mat('#f0e2cf'), 0.62, 0.43, d * 0.25, 0, 0, -Math.PI / 2); add(g, cone(0.05, 0.2, 5), mat('#f0e2cf'), 0.6, 0.33, d * 0.34, 0, 0, -Math.PI / 2); add(g, cyl(0.015, 0.015, 0.14, 5), mat(C.dark), 0.16, 0.52, d * 0.09); add(g, ball(0.04), mat('#1f1420'), 0.16, 0.6, d * 0.09); }
  },
  wind(g) { // A flyer: a grey gust with a face and two curls of cloud.
    add(g, cone(0.2, 0.7, 8), mat('#8fa3b5'), -0.16, 0.4, 0, 0, 0, Math.PI / 2 + 0.25); add(g, ball(0.17), mat('#dfe9f0'), 0.16, 0.48, 0); add(g, ring(0.24, 0.05), mat('#b9cbd8'), -0.12, 0.42, 0, 0, Math.PI / 2); add(g, ring(0.16, 0.04), mat('#cddbe4'), -0.34, 0.36, 0, 0, Math.PI / 2); for (const d of [-1, 1]) { add(g, ball(0.03), mat('#33445a'), 0.31, 0.52, d * 0.07); add(g, box(0.34, 0.035, 0.16), mat('#cddbe4'), -0.12, 0.58, d * 0.28, d * 0.4, d * 0.5); }
  },
  hydra(g) { // A low body and five necks.
    add(g, ball(0.42), mat('#2f7a62'), -0.14, 0.4, 0).scale.set(1.2, 0.75, 1); add(g, cone(0.17, 0.75, 7), mat('#2f7a62'), -0.78, 0.26, 0, 0, 0, Math.PI / 2 + 0.25); for (const x of [-0.35, 0.15]) for (const d of [-1, 1]) add(g, cyl(0.09, 0.11, 0.3), mat('#245c4a'), x, 0.15, d * 0.3);
    for (let i = -2; i <= 2; i++) { const h = 1.3 - Math.abs(i) * 0.17; add(g, cyl(0.06, 0.09, h - 0.4, 7), mat('#3f9a7c'), 0.24, 0.28 + h / 2, i * 0.15, i * 0.18, 0, -0.25); add(g, ball(0.11), mat('#57b893'), 0.4, h, i * 0.24).scale.set(1.5, 0.85, 0.9); add(g, ball(0.03), mat('#ffd35a', 0.9), 0.5, h + 0.06, i * 0.24); }
  },
  head(g) { add(g, cyl(0.07, 0.1, 0.5, 7), mat('#3f9a7c'), -0.18, 0.14, 0, 0, 0, Math.PI / 2 - 0.25); add(g, cyl(0.065, 0.08, 0.3, 7), mat('#3f9a7c'), 0.08, 0.28, 0, 0, 0, -0.35); add(g, ball(0.14), mat('#57b893'), 0.2, 0.46, 0).scale.set(1.5, 0.85, 0.9); for (const d of [-1, 1]) add(g, ball(0.035), mat('#ffd35a', 0.9), 0.32, 0.52, d * 0.07); },
  delphyne(g) { // Half maiden, half dragon. The bolt she guards is the thing to look at.
    for (let i = 0; i < 5; i++) add(g, ball(0.34 - i * 0.05), mat(i % 2 ? '#8a5fa8' : '#744b92'), -0.3 - i * 0.24, 0.3 - i * 0.03, Math.sin(i * 1.3) * 0.2); add(g, cyl(0.2, 0.34, 0.7, 10), mat('#744b92'), 0, 0.6, 0); add(g, cyl(0.2, 0.16, 0.42, 10), mat('#d9b08f'), 0.04, 1.14, 0); add(g, ball(0.18), mat('#d9b08f'), 0.07, 1.52, 0); add(g, cone(0.25, 0.55, 8), mat('#40264f'), -0.05, 1.46, 0, 0, 0, 0.25);
    for (const d of [-1, 1]) { add(g, cone(0.3, 0.95, 3), mat('#553267'), -0.25, 1.25, d * 0.48, d * 1.05, 0, 0.3); add(g, cyl(0.05, 0.06, 0.55), mat('#d9b08f'), 0.28, 1.2, d * 0.2, 0, d * 0.3, 1.25); } const b = spark(); b.scale.setScalar(0.85); b.position.set(0.62, 1.4, 0); g.add(b);
  },
  typhon(g) { // Serpents for legs, wings, a hundred heads on his shoulders, and fire in his eyes.
    for (const d of [-1, 1]) for (let i = 0; i < 5; i++) add(g, ball(0.34 - i * 0.045), mat(i % 2 ? '#4b6b52' : '#3a5543'), 0.1 - i * 0.24, 0.32 - i * 0.03, d * (0.3 + Math.sin(i * 0.9) * 0.3)); add(g, cyl(0.52, 0.42, 0.55, 10), mat('#3a5543'), 0, 0.85, 0); add(g, cyl(0.64, 0.46, 0.85, 10), mat('#4a3f57'), 0, 1.5, 0); add(g, ball(0.3), mat('#6b5a78'), 0.1, 2.2, 0); add(g, cone(0.24, 0.5, 8), mat('#d8d3c6'), 0.24, 1.94, 0, 0, 0, -2.6);
    for (let i = 0; i < 5; i++) add(g, cone(0.1, 0.44, 5), mat('#ff6a2a', 0.8), -0.06, 2.5 - Math.abs(i - 2) * 0.07, (i - 2) * 0.13, (i - 2) * 0.3, 0, 0.35); for (const d of [-1, 1]) {
      add(g, ball(0.055), mat('#ff3b1f', 0.9), 0.36, 2.26, d * 0.11); add(g, cone(0.62, 1.7, 3), mat('#2c2338'), -0.5, 1.9, d * 0.95, d * 1.0, 0, 0.35); add(g, cyl(0.13, 0.15, 0.85), mat('#4a3f57'), 0.3, 1.5, d * 0.66, 0, d * 0.25, 1.15); add(g, ball(0.16), mat('#6b5a78'), 0.72, 1.62, d * 0.58);
      for (let i = 0; i < 3; i++) { add(g, cyl(0.045, 0.06, 0.5, 6), mat('#4b6b52'), 0.1 - i * 0.16, 2.08 + i * 0.05, d * (0.5 + i * 0.12), d * 0.35, 0, -0.3); add(g, ball(0.085), mat('#6f9a72'), 0.2 - i * 0.16, 2.36 + i * 0.05, d * (0.6 + i * 0.12)).scale.set(1.5, 0.85, 0.9); } }
  },
  kampe(g) { // Half woman, half serpent: a coiled body, a scorpion's tail, and the keys of Tartarus.
    add(g, ring(0.42, 0.2), mat('#3f5a4d'), -0.05, 0.2, 0, Math.PI / 2); add(g, ring(0.3, 0.17), mat('#4f7060'), 0, 0.46, 0, Math.PI / 2); add(g, cyl(0.2, 0.3, 0.55, 10), mat('#4f7060'), 0.05, 0.8, 0); add(g, cone(0.3, 0.62, 8), mat('#6b4a63'), 0.06, 1.25, 0, Math.PI); add(g, ball(0.19), mat('#cdb89f'), 0.1, 1.68, 0);
    for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5; add(g, cone(0.045, 0.32, 5), mat('#2f4a3e'), 0.02 - Math.cos(a) * 0.06, 1.84 + Math.cos(a) * 0.07, Math.sin(a) * 0.2, a * 0.9, 0, 0.35); } // snakes for hair
    for (const d of [-1, 1]) { add(g, cyl(0.06, 0.07, 0.55), mat('#cdb89f'), 0.2, 1.3, d * 0.34, d * 0.3, 0, 0.9); add(g, ball(0.03), mat('#ffd35a', 0.9), 0.27, 1.71, d * 0.07); add(g, cone(0.24, 0.8, 3), mat('#2b2233'), -0.25, 1.35, d * 0.42, d * 1.05, 0, 0.25); }
    for (let i = 0; i < 5; i++) add(g, ball(0.13 - i * 0.012), mat('#2b2233'), -0.55 - Math.sin(i * 0.55) * 0.22, 0.4 + i * 0.28, 0); add(g, cone(0.08, 0.34, 6), mat('#ff5a36', 0.5), -0.42, 1.72, 0, 0, 0, -1.9); add(g, ring(0.13, 0.025), mat(C.gold, 0.4), 0.42, 1.02, 0.42, 0.4); for (const d of [-0.06, 0.06]) add(g, box(0.03, 0.2, 0.03), mat(C.gold, 0.4), 0.42, 0.82, 0.42 + d, d * 3);
  },
  cronus(g) { // A heavy robed king with a great belly, a wide mouth and the sickle.
    for (const z of [-0.24, 0.24]) add(g, cyl(0.17, 0.2, 0.55), mat('#4a4636'), 0, 0.275, z); add(g, cyl(0.42, 0.6, 1.0, 12), mat('#56633f'), 0, 0.85, 0); add(g, cyl(0.5, 0.44, 0.4, 12), mat('#47533a'), -0.02, 1.5, 0); for (const d of [-1, 1]) add(g, ball(0.2), mat('#3b452f'), -0.02, 1.66, d * 0.46);
    const belly = new THREE.Group(); belly.name = 'belly'; belly.position.set(0.2, 0.95, 0); add(belly, ball(0.42), mat('#8a7a55'), 0, 0, 0); g.add(belly); add(g, cyl(0.5, 0.5, 0.08, 14), mat(C.gold, 0.15), 0.02, 1.32, 0);
    add(g, ball(0.34), mat('#b98f6c'), 0.06, 2.05, 0); add(g, cyl(0.3, 0.33, 0.16, 8), mat(C.gold, 0.25), 0.02, 2.33, 0); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; add(g, cone(0.06, 0.2, 4), mat(C.gold, 0.25), 0.02 + Math.cos(a) * 0.27, 2.48, Math.sin(a) * 0.27); } for (const d of [-1, 1]) add(g, ball(0.045), mat('#ffb52e', 0.9), 0.35, 2.15, d * 0.12);
    add(g, ball(0.2), mat('#2a0f12'), 0.24, 1.94, 0).scale.set(0.9, 0.8, 1.1); const jaw = new THREE.Group(); jaw.name = 'jaw'; jaw.position.set(0.08, 1.9, 0); add(jaw, box(0.34, 0.12, 0.42), mat('#b98f6c'), 0.2, -0.05, 0); add(jaw, cone(0.27, 0.62, 8), mat('#d8d3c6'), 0.2, -0.36, 0, Math.PI, 0, 0.2); for (const z of [-0.13, -0.04, 0.05, 0.14]) add(jaw, cone(0.03, 0.09, 4), mat('#fff6e2'), 0.34, 0.05, z); g.add(jaw);
    for (const d of [-1, 1]) add(g, cyl(0.12, 0.13, 0.75), mat('#56633f'), 0.14, 1.36, d * 0.6, 0, 0, 0.7); add(g, cyl(0.035, 0.035, 0.8), mat(C.wood), 0.44, 1.2, 0.68, 0, 0, -0.5); add(g, geo('sickle', () => new THREE.TorusGeometry(0.36, 0.045, 6, 18, Math.PI * 1.15)), mat('#dfe5ea', 0.15), 0.72, 1.86, 0.68, 0, 0, -0.9);
  },
  hyperion(g) {
    for (const z of [-0.2, 0.2]) add(g, cyl(0.14, 0.17, 0.75), mat('#c98f3a'), 0, 0.375, z); add(g, cone(0.52, 1.1, 10), mat('#f4e6c8'), 0, 1.0, 0); add(g, cyl(0.4, 0.3, 0.6, 8), mat('#e8c47a'), 0, 1.4, 0); add(g, ball(0.25), mat(C.skin), 0.04, 1.92, 0); add(g, cone(0.17, 0.3, 8), mat('#fff1c9'), 0.16, 1.74, 0, 0, 0, -2.6);
    for (const d of [-1, 1]) { add(g, ball(0.18), mat(C.gold, 0.2), 0, 1.62, d * 0.42); add(g, cyl(0.1, 0.11, 0.62), mat('#e8c47a'), 0.16, 1.5, d * 0.56, 0, 0, 1.1); }
    const sun = new THREE.Group(), moon = new THREE.Group(); sun.name = 'sun'; moon.name = 'moon'; for (const p of [sun, moon]) { p.position.set(-0.3, 2.2, 0); g.add(p); } // what stands behind his head changes with the sky
    add(sun, cyl(0.5, 0.5, 0.06, 24), mat('#ffb52e', 0.9), 0, 0, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; add(sun, cone(0.08, 0.34, 4), mat('#ffd35a', 0.9), 0, Math.cos(a) * 0.7, Math.sin(a) * 0.7, a); }
    add(moon, geo('crescent', () => { const s = new THREE.Shape(); s.absarc(0, 0, 0.6, -2.1, 2.1, false); s.absarc(-0.28, 0, 0.6, 1.72, -1.72, true); return new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 20 }).rotateY(Math.PI / 2); }), mat('#e6ecff', 0.8), 0, 0, 0);
  },
  iapetus(g) {
    for (const z of [-0.24, 0.24]) { add(g, cyl(0.16, 0.18, 0.75), mat('#7d3b24'), 0, 0.375, z); add(g, box(0.28, 0.3, 0.3), mat(C.bronze), 0.08, 0.3, z); }
    add(g, cyl(0.46, 0.32, 0.85, 8), mat('#9c4326'), 0, 1.18, 0); add(g, box(0.16, 0.5, 0.5), mat(C.bronze), 0.34, 1.25, 0); add(g, cyl(0.36, 0.42, 0.22, 8), mat('#5c2a1a'), 0, 0.8, 0); add(g, ball(0.24), mat(C.skin), 0.04, 1.8, 0);
    add(g, cyl(0.2, 0.28, 0.24, 10), mat(C.bronze), 0, 1.98, 0); add(g, box(0.56, 0.24, 0.09), mat(C.red, 0.2), -0.05, 2.2, 0);
    for (const d of [-1, 1]) { add(g, ball(0.2), mat(C.bronze), 0, 1.55, d * 0.46); add(g, cyl(0.11, 0.12, 0.6), mat('#9c4326'), 0.1, 1.25, d * 0.55, 0, 0, 0.35); }
    const spear = new THREE.Group(); spear.name = 'spear'; spear.position.set(0.35, 1.12, 0.66); spear.userData.x = 0.35; add(spear, cyl(0.04, 0.04, 2.6), mat(C.wood), 0, 0, 0, 0, 0, -Math.PI / 2); add(spear, cone(0.12, 0.42, 6), mat('#e8d9b0', 0.2), 1.5, 0, 0, 0, 0, -Math.PI / 2); g.add(spear);
  },
};
function spark() { const b = new THREE.Group(); add(b, box(0.16, 0.6, 0.16), mat(C.gold, 0.9), 0.1, 0.42, 0, 0, 0, -0.45); add(b, box(0.42, 0.13, 0.16), mat(C.gold, 0.9), 0, 0.12, 0); add(b, box(0.16, 0.6, 0.16), mat(C.gold, 0.9), -0.1, -0.18, 0, 0, 0, -0.45); return b; } // the lightning as Zeus carries it
export const lightning = () => bake('lightning', spark);
export const claw = () => bake('claw', () => { const g = new THREE.Group(); for (const [x, y, z, r] of [[0, 1.5, 0, 0.7], [0.6, 1.8, 0.2, 0.6], [-0.6, 1.75, -0.2, 0.62], [0.1, 2.3, 0.4, 0.75], [-0.1, 2.3, -0.5, 0.7]]) add(g, ball(r), mat('#59627a'), x, y, z); for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; add(g, cyl(0.12, 0.17, 0.8, 7), mat('#6b7590'), Math.cos(a) * 0.55, 0.85, Math.sin(a) * 0.55, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); add(g, cone(0.11, 0.55, 6), mat('#272b3a'), Math.cos(a) * 0.5, 0.25, Math.sin(a) * 0.5, Math.PI - Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45); } return g; }); // a hand of cloud
export const boulder = () => bake('boulder', () => { const g = new THREE.Group(); add(g, geo('rock', () => new THREE.DodecahedronGeometry(0.5)), mat('#6f6672'), 0, 0, 0, 0.4, 0.8).scale.set(1.9, 1.7, 1.9); add(g, geo('rock', null), mat('#8e8794'), 0.35, 0.45, 0.2, 1, 0.3).scale.setScalar(1); add(g, cone(0.3, 0.5, 6), mat('#eef1f4'), 0, 0.95, 0); return g; });
export const etna = () => bake('etna', () => { const g = new THREE.Group(); add(g, cone(2.6, 2.9, 9), mat('#6f6470'), 0, 1.45, 0); add(g, cyl(0.42, 0.95, 0.7, 9), mat('#8e8794'), 0, 2.35, 0); add(g, cyl(0.34, 0.34, 0.08, 9), mat('#ff6a2a', 0.9), 0, 2.72, 0); for (const a of [0.4, 2.2, 4.1]) add(g, cyl(0.06, 0.13, 1.1, 5), mat('#ff6a2a', 0.9), Math.cos(a) * 1.02, 2.0, Math.sin(a) * 1.02, Math.sin(a) * 0.72, 0, -Math.cos(a) * -0.72); return g; }); // the mountain that lies on him now
const PARTS = new Set(['atlas', 'iapetus', 'hyperion', 'cronus']);
const veils = new Map(); // see-through copies of the shared paint
function faint(body, opacity) { body.traverse((o) => { if (!o.isMesh) return; const k = `${o.material.uuid}${opacity}`; if (!veils.has(k)) { const m = o.material.clone(); m.transparent = true; m.opacity = opacity; veils.set(k, m); } o.material = veils.get(k); }); }
export function enemy(type) {
  const g = new THREE.Group(), make = () => { const b = new THREE.Group(); ENEMY[type](b); return b; }, body = PARTS.has(type) ? make() : bake(type, make); g.add(body); g.body = body; if (type === 'empousa') faint(body, 0.7); if (type === 'hyperion') faint(body, 1); return g; // Atlas keeps his parts: he drops the sky. Iapetus keeps his so that the spear can move, Hyperion's sun gives way to a moon, and Cronus opens his mouth. An Empousa is see-through, as towers hardly see her.
}
const ghostly = new THREE.MeshBasicMaterial({ color: '#7de0b0', transparent: true, opacity: 0.6, depthWrite: false });
export function shade() { const g = bake('infantry', () => { const b = new THREE.Group(); ENEMY.infantry(b); return b; }); for (const m of g.children) { m.material = ghostly; m.castShadow = m.receiveShadow = false; } return g; }

export function temple() {
  const g = new THREE.Group(); [[3, 0.3], [2.7, 0.3], [2.4, 0.3]].forEach(([w, h], i) => add(g, box(w, h, w), mat(C.marble), 0, 0.15 + i * 0.3, 0));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i % 3 === 0 || j % 3 === 0) add(g, cyl(0.12, 0.14, 1.3), mat('#fffaf0'), -0.95 + i * 0.633, 1.55, -0.95 + j * 0.633);
  add(g, box(1.3, 1.25, 1.3), mat('#d9c9a8'), 0, 1.5, 0); add(g, box(2.4, 0.2, 2.4), mat(C.marble), 0, 2.3, 0); add(g, geo('roof', () => { const r = new THREE.CylinderGeometry(1.42, 1.42, 2.5, 3); r.rotateZ(Math.PI / 2); r.rotateX(Math.PI / 2 * 3); return r; }), mat('#c96f4a'), 0, 2.75, 0).scale.set(1, 0.45, 0.98);
  const fire = add(g, ball(0.22), mat(C.gold, 0.9), 0, 3.75, 0); fire.name = 'fire'; return g;
}
export function gate() { const g = new THREE.Group(); for (const z of [-0.75, 0.75]) { add(g, box(0.5, 2, 0.5), mat(C.dark), 0, 1, z); add(g, ball(0.16), mat('#ff5a36', 0.9), 0, 2.2, z); } add(g, box(0.5, 0.35, 2), mat('#54425a'), 0, 1.75, 0); add(g, box(0.2, 1.6, 1), mat('#241c28'), 0, 0.8, 0).name = 'door'; return g; }
export const stone = () => bake('stone', () => { const g = new THREE.Group(); add(g, ball(0.3), mat('#efe6d2'), 0, 0, 0).scale.set(1.2, 0.95, 0.9); for (const a of [-0.5, 0.5]) add(g, ring(0.29, 0.03), mat('#c9b58f'), a * 0.3, 0, 0, 0, Math.PI / 2 + a * 0.6); return g; }); // Rhea's stone, wrapped like a child
export const rock = (seed) => { const g = new THREE.Group(), a = seed * 2.4; add(g, geo('rock', () => new THREE.DodecahedronGeometry(0.5)), mat('#8e8794'), 0, 0.3, 0, a, a * 1.7, 0).scale.set(1, 0.9 + (seed % 3) * 0.2, 1); add(g, geo('rock', null), mat('#a59dab'), 0.2, 0.2, 0.2, a, 0, a).scale.setScalar(0.5); return g; };
