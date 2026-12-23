// Streets and trams for zones 6 to 11 (see index.js for what goes in a row).
import * as THREE from 'three';
import { Builder, C } from '../kit.js';
import { WATER_Y } from '../config.js';
import { S, hatOn, dim, hull, wheels } from './tools.js';

const PI = Math.PI, W = 8.2, D = 5, X = W / 2, CZ = -D / 2;
const SHARP = { sharp: true, grad: 1 }, LIT = { sharp: true, grad: 1, glow: true };

// ---------- small tools ----------
// a ball of flat faces: d is how finely it is cut (1: 80 triangles, 2: 180)
const blob = (b, r, c, x, y, z, sx = 1, sy = 1, sz = 1, d = 1, o) => {
  const g = new THREE.IcosahedronGeometry(r, d); g.deleteAttribute('normal'); g.computeVertexNormals();
  return b.add(g, c, x, y, z, 0, 0, 0, sx, sy, sz, o);
};
// a flat round plate facing +z, and one facing sideways
const disc = (b, r, c, x, y, z, t = 0.2, o = SHARP) => b.cyl(r, r, t, c, x, y, z, PI / 2, 0, 0, { seg: 12, ...o });
const plate = (b, r, c, x, y, z, t = 0.2, o = SHARP) => b.cyl(r, r, t, c, x, y, z, 0, 0, PI / 2, { seg: 12, ...o });
// plain, clear faces that read from far off
const look = (b, dx, y, z, r = 0.5, iris = 0x22305a) => {
  for (const s of [-1, 1]) { blob(b, r, 0xffffff, s * dx, y, z, 1, 1.15, 0.5, 1, { grad: 1 }); disc(b, r * 0.56, iris, s * dx * 0.92, y - r * 0.06, z + r * 0.44, 0.2); b.box(r * 0.26, r * 0.26, 0.06, 0xffffff, s * dx * 0.92 - r * 0.2, y + r * 0.2, z + r * 0.44 + 0.11, 0, 0, 0, SHARP); }
};
const grin = (b, y, z, w = 0.7, c = 0x4a1830) => b.tor(w, 0.11, c, 0, y, z, 0, 0, PI, { arc: PI, seg: 10, tseg: 4 });
const cheeks = (b, dx, y, z, r = 0.3, c = 0xff8fa8) => { for (const s of [-1, 1]) disc(b, r, c, s * dx, y, z, 0.14); };
// a window in the front, and one in the end wall that Robyn sees first
const pane = (b, x, y, w, h, trim, glass, z = 0.05, o = LIT) => b.box(w + 0.36, h + 0.36, 0.22, trim, x, y, z, 0, 0, 0, SHARP).box(w, h, 0.22, glass, x, y, z + 0.08, 0, 0, 0, o);
const endPane = (b, side, z, y, w, h, trim, glass, o = LIT) => b.box(0.22, h + 0.36, w + 0.36, trim, side * X, y, z, 0, 0, 0, SHARP).box(0.22, h, w, glass, side * (X + 0.08), y, z, 0, 0, 0, o);
const footing = (b, c) => b.box(W + 0.7, 3.4, D + 0.6, dim(c, 0.45), 0, -1.75, CZ, 0, 0, 0, SHARP);
// the plain lower floors that the big figures stand on: a door, clean windows and a strong edge along the top
function base(b, side, h, wall, trim, door, glass = 0xffcf70, o = LIT) {
  footing(b, wall);
  b.box(W, h, D, wall, 0, h / 2, CZ, 0, 0, 0, { grad: 0.8 }).box(W + 0.5, 0.5, D + 0.5, trim, 0, h - 0.1, CZ).box(W + 0.2, 0.6, D + 0.2, dim(wall, 0.65), 0, 0.3, CZ, 0, 0, 0, SHARP);
  b.box(1.9, 2.7, 0.3, trim, 0, 1.35, 0.05, 0, 0, 0, SHARP).box(1.4, 2.4, 0.3, door, 0, 1.2, 0.14, 0, 0, 0, SHARP);
  for (let y = 1.9; y < h - 1; y += 2.5) { for (const s of [-1, 1]) pane(b, s * 2.55, y, 1.5, 1.3, trim, glass, 0.05, o); if (y > 3.5) pane(b, 0, y, 1.5, 1.3, trim, glass, 0.05, o); for (const z of [-1.4, -3.5]) endPane(b, side, z, y, 1.2, 1.3, trim, glass, o); }
}
const turn = (side) => side * 0.8;

// ---------- level 6, Smugglers' Cove: what stands in the cave ----------
// the lit stern of the smugglers' ship, moored right beside the boards (built like a building: its front faces the boards)
function stern(b, side) {
  const R = 0xb8323c, G = 0xffc23a, P = 0x5a3fa8;
  b.box(W, 3.2, D, 0x6a3a34, 0, 0.6, CZ, 0, 0, 0, { grad: 0.6 }).box(W + 0.5, 3.0, D + 0.4, R, 0, 3.6, CZ, 0, 0, 0, { grad: 0.85 }).box(W + 0.9, 2.4, D + 0.8, P, 0, 6.3, CZ, 0, 0, 0, { grad: 0.85 });
  for (const y of [2.15, 5.1, 7.5]) b.box(W + 1.2, 0.34, D + 1.1, G, 0, y, CZ);
  for (let i = 0; i < 4; i++) pane(b, -3 + i * 2, 3.6, 1.2, 1.5, G, 0xffb648, 0.3);
  for (const z of [-1.3, -3.6]) b.box(0.3, 1.9, 1.7, G, side * 4.4, 3.6, z, 0, 0, 0, SHARP).box(0.3, 1.5, 1.3, 0xffb648, side * 4.48, 3.6, z, 0, 0, 0, LIT);
  for (const [x, z] of [[-3.9, -0.1], [0, 0.1], [3.9, -0.1]]) b.cyl(0.14, 0.14, 1.1, 0x3a2a4a, x, 8.2, z, 0, 0, 0, { seg: 6 }).cyl(0.42, 0.34, 0.95, 0xffd070, x, 9.2, z, 0, 0, 0, { seg: 6, ...LIT }).cone(0.6, 0.6, G, x, 9.95, z, 0, 0, 0, { seg: 6 });
  // a sun-fish painted on the end, smiling at whoever comes along
  plate(b, 0.72, G, side * 4.62, 6.3, CZ); b.cone(0.5, 0.8, G, side * 4.62, 6.3, CZ - 1.05, PI / 2, 0, 0, { seg: 4 }); plate(b, 0.17, 0x2a1a4a, side * 4.72, 6.45, CZ + 0.3);
}
// a plump parrot in a spotted scarf, sitting on two barrels
function parrot(b) {
  const c = 0xe5383b;
  b.cyl(1.5, 1.5, 1.7, 0x8a5636, 0, 0.85, 0, 0, 0, 0, { seg: 12 }); for (const y of [0.4, 1.3]) b.cyl(1.56, 1.56, 0.2, 0xffc23a, 0, y, 0, 0, 0, 0, { seg: 12, sharp: true });
  blob(b, 1.65, c, 0, 3.2, 0, 0.95, 1.15, 0.9, 2); blob(b, 1.35, c, 0, 5.1, 0.1, 1, 1, 0.95, 2); blob(b, 1.1, 0xffd23a, 0, 3.0, 0.75, 0.9, 1.15, 0.7);
  for (const s of [-1, 1]) { blob(b, 1.2, 0x2f7fe0, s * 1.55, 3.1, -0.15, 0.4, 1.25, 0.8); blob(b, 0.55, 0xffffff, s * 0.62, 5.2, 0.85, 1, 1.1, 0.6); disc(b, 0.24, 0x22305a, s * 0.6, 5.22, 1.18, 0.12); }
  b.cone(0.55, 1.2, 0xffb02a, 0, 4.75, 1.6, PI * 0.68, 0, 0, { seg: 5 });
  b.dome(1.45, 0x2aa89a, 0, 5.3, -0.05, -0.2, 0, 0, 1, 1.02, 1, { seg: 12, tl: PI * 0.4 }); blob(b, 0.4, 0x2aa89a, -1.35, 5.6, -0.4, 1.3, 0.7, 0.7, 0);
}
// a shy hermit crab that lives in a treasure chest
function chestCrab(b) {
  const w = 0x7a4fe0, G = 0xffc23a, c = 0xff7a4a;
  b.box(4.2, 2.0, 2.9, w, 0, 1.6, -0.5, 0, 0, 0, { grad: 0.8 }).cyl(1.45, 1.45, 4.2, w, 0, 3.95, -1.5, 0, 0, PI / 2, { seg: 12 }); for (const x of [-1.7, 0, 1.7]) b.box(0.36, 2.1, 3.06, G, x, 1.6, -0.5).cyl(1.52, 1.52, 0.36, G, x, 3.95, -1.5, 0, 0, PI / 2, { seg: 12, sharp: true });
  blob(b, 1.3, c, 0, 3.0, 0.3, 1.15, 0.8, 0.8, 2); for (const s of [-1, 1]) { b.cyl(0.13, 0.15, 0.8, c, s * 0.5, 4.1, 0.6, 0, 0, 0, { seg: 6 }); blob(b, 0.85, c, s * 2.1, 2.7, 1.1, 0.9, 1.1, 0.6); b.box(0.14, 0.8, 0.5, dim(c, 0.65), s * 2.1, 3.2, 1.4, 0, 0, s * -0.3, SHARP); }
  look(b, 0.52, 4.6, 0.6, 0.42); grin(b, 3.1, 1.33, 0.4);
}

// ---------- level 7, Frosty Pier ----------
// the cocoa house: a giant smiling mug with marshmallows in it
function mugHouse(b, side) {
  const M = 0xff4f4a;
  base(b, side, 4.4, 0x1f8f8a, 0xffffff, 0xd8323c);
  b.cyl(3.0, 2.6, 0.5, 0xffffff, 0, 4.6, CZ, 0, 0, 0, { seg: 16 }).cyl(2.75, 2.4, 5.4, M, 0, 7.4, CZ, 0, 0, 0, { seg: 16, grad: 0.85 }).cyl(2.9, 2.9, 0.4, 0xffffff, 0, 10.0, CZ, 0, 0, 0, { seg: 16 }).cyl(2.5, 2.5, 0.3, 0x6a3420, 0, 10.15, CZ, 0, 0, 0, { seg: 16, sharp: true });
  b.tor(1.25, 0.36, M, -side * 2.9, 7.5, CZ, 0, 0, 0, { seg: 12 });
  for (const [x, z, r] of [[-1.1, -0.4, 0.3], [0.9, 0.2, -0.4], [0.2, -1.4, 0.9]]) b.box(1.3, 1.3, 1.3, x > 0.5 ? 0xffc4dc : 0xffffff, x, 10.6, CZ + z, 0.2, r, 0.15);
  b.at(0, 0, CZ, turn(side), () => { look(b, 0.95, 8.3, 2.35, 0.62); grin(b, 7.35, 2.62, 0.75, 0x6a1430); cheeks(b, 1.65, 7.2, 2.0, 0.4, 0xffb0a8); });
}
// a tower in the shape of a waving penguin
function penguinTower(b, side) {
  const N = 0x2b3f8f;
  base(b, side, 3.6, 0xffc84a, 0xffffff, 0x2b3f8f);
  b.at(0, 3.6, CZ, turn(side), () => {
    blob(b, 2.9, N, 0, 3.0, 0, 0.95, 1.12, 0.85, 2); blob(b, 2.35, 0xffffff, 0, 2.7, 0.85, 0.85, 1.05, 0.75);
    blob(b, 2.15, N, 0, 7.0, 0, 1, 0.96, 0.92, 2); for (const s of [-1, 1]) blob(b, 1.15, 0xffffff, s * 0.72, 7.0, 0.95, 0.85, 1.1, 0.8);
    look(b, 0.72, 7.3, 1.78, 0.42); b.cone(0.55, 1.2, 0xff9a2a, 0, 6.5, 2.3, PI / 2, 0, 0, { seg: 5 }); cheeks(b, 1.25, 6.4, 1.7, 0.28);
    b.tor(1.75, 0.45, 0xe5384a, 0, 5.15, 0.1, PI / 2, 0, 0, { seg: 14 }).box(0.9, 2.2, 0.4, 0xe5384a, 0.9, 4.0, 2.15, -0.12, 0, 0.1);
    blob(b, 1.5, N, -side * 2.9, 3.0, 0.2, 0.35, 1.1, 0.6); blob(b, 1.5, N, side * 3.2, 5.1, 0.3, 0.95, 0.75, 0.4);
    for (const s of [-1, 1]) blob(b, 0.9, 0xff9a2a, s * 1.15, 0.25, 1.4, 1, 0.4, 1.3, 0);
  });
}
// a round house that has pulled on a woolly hat
function hatHouse(b, side) {
  const w = 0xf26a7a, cream = 0xfff3d8;
  footing(b, w);
  b.cyl(3.5, 3.7, 7.4, w, 0, 3.7, CZ, 0, 0, 0, { seg: 14, grad: 0.85 }).cyl(3.85, 3.85, 0.7, dim(w, 0.65), 0, 0.35, CZ, 0, 0, 0, { seg: 14 });
  for (const a of [0, 0.85, 1.7]) b.at(0, 0, CZ, side * a, () => { for (const y of [2.2, 5.2]) if (a || y > 3) { disc(b, 1.0, cream, 0, y, 3.5); disc(b, 0.76, 0xffcf70, 0, y, 3.6, 0.2, LIT); } });
  b.box(1.9, 2.7, 0.4, cream, 0, 1.35, 1.1).box(1.4, 2.4, 0.4, 0x1f8f8a, 0, 1.2, 1.2, 0, 0, 0, SHARP);
  b.cyl(4.0, 4.0, 1.7, cream, 0, 7.9, CZ, 0, 0, 0, { seg: 14 }).dome(3.75, 0x2f9fd8, 0, 8.4, CZ, 0, 0, 0, 1, 1.12, 1, { seg: 14 }).cyl(3.42, 3.7, 0.9, cream, 0, 10.1, CZ, 0, 0, 0, { seg: 14, sharp: true });
  blob(b, 1.25, cream, 0, 13.1, CZ, 1, 1, 1, 2);
}
function walrus(b) {
  const c = 0xb87a68;
  blob(b, 2.1, c, 0, 1.9, -0.2, 1.1, 0.95, 0.9, 2); blob(b, 1.6, c, 0, 3.6, 0.2, 1, 0.95, 0.9, 2);
  for (const s of [-1, 1]) { blob(b, 0.8, 0xe8b8a0, s * 0.55, 3.0, 1.35, 1, 0.8, 0.8); b.cone(0.24, 1.5, 0xffffff, s * 0.5, 1.95, 1.7, PI, 0, 0, { seg: 5 }); blob(b, 1.0, c, s * 2.3, 1.2, 0.6, 1, 0.35, 0.7); }
  blob(b, 0.34, 0x4a2a30, 0, 3.55, 1.85, 1.3, 0.8, 0.8); look(b, 0.7, 4.15, 1.25, 0.38); hatOn(b, 'woolly', 5.0, 0x18a7a0);
}
const seaPup = (b) => {      // a round white seal pup in ear-muffs
  blob(b, 2.0, 0xf4f8ff, 0, 1.8, 0, 1.15, 0.85, 1, 2); blob(b, 1.6, 0xf4f8ff, 0, 3.6, 0.5, 1, 0.95, 0.9, 2); blob(b, 0.75, 0xffffff, 0, 3.1, 1.75, 1.2, 0.75, 0.6); blob(b, 0.26, 0x2b2f48, 0, 3.4, 2.15, 1.3, 0.8, 0.7);
  look(b, 0.72, 3.95, 1.65, 0.44, 0x2b2f48); cheeks(b, 1.2, 3.2, 1.65, 0.24); for (const s of [-1, 1]) { blob(b, 0.6, 0xe5384a, s * 1.6, 3.8, 0.4, 0.6, 1, 1); blob(b, 0.9, 0xf4f8ff, s * 2.2, 0.8, 0.8, 1.1, 0.35, 0.7); }
  b.tor(1.6, 0.13, 0xe5384a, 0, 3.8, 0.4, 0, 0, 0, { arc: PI, seg: 10, tseg: 5 });
};

// ---------- level 9, Space Pier ----------
function sprout(b, c = 0x8fe04a, spots = 0x4fae3a) {      // a little green visitor with one eye-stalk ear on each side and a leaf on top
  blob(b, 1.7, c, 0, 2.3, 0, 1.1, 1, 0.9, 2); for (const s of [-1, 1]) { b.cone(0.45, 1.5, c, s * 2.0, 3.0, 0, 0, 0, s * -1.0, { seg: 5 }); blob(b, 0.3, spots, s * 1.2, 3.3, 0.75, 1, 1, 0.6, 0); }
  look(b, 0.78, 2.6, 1.25, 0.55, 0x4a2a8a); grin(b, 1.75, 1.5, 0.5); b.cyl(0.1, 0.12, 0.9, c, 0, 4.3, 0, 0, 0, 0, { seg: 5 }); blob(b, 0.42, 0xffc928, 0, 4.95, 0);
}
// a rocket on its launch pad, with its captain at the window
function rocketTower(b, side) {
  const w = 0xffffff, o = 0xff6a2a;
  base(b, side, 3.4, 0x1fa8b8, 0xffffff, 0xffc928, 0xffe27a);
  b.cyl(1.6, 2.2, 1.0, 0x5a6488, 0, 3.8, CZ, 0, 0, 0, { seg: 12 }).cyl(2.0, 1.7, 7.0, w, 0, 7.7, CZ, 0, 0, 0, { seg: 14, grad: 0.88 }).cyl(2.06, 2.06, 0.9, o, 0, 10.6, CZ, 0, 0, 0, { seg: 14, sharp: true }).cyl(1.9, 1.86, 0.7, o, 0, 5.4, CZ, 0, 0, 0, { seg: 14, sharp: true });
  b.cone(2.05, 3.4, o, 0, 12.9, CZ, 0, 0, 0, { seg: 14 }).sph(0.4, 0xffc928, 0, 14.7, CZ, 1, 1, 1, { seg: 8 });
  for (const a of [0.6, 2.2, 3.8, 5.4]) b.at(0, 0, CZ, a, () => b.flat([[[-0.18, 7.2, 1.7], [-0.18, 4.0, 1.7], [-0.18, 3.7, 3.5]], [[0.18, 7.2, 1.7], [0.18, 3.7, 3.5], [0.18, 4.0, 1.7]], [[-0.18, 7.2, 1.7], [-0.18, 3.7, 3.5], [0.18, 3.7, 3.5]], [[-0.18, 7.2, 1.7], [0.18, 3.7, 3.5], [0.18, 7.2, 1.7]]], o, 0, 0, 0));
  b.at(0, 8.2, CZ, turn(side), () => { b.tor(1.25, 0.24, 0xffc928, 0, 0, 1.95, 0, 0, 0, { seg: 14 }); disc(b, 1.2, 0xffe9a0, 0, 0, 1.85, 0.3, LIT); b.at(0, -1.5, 1.6, 0, () => sprout(b, 0x9cf05a), 0.6); });
}
// the saucer that landed on a roof and opened as a diner
function saucerDiner(b, side) {
  const p = 0xf0468f;
  base(b, side, 5.6, 0x3f56c8, 0xffc928, p, 0x7ff0e8);
  b.cyl(1.2, 1.8, 1.6, 0x8fa0d8, 0, 6.3, CZ, 0, 0, 0, { seg: 10 }).cyl(3.9, 1.5, 1.3, p, 0, 7.5, CZ, 0, 0, 0, { seg: 16, sharp: true }).cyl(2.6, 3.9, 1.0, 0xffffff, 0, 8.65, CZ, 0, 0, 0, { seg: 16, sharp: true });
  for (let i = 0; i < 10; i++) { const a = i * PI / 5; blob(b, 0.38, i % 2 ? 0xffe27a : 0x7ff0e8, Math.sin(a) * 3.8, 8.1, CZ + Math.cos(a) * 3.8, 1, 1, 1, 0, LIT); }
  b.at(0, 8.4, CZ, turn(side), () => sprout(b, 0xffa52a, 0xe06a1a), 1.05);
}
// the planet hotel: a dozing ringed planet on top of a stepped tower
function planetHotel(b, side) {
  base(b, side, 5.6, 0xffb02a, 0xffffff, 0x3f56c8, 0xfff0a8);
  b.box(6, 1.6, 4, 0xff7a3a, 0, 6.3, CZ).cyl(0.7, 1.2, 1.0, 0xffffff, 0, 7.5, CZ, 0, 0, 0, { seg: 10 });
  b.at(0, 10.2, CZ, turn(side), () => {
    blob(b, 2.6, 0x2fd0b8, 0, 0, 0, 1, 1, 1, 2);
    b.add(new THREE.TorusGeometry(3.5, 0.42, 5, 22), 0xffe27a, 0, 0, 0, PI / 2 + 0.28, 0.16, 0, 1, 1, 0.4);
    for (const s of [-1, 1]) b.tor(0.5, 0.12, 0x12505a, s * 0.95, 0.85, 2.3, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
    disc(b, 0.3, 0x12505a, 0.1, -0.95, 2.42, 0.2); cheeks(b, 1.5, -0.7, 1.95, 0.36);
  });
}
const spacePup = (b) => {      // a dog in a space helmet
  b.cyl(1.5, 1.9, 1.5, 0xffffff, 0, 0.7, 0, 0, 0, 0, { seg: 12 }).tor(1.6, 0.3, 0xff7a2a, 0, 1.5, 0, PI / 2, 0, 0, { seg: 14 }); blob(b, 2.05, 0xffffff, 0, 3.3, -0.35, 1, 1, 0.95, 2);
  disc(b, 1.62, 0x2a3f8f, 0, 3.3, 1.15, 0.5); blob(b, 1.35, 0xd89a58, 0, 3.2, 0.9, 1, 0.98, 0.75, 2); blob(b, 0.7, 0xfff1dc, 0, 2.8, 1.75, 1.1, 0.8, 0.7); blob(b, 0.26, 0x2b2030, 0, 3.1, 2.2, 1.2, 0.8, 0.7);
  look(b, 0.55, 3.65, 1.7, 0.34, 0x3a2418); for (const s of [-1, 1]) { blob(b, 0.6, 0x9a6234, s * 1.2, 3.4, 1.25, 0.45, 1.3, 0.6); plate(b, 0.5, 0xff7a2a, s * 2.05, 3.3, -0.35, 0.4); }
  b.cyl(0.08, 0.08, 1.0, 0xc8d4e4, 0.9, 5.4, -0.4, 0, 0, 0, { seg: 5 }).sph(0.3, 0xff4fa0, 0.9, 6.0, -0.4, 1, 1, 1, { seg: 8, ...LIT });
};

// ---------- level 10, Christmas Pier ----------
const bow = (b, y, z, c, k = 1) => { for (const s of [-1, 1]) b.tor(0.75 * k, 0.24 * k, c, s * 0.85 * k, y + 0.45 * k, z, 0, 0.35 * s, 0, { seg: 10, tseg: 5 }); blob(b, 0.45 * k, c, 0, y + 0.3 * k, z); };
// three giant presents, one on top of another, and somebody lives in them
function giftTower(b, side) {
  const G = 0xffcf3a;
  footing(b, 0x3f6fd8);
  for (const [w, h, d, y, r, c, rib] of [[8.0, 4.8, 5.0, 2.4, 0, 0x3f6fd8, 0xffffff], [6.2, 3.8, 4.8, 6.7, side * 0.16, 0xe8404a, G], [4.4, 3.1, 4.0, 10.1, side * -0.2, 0xfff0d8, 0x1f9a5a]]) b.at(0, y, CZ, r, () => {
    b.box(w, h, d, c, 0, 0, 0, 0, 0, 0, { grad: 0.85 }).box(w + 0.4, 0.8, d + 0.4, c, 0, h / 2 - 0.4, 0).box(1.0, h + 0.1, d + 0.52, rib, 0, 0.03, 0, 0, 0, 0, SHARP).box(w + 0.52, h + 0.1, 1.0, rib, 0, 0.03, 0, 0, 0, 0, SHARP);
  });
  bow(b, 11.7, CZ, 0x1f9a5a, 1.25);
  for (const s of [-1, 1]) { pane(b, s * 2.3, 2.2, 1.6, 1.6, 0xffffff, 0xffcf70); disc(b, 0.85, 0xffffff, s * 1.8, 6.6, 0.1, 0.5); disc(b, 0.62, 0xffcf70, s * 1.8, 6.6, 0.2, 0.5, LIT); }
  for (const z of [-1.0, -4.0]) endPane(b, side, z, 2.2, 1.1, 1.6, 0xffffff, 0xffcf70);
}
// a toy-soldier watchtower
function soldierTower(b, side) {
  const R = 0xe0343c, G = 0xffcf3a, N = 0x2b3f8f;
  base(b, side, 4.2, N, 0xffffff, R);
  b.at(0, 4.2, CZ, turn(side), () => {
    b.cyl(1.7, 1.9, 4.0, R, 0, 2.0, 0, 0, 0, 0, { seg: 12, grad: 0.88, sharp: true }).cyl(1.95, 1.95, 0.5, 0xffffff, 0, 0.9, 0, 0, 0, 0, { seg: 12, sharp: true }); for (const s of [-1, 1]) { b.box(0.45, 0.4, 0.2, G, s * 0.75, 2.6, 1.6, 0, 0, 0, SHARP).box(0.45, 0.4, 0.2, G, s * 0.75, 1.8, 1.65, 0, 0, 0, SHARP).cyl(0.75, 0.85, 0.4, G, s * 2.15, 3.8, 0, 0, 0, 0, { seg: 8, sharp: true }).cyl(0.55, 0.5, 2.6, R, s * 2.2, 2.3, 0.2, 0, 0, s * 0.12, { seg: 8, sharp: true }); blob(b, 0.6, 0xffffff, s * 2.35, 0.9, 0.3, 1, 1, 1, 0); }
    b.cyl(1.45, 1.45, 2.2, 0xffd0a8, 0, 5.1, 0, 0, 0, 0, { seg: 12, sharp: true }); look(b, 0.6, 5.4, 1.3, 0.36); cheeks(b, 0.95, 4.75, 1.2, 0.3, 0xff7a6a); grin(b, 4.8, 1.42, 0.4); blob(b, 0.26, 0xffb890, 0, 5.05, 1.5, 1, 1, 1, 0);
    b.cyl(1.6, 1.5, 2.7, N, 0, 7.5, 0, 0, 0, 0, { seg: 12 }).cyl(1.62, 1.62, 0.45, G, 0, 6.35, 0, 0, 0, 0, { seg: 12, sharp: true }).box(2.2, 0.2, 1.1, 0x1a2650, 0, 6.2, 1.5, 0.15, 0, 0); disc(b, 0.55, G, 0, 7.6, 1.55, 0.25); blob(b, 0.6, 0xffffff, 0, 9.4, 0, 0.8, 1.5, 0.8);
  });
}
// the pudding house: a gingerbread shop under a very happy Christmas pudding
function puddingHouse(b, side) {
  base(b, side, 5.4, 0xe08a42, 0xffffff, 0x1f9a5a);
  for (let i = 0; i < 6; i++) { b.cone(0.55, 1.1 + (i % 2) * 0.5, 0xffffff, -3.4 + i * 1.36, 4.6, 0.12, PI, 0, 0, { seg: 5 }); if (i < 4) b.cone(0.5, 1.1 + (i % 2) * 0.5, 0xffffff, side * (X + 0.1), 4.6, -0.6 - i * 1.25, PI, 0, 0, { seg: 5 }); }
  b.cyl(3.3, 3.0, 0.4, 0xe8404a, 0, 5.7, CZ, 0, 0, 0, { seg: 14 });
  b.at(0, 8.2, CZ, turn(side), () => {
    blob(b, 2.75, 0x6e3524, 0, 0, 0, 1, 0.95, 0.95, 2); b.dome(2.88, 0xfff6e4, 0, 0.12, 0, 0, 0, 0, 1, 0.98, 0.98, { seg: 14, tl: PI * 0.33 });
    for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; blob(b, 0.62, 0xfff6e4, Math.sin(a) * 2.45, 1.35 - (i % 2) * 0.35, Math.cos(a) * 2.35, 0.9, 1.2, 0.6, 0); }
    look(b, 0.95, 0.15, 2.35, 0.56, 0x3a2418); grin(b, -0.85, 2.5, 0.65, 0xffe0c0); cheeks(b, 1.75, -0.75, 1.95, 0.34);
    for (const s of [-1, 1]) blob(b, 0.85, 0x1f9a5a, s * 0.95, 2.95, 0, 1.2, 0.35, 0.6, 0); for (const [x, z] of [[-0.3, 0.2], [0.35, 0.2], [0, -0.3]]) blob(b, 0.45, 0xe8202c, x, 3.2, z, 1, 1, 1, 0);
  });
}
const redbreast = (b) => {      // a round robin in a scarf
  const c = 0x9a6a44; blob(b, 2.2, c, 0, 2.5, 0, 1, 1, 0.95, 2); blob(b, 1.85, 0xf0502a, 0, 2.2, 0.7, 0.95, 0.95, 0.85, 2); look(b, 0.8, 3.7, 1.55, 0.42); b.cone(0.4, 1.0, 0xffc23a, 0, 3.15, 2.45, PI / 2, 0, 0, { seg: 5 });
  for (const s of [-1, 1]) { blob(b, 1.3, dim(c, 0.8), s * 2.05, 2.3, -0.2, 0.4, 1.1, 0.9); b.cyl(0.14, 0.14, 0.9, 0xffc23a, s * 0.7, 0.2, 0.2, 0, 0, 0, { seg: 5 }); } hatOn(b, 'woolly', 5.1, 0x1f9a5a);
};
const reindeer = (b) => {      // a reindeer in a green scarf with baubles on its antlers
  const c = 0xb5763e; blob(b, 1.8, c, 0, 2.7, 0, 0.95, 1.1, 0.9, 2); blob(b, 1.15, 0xf0cfa0, 0, 1.9, 1.25, 1.05, 0.85, 0.85, 2); blob(b, 0.4, 0x4a2a20, 0, 2.35, 2.15, 1.3, 0.8, 0.7); look(b, 0.7, 3.5, 1.35, 0.44, 0x3a2418); grin(b, 1.75, 2.15, 0.35);
  for (const s of [-1, 1]) { blob(b, 0.65, c, s * 1.95, 3.5, 0, 1.3, 0.55, 0.6); b.cap(0.18, 1.7, 0xf0dcb0, s * 1.05, 5.1, 0, 0, 0, s * -0.35, { seg: 6 }).cap(0.16, 0.8, 0xf0dcb0, s * 1.7, 5.2, 0, 0, 0, s * -1.1, { seg: 6 }); blob(b, 0.36, s > 0 ? 0xe8202c : 0xffcf3a, s * 2.2, 5.0, 0.1); }
  b.tor(1.5, 0.42, 0x1f9a5a, 0, 0.75, 0.1, PI / 2, 0, 0, { seg: 14 });
};

// ---------- level 11, Marshmallow Shore ----------
// a tower of giant macaroons
function macaroonTower(b, side) {
  const cols = [0x8f6fe8, 0xffd84a, 0x4fc8e8, 0xff7ab0];
  footing(b, 0x8f6fe8);
  for (let i = 0; i < 4; i++) { const y = i * 2.9, r = 3.75 - i * 0.24, x = (i % 2 ? 0.3 : -0.2) * side; b.cyl(r, r * 0.97, 1.05, cols[i], x, y + 0.55, CZ, 0, 0, 0, { seg: 16, sharp: true }).cyl(r * 0.92, r * 0.92, 0.55, 0xffffff, x, y + 1.3, CZ, 0, 0, 0, { seg: 16, sharp: true }).cyl(r * 0.8, r, 1.3, cols[i], x, y + 2.2, CZ, 0, 0, 0, { seg: 16, sharp: true }); }
  b.box(1.9, 2.4, 0.5, 0xffffff, 0, 1.2, 1.15).box(1.4, 2.1, 0.5, 0xff5f9a, 0, 1.05, 1.25, 0, 0, 0, SHARP);
  b.at(0, 0, CZ, turn(side), () => { look(b, 0.95, 10.3, 2.8, 0.55); grin(b, 9.5, 3.0, 0.55); for (const a of [-0.75, 0.75]) for (const y of [4.0, 6.9]) b.at(0, 0, 0, a, () => disc(b, 0.62, 0xffffff, 0, y - 0.4, 3.45, 0.3)); });
  blob(b, 1.2, 0xe5384a, 0, 12.4, CZ, 1, 1, 1, 2); b.cyl(0.1, 0.1, 1.5, 0x4a9a4a, 0.2, 14.0, CZ, 0, 0, -0.25, { seg: 5 });
}
// a birthday cake three floors high, with the candles lit
function cakeTower(b, side) {
  const cols = [0xff7ab0, 0xfff0c8, 0x58c8e0], ice = [0xffffff, 0xff5f9a, 0xffffff];
  footing(b, 0xff7ab0);
  for (let i = 0; i < 3; i++) {
    const r = 3.9 - i * 0.85, y = i * 3.5; b.cyl(r, r, 3.5, cols[i], 0, y + 1.75, CZ, 0, 0, 0, { seg: 16, grad: 0.88 }).cyl(r + 0.12, r + 0.12, 0.7, ice[i], 0, y + 3.25, CZ, 0, 0, 0, { seg: 16 });
    const n = 10 - i * 2; for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2; b.cyl(0.5, 0.36, 0.9 + (k % 2) * 0.6, ice[i], Math.sin(a) * (r - 0.18), y + 2.75 - (k % 2) * 0.3, CZ + Math.cos(a) * (r - 0.18), 0, 0, 0, { seg: 6, sharp: true }); }
  }
  b.box(1.9, 2.4, 0.5, 0xffffff, 0, 1.2, 1.3).box(1.4, 2.1, 0.5, 0x8f6fe8, 0, 1.05, 1.4, 0, 0, 0, SHARP);
  for (const [x, z, c] of [[-1.2, 0.4, 0x8f6fe8], [0, -0.7, 0xff5f9a], [1.2, 0.4, 0xffc928]]) b.cyl(0.32, 0.32, 1.9, c, x, 11.4, CZ + z, 0, 0, 0, { seg: 8 }).cone(0.36, 0.95, 0xffd24a, x, 12.95, CZ + z, 0, 0, 0, { seg: 6, ...LIT });
}
// a block of flats made of striped sweets
function sweetFlats(b, side) {
  footing(b, 0x4a3560);
  const layer = [[0x4a3560, 0xff8fc0, 0x4a3560, 0xffffff], [0xffd23a, 0x4a3560, 0xffd23a, 0x4a3560], [0x35c0a0, 0xffffff, 0x35c0a0, 0x4a3560]];
  for (let i = 0; i < 3; i++) b.at(0, i * 3.9, CZ, [0, side * 0.14, side * -0.12][i], () => { const w = 7.8 - i * 1.0, d = 4.9 - i * 0.25; for (let k = 0; k < 4; k++) b.box(w, 0.98, d, layer[i][k], 0, 0.49 + k * 0.97, 0, 0, 0, 0, { grad: 1 }); for (const s of [-1, 1]) { disc(b, 0.95, 0xffffff, s * w * 0.27, 2.2, d / 2, 0.4); disc(b, 0.7, 0x5fd0f0, s * w * 0.27, 2.2, d / 2 + 0.08, 0.4); } plate(b, 0.95, 0xffffff, side * w / 2, 2.2, 0, 0.4); plate(b, 0.7, 0x5fd0f0, side * (w / 2 + 0.08), 2.2, 0, 0.4); });
  b.tor(1.3, 0.55, 0xff7a3a, 0, 13.4, CZ, 0, side * 0.6, 0, { seg: 12 });
}
const toasty = (b, c = 0xffffff) => {      // a square-shouldered marshmallow, toasted on top, with a leaf-green bow tie
  b.cyl(1.75, 1.85, 3.7, c, 0, 2.1, 0, 0, 0, 0, { seg: 14, grad: 0.92 }).cyl(1.5, 1.76, 0.5, 0xe0a058, 0, 4.1, 0, 0, 0, 0, { seg: 14 }); look(b, 0.72, 3.0, 1.55, 0.44); grin(b, 2.35, 1.82, 0.42); cheeks(b, 1.2, 2.3, 1.4, 0.28);
  for (const s of [-1, 1]) { b.cone(0.5, 0.9, 0x35c0a0, s * 0.5, 1.25, 1.85, 0, 0, s * PI / 2, { seg: 4 }); blob(b, 0.6, c, s * 2.1, 2.2, 0.3, 0.9, 1, 0.9); }
};
const flossLamb = (b) => {      // a lamb with a candy-floss coat
  for (const [x, y, z, r] of [[0, 2.0, -0.5, 1.9], [-1.4, 2.4, -0.2, 1.1], [1.4, 2.4, -0.2, 1.1], [0, 4.6, 0, 1.15], [-0.95, 4.2, 0, 0.85], [0.95, 4.2, 0, 0.85]]) blob(b, r, y > 4 ? 0xb48cf0 : 0xc8a4ff, x, y, z); blob(b, 1.35, 0xfff0e0, 0, 3.1, 0.75, 1, 1.05, 0.8, 2);
  look(b, 0.6, 3.4, 1.55, 0.38, 0x4a2a6a); blob(b, 0.24, 0xff7a9a, 0, 2.85, 1.85, 1.3, 0.8, 0.6); grin(b, 2.6, 1.75, 0.3); for (const s of [-1, 1]) blob(b, 0.6, 0xfff0e0, s * 1.75, 3.5, 0.5, 1.2, 0.45, 0.6);
};

// ---------- the Sewers: what lives beside the boards ----------
const pad = (b) => b.cyl(1.7, 1.55, 0.35, 0x2f9a5a, 0, -0.1, 0, 0, 0, 0, { seg: 12 }).cyl(1.35, 1.35, 0.1, 0x5fc86a, 0, 0.1, 0, 0, 0, 0, { seg: 12, sharp: true });
function plumberFrog(b) {      // a frog in dungarees with a sink plunger
  const c = 0x5fc84a; pad(b); blob(b, 1.35, 0x3f7fe0, 0, 1.2, 0, 1.05, 0.9, 0.95, 2); blob(b, 1.5, c, 0, 2.9, 0.05, 1.1, 0.8, 0.95, 2); blob(b, 1.15, 0xe8f0a8, 0, 2.55, 0.65, 1, 0.55, 0.75);
  for (const s of [-1, 1]) { blob(b, 0.6, c, s * 0.8, 4.05, 0.2); b.box(0.32, 1.1, 0.2, 0x3f7fe0, s * 0.65, 1.9, 1.15, -0.2, 0, 0, SHARP); disc(b, 0.17, 0xffc928, s * 0.65, 1.55, 1.36, 0.1); b.cap(0.3, 0.9, c, s * 1.45, 1.7, 0.4, 0, 0, s * 0.6, { seg: 6 }); }
  look(b, 0.8, 4.1, 0.6, 0.42); grin(b, 2.85, 1.5, 0.65); b.cyl(0.11, 0.11, 2.6, 0xe8b878, 1.75, 2.5, 0.8, 0, 0, 0, { seg: 6 }).cyl(0.3, 0.65, 0.6, 0xe5483a, 1.75, 4.0, 0.8, PI, 0, 0, { seg: 10 });
}
function bathGator(b) {      // a crocodile having a bath, in a shower cap
  const c = 0x2fb08a; b.cyl(1.75, 1.35, 1.7, 0xff8fc0, 0, 0.6, 0, 0, 0, 0, { seg: 14 }).tor(1.75, 0.17, 0xffffff, 0, 1.45, 0, PI / 2, 0, 0, { seg: 14 }); for (const [x, z, r] of [[-1.1, 0.7, 0.55], [1.1, 0.6, 0.6], [0, 1.2, 0.5], [-0.9, -0.8, 0.5], [0.8, -0.9, 0.55]]) blob(b, r, 0xffffff, x, 1.6, z);
  blob(b, 1.15, c, 0, 2.6, -0.1, 1, 1.25, 0.9, 2); blob(b, 0.95, c, 0, 2.7, 1.1, 1, 0.5, 1.15); blob(b, 0.8, 0xbff0c0, 0, 2.4, 1.05, 0.95, 0.4, 1.15); for (const s of [-1, 1]) { blob(b, 0.24, dim(c, 0.8), s * 0.4, 3.1, 1.85); for (const z of [1.3, 1.8]) b.cone(0.12, 0.28, 0xffffff, s * 0.72, 2.45, z, PI, 0, 0, { seg: 4 }); }
  look(b, 0.52, 3.6, 0.55, 0.4); b.dome(1.2, 0xffd23a, 0, 3.55, -0.2, -0.3, 0, 0, 1, 1, 1, { seg: 12 }).tor(1.18, 0.16, 0xffffff, 0, 3.6, -0.2, PI / 2 - 0.3, 0, 0, { seg: 12 });
}

// Pieces placed by hand in the cave and the tunnel, painted a little brighter than the dim light there would make them.
const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true }); PAINT.color.setScalar(1.5);
const LAMP = new THREE.MeshBasicMaterial({ vertexColors: true });
const cache = new Map();
const piece = (name, draw) => {
  if (!cache.has(name)) { const b = new Builder(0.86); draw(b); const o = b.build({ receive: false, material: PAINT }); o.traverse((m) => { if (m.isMesh && m.material !== PAINT) m.material = LAMP; }); cache.set(name, o); }
  return cache.get(name).clone();
};
function dressCove(group, index, put) {
  const k = index % 3;
  if (k !== 1) put(piece('stern', (b) => stern(b, -1)), -6.6, k ? -30 : -14, PI / 2, WATER_Y + 1.2);
  if (index % 2) put(piece('parrot', parrot), 6.7, -7, -0.6, 0.1); else put(piece('chestCrab', chestCrab), 7.2, -36, -0.65, 0);
}
function dressSewer(group, index, put) {
  const s = index % 2 ? -1 : 1;
  put(piece('frog', plumberFrog), s * 6.35, -15, -s * 0.5, -0.9); put(piece('gator', bathGator), -s * 6.35, -34, s * 0.5, -0.9);
}

export const COAST_STREET = {
  6: { dress: dressCove },
  7: S([0xf2b23a, 0x2f7fc0, 0xe8606a, 0x2f7fc0, 0x1f9a90], [0xffffff, 0xf4fbff, 0xe8f4ff], 0xffffff, 'gable', 'arch', [walrus, seaPup, ['snowman', { c: 0x3f8fe0 }]], { night: 1, own: [mugHouse, penguinTower, hatHouse], flags: [0xe5384a, 0xffc928, 0xffffff, 0x18a7a0] }),
  8: { dress: dressSewer },
  9: S([0xff8a3a, 0x2f5fa8, 0x1fa8b8, 0x2f5fa8, 0xe84f98], [0x2fe0d0, 0xff5fb0, 0xffc928], 0xffffff, 'dome', 'round', [spacePup, sprout, ['robot', { c: 0xffc23a }]], { night: 1, own: [rocketTower, saucerDiner, planetHotel] }),
  10: S([0x2f9a5e, 0xc8383a, 0xf2b84a, 0xc8383a, 0x4a6fd0], [0xffffff, 0xf4fbff, 0xffffff], 0xffffff, 'gable', 'arch', [redbreast, reindeer, ['snowman', { hat: 'top' }]], { night: 1, own: [giftTower, soldierTower, puddingHouse], flags: [C.red, 0x3fae5a, 0xffffff, 0xffc928] }),
  11: S([0x6fcdf0, 0xffb0d0, 0xffd95a, 0xffb0d0, 0xa98af0], [0xff6fa8, 0x8f6fe0, 0x35c0a0], 0xffffff, 'dome', 'round', [toasty, flossLamb, ['cone', { c: 0x8ff0c8 }]], { icing: 0xffffff, own: [macaroonTower, cakeTower, sweetFlats] }),
};

// the two colours of each level's trams
export const COAST_TRAMS = {
  6: [0x7a4fe0, 0xe0404a],
  7: [0xe5384a, 0x12a08c],
  8: [0xff7a2a, 0x8a4fd8],
  9: [0xff6a2a, 0x18b8c8],
  10: [0xe0303a, 0x169a58],
  11: [0xf0407f, 0x7a58e8],
};

// ---------- trams ----------
const LEN = 5.88, F = 2.93, TOP = 1.5;
// the body of a car, with its flat roof: plain, but for a pale line down each side
const body = (b, c, line) => { hull(b, 2.08, TOP - 0.22, 0.2, LEN, c, 0.22, 0, { grad: 0.76 }); for (const s of [-1, 1]) b.box(0.09, 0.03, LEN - 0.6, line, s * 0.76, TOP, 0, 0, 0, 0, SHARP); };
const sides = (fn) => { for (const s of [-1, 1]) fn(s); };
const lamps = (b, y, z, x = 0.68, r = 0.17, rim = 0xffc928, c = 0xfff6d0) => sides((s) => { disc(b, r + 0.06, rim, s * x, y, z, 0.1); disc(b, r, c, s * x, y, z + 0.03, 0.1, LIT); });
const glass = (b, y, z, h = 0.5, w = 1.6, c = 0x8fdcf4) => { b.box(w, h, 0.08, 0x22305a, 0, y, z, 0, 0, 0, SHARP); sides((s) => b.box(w / 2 - 0.13, h - 0.14, 0.08, c, s * w / 4, y, z + 0.03, 0, 0, 0, SHARP)); };
const bumper = (b, c) => b.box(1.9, 0.18, 0.16, dim(c, 0.5), 0, 0.3, F);
const porthole = (b, s, y, z, r, rim, c, x = 1.03) => { plate(b, r + 0.07, rim, s * x, y, z, 0.05); plate(b, r, c, s * (x + 0.01), y, z, 0.07, LIT); };

// Smugglers' Cove: treasure wagons, bound in gold
function hoardCar(b, c) {
  wheels(b); body(b, c, 0xffc23a); sides((s) => { for (const z of [-2.6, -0.9, 0.9, 2.6]) b.box(0.06, 1.0, 0.3, 0xffc23a, s * 1.03, 0.76, z, 0, 0, 0, SHARP); for (const z of [-1.75, 0, 1.75]) porthole(b, s, 0.85, z, 0.24, 0x3a2348, 0xffb648); });
  b.box(1.7, 0.14, 0.1, 0xffc23a, 0, 1.15, F).box(0.5, 0.6, 0.12, 0xffc23a, 0, 0.92, F + 0.01); disc(b, 0.1, 0x3a2348, 0, 0.98, F + 0.05, 0.08); b.box(0.08, 0.2, 0.08, 0x3a2348, 0, 0.84, F + 0.05, 0, 0, 0, SHARP); lamps(b, 0.72, F); bumper(b, c);
}
function hoardChest(b, c) {      // the tall one is a treasure chest on wheels
  wheels(b); hull(b, 2.0, 1.45, 0.08, LEN, c, 0.22, 0, { grad: 0.78 }); hull(b, 2.0, 1.4, 0.75, LEN, dim(c, 0.86), 1.7, 0, { grad: 0.85 }); b.box(2.08, 0.18, LEN + 0.04, 0xffc23a, 0, 1.68, 0);
  for (const z of [-2.2, 0, 2.2]) { sides((s) => b.box(0.06, 1.4, 0.32, 0xffc23a, s * 1.0, 0.94, z, 0, 0, 0, SHARP)); hull(b, 2.06, 1.43, 0.77, 0.32, 0xffc23a, 1.7, z); }
  b.box(0.62, 0.74, 0.12, 0xffc23a, 0, 1.6, F); disc(b, 0.12, 0x3a2348, 0, 1.68, F + 0.05, 0.08); b.box(0.09, 0.26, 0.08, 0x3a2348, 0, 1.5, F + 0.05, 0, 0, 0, SHARP); lamps(b, 0.75, F); bumper(b, c);
}
// Frosty Pier: sleighs on golden runners
const runners = (b) => sides((s) => { b.box(0.14, 0.12, 5.3, 0xffc928, s * 0.86, 0.08, -0.2).tor(0.24, 0.06, 0xffc928, s * 0.86, 0.32, 2.5, 0, PI / 2, 0, { seg: 10, tseg: 5 }); for (const z of [-1.9, 0, 1.9]) b.box(0.1, 0.26, 0.14, 0xffc928, s * 0.86, 0.2, z, 0, 0, 0, SHARP); });
const flake = (b, s, y, z, r, x = 1.03) => { for (let i = 0; i < 3; i++) b.box(0.05, r * 2, r * 0.3, 0xffffff, s * x, y, z, i * PI / 3, 0, 0, SHARP); };
const snowEdge = (b, y, w) => sides((s) => { b.box(0.08, 0.16, LEN - 0.2, 0xffffff, s * w, y, 0, 0, 0, 0, SHARP); for (let i = 0; i < 7; i++) b.box(0.08, 0.2 + (i % 2) * 0.12, 0.42, 0xffffff, s * w, y - 0.12, -2.4 + i * 0.8, 0, 0, 0, SHARP); });
function sleighCar(b, c) {
  runners(b); body(b, c, 0xffffff); snowEdge(b, 1.24, 1.02); sides((s) => { for (const z of [-1.8, 0, 1.8]) flake(b, s, 0.68, z, 0.26); });
  glass(b, 1.02, F, 0.46); lamps(b, 0.56, F, 0.66); b.box(0.7, 0.12, 0.1, 0xffffff, 0, 0.56, F); bumper(b, c);
}
function sleighCoach(b, c) {
  runners(b); hull(b, 2.0, 1.5, 0.1, LEN, c, 0.22, 0, { grad: 0.78 }); hull(b, 1.94, 1.2, 0.2, LEN - 0.2, 0xfff0d0, 1.7, 0, { grad: 0.9 }); hull(b, 2.0, 0.34, 0.2, LEN - 0.1, c, 2.84); snowEdge(b, 2.9, 1.0);
  sides((s) => { b.box(0.05, 0.7, LEN - 0.8, 0x6a3a2a, s * 0.97, 2.3, 0, 0, 0, 0, SHARP); for (let i = 0; i < 4; i++) b.box(0.07, 0.56, 1.06, 0xffcf70, s * 0.98, 2.3, -1.86 + i * 1.24, 0, 0, 0, LIT); for (const z of [-1.8, 0, 1.8]) flake(b, s, 0.95, z, 0.34, 1.0); });
  glass(b, 2.3, F - 0.1, 0.62, 1.6, 0xffcf70); lamps(b, 0.9, F, 0.66); bumper(b, c);
}
// The Sewers: works wagons, with a great pipe on the tall one
function worksCar(b, c) {
  wheels(b); body(b, c, 0xd8f0a0); sides((s) => { b.box(0.05, 0.16, LEN - 0.5, 0x2a3f58, s * 1.03, 0.42, 0, 0, 0, 0, SHARP); for (const z of [-2, 0, 2]) porthole(b, s, 0.92, z, 0.28, 0x2a3f58, 0xb8ff7a); });
  glass(b, 1.04, F, 0.44, 1.6, 0xb8ff7a); b.tor(0.2, 0.05, 0x2a3f58, 0, 0.58, F + 0.05, 0, 0, 0, { seg: 10, tseg: 5 }); lamps(b, 0.58, F); bumper(b, c);
}
function worksPipe(b, c) {
  wheels(b); hull(b, 2.0, 1.1, 0.1, LEN, c, 0.22, 0, { grad: 0.78 }); b.cyl(1.0, 1.0, LEN - 0.1, 0x2fa89a, 0, 2.1, 0, PI / 2, 0, 0, { seg: 16, sharp: true, grad: 0.82 }); for (const z of [-2.7, -0.9, 0.9, 2.7]) b.cyl(1.04, 1.04, 0.3, 0xffc23a, 0, 2.1, z, PI / 2, 0, 0, { seg: 16, sharp: true });
  disc(b, 0.8, 0x1f4a58, 0, 2.1, F - 0.02); b.tor(0.46, 0.09, 0xe5483a, 0, 2.1, F + 0.02, 0, 0, 0, { seg: 12, tseg: 5 }).box(0.9, 0.1, 0.08, 0xe5483a, 0, 2.1, F + 0.02).box(0.1, 0.9, 0.08, 0xe5483a, 0, 2.1, F + 0.02); lamps(b, 0.75, F); bumper(b, c);
}
// Space Pier: rocket cars, with their engines alight behind
const engines = (b, y) => { for (const x of [-0.6, 0, 0.6]) b.cyl(0.24, 0.24, 0.1, 0x3a4468, x, y, -F, PI / 2, 0, 0, { seg: 10, sharp: true }).cyl(0.17, 0.17, 0.12, 0x7ff0ff, x, y, -F, PI / 2, 0, 0, { seg: 10, ...LIT }); };
function shuttleCar(b, c) {
  b.box(1.5, 0.24, LEN - 0.8, 0x7ff0ff, 0, 0.12, 0, 0, 0, 0, LIT); body(b, c, 0xffffff); sides((s) => { b.box(0.05, 0.3, LEN - 0.5, 0xffffff, s * 1.03, 0.46, 0, 0, 0, 0, SHARP); for (const z of [-2.1, -0.7, 0.7, 2.1]) porthole(b, s, 0.98, z, 0.23, 0xffffff, 0x9ff4ff); });
  b.box(1.5, 0.5, 0.08, 0xffffff, 0, 1.0, F, 0, 0, 0, SHARP).box(1.34, 0.36, 0.1, 0x22307a, 0, 1.0, F + 0.01, 0, 0, 0, SHARP).box(0.5, 0.1, 0.1, 0x9ff4ff, -0.3, 1.08, F + 0.03, 0, 0, -0.3, LIT); lamps(b, 0.52, F, 0.62, 0.15, 0xffffff); engines(b, 0.7); bumper(b, c);
}
function shuttleTall(b, c) {
  b.box(1.5, 0.24, LEN - 0.8, 0x7ff0ff, 0, 0.12, 0, 0, 0, 0, LIT); hull(b, 2.0, 1.4, 0.1, LEN, c, 0.22, 0, { grad: 0.8 }); hull(b, 2.0, 1.55, 0.65, LEN - 0.1, 0xffffff, 1.6, 0, { grad: 0.88 }); hull(b, 0.8, 0.1, 0.04, LEN - 0.3, c, 3.1);
  sides((s) => { b.box(0.06, 0.18, LEN - 0.2, 0xffc928, s * 0.99, 1.6, 0, 0, 0, 0, SHARP); for (const z of [-1.9, 0, 1.9]) porthole(b, s, 2.18, z, 0.36, c, 0x9ff4ff, 0.99); });
  disc(b, 0.62, c, 0, 2.3, F - 0.04); disc(b, 0.48, 0x9ff4ff, 0, 2.3, F, 0.2, LIT); lamps(b, 0.85, F, 0.62, 0.18, 0xffffff); engines(b, 0.8); bumper(b, c);
}
// Christmas Pier: a toy train carrying presents
const wreath = (b, y, z, k = 1) => { b.tor(0.34 * k, 0.12 * k, 0x2fae5a, 0, y, z, 0, 0, 0, { seg: 12, tseg: 6 }); sides((s) => b.cone(0.13 * k, 0.26 * k, 0xffcf3a, s * 0.13 * k, y - 0.34 * k, z + 0.1, 0, 0, s * PI / 2, { seg: 4 })); };
function toyCar(b, c) {
  wheels(b); body(b, c, 0xffe9b0); sides((s) => { b.box(0.05, 0.16, LEN - 0.5, 0xfff3d8, s * 1.03, 0.46, 0, 0, 0, 0, SHARP); for (const z of [-1.9, 0, 1.9]) b.box(0.05, 0.56, 1.2, 0xfff3d8, s * 1.03, 0.94, z, 0, 0, 0, SHARP).box(0.06, 0.42, 1.04, 0xffcf70, s * 1.04, 0.94, z, 0, 0, 0, LIT); });
  b.box(1.7, 0.12, 0.08, 0xfff3d8, 0, 1.3, F, 0, 0, 0, SHARP); disc(b, 0.42, 0xfff3d8, 0, 0.82, F, 0.1); wreath(b, 0.84, F + 0.04, 0.85); lamps(b, 0.7, F, 0.74, 0.14); bumper(b, c);
}
function toyGift(b, c, i) {
  const g = i ? 0xe0303a : 0x3f6fd8; wheels(b); hull(b, 2.0, 0.9, 0.08, LEN, c, 0.22, 0, { grad: 0.8 });
  for (const z of [-1.45, 1.45]) { const p = z > 0 ? g : 0xfff0d8, r = z > 0 ? 0xffcf3a : c; b.box(1.9, 1.85, 2.76, p, 0, 2.02, z, 0, 0, 0, { grad: 0.88 }).box(2.0, 0.36, 2.86, p, 0, 2.84, z).box(0.44, 1.96, 2.92, r, 0, 2.08, z, 0, 0, 0, SHARP).box(2.04, 1.96, 0.44, r, 0, 2.08, z, 0, 0, 0, SHARP); sides((s) => b.tor(0.2, 0.07, r, s * 0.24, 3.12, z, PI / 2, 0, 0, { seg: 8, tseg: 5 })); }
  lamps(b, 0.75, F, 0.68); b.box(0.8, 0.14, 0.08, 0xfff3d8, 0, 0.75, F, 0, 0, 0, SHARP); bumper(b, c);
}
// Marshmallow Shore: wafer cars filled with cream, and an iced cake for the tall one
const buttons = (b, y, w) => sides((s) => [0xffd23a, 0x5fd0f0, 0xffffff, 0x35c0a0].forEach((c, i) => plate(b, 0.24, c, s * w, y, -2.1 + i * 1.4, 0.07)));
function waferCar(b, c) {
  wheels(b); body(b, c, 0xffffff); sides((s) => { for (const y of [0.44, 1.2]) b.box(0.06, 0.15, LEN - 0.2, 0xfff3e0, s * 1.02, y, 0, 0, 0, 0, SHARP); }); buttons(b, 0.82, 1.03);
  b.box(1.9, 0.15, 0.08, 0xfff3e0, 0, 1.2, F, 0, 0, 0, SHARP).tor(0.34, 0.06, 0xffffff, 0, 0.78, F + 0.03, 0, 0, PI, { arc: PI, seg: 8, tseg: 5 }); lamps(b, 0.82, F, 0.64, 0.2, 0xffffff, 0xffe27a); bumper(b, c);
}
function cakeCar(b, c) {
  wheels(b); hull(b, 2.0, 1.3, 0.1, LEN, c, 0.22, 0, { grad: 0.82 }); hull(b, 1.96, 1.3, 0.12, LEN - 0.1, 0xffe08a, 1.5, 0, { grad: 0.88 }); b.box(2.04, 0.16, LEN + 0.02, 0xffffff, 0, 1.5, 0); hull(b, 2.06, 0.42, 0.18, LEN - 0.02, 0xffffff, 2.74);
  sides((s) => { for (let i = 0; i < 7; i++) b.box(0.08, 0.3 + (i % 2) * 0.24, 0.5, 0xffffff, s * 0.98, 2.62, -2.4 + i * 0.8, 0, 0, 0, SHARP); }); buttons(b, 0.88, 1.0); for (let i = 0; i < 3; i++) b.box(0.46, 0.34 + (i % 2) * 0.22, 0.08, 0xffffff, -0.6 + i * 0.6, 2.6, F - 0.03, 0, 0, 0, SHARP);
  lamps(b, 0.9, F, 0.62, 0.2, 0xffffff, 0xffe27a); b.tor(0.32, 0.06, 0xffffff, 0, 0.86, F + 0.03, 0, 0, PI, { arc: PI, seg: 8, tseg: 5 }); bumper(b, c);
}

// levels whose trams have a shape of their own
export const COAST_LOOKS = {
  6: { car: hoardCar, decker: hoardChest },
  7: { car: sleighCar, decker: sleighCoach },
  8: { car: worksCar, decker: worksPipe },
  9: { car: shuttleCar, decker: shuttleTall },
  10: { car: toyCar, decker: toyGift },
  11: { car: waferCar, decker: cakeCar },
};
