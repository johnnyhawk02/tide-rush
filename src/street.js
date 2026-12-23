// The street: tall, clean, brightly painted buildings that close in on both sides of the boards in the open-air levels, each with
// room for a giant character leaning out over the track, and strings of flags from one side to the other (Version 47).
// Every level has its own row in STREET (src/streets/): colours, roofs, windows, who the giant characters are, and buildings of its own. dressStreet() is called once a
// chunk, after the level's own scenery is in place (populate in scenery.js), and only builds where there is room: a building steps
// further back, or is left out, rather than stand in something that is already there.
import * as THREE from 'three';
import { Builder, makeRng, squareEdges } from './kit.js';
import { CHUNK } from './config.js';
import { STREET } from './streets/index.js';
import { CHARS, ball, dim } from './streets/tools.js';

const PI = Math.PI, W = 8.6, D = 5;      // a building's width along the track, and its depth
const cache = new Map();
const prefab = (name, make) => { if (!cache.has(name)) cache.set(name, make()); return cache.get(name).clone(); };
// Painted a little brighter than the level's light alone would make them: what Robyn sees of the street is mostly its shady side.
const WALL = new THREE.MeshLambertMaterial({ vertexColors: true }); WALL.color.setScalar(1.42);
const WINDOW = new THREE.MeshBasicMaterial({ vertexColors: true }); WINDOW.color.setScalar(1.08);      // (lit windows glow gently: MAT.glow would dazzle at this size)
const FLAG = new THREE.MeshBasicMaterial({ vertexColors: true });

// ---------- a building ----------
// The front faces +z, the middle of its foot is at the origin, W wide and D deep (behind z = 0).
// side is -1 on the left of the track and 1 on the right: the giant characters turn to meet Robyn as she comes.
function building(zone, v, side) {
  return prefab(`street${zone}-${v}-${side}`, () => {
    const T = STREET[zone], b = new Builder(0.86), wall = T.walls[v % T.walls.length], roof = T.roofs[v % T.roofs.length], trim = T.trim;
    const signed = v % 2 === 0, h = signed ? 6.4 + (v % 3) : 10.5 + (v % 3) * 1.7, w = W - 0.5, cz = -D / 2;
    const make = () => {
      b.box(W + 0.3, 3.4, D + 0.6, dim(wall, 0.45), 0, -1.75, cz);      // the footing, down to the water where there is no ground
      b.box(w, h, D, wall, 0, h / 2, cz, 0, 0, 0, { grad: 0.72 });
      for (const s of [-1, 1]) b.box(0.5, h, 0.35, dim(wall, 0.82), s * (w / 2 - 0.25), h / 2, 0.06, 0, 0, 0, { grad: 0.72 });
      b.box(w + 0.5, 0.45, D + 0.5, trim, 0, h - 0.1, cz).box(w + 0.2, 0.28, 0.5, trim, 0, 3.3, 0.1);
      // the shop at the bottom: a wide window, a door and a striped awning
      const lit = !!T.night, glass = lit ? 0xffc45e : 0x3f6f9a, go = { grad: 1, glow: lit, sharp: true };
      b.box(4.3, 1.9, 0.2, trim, -1.3, 1.35, 0.06).box(3.9, 1.55, 0.2, glass, -1.3, 1.35, 0.13, 0, 0, 0, go);
      b.box(1.7, 2.7, 0.2, trim, 2.4, 1.35, 0.06).box(1.3, 2.4, 0.2, roof, 2.4, 1.2, 0.13);
      for (let i = 0; i < 8; i++) b.box(w / 8, 0.12, 1.5, i % 2 ? 0xffffff : roof, -w / 2 + (i + 0.5) * w / 8, 2.95, 0.75, 0.42, 0, 0, { grad: 1, sharp: true });
      // two or three floors of big plain windows (a few of them dark at night)
      const cols = 3, y0 = 4.7, rows = Math.max(1, Math.floor((h - 4.6) / 2.4));
      for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
        const x = (i - 1) * 2.45, y = y0 + r * 2.4, on = !lit || (r * 3 + i + v) % 4 !== 0, gc = lit ? (on ? 0xffcf70 : 0x3a3f70) : 0x4f86b0, g = { grad: 1, glow: lit && on, sharp: true };
        if (T.win === 'round') b.cyl(0.78, 0.78, 0.2, trim, x, y, 0.05, PI / 2, 0, 0, { seg: 12 }).cyl(0.6, 0.6, 0.2, gc, x, y, 0.12, PI / 2, 0, 0, { ...g, seg: 12 });
        else {
          b.box(1.5, 1.6, 0.2, trim, x, y, 0.05).box(1.16, 1.3, 0.2, gc, x, y, 0.12, 0, 0, 0, g);
          if (T.win === 'arch') b.cyl(0.75, 0.75, 0.2, trim, x, y + 0.75, 0.05, PI / 2, 0, 0, { seg: 12 }).cyl(0.58, 0.58, 0.2, gc, x, y + 0.65, 0.12, PI / 2, 0, 0, { ...g, seg: 12 });
          else b.box(1.7, 0.2, 0.42, trim, x, y - 0.85, 0.16);
        }
      }
      // the end wall, which is what Robyn sees first: more windows, and a painted band (on the promenade the far end has them too, because the title screen looks back along the street)
      for (const e of zone === 0 ? [side, -side] : [side]) for (let r = -1; r < rows; r++) for (const z of [-1.5, -3.6]) {
        const y = y0 + r * 2.4 - (r < 0 ? 0.6 : 0), x = e * (w / 2), on = !lit || (r + v + (z < -2 ? 1 : 0)) % 3 !== 0, gc = lit ? (on ? 0xffcf70 : 0x3a3f70) : 0x4f86b0, g = { grad: 1, glow: lit && on, sharp: true };
        if (T.win === 'round') b.cyl(0.74, 0.74, 0.16, trim, x, y, z, 0, 0, PI / 2, { seg: 12 }).cyl(0.56, 0.56, 0.24, gc, x, y, z, 0, 0, PI / 2, { ...g, seg: 12 });
        else { b.box(0.16, 1.6, 1.4, trim, x, y, z).box(0.26, 1.3, 1.06, gc, x, y, z, 0, 0, 0, g); if (T.win === 'arch') b.cyl(0.7, 0.7, 0.16, trim, x, y + 0.75, z, 0, 0, PI / 2, { seg: 12 }).cyl(0.53, 0.53, 0.26, gc, x, y + 0.65, z, 0, 0, PI / 2, { ...g, seg: 12 }); }
      }
      b.box(0.2, 0.28, D, trim, side * w / 2, 3.3, cz).box(0.2, 0.9, D, dim(wall, 0.72), side * w / 2, 0.45, cz);
      if (T.icing) for (let i = 0; i < 6; i++) ball(b, 0.85, T.icing, -w / 2 + (i + 0.5) * w / 6, h - 0.35 - (i % 2) * 0.35, 0.0, 0.95, 1, 0.45);
      const ry = h + 0.1;
      if (signed) {
        // the giant character stands on the roof and leans out towards the track
        const w1 = T.who[(v >> 1) % T.who.length];
        b.cyl(2.5, 2.8, 0.7, roof, 0, ry + 0.3, -1.7, 0, 0, 0, { seg: 12 });
        b.at(side * 0.7, ry + 0.6, -1.3, side * 0.95, () => (typeof w1 === 'function' ? w1(b, side) : CHARS[w1[0]](b, w1[1])), 1.12);
        for (let i = 0; i < 7; i++) b.sph(0.2, 0xffe9a8, -3 + i, h - 0.1, 0.32, 1, 1, 1, { seg: 6, glow: true, grad: 1 });      // bulbs along the edge under the character
      } else if (T.roof === 'gable') b.prism(w + 0.7, 3.4, D + 0.6, roof, 0, ry, cz).cyl(0.7, 0.7, 0.3, trim, 0, ry + 1.2, 0.2, PI / 2, 0, 0, { seg: 10 }).box(0.9, 2.6, 0.9, dim(wall, 0.75), 2.4, ry + 1.8, -3.4);
      else if (T.roof === 'dome') { b.cyl(2.2, 2.3, 0.8, trim, 0, ry + 0.4, cz, 0, 0, 0, { seg: 12 }).dome(2.2, roof, 0, ry + 0.8, cz, 0, 0, 0, 1, 1.15, 1, { seg: 12 }).cone(0.25, 1.5, 0xffc928, 0, ry + 3.9, cz, 0, 0, 0, { seg: 6 }); for (const s of [-1, 1]) b.dome(0.85, roof, s * 3.3, ry, -0.9, 0, 0, 0, 1, 1.2, 1, { seg: 10 }); }
      else if (T.roof === 'spire') for (const [x, k] of [[-2.6, 0.75], [0, 1.2], [2.6, 0.75]]) b.cyl(1.05, 1.05, 1.2 * k, dim(wall, 0.92), x, ry + 0.6 * k, cz, 0, 0, 0, { seg: 8 }).cone(1.4, 3.6 * k, roof, x, ry + 1.2 * k + 1.8 * k, cz, 0, 0, 0, { seg: 8 });
      else if (T.roof === 'step') b.box(w * 0.74, 1.4, D * 0.8, dim(wall, 0.93), 0, ry + 0.7, cz).box(w * 0.46, 1.4, D * 0.6, roof, 0, ry + 2.1, cz).box(w * 0.2, 1.1, D * 0.35, trim, 0, ry + 3.3, cz);
      else b.box(w * 0.5, 1.8, D * 0.6, dim(wall, 0.8), 0, ry + 0.9, cz).box(w * 0.86, 0.3, 0.3, roof, 0, ry + 0.5, 0, 0, 0, 0, { glow: lit, grad: 1 }).box(0.25, 3.4, 0.25, trim, 1.6, ry + 3, cz);
    };
    const own = T.own && (T.ownOnly ? T.own[v % T.own.length] : v % 2 || T.own.length > 3 ? T.own[(T.own.length > 3 ? v : v >> 1) % T.own.length] : null);      // (up to three of its own take every other place; four or more take them all)
    const draw = own ? () => own(b, side) : make;
    if (T.square) squareEdges(draw); else draw();
    const o = b.build({ receive: false, material: WALL });
    o.traverse((m) => { if (m.isMesh && m.material !== WALL) m.material = WINDOW; });
    return o;
  });
}

// ---------- flags across the track ----------
const flagLine = (zone) => prefab('flags' + zone, () => {
  const b = new Builder(1), cols = STREET[zone].flags, X = 7.2, n = 13, y = (x) => 8.3 + 1.7 * (x / X) ** 2;
  for (let i = 0; i < n; i++) {
    const x = -X + (i + 0.5) * 2 * X / n, x0 = -X + i * 2 * X / n, x1 = x0 + 2 * X / n, a = Math.atan2(y(x1) - y(x0), x1 - x0);
    b.box(Math.hypot(x1 - x0, y(x1) - y(x0)), 0.05, 0.05, 0x3a3f58, x, (y(x0) + y(x1)) / 2, 0, 0, 0, a, { sharp: true });
    const c = cols[i % cols.length], yy = y(x);
    b.flat([[[-0.42, 0, 0.02], [0, -1.05, 0.02], [0.42, 0, 0.02]], [[-0.42, 0, -0.02], [0.42, 0, -0.02], [0, -1.05, -0.02]]], c, x, yy, 0, 0, 0, a, { grad: 1 });
  }
  return b.build({ receive: false, material: FLAG });
});

// ---------- finding room ----------
// What is already standing beside the boards: a box for each thing, or for the long pieces (a whole row of shops, a cliff) the
// square metres it covers. Only what stands higher than a kerb counts. Worked out once for each model.
const cells = new WeakMap(), _inv = new THREE.Matrix4(), _m = new THREE.Matrix4(), _box = new THREE.Box3();
function cellsOf(geo) {
  let c = cells.get(geo);
  if (!c) {
    const p = geo.attributes.position, idx = geo.index, set = new Set(), n = idx ? idx.count : p.count, at = (i) => (idx ? idx.getX(i) : i);
    for (let i = 0; i < n; i += 3) {
      const q = [at(i), at(i + 1), at(i + 2)];
      if (Math.max(p.getY(q[0]), p.getY(q[1]), p.getY(q[2])) < 1) continue;
      for (const [u, v] of [[1, 0], [0, 1], [0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.33, 0.33]]) {
        const w = 1 - u - v; set.add(Math.round(p.getX(q[0]) * u + p.getX(q[1]) * v + p.getX(q[2]) * w) * 1000 + Math.round(p.getZ(q[0]) * u + p.getZ(q[1]) * v + p.getZ(q[2]) * w));
      }
    }
    c = [...set].map((k) => { const x = Math.round(k / 1000); return [x, k - x * 1000]; });
    cells.set(geo, c);
  }
  return c;
}
function standing(group) {
  const boxes = [], pts = [];
  group.updateMatrixWorld(true); _inv.copy(group.matrixWorld).invert();
  group.traverse((o) => {
    if (!o.isMesh || !o.geometry.attributes.position || !o.material || o.material.transparent) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    _m.multiplyMatrices(_inv, o.matrixWorld); _box.copy(o.geometry.boundingBox).applyMatrix4(_m);
    if (_box.max.y < 1 || _box.min.y > 16 || (_box.max.x < 5.6 && _box.min.x > -5.6)) return;
    if (_box.max.z - _box.min.z > 14 || _box.max.x - _box.min.x > 14) { const e = _m.elements; for (const [x, z] of cellsOf(o.geometry)) pts.push(e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]); }
    else boxes.push([_box.min.x, _box.max.x, _box.min.z, _box.max.z]);
  });
  return (x0, x1, z0, z1) => {
    for (const b of boxes) if (b[1] > x0 && b[0] < x1 && b[3] > z0 && b[2] < z1) return false;
    for (let i = 0; i < pts.length; i += 2) if (pts[i] > x0 && pts[i] < x1 && pts[i + 1] > z0 && pts[i + 1] < z1) return false;
    return true;
  };
}

export function dressStreet(group, index, zone) {
  const T = STREET[zone]; if (!T) return;
  const rng = makeRng(index * 5077 + 91), free = standing(group), put = (o, x, z, ry = 0, y = 0) => { o.position.set(x, y, z); o.rotation.y = ry; group.add(o); };
  if (T.dress) return T.dress(group, index, put, rng);
  let v = (index * 4) % 8;      // (so that no building stands next to its twin where two chunks meet)
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
    const z = -(k + 0.5) * CHUNK / 4; v = (v + 1) % 8;
    if (rng() > (s < 0 ? T.left : T.right)) continue;
    for (const x of [6.5, 8, 10, 12.5, 15.5]) {
      const a = s * (x - 0.4), c = s * (x + D);
      if (!free(Math.min(a, c), Math.max(a, c), z - W / 2 + 0.2, z + W / 2 - 0.2)) continue;
      put(building(zone, v, s), s * x, z, -s * PI / 2); break;
    }
  }
  if (T.flags) put(flagLine(zone), 0, -20.5);
}
