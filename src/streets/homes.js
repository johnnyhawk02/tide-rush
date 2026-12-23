// Streets and trams for zones 30 to 33 (see index.js for what goes in a row): Ancient Rome, Izzi World, Pixel World and Blackpool.
// Every building here is the level's own. Most have the same plan: a low part nearest to Robyn with a giant character on it,
// and a tall plain wall in another colour behind, so that the character stands out as she comes.
import * as THREE from 'three';
import { S, ball, dim, hull, tramFace, wheels } from './tools.js';

const PI = Math.PI, SHARP = { sharp: true }, WHITE = 0xffffff, GOLD = 0xffc928;
const BLACK = 0x25262f, SNOW = 0xfaf8f2, PINK = 0xff93a8, RED = 0xe5383b, TEAL = 0x18a79c;

// ---------- flat shapes for walls: windows, doors and badges ----------
// A flat shape facing +z, filled in from its middle.
const shape = (b, pts, c, x, y, z, o) => {
  const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return b.flat(pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return [[mx, my, 0], [p[0], p[1], 0], [q[0], q[1], 0]]; }), c, x, y, z, 0, 0, 0, { grad: 1, ...o });
};
const ring = (r, n = 14, f = () => 1) => Array.from({ length: n }, (_, i) => { const a = PI / 2 + i * 2 * PI / n; return [Math.cos(a) * r * f(i), Math.sin(a) * r * f(i)]; });
const star = (r) => ring(r, 10, (i) => (i % 2 ? 0.48 : 1));
const archPts = (w, h) => { const r = w / 2, p = [[-r, 0], [r, 0]]; for (let i = 0; i <= 8; i++) { const a = i * PI / 8; p.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); } return p; };
const rectPts = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
// one window, its sill at y: a frame and a pane
const win = (b, kind, w, h, frame, pane, x, y, o) => {
  const P = kind === 'arch' ? archPts : kind === 'round' ? (a) => ring(a / 2).map(([u, v]) => [u, v + h / 2]) : rectPts, t = 0.16;
  shape(b, P(w + t * 2, h + t * 2), frame, x, y - (kind === 'round' ? 0 : t), 0.05); shape(b, P(w, h), pane, x, y, 0.1, o);
};
const wins = (b, kind, w, h, frame, pane, xs, ys, o) => { for (const y of ys) for (const x of xs) win(b, kind, w, h, frame, typeof pane === 'function' ? pane(x, y) : pane, x, y, o); };

// A plain block of wall w wide, h tall and d deep. on(where) draws on two of its walls: the front, and the end that Robyn sees first.
const block = (b, side, w, h, d, c, x, y, z, front, end) => {
  b.box(w, h, d, c, x, y + h / 2, z, 0, 0, 0, { grad: 0.78 });
  if (front) b.at(x, y, z + d / 2, 0, () => front(b));
  if (end) b.at(x + side * w / 2, y, z, side * PI / 2, () => end(b));
};
const footing = (b, c) => b.box(8.5, 3.4, 5.2, c, 0, -1.7, -2.6, 0, 0, 0, SHARP);
// a striped awning along a wall, its top edge at y
const awning = (b, w, y, c, c2 = WHITE, n = 6) => { for (let i = 0; i < n; i++) b.box(w / n, 0.14, 1.3, i % 2 ? c2 : c, -w / 2 + (i + 0.5) * w / n, y, 0.55, 0.45, 0, 0, { grad: 1, sharp: true }); };
// The usual plan: a low shop nearest to Robyn, a tall block behind it, and who() on the shop's roof, turned to meet her.
function terrace(b, side, o, who) {
  const h1 = o.h1 || 4.4, h2 = o.h2 || 12, X = -side * 2.5, k = o.kind || 'arch', g = o.lit ? { glow: true } : {}, pane = o.pane || 0x3f7fae, rows = [];
  for (let y = h1 + 1; y < h2 - 2.1; y += 2.7) rows.push(y);
  footing(b, dim(o.low, 0.55));
  const shop = (n) => (q) => { win(q, 'sq', n > 6 ? 3.4 : 2.6, 1.8, o.trim, pane, n > 6 ? side * 1.6 : -0.4, 0.8, g); if (n > 6) win(q, 'arch', 1.5, 2.6, o.trim, o.roof, -side * 2.4, 0, {}); awning(q, n, 3.3, o.stripe || o.roof); };
  block(b, side, 8.2, h1, 5, o.low, 0, 0, -2.5, shop(8), shop(4.8));
  b.box(8.6, 0.45, 5.4, o.trim, 0, h1, -2.6);
  block(b, side, 3.3, h2 - h1, 4.6, o.high, X, h1, -2.6, (q) => wins(q, k, 1.4, 1.7, o.trim, pane, [0], rows.map((y) => y - h1), g), (q) => wins(q, k, 1.2, 1.7, o.trim, pane, [-1.1, 1.1], rows.map((y) => y - h1), g));
  b.box(3.8, 0.45, 5.1, o.trim, X, h2, -2.6);
  if (o.top) b.at(X, h2 + 0.2, -2.6, 0, () => o.top(b));
  b.at(side * 1.75, h1 + 0.2, -2.0, side * 0.9, () => who(b, side), o.size || 1);
}

// ---------- faces ----------
// one eye: a white (or coloured) ball, a pupil and a catch light
const eyeAt = (b, x, y, z, r, white, iris, slit) => {
  b.sph(r, white, x, y, z, 1, 1.12, 0.62, { seg: 8, grad: 1 }).sph(r * 0.6, iris, x * 0.96, y - r * 0.04, z + r * 0.38, slit ? 0.5 : 1, slit ? 1.35 : 1.1, 0.5, { seg: 6, grad: 1 });
  b.add(new THREE.IcosahedronGeometry(r * 0.2, 0), WHITE, x * 0.96 + r * 0.18, y + r * 0.34, z + r * 0.68, 0, 0, 0, 1, 1, 0.4, { grad: 1 });
};
const small = (b, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const g = new THREE.IcosahedronGeometry(r, r < 0.37 ? 0 : 1); g.deleteAttribute('normal'); g.computeVertexNormals(); return b.add(g, c, x, y, z, 0, 0, 0, sx, sy, sz); };

// a short rounded limb
const limb = (b, r, len, c, x, y, z, rx = 0, ry = 0, rz = 0) => b.add(new THREE.CapsuleGeometry(r, len, 2, 7), c, x, y, z, rx, ry, rz);

// Izzi's head, about 4.6 tall, as she is in pets.js: black, with a narrow white blaze that widens into a long white muzzle, warm
// brown eyes, a big wet nose, her tongue out, and pricked ears whose tips flop forwards.
function izziHead(b) {
  ball(b, 1.75, BLACK, 0, 2.2, 0, 1.06, 0.98, 1);
  for (const s of [-1, 1]) {
    b.cone(0.62, 1.7, BLACK, s * 1.55, 1.45, 0.1, 0, 0, s * -2.65, { seg: 5 });                                                          // fluffy cheeks
    b.cyl(0.42, 0.78, 1.25, BLACK, s * 1.12, 4.0, -0.1, 0, PI / 4, 0, { seg: 4, sharp: true }).cone(0.58, 1.15, 0x3a3b48, s * 1.2, 4.42, 0.42, 2.0, 0, s * -0.12, { seg: 4 });      // ears
    eyeAt(b, s * 0.78, 2.62, 1.38, 0.46, WHITE, 0x7a4318);
    small(b, 0.32, 0x3a3b48, s * 0.8, 3.28, 1.36, 1.3, 0.42, 0.6);
  }
  shape(b, [[-0.42, 0], [0.42, 0], [0.24, 1.0], [0.12, 1.85], [-0.12, 1.85], [-0.24, 1.0]], SNOW, 0, 1.9, 0);
  small(b, 1, SNOW, 0, 2.75, 1.05, 0.3, 1.18, 0.78);                                                                                    // the blaze
  small(b, 1, SNOW, 0, 1.62, 1.65, 0.86, 0.66, 1.05); small(b, 0.8, SNOW, 0, 0.98, 1.3, 0.82, 0.42, 1.0);                                 // muzzle and chin
  small(b, 0.7, 0x7a2030, 0, 1.12, 1.6, 0.85, 0.3, 1.0);
  b.box(0.62, 1.05, 0.2, 0xf27c92, 0, 0.72, 2.2, 0.22);                                                                                  // tongue
  small(b, 0.4, 0x15151b, 0, 2.0, 2.55, 1.15, 0.8, 0.75);
}
// All of Izzi sitting down, about 7 tall: a fluffy white ruff and chest, a red collar with a gold tag, white socks, a white-tipped tail
function izziSits(b) {
  small(b, 1.75, BLACK, 0, 1.5, -0.35, 0.95, 1.05, 0.95); small(b, 1.35, SNOW, 0, 1.95, 0.55, 0.92, 1.2, 0.72);
  for (const s of [-1, 1]) { limb(b, 0.4, 1.3, SNOW, s * 0.62, 0.9, 1.05); small(b, 0.5, SNOW, s * 0.64, 0.25, 1.35, 1, 0.6, 1.3); small(b, 0.95, BLACK, s * 1.35, 0.75, 0.1, 0.7, 0.9, 1.15); small(b, 0.45, SNOW, s * 1.4, 0.22, 1.0, 1, 0.6, 1.4); }
  limb(b, 0.42, 1.2, BLACK, -1.75, 0.9, -0.9, 0, 0, 0.7); small(b, 0.6, SNOW, -2.35, 1.7, -0.9, 0.8, 1.1, 0.8);
  b.cyl(1.12, 1.22, 0.42, RED, 0, 3.0, 0.12, 0.16, 0, 0, { seg: 12, sharp: true }).cyl(0.34, 0.34, 0.14, GOLD, 0, 2.55, 1.4, PI / 2, 0, 0, { seg: 10 });
  b.at(0, 2.75, 0.05, 0, () => izziHead(b), 0.94);
}
// Izzi's white paws, hooked over the edge of something
const paws = (b, c, x, y, z, gap) => { for (const s of [-1, 1]) { small(b, 0.62, c, x + s * gap, y, z, 1, 0.75, 1.2); for (const k of [-1, 1]) b.box(0.07, 0.34, 0.1, 0x5a5a68, x + s * gap + k * 0.2, y, z + 0.68, 0, 0, 0, SHARP); } };

// Pixel's head, about 4.4 tall, as she is in pets.js: black and wide, tall ears that are pink inside, huge green eyes with upright pupils,
// a thin white blaze, small white whisker pads, a pink nose and white whiskers.
function pixelHead(b) {
  ball(b, 1.75, BLACK, 0, 2.0, 0, 1.18, 0.95, 0.95);
  for (const s of [-1, 1]) {
    b.cone(0.55, 1.2, BLACK, s * 1.85, 1.35, 0.1, 0, 0, s * -2.2, { seg: 5 });
    b.cone(0.9, 1.9, BLACK, s * 1.2, 4.0, -0.05, 0, PI / 4, s * -0.24, { seg: 4 }); shape(b, [[-0.36, 0], [0.36, 0], [s * 0.2, 1.15]], PINK, s * 1.18, 3.4, 0.66);
    b.at(s * 0.83, 2.2, 1.32, s * 0.12, () => shape(b, ring(0.7), 0x0d0d12, 0, 0, 0.12)); eyeAt(b, s * 0.83, 2.2, 1.32, 0.58, 0x86e04a, 0x0d0d12, 1);
    small(b, 0.46, SNOW, s * 0.33, 1.2, 1.52, 1.1, 0.8, 0.8);
    for (const k of [-1, 1]) b.box(1.5, 0.06, 0.06, WHITE, s * 1.5, 1.25 + k * 0.17, 1.6, 0, s * 0.25, s * k * 0.13, { sharp: true, grad: 1 });
  }
  small(b, 0.4, SNOW, 0, 0.82, 1.35, 1.1, 0.7, 0.8); small(b, 1, SNOW, 0, 2.35, 1.02, 0.17, 1.1, 0.72);
  small(b, 0.22, 0xff7f9c, 0, 1.52, 1.88, 1.35, 0.85, 0.8);
}
// All of Pixel sitting up, about 6.6 tall: a white bib, white paws, a teal collar with a gold bell, and her tail held high with a white tip
function pixelSits(b) {
  small(b, 1.6, BLACK, 0, 1.4, -0.3, 0.95, 1.08, 0.95); small(b, 1.05, SNOW, 0, 1.9, 0.6, 0.75, 1.2, 0.72);
  for (const s of [-1, 1]) { limb(b, 0.33, 1.3, BLACK, s * 0.5, 1.05, 0.95); small(b, 0.45, SNOW, s * 0.52, 0.26, 1.25, 1, 0.65, 1.3); small(b, 0.85, BLACK, s * 1.2, 0.7, 0.1, 0.7, 0.9, 1.15); small(b, 0.4, SNOW, s * 1.25, 0.22, 0.95, 1, 0.6, 1.4); }
  for (const [x, y, r, c] of [[-1.55, 0.6, 1.2, BLACK], [-2.05, 1.7, 0.4, BLACK], [-2.15, 2.8, 0, BLACK], [-1.98, 3.75, -0.4, SNOW]]) limb(b, 0.3, 0.95, c, x, y, -0.75, 0, 0, r);
  b.cyl(0.98, 1.08, 0.34, TEAL, 0, 2.9, 0.1, 0.16, 0, 0, { seg: 12, sharp: true }); small(b, 0.34, GOLD, 0, 2.5, 1.2);
  b.at(0, 2.7, 0.0, 0, () => pixelHead(b), 0.9);
}

// ---------- Izzi World ----------
const boneInto = (b, len, c, x, y, z, rz = 0) => { const u = Math.cos(rz), v = Math.sin(rz); b.box(len, 0.62, 0.6, c, x, y, z, 0, 0, rz); for (const s of [-1, 1]) for (const k of [-1, 1]) small(b, 0.52, c, x + s * len / 2 * u - k * 0.36 * v, y + s * len / 2 * v + k * 0.36 * u, z, 1, 1, 0.75); };
const tennis = (b, r, x, y, z) => { ball(b, r, 0xd4f03c, x, y, z); for (const s of [-1, 1]) b.tor(r * 0.82, r * 0.07, WHITE, x + s * r * 0.62, y, z, 0, PI / 2 - s * 0.35, 0, { seg: 14, tseg: 4 }); };
const IZZI = {
  // a kennel as big as a house, with Izzi looking out over its half door
  kennel(b, side) {
    footing(b, 0xa83a2c);
    block(b, side, 8, 6.6, 4.6, 0xffc63e, 0, 0, -2.7, (q) => { shape(q, archPts(4.9, 6.1), WHITE, side * 0.9, 0, 0.05); shape(q, archPts(4.3, 5.8), 0x5a2f3f, side * 0.9, 0, 0.1); for (const y of [2.1, 4.2]) q.box(1.6, 0.14, 0.12, 0xe09a24, -side * 3, y, 0.04, 0, 0, 0, SHARP); },
      (q) => { for (const y of [2.1, 4.2]) q.box(4.6, 0.14, 0.12, 0xe09a24, 0, y, 0.04, 0, 0, 0, SHARP); shape(q, ring(1.25), WHITE, 0, 3.6, 0.13); shape(q, ring(1.0), 0x3f9fe0, 0, 3.6, 0.17); });
    b.prism(9.2, 4.6, 5.6, 0xe5402f, 0, 6.5, -2.6).prism(7.6, 3.5, 0.3, 0xffd873, 0, 6.75, 0.2);
    boneInto(b, 2.8, WHITE, 0, 8.0, 0.55);
    b.box(4.9, 2.2, 0.5, 0x3f8fe0, side * 0.9, 1.1, 0.35).box(5.2, 0.3, 0.7, WHITE, side * 0.9, 2.3, 0.35);
    b.at(side * 0.9, 1.45, -0.15, side * 0.72, () => izziHead(b), 0.86);
    paws(b, SNOW, side * 0.9, 2.5, 0.75, 1.75);
  },
  // the sitting Izzi, on top of the biscuit shop
  shop(b, side) {
    terrace(b, side, { low: 0xf2563f, high: 0xffb02e, trim: 0xffffff, roof: 0x2f7fd8, stripe: 0x2f7fd8, h1: 4, h2: 11.5, pane: 0x5ab4e8, top: (q) => { q.prism(4.4, 2.6, 5.2, 0x2f7fd8, 0, 0, 0); } }, izziSits);
  },
  // a giant red water hydrant, every dog's favourite lamp-post
  hydrant(b, side) {
    footing(b, 0x8a9fb8); b.box(8.2, 0.8, 5, 0xe8eef6, 0, 0.4, -2.5);
    b.cyl(2.35, 2.35, 0.8, 0xffd23f, 0, 1.2, -2.5, 0, 0, 0, { seg: 12 }).cyl(1.9, 2.0, 6.4, RED, 0, 4.7, -2.5, 0, 0, 0, { seg: 12, grad: 0.75 }).cyl(2.4, 2.4, 0.7, 0xffd23f, 0, 8.1, -2.5, 0, 0, 0, { seg: 12 });
    b.dome(2.1, RED, 0, 8.4, -2.5, 0, 0, 0, 1, 1.15, 1, { seg: 12 }).cyl(0.6, 0.75, 0.9, 0xffd23f, 0, 11, -2.5, 0, 0, 0, { seg: 6 });
    for (const s of [-1, 1]) b.cyl(0.95, 0.95, 1.7, RED, s * 2.3, 5.6, -2.5, 0, 0, PI / 2, { seg: 10 }).cyl(1.15, 1.15, 0.6, 0xffd23f, s * 3.2, 5.6, -2.5, 0, 0, PI / 2, { seg: 8 });
    b.cyl(1.25, 1.25, 1.2, RED, 0, 5.6, -0.4, PI / 2, 0, 0, { seg: 10 }).cyl(1.45, 1.45, 0.5, 0xffd23f, 0, 5.6, 0.3, PI / 2, 0, 0, { seg: 8 });
    b.at(0, 5.6, 0.58, 0, () => shape(b, star(0.95), WHITE, 0, 0, 0));
    tennis(b, 1.25, side * 2.9, 2.0, -0.7);
  },
  // the ball shop: an orange tower with a giant tennis ball on its roof and Izzi peering over the edge at it
  balls(b, side) {
    footing(b, 0x4a5fa8);
    block(b, side, 8, 7.6, 5, 0x5a6fe0, 0, 0, -2.5, (q) => { wins(q, 'round', 1.7, 1.7, WHITE, 0xaee6ff, [-2.4, 0, 2.4], [4.9]); win(q, 'sq', 4, 1.8, WHITE, 0xaee6ff, side * 1.4, 0.8); win(q, 'arch', 1.5, 2.6, WHITE, 0xff7a4a, -side * 2.6, 0); awning(q, 7.8, 3.6, 0xffc63e); },
      (q) => { wins(q, 'round', 1.6, 1.6, WHITE, 0xaee6ff, [-1.15, 1.15], [4.9]); win(q, 'sq', 2.8, 1.8, WHITE, 0xaee6ff, 0, 0.8); awning(q, 4.8, 3.6, 0xffc63e); });
    b.box(8.6, 0.6, 5.5, WHITE, 0, 7.7, -2.5).cyl(1.5, 1.7, 0.8, 0xff7a4a, -side * 2.2, 8.3, -2.6, 0, 0, 0, { seg: 12 });
    tennis(b, 2.1, -side * 2.2, 10.5, -2.6);
    b.at(side * 1.9, 7.5, -1.7, side * 0.85, () => { izziHead(b); paws(b, SNOW, 0, 0.75, 1.75, 1.55); }, 0.98);
  },
};

// ---------- Pixel World ----------
const cushion = (b, r, c, x, y, z) => b.cyl(r, r, 0.7, c, x, y, z, 0, 0, 0, { seg: 12, sharp: true }).cyl(r * 0.82, r * 0.82, 0.2, dim(c, 1.25), x, y + 0.36, z, 0, 0, 0, SHARP);
const rope = (b, r, h, x, y, z) => { const n = Math.round(h / 0.75); for (let i = 0; i < n; i++) b.cyl(r * (i % 2 ? 0.9 : 1), r * (i % 2 ? 0.9 : 1), h / n, i % 2 ? 0xd9b87c : 0xf6e2b4, x, y + (i + 0.5) * h / n, z, 0, 0, 0, { seg: 8, sharp: true, open: true, grad: 1 }); };
const PIXEL = {
  // a cat tree as tall as a house, and Pixel at the very top
  tree(b, side) {
    footing(b, 0x8a5a9a); b.box(8.2, 0.8, 5, 0xb98ad8, 0, 0.4, -2.5);
    rope(b, 0.85, 7.6, side * 0.9, 0.8, -2.5); rope(b, 0.7, 5.0, -side * 2.6, 0.8, -2.9);
    block(b, side, 3.4, 3.2, 3.6, 0xff8a5c, -side * 2.4, 5.6, -2.7, (q) => { shape(q, ring(1.15), 0xfff1d8, 0, 1.6, 0.05); shape(q, ring(0.92), 0x5a2a4a, 0, 1.6, 0.1); }, null);
    cushion(b, 1.9, TEAL, -side * 2.4, 9.1, -2.7); cushion(b, 2.75, 0x7a3fb0, side * 0.9, 8.5, -2.5); cushion(b, 1.7, 0xffc63e, side * 2.3, 3.4, -1.9);
    b.cyl(0.07, 0.07, 2.0, WHITE, side * 2.9, 7.2, -0.9, 0, 0, 0, SHARP); small(b, 0.78, 0xff5f8a, side * 2.9, 5.9, -0.9);
    b.at(side * 0.9, 8.95, -2.5, side * 0.9, () => pixelSits(b), 0.92);
  },
  // an enormous cardboard box: of course she is in it
  box(b, side) {
    const K = 0xe0a868, D = 0xc08848;
    footing(b, 0x7a5030);
    b.box(8, 5.8, 4.8, K, 0, 2.9, -2.6, 0, 0, 0, { grad: 0.8 }).box(7.3, 0.1, 4.2, 0x6a4030, 0, 5.82, -2.6, 0, 0, 0, SHARP);
    for (const [w, d, x, y, z, rx, rz] of [[8, 1.9, 0, 5.5, 0.45, 0.85, 0], [8, 2.2, 0, 6.5, -5.35, 0.95, 0]]) b.box(w, 0.16, d, 0xf0c088, x, y, z, rx, 0, rz, SHARP);
    for (const s of [-1, 1]) b.box(2, 0.16, 4.6, 0xf0c088, s * 4.05, 5.0, -2.6, 0, 0, s * -1.35, SHARP);
    b.box(1.3, 4.6, 0.06, 0xfff0cc, 0, 2.3, -0.17, 0, 0, 0, SHARP).box(0.06, 4.6, 1.1, 0xfff0cc, side * 4.02, 2.2, -2.6, 0, 0, 0, SHARP);
    // a fish and an arrow stencilled on it
    b.at(-side * 2.3, 2.6, -0.14, 0, () => { shape(b, ring(0.95).map(([x, y]) => [x * 1.1, y * 0.7]), TEAL, -0.2, 0, 0); shape(b, [[0, 0], [1.0, -0.7], [1.0, 0.7]], TEAL, 0.5, 0, 0); });
    b.at(side * 2.4, 1.8, -0.14, 0, () => { shape(b, rectPts(0.5, 1.2), D, 0, 0, 0); shape(b, [[-0.8, 1.1], [0.8, 1.1], [0, 2.1]], D, 0, 0, 0); });
    b.at(side * 0.9, 4.7, -2.2, side * 0.8, () => pixelHead(b), 1.32);
    b.at(side * 0.9, 5.9, -2.2, side * 0.8, () => { for (const s of [-1, 1]) limb(b, 0.42, 0.9, BLACK, s * 2.0, 0, 1.4, 1.1); paws(b, SNOW, 0, 0.05, 2.0, 2.0); });
  },
  // the fish shop, with a leaping fish for a sign and Pixel beside it, waiting
  fish(b, side) {
    terrace(b, side, { low: 0x2f7fc0, high: 0xffd98a, trim: 0xfff6e4, roof: 0xf0603a, h1: 4, h2: 9, kind: 'round', pane: 0x4f9fc8, top: (q) => {
      q.cyl(1.4, 1.6, 0.6, 0xf0603a, 0, 0.2, 0, 0, 0, 0, { seg: 12 });
      small(q, 1.65, 0xff7a3a, 0, 3.4, 0, 0.85, 1.35, 0.62); small(q, 1.15, 0xffe0b0, 0, 3.0, 0.35, 0.7, 1.3, 0.62);
      for (const s of [-1, 1]) { q.cone(0.7, 1.5, 0xffc63e, s * 0.6, 0.9, 0, 0, 0, s * -0.55, { seg: 4 }).cone(0.5, 1.2, 0xffc63e, s * 1.55, 3.2, 0, 0, 0, s * -2.0, { seg: 4 }); eyeAt(q, s * 0.62, 4.5, 0.72, 0.36, WHITE, 0x22305a); }
      q.tor(0.3, 0.09, 0x9a3a1a, 0, 3.95, 0.95, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
    } }, pixelSits);
  },
  // a tall house that is a cat itself: ears on the roof, big green windows for eyes, and a pink nose over the door
  house(b, side) {
    const face = (q, k) => {
      for (const s of [-1, 1]) { shape(q, ring(1.3 * k, 16), 0xfff1d8, s * 1.65 * k, 7.6, 0.05); shape(q, ring(1.08 * k, 16), 0x8fe04a, s * 1.65 * k, 7.6, 0.1, { glow: true }); shape(q, ring(0.85 * k).map(([x, y]) => [x * 0.36, y]), 0x1c1826, s * 1.65 * k, 7.6, 0.16); for (const j of [-1, 1]) q.box(1.5 * k, 0.12, 0.1, WHITE, s * 1.9 * k, 5.1 + j * 0.28, 0.12, 0, 0, s * j * 0.16, SHARP); }
      shape(q, [[-0.55 * k, 0], [0, -0.55 * k], [0.55 * k, 0]], 0xff8fa8, 0, 5.9, 0.12); q.box(0.12, 0.5, 0.1, 0xfff1d8, 0, 5.2, 0.1, 0, 0, 0, SHARP); for (const s of [-1, 1]) q.tor(0.36 * k, 0.07, 0xfff1d8, s * 0.36 * k, 4.98, 0.1, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
    };
    footing(b, 0x4a2a6a);
    block(b, side, 7.8, 10, 4.8, 0x6f46b8, 0, 0, -2.5, (q) => { face(q, 1); shape(q, archPts(2.3, 3.5), 0xfff1d8, 0, 0, 0.05); shape(q, archPts(1.8, 3.2), 0xff8a5c, 0, 0, 0.1); for (const s of [-1, 1]) win(q, 'sq', 1.4, 1.5, 0xfff1d8, 0xffd98a, s * 2.7, 1.2); }, (q) => { face(q, 0.68); win(q, 'sq', 2.4, 1.6, 0xfff1d8, 0xffd98a, 0, 1.1); });
    b.box(8.3, 0.5, 5.3, TEAL, 0, 3.95, -2.5).box(8.1, 0.4, 5.1, 0xfff1d8, 0, 10, -2.5);
    small(b, 0.75, GOLD, 0, 3.9, 0.45);
    for (const s of [-1, 1]) { b.cone(2.1, 3.8, 0x6f46b8, s * 2.45, 12, -2.5, 0, PI / 4, 0, { seg: 4 }); b.at(s * 2.45, 10.25, -0.98, 0, () => b.flat([[[-0.95, 0, 0], [0.95, 0, 0], [0, 2.7, -1.15]]], 0xff9fb4, 0, 0, 0.12, 0, 0, 0, { grad: 1 })); b.at(side * 3.98, 10.25, -2.5, side * PI / 2, () => { if (s > 0) b.flat([[[-0.95, 0, 0], [0.95, 0, 0], [0, 2.7, -1.15]]], 0xff9fb4, 0, 0, 0.06, 0, 0, 0, { grad: 1 }); }); }
  },
};

// ---------- Ancient Rome ----------
const MARBLE = 0xfff6e8, WINE = 0xb8283a, ROYAL = 0x2f68b8, PURPLE = 0x7a3fa8, TILE = 0xd8502f;
// A goose about 5.6 tall: the Emperor in a purple cloak and a laurel wreath, or a soldier with a crest and a shield
function goose(b, emperor) {
  ball(b, 1.7, WHITE, 0, 1.75, 0, 1, 1.02, 1.05); b.cyl(0.55, 0.9, 2.4, WHITE, 0, 3.5, 0.35, 0.08, 0, 0, { seg: 10 }); ball(b, 1.05, WHITE, 0, 5.0, 0.55, 1, 0.98, 1.05);
  b.cone(0.5, 1.5, 0xff9a2a, 0, 4.85, 2.1, PI / 2, 0, 0, { seg: 6 });
  for (const s of [-1, 1]) { eyeAt(b, s * 0.5, 5.35, 1.28, 0.33, WHITE, 0x22305a); b.box(0.75, 0.2, 1.2, 0xff9a2a, s * 0.7, 0.1, 0.9); small(b, 1, emperor ? 0xe8edf4 : 0xdfe6f0, s * 1.65, 1.8, -0.1, 0.42, 1.0, 1.1); }
  if (emperor) {
    ball(b, 1.78, PURPLE, 0.42, 1.65, -0.28, 0.98, 1.0, 1.02); b.tor(1.3, 0.34, PURPLE, 0, 2.75, 0.1, PI / 2 - 0.15, 0.35, 0, { seg: 12, tseg: 5 }); small(b, 0.42, GOLD, -0.75, 2.75, 1.25, 1, 1, 0.6);
    for (let i = 0; i < 9; i++) { const a = -PI * 0.88 + i * PI * 0.22; b.cone(0.24, 0.8, 0x3f9a4a, Math.sin(a) * 1.0, 5.75 + (i % 2) * 0.12, 0.5 + Math.cos(a) * 0.95, 0, 0, Math.sin(a) * -0.6, { seg: 4 }); }
  } else {
    b.dome(1.16, 0xf0b438, 0, 5.2, 0.4, -0.2, 0, 0, 1, 1.05, 1.05, { seg: 12 }); for (let i = 0; i < 6; i++) b.box(0.32, 0.9, 0.55, RED, 0, 6.55 - Math.abs(i - 2) * 0.13, 1.2 - i * 0.42, 0.5 - i * 0.3, 0, 0, SHARP);
    b.box(2.5, 3.0, 0.35, WINE, 1.05, 1.75, 1.95, 0, 0.15).box(2.05, 2.5, 0.1, 0xd8404a, 1.1, 1.75, 2.15, 0, 0.15, 0, SHARP); small(b, 0.5, GOLD, 1.12, 1.75, 2.2, 1, 1, 0.6);
  }
}
const ROME = {
  // a white temple with a red front to its roof, and a golden goose in the middle of it
  temple(b, side) {
    footing(b, 0xb8a898); b.box(8.4, 0.5, 5.2, 0xe8dccb, 0, 0.25, -2.4).box(7.9, 0.5, 4.7, MARBLE, 0, 0.75, -2.5);
    b.box(6.4, 5.4, 3.4, ROYAL, 0, 3.7, -2.7, 0, 0, 0, { grad: 0.8 });
    for (const x of [-3.3, -1.1, 1.1, 3.3]) b.cyl(0.46, 0.54, 5.2, MARBLE, x, 3.6, -0.6, 0, 0, 0, { seg: 8, sharp: true }).box(1.25, 0.35, 1.2, MARBLE, x, 6.3, -0.6, 0, 0, 0, SHARP);
    for (const z of [-2.5, -4.4]) b.cyl(0.46, 0.54, 5.2, MARBLE, side * 3.3, 3.6, z, 0, 0, 0, { seg: 8, sharp: true });
    b.box(8.3, 0.9, 5.2, MARBLE, 0, 6.9, -2.5).box(8.34, 0.3, 5.24, WINE, 0, 6.85, -2.5, 0, 0, 0, SHARP).prism(8.8, 3.1, 5.4, TILE, 0, 7.3, -2.5).prism(8.8, 3.1, 0.3, MARBLE, 0, 7.3, 0.25).prism(7.0, 2.3, 0.3, WINE, 0, 7.55, 0.32);
    b.at(0, 8.35, 0.52, 0, () => { shape(b, ring(0.85), GOLD, 0, 0, 0); });
    b.at(-0.05, 7.75, 0.5, 0, () => { small(b, 0.4, WHITE, -0.1, 0.42, 0.1, 1.2, 0.8, 0.5); b.box(0.2, 0.7, 0.16, WHITE, 0.26, 0.8, 0.14, 0, 0, -0.1, SHARP).cone(0.1, 0.35, 0xff9a2a, 0.55, 1.1, 0.14, 0, 0, -PI / 2, { seg: 4 }); });
    b.at(0, 1.0, -0.98, 0, () => { shape(b, archPts(2, 4), GOLD, 0, 0, 0.02); shape(b, archPts(1.6, 3.7), PURPLE, 0, 0, 0.07); });
    for (const s of [-1, 0, 1]) b.cone(0.35, 1.1, GOLD, s * 4.0, s ? 7.9 : 10.8, 0.1, 0, 0, 0, { seg: 5 });
  },
  // the Emperor goose on his balcony
  palace(b, side) { terrace(b, side, { low: MARBLE, high: WINE, trim: 0xffe2a8, roof: PURPLE, stripe: PURPLE, h1: 4.4, h2: 12, pane: 0x3a4f8a, size: 1.12, top: (q) => q.prism(4.3, 2.2, 5.3, TILE, 0, 0.1, 0) }, (q) => goose(q, true)); },
  // the great water arches, with a blue fall tumbling down the end
  arches(b, side) {
    footing(b, 0xa86a48);
    for (const [y, h, c] of [[0, 5.0, 0xf09a68], [5.0, 4.6, 0xffc890]]) {
      block(b, side, 7.8, h, 3.8, c, 0, y, -2.6, (q) => { for (const x of [-2, 2]) { shape(q, archPts(3.1, h - 0.7), MARBLE, x, 0, 0.05); shape(q, archPts(2.5, h - 1.05), 0x5a4a8a, x, 0, 0.1); } }, null);
      b.box(8.3, 0.5, 4.4, MARBLE, 0, y + h, -2.6);
    }
    for (const s of [-1, 1]) b.box(7.8, 1.2, 0.5, 0xf09a68, 0, 10.3, -2.6 + s * 1.65);
    b.box(7.9, 0.4, 2.9, 0x4fc8f0, 0, 10.5, -2.6, 0, 0, 0, { sharp: true, grad: 1 });
    b.box(0.5, 10.4, 2.5, 0x4fc8f0, side * 4.05, 5.4, -2.6, 0, 0, 0, { grad: 0.85 }); for (const z of [-3.3, -2.0]) b.box(0.16, 9.8, 0.4, 0xd8f6ff, side * 4.3, 5.3, z, 0, 0, 0, { sharp: true, grad: 1 });
    for (const [z, r] of [[-3.7, 0.7], [-2.6, 0.9], [-1.5, 0.7]]) small(b, r, WHITE, side * 3.9, 0.5, z);
  },
  // the soldiers' round tower, with a goose on guard
  fort(b, side) {
    footing(b, 0x2a4a80);
    b.cyl(2.5, 2.5, 8.4, ROYAL, side * 1.55, 4.2, -2.5, 0, 0, 0, { seg: 12, sharp: true, grad: 0.75 }).cyl(2.75, 2.75, 0.7, MARBLE, side * 1.55, 7.6, -2.5, 0, 0, 0, { seg: 12, sharp: true }).cyl(2.7, 2.7, 0.5, MARBLE, side * 1.55, 0.3, -2.5, 0, 0, 0, { seg: 12, sharp: true });
    block(b, side, 4, 5.4, 4.4, 0xf4d8b0, -side * 2.1, 0, -2.6, (q) => { shape(q, archPts(2.4, 3.9), MARBLE, 0, 0, 0.05); shape(q, archPts(1.9, 3.6), WINE, 0, 0, 0.1); }, null);
    for (const x of [-1.5, 0, 1.5]) b.box(0.9, 0.9, 4.4, 0xf4d8b0, -side * 2.1 + x, 5.8, -2.6, 0, 0, 0, SHARP);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.2; b.box(1.1, 1.0, 0.5, ROYAL, side * 1.55 + Math.sin(a) * 2.35, 8.3, -2.5 + Math.cos(a) * 2.35, 0, a, 0, SHARP); }
    // a long red banner with a golden wreath hangs down towards Robyn
    b.at(side * 1.55, 0, -2.5, side * 0.9, () => { b.box(2.0, 4.6, 0.16, RED, 0, 4.7, 2.62, 0, 0, 0, SHARP).box(2.3, 0.2, 0.3, GOLD, 0, 7.0, 2.62, 0, 0, 0, SHARP).tor(0.62, 0.14, GOLD, 0, 5.1, 2.74, 0, 0, 0, { seg: 12, tseg: 4 }); shape(b, [[-1, 0], [0, -0.9], [1, 0]], RED, 0, 2.42, 2.66); });
    b.at(side * 1.55, 7.7, -2.5, side * 0.9, () => goose(b, false), 0.98);
  },
};

// ---------- Blackpool ----------
const LAMP = 0xffd76a, NIGHT = { glow: true, grad: 1 }, NAVY = 0x2c3a94, SEA = 0x1590a0, CREAM = 0xffeccb, ROCK = 0xff5f9e;
const bulbs = (b, n, x0, y0, z0, x1, y1, z1, cols = [LAMP], r = 0.17) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; b.add(new THREE.IcosahedronGeometry(r, 0), cols[i % cols.length], x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, 0, 0, 0, 1, 1, 1, NIGHT); } };
// a stick of rock h tall: pink with white stripes winding round it, and the red and white pattern on its end
const rockStick = (b, r, h, c, x, z, y = 0) => {
  const n = 8, seg = 10, turn = 2.2, P = (i, j) => { const a = i * 2 * PI / seg + j * turn / n; return [Math.sin(a) * r, j * h / n, Math.cos(a) * r]; }, t = [[], []];
  for (let j = 0; j < n; j++) for (let i = 0; i < seg; i++) t[i % 5 < 3 ? 0 : 1].push([P(i, j), P(i + 1, j), P(i + 1, j + 1)], [P(i, j), P(i + 1, j + 1), P(i, j + 1)]);
  for (const k of [0, 1]) {      // (lit as one smooth round stick)
    const pts = t[k].flat(), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pts.flatMap((p) => [p[0] / r, 0, p[2] / r]), 3)); b.add(g, k ? WHITE : c, x, y, z);
  }
  b.cyl(r, r, 0.12, 0xfff0f4, x, y + h, z, 0, 0, 0, { seg, sharp: true }).cyl(r * 0.6, r * 0.6, 0.16, RED, x, y + h + 0.05, z, 0, 0, 0, { seg, sharp: true });
};
// A beach donkey, head and shoulders, about 6 tall: a straw hat with holes for the ears, a red bridle and bells
function donkey(b) {
  const G = 0xc9a487, M = 0xfff2e2;
  ball(b, 1.6, G, 0, 1.0, -0.6, 1.0, 1.0, 0.9); b.cyl(0.95, 1.2, 2.2, G, 0, 2.3, -0.25, 0.2, 0, 0, { seg: 10 });
  b.box(2.5, 0.6, 2.5, RED, 0, 1.6, -0.35, 0.2); bulbs(b, 5, -1.1, 1.45, 1.0, 1.1, 1.45, 1.0, [LAMP], 0.24);
  ball(b, 1.45, G, 0, 3.8, 0.1, 1.0, 1.05, 0.95); ball(b, 1.05, M, 0, 2.95, 1.2, 1.05, 0.85, 1.05);
  for (const s of [-1, 1]) {
    small(b, 0.17, 0x5a4a60, s * 0.36, 3.2, 2.15, 1, 1.3, 0.6); eyeAt(b, s * 0.68, 4.15, 1.08, 0.42, WHITE, 0x3a2418);
    b.at(s * 1.15, 4.7, -0.1, 0, () => { b.cone(0.5, 2.6, G, s * 0.45, 1.0, 0, 0, 0, s * -0.38, { seg: 6 }).cone(0.3, 1.9, 0xffb0bc, s * 0.44, 0.9, 0.22, 0, 0, s * -0.38, { seg: 4 }); });
    b.box(0.14, 0.24, 2.2, RED, s * 1.12, 3.35, 0.75, 0.2, 0, 0, SHARP).cyl(0.36, 0.36, 0.16, GOLD, s * 1.36, 3.75, 0.7, 0, 0, PI / 2, { seg: 10, sharp: true });
  }
  b.tor(1.0, 0.13, RED, 0, 3.15, 1.0, 0, 0, 0, { seg: 14, tseg: 4 }).tor(0.42, 0.07, 0x7a4a5a, 0, 2.75, 2.12, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
  b.cyl(1.75, 1.85, 0.2, 0xffd873, 0, 5.05, 0, 0.06, 0, 0, { seg: 12, sharp: true }).cyl(0.8, 1.05, 0.9, 0xffd873, 0, 5.5, 0, 0.06, 0, 0, { seg: 10 }).cyl(1.06, 1.08, 0.3, ROCK, 0, 5.28, 0, 0.06, 0, 0, { seg: 10, sharp: true });
}
// a very pleased gull with somebody's chip
function chipGull(b) {
  ball(b, 1.7, WHITE, 0, 1.6, 0, 1, 1.02, 1.05); ball(b, 1.3, WHITE, 0, 3.6, 0.35);
  for (const s of [-1, 1]) { eyeAt(b, s * 0.6, 4.0, 1.3, 0.42, 0xfff6c0, 0x22305a); small(b, 1.05, 0x8f9fc4, s * 1.65, 1.8, -0.2, 0.4, 1.05, 1.2); b.box(0.75, 0.2, 1.1, 0xff9a2a, s * 0.65, 0.1, 0.9); }
  b.cone(0.5, 1.4, 0xffa726, 0, 3.55, 1.95, PI / 2, 0, 0, { seg: 6 }); b.box(2.5, 0.42, 0.42, 0xffd23f, 0, 3.4, 2.35, 0, 0, 0.12, { grad: 1 });
}
const BPOOL = {
  // the helter-skelter, all lit up, with its slide winding down
  skelter(b, side) {
    const H = 11, R = (y) => 2.15 - y * 0.085, rail = 40;
    footing(b, 0x1c2a60); b.box(8.2, 0.8, 5, NAVY, 0, 0.4, -2.5);
    const n = 12, P = (i, y) => [Math.sin(i * 2 * PI / n) * R(y), y, Math.cos(i * 2 * PI / n) * R(y)], t = [[], []];
    for (let i = 0; i < n; i++) t[i % 2].push([P(i, 0), P(i + 1, 0), P(i + 1, H)], [P(i, 0), P(i + 1, H), P(i, H)]);
    b.flat(t[0], 0xf0385a, 0, 0.8, -2.5).flat(t[1], CREAM, 0, 0.8, -2.5);
    const q = (i) => { const u = i / rail, a = 0.6 + u * PI * 5, y = 1.0 + u * 8.4, r = R(y); return [a, y, r]; }, sl = [], ed = [];
    for (let i = 0; i < rail; i++) {
      const A = q(i), B = q(i + 1), pt = ([a, y, r], o, dy) => [Math.sin(a) * (r + o), y + dy, Math.cos(a) * (r + o)];
      const a = pt(A, 0, 0), c = pt(B, 0, 0), d = pt(A, 0.95, 0), e = pt(B, 0.95, 0), f = pt(A, 0.95, 0.5), g = pt(B, 0.95, 0.5), h = pt(A, 0.95, -0.3), k = pt(B, 0.95, -0.3);
      sl.push([a, d, e], [a, e, c]); ed.push([h, k, g], [h, g, f], [a, e, d], [a, c, e], [f, g, e], [f, e, d]);
      if (i % 4 === 2) bulbs(b, 1, f[0], f[1] + 0.9, f[2] - 2.5, 0, 0, 0, [LAMP, 0x7fe8ff, 0xff8fd0], 0.2);
    }
    b.flat(sl, 0xffd23f, 0, 0.8, -2.5).flat(ed, 0x1fb0b8, 0, 0.8, -2.5);
    b.cyl(1.75, 1.75, 0.4, 0xffd23f, 0, 11.9, -2.5, 0, 0, 0, { seg: 12 }).cyl(0.95, 0.95, 1.5, LAMP, 0, 12.8, -2.5, 0, 0, 0, { seg: 8, sharp: true, glow: true }); for (let i = 0; i < 6; i++) b.box(0.16, 1.6, 0.16, 0xf0385a, Math.sin(i * PI / 3) * 1.3, 12.8, -2.5 + Math.cos(i * PI / 3) * 1.3, 0, 0, 0, SHARP);
    b.cone(1.95, 2.0, 0x1fb0b8, 0, 14.6, -2.5, 0, 0, 0, { seg: 12 }); ball(b, 0.42, 0xffd23f, 0, 15.6, -2.5);
    b.box(2.4, 1.3, 1.4, 0xf0385a, side * 2.9, 1.4, -0.9).prism(2.8, 1.0, 1.8, 0xffd23f, side * 2.9, 2.0, -0.9);
  },
  // the rock shop, built of giant sticks of rock
  rock(b, side) {
    footing(b, 0x124f60);
    const face = (w) => (q) => { win(q, 'sq', w * 0.62, 2.0, CREAM, LAMP, 0, 0.7, { glow: true }); awning(q, w, 3.6, ROCK); q.box(w * 0.86, 1.3, 0.24, CREAM, 0, 5.0, 0.1); for (let i = 0, m = Math.round(w / 1.6); i < m; i++) shape(q, ring(0.4), [ROCK, 0x2fb8c8, 0xf0385a][i % 3], (i - (m - 1) / 2) * 1.35, 5.0, 0.26); };
    block(b, side, 8, 6.2, 4.6, SEA, 0, 0, -2.6, face(7.4), face(4.4)); b.box(8.5, 0.45, 5.2, CREAM, 0, 6.2, -2.6);
    bulbs(b, 7, -4, 6.25, 0.15, 4, 6.25, 0.15, [LAMP, 0xffffff]);
    rockStick(b, 0.95, 9.2, ROCK, -side * 2.7, -2.9, 6.3); rockStick(b, 0.95, 7.2, 0x1fb0c8, -side * 0.6, -3.1, 6.3); rockStick(b, 0.95, 5.2, 0xf0385a, side * 1.5, -2.9, 6.3); rockStick(b, 0.8, 3.2, ROCK, side * 3.2, -2.2, 6.3);
  },
  // the donkey, outside the hotel
  hotel(b, side) { terrace(b, side, { low: 0xd8345a, high: NAVY, trim: CREAM, roof: SEA, stripe: SEA, h1: 4.2, h2: 12.6, lit: true, pane: LAMP, top: (q) => { q.dome(1.85, SEA, 0, 0.1, 0, 0, 0, 0, 1, 1.1, 1.15, { seg: 10 }).cone(0.22, 1.4, GOLD, 0, 2.6, 0, 0, 0, 0, { seg: 5 }); } }, (q) => { donkey(q); }); bulbs(b, 7, -4, 4.55, 0.1, 4, 4.55, 0.1, [LAMP, 0x7fe8ff, 0xff8fd0]); },
  // the chip shop, with a cone of chips as tall as a house and a gull to look after it
  chips(b, side) {
    terrace(b, side, { low: SEA, high: CREAM, trim: 0xffd23f, roof: 0xf0385a, h1: 4.4, h2: 8.4, lit: true, pane: LAMP, kind: 'round', size: 1.05, top: (q) => {
      q.cyl(2.0, 0.85, 3.6, 0x2f6fd0, 0, 1.8, 0, 0, 0, 0, { seg: 8, sharp: true, grad: 0.8 }).cyl(2.03, 1.83, 0.6, WHITE, 0, 3.1, 0, 0, 0, 0, { seg: 8, sharp: true });
      for (const [x, z, h, a, e] of [[-1.1, 0.4, 2.6, 0.24, 0.1], [-0.3, 0.7, 3.2, 0.06, 0.12], [0.6, 0.6, 2.7, -0.1, 0.16], [1.2, 0.1, 2.9, -0.28, 0], [-0.7, -0.6, 3.6, 0.14, -0.1], [0.3, -0.5, 4.1, -0.05, -0.06], [1.0, -0.8, 3.2, -0.2, -0.14]]) q.box(0.62, h, 0.62, 0xffcf3f, x, 3.4 + h / 2 - 0.6, z, e, 0, a, { grad: 0.85, sharp: true });
    } }, chipGull); bulbs(b, 7, -4, 4.75, 0.1, 4, 4.75, 0.1, [LAMP, 0xffffff]);
  },
};

// The right side of a stretch is always four places on from the left, so this order never puts the same building on both sides at once.
const order = (a, b, c, d) => [a, b, c, d, c, d, a, b];
export const HOMES_STREET = {
  30: S([0xc8452f, MARBLE, ROYAL, 0xf0a060], [TILE, PURPLE], MARBLE, 'gable', 'arch', [(b) => goose(b, true), (b) => goose(b, false)], { own: order(ROME.palace, ROME.arches, ROME.fort, ROME.temple), left: 0.9, right: 1 }),
  31: S([0xffc63e, 0xf2563f, WHITE, 0x5a6fe0], [0xe5402f, 0x2f7fd8], WHITE, 'gable', 'arch', [izziHead], { own: order(IZZI.shop, IZZI.kennel, IZZI.balls, IZZI.hydrant), left: 0.95, right: 1 }),
  32: S([TEAL, 0xffd98a, 0x6f46b8, 0xff8a5c], [0xf0603a, TEAL], 0xfff1d8, 'gable', 'round', [pixelHead], { own: order(PIXEL.fish, PIXEL.box, PIXEL.house, PIXEL.tree), left: 0.95, right: 1 }),
  33: S([SEA, NAVY, 0xd8345a, CREAM], [0xf0385a, SEA], CREAM, 'dome', 'arch', [donkey, chipGull], { own: order(BPOOL.hotel, BPOOL.rock, BPOOL.chips, BPOOL.skelter), left: 0.75, right: 0.95, night: 1 }),
};

// the two colours of each level's trams
export const HOMES_TRAMS = {
  30: [0xc02a3c, 0x7040a8],
  31: [0xe8402f, 0x6a4fd8],
  32: [0x129a94, 0xf0603a],
  33: [0xf0385a, 0x149a8c],
};

// ---------- trams ----------
// A long smooth car, its roof plain but for a paler line down each side; o.stripe is the line along its sides
function car(b, c, o) {
  wheels(b); hull(b, 2.08, 1.28, 0.22, 5.88, c, 0.22, 0, { grad: 0.72 });
  for (const s of [-1, 1]) { b.box(0.05, 0.03, 5.3, o.line, s * 0.76, 1.5, 0, 0, 0, 0, SHARP).box(0.06, 0.12, 5.5, o.line, s * 1.025, 0.45, 0, 0, 0, 0, SHARP); if (o.panes !== false) for (let i = 0; i < 4; i++) b.box(0.05, 0.42, 1.0, 0x9fe4f8, s * 1.03, 0.98, -1.86 + i * 1.24, 0, 0, 0, { grad: 0.85, sharp: true }); }
}
// a flat face for the front of a tram, u wide and v tall about (0, y): Izzi's or Pixel's
const FACE = {
  izzi(b, y, z, k = 1) {
    b.at(0, y, z, 0, () => {
      shape(b, ring(0.62, 16).map(([x, v]) => [x * 1.45, v * 0.94]), BLACK, 0, 0, 0); shape(b, [[-0.3, -0.1], [0.3, -0.1], [0.1, 0.55], [-0.1, 0.55]], SNOW, 0, 0, 0.02);
      for (const s of [-1, 1]) { shape(b, ring(0.2), WHITE, s * 0.42, 0.14, 0.03); shape(b, ring(0.13), 0x7a4318, s * 0.4, 0.13, 0.05); shape(b, ring(0.07), 0x15151b, s * 0.4, 0.13, 0.06); shape(b, s > 0 ? [[-0.12, 0], [0.3, -0.42], [0.24, 0]] : [[0.12, 0], [-0.24, 0], [-0.3, -0.42]], 0x3a3b48, s * 0.6, 0.5, 0.03); }
      small(b, 0.36, SNOW, 0, -0.24, 0.02, 1.15, 0.72, 0.3); small(b, 0.13, 0x15151b, 0, -0.08, 0.12, 1.3, 0.85, 0.5); b.box(0.2, 0.26, 0.05, 0xf27c92, 0, -0.5, 0.08);
    }, k);
  },
  pixel(b, y, z, k = 1) {
    b.at(0, y, z, 0, () => {
      shape(b, ring(0.62, 16).map(([x, v]) => [x * 1.5, v * 0.92]), BLACK, 0, 0, 0);
      for (const s of [-1, 1]) { shape(b, ring(0.25), 0x86e04a, s * 0.42, 0.08, 0.03, { glow: true }); shape(b, ring(0.2).map(([x, v]) => [x * 0.4, v]), 0x0d0d12, s * 0.42, 0.08, 0.05); small(b, 0.16, SNOW, s * 0.12, -0.28, 0.03, 1.1, 0.8, 0.4); for (const j of [-1, 1]) b.box(0.46, 0.03, 0.03, WHITE, s * 0.55, -0.28 + j * 0.06, 0.05, 0, 0, s * j * 0.14, SHARP); }
      shape(b, [[-0.05, 0], [0.05, 0], [0, 0.42]], SNOW, 0, 0.1, 0.03); shape(b, [[-0.1, 0.05], [0, -0.08], [0.1, 0.05]], 0xff7f9c, 0, -0.14, 0.12);
    }, k);
  },
};
const shields = (b, c, y, r) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.cyl(r, r, 0.05, i % 2 ? MARBLE : GOLD, s * 1.03, y, -2.1 + i * 1.4, 0, 0, PI / 2, { seg: 12, sharp: true }).cyl(r * 0.55, r * 0.55, 0.07, i % 2 ? c : MARBLE, s * 1.03, y, -2.1 + i * 1.4, 0, 0, PI / 2, { seg: 10, sharp: true }); };
const shieldFront = (b, c, y, z) => { b.box(1.3, 0.98, 0.1, MARBLE, 0, y, z).box(1.14, 0.82, 0.12, dim(c, 0.8), 0, y, z, 0, 0, 0, SHARP).tor(0.27, 0.06, GOLD, 0, y, z + 0.08, 0, 0, 0, { seg: 12, tseg: 4 }); small(b, 0.13, GOLD, 0, y, z + 0.06, 1, 1, 0.5); for (const s of [-1, 1]) b.cyl(0.13, 0.13, 0.1, LAMP, s * 0.82, y - 0.1, z, PI / 2, 0, 0, { seg: 10, glow: true, grad: 1 }); };
export const HOMES_LOOKS = {
  // a legion's wagon with shields along its sides; the tall one is a little temple on wheels
  30: {
    car(b, c) { car(b, c, { line: 0xffd98a, panes: false }); shields(b, c, 0.94, 0.4); shieldFront(b, c, 0.86, 2.95); },
    decker(b, c) {
      wheels(b); hull(b, 2.04, 1.25, 0.1, 5.9, c, 0.22, 0, { grad: 0.75 }); shields(b, c, 0.9, 0.38); shieldFront(b, c, 0.86, 2.96);
      b.box(1.5, 1.25, 5.1, ROYAL, 0, 2.05, 0).box(2.06, 0.14, 5.9, MARBLE, 0, 1.5, 0).box(2.06, 0.2, 5.9, MARBLE, 0, 2.68, 0).prism(2.06, 0.5, 5.9, TILE, 0, 2.77, 0).prism(1.5, 0.32, 0.06, GOLD, 0, 2.82, 2.95);
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.cyl(0.13, 0.15, 1.1, MARBLE, s * 0.84, 2.1, -2.7 + i * 1.35, 0, 0, 0, { seg: 8, sharp: true });
    },
  },
  // Izzi's own tram with her face on the front; the tall one is a travelling kennel
  31: {
    car(b, c) { car(b, c, { line: WHITE }); FACE.izzi(b, 0.86, 2.97); },
    decker(b, c) {
      wheels(b); hull(b, 2.04, 0.75, 0.08, 5.9, c, 0.22, 0, { grad: 0.8 }); b.box(1.94, 1.55, 5.7, 0xffc63e, 0, 1.7, 0, 0, 0, 0, { grad: 0.85 }).prism(2.08, 0.85, 5.94, c, 0, 2.42, 0).box(2.06, 0.14, 5.9, WHITE, 0, 1.0, 0);
      b.at(0, 0, 2.87, 0, () => { shape(b, archPts(1.75, 1.5), WHITE, 0, 1.05, 0.02); shape(b, archPts(1.6, 1.4), 0x5a2f3f, 0, 1.05, 0.05); }); FACE.izzi(b, 1.72, 2.96, 0.84);
      for (const s of [-1, 1]) { boneInto2(b, s); for (const z of [-1.9, 1.9]) b.cyl(0.42, 0.42, 0.05, WHITE, s * 0.98, 1.72, z, 0, 0, PI / 2, { seg: 12, sharp: true }).cyl(0.32, 0.32, 0.07, 0x9fe4f8, s * 0.98, 1.72, z, 0, 0, PI / 2, { seg: 12, sharp: true }); b.cyl(0.13, 0.13, 0.08, LAMP, s * 0.72, 0.6, 2.96, PI / 2, 0, 0, { seg: 10, glow: true, grad: 1 }); }
    },
  },
  // Pixel's tram; the tall one is a cardboard box somebody has put wheels on
  32: {
    car(b, c) { car(b, c, { line: 0xfff1d8 }); FACE.pixel(b, 0.86, 2.97); },
    decker(b, c) {
      wheels(b); hull(b, 2.04, 0.6, 0.08, 5.9, c, 0.22, 0, { grad: 0.8 }); b.box(1.96, 2.2, 5.76, 0xe0a868, 0, 1.92, 0, 0, 0, 0, { grad: 0.85 }).box(0.5, 0.05, 5.8, 0xfff0cc, 0, 3.03, 0, 0, 0, 0, SHARP).box(0.5, 0.5, 0.05, 0xfff0cc, 0, 2.8, 2.89, 0, 0, 0, SHARP);
      for (const s of [-1, 1]) { b.box(0.06, 0.16, 5.8, 0xc08848, s * 0.98, 2.75, 0, 0, 0, 0, SHARP); b.at(s * 0.99, 1.8, 0, s * PI / 2, () => { shape(b, ring(0.6).map(([x, y]) => [x * 1.3, y * 0.75]), c, -0.2, 0, 0.01); shape(b, [[0, 0], [0.7, -0.5], [0.7, 0.5]], c, 0.4, 0, 0.01); }); shape(b, [[-0.3, 0], [0.3, 0], [s * 0.12, 0.5]], BLACK, s * 0.52, 2.05, 2.9); b.cyl(0.13, 0.13, 0.08, LAMP, s * 0.72, 0.52, 2.96, PI / 2, 0, 0, { seg: 10, glow: true, grad: 1 }); }
      FACE.pixel(b, 1.7, 2.92, 0.95);
    },
  },
  // promenade trams, picked out in light bulbs
  33: {
    car(b, c) { car(b, c, { line: CREAM }); tramFace(b, c, 0.42, 2.95); for (const s of [-1, 1]) bulbs(b, 8, s * 1.0, 1.3, -2.7, s * 1.0, 1.3, 2.7, [LAMP], 0.06); },
    decker(b, c) {
      wheels(b); hull(b, 2.04, 1.4, 0.1, 5.9, c, 0.22, 0, { grad: 0.75 }); hull(b, 2.02, 1.55, 0.5, 5.7, CREAM, 1.55, 0, { grad: 0.85 }); hull(b, 1.5, 0.2, 0.12, 5.0, c, 3.02);
      for (const s of [-1, 1]) { for (const y of [1.05, 2.15]) for (let i = 0; i < 4; i++) b.box(0.06, 0.56, 1.1, LAMP, s * 1.0, y, -1.92 + i * 1.28, 0, 0, 0, { glow: true, grad: 1, sharp: true }); bulbs(b, 9, s * 1.0, 1.62, -2.7, s * 1.0, 1.62, 2.7, [0xffffff, 0xff8fd0, 0x7fe8ff], 0.07); }
      tramFace(b, c, 0.42, 2.97); b.box(1.5, 0.62, 0.06, NAVY, 0, 2.2, 2.86); for (const s of [-1, 1]) b.box(0.66, 0.48, 0.06, LAMP, s * 0.36, 2.2, 2.88, 0, 0, 0, { glow: true, grad: 1 }); b.at(0, 2.78, 2.9, 0, () => shape(b, star(0.24), 0xffd23f, 0, 0, 0, { glow: true }));
    },
  },
};
// a bone painted along the side of the kennel tram
function boneInto2(b, s) { b.at(s * 0.98, 1.72, 0, s * PI / 2, () => { shape(b, rectPts(1.3, 0.24), WHITE, 0, -0.12, 0.02); for (const x of [-0.65, 0.65]) for (const y of [-0.15, 0.15]) shape(b, ring(0.2, 10), WHITE, x, y, 0.025); }); }
