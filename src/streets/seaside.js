// Streets and trams for zones 0 to 5 (see index.js for what goes in a row).
import * as THREE from 'three';
import { C } from '../kit.js';
import { S, CHARS, ball, dim, hull, tramFace, wheels } from './tools.js';

const PI = Math.PI, W = 8.1, D = 5;
const SHARP = { sharp: true }, FLAT = { sharp: true, grad: 1 }, LIT = { glow: true, sharp: true, grad: 1 };
const GLASS = 0x7fcdf0, NIGHT = 0xffcf70;      // window glass by day, and lit from inside

// ---------- parts the buildings share ----------
// a rounder, cheaper lump than ball(), for the small parts
const lump = (b, r, c, x, y, z, sx = 1, sy = 1, sz = 1, o) => { const g = new THREE.IcosahedronGeometry(r, 1); return b.add(g, c, x, y, z, 0, 0, 0, sx, sy, sz, o); };
// the walls: a footing down to the water, a clean box, corner posts and a cornice
function block(b, h, wall, trim, o = {}) {
  const w = o.w || W, d = o.d || D, cz = -d / 2;
  b.box(w + 0.7, 3.4, d + 0.6, dim(wall, 0.55), 0, -1.75, cz).box(w, h, d, wall, 0, h / 2, cz, 0, 0, 0, { grad: 0.86 });
  if (!o.plain) for (const x of [-1, 1]) for (const z of [0, 1]) b.box(0.5, h, 0.5, trim, x * (w / 2 - 0.16), h / 2, -z * (d - 0.32) - 0.16, 0, 0, 0, SHARP);
  b.box(w + 0.6, 0.5, d + 0.6, trim, 0, h, cz);
}
// run fn on the end wall that Robyn sees first: there z points out of the wall and x runs along it (-2.5 to 2.5)
const onEnd = (b, side, fn, x = W / 2) => b.at(side * x, 0, -D / 2, side * PI / 2, fn);
// one big plain window, square, arched or round
function win(b, x, y, z, w, h, trim, glass = GLASS, kind = 'sq') {
  const g = { glow: true, sharp: true, grad: 0.86 };
  if (kind === 'round') return b.cyl(w / 2 + 0.2, w / 2 + 0.2, 0.2, trim, x, y, z, PI / 2, 0, 0, { seg: 14, sharp: true }).cyl(w / 2, w / 2, 0.2, glass, x, y, z + 0.06, PI / 2, 0, 0, { ...g, seg: 14 });
  b.box(w + 0.4, h + 0.4, 0.2, trim, x, y, z, 0, 0, 0, SHARP).box(w, h, 0.2, glass, x, y, z + 0.07, 0, 0, 0, g);
  if (kind === 'arch') b.cyl(w / 2 + 0.2, w / 2 + 0.2, 0.2, trim, x, y + h / 2, z, PI / 2, 0, 0, { seg: 14, sharp: true }).cyl(w / 2, w / 2, 0.2, glass, x, y + h / 2, z + 0.07, PI / 2, 0, 0, { ...g, seg: 14 });
  return b;
}
// the shop at the bottom of the front: a wide window, a door and a striped awning
function shop(b, trim, door, c1, c2 = 0xffffff, glass = GLASS) {
  win(b, -1.3, 1.45, 0.05, 4.1, 1.6, trim, glass); win(b, 2.5, 1.35, 0.05, 1.2, 2.3, trim, door);
  awning(b, W - 0.2, 6, c1, c2, 3.05, 0.75);
}
function awning(b, w, n, c1, c2, y, z) { for (let i = 0; i < n; i++) b.box(w / n, 0.14, 1.6, i % 2 ? c2 : c1, -w / 2 + (i + 0.5) * w / n, y, z, 0.42, 0, 0, FLAT); }
// big block letters, made of straight strokes on a grid 2 wide and 4 high
const LETTERS = {
  A: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 4, 2, 4], [0, 2, 2, 2]], C: [[0, 0, 0, 4], [0, 4, 2, 4], [0, 0, 2, 0]], E: [[0, 0, 0, 4], [0, 4, 2, 4], [0, 2, 1.7, 2], [0, 0, 2, 0]],
  F: [[0, 0, 0, 4], [0, 4, 2, 4], [0, 2, 1.7, 2]], H: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 2, 2, 2]], I: [[1, 0, 1, 4]], R: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 2], [0, 2, 2, 2], [0.7, 2, 2, 0]],
  S: [[2, 4, 0, 4], [0, 4, 0, 2], [0, 2, 2, 2], [2, 2, 2, 0], [2, 0, 0, 0]], T: [[0, 4, 2, 4], [1, 0, 1, 4]], U: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 0, 2, 0]],
};
function word(b, text, x, y, z, size, c, glow = false) {
  const u = size / 4, step = 3.0 * u, x0 = x - (text.length - 1) * step / 2;
  [...text].forEach((ch, i) => { for (const [ax, ay, bx, by] of LETTERS[ch]) {
    const dx = (bx - ax) * u, dy = (by - ay) * u;
    b.box(Math.hypot(dx, dy) + u * 0.62, u * 0.62, 0.22, c, x0 + i * step + ((ax + bx) / 2 - 1) * u, y + ((ay + by) / 2 - 2) * u, z, 0, 0, Math.atan2(dy, dx), glow ? LIT : FLAT);
  } });
}
// a flat star
const star = (b, r, c, x, y, z, o) => {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, k = i % 2 ? r * 0.5 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * k, Math.cos(a) * k); } s.closePath();
  return b.add(new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false }), c, x, y, z, 0, 0, 0, 1, 1, 1, o);
};
const bulbs = (b, n, x0, x1, y, z, c = 0xffe9a8) => { for (let i = 0; i < n; i++) b.add(new THREE.IcosahedronGeometry(0.22, 0), c, x0 + (x1 - x0) * i / (n - 1), y, z, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 }); };
const pennant = (b, x, y, z, c, h = 2) => b.cyl(0.08, 0.08, h, 0xffffff, x, y + h / 2, z, 0, 0, 0, { seg: 6, sharp: true }).box(1.1, 0.65, 0.1, c, x + 0.55, y + h - 0.35, z, 0, 0, 0, SHARP);

// ---------- the giant characters ----------
// They face +z, stand on y = 0 and are about 5 tall, like the ones in tools.js.
function eyes(b, x, y, z, r = 0.5, iris = 0x22305a, lid = null) {
  for (const s of [-1, 1]) {
    b.sph(r, 0xffffff, s * x, y, z, 1, 1.15, 0.6, { seg: 9, grad: 1 }).sph(r * 0.58, iris, s * x * 0.9, y - r * 0.05, z + r * 0.4, 1, 1.15, 0.5, { seg: 7, grad: 1 });
    b.add(new THREE.IcosahedronGeometry(r * 0.2, 0), 0xffffff, s * x * 0.9 - r * 0.18, y + r * 0.25, z + r * 0.68, 0, 0, 0, 1, 1, 0.5, { grad: 1 });
    if (lid !== null) b.dome(r * 1.1, lid, s * x, y + r * 0.1, z, -0.3, 0, 0, 1, 1.08, 0.72, { seg: 8, tl: PI * 0.36 });
  }
}
const grin = (b, y, z, w = 0.6, c = 0x5a1830) => b.tor(w, 0.11, c, 0, y, z, 0, 0, PI, { arc: PI, seg: 8, tseg: 5 });
const cheeks = (b, x, y, z, c = 0xff8fa0) => { for (const s of [-1, 1]) b.sph(0.32, c, s * x, y, z, 1, 0.7, 0.4, { seg: 6, grad: 1 }); };
function shades(b, x, y, z, r = 0.62) {      // sunglasses
  for (const s of [-1, 1]) b.cyl(r, r, 0.24, 0x22264a, s * x, y, z, PI / 2, 0, 0, { seg: 12, sharp: true }).box(r * 0.9, r * 0.22, 0.05, 0x7fe0ff, s * x - r * 0.1, y + r * 0.3, z + 0.13, 0, 0, 0.5, FLAT);
  b.box(x * 2, 0.2, 0.2, 0x22264a, 0, y + r * 0.35, z, 0, 0, 0, SHARP);
}
const strawHat = (b, y, band = C.red) => b.cyl(2.15, 2.25, 0.2, 0xffdf80, 0, y, 0, -0.12, 0, 0, { seg: 14, sharp: true }).cyl(1.05, 1.3, 1.0, 0xffdf80, 0, y + 0.55, -0.05, -0.12, 0, 0, { seg: 12, sharp: true }).cyl(1.27, 1.34, 0.34, band, 0, y + 0.25, -0.02, -0.12, 0, 0, { seg: 12, sharp: true });
const souwester = (b, y, c = 0xffd21f) => b.dome(1.72, c, 0, y, -0.05, 0, 0, 0, 1, 0.85, 1, { seg: 12 }).cyl(1.75, 2.45, 0.4, c, 0, y, -0.25, 0.16, 0, 0, { seg: 14, sharp: true });
const captain = (b, y) => { b.cyl(1.65, 1.35, 0.7, 0xffffff, 0, y + 0.35, -0.05, 0.1, 0, 0, { seg: 14, sharp: true }).cyl(1.38, 1.42, 0.42, 0x24366e, 0, y - 0.1, 0, 0.1, 0, 0, { seg: 14, sharp: true }).cyl(1.1, 1.2, 0.14, 0x24366e, 0, y - 0.25, 0.8, 0.22, 0, 0, { seg: 12, sharp: true }); star(b, 0.4, 0xffc928, 0, y + 0.05, 1.42); };
// a big round head with a muzzle: what most of the animals start from
function head(b, c, m, o = {}) {
  ball(b, 1.9, c, 0, 2.2, 0, 1, o.tall || 1, 0.95);
  lump(b, 1.1, m, 0, 1.35, 1.25, 1.15, 0.82, 0.85); lump(b, 0.36, o.nose || 0x2b2030, 0, 1.92, 2.12, 1.3, 0.8, 0.7); grin(b, 1.3, 2.14, 0.4);
  eyes(b, 0.76, 2.85, 1.42, 0.5, o.iris || 0x3a2418, o.lid ?? null);
}
const WHO = {
  donkey(b) { const c = 0x8f9fc8; head(b, c, 0xfff1dc, { tall: 1.08 }); for (const s of [-1, 1]) { b.cap(0.42, 1.7, c, s * 1.5, 4.7, -0.1, 0, 0, s * -0.32, { seg: 8 }); b.cap(0.22, 1.3, 0xffb0bf, s * 1.52, 4.7, 0.25, 0, 0, s * -0.32, { seg: 6 }); } strawHat(b, 4.1); lump(b, 0.5, 0xff4f8a, 1.1, 4.45, 1.0); },
  sun(b) { for (let i = 0; i < 10; i++) { const a = i * PI / 5; b.cone(0.62, 1.5, i % 2 ? 0xff8a2a : 0xffb52a, Math.sin(a) * 2.45, 3.0 + Math.cos(a) * 2.45, -0.2, 0, 0, -a, { seg: 4 }); } ball(b, 1.95, 0xffe25a, 0, 3.0, 0, 1, 1, 0.8, { grad: 1 }); shades(b, 0.75, 3.35, 1.5, 0.66); grin(b, 2.45, 1.52, 0.75); cheeks(b, 1.35, 2.5, 1.15, 0xff8a5a); for (const [x, r] of [[-1.7, 0.9], [0, 1.0], [1.7, 0.9]]) lump(b, r, 0xffffff, x, 0.4, 0.5, 1.25, 0.8, 1); },
  bather(b) {      // a keen swimmer in a cap and goggles, holding on to a rubber ring
    const k = 0xf7b58c; b.cyl(1.3, 1.5, 1.6, 0x2f6fe0, 0, 0.8, 0, 0, 0, 0, { seg: 12, sharp: true }); ball(b, 1.75, k, 0, 3.0, 0, 1, 1.02, 0.95);
    b.dome(1.86, 0xe8344e, 0, 3.35, -0.08, -0.12, 0, 0, 1, 1, 1, { seg: 14 }).box(0.55, 0.12, 2.6, 0xffffff, 0, 5.18, -0.3, 0, 0, 0, SHARP);
    for (const s of [-1, 1]) b.cyl(0.62, 0.62, 0.3, 0x24366e, s * 0.72, 3.2, 1.55, PI / 2, 0, 0, { seg: 12, sharp: true }).cyl(0.48, 0.48, 0.3, 0x8ff0ff, s * 0.72, 3.2, 1.62, PI / 2, 0, 0, { ...LIT, seg: 12 }).sph(0.2, 0x22305a, s * 0.66, 3.18, 1.8, 1, 1.2, 0.4, { seg: 6 });
    lump(b, 0.3, dim(k, 0.93), 0, 2.65, 1.75); grin(b, 2.3, 1.55, 0.6); cheeks(b, 1.25, 2.4, 1.15);
    for (let i = 0; i < 8; i++) b.tor(1.95, 0.55, i % 2 ? 0xffffff : 0xffc928, 0, 0.75, 0, PI / 2, 0, i * PI / 4, { arc: PI / 4, seg: 3, tseg: 7 });
  },
  seal(b, o = {}) {      // balancing a beach ball
    const c = o.c || 0x5f86b8; ball(b, 1.75, c, 0, 2.2, 0, 1, 1.05, 0.95); b.cyl(1.4, 1.9, 1.6, c, 0, 0.6, -0.2, 0, 0, 0, { seg: 10, sharp: true });
    for (const s of [-1, 1]) { lump(b, 0.72, 0xe8f0fa, s * 0.45, 1.75, 1.45, 1, 0.8, 0.75); b.box(1.3, 0.06, 0.06, 0xffffff, s * 1.25, 1.85, 1.75, 0, 0, s * 0.15, FLAT); lump(b, 0.75, c, s * 2.0, 0.6, 0.5, 1.4, 0.35, 0.8); }
    lump(b, 0.34, 0x22264a, 0, 2.1, 1.98); eyes(b, 0.78, 2.85, 1.25, 0.46);
    if (o.hat) o.hat(b); else for (let i = 0; i < 6; i++) b.add(new THREE.SphereGeometry(1.15, 3, 8, i * PI / 3, PI / 3), [C.red, 0xffffff, 0xffc928, 0xffffff, 0x2f8fe0, 0xffffff][i], 0, 4.95, 0.3, 0.35, 0, 0.2);
  },
  pelican(b) { b.cyl(0.9, 1.5, 1.8, 0xffffff, 0, 0.8, -0.2, 0, 0, 0, { seg: 10, sharp: true }); ball(b, 1.55, 0xffffff, 0, 3.0, 0); eyes(b, 0.7, 3.5, 1.05, 0.48); b.cone(0.75, 3.1, 0xffb52a, 0, 2.85, 2.5, PI / 2, 0, 0, { seg: 5 }); lump(b, 1.1, 0xff7f2a, 0, 1.95, 1.9, 0.82, 0.95, 1.2); captain(b, 4.45); },
  walrus(b) { const c = 0xc87f8a; ball(b, 1.95, c, 0, 2.2, 0, 1.08, 1, 0.95); for (const s of [-1, 1]) { b.cone(0.24, 1.3, 0xffffff, s * 0.5, 0.75, 1.75, PI, 0, 0, { seg: 7 }); lump(b, 0.9, 0xffe6d8, s * 0.62, 1.7, 1.4, 1.1, 0.8, 0.8); } lump(b, 0.36, 0x4a2438, 0, 2.15, 2.0, 1.3, 0.8, 0.7); eyes(b, 0.8, 2.95, 1.4, 0.44, 0x22305a, dim(c, 0.9)); captain(b, 4.15); b.tor(1.75, 0.4, 0x2f62c8, 0, 0.5, 0, PI / 2, 0, 0, { seg: 12, tseg: 6 }); },
  cat(b) { const c = 0xff9a3a; head(b, c, 0xfff1dc, { nose: 0xff7f98, iris: 0x2f8a4a }); for (const s of [-1, 1]) { b.cone(0.7, 1.3, c, s * 1.45, 3.75, 0.2, 0, 0, s * -0.55, { seg: 4 }); for (const y of [1.5, 1.2]) b.box(1.5, 0.07, 0.07, 0xffffff, s * 1.7, y, 1.6, 0, s * -0.3, s * (y - 1.35), FLAT); } souwester(b, 3.55); },
  lobster(b, c = 0xf0402f) { ball(b, 1.6, c, 0, 1.6, 0, 1.1, 0.9, 0.8); eyes(b, 0.62, 2.95, 0.7, 0.5); grin(b, 1.6, 1.32, 0.55); for (const s of [-1, 1]) { b.cyl(0.18, 0.22, 0.8, c, s * 0.62, 2.45, 0.4, 0, 0, 0, { seg: 6, sharp: true }).cap(0.3, 1.0, c, s * 2.1, 2.1, 0.3, 0, 0, s * -0.7, { seg: 6 }); lump(b, 0.95, c, s * 2.7, 3.5, 0.4, 0.85, 1.15, 0.6); b.cone(0.4, 1.2, c, s * 2.4, 4.5, 0.4, 0, 0, s * 0.35, { seg: 5 }).cone(0.4, 1.2, dim(c, 0.86), s * 3.15, 4.45, 0.4, 0, 0, s * -0.3, { seg: 5 }).cyl(0.05, 0.08, 2.2, c, s * 1.0, 4.0, -0.1, 0, 0, s * -0.4, { seg: 5, sharp: true }); } },
  horse(b) {      // a painted carousel horse on its gold pole
    const c = 0xfff4e6, m = 0xff4f9a; b.cyl(0.24, 0.24, 6.6, 0xffc928, 0, 3.2, -1.2, 0, 0, 0, { seg: 8, sharp: true }).sph(0.5, 0xffc928, 0, 6.6, -1.2, 1, 1, 1, { seg: 8 });
    b.cyl(1.0, 1.6, 2.6, c, 0, 1.1, -0.5, 0.2, 0, 0, { seg: 10, sharp: true }); ball(b, 1.45, c, 0, 3.1, 0, 0.95, 1.05, 1); lump(b, 1.05, c, 0, 2.15, 1.35, 0.95, 0.85, 1.05); lump(b, 0.8, 0xffd0dc, 0, 1.85, 1.95, 1, 0.75, 0.7); eyes(b, 0.8, 3.25, 1.05, 0.46, 0x3a2a7a, 0xffd0dc);
    b.tor(1.08, 0.12, 0x2fb8e0, 0, 2.3, 1.25, 0.15, 0, 0, { seg: 12, tseg: 5 }); for (const s of [-1, 1]) b.cone(0.36, 1.0, c, s * 0.75, 4.7, -0.1, 0, 0, s * -0.2, { seg: 5 });
    for (const [x, y, z, r] of [[0, 4.5, 0.55, 0.62], [0, 4.7, -0.5, 0.75], [1.15, 3.6, -0.7, 0.75], [1.35, 2.5, -0.9, 0.8], [1.45, 1.4, -0.9, 0.75], [-1.15, 3.6, -0.7, 0.75], [-1.35, 2.5, -0.9, 0.8]]) lump(b, r, m, x, y, z);
  },
  popcorn(b) { for (let i = 0; i < 10; i++) { const a = i * PI / 5; b.add(new THREE.CylinderGeometry(1.95, 1.35, 3.0, 1, 1, true, a, PI / 5), i % 2 ? 0xffffff : 0xff3f6a, 0, 1.5, 0); } eyes(b, 0.68, 1.95, 1.5, 0.46); grin(b, 1.2, 1.5, 0.5); for (const [x, y, z, r] of [[-1.2, 3.3, 0.7, 0.85], [0, 3.4, 1.1, 0.9], [1.2, 3.3, 0.7, 0.85], [-1.1, 3.5, -0.8, 0.9], [1.1, 3.5, -0.8, 0.9], [-0.55, 4.3, 0.2, 0.9], [0.65, 4.35, 0, 0.9], [0.1, 5.1, 0, 0.7]]) lump(b, r, r > 0.87 ? 0xfff2c0 : 0xffd978, x, y, z, 1.05, 0.9, 1); },
  elephant(b) {      // balancing a star on its trunk
    const c = 0x6fb8f0; ball(b, 1.8, c, 0, 2.3, 0); for (const s of [-1, 1]) { lump(b, 1.45, c, s * 2.35, 2.6, -0.4, 0.95, 1.15, 0.3); lump(b, 1.05, 0xffa8c8, s * 2.35, 2.6, -0.1, 0.9, 1.15, 0.3); }
    eyes(b, 0.8, 2.9, 1.35, 0.46); grin(b, 1.35, 1.45, 0.55); for (const [x, y, z, r, a] of [[0, 2.0, 2.0, 0.5, 1.3], [0, 2.0, 2.8, 0.44, 0.9], [0, 2.6, 3.25, 0.4, 0.2], [0, 3.4, 3.2, 0.36, -0.3]]) b.cap(r, 0.55, c, x, y, z, a, 0, 0, { seg: 7 });
    star(b, 1.15, 0xffd21f, 0, 5.0, 2.9, { glow: true, grad: 1 }); b.cone(1.1, 1.5, 0xff3f8f, 0, 4.65, -0.1, 0, 0, 0, { seg: 10 }).sph(0.32, 0xffd21f, 0, 5.4, -0.1, 1, 1, 1, { seg: 7 });
  },
  puffin(b, o = {}) { const c = 0x2c3450; ball(b, 1.85, c, 0, 2.2, 0, 1, 1.05, 0.95); for (const s of [-1, 1]) lump(b, 1.05, 0xffffff, s * 0.72, 2.55, 0.92, 0.95, 1.1, 0.75, { grad: 0.95 }); for (const [r, h, c, z] of [[1.05, 1.5, 0x5f7fb8, 2.0], [0.95, 1.35, 0xffd21f, 2.2], [0.86, 1.6, 0xff6a1f, 2.42]]) b.add(new THREE.ConeGeometry(r, h, 4), c, 0, 2.05, z, PI / 2, 0, 0, 0.55, 1, 1); lump(b, 1.45, 0xffffff, 0, 0.7, 0.7, 1, 0.8, 0.7); eyes(b, 0.82, 2.95, 1.5, 0.42); if (!o.bare) souwester(b, 3.7); },
  cloud(b) {      // a storm cloud that is trying its best to look cross
    const c = 0xb8c6f0; for (const [x, y, z, r] of [[-2.1, 2.75, 0, 1.2], [2.1, 2.75, 0, 1.2], [-0.9, 3.9, -0.2, 1.35], [0.9, 4.1, -0.2, 1.25]]) lump(b, r, c, x, y, z); ball(b, 1.7, c, 0, 2.9, 0.2, 1.1, 0.9, 0.95);
    eyes(b, 0.72, 3.15, 1.6, 0.5, 0x22305a, 0x8f9fd8); b.tor(0.42, 0.1, 0x3a3f70, 0, 2.05, 1.72, 0, 0, 0, { arc: PI, seg: 7, tseg: 5 });
    for (const x of [-0.95, 0.95]) b.flat([[[0.75, 2.1, 0], [-0.75, 0.9, 0], [0.15, 0.9, 0]], [[-0.15, 1.2, 0], [0.75, 1.2, 0], [-0.4, -0.6, 0]]], 0xffd21f, x, 0.4, 0.5, 0, 0, 0, { glow: true, grad: 1 });
  },
  turtle(b) { const c = 0x7fd84a; ball(b, 2.3, 0x2f9a5a, 0, 2.0, -1.0, 1.05, 0.95, 0.65); b.tor(2.25, 0.3, 0xffe08a, 0, 2.0, -0.7, 0, 0, 0, { seg: 14, tseg: 5 }); ball(b, 1.5, c, 0, 2.6, 0.7, 1.05, 0.95, 0.95); shades(b, 0.68, 3.0, 2.0, 0.6); grin(b, 2.15, 2.08, 0.6); for (const s of [-1, 1]) lump(b, 0.8, c, s * 2.4, 1.6, 0.1, 1.1, 0.5, 0.7); },
  dolphin(b) {      // leaping out of a ring of foam
    const c = 0x4f8ff0; b.cyl(1.35, 1.7, 1.8, c, 0, 0.9, -0.3, 0, 0, 0, { seg: 10, sharp: true }); ball(b, 1.75, c, 0, 2.9, 0, 0.98, 1.05, 1); lump(b, 1.4, 0xeaf6ff, 0, 1.9, 0.75, 0.95, 1, 0.75); lump(b, 0.75, c, 0, 2.7, 2.0, 0.85, 0.6, 1.3); lump(b, 0.66, 0xeaf6ff, 0, 2.4, 1.95, 0.85, 0.5, 1.25);
    eyes(b, 0.95, 3.4, 1.2, 0.46); b.cone(0.75, 1.9, dim(c, 0.88), 0, 4.8, -0.7, -0.5, 0, 0, { seg: 4 }); for (const s of [-1, 1]) lump(b, 0.8, c, s * 1.95, 1.9, 0, 1.2, 0.35, 0.6); for (let i = 0; i < 6; i++) lump(b, 0.75, 0xffffff, Math.sin(i * PI / 3) * 1.8, 0.3, Math.cos(i * PI / 3) * 1.6);
  },
  starfish(b) { const c = 0xff7a3a; for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; b.cone(1.15, 2.6, i % 2 ? c : 0xff8a48, Math.sin(a) * 1.75, 2.6 + Math.cos(a) * 1.75, 0, 0, 0, -a, { seg: 6 }).sph(0.42, 0xffd070, Math.sin(a) * 2.95, 2.6 + Math.cos(a) * 2.95, 0, 1, 1, 0.8, { seg: 7 }); } ball(b, 1.45, c, 0, 2.6, 0.2, 1, 1, 0.75); eyes(b, 0.6, 2.95, 1.15, 0.5); grin(b, 2.3, 1.3, 0.55); cheeks(b, 1.05, 2.3, 1.0, 0xff4f6a); },
  crocodile(b) { const c = 0x3fbf5f; ball(b, 1.5, c, 0, 2.6, -0.1); b.box(1.7, 0.6, 2.9, c, 0, 2.35, 1.9).box(1.5, 0.34, 2.5, 0xe8344e, 0, 1.98, 1.7, 0.1, 0, 0, SHARP).box(1.6, 0.42, 2.7, dim(c, 0.85), 0, 1.55, 1.6, 0.25, 0, 0); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.cone(0.15, 0.36, 0xffffff, s * 0.72, 1.95, 1.0 + i * 0.7, PI, 0, 0, { seg: 4 }); eyes(b, 0.68, 3.75, 0.55, 0.55, 0x22305a, dim(c, 0.86)); for (const s of [-1, 1]) lump(b, 0.26, dim(c, 0.8), s * 0.42, 2.75, 3.1); b.cyl(1.1, 1.35, 2.0, 0x2f62c8, 0, 0.7, -0.3, 0, 0, 0, { seg: 10, sharp: true }).cyl(1.5, 1.3, 0.4, 0xffffff, 0, 1.6, -0.2, 0, 0, 0, { seg: 10, sharp: true }); },
};
// stand a character on the roof at height y, turned to face Robyn as she comes
const perch = (b, side, y, fn, k = 1.15, x = 0.9, z = -1.5) => b.at(side * x, y, z, side * 0.95, fn, k);

// ---------- 0 Promenade ----------
const PROM = [
  // the ice-cream parlour: a sunny yellow house with three scoops melting over its roof
  (b, side) => {
    const wall = 0xfff0b8, pink = 0xff8fbc;
    block(b, 6.6, wall, 0xffffff); shop(b, 0xffffff, 0xff5f98, 0xff5f98);
    for (const x of [-2.5, 0, 2.5]) win(b, x, 4.9, 0.05, 1.3, 1.2, 0xffffff, GLASS, 'arch');
    onEnd(b, side, () => { b.box(4.1, 1.7, 0.2, 0xff5f98, 0, 4.9, 0.05); word(b, 'ICES', 0, 4.9, 0.2, 1.0, 0xffffff, true); for (const x of [-1.15, 1.15]) win(b, x, 2.0, 0.05, 1.2, 1.7, 0xffffff, GLASS); });
    b.box(W + 0.7, 0.9, D + 0.7, pink, 0, 6.9, -D / 2); for (let i = 0; i < 4; i++) lump(b, 1.05, pink, -3.1 + i * 2.07, 6.5 - (i % 2) * 0.35, 0.05, 0.98, 1, 0.4); onEnd(b, side, () => { for (const x of [-1.3, 1.3]) lump(b, 1.15, pink, x, 6.5, 0.05, 1.1, 0.75, 0.35); });
    ball(b, 2.1, 0x8ff0d0, side * -2.4, 8.3, -2.6, 1, 0.9, 1); perch(b, side, 7.2, () => { ball(b, 2.2, 0xfff6e0, 0, 1.6, 0, 1, 0.92, 1); eyes(b, 0.75, 2.0, 1.75, 0.5); grin(b, 1.3, 1.98, 0.6); cheeks(b, 1.4, 1.3, 1.65); ball(b, 1.5, pink, 0.1, 3.9, -0.1, 1, 0.9, 1); lump(b, 0.6, C.red, 0.1, 5.4, -0.1); }, 1, 1.5, -2.4);
    b.box(1.5, 3.4, 0.3, 0xffb860, side * -3.0, 10.4, -3.2, 0, 0, side * 0.3);
  },
  // the puppet theatre: a striped booth, gold stage, and a crocodile who has forgotten his lines
  (b, side) => {
    const h = 11.5, w = 6.6; b.box(w + 1.5, 3.4, D + 0.6, 0xb02848, 0, -1.75, -D / 2); b.box(w, 5.4, D, 0xffffff, 0, 2.7, -D / 2, 0, 0, 0, { grad: 0.9 });
    for (let i = 0; i < 4; i++) b.box(w / 8, 5.4, 0.12, 0xf0384e, -w / 2 + (i * 2 + 0.5) * w / 8, 2.7, 0.04, 0, 0, 0, FLAT);
    onEnd(b, side, () => { for (let i = 0; i < 3; i++) b.box(1, 5.3, 0.12, 0xf0384e, -2 + i * 2, 2.65, 0.02, 0, 0, 0, FLAT); }, w / 2);
    b.box(w, h - 5.4, 1.4, 0xffffff, 0, (h + 5.4) / 2, -D + 0.7).box(w, 1.6, D, 0xffffff, 0, h - 0.8, -D / 2);
    for (const s of [-1, 1]) { b.box(0.7, h - 5.4, 0.7, 0xffc928, s * (w / 2 - 0.2), (h + 5.4) / 2, -0.2); if (s !== side) b.cone(1.1, 4.2, 0x2f62c8, s * (w / 2 - 1.0), 8.0, -0.6, 0, 0, s * 0.12, { seg: 6 }); }
    b.box(w + 1.0, 0.7, 2.0, 0xffc928, 0, 5.5, 0.1).box(w - 1, 4.2, 0.2, 0x3a2f8a, 0, 7.7, -3.4, 0, 0, 0, SHARP);
    b.box(w + 0.6, 1.5, 0.5, 0x2f62c8, 0, 10.8, 0.1); bulbs(b, 6, -2.8, 2.8, 10.8, 0.42); b.prism(w + 0.8, 2.6, D + 0.4, 0xf0384e, 0, h, -D / 2); star(b, 1.0, 0xffd21f, 0, h + 1.0, 0.25, { glow: true, grad: 1 });
    b.at(side * 0.5, 5.5, -1.7, side * 0.9, () => WHO.crocodile(b), 1.05);
  },
  // the tea room: an aqua house with a giant teapot keeping warm on the roof
  (b, side) => {
    const wall = 0x7fe0e4, pot = 0xff6f5f; block(b, 7.4, wall, 0xffffff); shop(b, 0xffffff, pot, 0x2f8fd0);
    for (const x of [-2.5, 0, 2.5]) win(b, x, 5.3, 0.05, 1.3, 1.5, 0xffffff);
    onEnd(b, side, () => { b.cyl(1.75, 1.75, 0.2, 0xffffff, 0, 5.0, 0.05, PI / 2, 0, 0, { seg: 18, sharp: true }); word(b, 'TEA', 0, 5.0, 0.2, 1.0, 0xf0384e, true); for (const x of [-1.15, 1.15]) win(b, x, 1.9, 0.05, 1.2, 1.7, 0xffffff); });
    perch(b, side, 7.7, () => {
      b.cyl(2.6, 2.2, 0.3, 0xffffff, 0, 0.15, 0, 0, 0, 0, { seg: 14, sharp: true }); ball(b, 2.2, pot, 0, 2.2, 0, 1.08, 0.92, 1); b.cyl(1.25, 1.35, 0.3, 0xffffff, 0, 4.1, 0, 0, 0, 0, { seg: 12, sharp: true }).dome(1.2, pot, 0, 4.2, 0, 0, 0, 0, 1, 0.65, 1, { seg: 10 }).sph(0.45, 0xffc928, 0, 5.2, 0, 1, 1, 1, { seg: 8 });
      b.tor(1.25, 0.32, 0xffffff, -2.4, 2.4, 0, 0, 0, 0, { seg: 12, tseg: 6 }).cyl(0.4, 0.8, 2.5, pot, 2.8, 2.7, 0, 0, 0, -0.7, { seg: 8, sharp: true }); eyes(b, 0.75, 2.75, 1.75, 0.5); grin(b, 1.95, 2.15, 0.65); cheeks(b, 1.4, 1.95, 1.7, 0xffc0b0);
      for (const [x, y, r] of [[3.9, 4.4, 0.42], [4.2, 5.3, 0.55]]) lump(b, r, 0xffffff, x, y, 0, 1, 1, 1, { grad: 1 });
    }, 1.05, 0.7, -2.0);
  },
];

// ---------- 1 Grand Pier ----------
const PIER = [
  // the pavilion theatre: cream walls, two copper-green domes and a sunburst over the door
  (b, side) => {
    const wall = 0xfff0d8, gr = 0x1fae9a; block(b, 7.2, wall, 0xe0344a); shop(b, 0xe0344a, 0xe0344a, 0xe0344a, 0xffd21f);
    for (const x of [-2.6, 2.6]) win(b, x, 5.1, 0.05, 1.2, 1.4, 0xe0344a, GLASS, 'arch');
    onEnd(b, side, () => { for (const x of [-1.15, 1.15]) for (const y of [1.8, 4.9]) win(b, x, y, 0.05, 1.1, 1.4, 0xe0344a, GLASS, 'arch'); });
    for (const s of [-1, 1]) { b.cyl(1.35, 1.35, 2.6, wall, s * 2.75, 8.4, -1.6, 0, 0, 0, { seg: 10 }).cyl(1.65, 1.65, 0.35, 0xe0344a, s * 2.75, 9.6, -1.6, 0, 0, 0, { seg: 10 }); lump(b, 1.6, gr, s * 2.75, 10.6, -1.6, 1, 1.05, 1); b.cone(0.5, 1.7, gr, s * 2.75, 12.6, -1.6, 0, 0, 0, { seg: 8 }).sph(0.26, 0xffd21f, s * 2.75, 13.5, -1.6, 1, 1, 1, { seg: 6 }); }
    // the sunburst: a half circle of gold and red rays
    b.add(new THREE.CylinderGeometry(3.0, 3.0, 0.5, 14, 1, false, PI / 2, PI), 0xe0344a, 0, 7.4, -0.1, PI / 2, 0, 0); for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i + 0.5) * PI / 7; b.cone(0.48, 2.0, 0xffd21f, Math.sin(a) * 1.7, 7.5 + Math.cos(a) * 1.7, 0.2, 0, 0, -a + PI, { seg: 4 }); } star(b, 0.95, 0xffffff, 0, 7.7, 0.4);
  },
  // the pier organ: a violet hall crowned with gold pipes, and a horn that sings
  (b, side) => {
    const wall = 0x9a7af0; block(b, 5.8, wall, 0xffffff); shop(b, 0xffffff, 0xffc928, 0xffc928);
    onEnd(b, side, () => { for (const x of [-1.15, 1.15]) win(b, x, 1.9, 0.05, 1.2, 1.6, 0xffffff); for (let i = 0; i < 5; i++) { b.box(0.72, 1.5, 0.2, 0xffffff, -1.6 + i * 0.8, 4.4, 0.06, 0, 0, 0, FLAT); if (i < 4 && i !== 1) b.box(0.42, 0.85, 0.3, 0x2b2a55, -1.2 + i * 0.8, 4.72, 0.1, 0, 0, 0, FLAT); } });
    for (let i = 0; i < 7; i++) { const k = 3 - Math.abs(i - 3), H = 2.8 + k * 1.25, x = -3.3 + i * 1.1; b.cyl(0.5, 0.5, H, 0xffd84a, x, 6 + H / 2, -3.7, 0, 0, 0, { seg: 9, sharp: true }).cone(0.5, 0.7, 0xf0a020, x, 6.2, -3.7, PI, 0, 0, { seg: 9 }).box(0.5, 0.45, 0.2, 0x5a3a9a, x, 7.4, -3.2, 0, 0, 0, SHARP); }
    perch(b, side, 6.1, () => { b.cyl(1.0, 1.4, 1.5, 0xe0344a, 0, 0.75, 0, 0, 0, 0, { seg: 10, sharp: true }).cyl(2.35, 0.75, 2.3, 0xff8a2a, 0, 2.9, 0.9, PI / 2 - 0.15, 0, 0, { seg: 12, sharp: true }).cyl(2.1, 2.1, 0.12, 0xb83a2a, 0, 2.75, 2.05, PI / 2 - 0.15, 0, 0, { seg: 12, sharp: true }); eyes(b, 0.85, 3.45, 2.1, 0.52); grin(b, 2.35, 2.25, 0.75); }, 1.0, 1.4, -1.3);
  },
  // the aquarium: a big round tank, and a puffer fish who has come up for a look
  (b, side) => {
    const wall = 0x2f8fe0; block(b, 6.8, wall, 0xffffff); shop(b, 0xffffff, 0xffc928, 0xff7a3a);
    win(b, -1.9, 5.0, 0.05, 1.7, 0, 0xffffff, 0x8ff0f0, 'round'); win(b, 1.9, 5.0, 0.05, 1.7, 0, 0xffffff, 0x8ff0f0, 'round');
    onEnd(b, side, () => { win(b, 0, 3.7, 0.05, 3.6, 0, 0xffffff, 0x7ff0f0, 'round'); lump(b, 0.75, 0xff7a3a, -0.2, 3.9, 0.2, 1.25, 0.85, 0.25); b.cone(0.55, 0.8, 0xff7a3a, 0.95, 3.9, 0.2, 0, 0, PI / 2, { seg: 4 }); lump(b, 0.17, 0xffffff, -0.65, 4.05, 0.4); lump(b, 0.09, 0x22305a, -0.7, 4.05, 0.55); b.cap(0.2, 1.0, 0x1f9a6a, 1.0, 2.6, 0.12, 0, 0, 0.15, { seg: 6 }).cap(0.2, 0.7, 0x1f9a6a, -0.9, 2.5, 0.12, 0, 0, -0.15, { seg: 6 }); });
    perch(b, side, 7.0, () => {
      const c = 0xffd23a; ball(b, 2.35, c, 0, 2.5, 0, 1.05, 0.95, 0.95); lump(b, 1.9, 0xfff6e0, 0, 1.65, 0.75, 1.05, 0.75, 0.9);
      for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.42; b.cone(0.3, 0.95, 0xff8a2a, Math.sin(a) * 2.6, 2.5 + Math.cos(a) * 2.4, -0.1, 0, 0, -a, { seg: 5 }); } for (const s of [-1, 1]) lump(b, 0.95, 0xff8a2a, s * 2.7, 2.0, 0.1, 0.9, 0.7, 0.3);
      eyes(b, 1.0, 3.2, 1.7, 0.62); b.tor(0.36, 0.17, 0xff6a5a, 0, 2.1, 2.35, 0, 0, 0, { seg: 10, tseg: 6 });
    }, 1.05);
  },
];

// ---------- 2 Old Harbour ----------
const HARBOUR = [
  // the boat house: an old boat turned over makes a splendid roof
  (b, side) => {
    const wall = 0xfff0d0, hullC = 0x2458b8; block(b, 5.2, wall, 0x2458b8, { w: 7.6 }); win(b, -1.6, 2.0, 0.05, 2.6, 2.3, 0x2458b8, 0x1fa8a0); win(b, 2.2, 1.8, 0.05, 1.3, 2.4, 0x2458b8, 0xe8483a);
    onEnd(b, side, () => { win(b, 0, 2.1, 0.05, 2.6, 2.4, 0x2458b8, NIGHT); b.box(0.2, 2.4, 0.3, 0x2458b8, 0, 2.1, 0.1, 0, 0, 0, SHARP); }, 3.8);
    // the hull: five planks a side, closing up to the keel
    const pts = [[3.4, 0], [3.5, 1.2], [3.1, 2.5], [2.2, 3.7], [0.35, 4.7]], s = new THREE.Shape(); s.moveTo(-pts[0][0], 0); for (const [x, y] of pts) s.lineTo(x, y); for (const [x, y] of [...pts].reverse()) s.lineTo(-x, y); s.closePath();
    b.at(0, 5.2, -D / 2, PI / 2, () => b.add(new THREE.ExtrudeGeometry(s, { depth: 8.6, bevelEnabled: false }), (x, y) => (y < 6.3 ? 0xffffff : y < 6.8 ? 0xe8483a : hullC), 0, 0, -4.3));
    b.box(9.4, 0.5, 0.5, 0xe8483a, 0, 9.95, -D / 2).box(0.35, 4.6, 0.5, 0xe8483a, side * 4.4, 7.6, -D / 2);
    onEnd(b, side, () => { b.cyl(1.35, 1.35, 0.2, 0xffffff, 0, 7.5, 0, PI / 2, 0, 0, { seg: 16, sharp: true }); b.tor(0.7, 0.16, 0x24366e, 0, 7.35, 0.16, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 }).box(0.24, 1.7, 0.2, 0x24366e, 0, 7.45, 0.16, 0, 0, 0, SHARP).box(0.9, 0.22, 0.2, 0x24366e, 0, 7.95, 0.16, 0, 0, 0, SHARP).tor(0.22, 0.09, 0x24366e, 0, 8.4, 0.16, 0, 0, 0, { seg: 8, tseg: 4 }); }, 4.55);
    b.cyl(0.45, 0.45, 2.6, 0xe8483a, side * -2, 10.3, -2.9, 0, 0, 0, { seg: 8 }).cyl(0.6, 0.6, 0.4, 0xffffff, side * -2, 11.6, -2.9, 0, 0, 0, { seg: 8 });
  },
  // the fish market: one enormous catch, very pleased with himself
  (b, side) => {
    const wall = 0x2fb8b0; block(b, 6.4, wall, 0xffffff); shop(b, 0xffffff, 0xff7a3a, 0x24509a); for (const x of [-2.5, 0, 2.5]) win(b, x, 4.8, 0.05, 1.3, 1.2, 0xffffff, NIGHT);
    onEnd(b, side, () => { b.box(4.3, 1.7, 0.2, 0x24366e, 0, 4.7, 0.05); word(b, 'FISH', 0, 4.7, 0.2, 1.0, 0xffe08a, true); for (const x of [-1.15, 1.15]) win(b, x, 1.9, 0.05, 1.2, 1.7, 0xffffff, NIGHT); });
    for (const x of [-1.6, 1.6]) b.cyl(0.18, 0.18, 1.6, 0x24366e, x, 7.2, -2.3, 0, 0, 0, { seg: 6, sharp: true });
    b.at(0, 6.7, -2.2, side * 0.5, () => {      // side-on, nose to Robyn
      const c = 0x5a9cf0, k = side; ball(b, 2.4, c, k * 1.0, 2.6, 0, 1.35, 0.92, 0.72); lump(b, 2.0, 0xf2f8ff, k * 1.2, 1.75, 0.15, 1.35, 0.7, 0.75); b.cone(1.5, 2.6, c, k * -2.6, 2.7, 0, 0, 0, k * -PI / 2, { seg: 6 });
      for (const s of [-1, 1]) b.cone(1.0, 2.4, 0xff8a2a, k * -4.0, 2.7 + s * 1.1, 0, 0, 0, s > 0 ? k * 0.55 : PI - k * 0.55, { seg: 4 }); b.cone(1.1, 2.2, 0xff8a2a, k * 0.4, 5.2, 0, 0, 0, k * 0.5, { seg: 4 }); lump(b, 0.9, 0xff8a2a, k * 0.2, 2.2, 1.7, 1.2, 0.6, 0.3);
      b.at(k * 2.7, 2.9, 0.4, side * 0.55, () => { eyes(b, 0.8, 0.45, 1.05, 0.58); b.tor(0.62, 0.17, 0xff9a9a, 0, -0.65, 1.3, 0, 0, PI, { arc: PI, seg: 8, tseg: 5 }); });
    });
  },
  // the crane loft: a tall warehouse whose crane has picked up more than a crate
  (b, side) => {
    const wall = 0xf0566a, y = 0xffc928; block(b, 9.6, wall, 0xffe6c8); win(b, 0, 2.0, 0.05, 3.6, 2.8, 0xffe6c8, 0x24509a);
    for (const yy of [5.3, 7.9]) for (const x of [-2.4, 2.4]) win(b, x, yy, 0.05, 1.3, 1.4, 0xffe6c8, NIGHT);
    onEnd(b, side, () => { for (const x of [-1.15, 1.15]) for (const yy of [1.9, 4.9, 7.7]) win(b, x, yy, 0.05, 1.1, 1.4, 0xffe6c8, NIGHT); });
    b.prism(W + 0.6, 2.8, D + 0.6, 0x3a4a9a, 0, 9.8, -D / 2).box(0.7, 0.7, 7.6, y, side * 1.2, 11.0, -1.9).box(0.45, 4.4, 0.45, y, side * 1.2, 12.0, -3.4, 0, 0, 0, SHARP).box(0.3, 0.3, 5.6, y, side * 1.2, 12.6, -0.9, 0.5, 0, 0, SHARP).cyl(0.07, 0.07, 3.0, 0x24366e, side * 1.2, 9.4, 0.9, 0, 0, 0, { seg: 5, sharp: true });
    b.at(side * 1.2, 5.0, 0.35, side * 0.7, () => { WHO.lobster(b); }, 0.72); b.box(2.5, 1.5, 1.7, 0xf0b860, side * 1.2, 5.3, 0.75).box(2.6, 0.3, 1.75, 0xc8813a, side * 1.2, 5.3, 0.77, 0, 0, 0, SHARP);
  },
];

// ---------- 3 Midnight Funfair ----------
const FAIR = [
  // the moonlight ride: the moon himself, in his nightcap
  (b, side) => {
    const wall = 0x12a0b8, t = 0xffd21f; block(b, 6.2, wall, t); shop(b, t, 0xff3f8f, 0xff3f8f, 0xffffff, NIGHT); for (const x of [-2.5, 0, 2.5]) star(b, 0.9, t, x, 4.8, 0.05, { glow: true, grad: 1 });
    onEnd(b, side, () => { b.cyl(1.7, 1.7, 0.2, 0xff3f8f, 0, 3.4, 0.05, PI / 2, 0, 0, { seg: 18, sharp: true }); star(b, 1.35, 0xffe27a, 0, 3.4, 0.2, { glow: true, grad: 1 }); bulbs(b, 5, -2.1, 2.1, 5.8, 0.25); });
    perch(b, side, 6.4, () => {
      ball(b, 2.4, 0xfff0a8, 0, 2.5, 0, 1, 1, 0.85, { glow: true, grad: 0.72 }); for (const [x, y, r] of [[1.55, 1.3, 0.4], [-1.7, 2.7, 0.3], [1.0, 0.8, 0.25]]) b.cyl(r, r, 0.2, 0xf0c860, x, y, 1.45, PI / 2, 0, 0, { ...LIT, seg: 9 }); eyes(b, 0.8, 2.9, 1.8, 0.52, 0x2a2470, 0xf0c860); grin(b, 2.0, 2.0, 0.75); cheeks(b, 1.5, 2.1, 1.55, 0xff9a7a);
      b.tor(1.95, 0.42, 0xffffff, 0, 4.0, 0, PI / 2 + 0.1, 0, 0, { seg: 12, tseg: 6 }).cone(1.95, 2.4, 0x3f6ff0, 0.15, 5.2, -0.1, 0, 0, -0.12, { seg: 10 }).cone(0.85, 2.2, 0x3f6ff0, 1.25, 6.0, 0, 0, 0, -1.9, { seg: 8 }).sph(0.5, 0xffffff, 2.3, 5.6, 0, 1, 1, 1, { seg: 7 });
    }, 1.0);
  },
  // the helter-skelter: a striped tower with a slide curling down it
  (b, side) => {
    const cz = -2.4, r0 = 2.9, r1 = 1.6, H = 10; b.box(8.2, 3.4, D + 0.6, 0x3a2f8a, 0, -1.75, cz).box(8.2, 1.4, D, 0x3f6ff0, 0, 0.7, cz).box(8.5, 0.3, D + 0.3, 0xffd21f, 0, 1.4, cz); bulbs(b, 6, -3.6, 3.6, 1.0, 0.2);
    for (let i = 0; i < 5; i++) { const a = r0 + (r1 - r0) * i / 5, c = r0 + (r1 - r0) * (i + 1) / 5; b.cyl(c, a, H / 5, i % 2 ? 0xfff4e0 : 0xff3f6a, 0, 1.4 + (i + 0.5) * H / 5, cz, 0, 0, 0, { seg: 14, sharp: true, grad: 0.95 }); }
    const n = 30, turns = 2.3, P = (i, dr, dy) => { const t = i / n, a = t * turns * 2 * PI + PI * 0.4, r = (r0 + (r1 - r0) * t) + dr; return [Math.sin(a) * r, 1.8 + t * (H - 2.2) + dy, cz + Math.cos(a) * r]; };
    const top = [], rim = []; for (let i = 0; i < n; i++) { const a = P(i, -0.2, 0), c = P(i + 1, -0.2, 0), d = P(i + 1, 1.0, 0), e = P(i, 1.0, 0), f = P(i + 1, 1.05, 0.5), g = P(i, 1.05, 0.5), p = P(i, 1.0, -0.3), q = P(i + 1, 1.0, -0.3); top.push([a, e, d], [a, d, c], [a, d, e], [a, c, d]); rim.push([p, q, f], [p, f, g], [p, f, q], [p, g, f]); }
    b.flat(top, 0x2fd0e0, 0, 0, 0, 0, 0, 0, { grad: 1 }).flat(rim, 0xffd21f, 0, 0, 0, 0, 0, 0, { grad: 1 });
    b.cyl(2.2, 1.9, 0.4, 0xffd21f, 0, 11.5, cz, 0, 0, 0, { seg: 14 }).cyl(1.3, 1.3, 1.3, NIGHT, 0, 12.2, cz, 0, 0, 0, { ...LIT, seg: 10 }).cone(2.2, 2.6, 0x3f6ff0, 0, 14.1, cz, 0, 0, 0, { seg: 12 }); star(b, 0.7, 0xffe27a, 0, 15.8, cz, { glow: true, grad: 1 });
  },
  // the big top: a striped tent with an elephant doing her star turn
  (b, side) => {
    const n = 16, cz = -2.4; b.box(8.7, 3.4, D + 0.6, 0x3a2f8a, 0, -1.75, cz);
    const seg = (rt, rb, h, y, i, c, o) => b.add(new THREE.CylinderGeometry(rt, rb, h, 1, 1, true, i * 2 * PI / n, 2 * PI / n), c, 0, y, cz, 0, 0, 0, 1.12, 1, 0.68, o);
    for (let i = 0; i < n; i++) { const c = i % 2 ? 0xfff4ea : 0xff3f8f; seg(3.6, 3.6, 4.6, 2.3, i, c, { grad: 0.9 }); seg(2.2, 4.0, 1.7, 5.3, i, c, { grad: 1 }); seg(4.0, 3.9, 0.6, 4.35, i, i % 2 ? 0xff3f8f : 0xffd21f, { grad: 1 }); }
    b.box(2.2, 3.0, 0.3, 0xffd21f, 0, 1.5, 0.1).box(1.7, 2.6, 0.3, NIGHT, 0, 1.4, 0.18, 0, 0, 0, LIT).cyl(2.6, 2.8, 0.6, 0x3f6ff0, 0, 6.2, cz + 0.2, 0, 0, 0, { seg: 12 });
    perch(b, side, 6.4, () => WHO.elephant(b), 1.1, 0.5, -2.2); for (const s of [-1, 1]) pennant(b, s * 3.6, 4.6, cz, 0xffd21f, 2.4);
  },
];

// ---------- 4 Storm Point ----------
const STORM = [
  // the lighthouse: short, stout and very well lit
  (b, side) => {
    const cz = -2.5; b.box(8.4, 3.4, D + 0.6, 0x4a5a80, 0, -1.75, cz); b.box(7.8, 3.0, D, 0xffffff, 0, 1.5, cz, 0, 0, 0, { grad: 0.9 }).prism(8.3, 1.8, D + 0.4, 0x2f6fd0, 0, 3.0, cz); win(b, 0, 1.4, 0.05, 1.3, 2.0, 0x2f6fd0, 0xffc928); for (const s of [-1, 1]) win(b, s * 2.5, 1.6, 0.05, 1.3, 1.2, 0x2f6fd0, NIGHT);
    onEnd(b, side, () => win(b, 0, 1.6, 0.05, 1.8, 1.4, 0x2f6fd0, NIGHT), 3.9);
    for (let i = 0; i < 5; i++) b.cyl(2.35 - i * 0.16, 2.51 - i * 0.16, 1.7, i % 2 ? 0xffffff : 0xf0384e, 0, 2.6 + i * 1.7, cz, 0, 0, 0, { seg: 14, sharp: true, grad: 0.95 });
    b.cyl(2.3, 2.0, 0.45, 0x2f4a90, 0, 10.4, cz, 0, 0, 0, { seg: 14 }).cyl(1.3, 1.3, 1.9, 0xfff0a0, 0, 11.5, cz, 0, 0, 0, { ...LIT, seg: 12 }).dome(1.7, 0xf0384e, 0, 12.4, cz, 0, 0, 0, 1, 0.9, 1, { seg: 12 }).sph(0.35, 0xffc928, 0, 14.1, cz, 1, 1, 1, { seg: 7 });
    b.at(0, 7.3, cz, side * 0.95, () => { eyes(b, 0.72, 0.6, 1.8, 0.52); grin(b, -0.35, 1.95, 0.6, 0x24366e); });
  },
  // the umbrella house: a puffin who came prepared
  (b, side) => {
    const wall = 0xff7f5a; block(b, 5.8, wall, 0xffffff); win(b, -1.6, 1.7, 0.05, 3.0, 1.6, 0xffffff, NIGHT); win(b, 2.2, 1.5, 0.05, 1.3, 2.4, 0xffffff, 0x2f6fd0); for (const x of [-2.2, 0, 2.2]) win(b, x, 4.4, 0.05, 1.2, 1.2, 0xffffff, NIGHT);
    onEnd(b, side, () => { for (const x of [-1.15, 1.15]) for (const y of [1.7, 4.4]) win(b, x, y, 0.05, 1.2, 1.3, 0xffffff, NIGHT); });
    perch(b, side, 6.0, () => WHO.puffin(b, { bare: true }), 0.95, 0.7, -2.0); b.cyl(0.14, 0.14, 6, 0x7a4a26, side * -1.4, 8.8, -2.6, 0, 0, 0, { seg: 6, sharp: true });
    for (let i = 0; i < 10; i++) b.add(new THREE.SphereGeometry(4.1, 1, 4, i * PI / 5, PI / 5, 0, PI * 0.42), i % 2 ? 0xffffff : 0xffc91f, side * -0.6, 9.6, -2.4, 0, 0, 0, 1, 0.72, 0.85, { grad: 0.92 }).add(inside(4.0, i), 0xd88a20, side * -0.6, 9.55, -2.4, 0, 0, 0, 1, 0.72, 0.85, { grad: 1 });
    b.cone(0.3, 1.0, 0xffffff, side * -0.6, 12.9, -2.4, 0, 0, 0, { seg: 6 });
  },
  // the lifeboat station: the big blue doors are open and the boat is ready to go
  (b, side) => {
    const wall = 0xf4f8ff, t = 0xf0384e; block(b, 6.6, wall, t, { d: 4.4 }); b.prism(W + 0.8, 2.8, 5, t, 0, 6.8, -2.2); win(b, 0, 2.0, 0.05, 5.0, 2.6, 0x2f6fd0, 0x24366e, 'sq'); for (const s of [-1, 1]) win(b, s * 2.4, 5.2, 0.05, 1.2, 1.1, 0x2f6fd0, NIGHT);
    // the boat looks out of the door, with a lifebelt above it
    lump(b, 1.9, 0xff7a1f, 0, 1.6, 0.0, 1.05, 0.72, 0.8); b.box(4.2, 0.4, 1.3, 0xffffff, 0, 2.7, 0.4); eyes(b, 0.75, 3.3, 0.75, 0.48); grin(b, 1.75, 1.45, 0.6, 0xffffff);
    onEnd(b, side, () => { for (let i = 0; i < 8; i++) b.tor(1.25, 0.36, i % 2 ? 0xffffff : 0xff6a1f, -side * 0.3, 4.4, 0.2, 0, 0, i * PI / 4, { arc: PI / 4, seg: 3, tseg: 6 }); win(b, -side * 0.3, 1.6, 0.05, 1.8, 1.3, 0x2f6fd0, NIGHT); });
    b.cyl(1.0, 1.0, 1.6, wall, side * 1.6, 10.0, -2.2, 0, 0, 0, { seg: 8 }).cone(1.35, 1.6, 0x2f6fd0, side * 1.6, 11.6, -2.2, 0, 0, 0, { seg: 8 }).sph(0.5, 0xffc928, side * 1.6, 9.9, -1.2, 1, 1, 0.6, { glow: true, seg: 8 });
  },
];
// the underside of an umbrella panel
function inside(r, i) { const g = new THREE.SphereGeometry(r, 1, 4, i * PI / 5, PI / 5, 0, PI * 0.42), a = g.index.array; for (let k = 0; k < a.length; k += 3) { const t = a[k]; a[k] = a[k + 1]; a[k + 1] = t; } return g; }

// ---------- 5 Sandcastle Bay ----------
const SAND = 0xffe0a0, SAND2 = 0xf0b86a;
const battlements = (b, r, y, x, z, n = 8) => { for (let i = 0; i < n; i++) { const a = i * 2 * PI / n; b.box(0.75, 0.8, 0.6, SAND, x + Math.sin(a) * r, y, z + Math.cos(a) * r, 0, a, 0, SHARP); } };
const BAY = [
  // the bucket castle: two sand towers, one with the bucket still on its head
  (b, side) => {
    const cz = -2.5; b.box(8.6, 3.4, D + 0.6, SAND2, 0, -1.75, cz).box(7.4, 4.6, 3.8, SAND, 0, 2.3, cz); for (let i = 0; i < 4; i++) b.box(0.95, 0.8, 0.7, SAND, -2.6 + i * 1.75, 5.0, -0.9);
    win(b, 0, 1.4, -0.6, 1.8, 1.8, SAND2, 0x9a5a3a, 'arch');
    b.cyl(1.55, 1.95, 7.2, SAND, side * -2.2, 3.6, cz, 0, 0, 0, { seg: 12 }).cyl(1.8, 1.8, 0.5, SAND2, side * -2.2, 7.2, cz, 0, 0, 0, { seg: 12 }); battlements(b, 1.5, 7.75, side * -2.2, cz, 7); pennant(b, side * -2.2, 7.4, cz, 0x2f8fe0, 3.2);
    b.cyl(2.0, 2.4, 6.4, SAND, side * 1.8, 3.2, cz, 0, 0, 0, { seg: 12 }).cyl(2.5, 2.5, 0.5, SAND2, side * 1.8, 6.3, cz, 0, 0, 0, { seg: 12 });
    b.at(side * 1.8, 6.5, cz, side * 0.95, () => { b.cyl(1.7, 2.45, 4.2, 0xf0384e, 0, 2.1, 0, 0, 0, 0, { seg: 14 }).cyl(2.65, 2.65, 0.55, 0xffffff, 0, 0.3, 0, 0, 0, 0, { seg: 14 }).cyl(1.8, 1.8, 0.4, 0xffffff, 0, 4.2, 0, 0, 0, 0, { seg: 14 }); eyes(b, 0.8, 2.6, 1.95, 0.55); grin(b, 1.7, 2.25, 0.7); cheeks(b, 1.4, 1.6, 1.75, 0xffa0a0); b.tor(2.1, 0.14, 0xffd21f, 0, 4.0, 0, 0, 0, 0, { arc: PI, seg: 12, tseg: 5 }); });
    onEnd(b, side, () => { win(b, 0, 3.4, 0.0, 1.0, 1.4, SAND2, 0x9a5a3a, 'arch'); }, 4.05);
    b.box(0.4, 4.6, 0.3, 0xffd21f, side * -0.3, 7.0, -1.6, 0, 0, side * 0.25).box(1.5, 1.9, 0.3, 0x2f8fe0, side * -0.95, 9.9, -1.6, 0, 0, side * 0.25);
  },
  // the surf house: the roof is a wave about to break
  (b, side) => {
    const wall = 0xffffff, bl = 0x2f7fe8; block(b, 5.6, wall, 0xff8a2a); shop(b, 0xff8a2a, 0xffc928, 0xff8a2a);
    onEnd(b, side, () => { b.box(4.1, 1.6, 0.2, 0xff5f6a, 0, 4.4, 0.05); word(b, 'SURF', 0, 4.4, 0.2, 0.95, 0xffffff, true); for (const x of [-1.15, 1.15]) win(b, x, 1.8, 0.05, 1.2, 1.6, 0xff8a2a); });
    // the wave: a curl drawn from the side, as long as the house is deep
    const s = new THREE.Shape(); s.moveTo(-4.3, 0); s.quadraticCurveTo(-2.2, 1.6, -1.6, 3.4); s.quadraticCurveTo(-0.8, 6.2, 1.9, 6.0); s.quadraticCurveTo(4.0, 5.6, 4.1, 3.4); s.quadraticCurveTo(3.0, 4.6, 1.9, 4.0); s.quadraticCurveTo(0.9, 3.0, 1.9, 1.5); s.quadraticCurveTo(2.8, 0.5, 4.3, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 6 }); if (side < 0) g.rotateY(PI).translate(0, 0, D);
    b.add(g, bl, 0, 5.8, -D, 0, 0, 0, 1, 1, 1, { grad: 0.8 }); for (const [x, y, r] of [[1.0, 6.1, 0.8], [2.3, 5.9, 0.9], [3.4, 5.1, 0.85], [4.1, 3.9, 0.75]]) for (const z of [-1.2, -3.8]) lump(b, r, 0xffffff, side * x, 5.8 + y, z, 1, 0.85, 1.9);
    for (const [x, c, c2] of [[-3.1, 0xffd21f, 0xff5f6a], [-1.8, 0xff5f98, 0xffffff]]) { b.sph(1, c, side * x, 4.6, 0.6, 0.62, 3.6, 0.12, { seg: 10 }).box(0.2, 5.6, 0.1, c2, side * x, 4.6, 0.7, 0, 0, 0, FLAT); }
  },
  // the shell house: somebody has moved in upstairs
  (b, side) => {
    const wall = 0xff9ab8, sh = [0xfff0dc, 0xffb48a]; block(b, 5.2, wall, 0xffffff); shop(b, 0xffffff, 0x2fb8c8, 0x2fb8c8); onEnd(b, side, () => { for (const x of [-1.15, 1.15]) win(b, x, 2.6, 0.05, 1.5, 0, 0xffffff, GLASS, 'round'); });
    // a spiral shell, each turn smaller than the last, with a hermit crab looking out
    b.at(side * -0.4, 5.3, -2.5, side * 0.95, () => {
      for (const [r, x, y, z] of [[2.7, 0, 2.5, -0.6], [2.0, -1.6, 4.3, -0.9], [1.4, -2.7, 5.6, -1.1], [0.85, -3.5, 6.6, -1.2]]) (r > 1.5 ? ball : lump)(b, r, sh[r > 2.5 || r === 1.4 ? 0 : 1], x, y, z, 1.05, 0.9, 0.9);
      b.cyl(1.9, 1.7, 0.4, 0xffffff, 0.5, 2.1, 1.7, PI / 2, 0, 0, { seg: 14 }).cyl(1.6, 1.6, 0.1, 0xc8506a, 0.5, 2.1, 1.92, PI / 2, 0, 0, { seg: 14, sharp: true });
      b.at(0.5, 0.35, 1.7, 0, () => WHO.lobster(b, 0xf0453a), 0.82);
    });
  },
];

export const SEASIDE_STREET = {
  0: S([0xff9a86, 0x6fd0d8, 0xb8a4f4, 0xf27fa8], [0x2f7fc8, 0xf0486a], 0xffffff, 'gable', 'sq', [(b) => WHO.donkey(b), (b) => CHARS.gull(b, {}), (b) => WHO.sun(b), (b) => CHARS.cone(b, {})], { own: PROM }),
  1: S([0xff8f7a, 0xffc05a, 0x5fd0c0, 0xb09af0], [0x2f5fc8, 0xe0344a], 0xffffff, 'dome', 'arch', [(b) => WHO.bather(b), (b) => WHO.seal(b), (b) => CHARS.gull(b, { c: C.red, hat: 'top' })], { own: PIER, flags: [0xe0344a, 0xffffff, 0x2f5fc8, 0xffc928] }),
  2: S([0x4f8fe0, 0xe89a4a, 0xffe6b8, 0xb8586a], [0xe8483a, 0x24509a], 0xfff0d8, 'gable', 'sq', [(b) => WHO.pelican(b), (b) => WHO.cat(b), (b) => WHO.walrus(b)], { own: HARBOUR, flags: [0x24509a, 0xffffff, 0xe8483a, 0xffc928] }),
  3: S([0xf03f8f, 0xb83a8a, 0x3f6ff0, 0x8a4fd8], [0x12a8c0, 0xff3f6a], 0xffd21f, 'dome', 'arch', [(b) => WHO.horse(b), (b) => WHO.popcorn(b)], { own: FAIR, night: 1, flags: null }),
  4: S([0x4fb8c8, 0x7a6a9a, 0xf59aa8, 0x4f8a94], [0xf0384e, 0x2f6fd0], 0xffffff, 'gable', 'sq', [(b) => WHO.puffin(b), (b) => WHO.cloud(b), (b) => WHO.seal(b, { c: 0x7f9ac8, hat: (q) => souwester(q, 3.55) })], { own: STORM, right: 0, night: 1, flags: [0xffc928, 0xf0384e, 0xffffff] }),
  5: S([0xff9a86, 0xff9f7a, 0x8fa8f8, 0xffb8c8], [0xffb52a, 0xf0486a], 0xffffff, 'gable', 'round', [(b) => WHO.turtle(b), (b) => WHO.starfish(b), (b) => WHO.dolphin(b)], { own: BAY }),
};

// the two colours of each level's trams
export const SEASIDE_TRAMS = {
  0: [0xe8344e, 0x1fb5c4],
  1: [0xff8a1f, 0x3a4fd0],
  2: [0x1f9a94, 0xe85a3a],
  3: [0xff3f8f, 0x12a8c8],
  4: [0xff7a1f, 0x2f7fd0],
  5: [0xff5f5a, 0x8a5ae8],
};

// ---------- trams with a shape of their own ----------
// a boat's hull seen from above: square at the back and rounded at the bow, h tall with its foot at y
function boat(b, w, h, len, r, c, y, o) {
  const x = w / 2, z = len / 2, s = new THREE.Shape(); s.moveTo(-x, z); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x * 0.86, -z, 0, -z); s.quadraticCurveTo(x * 0.86, -z, x, -z + r); s.lineTo(x, z); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 }); g.rotateX(-PI / 2);
  return b.add(g, c, 0, y, 0, 0, 0, 0, 1, 1, 1, o);
}
// what both boats share: a hull with a flat deck, and a face at the bow
function boatCar(b, c, low, band) {
  wheels(b); boat(b, 1.9, 0.45, 5.9, 0.7, low, 0.28); boat(b, 2.0, 0.62, 5.96, 0.75, c, 0.7, { grad: 0.85 }); boat(b, 2.08, 0.16, 6, 0.8, band, 1.22, { grad: 1 }); boat(b, 1.96, 0.13, 5.9, 0.75, c, 1.37, { grad: 1 });
  for (const s of [-1, 1]) b.sph(0.17, 0xffffff, s * 0.36, 1.02, 2.93, 1, 1.15, 0.5, { seg: 8, grad: 1 }).sph(0.09, 0x22305a, s * 0.34, 1.0, 3.0, 1, 1.15, 0.4, { seg: 6, grad: 1 }); b.tor(0.22, 0.04, 0xffffff, 0, 0.82, 2.98, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
}
function cabin(b, c, wall, roof) {
  boat(b, 1.86, 1.4, 5.5, 0.6, wall, 1.45, { grad: 0.92 }); boat(b, 2.02, 0.26, 5.8, 0.7, roof, 2.82);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.box(0.08, 0.66, 0.9, 0x24366e, s * 0.93, 2.25, -2.0 + i * 1.2, 0, 0, 0, SHARP).box(0.1, 0.5, 0.74, 0x9fe4fa, s * 0.94, 2.25, -2.0 + i * 1.2, 0, 0, 0, SHARP);
  b.box(1.36, 0.72, 0.1, 0x24366e, 0, 2.25, 2.72, 0, 0, 0, SHARP); for (const s of [-1, 1]) b.box(0.56, 0.54, 0.1, 0x9fe4fa, s * 0.33, 2.25, 2.75, 0, 0, 0, SHARP);
}
const tyres = (b) => { for (const s of [-1, 1]) for (const z of [-2, 0, 2]) b.tor(0.27, 0.08, 0x2a3048, s * 0.99, 0.88, z, 0, PI / 2, 0, { seg: 10, tseg: 5 }); };
const ropes = (b) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.tor(0.52, 0.045, 0xffffff, s * 1.0, 1.18, -2.1 + i * 1.2, 0, PI / 2, PI, { arc: PI, seg: 7, tseg: 4 }); };
const sideBulbs = (b, y) => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) b.add(new THREE.IcosahedronGeometry(0.075, 0), 0xffe9a8, s * 1.01, y, -2.55 + i * 0.85, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 }); };

// levels whose trams have a shape of their own
export const SEASIDE_LOOKS = {
  // the harbour's barges and tugs
  2: { car(b, c) { boatCar(b, c, 0x24366e, 0xfff0d8); tyres(b); }, decker(b, c) { boatCar(b, c, 0x24366e, 0xfff0d8); tyres(b); cabin(b, c, 0xfff0d8, c); } },
  // carriages from the fair, with bulbs along their sides and a star in front
  3: {
    car(b, c) { wheels(b); hull(b, 2.06, 1.28, 0.24, 5.88, c, 0.22, 0, { grad: 0.8 }); for (const s of [-1, 1]) { b.box(0.05, 0.34, 5.5, 0xfff4e0, s * 1.02, 0.7, 0, 0, 0, 0, SHARP); for (let i = 0; i < 6; i++) b.cyl(0.3, 0.3, 0.05, 0xffd21f, s * 1.02, 1.12, -2.4 + i * 0.96, 0, 0, PI / 2, { seg: 8, sharp: true }); } sideBulbs(b, 0.7); star(b, 0.55, 0xffe27a, 0, 0.86, 2.82, { glow: true, grad: 1 }); },
    decker(b, c) { wheels(b); hull(b, 2.06, 1.1, 0.12, 5.9, c, 0.22, 0, { grad: 0.8 }); hull(b, 1.8, 1.4, 0.1, 5.5, 0xfff4e0, 1.3); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) b.box(0.06, 0.9, 0.95, NIGHT, s * 0.9, 1.95, -1.95 + i * 1.3, 0, 0, 0, LIT); } sideBulbs(b, 0.78);
      for (let i = 0; i < 6; i++) b.box(2.08, 0.34, 0.99, i % 2 ? 0xfff4e0 : c, 0, 2.72, -2.48 + i * 0.99, 0, 0, 0, SHARP); hull(b, 1.7, 0.34, 0.2, 5.2, c, 2.86); star(b, 0.5, 0xffe27a, 0, 0.8, 2.84, { glow: true, grad: 1 }); b.box(1.3, 0.9, 0.08, NIGHT, 0, 1.95, 2.76, 0, 0, 0, LIT); },
  },
  // the lifeboats
  4: { car(b, c) { boatCar(b, c, 0x24366e, 0xffffff); ropes(b); }, decker(b, c) { boatCar(b, c, 0x24366e, 0xffffff); ropes(b); cabin(b, c, 0xffffff, c); } },
  // toy beach trucks: chunky wheels, a yellow bumper and a painted star on each side
  5: {
    car(b, c) { b.box(1.7, 0.3, 5.6, 0x3a4a78, 0, 0.4, 0); hull(b, 2.0, 0.98, 0.16, 5.86, c, 0.52, 0, { grad: 0.85 }); for (const s of [-1, 1]) { for (const z of [-1.9, 1.9]) b.cyl(0.42, 0.42, 0.24, 0x3a4a78, s * 0.9, 0.42, z, 0, 0, PI / 2, { seg: 12 }).cyl(0.2, 0.2, 0.26, 0xffd21f, s * 0.91, 0.42, z, 0, 0, PI / 2, { seg: 8 }); b.box(0.05, 0.22, 5.4, 0xffffff, s * 1.0, 1.12, 0, 0, 0, 0, SHARP); } tramFace(b, c, 0.42, 2.93); b.box(2.0, 0.24, 0.2, 0xffd21f, 0, 0.42, 2.9); },
    decker(b, c, i) { SEASIDE_LOOKS[5].car(b, c, i); hull(b, 1.9, 1.5, 0.3, 5.5, 0xffffff, 1.5, 0, { grad: 0.92 }); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.box(0.06, 0.7, 0.98, 0x7fdcf4, s * 0.95, 2.25, -1.9 + k * 1.27, 0, 0, 0, SHARP); b.box(1.4, 0.7, 0.08, 0x7fdcf4, 0, 2.3, 2.74, 0, 0, 0, SHARP); hull(b, 1.5, 0.2, 0.1, 5.0, c, 2.98); },
  },
};
