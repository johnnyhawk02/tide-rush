// Streets and trams for zones 18 to 23 (see index.js for what goes in a row).
import * as THREE from 'three';
import { Builder } from '../kit.js';
import { S, dim, hull, wheels } from './tools.js';

const PI = Math.PI, GOLD = 0xffc02e, INK = 0x2a2440, CREAM = 0xfff3dc, WHITE = 0xffffff;
const FLAT = { sharp: true, grad: 1 }, LIT = { sharp: true, grad: 1, glow: true };

// ---------- pieces ----------
// a big lump of a few flat planes; a disc and an oval that face +z; a star; a ring
const lump = (b, r, c, x, y, z, sx = 1, sy = 1, sz = 1, o) => b.add(new THREE.IcosahedronGeometry(r, 1), c, x, y, z, 0, 0, 0, sx, sy, sz, o);
const disc = (b, r, c, x, y, z, t = 0.16, seg = 16, o = FLAT) => b.cyl(r, r, t, c, x, y, z, PI / 2, 0, 0, { ...o, sharp: true, seg });
const oval = (b, r, k, c, x, y, z, t = 0.16, seg = 18, o = FLAT) => b.add(new THREE.CylinderGeometry(r, r, t, seg), c, x, y, z, PI / 2, 0, 0, 1, 1, k, o);
const ring = (b, r, t, c, x, y, z, k = 1, seg = 20, o) => b.add(new THREE.TorusGeometry(r, t, 5, seg), c, x, y, z, 0, 0, 0, 1, k, 1, o);
function star(b, r, c, x, y, z, o = FLAT) {
  const p = [...Array(10)].map((_, i) => { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * 0.48 : r; return [Math.cos(a) * q, Math.sin(a) * q, 0]; });
  return b.flat(p.map((v, i) => [[0, 0, r * 0.12], v, p[(i + 1) % 10]]), c, x, y, z, 0, 0, 0, o);
}
// flat, graphic faces: open eyes, sleeping eyes, a smile, pink cheeks
function peep(b, x, y, z, r, iris = INK) {
  for (const s of [-1, 1]) { oval(b, r, 1.18, WHITE, s * x, y, z, 0.16, 12); oval(b, r * 0.58, 1.18, iris, s * x * 0.92, y - r * 0.06, z + 0.07, 0.12, 10); disc(b, r * 0.2, WHITE, s * x * 0.92 - r * 0.2, y + r * 0.28, z + 0.12, 0.08, 6); }
}
const arc = (b, w, t, c, x, y, z, up) => b.tor(w, t, c, x, y, z, 0, 0, up ? 0 : PI, { arc: PI, seg: 8, tseg: 4, grad: 1 });
const asleep = (b, x, y, z, r, c = INK) => { for (const s of [-1, 1]) arc(b, r, r * 0.2, c, s * x, y, z); };
const grin = (b, y, z, w, c = 0x5a1f38) => arc(b, w, w * 0.17, c, 0, y, z);
const cheeks = (b, x, y, z, r, c = 0xff8fae) => { for (const s of [-1, 1]) disc(b, r, c, s * x, y, z, 0.1, 10); };
function nightcap(b, y, r, c, side = 1) {
  b.cyl(r * 1.08, r * 1.12, 0.45, WHITE, 0, y, 0, 0, 0, 0, { seg: 12 }).cone(r, r * 1.7, c, side * r * 0.16, y + r * 0.85, 0, 0, 0, side * -0.2, { seg: 10 });
  b.cone(r * 0.42, r * 1.3, c, side * r * 0.82, y + r * 1.25, 0, 0, 0, side * -2.3, { seg: 8 }); lump(b, r * 0.32, WHITE, side * r * 1.3, y + r * 0.8, 0);
}
// the plain body of a building with its footing, an edge along the top, a door and big windows on the front and the end
function shell(b, side, h, c, o = {}) {
  const w = 8.2, trim = o.trim ?? WHITE, lit = o.lit, glass = o.glass ?? (lit ? 0xffd070 : 0x4a86c0), G = lit ? LIT : FLAT;
  b.box(8.6, 3.4, 5.4, dim(c, 0.45), 0, -1.75, -2.5).box(w, h, 5, c, 0, h / 2, -2.5, 0, 0, 0, { grad: 0.78 });
  b.box(8.7, 0.5, 5.5, trim, 0, h - 0.05, -2.5).box(8.4, 0.7, 5.2, dim(c, 0.62), 0, 0.35, -2.5);
  if (o.bare) return;
  const pane = (x, y, ww, hh) => { b.box(ww + 0.4, hh + 0.4, 0.16, trim, x, y, 0.04, 0, 0, 0, FLAT).box(ww, hh, 0.16, glass, x, y, 0.11, 0, 0, 0, G); if (o.arch) { disc(b, ww / 2 + 0.2, trim, x, y + hh / 2, 0.02, 0.16, 8); disc(b, ww / 2, glass, x, y + hh / 2, 0.1, 0.16, 8, G); } };
  b.box(1.9, 2.8, 0.2, trim, -2.4, 1.4, 0.06, 0, 0, 0, FLAT).box(1.5, 2.6, 0.2, o.door ?? dim(c, 0.5), -2.4, 1.3, 0.13, 0, 0, 0, FLAT);
  pane(1.3, 1.75, 3.6, 1.5);
  const n = Math.floor((h - 3.6) / 2.7);
  for (let r = 0; r < n; r++) { for (const x of [-2.4, 0, 2.4]) pane(x, 4.75 + r * 2.7, 1.3, 1.3); }
  for (let r = 0; r <= n; r++) for (const z of [-1.4, -3.6]) { const y = 2.1 + r * 2.6; if (y < h - 1.2) b.box(0.16, 1.8, 1.6, trim, side * w / 2, y, z, 0, 0, 0, FLAT).box(0.28, 1.4, 1.2, glass, side * w / 2, y, z, 0, 0, 0, G); }
}
// what stands on a roof is turned to face Robyn as she comes
const facing = (b, side, y, fn, k = 1, z = -1.9) => b.at(side * 0.5, y, z, side * 0.95, () => fn(b), k);

// a painted house with one of the level's own characters on its roof
const home = (who, h, c, o = {}) => (b, side) => { shell(b, side, h, c, o); facing(b, side, h + 0.1, () => { b.cyl(2.3, 2.6, 0.6, o.door ?? dim(c, 0.6), 0, 0.3, 0, 0, 0, 0, { seg: 12, sharp: !!o.square }); b.at(0, 0.6, 0, 0, who); }, 1.15); };

// ---------- 18, the Land of Mirrors ----------
// a hand mirror as tall as a house, with somebody friendly looking out of it
const glassFace = (b, y, z, r) => {
  oval(b, r, 1.18, 0xa8e6fa, 0, y, z, 0.2, 22);
  for (const [x, w] of [[-0.5, 0.42], [-0.12, 0.16]]) b.box(r * w * 0.6, r * 1.5, 0.05, WHITE, r * x, y + r * 0.35, z + 0.1, 0, 0, -0.5, FLAT);
  peep(b, r * 0.36, y + r * 0.1, z + 0.2, r * 0.19, 0x5a3fc0); grin(b, y - r * 0.3, z + 0.16, r * 0.3); cheeks(b, r * 0.66, y - r * 0.26, z + 0.12, r * 0.14);
};
function mirrorPalace(b, side) {
  shell(b, side, 6.6, 0x1fb8b4, { arch: true, trim: CREAM, door: 0xf0508c });
  facing(b, side, 6.8, () => {
    b.cyl(1.7, 2.1, 0.7, 0xf0508c, 0, 0.35, 0, 0, 0, 0, { seg: 12 }).cyl(0.5, 0.75, 1.5, GOLD, 0, 1.3, 0, 0, 0, 0, { seg: 10 });
    oval(b, 2.85, 1.18, dim(GOLD, 0.8), 0, 4.9, -0.12, 0.4, 22); ring(b, 2.7, 0.36, GOLD, 0, 4.9, 0.05, 1.18, 22); glassFace(b, 4.9, 0.1, 2.5);
    for (const [x, y, k] of [[0, 8.5, 0.75], [-1.1, 8.2, 0.5], [1.1, 8.2, 0.5]]) b.add(new THREE.OctahedronGeometry(k, 0), 0xf0508c, x, y, 0, 0, 0, 0, 0.8, 1.2, 0.6);
  });
}
// a house that stands on its own reflection
function twinHouse(b, side) {
  const wall = 0xff7fa8, roof = 0x8a70f0, w = 7, half = () => {
    b.box(w, 3.6, 4.6, wall, 0, 1.8, 0, 0, 0, 0, { grad: 0.86 }).prism(w + 1.2, 3.2, 5.4, roof, 0, 3.6, 0).box(w + 1.2, 0.3, 5.4, WHITE, 0, 3.6, 0);
    for (const x of [-2, 2]) b.box(1.7, 1.9, 0.16, WHITE, x, 1.9, 2.32, 0, 0, 0, FLAT).box(1.3, 1.5, 0.2, 0x3f7fd0, x, 1.9, 2.36, 0, 0, 0, FLAT);
    b.box(1.3, 2.4, 0.16, WHITE, 0, 1.2, 2.32, 0, 0, 0, FLAT).box(0.95, 2.2, 0.2, GOLD, 0, 1.1, 2.36, 0, 0, 0, FLAT); disc(b, 0.8, GOLD, 0, 5.0, 2.72, 0.2, 14); disc(b, 0.55, 0xa8e6fa, 0, 5.0, 2.8, 0.2, 14);
    b.box(0.2, 1.9, 2, WHITE, side * w / 2, 1.9, 0, 0, 0, 0, FLAT).box(0.3, 1.5, 1.6, 0x3f7fd0, side * w / 2, 1.9, 0, 0, 0, 0, FLAT).box(0.9, 2.2, 0.9, wall, -side * 1.9, 5.6, -1);
  };
  b.box(8.6, 3.4, 5.4, 0x7a68d8, 0, -1.75, -2.5).box(8.4, 1, 5.2, 0xb8a8ff, 0, 0.5, -2.5);
  b.at(0, 0, -2.5, 0, () => {
    b.flip(0, 7.5, 0, half); b.at(0, 7.5, 0, 0, half);
    b.box(8.5, 0.4, 5.6, 0xc8f0ff, 0, 7.5, 0, 0, 0, 0, FLAT).box(8.6, 0.16, 5.7, GOLD, 0, 7.5, 0, 0, 0, 0, FLAT);
    for (const s of [-1, 1]) for (const z of [-2.2, 2.2]) b.cyl(0.24, 0.3, 6.6, GOLD, s * 3.8, 4.2, z, 0, 0, 0, { seg: 8 });
  });
}
// a kaleidoscope: a wheel of coloured glass on the roof
function kaleido(b, side) {
  shell(b, side, 8.2, 0xffc24a, { trim: WHITE, door: 0x6a4fd8 });
  facing(b, side, 8.2, () => {
    b.box(4.4, 1.6, 1.6, 0x6a4fd8, 0, 0.8, 0);
    const Y = 4.3, cols = [0xf0508c, 0x35c8d8, 0x7a5cf0, 0xff8a3c], n = 12;
    disc(b, 3.3, dim(0x6a4fd8, 0.8), 0, Y, -0.15, 0.6, 24); ring(b, 3.2, 0.3, 0x6a4fd8, 0, Y, 0.1, 1, 24);
    for (let i = 0; i < n; i++) { const a = i * 2 * PI / n, d = PI / n, p = (r, q, z) => [Math.sin(q) * r, Math.cos(q) * r, z]; b.flat([[p(0, 0, 0), p(3, a + d, 0), p(3, a - d, 0)]], cols[i % 4], 0, Y, 0.2, 0, 0, 0, FLAT).flat([[p(0.8, a, 0.05), p(1.6, a + d, 0.05), p(2.5, a, 0.05)], [p(0.8, a, 0.05), p(2.5, a, 0.05), p(1.6, a - d, 0.05)]], i % 2 ? WHITE : 0xffe27a, 0, Y, 0.2, 0, 0, 0, FLAT); }
    disc(b, 1.0, GOLD, 0, Y, 0.3, 0.3, 16); peep(b, 0.36, Y + 0.15, 0.5, 0.22, 0x5a3fc0); grin(b, Y - 0.2, 0.5, 0.32);
  });
}
function peacock(b) {
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.36, X = Math.sin(a), Y = Math.cos(a), P = (r, q) => [X * r + Y * q, 2 + Y * r - X * q, -0.5];
    b.flat([[P(0, 0), P(3, 0.72), P(3, -0.72)], [P(3, 0.72), P(3.9, 0), P(3, -0.72)], [P(0, 0), P(3, -0.72), P(3, 0.72)], [P(3, 0.72), P(3, -0.72), P(3.9, 0)]], i % 2 ? 0x22a88a : 0x3fd0a0, 0, 0, 0, 0, 0, 0, FLAT);
    disc(b, 0.55, GOLD, X * 3, 2 + Y * 3, -0.42, 0.12, 10); disc(b, 0.32, 0x5a3fd8, X * 3, 2 + Y * 3, -0.36, 0.12, 8);
  }
  lump(b, 1.45, 0x2f6fe8, 0, 1.5, 0.3, 1, 1.05, 1); b.cyl(0.55, 0.85, 1.6, 0x2f6fe8, 0, 3.0, 0.5, 0, 0, 0, { seg: 10 }); lump(b, 0.95, 0x2f6fe8, 0, 3.9, 0.6);
  peep(b, 0.42, 4.05, 1.4, 0.3); b.cone(0.3, 0.9, GOLD, 0, 3.6, 1.75, PI / 2 + 0.2, 0, 0, { seg: 5 });
  for (const q of [-1, 0, 1]) b.cyl(0.05, 0.05, 0.8, GOLD, q * 0.3, 5.0, 0.5, 0, 0, q * -0.35, { seg: 5 }).sph(0.17, 0xf0508c, q * 0.45, 5.45, 0.5, 1, 1, 1, { seg: 6 });
}
function gemPal(b) {
  const c = 0xf0508c;
  b.add(new THREE.ConeGeometry(2.3, 2.9, 8).toNonIndexed(), c, 0, 1.5, 0, PI, 0, 0).add(new THREE.CylinderGeometry(1.45, 2.3, 1.2, 8).toNonIndexed(), 0xff8fb8, 0, 3.55, 0);
  peep(b, 0.7, 2.75, 2.02, 0.44, 0x5a3fc0); grin(b, 1.95, 1.75, 0.4); b.cyl(0.85, 0.8, 0.5, GOLD, 0, 4.4, 0, 0, 0, 0, { seg: 8 });
  for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; b.cone(0.26, 0.7, GOLD, Math.sin(a) * 0.68, 4.95, Math.cos(a) * 0.68, 0, 0, 0, { seg: 4 }); }
}

// ---------- 20, Dream Time ----------
// bedtime stories piled up as high as a house, with an owl nodding off on top
function bookTower(b, side) {
  const cols = [0xff6f7f, 0x2fc0ac, 0xffb83c, 0x4a7af0], H = 2.5;
  b.box(8.6, 3.4, 5.4, 0x4a3a80, 0, -1.75, -2.5);
  cols.forEach((c, i) => {
    const y = i * H, dx = side * [0, -0.35, 0.05, -0.5][i], dz = -2.5 + [0, 0.15, -0.2, 0.1][i];
    b.box(7.7, H - 0.5, 4.5, CREAM, dx - side * 0.1, y + H / 2, dz, 0, 0, 0, FLAT);
    for (const q of [0.15, H - 0.15]) b.box(8.1, 0.32, 5, c, dx, y + q, dz, 0, 0, 0, FLAT);
    b.box(0.5, H, 5, c, dx + side * 3.9, y + H / 2, dz); for (const z of [-1.7, 1.7]) b.box(0.54, H, 0.28, GOLD, dx + side * 3.9, y + H / 2, dz + z, 0, 0, 0, FLAT);
    for (const x of i ? [-2.2, 0.2, 2.6] : [2, -0.2]) { disc(b, 0.72, c, dx + x, y + H / 2, dz + 2.28, 0.16, 8); disc(b, 0.52, 0xffd070, dx + x, y + H / 2, dz + 2.36, 0.16, 8, LIT); }
  });
  b.box(1.7, 2.3, 0.4, 0x4a7af0, -2.6, 1.15, -0.1).box(1.25, 1.95, 0.4, 0xffd070, -2.6, 1, 0, 0, 0, 0, LIT);
  facing(b, side, cols.length * H, owl, 1.15);
}
function owl(b) {
  const c = 0xb06a3c;
  lump(b, 1.8, c, 0, 1.75, 0, 1, 1.08, 0.9); oval(b, 1.15, 1, 0xffd9a0, 0, 1.15, 1.5, 0.3, 12);
  for (const s of [-1, 1]) { disc(b, 0.82, CREAM, s * 0.72, 2.5, 1.45, 0.3, 14); lump(b, 0.8, dim(c, 0.75), s * 1.75, 1.5, 0, 0.5, 1.4, 0.8); b.cone(0.4, 0.9, c, s * 1.05, 3.5, 0.3, 0, 0, s * -0.4, { seg: 4 }); }
  asleep(b, 0.72, 2.55, 1.66, 0.4); b.cone(0.28, 0.7, GOLD, 0, 2.05, 1.8, PI - 0.3, 0, 0, { seg: 4 }); nightcap(b, 3.4, 1.15, 0x4a7af0);
}
// a bedside cabinet with a huge alarm clock on it
function clockHouse(b, side) {
  const c = 0x2fb8a4;
  shell(b, side, 6.4, c, { bare: true, trim: CREAM });
  for (const y of [2, 4.6]) { b.box(7.2, 2.1, 0.25, dim(c, 1.18), 0, y, 0.08).sph(0.28, GOLD, 0, y - 0.55, 0.35, 1, 1, 1, { seg: 8 }); for (const x of [-2.4, 0, 2.4]) if (x || y > 3) b.box(1.5, 0.8, 0.16, 0xffd070, x, y + 0.35, 0.2, 0, 0, 0, LIT); b.box(0.2, 1.4, 3, 0xffd070, side * 4.1, y, -2.5, 0, 0, 0, LIT); }
  facing(b, side, 6.5, () => {
    const Y = 3.7, r = 0xff6f7f;
    for (const s of [-1, 1]) { b.cyl(0.3, 0.3, 1.8, GOLD, s * 1.8, 0.8, 0, 0, 0, s * 0.5, { seg: 6 }).dome(1.15, GOLD, s * 1.9, 6.5, 0, 0, 0, s * -0.55, 1, 1, 1, { seg: 8 }).cyl(0.1, 0.1, 0.9, INK, s * 1.65, 6.2, 0, 0, 0, s * -0.55, { seg: 6 }); }
    b.cyl(3.0, 3.0, 1.7, r, 0, Y, 0, PI / 2, 0, 0, { seg: 20, grad: 0.85, sharp: true }); disc(b, 2.55, CREAM, 0, Y, 0.85, 0.16, 24);
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box(0.16, i % 3 ? 0.25 : 0.5, 0.08, 0x4a3a80, Math.sin(a) * 2.2, Y + Math.cos(a) * 2.2, 0.96, 0, 0, -a, FLAT); }
    asleep(b, 0.95, Y + 0.45, 1.0, 0.45, 0x4a3a80); arc(b, 0.45, 0.09, 0x4a3a80, 0, Y - 0.75, 1.0); cheeks(b, 1.55, Y - 0.35, 0.97, 0.32);
    b.box(0.14, 1.5, 0.1, 0x4a7af0, -0.35, Y + 0.62, 1.12, 0, 0, 0.5, FLAT).box(0.14, 1.1, 0.1, 0x4a7af0, 0.35, Y + 0.4, 1.12, 0, 0, -0.7, FLAT); disc(b, 0.2, GOLD, 0, Y, 1.14, 0.12, 8);
  });
}
// a night light as tall as a tower
function lampTower(b, side) {
  const c = 0xff8a5c, z = -2.5;
  b.cyl(3.4, 3.7, 3.4, dim(c, 0.45), 0, -1.75, z, 0, 0, 0, { seg: 14 }).cyl(3.1, 3.5, 1.2, 0x4a7af0, 0, 0.6, z, 0, 0, 0, { seg: 14 }).cyl(1.7, 2.6, 7.6, c, 0, 4.8, z, 0, 0, 0, { seg: 12 });
  for (const y of [3.2, 5.6]) b.cyl(y > 4 ? 2.12 : 2.42, y > 4 ? 2.2 : 2.5, 0.35, CREAM, 0, y + 1.1, z, 0, 0, 0, { seg: 12 });
  for (const [a, y] of [[side * 0.2, 2.6], [side * 1.3, 2.6], [side * 0.2, 5.5], [side * 1.3, 5.5]]) b.at(0, y, z, a, () => { disc(b, 0.75, CREAM, 0, 0, 2.35, 0.3, 12); disc(b, 0.55, 0xffd070, 0, 0, 2.45, 0.3, 12, LIT); });
  b.cyl(2.0, 3.7, 4, 0xffe08a, 0, 10.6, z, 0, 0, 0, { seg: 16, glow: true, grad: 0.88 }).cyl(3.75, 3.8, 0.35, 0xff6f7f, 0, 8.6, z, 0, 0, 0, { seg: 16 }).cyl(2.05, 2.1, 0.35, 0xff6f7f, 0, 12.6, z, 0, 0, 0, { seg: 16 }).sph(0.45, GOLD, 0, 13.1, z, 1, 1, 1, { seg: 8 });
  b.at(0, 10.3, z, side * 0.95, () => { asleep(b, 0.95, 0.35, 3.1, 0.45, 0x7a3f6a); grin(b, -0.4, 3.3, 0.45); cheeks(b, 1.6, -0.4, 2.95, 0.32); });
}
function sleepySheep(b) {
  for (const [x, y, z, r] of [[0, 1.5, -0.5, 1.7], [-1.3, 1.9, -0.2, 1.1], [1.3, 1.9, -0.2, 1.1], [-0.9, 3.1, -0.2, 1.05], [0.9, 3.1, -0.2, 1.05]]) lump(b, r, WHITE, x, y, z, 1, 0.95, 1, { grad: 0.86 });
  lump(b, 1.3, 0x5a4a80, 0, 2.1, 0.8, 0.95, 1.12, 0.8); for (const s of [-1, 1]) lump(b, 0.55, 0x5a4a80, s * 1.6, 2.5, 0.7, 1.3, 0.55, 0.6);
  asleep(b, 0.5, 2.4, 1.82, 0.3, WHITE); grin(b, 1.6, 1.72, 0.3, WHITE); cheeks(b, 0.8, 1.85, 1.66, 0.22); nightcap(b, 3.7, 1.2, 0xff6f7f, -1);
}
function moonPal(b) {
  lump(b, 2.2, 0xffd860, 0, 2.6, 0, 1, 1, 0.8); asleep(b, 0.8, 3.0, 1.72, 0.42, 0x7a4a20); grin(b, 2.0, 1.68, 0.5, 0x7a4a20); cheeks(b, 1.35, 2.2, 1.5, 0.32); nightcap(b, 4.3, 1.4, 0x2fb8a4);
  for (const s of [-1, 1]) lump(b, 1.3, WHITE, s * 1.6, 0.6, 0.6, 1.3, 0.6, 0.9);
}

// ---------- 21, Pixel Land ----------
const px = (b, w, h, d, c, x, y, z, o) => b.box(w, h, d, c, x, y, z, 0, 0, 0, { sharp: true, grad: 0.9, ...o });
// a picture in squares: each letter of a row is a colour, a dot is a hole
const pixels = (b, rows, pal, k, y, z, d = 0.3, o = FLAT) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { if (r[i] === '.') continue; let n = 1; while (r[i + n] === r[i]) n++; b.box(k * n, k, d, pal[r[i]], (i + n / 2 - r.length / 2) * k, y - j * k, z, 0, 0, 0, o); i += n - 1; } });
// a game machine on a shop roof
function gameHouse(b, side) {
  shell(b, side, 6.4, 0x7a4fe0, { trim: 0xffd23a, door: 0xff5a4a, glass: 0x8fe8ff });
  facing(b, side, 6.4, () => {
    const c = 0xff7a2a;
    px(b, 5.6, 1.8, 2.8, c, 0, 0.9, 0.2); px(b, 5.6, 7.4, 1.8, c, 0, 3.7, -0.5); px(b, 5.9, 1.5, 2.6, 0xffd23a, 0, 7.6, -0.1);
    px(b, 4.8, 4.2, 0.2, 0x1c2350, 0, 4.4, 0.45); pixels(b, ['.a....a.', '.a....a.', '........', 'b......b', '.b....b.', '..bbbb..'], { a: 0x7dffb0, b: 0xffe27a }, 0.55, 5.8, 0.6, 0.12, LIT);
    px(b, 0.3, 1.1, 0.3, INK, -1.4, 2.3, 0.9); px(b, 0.8, 0.8, 0.8, 0xe5383b, -1.4, 3.0, 0.9); for (const [x, q] of [[0.7, 0x35c8f0], [1.7, 0x6fe07a]]) px(b, 0.7, 0.4, 0.7, q, x, 1.95, 0.9);
    pixels(b, ['a.a.a', '.a.a.'], { a: WHITE }, 0.5, 7.85, 1.25, 0.12);
  });
}
// a rocket in stripes, ready on its launch house
function rocketHouse(b, side) {
  shell(b, side, 5.4, 0x2f8ff0, { trim: WHITE, door: 0xffd23a, glass: 0xffe27a });
  facing(b, side, 5.4, () => {
    px(b, 4.4, 0.6, 3.2, 0x44507a, 0, 0.3, 0); const R = 0xf0453f;
    for (const [w, h, y, c] of [[2.2, 0.8, 1, 0xffb02a], [3.2, 5, 3.9, WHITE], [3.3, 1, 2.2, R], [2.6, 1.0, 6.9, R], [1.8, 1.0, 7.9, R], [0.9, 1.2, 8.9, R]]) px(b, w, h, w * 0.8, c, 0, y, 0);
    for (const s of [-1, 1]) { px(b, 0.9, 2.4, 1.2, R, s * 2.05, 2.2, 0); px(b, 0.7, 1.4, 1.2, R, s * 2.8, 1.5, 0); px(b, 0.5, 0.8, 0.12, INK, s * 0.7, 5.1, 1.32, FLAT); }
    px(b, 2.6, 1.6, 0.1, 0x9fe8ff, 0, 5.1, 1.27, FLAT); pixels(b, ['a..a', '.aa.'], { a: R }, 0.45, 3.9, 1.32, 0.12);
  }, 1, -2.2);
}
// a castle of blocks with a gate for a mouth
function blockCastle(b, side) {
  const c = 0xffa84a, r = 0xe0407a;
  px(b, 8.6, 3.4, 5.4, dim(c, 0.45), 0, -1.75, -2.5); px(b, 6, 7, 4.4, c, 0, 3.5, -2.5); for (let i = 0; i < 4; i++) px(b, 0.9, 0.9, 4.4, c, -2.4 + i * 1.6, 7.4, -2.5);
  for (const [s, h] of [[side, 11], [-side, 9]]) { px(b, 2.7, h, 5, dim(c, 0.92), s * 2.95, h / 2, -2.5); px(b, 3.1, 0.8, 5.4, WHITE, s * 2.95, h, -2.5); px(b, 2.4, 1, 4, r, s * 2.95, h + 0.9, -2.5); px(b, 1.5, 1, 2.6, r, s * 2.95, h + 1.9, -2.5); px(b, 0.7, 1, 1.2, r, s * 2.95, h + 2.9, -2.5); for (const y of [3, 6]) px(b, 1.1, 1.5, 0.3, 0x3f4fc0, s * 2.95, y, 0, FLAT); px(b, 0.3, 1.6, 1.4, 0x3f4fc0, s * 4.3, h - 2.4, -2.5, FLAT); }
  px(b, 2.6, 3.2, 0.5, WHITE, 0, 1.6, -0.2); px(b, 2, 2.8, 0.5, 0x7a3f2a, 0, 1.4, -0.1, FLAT); for (const s of [-1, 1]) { px(b, 1.1, 1.3, 0.2, WHITE, s * 0.85, 5.2, -0.2, FLAT); px(b, 0.55, 0.8, 0.2, INK, s * 0.75, 5.1, -0.1, FLAT); }
}
const blockEyes = (b, x, y, z, k = 1) => { for (const s of [-1, 1]) { px(b, 0.9 * k, 1.1 * k, 0.2, WHITE, s * x, y, z, FLAT); px(b, 0.5 * k, 0.75 * k, 0.2, INK, s * x * 0.9, y - 0.08, z + 0.1, FLAT); px(b, 0.2 * k, 0.2 * k, 0.1, WHITE, s * x * 0.9 - 0.1 * k, y + 0.16 * k, z + 0.2, FLAT); } };
function blockAxolotl(b) {
  const c = 0xff8fc4;
  px(b, 3.8, 2.8, 2.6, c, 0, 2.6, 0); px(b, 2.4, 1.3, 2, c, 0, 0.6, 0); px(b, 2.8, 0.9, 0.2, 0xffc4e0, 0, 1.75, 1.32); blockEyes(b, 1.15, 3.0, 1.35);
  px(b, 1.2, 0.2, 0.15, 0xa02f6a, 0, 1.9, 1.45, FLAT); for (const s of [-1, 1]) { px(b, 0.2, 0.2, 0.15, 0xa02f6a, s * 0.7, 2.1, 1.45, FLAT); for (const [i, w] of [[0, 1], [1, 1.5], [2, 1]]) px(b, w, 0.5, 0.6, 0xe0407a, s * (1.9 + w / 2), 1.9 + i * 0.95, -0.2); }
}
function blockChick(b) {
  const c = 0xffd23a;
  px(b, 3.4, 3.2, 3, c, 0, 2.2, 0); px(b, 1.2, 0.7, 1.2, 0xff7a2a, 0, 2.1, 1.9); blockEyes(b, 1.05, 3.0, 1.55); px(b, 0.5, 0.9, 0.5, 0xf0453f, 0, 4.2, 0); px(b, 0.5, 0.5, 1.2, 0xf0453f, 0, 4.0, 0);
  for (const s of [-1, 1]) { px(b, 0.5, 1.5, 1.8, dim(c, 0.86), s * 1.95, 1.8, 0); px(b, 0.7, 0.6, 1, 0xff7a2a, s * 0.8, 0.3, 0.3); }
}
function blockElephant(b) {
  const c = 0x5a8ff0;
  px(b, 3.2, 3, 2.6, c, 0, 2.6, 0); px(b, 2.6, 1.2, 2.2, c, 0, 0.6, 0); px(b, 1, 1.4, 1, c, 0, 1.9, 1.7); px(b, 1, 0.8, 1.6, c, 0, 1.0, 2.0); blockEyes(b, 1.05, 3.2, 1.35, 0.9);
  for (const s of [-1, 1]) { px(b, 1.5, 2.4, 0.5, c, s * 2.3, 2.9, -0.3); px(b, 1, 1.7, 0.2, 0xffa8c8, s * 2.3, 2.9, 0, FLAT); px(b, 0.35, 0.8, 0.4, WHITE, s * 0.95, 1.3, 1.5, FLAT); }
}

// ---------- 22, Disco Land ----------
const woofer = (b, r, c, x, y, z, seg = 16) => { disc(b, r, c, x, y, z, 0.2, seg, LIT); disc(b, r * 0.8, 0x2c2560, x, y, z + 0.06, 0.2, seg); disc(b, r * 0.4, c, x, y, z + 0.14, 0.2, 10, LIT); };
const archGeo = (w, h, d) => { const s = new THREE.Shape(), x = w / 2; s.moveTo(-x, 0); s.lineTo(x, 0); s.lineTo(x, h - x); s.absarc(0, h - x, x, 0, PI, false); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }); };
// a jukebox with a rainbow of lights round its top
function jukebox(b, side) {
  shell(b, side, 6, 0xff7a34, { lit: 1, trim: 0xffe08a, door: 0x7a3ff0 });
  facing(b, side, 6.2, () => {
    b.add(archGeo(6.4, 8, 1.6), 0xe0307a, 0, 0, -0.9); [[3.0, 0xffd23a], [2.55, 0x35e8f0], [2.1, 0xff7ad0]].forEach(([r, c]) => { b.add(new THREE.TorusGeometry(r, 0.17, 4, 14, PI), c, 0, 4.8, 0.75, 0, 0, 0, 1, 1, 1, LIT); for (const s of [-1, 1]) b.box(0.32, 4.4, 0.3, c, s * r, 2.6, 0.75, 0, 0, 0, LIT); });
    b.add(archGeo(3.7, 6.1, 0.2), 0x3a2a90, 0, 0.5, 0.65); peep(b, 0.75, 4.9, 1.0, 0.55, 0x7a3ff0); arc(b, 0.75, 0.14, 0xffd23a, 0, 3.9, 1.0);
    for (let i = 0; i < 5; i++) b.box(0.4, 1.6 - Math.abs(i - 2) * 0.35, 0.2, i % 2 ? 0x35e8f0 : 0xffd23a, (i - 2) * 0.62, 1.9, 0.95, 0, 0, 0, LIT);
  }, 1.05);
}
// loudspeakers piled up, and the top one is singing
function speakerTower(b, side) {
  b.box(8.6, 3.4, 5.4, 0x1a2a5a, 0, -1.75, -2.5);
  [[0x12b4b8, 8.2, 0], [0x8a4ff0, 7.4, 1]].forEach(([c, w, i]) => {
    const y = i * 4.4; b.box(w, 4.3, 4.9, c, 0, y + 2.15, -2.5, 0, 0, 0, { grad: 0.8 }); for (const x of i ? [-1.75, 1.75] : [2.1]) woofer(b, 1.4, i ? 0xffd23a : 0xff5ab0, x, y + 2.2, 0.02);
    b.at(side * w / 2, y + 2.2, -2.5, side * PI / 2, () => woofer(b, 1.5, i ? 0xffd23a : 0xff5ab0, 0, 0, 0.02));
  });
  b.box(2, 2.9, 0.2, 0xffe08a, -2.1, 1.45, 0.05, 0, 0, 0, FLAT).box(1.6, 2.6, 0.2, 0xffc45e, -2.1, 1.3, 0.1, 0, 0, 0, LIT);
  facing(b, side, 8.7, () => {
    b.box(5.2, 5, 3, 0xff4f8a, 0, 2.5, 0, 0, 0, 0, { grad: 0.85 }).box(5.4, 0.4, 3.2, 0xffd23a, 0, 5, 0);
    for (const s of [-1, 1]) { woofer(b, 1.05, WHITE, s * 1.25, 3.3, 1.52); b.box(0.5, 1.2, 1.2, 0xffd23a, s * 2.8, 3.2, 0); } b.tor(2.9, 0.28, 0x2c2560, 0, 3.4, 0, 0, 0, 0, { arc: PI, seg: 12, tseg: 5 });
    oval(b, 1.0, 0.55, 0x5a1040, 0, 1.25, 1.55, 0.16, 14); oval(b, 0.6, 0.35, 0xff9fc0, 0, 1.0, 1.62, 0.12, 10);
  }, 1, -2.3);
}
// the record shop
function recordShop(b, side) {
  shell(b, side, 7.2, 0xffc02e, { lit: 1, trim: WHITE, door: 0xe0307a, glass: 0xff8ad8 });
  facing(b, side, 7.2, () => {
    b.box(4.2, 1, 1.8, 0x7a3ff0, 0, 0.5, 0); disc(b, 3.35, 0x2c2560, 0, 4.1, 0, 0.5, 24); for (const r of [3.3, 2.5]) ring(b, r, 0.09, r > 3 ? 0x35e8f0 : 0x5a4fb0, 0, 4.1, 0.27, 1, 24, r > 3 ? LIT : FLAT);
    disc(b, 1.6, 0xff4f8a, 0, 4.1, 0.24, 0.3, 18); peep(b, 0.55, 4.4, 0.5, 0.35, 0x7a3ff0); grin(b, 3.85, 0.48, 0.5, WHITE);
    b.cyl(0.4, 0.4, 0.6, GOLD, 3.1, 7.2, 0.3, PI / 2, 0, 0, { seg: 10 }).box(0.3, 3, 0.3, GOLD, 2.6, 5.8, 0.6, 0, 0, -0.35).box(0.6, 0.9, 0.4, WHITE, 2.05, 4.35, 0.6, 0, 0, -0.35);
  });
}
const starShades = (b, y, z, x, r) => { for (const s of [-1, 1]) { star(b, r, 0xffd23a, s * x, y, z); star(b, r * 0.66, 0x35e8f0, s * x, y, z + 0.1, LIT); } b.box(x, 0.16, 0.14, 0xffd23a, 0, y, z, 0, 0, 0, FLAT); };
function discoLion(b) {
  for (let i = 0; i < 9; i++) { const a = i * 2 * PI / 9; lump(b, 1.05, i % 2 ? 0xe0503a : 0xf0702f, Math.sin(a) * 1.75, 2.9 + Math.cos(a) * 1.75, -0.4); }
  lump(b, 1.75, 0xffb83c, 0, 2.7, 0.2, 1, 1, 0.85); lump(b, 0.8, CREAM, 0, 2.05, 1.35, 1.25, 0.8, 0.7); lump(b, 0.3, 0x6a2f3a, 0, 2.5, 1.9, 1.3, 0.8, 0.7); grin(b, 2.05, 1.95, 0.35); starShades(b, 3.3, 1.8, 0.8, 0.85);
  b.cyl(1.0, 1.5, 1.2, 0x35c8e8, 0, 0.5, 0, 0, 0, 0, { seg: 10 });
}
function flamingo(b) {
  const c = 0xff6fae;
  for (const s of [-1, 1]) b.cyl(0.13, 0.13, 1.8, 0xffb03a, s * 0.5, 0.8, -0.2, 0, 0, 0, { seg: 6 });
  lump(b, 1.6, c, 0, 2.3, -0.4, 1.15, 0.85, 1); for (const s of [-1, 1]) lump(b, 1.0, 0xff96c8, s * 1.6, 2.5, -0.5, 0.45, 0.8, 1.2);
  b.cyl(0.36, 0.5, 2.4, c, 0, 3.8, 0.5, -0.15, 0, 0, { seg: 8 }); lump(b, 0.9, c, 0, 5.1, 0.5); b.cone(0.4, 1.0, CREAM, 0, 4.8, 1.5, PI / 2 + 0.35, 0, 0, { seg: 6 }); lump(b, 0.3, INK, 0, 4.55, 1.95); starShades(b, 5.35, 1.4, 0.5, 0.58);
}

// ---------- 19, the Museum: three great treasures in the gaps between the shows ----------
const plinth = (b, c) => b.box(3.4, 0.9, 3.0, c, 0, 0.45, 0).box(3.7, 0.25, 3.3, GOLD, 0, 0.95, 0);
const EXHIBITS = [
  (b) => { plinth(b, 0x2f5fc0); b.at(0, 1.05, 0, 0, () => {      // the royal cat
    const g = 0xffb52e, u = 0x2456c8; b.add(new THREE.CylinderGeometry(1.0, 2.0, 3.2, 6), (x, y) => (Math.floor(y / 0.42) % 2 ? u : g), 0, 2.4, -0.4, 0, 0, 0, 1, 1, 0.7); b.box(2.6, 1.6, 1.6, g, 0, 0.8, 0);
    lump(b, 1.35, 0x3a3550, 0, 3.4, 0.2, 1, 0.95, 0.9); for (const s of [-1, 1]) b.cone(0.5, 1.1, 0x3a3550, s * 0.85, 4.7, 0, 0, 0, s * -0.2, { seg: 4 }); b.cyl(1.25, 1.3, 0.35, g, 0, 4.15, 0.1, 0, 0, 0, { seg: 12 });
    peep(b, 0.5, 3.5, 1.35, 0.36, 0x2fa868); lump(b, 0.16, 0xff8fa8, 0, 3.05, 1.5); grin(b, 2.85, 1.4, 0.28, 0xffd9c8); b.tor(1.1, 0.28, u, 0, 2.1, 0.2, PI / 2, 0, 0, { seg: 12 }); disc(b, 0.4, 0xe5383b, 0, 2.0, 1.4, 0.2, 10); }); },
  (b) => { plinth(b, 0xc8303f); b.at(0, 1.05, 0, 0, () => {      // the mammoth
    const c = 0xb0603a; lump(b, 1.7, c, 0, 2.0, -0.3, 1, 1.05, 0.9); lump(b, 1.0, dim(c, 0.8), 0, 3.6, -0.3, 1.1, 0.8, 1); for (let i = 0; i < 4; i++) b.cyl(0.42 - i * 0.06, 0.48 - i * 0.06, 0.7, c, 0, 1.7 - i * 0.42, 1.3 + i * 0.13, 0.25, 0, 0, { seg: 8 });
    for (const s of [-1, 1]) { b.tor(0.9, 0.17, CREAM, s * 0.95, 1.2, 1.3, 0, PI / 2 - s * 0.4, PI, { arc: PI * 0.8, seg: 10, tseg: 5 }); lump(b, 0.9, c, s * 1.75, 2.4, -0.4, 0.5, 1.1, 0.8); } peep(b, 0.62, 2.7, 1.25, 0.36); }); },
  (b) => { plinth(b, 0x1f8f80); b.at(0, 1.05, 0, 0, () => {      // a knight's helmet, smiling
    const c = 0x9fb4cc; b.cyl(1.3, 1.6, 1.3, 0x5a78a0, 0, 0.6, 0, 0, 0, 0, { seg: 10 }).cyl(1.45, 1.4, 2.0, c, 0, 2.2, 0, 0, 0, 0, { seg: 12 }).dome(1.45, c, 0, 3.2, 0, 0, 0, 0, 1, 1, 1, { seg: 12 }).box(2.1, 0.75, 0.6, INK, 0, 3.0, 1.15);
    peep(b, 0.5, 3.0, 1.5, 0.3, 0x2456c8); b.box(0.24, 2.9, 0.3, GOLD, 0, 2.6, 1.42).tor(1.5, 0.12, GOLD, 0, 2.45, 0, PI / 2, 0, 0, { seg: 14 }); grin(b, 1.95, 1.5, 0.5, INK); for (let i = 0; i < 5; i++) lump(b, 0.6, 0xe5383b, 0, 4.9 - i * i * 0.13, 0.7 - i * 0.6, 0.6, 1, 0.9); }); },
];
const made = new Map(), once = (k, fn) => { if (!made.has(k)) { const b = new Builder(0.86); fn(b); made.set(k, b.build({ receive: false })); } return made.get(k).clone(); };
function dressMuseum(group, index, put) {
  const v = index % 4, k = index % 3, e = (i) => once('ex' + i, EXHIBITS[i % 3]);      // (the other bays are full)
  if (v === 1) put(e(k), 7.6, -20, -PI / 2 + 0.75); else if (v === 2) { put(e(k), 7.6, -20.5, -PI / 2 + 0.75); put(e((k + 1) % 3), -7.6, -20, PI / 2 - 0.75); } else if (v === 3) put(e(k), -7.6, -20.5, PI / 2 - 0.75);
}

// ---------- 23, the Upside-Down World: a sloth who thinks everybody else is the wrong way up ----------
function sloth(b) {
  const c = 0xb07a50;
  b.cyl(0.32, 0.32, 6.4, 0x8a5a34, 0, 0, 0, 0, 0, PI / 2, { seg: 8 }).flip(0, 0, 0, () => {
    for (const s of [-1, 1]) { b.cap(0.38, 2.0, c, s * 1.7, 1.2, 0.2, 0, 0, s * 0.12); for (const q of [-0.2, 0.2]) b.cap(0.1, 0.4, CREAM, s * 1.8 + q, -0.1, 0.4); lump(b, 1.2, [0x5cbf4a, 0x8ad858][(s + 1) / 2], s * 3.3, 0.3, 0, 1.1, 0.6, 1); }
    lump(b, 1.7, c, 0, 2.6, 0, 1.15, 0.9, 0.9); lump(b, 1.45, c, 0, 4.5, 0.4); oval(b, 1.15, 0.85, 0xffe0b8, 0, 4.45, 1.6, 0.3, 14); for (const s of [-1, 1]) oval(b, 0.42, 1.2, 0x7a4a34, s * 0.55, 4.55, 1.76, 0.1, 10);
    peep(b, 0.5, 4.6, 1.85, 0.25); lump(b, 0.2, INK, 0, 4.25, 1.85, 1.2, 0.8, 0.7); grin(b, 4.05, 1.8, 0.35);
  });
}
function dressUpside(group, index, put) {
  const s = index % 2 ? -1 : 1; if (index % 2 === 0 || index % 3 === 0) put(once('sloth', sloth), s * 8.2, -21, s * -0.45, 11.5);
}

export const WONDERS_STREET = {
  18: S([0x4f9fe8, 0xff8a6a, 0x9a7af0, 0x35c4b4], [0x5a3fc8, 0xf0508c], WHITE, 'spire', 'arch', [peacock, gemPal], { own: [mirrorPalace, home(peacock, 8.6, 0xff8a6a, { arch: true, door: 0x6a4fd8 }), twinHouse, home(gemPal, 7, 0x4f9fe8, { arch: true, door: GOLD }), kaleido], flags: [0xf0508c, WHITE, 0x35c8d8] }),
  19: { dress: dressMuseum },
  20: S([0x3f9fd8, 0xff8a7a, 0x2fb8a4, 0xf0a84a], [0xff6f7f, 0x4a5ad8], CREAM, 'dome', 'round', [sleepySheep, moonPal], { night: 1, own: [bookTower, home(sleepySheep, 6.6, 0x4fa8e8, { lit: 1, trim: CREAM, door: 0xff6f7f }), lampTower, home(moonPal, 8.8, 0xff8a7a, { lit: 1, trim: CREAM, door: 0x4a7af0 }), clockHouse], flags: [0xffd070, WHITE, 0x2fc0ac] }),
  21: S([0xff7a4a, 0x3f9ff0, 0xffc83a, 0x8a5ff0], [0xe0407a, 0x2f5fc0], WHITE, 'step', 'sq', [blockAxolotl, blockChick, blockElephant], { square: 1, own: [gameHouse, home(blockChick, 6.4, 0xff6a4a, { square: 1, door: 0x3f4fc0 }), blockCastle, home(blockElephant, 9, 0xffc83a, { square: 1, door: 0xe0407a, glass: 0x3f6fd0 }), rocketHouse, home(blockAxolotl, 7.4, 0x3fb8d8, { square: 1, door: 0x7a4fe0 })] }),
  22: S([0x12a8b8, 0xff6a5a, 0x8a4ff0, 0xf0a02a], [0xff4fa0, 0x2fd8e8], 0xffe0f4, 'flat', 'sq', [discoLion, flamingo], { night: 1, own: [jukebox, home(flamingo, 8.8, 0x2fc8dc, { lit: 1, trim: 0xffe0f4, door: 0xff4fa0 }), recordShop, home(discoLion, 6.6, 0xa86cff, { lit: 1, trim: 0xffe0f4, door: 0xffa02e }), speakerTower], flags: null }),
  23: { dress: dressUpside },
};

// the two colours of each level's trams
export const WONDERS_TRAMS = {
  18: [0x6a4fe0, 0xff6a5c],
  19: [0x2f5fc0, 0x1f8f80],
  20: [0xff6f86, 0x2fb0a4],
  21: [0xe5383b, 0x2f7ff0],
  22: [0xff2fa0, 0x16b8d8],
  23: [0xf0523a, 0x7a4fe0],
};

// ---------- the trams ----------
// a face for the front of a tram, k across, with the middle of its eyes at y
const front = (b, y, z, k = 1) => { peep(b, 0.4 * k, y, z, 0.22 * k, 0x22305a); arc(b, 0.22 * k, 0.045 * k, INK, 0, y - 0.32 * k, z + 0.02); };
const lamps = (b, y, z, x = 0.78) => { for (const s of [-1, 1]) disc(b, 0.13, 0xfff0b0, s * x, y, z, 0.1, 10, LIT); };
const Z = 2.98;
function silverCar(b, c, tall) {      // looking-glasses in gold frames all round it
  const h = tall ? 2.88 : 1.28, y = 0.22 + h * 0.5, k = tall ? 1.75 : 1.05;
  wheels(b); hull(b, 2.06, h, 0.2, 5.9, c, 0.22, 0, { grad: 0.8 });
  for (const s of [-1, 1]) for (const z of [-1.9, 0, 1.9]) b.at(s * 1.0, y, z, s * PI / 2, () => { oval(b, 0.52, k, GOLD, 0, 0, 0, 0.08, 14); oval(b, 0.42, k, 0xb8ecff, 0, 0, 0.02, 0.08, 14); });
  oval(b, tall ? 0.86 : 0.62, tall ? 1.35 : 0.92, GOLD, 0, y, 2.95, 0.12, 20); oval(b, tall ? 0.72 : 0.52, tall ? 1.38 : 0.92, 0xb8ecff, 0, y, 2.99, 0.12, 20); front(b, y + 0.12, 3.06, tall ? 1.05 : 0.8); lamps(b, 0.42, Z, 0.84);
  for (const s of [-1, 1]) b.box(0.08, 0.03, 5.4, GOLD, s * 0.8, 0.22 + h, 0);
}
function templeCar(b, c) {      // a little temple on wheels
  wheels(b); b.box(2.08, 0.3, 5.96, CREAM, 0, 0.4, 0).box(1.86, 0.72, 5.7, c, 0, 0.85, 0, 0, 0, 0, { grad: 0.85 }).box(2.08, 0.3, 5.96, c, 0, 1.35, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.cyl(0.13, 0.15, 0.72, CREAM, s * 0.92, 0.88, -2.7 + i * 1.08, 0, 0, 0, { seg: 8, sharp: true });
  for (const s of [-1, 1]) b.box(0.08, 0.03, 5.5, GOLD, s * 0.82, 1.5, 0); b.box(2.0, 0.08, 0.06, GOLD, 0, 1.22, Z); front(b, 1.0, 2.92, 0.72);
}
function showCase(b, c) {      // a glass case with a small dinosaur's bones in it
  wheels(b); b.box(2.04, 0.85, 5.94, c, 0, 0.65, 0).box(1.86, 1.8, 5.7, 0xa4dcea, 0, 1.95, 0, 0, 0, 0, FLAT).box(2.04, 0.3, 5.94, c, 0, 2.98, 0).box(2.08, 0.1, 5.98, GOLD, 0, 1.1, 0);
  for (const s of [-1, 1]) { for (const z of [-2.86, 0, 2.86]) b.box(0.18, 1.8, 0.18, GOLD, s * 0.92, 1.95, z);
    b.at(s * 0.95, 1.95, 0, s * PI / 2, () => { for (const x of [-1.45, 1.45]) { b.box(2.0, 0.12, 0.05, WHITE, x, 0.12, 0, 0, 0, 0.12, FLAT); for (let i = 0; i < 4; i++) b.box(0.11, 0.62 - i * 0.08, 0.05, WHITE, x - 0.5 + i * 0.3, -0.18, 0, 0, 0, 0, FLAT); oval(b, 0.3, 0.75, WHITE, x + 0.85, 0.45, 0, 0.06, 10); disc(b, 0.07, INK, x + 0.92, 0.5, 0.03, 0.05, 6); } }); }
  oval(b, 0.78, 0.9, 0xffb84a, 0, 2.05, 2.84, 0.1, 9); oval(b, 0.5, 0.9, CREAM, 0, 1.95, 2.92, 0.1, 12); oval(b, 0.36, 0.7, CREAM, 0, 1.52, 2.98, 0.14, 10);      // (three horns and a frill)
  for (const q of [-1, 1]) { b.cone(0.1, 0.5, WHITE, q * 0.36, 2.52, 2.98, 0, 0, q * -0.3, { seg: 5 }); disc(b, 0.045, INK, q * 0.12, 1.62, 3.06, 0.05, 6); } b.cone(0.09, 0.26, WHITE, 0, 1.84, 3.02, 0, 0, 0, { seg: 5 }); peep(b, 0.25, 2.12, 2.99, 0.17); grin(b, 1.5, 3.06, 0.17); lamps(b, 0.65, Z);
}
function bed(b, c, y, z = 0) {      // one bed: a white frame, a mattress, and a quilt that hangs down in scallops
  b.box(2.0, 0.3, 5.8, CREAM, 0, y - 0.75, z).box(2.04, 0.5, 5.76, c, 0, y - 0.25, z, 0, 0, 0, { grad: 0.86 });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.at(s * 1.0, y - 0.48, z - 2.4 + i * 0.96, s * PI / 2, () => disc(b, 0.46, c, 0, 0, 0, 0.08, 12));
}
function bedCar(b, c) {
  for (const s of [-1, 1]) for (const z of [-2.7, 2.7]) b.sph(0.22, GOLD, s * 0.8, 0.2, z, 1, 1, 1, { seg: 8 });
  b.box(1.8, 0.5, 5.6, 0x5a4a90, 0, 0.45, 0); bed(b, c, 1.5); b.box(2.04, 0.03, 0.4, WHITE, 0, 1.505, -2.3, 0, 0, 0, FLAT);
  b.box(2.08, 1.05, 0.2, CREAM, 0, 0.95, 2.88); for (const s of [-1, 1]) b.cyl(0.14, 0.14, 1.3, CREAM, s * 0.92, 0.82, 2.86, 0, 0, 0, { seg: 8 }); b.box(1.6, 0.72, 0.06, c, 0, 0.95, 2.98); asleep(b, 0.36, 1.05, 3.03, 0.16, WHITE); arc(b, 0.18, 0.035, WHITE, 0, 0.78, 3.03);
}
function bunkCar(b, c) {
  for (const s of [-1, 1]) for (const z of [-2.8, 2.8]) b.box(0.2, 3.0, 0.2, CREAM, s * 0.9, 1.5, z);
  b.box(1.8, 0.5, 5.6, 0x5a4a90, 0, 0.4, 0); bed(b, c, 1.45); b.box(1.7, 0.7, 5.5, 0x5a4a90, 0, 1.75, 0); bed(b, 0xffc84a, 3.0);
  b.box(2.0, 0.9, 0.16, CREAM, 0, 0.8, 2.9).box(2.0, 0.8, 0.16, CREAM, 0, 2.6, 2.9);
  lump(b, 0.55, WHITE, 0, 1.75, 2.72, 1.35, 0.85, 0.6); lump(b, 0.4, 0x5a4a80, 0, 1.68, 2.95, 1, 1, 0.5); asleep(b, 0.16, 1.76, 3.16, 0.09, WHITE); star(b, 0.3, GOLD, 0, 2.6, 3.0); star(b, 0.3, GOLD, 0, 0.8, 3.0);
}
function blockCar(b, c, tall) {
  px(b, 1.7, 0.3, 5.6, INK, 0, 0.15, 0); px(b, 2.06, tall ? 1.5 : 1.22, 5.96, c, 0, tall ? 1.03 : 0.89, 0, { grad: 0.8 }); if (tall) { px(b, 1.9, 0.85, 5.6, WHITE, 0, 2.2, 0); px(b, 2.0, 0.45, 5.8, 0xffd23a, 0, 2.85, 0); }
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { px(b, 0.06, 0.45, 0.9, 0x9fe8ff, s * 1.03, 0.95, -2.1 + i * 1.4, FLAT); if (tall) px(b, 0.06, 0.45, 0.9, 0x3f6fd0, s * 0.96, 2.2, -2.1 + i * 1.4, FLAT); } px(b, 0.08, 0.14, 5.9, 0xffd23a, s * 1.02, 0.45, 0, FLAT); }
  b.at(0, 0, 0, 0, () => blockEyes(b, 0.5, tall ? 1.3 : 1.05, 2.98, 0.5)); px(b, 0.7, 0.12, 0.1, WHITE, 0, tall ? 0.8 : 0.62, 3.0, FLAT); for (const s of [-1, 1]) { px(b, 0.12, 0.12, 0.1, WHITE, s * 0.41, tall ? 0.92 : 0.74, 3.0, FLAT); if (tall) px(b, 0.7, 0.5, 0.1, 0x3f6fd0, s * 0.45, 2.2, 2.82, FLAT); }
}
function boomCar(b, c) {      // a music player on wheels: two loudspeakers for eyes
  wheels(b); hull(b, 2.06, 1.28, 0.16, 5.9, c, 0.22, 0, { grad: 0.82 });
  for (const s of [-1, 1]) { b.box(0.05, 0.62, 5.2, 0x2c2560, s * 1.03, 0.85, 0, 0, 0, 0, FLAT); for (let i = 0; i < 8; i++) { const h = [0.2, 0.42, 0.3, 0.5][i % 4]; b.box(0.08, h, 0.42, i % 2 ? 0xffd23a : 0x6ff0ff, s * 1.04, 0.58 + h / 2, -2.2 + i * 0.63, 0, 0, 0, LIT); } woofer(b, 0.38, 0xffd23a, s * 0.55, 0.92, 2.93, 14); b.box(0.06, 0.03, 5.4, WHITE, s * 0.86, 1.5, 0, 0, 0, 0, FLAT); }
  arc(b, 0.2, 0.045, WHITE, 0, 0.56, 3.0);
}
function stackCar(b, c) {      // two great loudspeakers, one on the other
  wheels(b); b.box(2.0, 1.45, 5.9, c, 0, 0.98, 0, 0, 0, 0, { grad: 0.85 }).box(1.94, 1.4, 5.7, 0x5a35c8, 0, 2.42, 0, 0, 0, 0, { grad: 0.88 }).box(2.02, 0.1, 5.92, 0xffd23a, 0, 1.72, 0, 0, 0, 0, FLAT);
  for (const s of [-1, 1]) for (const y of [0.98, 2.42]) b.at(s * (y > 2 ? 0.95 : 0.98), y, 0, s * PI / 2, () => { for (const x of [-1.5, 1.5]) { const q = y > 2 ? 0xffd23a : 0x6ff0ff; disc(b, 0.6, q, x, 0, 0.02, 0.05, 12, LIT); disc(b, 0.48, 0x2c2560, x, 0, 0.04, 0.05, 12); disc(b, 0.24, q, x, 0, 0.06, 0.05, 10, LIT); } });
  for (const s of [-1, 1]) woofer(b, 0.42, WHITE, s * 0.46, 2.45, 2.82, 14); woofer(b, 0.6, 0xffd23a, 0, 0.98, 2.93, 16);
}
function flippedCar(b, c, tall) {      // a tram that has turned over and is perfectly happy about it
  const h = tall ? 2.75 : 1.5;
  b.box(1.5, 0.12, 5.4, CREAM, 0, 0.06, 0); if (tall) hull(b, 2.0, 1.4, 0.1, 5.86, CREAM, 0.05, 0, { grad: 0.9 }); b.box(2.06, tall ? 1.4 : 1.42, 5.94, c, 0, tall ? 2.05 : 0.78, 0, 0, 0, 0, { grad: 0.84 });
  for (const s of [-1, 1]) for (const y of tall ? [0.75, 1.95] : [0.68]) { b.box(0.05, 0.55, 5.1, 0x22305a, s * 1.02, y, 0, 0, 0, 0, FLAT); for (let i = 0; i < 4; i++) b.box(0.07, 0.45, 1.05, 0x9fe4fa, s * 1.03, y, -1.89 + i * 1.26, 0, 0, 0, FLAT); }
  if (tall) for (const z of [-1.9, 1.9]) { b.box(1.6, 0.14, 1.5, 0x3a4470, 0, h + 0.05, z); for (const s of [-1, 1]) for (const k of [-0.42, 0.42]) b.cyl(0.24, 0.24, 0.14, 0xffd23a, s * 0.82, h + 0.26, z + k, 0, 0, PI / 2, { seg: 10 }); }
  const y = tall ? 2.0 : 0.85; b.box(1.7, 0.7, 0.06, 0x9fe4fa, 0, y, Z, 0, 0, 0, FLAT); front(b, y + 0.1, 3.02, 0.85); lamps(b, tall ? 2.5 : 1.32, Z); if (tall) b.box(1.4, 0.7, 0.06, 0x22305a, 0, 0.75, 2.93, 0, 0, 0, FLAT);
}

// levels whose trams have a shape of their own
export const WONDERS_LOOKS = {
  18: { car: (b, c) => silverCar(b, c), decker: (b, c) => silverCar(b, c, 1) },
  19: { car: templeCar, decker: showCase },
  20: { car: bedCar, decker: bunkCar },
  21: { car: (b, c) => blockCar(b, c), decker: (b, c) => blockCar(b, c, 1) },
  22: { car: boomCar, decker: stackCar },
  23: { car: (b, c) => flippedCar(b, c), decker: (b, c) => flippedCar(b, c, 1) },
};
