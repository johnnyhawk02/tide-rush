// Streets and trams for zones 12 to 17 (see index.js for what goes in a row): Spiral Bay, Sky-High Mountain, Rollercoaster World,
// the Glass Tunnel, Chocolate Coast and Moo Town. Each level has three buildings and two giant characters that live nowhere else.
import * as THREE from 'three';
import { Builder, C } from '../kit.js';
import { PLAT_H } from '../config.js';
import { S, dim, hull, wheels } from './tools.js';

const PI = Math.PI, GLASS = 0x3f6f9a, PANE = 0x8fdcf4, INK = 0x22305a, SHARP = { sharp: true }, FLAT = { sharp: true, grad: 1 };

// ---------- shared pieces ----------
// a ball of flat faces, plainer when it is small
const ball = (b, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const g = new THREE.IcosahedronGeometry(r, r > 1.6 ? 2 : 1); g.deleteAttribute('normal'); g.computeVertexNormals(); return b.add(g, c, x, y, z, 0, 0, 0, sx, sy, sz); };
// half a ball bulging out towards +z: eyes, cheeks and windows
const bump = (b, r, c, x, y, z, sy = 1, sz = 1, n = 10) => b.add(new THREE.SphereGeometry(r, n, n >> 1 > 4 ? 4 : n >> 1, 0, PI * 2, 0, PI / 2).rotateX(PI / 2), c, x, y, z, 0, 0, 0, 1, sy, sz, { grad: 1 });
const eyes = (b, x, y, z, r = 0.5, iris = 0x3a2418) => { for (const s of [-1, 1]) { bump(b, r, 0xffffff, s * x, y, z, 1.12, 0.62, 12); bump(b, r * 0.58, iris, s * x * 0.92, y - r * 0.06, z + r * 0.4, 1.12, 0.45, 10); bump(b, r * 0.2, 0xffffff, s * x * 0.92 - r * 0.2, y + r * 0.22, z + r * 0.62, 1, 0.5, 6); } };
const smile = (b, y, z, w = 0.8, c = 0x4a1830) => b.tor(w, 0.1, c, 0, y, z, 0, 0, PI, { arc: PI, seg: 10, tseg: 4 });
const stub = (b, r, len, c, x, y, z) => b.add(new THREE.CapsuleGeometry(r, len, 1, 6), c, x, y, z);
// a rope of colour through a list of points
const rope = (b, pts, r, c, n = pts.length * 2, sides = 5) => b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, sides), c);
// a flat spiral facing +z, r across to its rim, winding out from the middle
const swirl = (b, r, tube, turns, c, x, y, z, dir = 1) => {
  const n = Math.round(turns * 9), pts = [];
  for (let i = 0; i <= n; i++) { const a = i / n * turns * PI * 2, q = r * (0.06 + 0.94 * i / n); pts.push([x + Math.cos(a) * q * dir, y + Math.sin(a) * q, z]); }
  return rope(b, pts, tube, c, n + 4, 4);
};
// a spring standing up from y, h tall
const coil = (b, r0, r1, h, turns, tube, c, x, y, z) => {
  const n = Math.round(turns * 8), pts = [];
  for (let i = 0; i <= n; i++) { const a = i / n * turns * PI * 2, r = r0 + (r1 - r0) * i / n; pts.push([x + Math.cos(a) * r, y + h * i / n, z + Math.sin(a) * r]); }
  return rope(b, pts, tube, c, n + 2, 4);
};
// Work on the end wall that Robyn sees first: inside fn, x runs along the wall (0 is its middle) and +z points out of it.
const onEnd = (b, side, x, fn) => b.at(side * x, 0, -2.5, side * PI / 2, fn);
const win = (b, x, y, z, w, h, trim, glass = GLASS) => b.box(w + 0.36, h + 0.36, 0.2, trim, x, y, z, 0, 0, 0, SHARP).box(w, h, 0.2, glass, x, y, z + 0.08, 0, 0, 0, FLAT);
const port = (b, x, y, z, r, trim, glass = GLASS) => b.cyl(r * 1.32, r * 1.32, 0.2, trim, x, y, z, PI / 2, 0, 0, { seg: 10, sharp: true }).cyl(r, r, 0.2, glass, x, y, z + 0.08, PI / 2, 0, 0, { seg: 10, ...FLAT });
const door = (b, x, z, c, trim) => b.box(1.9, 2.8, 0.2, trim, x, 1.4, z, 0, 0, 0, SHARP).box(1.45, 2.5, 0.2, c, x, 1.25, z + 0.08, 0, 0, 0, SHARP).sph(0.12, C.yellow, x + 0.45, 1.25, z + 0.24, 1, 1, 1, { seg: 6 });
const footing = (b, c, w = 8.6, d = 5.2) => b.box(w, 3.4, d, dim(c, 0.45), 0, -1.75, -2.5, 0, 0, 0, SHARP);
// a striped awning along the front
const awning = (b, w, y, c1, c2 = 0xffffff, n = 6) => { for (let i = 0; i < n; i++) b.box(w / n, 0.14, 1.5, i % 2 ? c2 : c1, -w / 2 + (i + 0.5) * w / n, y, 0.7, 0.42, 0, 0, FLAT); };
// a face for something round: eyes and a smile
const face = (b, x, y, z, k = 1, iris = 0x3a2418) => b.at(x, y, z, 0, () => { eyes(b, 0.68, 0.45, 0, 0.5, iris); smile(b, -0.35, 0.16, 0.5); for (const s of [-1, 1]) bump(b, 0.3, 0xff8fa8, s * 1.25, -0.25, -0.12, 0.65, 0.5, 8); }, k);

// ---------- Spiral Bay ----------
const SPIN = { pink: 0xff5fa8, yellow: 0xffd04a, violet: 0x5a3fc0, orange: 0xff8a3a, cream: 0xfff3dc, green: 0x5cc84a };
// a chameleon with turret eyes and a tail that curls right up behind it
function chameleon(b, side) {
  const c = SPIN.green, d = 0x2f9a4a;
  ball(b, 1.75, c, 0, 2.1, 0, 1.05, 1, 0.95); ball(b, 1.2, 0xd8f07a, 0, 1.4, 0.95, 1, 0.8, 0.7);
  for (const s of [-1, 1]) { b.cone(0.95, 1.1, d, s * 1.15, 3.0, 0.75, 0.9, 0, s * -0.75, { seg: 8 }); b.sph(0.6, 0xffffff, s * 1.3, 3.15, 1.0, 1, 1, 0.8, { seg: 10, grad: 1 }).sph(0.32, INK, s * 1.32, 3.1, 1.42, 1, 1, 0.5, { seg: 8, grad: 1 }); ball(b, 0.55, d, s * 1.15, 0.4, 0.8, 1, 0.6, 1.3); }
  for (let i = 0; i < 4; i++) b.cone(0.42, 1.0, SPIN.orange, 0, 4.0 - i * 0.28, 0.35 - i * 0.55, -0.3 - i * 0.3, 0, 0, { seg: 4 });
  smile(b, 1.85, 1.75, 0.7); swirl(b, 1.65, 0.36, 1.9, d, -side * 2.6, 2.1, -0.9, side);
}
// a woolly ram with two golden spiral horns
function ram(b) {
  for (const [x, y, z, r] of [[0, 3.6, -0.2, 1.3], [-1.2, 2.9, -0.3, 1.1], [1.2, 2.9, -0.3, 1.1], [0, 1.6, -0.4, 1.7]]) ball(b, r, 0xffffff, x, y, z);
  ball(b, 1.35, 0x6a4a5a, 0, 2.3, 0.8, 0.95, 1.1, 0.8); face(b, 0, 2.55, 1.85, 0.82, 0x3a2418);
  for (const s of [-1, 1]) b.at(s * 1.75, 3.0, 0.75, s * 0.35, () => swirl(b, 1.05, 0.3, 1.8, SPIN.yellow, 0, 0, 0, s));
}
// a snail as big as a house, with the front door in its shell
function snailHouse(b, side) {
  const wall = SPIN.pink; footing(b, SPIN.violet);
  b.cap(1.0, 6.0, SPIN.yellow, 0, 0.75, -1.6, 0, 0, PI / 2, { seg: 8 });
  b.at(-side * 0.7, 5.1, -2.3, side * 0.42, () => {
    b.cyl(3.55, 3.55, 2.6, wall, 0, 0, 0, PI / 2, 0, 0, { seg: 18, grad: 0.8, sharp: true }).cyl(2.9, 3.4, 0.7, wall, 0, 0, 1.6, PI / 2, 0, 0, { seg: 18, grad: 0.85, sharp: true });
    swirl(b, 3.0, 0.38, 2.3, SPIN.cream, 0, 0, 2.0, side); port(b, 0, 0, 2.1, 0.75, SPIN.violet, 0xffe08a);
  });
  door(b, -side * 0.6, 0.35, SPIN.violet, SPIN.cream);
  b.cap(0.95, 2.6, SPIN.yellow, side * 3.0, 2.6, -1.3, 0, 0, side * -0.12, { seg: 10 });
  b.at(side * 3.0, 4.9, -1.2, side * 0.9, () => {
    ball(b, 1.45, SPIN.yellow, 0, 0, 0, 1, 0.9, 1); smile(b, -0.05, 1.42, 0.6);
    for (const s of [-1, 1]) { b.cyl(0.18, 0.22, 1.6, SPIN.yellow, s * 0.6, 1.8, 0.2, 0, 0, s * -0.14, { seg: 6 }).sph(0.6, 0xffffff, s * 0.74, 2.9, 0.25, 1, 1, 0.9, { seg: 10, grad: 1 }).sph(0.32, INK, s * 0.74, 2.88, 0.7, 1, 1, 0.5, { seg: 7, grad: 1 }); b.sph(0.26, SPIN.orange, s * 0.95, 0, 1.05, 1, 0.7, 0.5, { seg: 6, grad: 1 }); }
  });
}
// a tower that has been wound up: each floor turned a little further than the one below, under a horn of whipped roof
function twistTower(b, side) {
  footing(b, SPIN.violet); b.box(7.6, 3, 4.6, SPIN.violet, 0, 1.5, -2.5, 0, 0, 0, { grad: 0.75 }).box(8.0, 0.4, 5, SPIN.cream, 0, 3.05, -2.5); door(b, side * 1.8, -0.12, SPIN.orange, SPIN.cream); win(b, -side * 1.5, 1.7, -0.12, 2.6, 1.5, SPIN.cream);
  onEnd(b, side, 3.85, () => win(b, 0, 1.7, 0, 2.6, 1.5, SPIN.cream));
  for (let i = 0; i < 5; i++) b.at(0, 3.25 + i * 1.75, -2.3, side * i * 0.2, () => {
    const c = [SPIN.orange, SPIN.cream][i % 2], k = 4.5 - i * 0.12; b.box(k, 1.75, k, c, 0, 0.87, 0, 0, 0, 0, { grad: 0.85 });
    for (const a of [0, 1, 2, 3]) b.at(0, 0, 0, a * PI / 2, () => { for (const s of [-1, 1]) b.box(0.95, 1.05, 0.1, i % 2 ? SPIN.pink : GLASS, s * 1.0, 0.9, k / 2, 0, 0, 0, FLAT); });
  });
  b.cyl(2.7, 2.9, 0.45, SPIN.pink, 0, 12.15, -2.3, 0, 0, 0, { seg: 14 }).cone(2.3, 4.2, SPIN.violet, 0, 14.4, -2.3, 0, 0, 0, { seg: 14 }); coil(b, 2.35, 0.15, 3.9, 3, 0.26, SPIN.yellow, 0, 12.4, -2.3);
}
// a box of tricks: the lid is up, and a cheerful moon-faced somebody in a curly hat has sprung out
function springBox(b, side) {
  const c = SPIN.yellow; footing(b, c); b.box(7.8, 5.6, 4.8, c, 0, 2.8, -2.5, 0, 0, 0, { grad: 0.75 }).box(8.2, 0.5, 5.1, SPIN.violet, 0, 5.5, -2.5, 0, 0, 0, SHARP).box(8.2, 0.5, 5.1, SPIN.violet, 0, 0.25, -2.5, 0, 0, 0, SHARP);
  for (const x of [-2.3, 2.3]) b.box(2.1, 2.1, 0.16, x * side > 0 ? SPIN.pink : SPIN.orange, x, 3, -0.06, 0, 0, PI / 4, FLAT).box(1.1, 1.1, 0.2, SPIN.cream, x, 3, 0, 0, 0, PI / 4, FLAT);
  door(b, 0, -0.06, SPIN.violet, SPIN.cream); onEnd(b, side, 3.92, () => { b.box(2.7, 2.7, 0.16, SPIN.pink, 0, 2.9, 0, 0, 0, PI / 4, FLAT); swirl(b, 0.85, 0.17, 1.8, SPIN.cream, 0, 2.9, 0.16); });
  b.box(0.4, 4.6, 4.8, SPIN.orange, -side * 4.0, 7.6, -2.5, 0, 0, side * 0.14, SHARP);
  coil(b, 1.6, 1.25, 4.2, 3, 0.3, C.red, 0, 5.6, -2.3);
  b.at(0, 11.4, -2.1, side * 0.85, () => {
    ball(b, 2.1, SPIN.cream, 0, 0, 0, 1, 0.98, 0.95); face(b, 0, 0.1, 1.95, 1.15); b.sph(0.4, C.red, 0, 0.1, 2.1, 1, 1, 1, { seg: 8 });
    b.tor(1.75, 0.36, SPIN.violet, 0, -1.55, 0, PI / 2, 0, 0, { seg: 12, tseg: 5 });
    for (const s of [-1, 1]) { rope(b, [[s * 0.3, 1.5, 0], [s * 1.2, 2.9, 0], [s * 2.4, 3.1, 0], [s * 2.9, 2.1, 0.1]], 0.62, s > 0 ? SPIN.pink : SPIN.violet, 6, 6); b.sph(0.5, SPIN.yellow, s * 2.95, 1.75, 0.1, 1, 1, 1, { seg: 8 }); }
  });
}

// ---------- Sky-High Mountain ----------
const ALP = { red: 0xd83a3a, plaster: 0xfbf0da, wood: 0x7a4a30, pine: 0x1f8f68, snow: 0xffffff, ice: 0xbfe4fa, gold: 0xffc23a };
// a big soft yeti with a mug of something hot
function yeti(b) {
  const f = 0xf4faff, s1 = 0x7ab4ea;
  ball(b, 2.0, f, 0, 1.6, 0, 1.1, 0.95, 0.9); ball(b, 1.65, f, 0, 3.7, 0, 1.1, 1, 0.95); ball(b, 1.25, s1, 0, 3.6, 0.75, 1, 0.82, 0.75); face(b, 0, 3.7, 1.65, 0.8, INK);
  for (const s of [-1, 1]) { b.cone(0.3, 1.0, 0xffd98a, s * 1.15, 5.25, 0, 0, 0, s * -0.4, { seg: 6 }); b.cap(0.55, 1.0, f, s * 1.75, 2.1, 0.9, 1.0, 0, s * 0.5, { seg: 8 }); }
  b.cyl(0.8, 0.7, 1.2, ALP.red, 0, 2.0, 2.0, 0, 0, 0, { seg: 10 }).cyl(0.68, 0.68, 0.1, 0x6a3a22, 0, 2.6, 2.0, 0, 0, 0, { seg: 10 }).sph(0.26, 0xffffff, 0.2, 2.68, 2.1, 1, 0.7, 1, { seg: 6 });
  b.cone(0.62, 1.2, f, 0, 5.4, 0, 0, 0, 0.2, { seg: 6 });
}
// a mountain goat in ski goggles and a scarf
function goat(b) {
  const f = 0xf7efe2;
  ball(b, 1.5, f, 0, 3.0, 0, 0.95, 1.15, 0.9); ball(b, 1.0, 0xffd9c0, 0, 2.2, 1.15, 0.95, 0.75, 0.85); b.sph(0.3, 0x5a3a34, 0, 2.55, 1.98, 1.3, 0.8, 0.6, { seg: 8 }); smile(b, 2.15, 1.98, 0.4);
  b.box(2.5, 1.0, 0.5, ALP.gold, 0, 3.5, 1.2).box(2.15, 0.7, 0.3, 0x2f6fd0, 0, 3.5, 1.4, 0, 0, 0, FLAT).box(0.6, 0.14, 0.1, 0xffffff, -0.55, 3.65, 1.57, 0, 0, 0.6, FLAT).cyl(1.5, 1.5, 0.4, INK, 0, 3.5, 0, 0, 0, 0, { seg: 12, sharp: true });
  for (const s of [-1, 1]) { rope(b, [[s * 0.6, 4.2, 0.2], [s * 1.0, 5.5, -0.1], [s * 1.9, 5.9, -0.5], [s * 2.5, 5.2, -0.8]], 0.3, 0x9a7a5a, 8, 6); ball(b, 0.6, f, s * 1.8, 3.1, 0.1, 1.3, 0.5, 0.6); }
  b.cone(0.5, 1.3, 0xffffff, 0, 1.1, 1.3, PI, 0, 0, { seg: 6 }).tor(1.25, 0.42, ALP.red, 0, 1.35, 0, PI / 2, 0, 0, { seg: 12 }); ball(b, 1.6, f, 0, 0.6, -0.1, 1, 0.7, 0.9);
}
// a steep snowy roof with its gable towards Robyn (the ridge runs along the building)
const snowRoof = (b, y, h, c, over = 0) => { b.at(0, y, -2.5, PI / 2, () => b.prism(5.6 + over, h, 8.5, c, 0, 0, 0)); for (const s of [-1, 1]) { const l = Math.hypot((5.6 + over) / 2, h); b.box(8.6, 0.42, l + 0.15, ALP.snow, 0, y + h / 2 + 0.12, -2.5 + s * (5.6 + over) / 4, s * Math.atan2(h, (5.6 + over) / 2), 0, 0); } };
// a cuckoo clock you could live in
function cuckooClock(b, side) {
  footing(b, ALP.wood); b.box(8.0, 8.6, 4.6, ALP.red, 0, 4.3, -2.5, 0, 0, 0, { grad: 0.75 }).box(8.3, 0.4, 4.9, ALP.plaster, 0, 3.4, -2.5); snowRoof(b, 8.5, 4.4, ALP.red);
  for (const x of [-2.6, 0]) win(b, x * side, 6.2, -0.16, 1.4, 1.8, ALP.plaster); win(b, side * 2.6, 6.2, -0.16, 1.4, 1.8, ALP.plaster); door(b, -side * 2.2, -0.12, ALP.pine, ALP.plaster); win(b, side * 1.4, 1.7, -0.12, 2.8, 1.5, ALP.plaster);
  onEnd(b, side, 4.02, () => {
    b.cyl(1.95, 1.95, 0.3, ALP.gold, 0, 5.9, 0.05, PI / 2, 0, 0, { seg: 18 }).cyl(1.62, 1.62, 0.2, ALP.plaster, 0, 5.9, 0.2, PI / 2, 0, 0, { seg: 18, ...FLAT });
    for (let i = 0; i < 12; i += 3) b.box(0.2, 0.44, 0.1, INK, Math.sin(i * PI / 6) * 1.3, 5.9 + Math.cos(i * PI / 6) * 1.3, 0.34, 0, 0, -i * PI / 6, FLAT);
    b.box(0.2, 1.25, 0.1, INK, 0.28, 6.35, 0.36, 0, 0, -0.55, FLAT).box(0.24, 0.9, 0.1, INK, -0.32, 5.98, 0.38, 0, 0, 1.3, FLAT);
    for (const s of [-1, 1]) { b.cyl(0.05, 0.05, 1.6 + s * 0.4, 0xffe08a, s * 0.8, 2.9, 0.3, 0, 0, 0, { seg: 5 }).cone(0.42, 1.3, ALP.wood, s * 0.8, 1.6 - s * 0.2, 0.35, PI, 0, 0, { seg: 7 }); }
    b.box(1.9, 2.0, 0.2, ALP.plaster, 0, 9.2, 0.08, 0, 0, 0, SHARP).box(1.5, 1.7, 0.2, INK, 0, 9.2, 0.14, 0, 0, 0, FLAT);
  });
  // the cuckoo, out on its perch
  b.box(3.0, 0.24, 1.0, ALP.wood, side * 4.0, 8.35, -2.5); b.at(side * 4.3, 9.45, -2.3, side * 1.2, () => { ball(b, 1.0, 0x2f8fd8, 0, 0, 0, 1, 1.05, 1); b.cone(0.34, 1.1, ALP.gold, 0, -0.05, 1.3, PI / 2, 0, 0, { seg: 5 }); eyes(b, 0.42, 0.3, 0.75, 0.3, INK); for (const s of [-1, 1]) ball(b, 0.5, 0x1f6ab0, s * 1.0, -0.1, -0.1, 0.4, 1, 0.9); b.cone(0.3, 0.8, C.red, 0, 1.2, -0.1, -0.3, 0, 0, { seg: 5 }); });
}
// the cable car station: a great wheel at the top, and a cabin just coming home
function cableStation(b, side) {
  footing(b, ALP.pine); b.box(5.4, 11.6, 4.4, ALP.pine, -side * 1.4, 5.8, -2.6, 0, 0, 0, { grad: 0.75 }).box(8.2, 3.2, 4.8, ALP.plaster, 0, 1.6, -2.5, 0, 0, 0, { grad: 0.85 }).box(8.6, 0.5, 5.2, ALP.snow, 0, 3.4, -2.5);
  for (let r = 0; r < 3; r++) for (const x of [-2.6, -0.2]) win(b, x * side, 5.3 + r * 2.4, -0.4, 1.3, 1.4, ALP.plaster); door(b, side * 2.4, -0.1, ALP.red, 0xffffff); win(b, -side * 1.4, 1.7, -0.1, 3.2, 1.4, ALP.wood);
  onEnd(b, side, 4.12, () => win(b, 0, 1.7, 0, 2.6, 1.4, ALP.wood));
  b.box(6.4, 0.6, 5.0, ALP.snow, -side * 1.4, 11.8, -2.6).box(8.4, 0.7, 0.8, ALP.red, side * 0.1, 12.6, -1.9);
  b.at(side * 1.4, 13.6, -1.4, side * 0.35, () => { b.tor(1.75, 0.3, ALP.gold, 0, 0, 0, 0, 0, 0, { seg: 18 }).cyl(0.45, 0.45, 0.5, ALP.red, 0, 0, 0, PI / 2, 0, 0, { seg: 10 }); for (let i = 0; i < 3; i++) b.box(3.3, 0.24, 0.2, ALP.gold, 0, 0, 0, 0, 0, i * PI / 3, SHARP); });
  // the cabin
  b.cyl(0.14, 0.14, 2.2, INK, side * 2.7, 11.2, -1.9, 0, 0, 0, { seg: 6 });
  b.at(side * 2.7, 6.7, -1.9, side * 0.1, () => { b.box(3.0, 3.3, 3.2, ALP.red, 0, 1.9, 0, 0, 0, 0, { grad: 0.8 }).box(3.2, 0.4, 3.4, 0xffffff, 0, 3.6, 0).box(3.1, 0.3, 3.3, ALP.gold, 0, 1.35, 0); for (const a of [0, side * PI / 2]) b.at(0, 0, 0, a, () => { for (const s of [-1, 1]) b.box(1.1, 1.3, 0.1, PANE, s * 0.68, 2.45, a ? 1.52 : 1.62, 0, 0, 0, FLAT); }); });
}
// a round tower in a bobble hat, scarf and all, looking out for travellers
function hatTower(b, side) {
  footing(b, ALP.gold); const z = -2.4;
  b.cyl(2.65, 2.85, 8.4, ALP.gold, 0, 4.2, z, 0, 0, 0, { seg: 16, grad: 0.78, sharp: true }); for (const s of [-1, 1]) b.box(2.1, 4.4, 3.6, s * side > 0 ? ALP.plaster : ALP.red, s * 3.1, 2.2, z, 0, 0, 0, { grad: 0.8 }).box(2.5, 0.4, 4.0, ALP.snow, s * 3.1, 4.5, z);
  for (const s of [-1, 1]) win(b, s * 3.15, 2.4, z + 1.85, 1.0, 1.5, ALP.wood); door(b, 0, 0.35, ALP.pine, ALP.plaster); onEnd(b, side, 4.18, () => win(b, 0, 2.4, 0, 1.5, 1.5, ALP.wood));
  b.at(0, 6.9, z, side * 0.85, () => face(b, 0, 0, 2.62, 1.45, INK));
  b.tor(2.75, 0.5, ALP.red, 0, 4.9, z, PI / 2, 0, 0, { seg: 14, tseg: 5 }).box(0.95, 2.4, 0.35, ALP.red, side * 1.7, 3.7, 0.35, 0.05, 0, side * 0.12);
  b.cyl(2.95, 2.95, 1.3, 0xffffff, 0, 9.0, z, 0, 0, 0, { seg: 14, sharp: true }).dome(2.75, 0x2f6fd0, 0, 9.5, z, 0, 0, 0, 1, 1.3, 1, { seg: 14, sharp: true }).cyl(2.38, 2.62, 0.7, 0xffffff, 0, 10.9, z, 0, 0, 0, { seg: 16, sharp: true }); ball(b, 1.05, ALP.red, 0, 13.7, z);
}

// ---------- Rollercoaster World ----------
const FAIR = { red: 0xe8344e, gold: 0xffc94a, violet: 0x8a4fd0, teal: 0x18a894, cream: 0xfff3dc, navy: 0x2a3a78 };
// a box of popcorn, pleased with itself
function popcorn(b) {
  const g = new THREE.CylinderGeometry(1.75, 1.3, 3.2, 12, 1); b.add(g, FAIR.cream, 0, 1.6, 0);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; if (Math.cos(a) < 0.4) b.box(0.75, 3.1, 0.12, FAIR.red, Math.sin(a) * 1.5, 1.6, Math.cos(a) * 1.5, 0.12, a, 0, SHARP); }
  for (const s of [-1, 1]) b.box(0.5, 3.15, 0.1, FAIR.red, s * 1.05, 1.6, 1.2, 0.13, s * 0.75, 0, SHARP); face(b, 0, 1.75, 1.6, 0.85);
  for (const [x, y, z, r] of [[-1.2, 3.5, 0.3, 0.75], [0, 3.6, 0.9, 0.85], [1.2, 3.5, 0.2, 0.75], [-0.5, 4.4, 0, 0.85], [0.7, 4.3, -0.2, 0.8], [0.1, 3.7, -0.9, 0.8]]) ball(b, r, 0xfff0b0, x, y, z);
  ball(b, 0.6, 0xffd45a, 0.15, 5.2, 0.1);
}
// the coaster's own dragon, in a guard's cap
function dragon(b) {
  const c = FAIR.teal;
  b.cyl(1.0, 1.5, 2.4, c, 0, 1.1, -0.3, 0, 0, 0, { seg: 10 }); ball(b, 1.55, c, 0, 3.1, 0); ball(b, 1.15, 0x9fe8c8, 0, 2.6, 1.3, 1.1, 0.72, 0.9); smile(b, 2.55, 2.28, 0.6); eyes(b, 0.7, 3.75, 1.1, 0.5, 0x3a2418);
  for (const s of [-1, 1]) { b.sph(0.16, 0x147868, s * 0.4, 3.1, 2.1, 1, 1, 0.6, { seg: 6 }); b.cone(0.3, 1.2, FAIR.gold, s * 1.25, 4.5, -0.2, 0, 0, s * -0.45, { seg: 6 }); b.at(s * 0.75, 1.7, -0.6, s * -0.15, () => b.flat([[[0, 0, 0], [s * 2.0, 2.0, 0], [s * 1.5, 0.2, 0]], [[0, 0, 0], [s * 1.5, 0.2, 0], [s * 2.0, 2.0, 0]], [[0, 0, 0], [s * 1.5, 0.2, 0], [s * 0.9, -0.8, 0]], [[0, 0, 0], [s * 0.9, -0.8, 0], [s * 1.5, 0.2, 0]]], FAIR.gold)); }
  b.cyl(1.0, 1.05, 0.7, FAIR.navy, 0, 4.8, -0.1, 0.05, 0, 0, { seg: 12 }).cyl(1.25, 1.0, 0.25, FAIR.red, 0, 5.2, -0.1, 0.05, 0, 0, { seg: 12 }).box(1.5, 0.14, 0.8, FAIR.navy, 0, 4.5, 0.95, 0.25).sph(0.24, FAIR.gold, 0, 4.85, 0.95, 1, 1, 0.5, { seg: 6 });
}
// the station the coaster loops the loop on top of, with a car of happy riders halfway round
function loopStation(b, side) {
  footing(b, FAIR.red); b.box(8.0, 5.6, 4.6, FAIR.red, 0, 2.8, -2.5, 0, 0, 0, { grad: 0.75 }).box(8.5, 0.5, 5.1, FAIR.cream, 0, 5.7, -2.5); awning(b, 8.2, 3.3, FAIR.gold); door(b, side * 2.4, -0.12, FAIR.navy, FAIR.cream); win(b, -side * 1.2, 1.5, -0.12, 3.6, 1.6, FAIR.cream);
  onEnd(b, side, 4.02, () => { win(b, 0, 1.7, 0, 2.6, 1.6, FAIR.cream); b.cyl(0.95, 0.95, 0.2, FAIR.gold, 0, 4.4, 0.05, PI / 2, 0, 0, { seg: 5, sharp: true }); });
  for (const s of [-1, 1]) b.box(0.5, 4.4, 0.5, FAIR.navy, side * 0.6 + s * 2.2, 7.6, -2.3, 0, 0, s * 0.22);
  b.at(side * 0.6, 9.5, -2.1, side * 0.95, () => {
    for (const z of [-0.55, 0.55]) b.tor(2.95, 0.3, 0xffffff, 0, 0, z, 0, 0, 0, { seg: 22, tseg: 4 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box(0.6, 0.42, 1.7, FAIR.violet, Math.cos(a) * 3.0, Math.sin(a) * 3.0, 0, 0, 0, a, SHARP); }
    for (const [a, c] of [[0.35, FAIR.gold], [0.95, FAIR.teal], [1.55, FAIR.gold]]) { const x = Math.cos(a), y = Math.sin(a); b.box(1.35, 0.85, 1.25, c, x * 2.4, y * 2.4, 0, 0, 0, a - PI / 2); b.sph(0.42, C.skin, x * 1.7, y * 1.7, 0.1, 1, 1, 1, { seg: 8 }).sph(0.46, [C.woodDark, FAIR.red, INK][Math.round(a)], x * 1.86, y * 1.86, -0.08, 1, 1, 1, { seg: 7 }); }
  });
}
// the merry-go-round, two floors of it, under a striped tent top
function carousel(b) {
  const z = -2.0; footing(b, FAIR.violet); b.cyl(3.3, 3.5, 0.9, FAIR.violet, 0, 0.45, z, 0, 0, 0, { seg: 16 }).cyl(1.5, 1.5, 9, FAIR.cream, 0, 5, z, 0, 0, 0, { seg: 10 });
  for (const y of [4.9, 9.0]) b.cyl(3.4, 3.25, 0.8, FAIR.gold, 0, y, z, 0, 0, 0, { seg: 16 });
  for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) {
    const a = i * PI / 3 + f * 0.5 + 0.2, x = Math.sin(a) * 2.5, w = z + Math.cos(a) * 2.5, y = f * 4.1 + 2.5, c = [0xffffff, 0xff8fb8, 0x6ac4f0][i % 3];
    b.cyl(0.1, 0.1, 3.6, FAIR.gold, x, y + 0.2, w, 0, 0, 0, { seg: 5, sharp: true });
    if (Math.cos(a) < -0.6) continue;
    b.at(x, y, w, a + PI / 2, () => { b.box(0.62, 0.72, 1.6, c, 0, 0, 0, 0, 0, 0, SHARP).box(0.45, 1.1, 0.5, c, 0, 0.7, 0.8, 0.5, 0, 0, SHARP).box(0.42, 0.5, 0.9, c, 0, 1.15, 1.15, 0.25, 0, 0, SHARP).box(0.68, 0.25, 0.7, FAIR.red, 0, 0.4, 0, 0, 0, 0, SHARP).box(0.2, 1.0, 0.25, FAIR.navy, 0, 0.95, 0.5, 0.5, 0, 0, SHARP); });
  }
  // the tent top: red and cream slices
  const n = 16, r = 3.6; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, c = (i + 1) / n * PI * 2; b.flat([[[Math.sin(a) * r, 0, Math.cos(a) * r], [Math.sin(c) * r, 0, Math.cos(c) * r], [0, 3.6, 0]]], i % 2 ? FAIR.cream : FAIR.red, 0, 9.4, z, 0, 0, 0, { grad: 0.9 }); }
  b.sph(0.6, FAIR.gold, 0, 13.1, z, 1, 1, 1, { seg: 10 });
}
// the great test-your-strength machine: a tall ladder of lamps, a bell on top, and a mallet leaning by
function bellTower(b, side) {
  footing(b, FAIR.teal); b.box(8.0, 3.4, 4.6, FAIR.teal, 0, 1.7, -2.5, 0, 0, 0, { grad: 0.75 }).box(8.4, 0.45, 5, FAIR.cream, 0, 3.5, -2.5); win(b, -side * 2.2, 1.6, -0.12, 2.4, 1.4, FAIR.cream); door(b, side * 2.4, -0.12, FAIR.red, FAIR.cream);
  onEnd(b, side, 4.02, () => win(b, 0, 1.7, 0, 2.6, 1.5, FAIR.cream));
  b.at(side * 1.0, 3.6, -2.4, side * 0.8, () => {
    b.box(3.4, 9.2, 2.2, FAIR.navy, 0, 4.6, 0, 0, 0, 0, { grad: 0.8 }).box(4.0, 0.6, 2.6, FAIR.gold, 0, 9.3, 0).box(4.0, 0.6, 2.6, FAIR.gold, 0, 0.2, 0);
    for (let i = 0; i < 6; i++) b.box(2.5 - i * 0.12, 1.05, 0.2, [0x4fc86a, 0x4fc86a, 0xffd24a, 0xffd24a, 0xff8a3a, 0xff4f5a][i], 0, 1.25 + i * 1.35, 1.12, 0, 0, 0, FLAT);
    for (const s of [-1, 1]) b.box(0.4, 8.6, 0.5, FAIR.cream, s * 1.6, 4.7, 1.1, 0, 0, 0, SHARP);
    b.cyl(0.9, 1.75, 1.5, C.gold, 0, 10.7, 0, 0, 0, 0, { seg: 14 }).dome(0.92, C.gold, 0, 11.4, 0, 0, 0, 0, 1, 0.8, 1, { seg: 12 }).cyl(1.95, 1.95, 0.35, dim(C.gold, 0.85), 0, 9.95, 0, 0, 0, 0, { seg: 14 }).sph(0.35, FAIR.red, 0, 12.3, 0, 1, 1, 1, { seg: 8 });
  });
  b.at(-side * 2.5, 3.7, -1.9, 0, () => { b.cyl(0.2, 0.2, 5, C.woodLight, 0, 2.4, 0, 0, 0, side * -0.2, { seg: 8 }).cyl(1.05, 1.05, 2.8, FAIR.red, side * 0.5, 5.2, 0, 0, 0, PI / 2 + side * -0.2, { seg: 12 }); for (const s of [-1, 1]) b.cyl(1.15, 1.15, 0.35, FAIR.gold, side * 0.5 + s * 1.2, 5.2 + s * -side * 0.24, 0, 0, 0, PI / 2 + side * -0.2, { seg: 12 }); });
}

// ---------- the Glass Tunnel (outside the glass) ----------
const parts = new Map(), once = (name, make) => { if (!parts.has(name)) { const b = new Builder(0.8); make(b); parts.set(name, b.build({ receive: false })); } return parts.get(name).clone(); };
// a giant clam looking out from under its lid, with its pearl
const clam = () => once('clam', (b) => {
  const c = 0xff7a8a, half = (y, z, tilt, dy) => { const g = new THREE.IcosahedronGeometry(3, 2); g.scale(1, 0.34, 0.85); g.deleteAttribute('normal'); g.computeVertexNormals(); b.add(g, c, 0, y, z, tilt); if (dy > 0) for (let i = -2; i <= 2; i++) b.cap(0.26, 2.6, 0xffb8a8, i * 1.05, y + dy * (0.9 - Math.abs(i) * 0.12), z - 0.3, PI / 2 + tilt, 0, i * 0.12, { seg: 6 }); };
  half(0.6, 0, 0, -1); half(3.3, -1.7, -0.85, 1);
  b.cyl(2.7, 2.7, 0.35, 0xffd8d0, 0, 1.15, 0, 0, 0, 0, { seg: 16 }); b.sph(0.8, 0xffffff, 0, 1.75, 1.7, 1, 1, 1, { seg: 12, grad: 0.9 }); face(b, 0, 2.95, -0.1, 1.3, INK);
});
// a stout little submarine out for a look round
const diver = () => once('diver', (b) => {
  const c = 0xe84a4a; ball(b, 2.4, c, 0, 0, 0, 0.9, 0.85, 1.7); b.cyl(1.1, 1.3, 1.5, 0xffffff, 0, 2.3, 0.2, 0, 0, 0, { seg: 12 }).cyl(1.25, 1.25, 0.3, 0x2f6fd0, 0, 3.1, 0.2, 0, 0, 0, { seg: 12 }); rope(b, [[0, 3, 0.2], [0, 4.4, 0.2], [0, 4.7, 0.5], [0, 4.7, 1.2]], 0.2, 0x2f6fd0, 8, 6);
  for (const s of [-1, 1]) for (const z of [-1.7, 0, 1.7]) b.at(s * (z ? 1.88 : 2.12), 0.35, z, s * PI / 2, () => port(b, 0, 0, 0, 0.55, C.yellow, 0xffe9a8));
  b.sph(1.25, PANE, 0, 0.2, 3.1, 1, 1, 0.9, { seg: 12 }).tor(1.2, 0.2, C.yellow, 0, 0.2, 3.2, 0, 0, 0, { seg: 14 }); for (let i = 0; i < 4; i++) b.box(0.6, 1.5, 0.16, C.yellow, Math.sin(i * PI / 2) * 0.9, Math.cos(i * PI / 2) * 0.9, -4.4, 0, 0.3, -i * PI / 2, SHARP); b.box(0.25, 2.8, 1.4, 0x2f6fd0, 0, 0.2, -3.6);
});
// a puffed-up pufferfish the size of a bus
const puffer = () => once('puffer', (b) => {
  ball(b, 2.5, 0xffb23a, 0, 0, 0); ball(b, 2.3, 0xfff0d0, 0, -0.6, 0.35, 1, 0.85, 1); eyes(b, 1.2, 0.85, 1.95, 0.7, INK); b.tor(0.42, 0.2, 0xff7a8a, 0, -0.35, 2.6, 0, 0, 0, { seg: 10 });
  for (const s of [-1, 1]) { ball(b, 1.0, 0xff7a3a, s * 2.7, -0.1, -0.1, 0.9, 0.6, 0.25); for (const [x, y, z] of [[1.3, 2.1, 0.3], [2.1, 1.3, -0.6], [0.6, 2.4, -0.7], [1.9, -1.4, 0.7]]) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(s * x, y, z).normalize()), e = new THREE.Euler().setFromQuaternion(q); b.cone(0.26, 0.8, 0xff7a3a, s * x * 1.06, y * 1.06, z * 1.06, e.x, e.y, e.z, { seg: 5 }); } }
  ball(b, 1.1, 0xff7a3a, 0, 0.1, -2.8, 0.25, 1, 0.9);
});
function deepDress(group, index, put) {
  const s = index % 2 ? 1 : -1, k = index % 7;
  if (k === 0 || k === 6) return;      // (the road is near the surface there)
  if (k % 3 === 1) put(clam(), s * 9.6, -1.4, -19, -s * 0.7);
  if (k % 3 === 2) put(diver(), -s * 11, -31, s * 0.55, 3.2);
  if (k % 3 === 0) put(puffer(), s * 10.4, -22, -s * 0.6, 3.6);
}

// ---------- Chocolate Coast ----------
const CHOC = { dark: 0x5a2f1c, milk: 0x8a4a28, cream: 0xfff0d8, mint: 0x5accb0, berry: 0xe83a6a, blue: 0x3a7ad8, orange: 0xff8a34 };
// a chocolate rabbit with one ear nibbled and a big ribbon
function chocRabbit(b) {
  const c = CHOC.milk;
  ball(b, 1.7, c, 0, 1.3, 0, 1.05, 0.95, 0.9); ball(b, 1.45, c, 0, 3.2, 0.2, 1.05, 0.95, 0.95); ball(b, 0.75, 0xd89a68, 0, 2.75, 1.4, 1.2, 0.75, 0.7); b.sph(0.24, 0xff8fa8, 0, 3.05, 1.95, 1.2, 0.8, 0.6, { seg: 8 }); eyes(b, 0.62, 3.6, 1.35, 0.42, CHOC.dark); smile(b, 2.75, 1.95, 0.35);
  b.cap(0.45, 1.9, c, -0.75, 5.4, 0, 0, 0, 0.14, { seg: 8 }).cap(0.24, 1.5, 0xd89a68, -0.73, 5.4, 0.3, 0, 0, 0.14, { seg: 6 }).cyl(0.45, 0.45, 1.1, c, 0.75, 4.8, 0, 0, 0, -0.14, { seg: 8 }); for (const x of [0.62, 0.95]) ball(b, 0.3, 0xd89a68, x + 0.05, 5.35, 0.05, 1, 0.5, 1);
  b.tor(1.15, 0.24, CHOC.mint, 0, 2.15, 0.15, PI / 2, 0, 0, { seg: 12 }); for (const s of [-1, 1]) b.cone(0.62, 1.2, CHOC.mint, s * 0.75, 2.05, 1.45, 0, 0, s * PI / 2, { seg: 5 }); b.sph(0.32, CHOC.berry, 0, 2.05, 1.6, 1, 1, 1, { seg: 8 });
}
// a strawberry that has been for a dip
function dippedBerry(b) {
  const c = CHOC.berry;
  ball(b, 2.0, c, 0, 2.65, 0, 1.05, 0.9, 0.95); ball(b, 1.8, CHOC.dark, 0, 1.25, 0, 1.04, 0.85, 0.99); for (let i = 0; i < 7; i++) { const a = (i + 0.5) * PI * 2 / 7; ball(b, 0.62, CHOC.dark, Math.sin(a) * 1.6, 1.75 + (i % 2) * 0.15, Math.cos(a) * 1.45, 1, 1, 0.8); }
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; ball(b, 0.7, 0x3fa84a, Math.sin(a) * 0.95, 4.35, Math.cos(a) * 0.95, 0.9, 0.3, 0.9); } b.cyl(0.16, 0.22, 1, 0x2f8a3a, 0, 4.8, 0, 0, 0, 0.2, { seg: 6 });
  eyes(b, 0.7, 3.35, 1.55, 0.48, CHOC.dark); smile(b, 2.7, 1.88, 0.45);
}
// a giant mug of cocoa: marshmallows in the top, a face on the side, and windows all round
function cocoaMug(b, side) {
  const z = -2.2, c = CHOC.blue; footing(b, c); b.cyl(3.5, 3.7, 0.8, CHOC.cream, 0, 0.4, z, 0, 0, 0, { seg: 16, sharp: true }).cyl(3.3, 2.9, 8.4, c, 0, 4.8, z, 0, 0, 0, { seg: 18, grad: 0.78, sharp: true }).cyl(3.45, 3.45, 0.5, CHOC.cream, 0, 8.9, z, 0, 0, 0, { seg: 16, sharp: true }).cyl(3.0, 3.0, 0.3, CHOC.milk, 0, 9.15, z, 0, 0, 0, { seg: 16, sharp: true });
  b.tor(1.5, 0.45, c, -side * 2.9, 5.0, z, 0, 0, side * PI / 2, { seg: 8, arc: PI, tseg: 6 });
  door(b, 0, 0.62, CHOC.dark, CHOC.cream); b.at(0, 6.3, z, side * 0.85, () => face(b, 0, 0, 3.0, 1.5, CHOC.dark)); for (const a of [-0.55, side * 1.9]) b.at(0, 0, z, a, () => port(b, 0, 3.3, 2.98, 0.6, CHOC.cream));
  for (const [x, y, w, a, k] of [[-1.3, 9.7, 0.4, 0.3, 0xffffff], [1.1, 9.8, 0.9, -0.4, 0xffb8cc], [0.3, 9.7, -1.1, 0.1, 0xffffff], [0, 11, 0, 0.5, 0xffffff]]) b.cyl(0.95, 0.95, 1.35, k, x, y, z + w, a, 0, a * 0.8, { seg: 9 });
  b.cyl(0.42, 0.42, 5.4, CHOC.cream, -side * 1.7, 11.3, z - 0.6, 0, 0, side * 0.32, { seg: 8 }); for (let i = 0; i < 4; i++) b.cyl(0.46, 0.46, 0.5, CHOC.berry, -side * (1.45 + i * 0.37), 10.5 + i * 1.1, z - 0.6, 0, 0, side * 0.32, { seg: 8, sharp: true });
}
// a chocolate bar standing on end, half out of its wrapper
function barTower(b, side) {
  footing(b, CHOC.orange); const w = 6.6, d = 3.4, z = -2.4;
  b.box(w, 13, d, CHOC.milk, 0, 6.5, z, 0, 0, 0, { grad: 0.85 });
  const sq = (x, y, zz, k) => b.box(k, 1.75, 0.5, CHOC.milk, x, y, zz, 0, 0, 0).box(k * 0.66, 1.1, 0.12, 0xa8623a, x, y, zz + 0.24, 0, 0, 0, FLAT);
  for (let r = 0; r < 3; r++) { for (const x of [-2.15, 0, 2.15]) sq(x, 7.95 + r * 2.05, z + d / 2 + 0.1, 1.85); onEnd(b, side, w / 2 + 0.1, () => { for (const s of [-1, 1]) sq(s * 0.85 + 0.1 * side, 7.95 + r * 2.05, 0, 1.5); }); }
  b.box(7.4, 6.0, 4.2, CHOC.orange, 0, 3.0, z, 0, 0, 0, { grad: 0.8 }).box(7.6, 0.7, 4.4, CHOC.cream, 0, 4.6, z);
  // the foil, peeled back in points
  for (let i = 0; i < 4; i++) b.cone(1.15, 2.0, 0xe8f0fa, -2.75 + i * 1.83, 6.5, z + 2.1, 0.4, PI / 4, 0, { seg: 4 }); onEnd(b, side, 3.7, () => { for (const s of [-1, 1]) b.cone(1.15, 2.0, 0xe8f0fa, s * 1.0, 6.5, 0, 0.4, PI / 4, 0, { seg: 4 }); });
  door(b, side * 2.0, -0.2, CHOC.berry, CHOC.cream); win(b, -side * 1.3, 2.0, -0.2, 2.8, 1.6, CHOC.cream); onEnd(b, side, 3.72, () => port(b, 0, 2.3, 0.02, 0.95, CHOC.cream));
}
// a layer cake three storeys high, with icing running down and a cherry on top
function cakeHouse(b, side) {
  const z = -2.4; footing(b, CHOC.berry);
  b.box(8.2, 4.2, 4.8, CHOC.berry, 0, 2.1, z, 0, 0, 0, { grad: 0.78 }).box(6.4, 3.4, 4.0, CHOC.cream, 0, 5.8, z, 0, 0, 0, { grad: 0.85 }).box(4.4, 3.0, 3.2, CHOC.mint, 0, 9.0, z, 0, 0, 0, { grad: 0.85 });
  for (const [w, y, d, c] of [[8.4, 4.25, 5.0, CHOC.cream], [6.6, 7.55, 4.2, CHOC.dark], [4.6, 10.55, 3.4, CHOC.cream]]) { b.box(w, 0.5, d, c, 0, y, z); for (let i = 0; i < 4; i++) stub(b, w * 0.085, 0.6 + (i % 2) * 0.5, c, -w / 2 + (i + 0.5) * w / 4, y - 0.4, z + d / 2 - 0.12); onEnd(b, side, w / 2 - 0.12, () => { for (const s of [-1, 1]) stub(b, d * 0.14, 0.7 + s * 0.2, c, s * d * 0.24, y - 0.4, 0); }); }
  door(b, 0, 0.0, CHOC.dark, CHOC.cream); for (const s of [-1, 1]) { win(b, s * 2.7, 1.7, 0.0, 1.6, 1.5, CHOC.cream); port(b, s * 1.7, 5.4, -0.4, 0.62, CHOC.berry); } port(b, 0, 8.7, -0.8, 0.62, CHOC.cream);
  onEnd(b, side, 4.12, () => win(b, 0, 1.7, 0, 1.9, 1.5, CHOC.cream)); onEnd(b, side, 3.22, () => port(b, 0, 5.4, 0, 0.62, CHOC.berry));
  ball(b, 1.6, C.red, 0, 12.0, z); rope(b, [[0, 13.2, z], [side * 0.3, 14.4, z], [side * 1.1, 15.2, z]], 0.15, 0x3f8a3a, 5, 5); ball(b, 0.7, 0x4fb04a, side * 1.6, 15.2, z, 1.3, 0.35, 0.8);
}

// ---------- Moo Town ----------
const MOO = { red: 0xd8382e, cream: 0xfff4e0, green: 0x2f9a55, yellow: 0xffcc3a, blue: 0x2f6fd8, ink: 0x2a2632, pink: 0xffa8bc };
// a cow's head: long pink muzzle, ears out sideways, horns, and either patches or a great ginger fringe
function mooHead(b, c, o = {}) {
  ball(b, 1.75, c, 0, 2.7, 0, 0.98, 1.08, 0.92); ball(b, 1.2, MOO.pink, 0, 1.6, 1.15, 1.2, 0.8, 0.85); for (const s of [-1, 1]) { b.sph(0.2, 0xd86a88, s * 0.5, 1.95, 2.05, 1, 1.3, 0.5, { seg: 6 }); ball(b, 0.8, o.ear || c, s * 2.15, 3.1, -0.1, 1.15, 0.5, 0.45); b.cone(0.32, 1.5, 0xf4e4b8, s * 1.35, 4.65, 0, 0, 0, s * (o.fringe ? -0.9 : -0.35), { seg: 7 }); }
  smile(b, 1.4, 2.1, 0.5, 0x8a2f4a); if (!o.noEyes) eyes(b, 0.72, 3.15, 1.32, 0.46, 0x3a2418);
}
function dairyCow(b) {
  mooHead(b, 0xffffff, { ear: MOO.ink, noEyes: true }); ball(b, 0.85, MOO.ink, 0.95, 3.35, 0.8, 0.9, 1.1, 0.75); ball(b, 0.7, MOO.ink, -1.35, 2.3, 0.45, 0.7, 1, 0.9); eyes(b, 0.72, 3.15, 1.4, 0.46, 0x3a2418);
  b.cyl(1.3, 1.6, 1.4, 0xffffff, 0, 0.6, -0.3, 0, 0, 0, { seg: 10 }).tor(1.4, 0.24, MOO.blue, 0, 0.85, -0.2, PI / 2, 0, 0, { seg: 12 }).cyl(0.35, 0.7, 0.9, C.gold, 0, 0.4, 1.35, 0, 0, 0, { seg: 8 }); ball(b, 0.5, MOO.yellow, -0.95, 4.65, 0.6, 1, 1, 0.5); for (let i = 0; i < 5; i++) b.sph(0.36, 0xffffff, -0.95 + Math.cos(i * 1.257) * 0.62, 4.65 + Math.sin(i * 1.257) * 0.62, 0.5, 1, 1, 0.5, { seg: 6 });
}
function shaggyCow(b) {
  const c = 0xe07a2a; mooHead(b, c, { fringe: true, noEyes: true }); eyes(b, 0.72, 2.75, 1.4, 0.44, 0x3a2418); ball(b, 1.8, c, 0, 0.5, -0.2, 1, 0.7, 0.9);
  for (let i = -2; i <= 2; i++) b.add(new THREE.IcosahedronGeometry(0.62, 1), i % 2 ? 0xf2a24c : 0xd06a20, i * 0.55, 3.95 - Math.abs(i) * 0.2, 1.05 - Math.abs(i) * 0.2, 0.25, 0, i * 0.22, 0.75, 1.55, 0.75);
  b.tor(1.4, 0.3, MOO.green, 0, 0.95, -0.1, PI / 2, 0, 0, { seg: 12 });
}
// the red barn, with somebody looking out of the hayloft
function barn(b, side) {
  footing(b, MOO.red); const wall = MOO.red, trim = MOO.cream;
  b.box(8.0, 6.4, 4.7, wall, 0, 3.2, -2.5, 0, 0, 0, { grad: 0.78 });
  // the bent barn roof, its end towards Robyn
  const sh = new THREE.Shape(); for (const [i, p] of [[-2.5, 0], [2.5, 0], [1.75, 2.6], [0, 3.9], [-1.75, 2.6]].entries()) i ? sh.lineTo(...p) : sh.moveTo(...p); sh.closePath();
  b.add(new THREE.ExtrudeGeometry(sh, { depth: 8.0, bevelEnabled: false }), wall, -4.0, 6.3, -2.5, 0, PI / 2, 0);
  for (const s of [-1, 1]) b.box(8.5, 0.3, 2.85, 0x4a5a78, 0, 7.6, -2.5 + s * 2.25, s * 1.29, 0, 0, SHARP).box(8.5, 0.3, 2.3, 0x4a5a78, 0, 9.65, -2.5 + s * 0.95, s * 0.64, 0, 0, SHARP);
  b.box(3.6, 3.6, 0.2, trim, 0, 1.9, -0.1, 0, 0, 0, SHARP).box(3.1, 3.2, 0.2, wall, 0, 1.7, 0, 0, 0, 0, SHARP); for (const s of [-1, 1]) b.box(0.3, 4.2, 0.12, trim, 0, 1.75, 0.14, 0, 0, s * 0.76, FLAT); for (const s of [-1, 1]) { win(b, s * 3.0, 2.0, -0.12, 1.1, 1.3, trim); win(b, s * 1.6, 5.1, -0.12, 1.3, 1.1, trim); }
  onEnd(b, side, 4.02, () => { b.box(3.4, 3.4, 0.2, trim, 0, 7.2, 0, 0, 0, 0, SHARP).box(2.9, 2.9, 0.2, MOO.ink, 0, 7.2, 0.06, 0, 0, 0, FLAT); b.box(3.6, 0.7, 1.3, MOO.yellow, 0, 5.6, 0.5); for (const s of [-1, 1]) win(b, s * 1.2, 2.0, 0, 1.1, 1.5, trim); });
  b.at(side * 4.2, 5.7, -2.2, side * 1.15, () => mooHead(b, 0xc98a5a, { ear: 0x8a5a38 }), 0.72);
}
// the dairy: a milk bottle as tall as a church
function bottleTower(b, side) {
  const z = -2.4, m = 0xffffff; footing(b, MOO.blue); b.box(8.0, 3.2, 4.7, MOO.blue, 0, 1.6, -2.5, 0, 0, 0, { grad: 0.8 }).box(8.4, 0.4, 5.1, MOO.cream, 0, 3.3, -2.5); awning(b, 8.0, 3.0, MOO.red); door(b, side * 2.4, -0.1, MOO.red, MOO.cream); win(b, -side * 1.4, 1.4, -0.1, 3.2, 1.3, MOO.cream); onEnd(b, side, 4.02, () => win(b, 0, 1.7, 0, 2.4, 1.4, MOO.cream));
  b.cyl(2.55, 2.55, 6.4, m, 0, 6.6, z, 0, 0, 0, { seg: 18, grad: 0.85, sharp: true }).cyl(1.25, 2.55, 2.0, m, 0, 10.8, z, 0, 0, 0, { seg: 18, sharp: true }).cyl(1.25, 1.25, 1.4, m, 0, 12.4, z, 0, 0, 0, { seg: 14, sharp: true }).cyl(1.55, 1.55, 0.9, MOO.red, 0, 13.4, z, 0, 0, 0, { seg: 14, sharp: true });
  b.cyl(2.63, 2.63, 0.7, MOO.red, 0, 4.4, z, 0, 0, 0, { seg: 18, sharp: true }).cyl(2.63, 2.63, 0.45, MOO.red, 0, 9.3, z, 0, 0, 0, { seg: 18, sharp: true });
  b.at(0, 6.9, z, side * 0.85, () => { b.at(0, 0, 0, 0, () => { ball(b, 1.0, MOO.ink, -1.75, 1.0, 1.55, 0.9, 1.1, 0.5); ball(b, 0.8, MOO.ink, 1.95, -1.1, 1.3, 0.8, 1, 0.5); }); face(b, 0, -0.1, 2.5, 1.3); });
}
// the cheese shop is a wedge of cheese, holes and all, with a mouse who has done very well for himself
function cheeseShop(b, side) {
  const y = MOO.yellow, z = -2.5; footing(b, y); const sh = new THREE.Shape(); sh.moveTo(-4.1, 0); sh.lineTo(4.1, 0); sh.lineTo(4.1, 9.2); sh.lineTo(3.4, 9.2); sh.lineTo(-4.1, 4.6); sh.closePath();
  b.at(0, 0, z, 0, () => { const g = new THREE.ExtrudeGeometry(sh, { depth: 4.6, bevelEnabled: false }); if (side < 0) g.rotateY(PI); b.add(g, y, 0, 0, side < 0 ? 2.3 : -2.3, 0, 0, 0, 1, 1, 1, { grad: 0.85 }); });
  const hole = (x, h, zz, r) => b.cyl(r, r, 0.12, 0xc8801a, x, h, zz, PI / 2, 0, 0, { seg: 12, sharp: true }).cyl(r * 0.8, r * 0.8, 0.14, 0xe8a028, x + r * 0.08, h - r * 0.1, zz + 0.02, PI / 2, 0, 0, { seg: 12, sharp: true });
  for (const [x, h, r] of [[-0.9, 4.9, 0.6], [1.0, 6.4, 0.8], [2.9, 4.7, 0.65], [3.2, 7.9, 0.5]]) hole(side * x, h, -0.18, r); win(b, side * 2.0, 1.9, -0.14, 2.4, 1.6, MOO.red); door(b, -side * 1.5, -0.14, MOO.red, MOO.cream);
  onEnd(b, side, 4.12, () => { win(b, 0, 1.9, 0, 2.2, 1.6, MOO.red); hole(-1.1, 4.7, 0.02, 0.75); hole(1.0, 6.3, 0.02, 0.9); hole(-0.8, 7.9, 0.02, 0.5); });
  b.at(side * 1.4, 7.8, -2.4, side * 0.9, () => { const g = 0xa8b0c8; ball(b, 1.45, g, 0, 1.6, 0, 1, 1, 0.95); for (const s of [-1, 1]) { b.cyl(1.0, 1.0, 0.3, g, s * 1.4, 3.1, 0, PI / 2, 0, 0, { seg: 12, sharp: true }).cyl(0.68, 0.68, 0.32, MOO.pink, s * 1.4, 3.1, 0.06, PI / 2, 0, 0, { seg: 12, sharp: true }); } ball(b, 0.75, MOO.cream, 0, 1.2, 1.2, 1, 0.75, 0.8); b.sph(0.26, MOO.pink, 0, 1.5, 1.85, 1, 1, 1, { seg: 8 }); eyes(b, 0.55, 2.1, 1.1, 0.4, MOO.ink); smile(b, 1.2, 1.82, 0.32); });
}

// ---------- the rows ----------
export const RIDES_STREET = {
  12: S([0xff6f61, 0xffd04a, 0xfff3dc, 0x7a5ae0], [0x5a3fc0, 0xff5fa8], 0xffffff, 'spire', 'round', [chameleon, ram], { own: [snailHouse, twistTower, springBox], flags: [0xffffff, 0xff5fa8, 0xffd04a] }),
  13: S([0xfbf0da, 0x2f9a7a, 0xe05a48, 0xf0b040], [0xffffff, 0xf0f6ff], 0x7a4a30, 'gable', 'sq', [yeti, goat], { own: [cuckooClock, cableStation, hatTower], flags: [0xffffff, 0xd83a3a, 0x1f8f68] }),
  14: S([0xffc94a, 0xe8344e, 0x9a5ad8, 0x20b09a], [0xd8304a, 0x2a3a78], 0xfff3dc, 'dome', 'arch', [popcorn, dragon], { own: [loopStation, carousel, bellTower], flags: [0xffffff, 0xe8344e, 0xffc94a] }),
  15: { dress: deepDress },
  16: S([0x5accb0, 0xfff0d8, 0xf07aa0, 0x8a78d8], [0x5a2f1c, 0xe83a6a], 0xfff4e4, 'gable', 'round', [chocRabbit, dippedBerry], { icing: 0x5a2f1c, own: [cocoaMug, barTower, cakeHouse], flags: [0x5accb0, 0xfff4e4, 0xe83a6a] }),
  17: S([0x3fa862, 0xfff0d0, 0xe0483a, 0xf6bc3a], [0x8a3a2a, 0x3a5a98], 0xffffff, 'gable', 'sq', [dairyCow, shaggyCow], { own: [barn, bottleTower, cheeseShop], flags: [0xffffff, 0xd8382e, 0x2f6fd8] }),
};

// the two colours of each level's trams
export const RIDES_TRAMS = {
  12: [0x4a35c0, 0xf04a3a],
  13: [0x2464c0, 0xd8303a],
  14: [0xe8344e, 0x7a44d0],
  15: [0xf0563e, 0x7a4ad0],
  16: [0x18a898, 0x6a3a20],
  17: [0x2a6ee0, 0x2f9a55],
};

// ---------- trams of their own ----------
// One body for all of them: a lower half, an upper half in the tram's own colour with a plain flat roof, and room for each level's nose and sides.
const LEN = 6, NOSE = LEN / 2 - 0.05;
function carBody(b, low, top, tall) {
  wheels(b);
  if (tall) { hull(b, 2.0, 1.4, 0.1, LEN - 0.1, low, 0.22, 0, { grad: 0.8 }); hull(b, 2.0, 1.52, 0.34, LEN - 0.24, top, 1.58, 0, { grad: 0.85 }); } else { hull(b, 2.02, 0.86, 0.06, LEN - 0.1, low, 0.22, 0, { grad: 0.8 }); hull(b, 2.08, 0.66, 0.2, LEN - 0.12, top, PLAT_H - 0.66, 0, { grad: 0.85 }); }
}
// the flat roof: two pale lines to run between, and nothing else
const roofLines = (b, c = C.cream) => { for (const s of [-1, 1]) b.box(0.08, 0.04, LEN - 0.7, c, s * 0.74, PLAT_H, 0, 0, 0, 0, FLAT); };
const glassRow = (b, y, h, n = 4) => { for (const s of [-1, 1]) for (let i = 0; i < n; i++) b.box(0.06, h, 4.9 / n - 0.22, PANE, s * 1.02, y, -2.45 + (i + 0.5) * 4.9 / n, 0, 0, 0, FLAT); };
const screen = (b, y, w, h, z = NOSE) => { b.box(w + 0.16, h + 0.16, 0.08, INK, 0, y, z, 0, 0, 0, SHARP); for (const s of [-1, 1]) b.box(w / 2 - 0.06, h, 0.08, PANE, s * w / 4, y, z + 0.03, 0, 0, 0, FLAT); };
const lamps = (b, x, y, z = NOSE, r = 0.17) => { for (const s of [-1, 1]) b.cyl(r * 1.35, r * 1.35, 0.1, C.yellow, s * x, y, z, PI / 2, 0, 0, { seg: 10, sharp: true }).cyl(r, r, 0.1, 0xfff6d0, s * x, y, z + 0.05, PI / 2, 0, 0, { seg: 10, glow: true, ...FLAT }); };
const bumper = (b, c) => b.box(1.9, 0.18, 0.2, c, 0, 0.3, NOSE + 0.02);
// makes a level's { car, decker } from what goes on the sides and on the nose
const look = (low, deck, sides, nose, line) => ({
  car(b, c) { carBody(b, typeof low === 'function' ? low(c) : low, c, false); sides(b, c, false); nose(b, c, false); roofLines(b, line); },
  decker(b, c) { carBody(b, c, deck, true); sides(b, c, true); nose(b, c, true); b.box(1.2, 0.06, 4.6, c, 0, 3.1, 0); },
});
const sideAt = (b, y, z, x, fn) => { for (const s of [-1, 1]) b.at(s * x, y, z, s * PI / 2, () => fn(s)); };

export const RIDES_LOOKS = {
  // the whirligig: a big swirl on its nose and more along its sides
  12: look(0xfff3dc, 0xfff3dc, (b, c, tall) => {
    for (const z of [-1.8, 0, 1.8]) sideAt(b, tall ? 0.9 : 0.62, z, 1.0, () => { b.cyl(0.38, 0.38, 0.08, tall ? 0xfff3dc : 0xff5fa8, 0, 0, 0, PI / 2, 0, 0, { seg: 12, sharp: true }); swirl(b, 0.29, 0.06, 1, tall ? 0x5a3fc0 : 0xfff3dc, 0, 0, 0.06); }); if (tall) glassRow(b, 2.35, 0.7);
  }, (b, c, tall) => {
    const y = tall ? 2.35 : 0.88, r = tall ? 0.72 : 0.52; b.cyl(r, r, 0.12, 0xff5fa8, 0, y, NOSE, PI / 2, 0, 0, { seg: 16, sharp: true }); swirl(b, r * 0.8, r * 0.13, 1.5, 0xfff3dc, 0, y, NOSE + 0.08); if (tall) screen(b, 1.15, 1.4, 0.46); lamps(b, 0.78, tall ? 0.62 : 0.6); bumper(b, 0xff5fa8);
  }),
  // the mountain railway: wooden sides, and a snow plough in front
  13: look(0x9a6238, 0xfbf0da, (b, c, tall) => { glassRow(b, tall ? 2.3 : 1.08, tall ? 0.7 : 0.32); for (const s of [-1, 1]) b.box(0.08, 0.12, LEN - 0.4, 0xffffff, s * 1.01, tall ? 1.6 : 0.84, 0, 0, 0, 0, FLAT); }, (b, c, tall) => {
    screen(b, tall ? 2.3 : 1.12, 1.5, tall ? 0.66 : 0.34); lamps(b, 0.72, tall ? 1.35 : 0.8);
    b.flat([[[-1.0, 0.72, 0], [-1.0, 0.1, 0], [0, 0.1, 0.42]], [[-1.0, 0.72, 0], [0, 0.1, 0.42], [0, 0.72, 0.2]], [[0, 0.72, 0.2], [0, 0.1, 0.42], [1.0, 0.1, 0]], [[0, 0.72, 0.2], [1.0, 0.1, 0], [1.0, 0.72, 0]]], 0xffc23a, 0, 0, NOSE - 0.04, 0, 0, 0, { grad: 0.8 });
  }, 0xffffff),
  // the coaster train: a star on its nose, and a bold zigzag down each side
  14: look(0x2a3a78, 0xffc94a, (b, c, tall) => { for (let i = 0; i < 7; i++) for (const s of [-1, 1]) b.box(0.06, 0.2, 0.98, 0xffc94a, s * 1.02, tall ? 0.95 : 0.55, -2.4 + i * 0.8, (i % 2 ? 1 : -1) * 0.6, 0, 0, FLAT); if (tall) glassRow(b, 2.35, 0.72, 3); }, (b, c, tall) => {
    const y = tall ? 1.05 : 0.82, st = []; for (let i = 0; i < 10; i++) { const a = i * PI / 5, d = a + PI / 5, r = i % 2 ? 0.24 : 0.54, q = i % 2 ? 0.54 : 0.24; st.push([[0, 0, 0.14], [-Math.sin(a) * -r, Math.cos(a) * r, 0.02], [Math.sin(d) * q, Math.cos(d) * q, 0.02]].map((p, j, l) => l[[0, 2, 1][j]])); } b.flat(st, 0xffffff, 0, y, NOSE + 0.02, 0, 0, 0, { grad: 1 });
    if (tall) screen(b, 2.35, 1.4, 0.66); lamps(b, 0.76, tall ? 0.62 : 0.6); bumper(b, 0xffc94a);
  }),
  // a submarine: portholes, a bubble window in front and little fins
  15: look((c) => dim(c, 0.72), 0xfff3dc, (b, c, tall) => { for (const z of [-1.8, 0, 1.8]) { if (tall) sideAt(b, 2.3, z, 1.0, () => port(b, 0, 0, -0.04, 0.36, C.yellow, PANE)); sideAt(b, tall ? 0.95 : 0.72, z, 1.0, () => port(b, 0, 0, -0.04, 0.29, C.yellow, PANE)); } }, (b, c, tall) => {
    const y = tall ? 1.9 : 0.86, r = tall ? 0.78 : 0.5; b.cyl(r * 1.22, r * 1.22, 0.14, C.yellow, 0, y, NOSE, PI / 2, 0, 0, { seg: 16, sharp: true }); bump(b, r, PANE, 0, y, NOSE + 0.04, 1, 0.4, 14); b.box(r * 0.5, r * 0.16, 0.05, 0xffffff, -r * 0.3, y + r * 0.4, NOSE + 0.3 * r + 0.1, 0, 0, 0.6, FLAT); lamps(b, 0.8, tall ? 0.62 : 0.46, NOSE, 0.13);
  }),
  // a chocolate wagon: a wafer base, chocolate running down under the roof, and a biscuit-button face
  16: look(0xe8b060, 0xfff0d8, (b, c, tall) => {
    const y = tall ? 1.52 : 0.86, k = tall ? 0xe83a6a : c; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.cyl(0.36, 0.36, 0.1, k, s * 1.0, y - (i % 2) * 0.12, -2.4 + i * 0.96, 0, 0, PI / 2, { seg: 10, sharp: true }); if (tall) for (const z of [-1.8, 0, 1.8]) sideAt(b, 2.35, z, 1.0, () => port(b, 0, 0, -0.04, 0.38, 0xe83a6a, PANE));
  }, (b, c, tall) => {
    screen(b, tall ? 2.35 : 1.12, 1.4, tall ? 0.66 : 0.36); for (const s of [-1, 1]) b.cyl(0.25, 0.25, 0.12, 0xfff0d8, s * 0.68, tall ? 0.95 : 0.58, NOSE, PI / 2, 0, 0, { seg: 12, sharp: true }).cyl(0.13, 0.13, 0.12, 0xe83a6a, s * 0.68, tall ? 0.95 : 0.58, NOSE + 0.05, PI / 2, 0, 0, { seg: 8, sharp: true }); b.tor(0.26, 0.05, 0xfff0d8, 0, tall ? 0.95 : 0.66, NOSE + 0.04, 0, 0, PI, { arc: PI, seg: 8 }); bumper(b, 0x5a2f1c);
  }),
  // the milk float: white with black patches, and a cow's nose
  17: look(0xffffff, 0xffffff, (b, c, tall) => {
    const w = tall ? 2.3 : 0.6; for (const s of [-1, 1]) for (const [z, r, k] of [[-2.1, 0.32, 0], [-1.0, 0.24, 0.12], [0.3, 0.36, 0.02], [1.7, 0.3, -0.04]]) b.add(new THREE.CylinderGeometry(r, r, 0.08, 8), MOO.ink, s * 1.0, w + k, z, 0, 0, PI / 2, 1, 1, 1.35, FLAT); if (tall) glassRow(b, 1.05, 0.55);
  }, (b, c, tall) => {
    const y = tall ? 1.1 : 0.56; screen(b, tall ? 2.35 : 1.14, 1.4, tall ? 0.62 : 0.32); b.cyl(0.4, 0.4, 0.2, MOO.pink, 0, y, NOSE + 0.04, PI / 2, 0, 0, { seg: 14 }).box(0.7, 0.62, 0.2, MOO.pink, 0, y, NOSE + 0.04); for (const s of [-1, 1]) b.cyl(0.07, 0.07, 0.06, 0xb84a6a, s * 0.2, y + 0.08, NOSE + 0.15, PI / 2, 0, 0, { seg: 8, sharp: true }); lamps(b, 0.78, y); bumper(b, dim(c, 0.6));
  }),
};
