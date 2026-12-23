// Streets and trams for zones 24 to 29 (see index.js for what goes in a row).
import * as THREE from 'three';
import { Builder } from '../kit.js';
import { S, ball as bigBall, dim, hull, wheels } from './tools.js';

const PI = Math.PI, SH = { sharp: true }, F = { grad: 1, sharp: true }, LIT = { grad: 1, sharp: true, glow: true };
const WHITE = 0xffffff, GOLD = 0xffc928, INK = 0x2a2440;

// ---------- shapes used all over this file ----------
// a ball of flat faces, with fewer of them when it is small
const ball = (b, r, c, x, y, z, sx = 1, sy = 1, sz = 1, o) => (r > 1.75 ? bigBall(b, r, c, x, y, z, sx, sy, sz, o) : b.add(new THREE.IcosahedronGeometry(r, 1), c, x, y, z, 0, 0, 0, sx, sy, sz, o));
// a rounded limb
const limb = (b, r, len, c, x, y, z, rx = 0, ry = 0, rz = 0) => b.add(new THREE.CapsuleGeometry(r, len, 2, 7), c, x, y, z, rx, ry, rz);
// a flat outline [[x, y], ...] cut out d thick, its back at z
const cut = (b, pts, d, c, x = 0, y = 0, z = 0, ry = 0, o = {}) => {
  const s = new THREE.Shape(pts.map(([px, py]) => new THREE.Vector2(px, py)));
  const g = new THREE.ExtrudeGeometry(s, o.round ? { depth: d - o.round * 2, bevelEnabled: true, bevelThickness: o.round, bevelSize: o.round, bevelOffset: -o.round, bevelSegments: 1 } : { depth: d, bevelEnabled: false });
  if (o.round) g.translate(0, 0, o.round);
  return b.add(g, c, x, y, z, 0, ry, 0, 1, 1, 1, o);
};
// something turned on a potter's wheel from [[radius, height], ...], in flat faces
const spin = (b, pts, c, x = 0, y = 0, z = 0, seg = 12, o) => {
  const g = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg).toNonIndexed(); g.deleteAttribute('normal'); g.computeVertexNormals();
  return b.add(g, c, x, y, z, 0, 0, 0, 1, 1, 1, o);
};
// a bendy pipe through some points
const pipe = (b, pts, r, c, seg = 8, o) => {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 6, r, seg).toNonIndexed(); g.deleteAttribute('normal'); g.computeVertexNormals();
  return b.add(g, c, 0, 0, 0, 0, 0, 0, 1, 1, 1, o);
};
// a flat disc facing +z
const disc = (b, r, c, x, y, z, seg = 14, d = 0.12, o = F) => b.cyl(r, r, d, c, x, y, z, PI / 2, 0, 0, { ...o, seg });
// two big flat eyes, each turned a little outwards
const peep = (b, x, y, z, r, iris = INK, turn = 0.3) => {
  for (const s of [-1, 1]) b.at(s * x, y, z, s * turn, () => {
    const f = Math.min(0.2, r * 0.45); disc(b, r, WHITE, 0, 0, 0, 12, f * 2); disc(b, r * 0.6, iris, -s * r * 0.12, -r * 0.05, f + 0.01, 9, 0.06); disc(b, r * 0.2, WHITE, -s * r * 0.12 - r * 0.2, r * 0.2, f + 0.05, 5, 0.04);
  });
};
const grin = (b, y, z, w, c = INK, t = 0.1) => b.tor(w, t, c, 0, y, z, 0, 0, PI, { arc: PI, seg: 8, tseg: 4, grad: 1 });
// a wide open lit smile, w across
const beam = (b, w, y, z, c) => { const P = [[-w / 2, 0], [w / 2, 0]]; for (let i = 1; i < 9; i++) P.push([Math.cos(i * PI / 9) * w / 2, -Math.sin(i * PI / 9) * w * 0.4]); cut(b, P, 0.25, c, 0, y, z, 0, LIT); };
// what is on the end wall, the one Robyn sees first: fn draws it facing +z with its middle at the origin
const onEnd = (b, side, x, y, fn, z = -2.5) => b.at(side * x, y, z, side * PI / 2, fn);
// a window or door w wide and h tall, its foot at y = 0
const pane = (b, w, h, trim, glass, kind = 'arch', lit = false) => {
  const g = lit ? LIT : F;
  if (kind === 'round') { disc(b, w / 2 + 0.18, trim, 0, h / 2, 0, 14, 0.2, SH); disc(b, w / 2, glass, 0, h / 2, 0.08, 14, 0.2, g); return; }
  if (kind === 'wedge') { cut(b, [[-w / 2 - 0.2, -0.1], [w / 2 + 0.2, -0.1], [w / 2, h + 0.2], [-w / 2, h + 0.2]], 0.2, trim, 0, 0, -0.1); cut(b, [[-w / 2, 0], [w / 2, 0], [w / 2 - 0.2, h], [-w / 2 + 0.2, h]], 0.2, glass, 0, 0, 0, 0, g); return; }
  const arch = kind === 'arch' ? w / 2 : 0, H = h - arch;
  b.box(w + 0.36, H + 0.1, 0.2, trim, 0, H / 2, 0, 0, 0, 0, SH).box(w, H, 0.2, glass, 0, H / 2 + 0.05, 0.08, 0, 0, 0, g);
  if (arch) { disc(b, arch + 0.18, trim, 0, H, 0, 10, 0.2, SH); disc(b, arch, glass, 0, H, 0.08, 10, 0.2, g); }
};
// a clean painted block with a plinth, a cornice, and big windows in rows; ys are the heights of the rows
const block = (b, side, { w = 8, h, d = 4.8, c, trim, ys = [], kind = 'arch', glass = 0x2f5f8a, lit = false, xs = [-2.5, 0, 2.5], ws = 1.3, hs = 1.8, end = true }) => {
  b.box(8.6, 3.4, 5.2, dim(c, 0.5), 0, -1.75, -2.5, 0, 0, 0, SH);
  b.box(w, h, d, c, 0, h / 2, -2.5, 0, 0, 0, { grad: 0.74 }).box(w + 0.3, 0.7, d + 0.3, dim(c, 0.68), 0, 0.35, -2.5).box(w + 0.5, 0.5, d + 0.5, trim, 0, h, -2.5);
  ys.forEach((y, r) => {
    xs.forEach((x, i) => b.at(x, y, d / 2 - 2.5, 0, () => pane(b, ws, hs, trim, lit && (r + i) % 3 === 1 ? 0x3a3f78 : glass, kind, lit && (r + i) % 3 !== 1)));
    if (end) for (const z of [-1.4, -3.6]) onEnd(b, side, w / 2, y, () => pane(b, ws, hs, trim, glass, kind, lit), z);
  });
};

// ---------- 24 Giraffe World: houses with giraffes in them, a giant welly, and doors tall enough for a neck ----------
const HIDE = 0xffcf4a, PATCH = 0xa8522c, CREAM = 0xfff0d0;
const patch = (b, r, x, y, z, ry, k = 6) => b.at(x, y, z, ry, () => disc(b, r, PATCH, 0, 0, 0, k, 0.14));
function giraffeHead(b, bow) {
  ball(b, 1.25, HIDE, 0, 0, 0, 1, 1.05, 1); ball(b, 0.95, CREAM, 0, -0.55, 1.1, 1.08, 0.8, 1.15);
  peep(b, 0.62, 0.35, 0.95, 0.44, 0x4a2818); grin(b, -0.55, 2.1, 0.42);
  for (const s of [-1, 1]) {
    disc(b, 0.1, PATCH, s * 0.3, -0.15, 2.08, 6);
    b.cone(0.42, 1.3, HIDE, s * 1.6, 0.45, -0.1, 0, 0, s * -1.25, { seg: 5 }).cone(0.24, 0.8, 0xff9f9f, s * 1.55, 0.44, 0.17, 0, 0, s * -1.25, { seg: 4 });
    b.cyl(0.13, 0.17, 0.9, HIDE, s * 0.5, 1.55, -0.1, 0, 0, s * -0.12, { seg: 6, sharp: true }).sph(0.27, PATCH, s * 0.56, 2.05, -0.1, 1, 1, 1, { seg: 6 });
  }
  disc(b, 0.36, PATCH, 0, 0.95, 0.92, 6, 0.3);
  if (bow) { for (const s of [-1, 1]) b.cone(0.5, 0.95, bow, s * 0.55, 1.3, 0.75, 0, 0, s * 1.57, { seg: 4 }); b.sph(0.26, dim(bow, 0.75), 0, 1.3, 0.85, 1, 1, 1, { seg: 6 }); }
}
// a giraffe who has put its head out through the roof, with its hooves on the edge
const giraffeHouse = (wall, trim, scarf, tall, bow) => (b, side) => {
  const h = 5.2; block(b, side, { h, c: wall, trim, ys: [1.6], hs: 2.4, glass: 0x2a4a78 });
  b.cyl(1.9, 2.2, 0.8, scarf, 0, h + 0.5, -2.3, 0, 0, 0, { seg: 12 });
  pipe(b, [[0, h, -2.4], [-side * 0.5, h + tall * 0.4, -2.5], [0, h + tall * 0.75, -2.0], [side * 0.5, h + tall, -1.3]], 1.05, HIDE);
  for (const [k, a, r] of [[0.24, side * 0.2, 0.42], [0.3, side * 1.5, 0.45], [0.5, side * 0.85, 0.48], [0.68, side * 0.1, 0.38], [0.7, side * 1.6, 0.42]]) patch(b, r, -side * 0.35 + Math.sin(a) * 1.03, h + tall * k, -2.35 + Math.cos(a) * 1.03, a);
  b.cyl(1.25, 1.3, 0.55, scarf, side * 0.1, h + tall * 0.83, -1.75, 0.15, 0, side * -0.2, { seg: 10 });
  for (const s of [-1, 1]) limb(b, 0.42, 1.2, HIDE, s * 2.5, h + 0.65, -0.4, PI / 2 - 0.25, 0, 0).cyl(0.46, 0.5, 0.5, PATCH, s * 2.5, h + 0.5, 0.45, PI / 2 - 0.2, 0, 0, { seg: 8 });
  b.at(side * 0.7, h + tall + 0.7, -1.0, side * 0.85, () => giraffeHead(b, bow), 1.3);
};
// a giant welly somebody lives in, toe towards the way Robyn comes from, with a calf looking out of the top
function wellyHouse(b, side) {
  const c = 0xf0443c, P = [[-3.9, 0.6], [3.2, 0.6], [4.1, 1.3], [4.1, 2.3], [3.3, 3.4], [1.5, 3.9], [0.7, 4.8], [0.6, 8.6], [-3.9, 8.6], [-3.6, 4.2]].map(([x, y]) => [x * side, y]);
  b.box(8.6, 3.4, 5.2, 0x5a3a4a, 0, -1.75, -2.5, 0, 0, 0, SH).box(8.4, 0.8, 4.9, 0x4a2f52, 0, 0.4, -2.5);
  cut(b, P, 4.4, c, 0, 0, -4.7, 0, { round: 0.35, grad: 0.72 });
  b.box(4.9, 0.9, 4.7, WHITE, -side * 1.65, 8.4, -2.5).box(4.7, 0.3, 4.55, dim(c, 0.7), -side * 1.6, 6.9, -2.5);
  b.at(-side * 1.7, 4.4, -0.32, 0, () => pane(b, 1.5, 1.5, WHITE, 0x2a4a78, 'round')); b.at(-side * 1.7, 0.8, -0.32, 0, () => pane(b, 1.6, 2.7, WHITE, 0x2f8fa8)); b.at(side * 1.8, 1.4, -0.32, 0, () => pane(b, 1.2, 1.2, WHITE, 0x2a4a78, 'round'));
  onEnd(b, side, 4.02, 1.25, () => b.box(3.9, 0.5, 0.16, WHITE, 0, 0, 0)); onEnd(b, side, 0.55, 5.4, () => pane(b, 1.6, 1.6, WHITE, 0x2a4a78, 'round'));
  b.cyl(0.95, 1.05, 2, HIDE, -side * 1.4, 9.2, -2.4, 0, 0, 0, { seg: 8 }); b.at(-side * 1.2, 10.6, -2.0, side * 0.9, () => giraffeHead(b), 1.15);
}
// a town house with doors as tall as a giraffe and a flat-topped thorn tree growing out of the roof
function tallDoors(b, side) {
  const c = 0x9a58c0, h = 9.4; block(b, side, { w: 7.2, h, c, trim: CREAM });
  for (const x of [-1.8, 1.8]) b.at(x, 0.3, -0.1, 0, () => { pane(b, 2.2, 7.4, CREAM, 0x2f9f8a); b.box(0.12, 6.2, 0.1, CREAM, 0, 3.2, 0.2, 0, 0, 0, SH); });
  onEnd(b, side, 3.6, 0.3, () => { pane(b, 2.6, 7.6, CREAM, 0x2f9f8a); b.sph(0.22, GOLD, 0.7, 3.4, 0.25, 1, 1, 1, { seg: 6 }); });
  pipe(b, [[0, h, -2.5], [side * 0.5, h + 1.6, -2.4], [-side * 0.2, h + 3.2, -2.5]], 0.36, 0x6a4038, 6); pipe(b, [[side * 0.3, h + 1.4, -2.4], [side * 1.5, h + 2.4, -2.2], [side * 2, h + 3, -2.2]], 0.24, 0x6a4038, 6);
  ball(b, 2.9, 0x4fae4a, -side * 0.7, h + 3.7, -2.5, 1.2, 0.36, 0.95); ball(b, 2, 0x7acb4a, side * 1.7, h + 3.2, -2.1, 1.1, 0.36, 1);
}

// ---------- 25 Orchard Land: a cottage in an apple, a pear with a spiral of windows, a blue barn, and fruit in crates ----------
const LEAF = 0x4fae3a;
const leaf = (b, k, x, y, z, ry, tilt = 0.5) => b.add(new THREE.IcosahedronGeometry(k, 1), LEAF, x, y, z, 0, ry, tilt, 1.5, 0.22, 0.7);
const fruitFace = (b, y, z, k = 1) => { peep(b, 0.72 * k, y, z, 0.5 * k, 0x3a2418); grin(b, y - 0.75 * k, z + 0.28, 0.5 * k); };
function appleHouse(b, side) {
  const c = 0xe8303a; b.box(8.6, 3.4, 5.2, 0x3f7f3a, 0, -1.75, -2.5, 0, 0, 0, SH).cyl(2.9, 3.2, 0.7, 0x5fb84a, 0, 0.3, -2.5, 0, 0, 0, { seg: 12 });
  spin(b, [[0, 0.3], [2, 0.3], [3.4, 1.9], [4, 4.2], [3.7, 6], [2.5, 7.1], [1.1, 7], [0, 6.2]], c, 0, 0, -2.5, 14, { grad: 0.72 });
  pipe(b, [[0, 6.2, -2.5], [0.1, 7.6, -2.5], [side * 0.7, 9, -2.4]], 0.32, 0x7a4a2c, 6); leaf(b, 1.5, side * 2.1, 8.4, -2.2, 0, side * 0.35);
  b.at(-side * 1.2, 0.3, 0.75, -side * 0.3, () => { b.box(2.3, 3.1, 2.2, LEAF, 0, 1.5, -1.12).prism(2.8, 0.9, 2.6, WHITE, 0, 3, -1); pane(b, 1.5, 2.7, WHITE, 0x2f8fd0); }); b.at(side * 1.5, 3.6, 1.12, side * 0.42, () => pane(b, 1.5, 1.5, WHITE, 0xffe08a, 'round'));
  b.at(side * 3.0, 3.3, -0.1, side * 0.95, () => pane(b, 1.4, 1.4, WHITE, 0xffe08a, 'round')); b.at(side * 3.95, 3.3, -3, side * 1.6, () => pane(b, 1.4, 1.4, WHITE, 0xffe08a, 'round'));
}
function pearTower(b, side) {
  b.box(8.6, 3.4, 5.2, 0x3f7f3a, 0, -1.75, -2.5, 0, 0, 0, SH).cyl(3, 3.3, 0.7, WHITE, 0, 0.3, -2.5, 0, 0, 0, { seg: 12 });
  spin(b, [[0, 0.5], [2.3, 0.6], [3.4, 2.4], [3.3, 4.2], [2.3, 6.4], [1.75, 8.6], [1.2, 9.8], [0, 10.2]], 0xc8e04a, 0, 0, -2.5, 14, { grad: 0.74 });
  pipe(b, [[0, 10, -2.5], [side * 0.2, 11, -2.5], [side * 0.8, 11.9, -2.5]], 0.26, 0x7a4a2c, 6); leaf(b, 1.4, -side * 1.6, 11, -2.3, 0, -side * 0.35);
  b.at(0, 0.5, 0.75, 0, () => pane(b, 1.8, 2.6, WHITE, 0xe8584a));
  b.at(0, 0, -2.5, side * 0.9, () => { fruitFace(b, 5.4, 2.62, 1.25); for (const s of [-1, 1]) disc(b, 0.42, 0xffa890, s * 1.5, 4.3, 2.8, 10, 0.4); });
}
function blueBarn(b, side) {
  const c = 0x2f8fd0, P = [[-4, 0], [4, 0], [4, 5.4], [2.9, 8.2], [0, 9.8], [-2.9, 8.2], [-4, 5.4]];
  b.box(8.6, 3.4, 5.2, 0x3f6f3a, 0, -1.75, -2.5, 0, 0, 0, SH); cut(b, P, 4.8, c, 0, 0, -4.9, 0, { grad: 0.75 });
  for (const s of [-1, 1]) { b.box(3.3, 0.35, 5.4, 0xf4f0ff, s * 3.5, 6.8, -2.5, 0, 0, s * -1.2).box(3.6, 0.35, 5.4, 0xf4f0ff, s * 1.45, 9.15, -2.5, 0, 0, s * -0.5); b.box(0.35, 5.4, 0.3, WHITE, s * 3.8, 2.7, 0, 0, 0, 0, SH); }
  b.box(3.6, 3.8, 0.2, WHITE, 0, 1.9, 0, 0, 0, 0, SH).box(3.2, 3.6, 0.2, 0xe8483f, 0, 1.8, 0.08, 0, 0, 0, SH); for (const s of [-1, 1]) b.box(4.6, 0.24, 0.1, WHITE, 0, 1.8, 0.22, 0, 0, s * 0.85, SH);
  // an apple as big as the hay door, on the front and on the end
  for (const f of [(q) => b.at(0, 6.4, 0, 0, q), (q) => onEnd(b, side, 4, 3.1, q)]) f(() => { disc(b, 1.7, WHITE, 0, 0, 0, 16, 0.3, SH); disc(b, 0.8, 0xe8303a, -0.45, -0.15, 0.14, 12); disc(b, 0.8, 0xe8303a, 0.45, -0.15, 0.14, 12); disc(b, 0.65, 0xe8303a, 0, -0.5, 0.14, 12); b.box(0.16, 0.7, 0.14, 0x7a4a2c, 0.05, 0.8, 0.14, 0, 0, -0.2, SH); disc(b, 0.3, LEAF, 0.5, 0.95, 0.14, 6); });
}
function crateShop(b, side) {
  b.box(8.6, 3.4, 5.2, 0x3f7f3a, 0, -1.75, -2.5, 0, 0, 0, SH);
  const crate = (w, h, d, c, x, y) => { b.box(w, h, d, dim(c, 0.62), x, y + h / 2, -2.5, 0, 0, 0, SH); for (let i = 0; i < 3; i++) b.box(w + 0.2, h / 3 - 0.18, d + 0.2, c, x, y + (i + 0.5) * h / 3, -2.5, 0, 0, 0, { grad: 0.9 }); for (const s of [-1, 1]) b.box(0.5, h, 0.2, WHITE, x + s * (w / 2 - 0.3), y + h / 2, d / 2 - 2.35, 0, 0, 0, SH); };
  crate(8, 3.3, 4.8, 0x8a4fb8, 0, 0); crate(6.6, 2.6, 4.2, 0xf8b830, side * 0.5, 3.3);
  b.at(0, 0.1, 0.05, 0, () => pane(b, 1.9, 2.7, WHITE, 0x2f8f6a));
  b.at(side * 0.9, 5.9, -2, side * 0.9, () => { ball(b, 2.05, 0xff8a2a, 0, 1.7, 0, 1.05, 0.98, 1); fruitFace(b, 2.2, 1.6); leaf(b, 0.8, 0.8, 3.9, 0, 0, 0.4); b.cyl(0.13, 0.18, 0.8, 0x7a4a2c, 0, 3.9, 0, 0, 0, 0, { seg: 6 }); }, 1.15);
  ball(b, 1.3, 0x8f3fa8, -side * 2.2, 6.9, -2.9, 1, 1.15, 1);
}

// ---------- 26 Friendly Ghost World: a house with a happy face, a ghost as big as a house, a pumpkin upstairs, and a moon tower ----------
const LAMP = 0xffd070, SHEET = 0xe8fff8;
function smilingHouse(b, side) {
  const c = 0x7a4fc8, h = 7; block(b, side, { w: 7.4, h, c, trim: 0xcfc0ff });
  // each wall is a face: two lit eyes, and the door is the mouth
  for (const f of [(q) => b.at(0, 0, -0.1, 0, q), (q) => onEnd(b, side, 3.7, 0, q)]) f(() => {
    for (const s of [-1, 1]) { b.at(s * 1.3, 3.9, 0, 0, () => pane(b, 1.5, 2, 0xcfc0ff, LAMP, 'arch', true)); disc(b, 0.38, INK, s * 1.2, 4.7, 0.24, 10); }
    beam(b, 3, 2.9, 0, LAMP);
  });
  // a crooked witch's hat of a roof
  cut(b, [[-4.4, 0], [4.4, 0], [1.9, 3.4], [1.3, 5.6], [2.2, 7.6], [-0.2, 6.2], [-1.6, 3.4]].map(([x, y]) => [x * side, y]), 5.2, 0x2f3f98, 0, h + 0.2, -5.1, 0, { grad: 0.75 });
  b.at(side * 0.1, h + 1.4, 0.1, 0, () => pane(b, 1.4, 1.4, 0xcfc0ff, LAMP, 'round', true));
}
function ghostHouse(b, side) {
  b.box(8.6, 3.4, 5.2, 0x24405a, 0, -1.75, -2.5, 0, 0, 0, SH).box(8, 2.6, 4.8, 0x2a8f98, 0, 1.3, -2.5).box(8.4, 0.4, 5.2, 0x8ff0d8, 0, 2.7, -2.5);
  for (const x of [-2.4, 2.4]) b.at(x, 0.7, -0.05, 0, () => pane(b, 1.4, 1.5, 0x8ff0d8, LAMP, 'sq', true)); onEnd(b, side, 4, 0.7, () => pane(b, 2.2, 1.5, 0x8ff0d8, LAMP, 'sq', true));
  // the sheet: a tall smooth dome with a wavy hem that hangs over the shop
  spin(b, [[3.1, 2.9], [2.85, 5.5], [2.5, 8], [1.9, 9.6], [1, 10.5], [0, 10.8]], SHEET, 0, 0, -2.5, 14, { grad: 0.8 });
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; ball(b, 1.1, SHEET, Math.sin(a) * 2.35, 3.1, -2.5 + Math.cos(a) * 2.0, 1, 0.8, 0.8); }
  b.at(0, 0, -2.5, side * 0.85, () => {
    peep(b, 0.95, 7.7, 2.35, 0.66, 0x2a2a6a); disc(b, 0.6, 0x4a2a6a, 0, 6.1, 2.75, 12, 0.2); disc(b, 0.4, 0xff7fa8, 0, 5.9, 2.84, 10);
    for (const s of [-1, 1]) { disc(b, 0.42, 0xffa8c8, s * 1.55, 6.5, 2.35, 10, 0.3); limb(b, 0.6, 1.3, SHEET, s * 3, 5.9, 0.7, 0.5, 0, s * 1.0); }
    b.cyl(1.15, 1.05, 1.9, 0xf05fa0, 0.5, 11.4, 0, 0, 0, -0.15, { seg: 12 }).cyl(1.9, 1.9, 0.22, 0xf05fa0, 0.35, 10.5, 0, 0, 0, -0.15, { seg: 14 }).cyl(1.12, 1.1, 0.4, GOLD, 0.4, 10.85, 0, 0, 0, -0.15, { seg: 12 });
  });
}
function pumpkinHouse(b, side) {
  const h = 5; block(b, side, { h, c: 0x3f5fd0, trim: 0xbfd0ff, ys: [1.4], hs: 2.2, glass: LAMP, lit: true });
  b.at(side * 0.4, h + 0.2, -2.4, side * 0.9, () => {
    for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; ball(b, 1.7, i % 2 ? 0xff8a2a : 0xf87820, Math.sin(a) * 1.35, 2.2, Math.cos(a) * 1.05, 1, 1.25, 1); }
    pipe(b, [[0, 4, 0], [0.1, 4.9, 0], [0.8, 5.5, 0]], 0.36, 0x3f9f5a, 6);
    for (const s of [-1, 1]) { disc(b, 0.55, 0xfff09a, s * 0.95, 2.95, 2.62, 12, 0.3, LIT); disc(b, 0.26, INK, s * 0.88, 2.95, 2.8, 8); }
    beam(b, 2.2, 2.0, 2.5, 0xfff09a); b.box(0.36, 0.34, 0.34, 0xff8a2a, 0.3, 1.86, 2.66, 0, 0, 0, SH);
  });
}
function moonTower(b, side) {
  const c = 0x2fa8a0, h = 9.6; b.box(8.6, 3.4, 5.2, 0x24405a, 0, -1.75, -2.5, 0, 0, 0, SH).box(8, 3, 4.8, 0x5a3fa0, 0, 1.5, -2.5).box(8.4, 0.4, 5.2, 0xcfc0ff, 0, 3.1, -2.5);
  b.cyl(2, 2.4, h - 3, c, 0, h / 2 + 1.5, -2.5, 0, 0, 0, { seg: 8, grad: 0.75 }).cyl(2.6, 2.2, 0.5, 0xbff8e8, 0, h, -2.5, 0, 0, 0, { seg: 8 }).cyl(1.5, 1.5, 1.8, LAMP, 0, h + 1.1, -2.5, 0, 0, 0, { seg: 8, ...LIT }).cone(2.8, 3.4, 0x5a3fa0, 0, h + 3.6, -2.5, 0, 0, 0, { seg: 8 });
  for (const s of [-1, 1]) b.at(s * 2.7, 0.3, -0.1, 0, () => pane(b, 1.5, 2.2, 0xcfc0ff, LAMP, 'arch', true)); onEnd(b, side, 4, 0.5, () => pane(b, 1.6, 2, 0xcfc0ff, LAMP, 'arch', true));
  // a sleepy crescent moon leans on the tower
  b.at(side * 1.1, 6.3, -0.9, side * 0.85, () => { const P = []; for (let i = 0; i <= 12; i++) { const a = PI * (0.35 + 1.3 * i / 12); P.push([Math.cos(a) * 2.3, Math.sin(a) * 2.3]); } for (let i = 1; i < 9; i++) { const a = PI * (1.55 - 1.1 * i / 9); P.push([0.85 + Math.cos(a) * 1.75, Math.sin(a) * 1.75]); } cut(b, P, 0.7, 0xffe27a, 0, 0, -0.2, 0, LIT); disc(b, 0.24, INK, -1.4, 0.55, 0.56, 8); b.tor(0.3, 0.07, INK, -1.2, -0.4, 0.55, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 }); });
}

// ---------- 27 Ancient Greece: a temple, a great jar, a wooden horse, and an owl on a round tower ----------
const SEA = 0x2f6fe0, CLAY = 0xe8713a, MARBLE = 0xfdfaff;
function owl(b, c = 0x9a6ad0) {
  ball(b, 2, c, 0, 2, 0, 1, 1.15, 0.9); ball(b, 1.5, 0xf8e8d8, 0, 1.5, 0.75, 0.95, 1.05, 0.8);
  for (const s of [-1, 1]) { disc(b, 0.95, 0xf8e8d8, s * 0.82, 3.2, 1.35, 12, 0.6, SH); ball(b, 1, dim(c, 0.75), s * 1.9, 1.8, 0, 0.4, 1.4, 0.8); b.cone(0.5, 1.2, c, s * 1.2, 4.4, 0.3, 0, 0, s * -0.4, { seg: 4 }); b.box(0.8, 0.3, 0.8, CLAY, s * 0.7, 0.05, 1.3); }
  peep(b, 0.8, 3.2, 1.6, 0.62, INK, 0.12); b.cone(0.32, 0.85, 0xffa020, 0, 2.7, 1.95, PI * 0.85, 0, 0, { seg: 4 });
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.36; leafy(b, Math.sin(a) * 1.75, 4.1 - Math.abs(i - 4) * 0.05, Math.cos(a) * 1.25, a); }
}
const leafy = (b, x, y, z, ry) => b.add(new THREE.OctahedronGeometry(0.42), 0x4fae4a, x, y, z, 0, ry, 0.5, 1, 0.6, 0.35);
const column = (b, h, x, y, z, c = MARBLE, r = 0.42) => b.cyl(r * 0.85, r, h, c, x, y + h / 2, z, 0, 0, 0, { seg: 8, sharp: true, grad: 0.85 }).box(r * 2.7, 0.35, r * 2.7, c, x, y + h - 0.1, z, 0, 0, 0, SH).box(r * 2.7, 0.3, r * 2.7, c, x, y + 0.15, z, 0, 0, 0, SH);
function temple(b, side) {
  b.box(8.6, 3.4, 5.4, 0xa8b0d0, 0, -1.75, -2.5, 0, 0, 0, SH).box(8.4, 0.5, 5.2, MARBLE, 0, 0.25, -2.5).box(8, 0.5, 4.8, MARBLE, 0, 0.7, -2.5).box(6.4, 6, 3.4, CLAY, 0, 3.9, -2.7, 0, 0, 0, { grad: 0.8 });
  for (const x of [-3.4, -1.15, 1.15, 3.4]) column(b, 5.8, x, 0.95, -0.6); for (const z of [-2.5, -4.3]) column(b, 5.8, side * 3.4, 0.95, z);
  b.at(0, 1, -0.98, 0, () => pane(b, 1.6, 3.8, MARBLE, SEA, 'wedge')); b.box(8.3, 0.7, 5, MARBLE, 0, 7.1, -2.5).box(8.4, 0.4, 5.1, SEA, 0, 7.6, -2.5);
  // the roof runs from side to side of the street, so Robyn sees a pediment with a smiling sun in it
  b.at(0, 7.8, -2.5, PI / 2, () => { b.prism(5.4, 2.6, 8.6, MARBLE, 0, 0, 0); b.prism(4.4, 2, 8.75, SEA, 0, 0.12, 0); });
  onEnd(b, side, 4.4, 8.6, () => { for (let i = 0; i < 8; i++) b.cone(0.16, 0.5, GOLD, Math.sin(i * PI / 4) * 0.85, Math.cos(i * PI / 4) * 0.85, 0, 0, 0, -i * PI / 4, { seg: 4 }); disc(b, 0.65, GOLD, 0, 0, 0.05, 14, 0.2); for (const s of [-1, 1]) disc(b, 0.09, INK, s * 0.22, 0.1, 0.17, 6); grin(b, -0.05, 0.17, 0.28, INK, 0.05); });
}
function greatJar(b, side) {
  block(b, side, { h: 3.6, c: 0xf8b8c8, trim: MARBLE, ys: [0.8], hs: 1.9, glass: SEA });
  const y = 3.8, z = -2.5; spin(b, [[0, 0], [1.4, 0], [1.2, 0.5], [2.6, 2.6], [2.9, 4.2], [2.4, 5.6], [1.1, 6.6], [1, 7.6], [1.6, 8.1], [1.6, 8.4], [0, 8.4]], CLAY, 0, y, z, 14, { grad: 0.78 });
  spin(b, [[2.68, 2.6], [2.98, 4.2], [2.86, 4.6]], 0x2a3468, 0, y, z, 14); spin(b, [[1.5, 0.75], [1.9, 1.35]], 0x2a3468, 0, y, z, 14); spin(b, [[1.68, 8.0], [1.68, 8.45]], 0x2a3468, 0, y, z, 12);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6 + 0.1; b.at(Math.sin(a) * 2.98, y + 3.5, z + Math.cos(a) * 2.98, a, () => b.tor(0.42, 0.13, MARBLE, 0, 0, -0.06, 0, 0, 0, { arc: PI * 1.3, seg: 6, tseg: 4 })); }
  for (const s of [-1, 1]) pipe(b, [[s * 1.1, y + 7.4, z], [s * 2.5, y + 7.2, z], [s * 2.7, y + 6, z], [s * 2.1, y + 5.4, z]], 0.26, 0x2a3468, 6);
}
function woodenHorse(b, side) {
  const c = 0xc8854a, d = 0x8a4f2c, M = 0x2fb0a0; b.box(8.6, 3.4, 5.4, 0xa8b0d0, 0, -1.75, -2.5, 0, 0, 0, SH).box(8.2, 2, 4.8, MARBLE, 0, 1, -2.5).box(8.5, 0.4, 5.1, SEA, 0, 2.1, -2.5);
  b.box(7.6, 0.6, 3.6, d, 0, 3.4, -2.5); for (const x of [-2.7, 2.7]) for (const z of [-0.6, -4.4]) disc(b, 0.95, CLAY, x, 3.2, z, 12, 0.4, SH).cyl(0.3, 0.3, 0.5, GOLD, x, 3.2, z, PI / 2, 0, 0, { seg: 8, sharp: true });
  // (it looks towards Robyn, so all of it is turned to face along x)
  b.at(0, 3.6, -2.5, side * PI / 2, () => {
    for (const x of [-0.95, 0.95]) for (const z of [-2, 1.9]) b.box(0.85, 2.7, 0.9, c, x, 1.4, z);
    b.box(2.9, 2.5, 5.4, c, 0, 3.6, -0.1); for (const z of [-1.7, 0, 1.7]) b.box(3, 0.22, 0.2, d, 0, 4.2, z, 0, 0, 0, SH).box(3.05, 1.9, 0.14, d, 0, 3.7, z - 0.1, 0, 0, 0, SH);
    b.box(1.8, 3.8, 1.9, c, 0, 5.7, 1.9, 0.35, 0, 0).box(1.7, 1.7, 3, c, 0, 7.2, 3, 0.25, 0, 0).box(1.8, 1.3, 0.5, 0xf0c890, 0, 6.8, 4.4, 0.25, 0, 0);
    for (let i = 0; i < 5; i++) b.box(0.6, 1, 0.9, M, 0, 8.3 - i * 0.85, 2.1 - i * 0.42, 0.4); b.box(0.7, 1.9, 0.6, M, 0, 3.6, -3.1, -0.3);
    for (const s of [-1, 1]) { b.cone(0.36, 0.9, c, s * 0.6, 8.6, 2.2, 0, 0, 0, { seg: 4 }); b.at(s * 0.9, 7.5, 3.0, s * 1.1, () => { disc(b, 0.42, WHITE, 0, 0, 0.05, 12); disc(b, 0.24, INK, -s * 0.1, 0, 0.12, 10); }); disc(b, 0.13, d, s * 0.4, 6.95, 4.68, 6); }
    grin(b, 6.75, 4.7, 0.42);
  });
}
function owlTower(b, side) {
  const c = MARBLE; b.box(8.6, 3.4, 5.4, 0xa8b0d0, 0, -1.75, -2.5, 0, 0, 0, SH).cyl(3.9, 4.1, 0.6, c, 0, 0.3, -2.7, 0, 0, 0, { seg: 14, sharp: true }).cyl(2.6, 2.6, 5, SEA, 0, 3, -2.7, 0, 0, 0, { seg: 12, sharp: true });
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; column(b, 4.8, Math.sin(a) * 3.4, 0.6, -2.7 + Math.cos(a) * 3.4, c, 0.36); }
  b.cyl(3.9, 3.9, 0.7, c, 0, 5.6, -2.7, 0, 0, 0, { seg: 14, sharp: true }).cone(4.2, 1.5, CLAY, 0, 6.7, -2.7, 0, 0, 0, { seg: 14 }); b.at(0, 0.6, -0.1, 0, () => pane(b, 1.4, 3, c, 0xffd98a));
  b.at(0, 6.7, -2.4, side * 0.9, () => owl(b), 1.25);
}

// ---------- 28 Ancient Time: a cave with a long-necked friend, a mammoth, a volcano that puffs pink clouds, and a cave child ----------
const STONE = 0x8f88b8, BONE = 0xfff4e0;
// a boulder of a house: a rough block, wider at the foot
const boulder = (b, h, c, w = 8.4) => {
  b.box(8.6, 3.4, 5.4, dim(c, 0.5), 0, -1.75, -2.5, 0, 0, 0, SH); const W = w / 2;
  cut(b, [[-W, 0], [W, 0], [W - 0.2, h * 0.45], [W - 0.7, h * 0.8], [W - 1.5, h], [-W + 1.7, h], [-W + 0.5, h * 0.75], [-W + 0.1, h * 0.4]], 5, c, 0, 0, -5, 0, { round: 0.5, grad: 0.7 });
};
const cave = (b, w, h, rim = BONE) => { cut(b, [[-w / 2 - 0.3, 0], [w / 2 + 0.3, 0], [w / 2 + 0.1, h * 0.7], [w * 0.2, h + 0.3], [-w * 0.3, h + 0.2], [-w / 2 - 0.2, h * 0.6]], 0.2, rim); cut(b, [[-w / 2, 0], [w / 2, 0], [w / 2 - 0.2, h * 0.65], [w * 0.15, h], [-w * 0.25, h - 0.1], [-w / 2 + 0.1, h * 0.55]], 0.2, 0x3a2f5a, 0, 0, 0.06, 0, F); };
function longNeck(b, side) {
  const c = 0x3fa8e0, m = 0xff8a5a; boulder(b, 5.6, STONE); b.at(-side * 0.8, 0, -0.1, 0, () => cave(b, 2.8, 3.4)); onEnd(b, side, 4.05, 0, () => cave(b, 2.4, 3.2));
  ball(b, 2.5, c, -side * 0.8, 6, -2.7, 1.25, 0.72, 0.85); pipe(b, [[-side * 0.4, 5.6, -2.6], [side * 0.8, 7.8, -2.3], [side * 0.5, 10, -1.7], [side * 1, 11.6, -1.2]], 0.85, c); pipe(b, [[-side * 2.4, 6.4, -2.8], [-side * 3.6, 6.3, -2.6], [-side * 4, 7.6, -2.5]], 0.42, c, 6);
  for (let i = 0; i < 3; i++) disc(b, 0.4, m, -side * (2.3 - i * 1.1), 6.6 + (i % 2) * 0.4, -0.75 - (i % 2) * 0.35, 8, 0.4);
  b.at(side * 1.2, 11.9, -0.9, side * 0.85, () => { ball(b, 1.35, c, 0, 0, 0, 1, 0.95, 1); ball(b, 1.1, 0xc8f0ff, 0, -0.5, 0.95, 1.12, 0.72, 1.05); peep(b, 0.66, 0.42, 0.95, 0.46, 0x3a2418); grin(b, -0.4, 2.02, 0.5); for (let i = 0; i < 3; i++) b.cone(0.3, 0.8, m, 0, 1.45 - i * 0.35, -0.1 - i * 0.6, -0.4 * i, 0, 0, { seg: 4 }); for (const s of [-1, 1]) disc(b, 0.1, INK, s * 0.3, -0.12, 1.98, 6); }, 1.2);
}
function mammoth(b) {
  const c = 0xa84f8a, d = dim(c, 0.76); ball(b, 2.1, c, 0, 2.1, 0, 1.05, 1, 0.95); ball(b, 1.25, d, 0, 3.9, -0.1, 1.1, 0.8, 1); for (let i = 0; i < 5; i++) b.cone(0.45, 1.1, d, (i - 2) * 0.5, 3.75 - Math.abs(i - 2) * 0.12, 1.25, PI, 0, 0, { seg: 4 });
  peep(b, 0.8, 2.7, 1.65, 0.48, 0x3a2418); pipe(b, [[0, 2, 1.8], [0, 0.9, 2.5], [0.2, 0.3, 3], [0.7, 0.8, 3.3]], 0.42, c);
  for (const s of [-1, 1]) { disc(b, 1.15, d, s * 2.2, 2.5, 0.1, 9, 0.35, SH); disc(b, 0.7, 0xffa8c0, s * 2.2, 2.4, 0.32, 9); pipe(b, [[s * 0.95, 1.5, 1.6], [s * 1.35, 0.6, 2.5], [s * 1.0, 0.9, 3.4]], 0.19, WHITE, 5, { grad: 1 }); }
}
function mammothHouse(b, side) {
  boulder(b, 5.4, 0x4fae9a); b.at(0, 0, -0.1, 0, () => cave(b, 3, 3.6)); onEnd(b, side, 4.05, 0, () => cave(b, 2.4, 3.2));
  // the shop sign is a bone
  limb(b, 0.32, 3.4, BONE, 0, 4.6, 0.15, 0, 0, PI / 2); for (const s of [-1, 1]) for (const k of [-1, 1]) ball(b, 0.46, BONE, s * 2, 4.6 + k * 0.32, 0.15);
  b.at(side * 0.6, 5.3, -2.3, side * 0.95, () => mammoth(b), 1.3);
}
function volcano(b, side) {
  const c = 0x7a5fc0; b.box(8.6, 3.4, 5.4, 0x3f3a68, 0, -1.75, -2.5, 0, 0, 0, SH); const z = -2.7;
  // (a round hill squashed to fit between the houses)
  const lay = (pts, col, o) => { const g = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 11).toNonIndexed(); g.deleteAttribute('normal'); g.computeVertexNormals(); b.add(g, col, 0, 0, z, 0, 0, 0, 1, 1, 0.62, o); };
  lay([[4.3, 0], [3.5, 3], [2.5, 6], [1.8, 8.6], [1.1, 8.6], [0.9, 7.8], [0, 7.8]], c, { grad: 0.7 }); lay([[2.35, 7.2], [1.95, 8.75], [1.0, 8.75]], 0xff6a4a, F);
  // the lava is thick and shiny like icing, with a wavy edge
  for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9, d = i % 3 ? 7.3 : 6.7, r = 2.05 + (7.9 - d) * 0.25; ball(b, 0.72, 0xff6a4a, Math.sin(a) * r * 0.9, d, z + Math.cos(a) * r * 0.58, 0.95, 1.5, 0.6); }
  b.at(0, 0, z, side * 0.8, () => fruitFace(b, 4.0, 2.45, 1.15));
  ball(b, 1.5, 0xffb8d8, 0, 10.4, z, 1.1, 0.8, 0.9); ball(b, 1.1, 0xffd8ea, side * 1.3, 11.6, z, 1.1, 0.8, 0.9); ball(b, 0.8, 0xffb8d8, side * 0.2, 12.8, z, 1.1, 0.8, 0.9); b.cyl(0.7, 0.9, 1.6, 0xffb8d8, 0, 9.2, z, 0, 0, 0, { seg: 8 });
}
function caveChild(b, side) {
  // two standing stones with a third across them, and somebody sitting on top
  const c = 0xf0a848; b.box(8.6, 3.4, 5.4, 0x3f6f4a, 0, -1.75, -2.5, 0, 0, 0, SH).box(2.5, 4.8, 4.4, STONE, -2.7, 2.4, -2.5, 0, 0.04, 0.02).box(2.5, 4.8, 4.4, STONE, 2.7, 2.4, -2.5, 0, -0.04, -0.02).box(8.4, 1.4, 4.9, 0xa8a0d0, 0, 5.4, -2.5, 0, 0, side * 0.03).box(3.2, 4.7, 3.4, 0xe8584a, 0, 2.3, -2.8);
  onEnd(b, side, 3.98, 2.5, () => { disc(b, 0.75, 0xe8584a, 0, 0, 0, 10); for (let i = 0; i < 4; i++) limb(b, 0.2, 0.6, 0xe8584a, -0.66 + i * 0.44, 1.15 - Math.abs(i - 1.5) * 0.12, 0, 0, 0, 0); });      // a painted hand
  b.at(side * 0.4, 6.1, -2.3, side * 0.95, () => {
    const skin = 0xc8845a, hair = 0x5a2f2c; ball(b, 1.5, c, 0, 0.9, 0, 1.1, 1, 0.85); for (const [x, y] of [[-0.8, 1.2], [0.6, 0.7], [-0.1, 0.4]]) disc(b, 0.24, 0x7a3f28, x, y, 1.24 - Math.abs(x) * 0.25, 6, 0.3);
    ball(b, 1.55, hair, 0, 3.6, -0.3, 1.15, 1.1, 0.95); ball(b, 1.3, skin, 0, 3.1, 0.25, 1.05, 0.95, 0.95); for (let i = 0; i < 5; i++) b.cone(0.45, 1, hair, (i - 2) * 0.52, 4.15 - Math.abs(i - 2) * 0.15, 1.05, PI - 0.2, 0, (i - 2) * 0.1, { seg: 4 });
    peep(b, 0.55, 3.2, 1.3, 0.34, 0x3a2418); ball(b, 0.2, dim(skin, 0.85), 0, 2.85, 1.6); grin(b, 2.65, 1.42, 0.4, 0x7a2438);
    limb(b, 0.2, 1.1, BONE, 0, 5.1, 0, 0, 0, PI / 2); for (const s of [-1, 1]) { ball(b, 0.3, BONE, s * 0.75, 5.3, 0); ball(b, 0.3, BONE, s * 0.75, 4.95, 0); limb(b, 0.35, 1.2, skin, s * 1.8, s > 0 ? 2.1 : 1, 0.3, 0, 0, s > 0 ? -0.6 : -0.4); limb(b, 0.42, 0.9, skin, s * 0.7, 0.2, 1.4, PI / 2, 0, 0); }
  }, 1.3);
}

// ---------- 29 Ancient Egypt: a painted pyramid, a great cat, a young pharaoh, and a crocodile on the roof of the lily hall ----------
const LAPIS = 0x2a4fc0, NILE = 0x1fb0b0, ROSE = 0xf0605a, PALE = 0xfff6ea;
// a wall that leans in as it goes up, with a rolled top
const pylon = (b, side, h, c, trim, w = 8.2) => {
  b.box(8.6, 3.4, 5.4, dim(c, 0.5), 0, -1.75, -2.5, 0, 0, 0, SH); const W = w / 2;
  cut(b, [[-W, 0], [W, 0], [W - 0.45, h], [-W + 0.45, h]], 4.8, c, 0, 0, -4.9, 0, { grad: 0.76 });
  b.box(w - 0.4, 0.5, 5.2, trim, 0, h + 0.1, -2.5).box(w, 0.35, 5.4, GOLD, 0, h + 0.5, -2.5).box(w + 0.1, 0.6, 5.1, dim(c, 0.7), 0, 0.3, -2.5);
};
function pyramid(b, side) {
  b.box(8.6, 3.4, 5.4, 0x2a5f78, 0, -1.75, -2.5, 0, 0, 0, SH);
  const H = 11.5, cols = [NILE, PALE, ROSE, PALE, LAPIS]; let y = 0;
  cols.forEach((c, i) => { const h = i % 2 ? 0.7 : 2.6, k = (q) => 1 - q / H, g = new THREE.CylinderGeometry(k(y + h) * Math.SQRT1_2, k(y) * Math.SQRT1_2, h, 4, 1).toNonIndexed(); g.rotateY(PI / 4); g.computeVertexNormals(); b.add(g, c, 0, y + h / 2, -2.6, 0, 0, 0, 8.6, 1, 5.4, { grad: 0.88 }); y += h; });
  { const k = (1 - y / H) * Math.SQRT1_2, g = new THREE.ConeGeometry(k, H - y, 4).toNonIndexed(); g.rotateY(PI / 4); g.computeVertexNormals(); b.add(g, GOLD, 0, (H + y) / 2, -2.6, 0, 0, 0, 8.6, 1, 5.4, { grad: 1 }); }
  b.box(2.6, 3.2, 2.2, PALE, 0, 1.6, -0.7).box(3, 0.4, 2.5, GOLD, 0, 3.3, -0.7); b.at(0, 0, 0.42, 0, () => pane(b, 1.4, 2.4, LAPIS, 0x2a2440, 'wedge'));
  onEnd(b, side, 4.05, 0, () => { b.box(2.2, 2.7, 1.2, PALE, 0, 1.35, -0.4).box(2.5, 0.35, 1.4, GOLD, 0, 2.8, -0.4); b.at(0, 0, 0.22, 0, () => pane(b, 1.2, 2, LAPIS, 0x2a2440, 'wedge')); });
}
function greatCat(b, side) {
  const h = 4.6, c = 0x3a3f8a; pylon(b, side, h, ROSE, NILE); b.at(0, 0, -0.1, 0, () => pane(b, 1.9, 3.4, PALE, NILE, 'wedge')); onEnd(b, side, 3.95, 0.8, () => pane(b, 1.8, 2.4, PALE, NILE, 'wedge'));
  b.at(side * 0.5, h + 0.6, -2.5, side * 0.9, () => {
    spin(b, [[0, 0], [1.9, 0], [1.9, 1], [1.35, 3], [0.95, 4.2], [0, 4.5]], c, 0, 0, -0.2, 10, { grad: 0.8 }); for (const s of [-1, 1]) limb(b, 0.42, 2.4, c, s * 0.6, 1.6, 1.1, 0.12, 0, 0).box(0.8, 0.45, 1.1, c, s * 0.6, 0.25, 1.5);
    b.cyl(1.05, 1.45, 0.9, GOLD, 0, 3.7, 0, 0.1, 0, 0, { seg: 10 }).cyl(1.2, 1.35, 0.3, NILE, 0, 3.65, 0.02, 0.1, 0, 0, { seg: 10 });
    ball(b, 1.45, c, 0, 5.3, 0.3, 1.08, 0.92, 0.95); ball(b, 0.62, 0x7a80d0, 0, 4.85, 1.4, 1.2, 0.75, 0.8); b.cone(0.2, 0.3, 0xff8fa8, 0, 5.1, 1.95, PI, 0, 0, { seg: 4 }); grin(b, 4.88, 1.92, 0.28);
    peep(b, 0.68, 5.6, 1.4, 0.44, 0x1f8a5a); for (const s of [-1, 1]) { b.cone(0.62, 1.5, c, s * 0.98, 6.9, 0.1, 0, 0, s * -0.2, { seg: 4 }).cone(0.34, 0.95, 0xff9fb4, s * 0.98, 6.8, 0.38, 0, 0, s * -0.2, { seg: 4 }); b.tor(0.3, 0.07, GOLD, s * 1.5, 6.4, 0.2, 0, 0.6, 0, { seg: 8, tseg: 4 }); }
  }, 1.15);
}
function pharaoh(b, side) {
  const h = 4.4; pylon(b, side, h, PALE, ROSE); for (const x of [-2.4, 2.4]) b.at(x, 0.7, -0.1, 0, () => pane(b, 1.3, 2.5, NILE, LAPIS, 'wedge')); b.at(0, 0, -0.1, 0, () => pane(b, 1.8, 3.2, ROSE, LAPIS, 'wedge')); onEnd(b, side, 3.95, 0.8, () => pane(b, 2, 2.4, NILE, LAPIS, 'wedge'));
  b.at(side * 0.4, h + 0.6, -2.4, side * 0.9, () => {
    const skin = 0xb8703f; b.box(4, 1.3, 1.9, skin, 0, 0.5, -0.1).cyl(1.3, 2.2, 0.9, NILE, 0, 1.3, 0, 0, 0, 0, { seg: 12 }).cyl(1.1, 1.6, 0.5, GOLD, 0, 1.65, 0, 0, 0, 0, { seg: 12 });
    // the striped cloth: broad bands of blue and gold, wide at the shoulders
    for (let i = 0; i < 7; i++) { const y = 1.5 + i * 0.62, w = [4.7, 4.9, 4.8, 4.5, 4.1, 3.6, 2.7][i]; b.box(w, 0.62, 1.7, i % 2 ? GOLD : LAPIS, 0, y, -0.45, 0, 0, 0, SH); }
    ball(b, 1.55, skin, 0, 3.5, 0.3, 0.95, 1.1, 0.85); b.box(2.7, 0.5, 0.5, GOLD, 0, 4.75, 1.0).sph(0.34, ROSE, 0, 5.0, 1.3, 1, 1.2, 0.8, { seg: 8 });
    peep(b, 0.62, 3.75, 1.4, 0.36, 0x3a2418, 0.2); for (const s of [-1, 1]) b.box(0.62, 0.14, 0.12, LAPIS, s * 1.18, 3.7, 1.35, 0, s * 0.6, s * -0.15, SH); grin(b, 3.05, 1.55, 0.42, 0x7a2438); ball(b, 0.2, dim(skin, 0.85), 0, 3.35, 1.7);
    b.box(0.5, 0.9, 0.45, LAPIS, 0, 1.75, 1.35);
  }, 1.35);
}
function lilyHall(b, side) {
  b.box(8.6, 3.4, 5.4, 0x2a5f78, 0, -1.75, -2.5, 0, 0, 0, SH).box(8.4, 0.5, 5, PALE, 0, 0.25, -2.5).box(6.6, 6, 3.6, LAPIS, 0, 3.4, -2.7, 0, 0, 0, { grad: 0.8 });
  const col = (x, z) => b.cyl(0.5, 0.42, 4.6, NILE, x, 2.7, z, 0, 0, 0, { seg: 8, sharp: true }).cyl(1.05, 0.5, 1.3, 0xff8fb0, x, 5.4, z, 0, 0, 0, { seg: 8, sharp: true }).cyl(0.56, 0.56, 0.3, GOLD, x, 4.7, z, 0, 0, 0, { seg: 8, sharp: true });
  for (const x of [-3.3, -1.1, 1.1, 3.3]) col(x, -0.7); for (const z of [-2.5, -4.3]) col(side * 3.3, z);
  b.box(8.5, 0.8, 5.1, PALE, 0, 6.4, -2.5).box(8.6, 0.3, 5.3, GOLD, 0, 6.95, -2.5);
  // a friendly crocodile sunbathing along the edge, chin over the end
  const g = 0x4fbf5a, y = 7.1; b.at(0, y, -2.2, side * PI / 2, () => {
    ball(b, 1.6, g, 0, 1, -1, 1, 0.7, 1.7); pipe(b, [[0, 0.8, -3], [0.7, 0.7, -4.2], [1.3, 0.9, -4.9]], 0.5, g, 6); ball(b, 1.2, g, 0, 1.6, 1.7, 1.1, 0.95, 1); b.box(1.9, 0.62, 2.4, g, 0, 1.45, 3, 0.06).box(1.8, 0.36, 2.3, 0xe8f8a8, 0, 0.95, 2.95, 0.06);
    for (const s of [-1, 1]) { ball(b, 0.56, g, s * 0.68, 2.6, 1.8); ball(b, 0.3, dim(g, 0.8), s * 0.5, 1.85, 4.05); b.box(0.7, 0.35, 1, g, s * 1.6, 0.2, 0.5); for (let i = 0; i < 4; i++) b.cone(0.12, 0.28, WHITE, s * 0.9, 1.12, 2.4 + i * 0.5, PI, 0, 0, { seg: 4 }); }
    peep(b, 0.68, 2.68, 2.2, 0.4, 0x3a2418, 0.1); for (let i = 0; i < 4; i++) b.cone(0.36, 0.7, ROSE, 0, 2.2 - i * 0.1, 0.3 - i * 0.8, 0, 0, 0, { seg: 4 });
  });
}

// The orchard's rows of trees leave no gaps, so its houses are set down in the front row of them here, clear of the arch over the
// middle of each stretch and of the market stall on the right.
const FRUIT = [appleHouse, blueBarn, pearTower, crateShop], fruitCache = new Map();
const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true }); PAINT.color.setScalar(1.3);
const fruitHouse = (i, side) => {
  const k = i * side + side * 0.5;
  if (!fruitCache.has(k)) { const b = new Builder(0.86); FRUIT[i](b, side); fruitCache.set(k, b.build({ receive: false, material: PAINT })); }
  return fruitCache.get(k).clone();
};
function dressOrchard(group, index, put) {
  [[-1, -8], [1, -7], [-1, -31], [1, -36]].forEach(([side, z], i) => put(fruitHouse((index * 2 + i + (i > 1 ? 1 : 0)) % 4, side), side * 7.9, z, -side * PI / 2));
}

const GIRAFFE_A = giraffeHouse(0x22b0b0, CREAM, 0xff5f7a, 5.4), GIRAFFE_B = giraffeHouse(0x4a78e0, CREAM, 0x7ac84a, 4.2, 0xff5f9a);
const row = (walls, roofs, trim, own, o) => S(walls, roofs, trim, 'flat', 'arch', [() => {}], { own, ownOnly: true, ...o });
export const WILD_STREET = {
  24: row([0x22b0b0, 0x4a78e0, 0x9a58c0], [0xf0443c, 0x4fae4a], CREAM, [GIRAFFE_A, tallDoors, GIRAFFE_B, wellyHouse]),
  25: row([0x2f8fd0, 0x8a4fb8, 0xe8303a], [0xffffff, 0x4fae3a], WHITE, FRUIT, { dress: dressOrchard }),
  26: row([0x7a4fc8, 0x3f5fd0, 0x2fa8a0], [0x2f3f98, 0xff8a2a], SHEET, [ghostHouse, smilingHouse, pumpkinHouse, moonTower], { night: 1 }),
  27: row([MARBLE, 0xf8b8c8, CLAY], [SEA, CLAY], MARBLE, [owlTower, temple, woodenHorse, greatJar]),
  28: row([STONE, 0x4fae9a, 0x7a5fc0], [0xe8584a, 0x3fa8e0], BONE, [longNeck, caveChild, mammothHouse, volcano]),
  29: row([PALE, NILE, ROSE, LAPIS], [LAPIS, GOLD], NILE, [greatCat, pyramid, pharaoh, lilyHall]),
};

// the two colours of each level's trams
export const WILD_TRAMS = {
  24: [0xf0508a, 0x3f7fe8],
  25: [0xd8304a, 0x3f9fd8],
  26: [0x8a5fe0, 0x2fb8a8],
  27: [0x2f6fe0, 0xf08a3a],
  28: [0xf0683a, 0x3f9fc0],
  29: [0x18b0b0, 0x2f58d0],
};

// ---------- the trams ----------
// All the single-deck cars share a solid body with a plain roof in the tram's colour and a pale line down each side of it.
const ROOF = 1.5, NOSE = 2.92;
const car = (b, c, body = c, line = WHITE, feet = true) => {
  if (feet) wheels(b);
  if (body === c) hull(b, 2.08, 1.28, 0.2, 5.88, c, 0.22, 0, { grad: 0.75 });
  else { hull(b, 2.0, 1.0, 0.04, 5.84, body, 0.22, 0, { grad: 0.8 }); hull(b, 2.08, 0.32, 0.12, 5.9, c, ROOF - 0.32, 0, { grad: 0.85 }); }
  for (const s of [-1, 1]) b.box(0.07, 0.03, 5.3, line, s * 0.74, ROOF, 0, 0, 0, 0, F);
};
const face = (b, y, z, k = 1, iris = INK) => { peep(b, 0.42 * k, y, z - 0.05, 0.25 * k, iris, 0); grin(b, y - 0.3 * k, z + 0.07, 0.2 * k, INK, 0.05 * k); };
const sides = (fn) => { for (const s of [-1, 1]) fn(s); };
// a flat disc on the side of a tram
const dot = (b, s, x, r, c, y, z, k = 12) => b.cyl(r, r, 0.06, c, s * x, y, z, 0, 0, PI / 2, { seg: k, ...F });

export const WILD_LOOKS = {
  // a safari bus in a giraffe's coat
  24: {
    car(b, c) {
      car(b, c, HIDE, CREAM); sides((s) => { for (let i = 0; i < 6; i++) dot(b, s, 1.0, i % 2 ? 0.3 : 0.38, PATCH, i % 2 ? 0.85 : 0.68, -2.3 + i * 0.92, 6); });
      b.box(1.3, 0.5, 0.12, CREAM, 0, 0.5, NOSE); face(b, 0.88, NOSE + 0.02, 0.95, 0x4a2818);
    },
    decker(b, c) {
      wheels(b); hull(b, 2.0, 1.5, 0.08, 5.84, HIDE, 0.22, 0, { grad: 0.78 }); hull(b, 2.02, 1.42, 0.32, 5.7, c, 1.66, 0, { grad: 0.85 });
      sides((s) => { for (let i = 0; i < 6; i++) dot(b, s, 1.0, i % 2 ? 0.36 : 0.46, PATCH, i % 2 ? 1.2 : 0.8, -2.3 + i * 0.92, 6); b.box(0.06, 0.66, 4.8, 0x24407a, s * 1.0, 2.3, 0, 0, 0, 0, F); for (const z of [-1.2, 0, 1.2]) b.box(0.1, 0.7, 0.14, CREAM, s * 1.0, 2.3, z, 0, 0, 0, F); });
      // the front is a giraffe's face, two storeys high
      b.at(0, 0, NOSE - 0.12, 0, () => { b.box(1.5, 1.9, 0.2, HIDE, 0, 1.95, 0); hull(b, 1.7, 0.95, 0.35, 0.36, CREAM, 0.45, 0.0); peep(b, 0.42, 2.25, 0.02, 0.32, 0x4a2818, 0); grin(b, 0.95, 0.2, 0.32, INK, 0.05); sides((s) => { disc(b, 0.08, PATCH, s * 0.3, 1.2, 0.2, 6); b.cyl(0.07, 0.08, 0.3, HIDE, s * 0.35, 3.0, 0, 0, 0, 0, { seg: 6 }).sph(0.12, PATCH, s * 0.35, 3.18, 0, 1, 1, 1, { seg: 6 }); }); });
    },
  },
  // fruit crates on wheels, and a crate piled with apples (or blueberries)
  25: {
    car(b, c) {
      car(b, c, 0xc88a50, WHITE); sides((s) => { for (const y of [0.45, 0.82]) b.box(0.08, 0.26, 5.8, 0xf4d8a0, s * 1.0, y, 0, 0, 0, 0, F); for (const z of [-2.7, 0, 2.7]) b.box(0.12, 0.98, 0.26, WHITE, s * 1.0, 0.7, z, 0, 0, 0, F); });
      disc(b, 0.56, c, 0, 0.74, NOSE, 14, 0.2); face(b, 0.86, NOSE + 0.05, 0.85); b.box(0.36, 0.14, 0.12, LEAF, 0.2, 1.3, NOSE + 0.02, 0, 0, 0.4, F);
    },
    decker(b, c) {
      wheels(b); hull(b, 1.96, 1.4, 0.04, 5.8, 0xc88a50, 0.22, 0, { grad: 0.8 }); sides((s) => { for (const y of [0.5, 0.95, 1.4]) b.box(0.1, 0.3, 5.8, 0xf4d8a0, s * 0.97, y, 0, 0, 0, 0, F); for (const z of [-2.7, 0, 2.7]) b.box(0.14, 1.5, 0.28, WHITE, s * 0.97, 0.95, z, 0, 0, 0, F); });
      for (const y of [0.5, 0.95, 1.4]) b.box(1.96, 0.3, 0.1, 0xf4d8a0, 0, y, NOSE, 0, 0, 0, F);
      for (const z of [-1.9, 0, 1.9]) { ball(b, 1, c, 0, 2.05, z, 0.98, 0.95, 0.99); b.cyl(0.05, 0.07, 0.3, 0x7a4a2c, 0, 3.05, z, 0, 0, 0.2, { seg: 5 }); b.add(new THREE.OctahedronGeometry(0.3), LEAF, 0.3, 3.05, z, 0, 0, 0.3, 1.2, 0.3, 0.6); }
      face(b, 2.35, NOSE - 0.16, 1.1);
    },
  },
  // the ghost line: every car wears a sheet with a wavy hem
  26: {
    car(b, c) {
      car(b, c, c, SHEET); sides((s) => { b.box(0.08, 0.42, 5.6, SHEET, s * 1.02, 1.05, 0, 0, 0, 0, F); for (let i = 0; i < 7; i++) dot(b, s, 1.02, 0.4, SHEET, 0.84, -2.4 + i * 0.8, 10); });
      disc(b, 0.62, SHEET, 0, 0.78, NOSE, 14, 0.2); face(b, 0.92, NOSE + 0.03, 0.95);
    },
    decker(b, c) {
      wheels(b); hull(b, 1.9, 0.9, 0.06, 5.7, c, 0.22); hull(b, 2.0, 2.3, 0.75, 5.8, SHEET, 0.85, 0, { grad: 0.82 });
      sides((s) => { for (let i = 0; i < 6; i++) dot(b, s, 0.98, 0.48, SHEET, 0.88, -2.35 + i * 0.94, 10); b.box(0.05, 0.34, 5.6, c, s * 1.0, 1.7, 0, 0, 0, 0, F); disc(b, 0.42, SHEET, s * 0.55, 0.86, NOSE - 0.03, 10, 0.1); disc(b, 0.16, 0xffa8c8, s * 0.72, 2.0, NOSE, 10); });
      face(b, 2.35, NOSE - 0.05, 1.35, 0x2a2a6a); sides((s) => b.cone(0.24, 0.5, c, s * 0.24, 1.5, NOSE + 0.02, 0, 0, s * PI / 2, { seg: 4 }));
    },
  },
  // marble on wheels: a low colonnade, and a whole temple
  27: {
    car(b, c) {
      car(b, c, MARBLE, WHITE); sides((s) => { b.box(0.06, 0.62, 5.6, dim(c, 0.72), s * 0.99, 0.75, 0, 0, 0, 0, F); for (let i = 0; i < 7; i++) b.cyl(0.13, 0.13, 0.86, MARBLE, s * 0.91, 0.75, -2.7 + i * 0.9, 0, 0, 0, { seg: 8, ...F }); });
      cut(b, [[-0.95, 0], [0.95, 0], [0, 0.4]], 0.12, GOLD, 0, 1.08, NOSE - 0.06, 0, F); face(b, 0.82, NOSE + 0.02, 0.95);
    },
    decker(b, c) {
      wheels(b); hull(b, 2.0, 0.4, 0.04, 5.86, MARBLE, 0.22); b.box(1.56, 1.7, 5.3, c, 0, 1.4, 0, 0, 0, 0, { grad: 0.8 }).box(2.04, 0.3, 5.86, MARBLE, 0, 2.3, 0);
      sides((s) => { for (let i = 0; i < 6; i++) b.cyl(0.15, 0.18, 1.6, MARBLE, s * 0.8, 1.42, -2.65 + i * 1.06, 0, 0, 0, { seg: 8, ...F }); });
      b.prism(2.08, 0.8, 5.86, c, 0, 2.45, 0); cut(b, [[-0.98, 0], [0.98, 0], [0, 0.75]], 0.08, MARBLE, 0, 2.47, NOSE - 0.02, 0, F); disc(b, 0.2, GOLD, 0, 2.72, NOSE + 0.08, 12);
      b.box(1.3, 1.3, 0.12, GOLD, 0, 1.3, 2.66, 0, 0, 0, F); face(b, 1.5, 2.76, 1.1);
    },
  },
  // a painted log on stone wheels, and a woolly mammoth
  28: {
    car(b, c) {
      const wood = 0xa8683f; car(b, c, wood, BONE, false); b.box(1.7, 0.3, 5.2, 0x3a3050, 0, 0.18, 0, 0, 0, 0, SH);
      sides((s) => { for (const z of [-1.9, 1.9]) { dot(b, s, 1.0, 0.42, 0xb8b0d0, 0.44, z, 10); dot(b, s, 1.03, 0.14, 0x6a6090, 0.44, z, 8); } for (let i = 0; i < 9; i++) b.flat(s > 0 ? [[[0, 0, 0.32], [0, 0, -0.32], [0, -0.42, 0]]] : [[[0, 0, -0.32], [0, 0, 0.32], [0, -0.42, 0]]], c, s * 1.035, 1.2, -2.56 + i * 0.64, 0, 0, 0, F); });
      disc(b, 0.6, 0xf0c890, 0, 0.74, NOSE - 0.02, 12, 0.2); b.tor(0.5, 0.035, wood, 0, 0.74, NOSE + 0.09, 0, 0, 0, { seg: 12, tseg: 4 }); face(b, 0.86, NOSE + 0.03, 0.9);
    },
    decker(b, c, i) {
      const fur = i ? 0x8f5fb8 : 0xa84f8a, d = dim(fur, 0.74); hull(b, 2.0, 2.3, 0.7, 5.3, fur, 0.7, -0.25, { grad: 0.72 });
      sides((s) => { for (const z of [-2.2, -0.3, 1.6]) b.cyl(0.42, 0.46, 1.1, d, s * 0.52, 0.55, z, 0, 0, 0, { seg: 8 }); for (let k = 0; k < 6; k++) b.cone(0.44, 0.75, d, s * 0.6, 0.62, -2.35 + k * 0.86, PI, 0, 0, { seg: 4 }); });
      b.box(1.7, 0.06, 2.6, c, 0, 3.0, -0.5, 0, 0, 0, F); sides((s) => b.box(0.06, 0.9, 2.6, c, s * 1.0, 2.05, -0.5, 0, 0, 0, F));      // a bright blanket on its back
      b.at(0, 0, 2.2, 0, () => { ball(b, 0.95, fur, 0, 2.15, 0, 1, 1, 0.7); ball(b, 0.62, d, 0, 2.95, -0.05, 1.2, 0.55, 0.9); peep(b, 0.42, 2.35, 0.56, 0.25, 0x3a2418, 0.15); b.cyl(0.27, 0.2, 1.2, fur, 0, 1.35, 0.55, 0.06, 0, 0, { seg: 8 }); sides((s) => { disc(b, 0.42, d, s * 0.62, 2.05, 0.3, 9, 0.2); pipe(b, [[s * 0.42, 1.6, 0.4], [s * 0.58, 1.15, 0.6], [s * 0.42, 1.25, 0.76]], 0.09, WHITE, 5, F); }); });
    },
  },
  // a river barge with painted eyes, and a sphinx of a cat
  29: {
    car(b, c) {
      car(b, c, c, GOLD); sides((s) => { b.box(0.06, 0.14, 5.7, GOLD, s * 1.03, 1.12, 0, 0, 0, 0, F).box(0.05, 0.3, 5.7, PALE, s * 1.03, 0.4, 0, 0, 0, 0, F); for (let i = 0; i < 6; i++) b.cyl(0.24, 0.24, 0.06, i % 2 ? NILE : 0xffa0b0, s * 1.03, 0.78, -2.35 + i * 0.94, 0, 0, PI / 2, { seg: 4, ...F }); });
      disc(b, 0.6, 0xffb0c0, 0, 0.78, NOSE, 14, 0.2); face(b, 0.92, NOSE + 0.03, 0.95);
    },
    decker(b, c) {
      const fur = 0xf8d890; b.box(2.0, 0.6, 5.9, c, 0, 0.32, 0).box(2.06, 0.12, 5.94, GOLD, 0, 0.66, 0, 0, 0, 0, F); hull(b, 1.9, 1.85, 0.6, 4.6, fur, 0.7, -0.6, { grad: 0.8 });
      sides((s) => { b.box(0.62, 0.5, 2, fur, s * 0.55, 0.95, 1.9); ball(b, 0.62, fur, s * 0.62, 1.2, -1.9, 0.6, 1, 1.4); });
      // the striped headcloth, then the face
      for (let k = 0; k < 6; k++) b.box([1.96, 2.0, 1.96, 1.9, 1.75, 1.45][k], 0.34, 1.25, k % 2 ? GOLD : c, 0, 1.4 + k * 0.33, 1.45, 0, 0, 0, SH);
      ball(b, 0.86, fur, 0, 2.2, 1.95, 0.86, 0.9, 0.75); face(b, 2.35, 2.5, 0.95, 0x1f8a5a); b.cone(0.09, 0.12, 0xff8fa8, 0, 2.15, 2.62, PI, 0, 0, { seg: 4 });
      b.box(1.5, 0.06, 2.6, c, 0, 2.56, -1.1, 0, 0, 0, F);
    },
  },
};
