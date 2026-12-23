// The tools the levels' streets and trams are built with: giant character parts and whole characters, smooth tram hulls and faces.
import * as THREE from 'three';
import { C } from '../kit.js';

const PI = Math.PI;
export const dim = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
export const darker = dim;

// A ball of flat faces (big, plain planes of colour read better from the track than a smooth ball does).
export const ball = (b, r, c, x, y, z, sx = 1, sy = 1, sz = 1, o) => {
  const g = new THREE.IcosahedronGeometry(r, 2); g.deleteAttribute('normal'); g.computeVertexNormals();
  return b.add(g, c, x, y, z, 0, 0, 0, sx, sy, sz, o);
};

// ---------- the giant characters ----------
// All face +z and stand on y = 0, about 5 m tall. A head, and what makes it who it is.
export const eyes = (b, x, y, z, r = 0.5, iris = 0x22305a, lid = null) => {
  for (const s of [-1, 1]) {
    b.sph(r, 0xffffff, s * x, y, z, 1, 1.12, 0.6, { seg: 12, grad: 1 }).sph(r * 0.56, iris, s * x * 0.9, y - r * 0.08, z + r * 0.4, 1, 1.12, 0.5, { seg: 10, grad: 1 });
    b.sph(r * 0.18, 0xffffff, s * x * 0.9 - r * 0.2, y + r * 0.2, z + r * 0.66, 1, 1, 0.5, { seg: 6, grad: 1 });
    if (lid !== null) b.dome(r * 1.08, lid, s * x, y + r * 0.12, z, -0.35, 0, 0, 1, 1.05, 0.7, { seg: 10, tl: PI * 0.36 });
  }
};
export const smile = (b, y, z, w = 0.8, c = 0x4a1830) => b.tor(w, 0.1, c, 0, y, z, 0, 0, PI, { arc: PI, seg: 12 });
export function hatOn(b, hat, y, c = C.red) {
  if (hat === 'sailor') b.cyl(1.35, 1.2, 0.5, 0xffffff, 0, y, 0, 0, 0, 0, { seg: 14 }).cyl(1.15, 1.35, 0.35, C.navy, 0, y - 0.35, 0, 0, 0, 0, { seg: 14 }).sph(0.28, C.red, 0, y + 0.4, 0);
  else if (hat === 'top') b.cyl(1.0, 0.9, 1.5, c, 0, y + 0.5, 0, 0, 0, 0, { seg: 12 }).cyl(1.6, 1.6, 0.16, c, 0, y - 0.25, 0, 0, 0, 0, { seg: 16 }).cyl(0.96, 0.93, 0.35, 0xffc928, 0, y + 0.05, 0, 0, 0, 0, { seg: 12 });
  else if (hat === 'party') b.cone(0.95, 1.9, c, 0, y + 0.6, 0, 0, 0, 0.12, { seg: 10 }).sph(0.3, 0xffc928, -0.12, y + 1.6, 0).tor(0.62, 0.1, 0xffffff, -0.03, y + 0.3, 0, PI / 2, 0, 0.12);
  else if (hat === 'woolly') b.dome(1.75, c, 0, y - 0.95, -0.05, 0, 0, 0, 1, 1, 1, { seg: 14 }).cyl(1.82, 1.82, 0.5, 0xffffff, 0, y - 0.9, 0, 0, 0, 0, { seg: 14 }).sph(0.45, 0xffffff, 0, y + 0.95, 0);
  else if (hat === 'crown') { b.cyl(1.1, 1.0, 0.6, 0xffc928, 0, y, 0, 0, 0, 0, { seg: 10 }); for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; b.cone(0.3, 0.7, 0xffc928, Math.sin(a) * 0.9, y + 0.6, Math.cos(a) * 0.9, 0, 0, 0, { seg: 4 }); } }
  else if (hat === 'helmet') { b.dome(1.75, 0xd9a43a, 0, y - 1, 0, 0, 0, 0, 1, 1.05, 1, { seg: 14 }); for (let i = 0; i < 7; i++) b.box(0.3, 0.75, 0.5, c, 0, y + 0.85 - Math.abs(i - 3) * 0.12, 1.3 - i * 0.42, (i - 3) * -0.22); }
  else if (hat === 'laurel') for (let i = 0; i < 12; i++) { const a = i * PI / 6; ball(b, 0.3, 0x4f9a48, Math.sin(a) * 1.62, y - 0.75 + Math.cos(a) * 0.15, Math.cos(a) * 1.5, 0.6, 1.2, 0.6); }
}
export const CHARS = {
  gull(b, o) { ball(b, 1.8, 0xffffff, 0, 2, 0, 1, 1.05, 0.95); b.cone(0.62, 1.9, 0xffa726, 0, 1.75, 2.2, PI / 2, 0, 0, { seg: 6 }); eyes(b, 0.75, 2.6, 1.35, 0.5, 0x22305a, 0xe8eef4); for (const s of [-1, 1]) b.add(new THREE.IcosahedronGeometry(1, 0), 0x9fb0c4, s * 2.0, 1.2, -0.1, 0, 0, s * 0.5, 0.45, 1.5, 1); hatOn(b, o.hat || 'sailor', 4.0, o.c); },
  cone(b, o) { b.cone(1.45, 3.4, 0xe0a050, 0, 1.7, 0, PI, 0, 0, { seg: 10 }); for (const y of [2.1, 2.7]) b.tor(0.55 + (y - 1.7) * 0.42, 0.07, 0xb97a34, 0, y, 0, PI / 2, 0, 0, { seg: 10 }); ball(b, 1.75, o.c || 0xff8fc0, 0, 4.1, 0, 1, 0.92, 1); ball(b, 1.15, 0xfff3d8, 0.1, 5.4, 0, 1, 0.9, 1); b.sph(0.42, C.red, 0.1, 6.5, 0); eyes(b, 0.62, 4.35, 1.35, 0.44); smile(b, 3.85, 1.62, 0.42); },
  crab(b, o) { const c = o.c || 0xf0432f; ball(b, 2, c, 0, 1.7, 0, 1.2, 0.72, 0.8); for (const s of [-1, 1]) { b.cyl(0.16, 0.2, 1.1, c, s * 0.75, 3.2, 0.5, 0, 0, s * -0.12, { seg: 8 }); b.cap(0.32, 1.1, c, s * 2.7, 2.4, 0.3, 0, 0, s * -0.7); ball(b, 0.95, c, s * 3.2, 3.8, 0.4, 0.9, 1.1, 0.6); b.cone(0.42, 1.2, 0xffd9c8, s * 2.95, 4.75, 0.5, 0, 0, s * 0.3, { seg: 4 }).cone(0.42, 1.2, c, s * 3.6, 4.65, 0.5, 0, 0, s * -0.35, { seg: 4 }); for (let i = 0; i < 3; i++) b.cap(0.17, 1.2, dim(c, 0.8), s * (2.2 + i * 0.2), 0.6, 0.6 - i * 0.6, 0, 0, s * 0.7); } eyes(b, 0.75, 3.8, 0.7, 0.52); smile(b, 1.75, 1.62, 0.6); },
  animal(b, o) {      // a big friendly head: ears, a muzzle and a hat make it a dog, cat, cow, bear, giraffe or fox
    const c = o.c, m = o.m || 0xfff1dc;
    ball(b, 1.9, c, 0, 2.1, 0, 1, 1.02, 0.95);
    if (o.half !== undefined) ball(b, 1.86, o.half, 0.55, 2.2, 0.12, 0.78, 0.98, 0.96);
    if (o.blaze) ball(b, 1.5, o.blaze, 0, 2.55, 0.52, 0.42, 1.05, 0.98);
    ball(b, 1.05, m, 0, 1.45, 1.35, 1.15, 0.8, 0.8); b.sph(0.36, o.n || 0x2b2030, 0, 1.95, 2.15, 1.25, 0.85, 0.8, { seg: 10 }); smile(b, 1.42, 2.1, 0.38);
    eyes(b, 0.74, 2.75, 1.42, 0.48, o.iris || 0x3a2418);
    for (const s of [-1, 1]) {
      if (o.ears === 'point') b.cone(0.75, 1.5, c, s * 1.2, 4.1, 0, 0, 0, s * -0.3, { seg: 4 }).cone(0.42, 0.95, 0xff9fb4, s * 1.18, 4.02, 0.3, 0, 0, s * -0.3, { seg: 4 });
      else if (o.ears === 'flop') ball(b, 0.8, o.ear || c, s * 1.85, 3.0, 0, 0.55, 1.35, 0.8);
      else if (o.ears === 'round') ball(b, 0.72, c, s * 1.45, 3.75, 0, 1, 1, 0.6);
      if (o.horns) b.cone(0.28, 1.1, o.horns, s * 0.85, 4.35, 0, 0, 0, s * -0.35, { seg: 6 });
      if (o.knobs) b.cyl(0.13, 0.16, 1, c, s * 0.6, 4.4, 0, 0, 0, s * -0.12, { seg: 6 }).sph(0.3, o.knobs, s * 0.68, 5, 0);
      if (o.tusk) b.cone(0.16, 0.5, 0xffffff, s * 0.45, 1.0, 2.0, PI, 0, 0, { seg: 5 });
    }
    if (o.spots) for (const [x, y, z, r] of [[-1.15, 3.3, 1.0, 0.45], [1.45, 2.3, 1.1, 0.4], [0.2, 3.75, 0.85, 0.42], [-1.65, 1.8, 0.7, 0.4]]) ball(b, r, o.spots, x, y, z, 1, 1, 0.6);
    if (o.hat) hatOn(b, o.hat, 4.1, o.hc);
  },
  snowman(b, o) { ball(b, 1.9, 0xffffff, 0, 1.6, 0); ball(b, 1.4, 0xffffff, 0, 4.0, 0); b.cone(0.28, 1.3, 0xff8a2a, 0, 3.95, 1.8, PI / 2, 0, 0, { seg: 6 }); eyes(b, 0.5, 4.4, 1.1, 0.3); smile(b, 3.6, 1.22, 0.42); b.tor(1.15, 0.3, o.c || C.red, 0, 2.95, 0, PI / 2, 0, 0, { seg: 14 }); hatOn(b, o.hat || 'woolly', 5.2, o.c); for (const y of [1.2, 2.0]) b.sph(0.2, 0x22305a, 0, y, 1.85); },
  ghost(b, o) { ball(b, 1.8, o.c || 0xf6fffb, 0, 3.0, 0, 1, 1.05, 0.85); b.cyl(1.72, 1.95, 2.4, o.c || 0xf6fffb, 0, 1.75, 0, 0, 0, 0, { seg: 10, grad: 0.75 }); for (const s of [-1, 1]) { ball(b, 0.5, o.c || 0xf6fffb, s * 2.0, 2.4, 0.5, 1.2, 0.8, 0.8); b.sph(0.32, 0xff9fb4, s * 1.05, 2.45, 1.45, 1, 0.7, 0.4); } eyes(b, 0.6, 3.25, 1.35, 0.42); smile(b, 2.5, 1.65, 0.45); hatOn(b, o.hat || 'top', 5.0, 0x6a4aa8); },
  robot(b, o) { const c = o.c || 0x5ad0e0; b.box(3.2, 2.6, 2.4, c, 0, 2.4, 0).box(2.6, 1.3, 0.2, 0x1a2348, 0, 2.7, 1.22); for (const s of [-1, 1]) { b.sph(0.42, 0x9dfff0, s * 0.68, 2.75, 1.36, 1, 1, 0.4, { glow: true, grad: 1 }); b.cyl(0.45, 0.45, 0.4, 0xffc928, s * 1.8, 2.5, 0, 0, 0, PI / 2, { seg: 10 }); } b.box(1.4, 0.24, 0.2, 0xffffff, 0, 1.6, 1.24).cyl(0.08, 0.08, 1.1, 0xc8d4e4, 0, 4.2, 0).sph(0.36, 0xff5d8a, 0, 4.9, 0, 1, 1, 1, { glow: true }).box(2.2, 1.1, 1.8, dim(c, 0.75), 0, 0.5, 0); },
  alien(b, o) { const c = o.c || 0x8fe04a; ball(b, 1.9, c, 0, 2.6, 0, 1.12, 1, 0.9); b.cyl(0.8, 1.2, 1.4, 0x6a4fd0, 0, 0.5, 0, 0, 0, 0, { seg: 10 }); eyes(b, 0.85, 3.0, 1.3, 0.62, 0x2a1a5a); smile(b, 1.95, 1.6, 0.5); for (const s of [-1, 1]) b.cyl(0.09, 0.09, 1.3, c, s * 0.75, 4.9, 0, 0, 0, s * -0.3, { seg: 6 }).sph(0.34, 0xffc928, s * 0.95, 5.6, 0, 1, 1, 1, { glow: true }); },
  dino(b, o) { const c = o.c || 0x5cbf5a; ball(b, 1.75, c, 0, 3.0, -0.3, 1, 0.95, 1); ball(b, 1.45, c, 0, 2.3, 1.3, 1.02, 0.7, 1.05); b.box(2.0, 0.34, 1.6, 0x7a2438, 0, 1.55, 1.3); ball(b, 1.2, c, 0, 1.05, 1.0, 1.02, 0.45, 1.1); for (let i = 0; i < 5; i++) b.cone(0.16, 0.42, 0xffffff, -0.8 + i * 0.4, 1.62, 2.35 - Math.abs(i - 2) * 0.12, PI, 0, 0, { seg: 4 }); eyes(b, 0.85, 4.0, 0.85, 0.48, 0x3a2418, dim(c, 0.85)); for (let i = 0; i < 4; i++) b.cone(0.38, 0.95, o.m || 0xffb03a, 0, 4.7 - i * 0.55, -0.6 - i * 0.55, -0.4 - i * 0.3, 0, 0, { seg: 4 }); for (const s of [-1, 1]) b.sph(0.13, 0x2b2030, s * 0.35, 2.95, 2.35); },
  fruit(b, o) { const c = o.c || 0xe5383b; ball(b, 1.95, c, 0, 1.95, 0, 1.05, 0.98, 0.95); b.cyl(0.13, 0.18, 1, 0x7a4a26, 0, 4.1, 0, 0, 0, 0.2, { seg: 6 }); ball(b, 0.8, 0x5cbf4a, 0.75, 4.2, 0, 1.2, 0.4, 0.6); eyes(b, 0.7, 2.35, 1.5, 0.48); smile(b, 1.6, 1.78, 0.5); },
  whale(b, o) { const c = o.c || 0x3f8fe0; ball(b, 2.1, c, 0, 1.9, 0, 1.15, 0.92, 0.9); ball(b, 1.9, 0xe8f6ff, 0, 1.25, 0.35, 1.08, 0.6, 0.92); eyes(b, 1.2, 2.3, 1.3, 0.42); smile(b, 1.7, 2.0, 0.6); for (const s of [-1, 1]) ball(b, 0.8, c, s * 2.5, 1.2, 0.3, 1.1, 0.35, 0.7); b.cyl(0.16, 0.2, 1.3, 0xbff0ff, 0, 4.3, 0, 0, 0, 0, { seg: 8 }); for (const s of [-1, 1]) ball(b, 0.55, 0xbff0ff, s * 0.6, 5.1, 0, 1.2, 0.7, 0.7); },
};
export const DOG = { c: 0x22242e, m: 0xffffff, ears: 'flop', blaze: 0xffffff }, CAT = { c: 0x22242e, m: 0xffffff, ears: 'point', iris: 0x3f8a3a, n: 0xff8fa8 };
export const BEAR = { c: 0xb87840, ears: 'round' }, COW = { c: 0xffffff, m: 0xffb8c4, ears: 'flop', horns: 0xe8d8b0, spots: 0x2b2030 }, GIRAFFE = { c: 0xf0b840, ears: 'flop', knobs: 0x7a4a26, spots: 0xb8702a };

// ---------- trams ----------
// a smooth hull: a rounded cross-section w wide and h tall (round at the top by r), len long, its foot at y
export function hull(b, w, h, r, len, c, y, z = 0, o) {
  const s = new THREE.Shape(), x = w / 2;
  s.moveTo(-x, 0); s.lineTo(x, 0); s.lineTo(x, h - r); s.quadraticCurveTo(x, h, x - r, h); s.lineTo(-x + r, h); s.quadraticCurveTo(-x, h, -x, h - r); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len - 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelOffset: -0.08, bevelSegments: 2, curveSegments: 5 });
  return b.add(g, c, 0, y, z - (len - 0.2) / 2, 0, 0, 0, 1, 1, 1, o);
}
// the front of a tram: big window eyes, a stripe, lamps and a bumper that smiles
export function tramFace(b, c, y, z) {
  b.box(1.62, 0.6, 0.06, 0x22305a, 0, y + 0.72, z).box(0.07, 0.6, 0.09, C.cream, 0, y + 0.72, z);
  for (const s of [-1, 1]) {
    b.box(0.66, 0.44, 0.05, 0x8fdcf4, s * 0.4, y + 0.72, z + 0.03, 0, 0, 0, { grad: 0.8 });
    b.cyl(0.15, 0.15, 0.1, 0xfff6d0, s * 0.66, y + 0.2, z + 0.03, PI / 2, 0, 0, { seg: 12, glow: true, grad: 1 }).tor(0.16, 0.035, 0xffc928, s * 0.66, y + 0.2, z + 0.07, 0, 0, 0, { seg: 12 });
  }
  b.tor(0.3, 0.05, C.cream, 0, y + 0.3, z + 0.03, 0, 0, PI, { arc: PI, seg: 10 }).box(1.9, 0.16, 0.16, darker(c, 0.5), 0, y - 0.14, z);
}
export function wheels(b) { for (const z of [-1.9, 1.9]) { b.box(1.7, 0.26, 1.5, 0x2a3048, 0, 0.17, z); for (const s of [-1, 1]) for (const k of [-0.42, 0.42]) b.cyl(0.19, 0.19, 0.12, 0x4a5270, s * 0.86, 0.19, z + k, 0, 0, PI / 2, { seg: 10 }); } }

// ---------- a level's row ----------
export const FLAGS = [0xff4f8a, 0xffc928, 0x2fc4a8, 0x6a5ae0, 0xff7a3a];
export const S = (walls, roofs, trim, roof, win, who, o = {}) => ({ walls, roofs, trim, roof, win, who, left: 0.6, right: 0.9, flags: FLAGS, ...o });
