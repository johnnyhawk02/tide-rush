// Obstacle, platform and pickup models. Each prefab is centred on its lane with its base at y = 0.
// "low" obstacles can be jumped; "tall" ones are full height and must be dodged. Nothing needs ducking.
import * as THREE from 'three';
import { TRAMS, TRAM_LOOKS } from './streets/index.js';
import { darker, hull, tramFace, wheels } from './streets/tools.js';
import { quad, Builder, C, MAT, signMesh, BEND_GLSL, addTwist, squareEdges } from './kit.js';
import { PLAT_H } from './config.js';

const PI = Math.PI;

export { crystalInto, chestInto, SAND, SAND_D };
export function crateInto(b, w, h, d, col = C.wood, dark = C.woodDark) {
  // a planked crate: boards with thin gaps between them over a dark core, a frame round every edge, a brace on each side
  const t = 0.08, e = 0.035, pt = 0.028, gap = 0.014, base = new THREE.Color(col), tone = (i) => base.clone().offsetHSL(((i * 37) % 5 - 2) * 0.004, 0, ((i * 53) % 7 - 3) * 0.012).getHex();
  b.box(w - 2 * pt, h - 0.01, d - 2 * pt, dark, 0, h / 2, 0, 0, 0, 0, { sharp: true });
  const n = Math.max(3, Math.round((h - 2 * t) / 0.2)), ph = (h - 2 * t) / n;
  for (let i = 0; i < n; i++) {
    const y = t + ph * (i + 0.5);
    for (const sz of [-1, 1]) b.box(w - 2 * t, ph - gap, pt, tone(i + (sz > 0 ? 0 : 3)), 0, y, sz * (d / 2 - pt / 2));
    for (const sx of [-1, 1]) b.box(pt, ph - gap, d - 2 * t, tone(i + (sx > 0 ? 5 : 8)), sx * (w / 2 - pt / 2), y, 0);
  }
  const nt = Math.max(3, Math.round(d / 0.24)), pw = d / nt;
  for (let i = 0; i < nt; i++) b.box(w - 0.01, pt, pw - gap, tone(i + 11), 0, h - pt / 2, -d / 2 + pw * (i + 0.5));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(t, h + e, t, dark, sx * (w / 2 - t / 2 + e / 2), h / 2, sz * (d / 2 - t / 2 + e / 2));
  for (const y of [t / 2, h - t / 2]) {
    for (const sz of [-1, 1]) b.box(w + e, t, t, dark, 0, y, sz * (d / 2 - t / 2 + e / 2));
    for (const sx of [-1, 1]) b.box(t, t, d + e, dark, sx * (w / 2 - t / 2 + e / 2), y, 0);
  }
  const a1 = Math.atan2(h - 2 * t, w - 2 * t), a2 = Math.atan2(h - 2 * t, d - 2 * t);
  for (const sz of [-1, 1]) b.box(Math.hypot(w - 2 * t, h - 2 * t), t * 0.8, 0.03, dark, 0, h / 2, sz * (d / 2 + 0.006), 0, 0, sz * a1);
  for (const sx of [-1, 1]) b.box(0.03, t * 0.8, Math.hypot(d - 2 * t, h - 2 * t), dark, sx * (w / 2 + 0.006), h / 2, 0, sx * a2, 0, 0);
  // nail heads at the corners of the frame
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [t / 2, h - t / 2]) b.sph(0.014, C.iron, sx * (w / 2 - t / 2 + e / 2), y, sz * (d / 2 + e / 2 + 0.002), 1, 1, 0.5, { seg: 6 });
}

function barrelInto(b, r, len, col = C.wood, hoop = C.iron) {
  // upright barrel, base at y=0
  b.cyl(r, r * 0.86, len / 2, col, 0, len * 0.75, 0, 0, 0, 0, { seg: 14 }).cyl(r * 0.86, r, len / 2, col, 0, len * 0.25, 0, 0, 0, 0, { seg: 14 });
  for (const y of [0.1, 0.5, 0.9]) b.cyl(r * (0.895 + 0.12 * (1 - Math.abs(y - 0.5) * 2)), r * (0.895 + 0.12 * (1 - Math.abs(y - 0.5) * 2)), 0.05, hoop, 0, len * y, 0, 0, 0, 0, { seg: 14 });
  b.cyl(r * 0.8, r * 0.8, 0.02, C.woodDark, 0, len - 0.02, 0, 0, 0, 0, { seg: 14 });
}

function wheelInto(b, r, x, y, z, w = 0.1) {
  b.cyl(r, r, w, C.rubber, x, y, z, 0, 0, PI / 2, { seg: 14 });
  b.cyl(r * 0.55, r * 0.55, w + 0.02, C.steel, x, y, z, 0, 0, PI / 2, { seg: 10 });
  b.cyl(r * 0.16, r * 0.16, w + 0.06, C.iron, x, y, z, 0, 0, PI / 2, { seg: 8 });
}

function fishBoxInto(b, col) {
  b.box(0.68, 0.26, 0.48, col, 0, 0.13, 0);
  b.box(0.72, 0.05, 0.52, col, 0, 0.255, 0);
  b.box(0.6, 0.02, 0.4, 0xe9f6fb, 0, 0.275, 0, 0, 0, 0, { grad: 1 });
  for (const sx of [-1, 1]) b.box(0.03, 0.08, 0.2, C.black, sx * 0.345, 0.17, 0);
}

function lobsterPotInto(b) {
  // D-shaped pot lying along z
  b.box(0.62, 0.05, 0.8, C.woodDark, 0, 0.025, 0);
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.78, 10, 1, false, 0, PI), 0x2c6f72, 0, 0.04, 0, PI / 2, 0, PI / 2);
  for (const z of [-0.39, -0.13, 0.13, 0.39]) b.tor(0.305, 0.022, C.woodLight, 0, 0.04, z, 0, 0, 0, { arc: PI, seg: 10, tseg: 4 });
  for (const a of [0.5, PI / 2, PI - 0.5]) b.box(0.03, 0.03, 0.8, C.woodLight, Math.cos(a) * 0.305, 0.04 + Math.sin(a) * 0.305, 0);
  b.cyl(0.1, 0.1, 0.02, C.black, 0, 0.2, 0.395, PI / 2, 0, 0, { seg: 8 });
}

// ---------- the seaside levels: shared helpers (Promenade, Grand Pier, Old Harbour, Funfair, Storm Point, Sandcastle Bay) ----------
const GULLW = 0xfbfaf4, GULLB = 0x9fabba, BEAK = 0xffa32b, INK = 0x1b1f24, BRASS = 0xffc53a, BRASS_D = 0xc98a1c, COAT = 0xe0342f;
// A round cartoon eye looking along +z.
function eyeInto(b, x, y, z, r, look = 0) { b.sph(r, 0xffffff, x, y, z, 1, 1.1, 0.6, { seg: 8, grad: 1 }).sph(r * 0.55, INK, x + look * r, y, z + r * 0.42, 1, 1.1, 0.6, { seg: 6, grad: 1 }).sph(r * 0.2, 0xffffff, x + look * r + r * 0.2, y + r * 0.28, z + r * 0.72, 1, 1, 0.6, { seg: 5, grad: 1 }); }
// A cheeky seagull standing at (x, y, z), looking along +z; about 1 m high at s = 1. o.hat: 'souwester', 'turban' or 'cap'; o.chip: a chip in its beak.
export function seagullInto(b, x, y, z, s = 1, ry = 0, o = {}) {
  b.at(x, y, z, ry, () => {
    b.sph(0.27, GULLW, 0, 0.42, -0.04, 0.95, 0.9, 1.35, { seg: 10 }).sph(0.18, GULLW, 0, 0.6, 0.12, 1, 1.2, 1, { seg: 8 }).sph(0.21, GULLW, 0, 0.8, 0.16, 1, 1, 1, { seg: 10 });
    for (const sx of [-1, 1]) {
      b.sph(0.2, GULLB, sx * 0.19, 0.46, -0.14, 0.45, 0.72, 1.65, { seg: 8 }).sph(0.09, INK, sx * 0.13, 0.47, -0.45, 0.5, 0.4, 1.5, { seg: 6 });
      eyeInto(b, sx * 0.095, 0.86, 0.31, 0.066, sx * -0.12);
      b.cyl(0.022, 0.022, 0.2, BEAK, sx * 0.1, 0.12, 0, 0, 0, 0, { seg: 5 }).sph(0.08, BEAK, sx * 0.1, 0.025, 0.05, 1, 0.3, 1.4, { seg: 6 });
    }
    b.cone(0.078, 0.28, BEAK, 0, 0.77, 0.45, PI / 2 + 0.12, 0, 0, { seg: 8 }).sph(0.03, 0xd8362b, 0, 0.715, 0.49, 1, 1, 1, { seg: 5 });
    if (o.chip) b.box(0.42, 0.06, 0.06, 0xffd873, 0, 0.75, 0.52, 0, 0.15, 0.1);
    if (o.hat === 'souwester') b.dome(0.23, 0xffc928, 0, 0.9, 0.13, -0.1, 0, 0, 1, 0.85, 1, { seg: 10 }).cyl(0.34, 0.36, 0.035, 0xf2b200, 0, 0.91, 0.08, -0.16, 0, 0, { seg: 12 });
    else if (o.hat === 'turban') { for (let i = 0; i < 3; i++) b.tor(0.18 - i * 0.03, 0.065, i % 2 ? 0xffffff : 0x8a4fd0, 0, 0.95 + i * 0.07, 0.13, PI / 2 + 0.15, 0.2 * (i - 1), 0, { seg: 10 }); b.sph(0.055, 0x58e6ff, 0, 1.0, 0.31, 1, 1.2, 0.6, { seg: 6, glow: true, grad: 1 }).cone(0.04, 0.22, 0xff7ab8, 0, 1.16, 0.26, 0.1, 0, 0, { seg: 5 }); }
    else if (o.hat === 'cap') b.cyl(0.24, 0.19, 0.1, 0xffffff, 0, 1.0, 0.13, 0.1, 0, 0, { seg: 12 }).cyl(0.2, 0.2, 0.05, 0x22365c, 0, 0.95, 0.13, 0.1, 0, 0, { seg: 12 }).box(0.24, 0.02, 0.12, INK, 0, 0.93, 0.34, 0.25, 0, 0);
  }, s);
}
// A row of rounded scallops hanging along x, like the edge of a shop blind.
export function scallopsInto(b, x0, x1, n, y, z, c1, c2, r, d = 0.04) {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) b.cyl(r || w * 0.5, r || w * 0.5, d, i % 2 ? c1 : c2, x0 + w * (i + 0.5), y, z, PI / 2, 0, 0, { seg: 8, grad: 1 });
}
// A round canopy with coloured panels and a scalloped edge, like a parasol; (x, y, z) is the middle of its rim.
export function canopyInto(b, r, h, x, y, z, c1, c2, n = 12, drop = 0.1) {
  const g = new THREE.ConeGeometry(r, h, n, 1, true).toNonIndexed();
  b.add(g, (px, py, pz, i) => (Math.floor(i / 6) % 2 ? c1 : c2), x, y + h / 2, z, 0, 0, 0, 1, 1, 1, { grad: 0.9 });
  const und = new THREE.ConeGeometry(r * 0.98, h * 0.92, n, 1, true).toNonIndexed(), p = und.attributes.position;
  for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, ...a); }
  und.deleteAttribute('normal'); und.computeVertexNormals();
  b.add(und, (px, py, pz, i) => (Math.floor(i / 6) % 2 ? c1 : c2), x, y + h / 2 - 0.03, z, 0, 0, 0, 1, 1, 1, { grad: 0.75 });
  const cr = r * Math.cos(PI / n), sw = r * Math.sin(PI / n);
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * PI * 2; b.add(new THREE.CylinderGeometry(sw, sw, 0.035, 10), i % 2 ? c1 : c2, x + Math.sin(a) * cr, y, z + Math.cos(a) * cr, PI / 2, 0, -a, 1, 1, drop / sw, { grad: 1 }); }
}
// A straight square bar from p to q, t thick.
export function barInto(b, p, q, t, col, o = { sharp: true }) {
  const v = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), len = v.length(), g = new THREE.BoxGeometry(t, len, t);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.divideScalar(len)));
  return b.add(g, col, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 0, 0, 0, 1, 1, 1, o);
}
// A clinker-built boat's hull, L long and W wide, keel on y = 0 and its bow toward +z: strakes lapped like tiles, a bow that sweeps up, a flat
// transom at the back. col(k, n) gives each strake's colour, counting up from the keel. H: height amidships. Returns the height of the rail at t (-1 stern to 1 bow).
export function hullInto(b, x, y, z, L, W, H, col, ry = 0, rail = C.woodDark, deckCol = 0xc99a63) {
  const N = 12, K = 6, sheer = (t) => H * (1 + 0.42 * Math.max(0, t) ** 2 + 0.08 * t * t), half = (t) => (W / 2) * (t > 0 ? Math.sqrt(Math.max(0, 1 - t ** 2.3)) : 1 - 0.28 * t * t), keel = (t) => H * 0.5 * Math.max(0, (t - 0.55) / 0.45) ** 2;
  const pt = (t, k, sx, lap = 0) => { const u = k / K, w = half(t) * (0.12 + 0.88 * Math.sin(u * PI / 2) ** 0.75) + (half(t) > 0.02 ? lap : 0); return [sx * w, keel(t) + (sheer(t) - keel(t)) * u, t * L / 2]; };
  b.at(x, y, z, ry, () => {
    for (let k = 0; k < K; k++) {
      const tris = [];
      for (let i = 0; i < N; i++) {
        const t0 = -1 + (i * 2) / N, t1 = -1 + ((i + 1) * 2) / N;
        const Q = (sx) => { const a = pt(t0, k, sx, 0.035), c = pt(t1, k, sx, 0.035), d = pt(t1, k + 1, sx), e = pt(t0, k + 1, sx); return sx > 0 ? [[a, e, d], [a, d, c]] : [[a, d, e], [a, c, d]]; };
        tris.push(...Q(1), ...Q(-1));
      }
      const a = pt(-1, k, -1, 0.035), c = pt(-1, k, 1, 0.035), d = pt(-1, k + 1, 1), e = pt(-1, k + 1, -1); tris.push([a, d, c], [a, e, d]);
      b.flat(tris, col(k, K), 0, 0, 0, 0, 0, 0, { grad: 0.94 });
    }
    const deck = [];
    for (let i = 0; i < N; i++) { const t0 = -1 + (i * 2) / N, t1 = -1 + ((i + 1) * 2) / N, y0 = sheer(t0) - 0.16, y1 = sheer(t1) - 0.16, p = [[-half(t0), y0, t0 * L / 2], [half(t0), y0, t0 * L / 2], [half(t1), y1, t1 * L / 2], [-half(t1), y1, t1 * L / 2]]; deck.push([p[0], p[2], p[1]], [p[0], p[3], p[2]]); }
    b.flat(deck, deckCol);
    for (const sx of [-1, 1]) for (let i = 0; i < N; i++) {
      barInto(b, pt(-1 + (i * 2) / N, K, sx), pt(-1 + ((i + 1) * 2) / N, K, sx), 0.1 * Math.max(1, W / 3), rail);
    }
    b.box(half(-1) * 2, 0.1, 0.12, rail, 0, sheer(-1), -L / 2);
    b.box(0.1, sheer(1) - keel(1) + 0.2, 0.14, rail, 0, (sheer(1) + keel(1)) / 2 + 0.08, L / 2 + 0.02);
  });
  return (t) => y + sheer(t);
}
// A lobster facing +z, flat on its tummy, about 1.5 across the claws at s = 1.
export function lobsterInto(b, x, y, z, s = 1, ry = 0, up = 0) {
  const R = 0xe23b2a, D = 0xa82418, L = 0xff7a55;
  b.at(x, y, z, ry, () => {
    b.sph(0.26, R, 0, 0.36, 0.14, 1, 0.85, 1.35, { seg: 10 });
    for (let i = 0; i < 4; i++) b.sph(0.22 - i * 0.028, i % 2 ? L : R, 0, 0.34 - i * 0.045, -0.2 - i * 0.17, 1, 0.75, 0.62, { seg: 9 });
    for (let k = -1; k <= 1; k++) b.sph(0.13, D, k * 0.14, 0.14, -0.86 + Math.abs(k) * 0.05, 0.75, 0.25, 1.1, { seg: 7 });
    for (const sx of [-1, 1]) {
      b.cyl(0.03, 0.03, 0.14, D, sx * 0.12, 0.6, 0.36, 0, 0, 0, { seg: 5 }); eyeInto(b, sx * 0.12, 0.7, 0.36, 0.075, sx * -0.1);
      b.cap(0.075, 0.26, R, sx * 0.36, 0.4 + up * 0.12, 0.42, 0.5 - up, 0, sx * -1.0);
      b.sph(0.18, R, sx * 0.58, 0.52 + up * 0.34, 0.56, 0.85, 1.3, 0.7, { seg: 9 }).cone(0.1, 0.3, L, sx * 0.5, 0.78 + up * 0.34, 0.56, 0, 0, sx * 0.25, { seg: 7 }).cone(0.07, 0.26, R, sx * 0.67, 0.75 + up * 0.34, 0.56, 0, 0, sx * -0.35, { seg: 7 });
      for (let i = 0; i < 3; i++) b.cap(0.032, 0.26, D, sx * 0.34, 0.2, 0.2 - i * 0.17, 0, 0, sx * -0.75);
      b.cyl(0.008, 0.016, 0.7, D, sx * 0.24, 0.74, 0.62, 0.9, 0, sx * -0.45, { seg: 4 });
    }
    b.tor(0.08, 0.014, INK, 0, 0.42, 0.475, 0.2, 0, PI, { arc: PI, seg: 7 });
  }, s);
}
// A puffin standing at (x, y, z), looking along +z; about 0.75 m high at s = 1.
export function puffinInto(b, x, y, z, s = 1, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.sph(0.23, 0x23272f, 0, 0.34, -0.03, 1, 1.25, 0.95, { seg: 9 }).sph(0.2, 0xffffff, 0, 0.32, 0.06, 0.95, 1.2, 0.9, { seg: 9 }).sph(0.18, 0x23272f, 0, 0.66, 0, 1, 1, 1, { seg: 9 });
    for (const sx of [-1, 1]) { b.sph(0.12, 0xffffff, sx * 0.075, 0.66, 0.08, 0.8, 0.95, 0.9, { seg: 7 }).sph(0.032, INK, sx * 0.085, 0.7, 0.185, 1, 1, 0.6, { seg: 5, grad: 1 }).sph(0.1, 0x2c313b, sx * 0.22, 0.36, -0.02, 0.4, 1.7, 1, { seg: 7 }).sph(0.07, 0xff7a2a, sx * 0.09, 0.03, 0.08, 1, 0.35, 1.4, { seg: 6 }); }
    b.sph(0.1, 0x4a6fa8, 0, 0.635, 0.18, 0.62, 1.05, 0.9, { seg: 8 }).sph(0.1, 0xffd23f, 0, 0.63, 0.215, 0.58, 0.98, 0.9, { seg: 8 }).sph(0.105, 0xff5a2a, 0, 0.615, 0.265, 0.52, 0.85, 1.05, { seg: 8 });
  }, s);
}

const DEF = {};
// Obstacles are seen close up, so their round parts get more sides than the scenery's (see Builder.sg in kit.js).
const OB_DETAIL = 1.4;
function def(name, kind, w, h, d, fn, o = {}) { DEF[name] = { name, kind, w, h, d, fn, ...o }; }
// Pixel Land's pieces keep square edges (see squareEdges in kit.js); they are listed after their definitions

// ---------- low obstacles ----------
def('crate', 'low', 1.35, 0.92, 1.1, (b) => {
  b.at(0, 0, 0, 0.14, () => {
    crateInto(b, 1.25, 0.86, 1.0, 0xcf9c60, 0x7a5434);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0.09, 0.79]) b.box(0.2, 0.17, 0.035, 0x5b6a78, sx * 0.555, y, sz * 0.545).box(0.035, 0.17, 0.2, 0x5b6a78, sx * 0.665, y, sz * 0.43);      // iron corners
    b.cyl(0.21, 0.21, 0.03, 0xfff3d6, 0, 0.45, 0.535, PI / 2, 0, 0, { seg: 16, grad: 1 }).tor(0.17, 0.018, 0xe5383b, 0, 0.45, 0.555, 0, 0, 0, { seg: 14 });       // a stencilled anchor
    b.box(0.03, 0.2, 0.02, 0x22365c, 0, 0.45, 0.56).box(0.11, 0.028, 0.02, 0x22365c, 0, 0.51, 0.56).tor(0.075, 0.016, 0x22365c, 0, 0.42, 0.56, 0, 0, PI, { arc: PI, seg: 8 });
  });
  b.at(0.1, 0.87, 0.05, 0, () => { for (let i = 0; i < 2; i++) b.tor(0.27 - i * 0.02, 0.045, C.rope, 0, 0.03 + i * 0.06, 0, PI / 2, 0, 0, { seg: 12 }); b.cap(0.04, 0.4, C.rope, 0.28, 0.0, 0.22, 0, 0.5, PI / 2 - 0.1); });
});
def('pots', 'low', 1.5, 0.85, 1.0, (b) => {
  b.at(-0.36, 0, 0, 0.1, () => lobsterPotInto(b)); b.at(0.36, 0, 0, -0.08, () => lobsterPotInto(b));
  b.at(0.02, 0.36, -0.06, 0.12, () => lobsterPotInto(b));
  for (const [x, y] of [[-0.4, 0.2], [0.33, 0.2]]) { b.sph(0.1, 0xe23b2a, x, y, 0.4, 1, 0.8, 0.6, { seg: 8 }); for (const sx of [-1, 1]) { eyeInto(b, x + sx * 0.055, y + 0.09, 0.43, 0.045); b.sph(0.06, 0xe23b2a, x + sx * 0.15, y - 0.03, 0.46, 0.9, 1.2, 0.7, { seg: 7 }); } }      // somebody is home
  b.sph(0.17, C.orange, 0.64, 0.17, 0.44).cyl(0.172, 0.172, 0.07, C.white, 0.64, 0.17, 0.44, 0, 0, 0, { seg: 12 }).cyl(0.02, 0.02, 0.18, C.black, 0.64, 0.38, 0.44);
  b.tor(0.08, 0.02, C.rope, 0.64, 0.31, 0.44, PI / 2, 0, 0, { seg: 8 });
});
def('barrier', 'low', 2.0, 1.0, 0.55, (b) => {
  const stripe = (x) => (Math.floor((x + 10) / 0.24) % 2 ? C.red : C.white);
  for (const sx of [-1, 1]) {
    b.box(0.07, 1.02, 0.07, C.yellow, sx * 0.8, 0.47, 0.17, -0.34, 0, 0).box(0.07, 1.02, 0.07, C.yellow, sx * 0.8, 0.47, -0.17, 0.34, 0, 0);
    b.box(0.07, 0.06, 0.36, C.yellow, sx * 0.8, 0.3, 0);
  }
  b.add(new THREE.BoxGeometry(1.94, 0.24, 0.05, 16, 1, 1), stripe, 0, 0.8, 0.045, -0.05, 0, 0, 1, 1, 1, { grad: 1 });
  b.add(new THREE.BoxGeometry(1.94, 0.16, 0.05, 16, 1, 1), stripe, 0.12, 0.45, 0.12, -0.2, 0, 0, 1, 1, 1, { grad: 1 });
  for (const sx of [-1, 1]) {
    b.cyl(0.06, 0.07, 0.07, C.iron, sx * 0.8, 0.98, 0);
    b.sph(0.075, 0xffb300, sx * 0.8, 1.06, 0, 1, 1, 1, { glow: true, grad: 1 });
  }
});
def('bollard', 'low', 1.35, 0.78, 1.0, (b) => {
  b.cyl(0.3, 0.33, 0.09, C.iron, -0.28, 0.045, 0).cyl(0.19, 0.22, 0.5, C.iron, -0.28, 0.33, 0);
  b.sph(0.3, C.iron, -0.28, 0.62, 0, 1, 0.5, 1).cyl(0.31, 0.31, 0.05, C.yellow, -0.28, 0.5, 0);
  for (let i = 0; i < 3; i++) b.tor(0.225, 0.04, C.rope, -0.28, 0.15 + i * 0.075, 0, PI / 2, 0, 0, { seg: 12 });
  for (let i = 0; i < 5; i++) b.tor(0.32 - (i % 2) * 0.03, 0.045, C.rope, 0.36, 0.05 + i * 0.075, 0.05, PI / 2, 0, 0, { seg: 12 });
  b.cyl(0.04, 0.04, 0.5, C.rope, 0.05, 0.3, 0.05, 0, 0, 1.0);
  b.at(0.3, 0, -0.38, 0.5, () => { b.box(0.3, 0.3, 0.2, C.steel, 0, 0.15, 0); b.tor(0.12, 0.03, C.steel, 0, 0.36, 0, 0, 0, 0, { seg: 8 }); }); // cleat block
});
def('deckchair', 'low', 1.35, 0.95, 1.15, (b) => {
  // a deckchair with a proper sagging seat, and a sunhat left on it
  const F = 0xd9a662, stripes = [0x18a7a0, 0xfff6e0, 0xff7a66, 0xfff6e0];
  b.at(-0.1, 0, 0, 0.2, () => {
    for (const sx of [-1, 1]) {
      b.box(0.065, 0.07, 1.25, F, sx * 0.4, 0.48, 0.02, 0.72, 0, 0).box(0.065, 0.07, 1.05, F, sx * 0.34, 0.34, 0.1, -0.62, 0, 0).box(0.065, 0.07, 0.75, F, sx * 0.45, 0.24, -0.25, 0.5, 0, 0);
      b.box(0.1, 0.05, 0.6, F, sx * 0.44, 0.6, 0.06);
      b.sph(0.03, C.steel, sx * 0.45, 0.46, 0.04, 0.5, 1, 1, { seg: 6 });
    }
    b.cyl(0.04, 0.04, 0.9, F, 0, 0.9, -0.42, 0, 0, PI / 2, { seg: 8 }).cyl(0.04, 0.04, 0.8, F, 0, 0.12, 0.46, 0, 0, PI / 2, { seg: 8 }).cyl(0.04, 0.04, 0.8, F, 0, 0.62, 0.44, 0, 0, PI / 2, { seg: 8 });
    const P = [[0.9, -0.45], [0.6, -0.3], [0.38, -0.1], [0.3, 0.12], [0.4, 0.32], [0.63, 0.46]];      // the sling
    for (let i = 0; i < P.length - 1; i++) { const [y0, z0] = P[i], [y1, z1] = P[i + 1], a = Math.atan2(y1 - y0, z1 - z0), len = Math.hypot(y1 - y0, z1 - z0) + 0.02; for (let k = 0; k < 7; k++) b.box(0.0985, 0.025, len, stripes[k % 4], -0.297 + k * 0.099, (y0 + y1) / 2, (z0 + z1) / 2, -a, 0, 0, { grad: 1, sharp: true }); }
    b.cyl(0.24, 0.26, 0.03, 0xffe9b0, 0.03, 0.42, 0.06, 0.25, 0, 0.1, { seg: 14 }).dome(0.14, 0xffe9b0, 0.03, 0.43, 0.05, 0.25, 0, 0.1, 1, 1, 1, { seg: 10 }).cyl(0.147, 0.15, 0.05, 0xe5383b, 0.03, 0.46, 0.055, 0.25, 0, 0.1, { seg: 12 });
  });
  b.cyl(0.19, 0.14, 0.3, 0xffc928, 0.52, 0.15, 0.4, 0, 0, 0, { seg: 12 }).cyl(0.2, 0.2, 0.04, 0xff9a3c, 0.52, 0.29, 0.4, 0, 0, 0, { seg: 12 }).tor(0.17, 0.018, C.white, 0.52, 0.32, 0.4, -0.5, 0, 0, { arc: PI, seg: 8 });
  b.sph(0.17, SAND, 0.52, 0.28, 0.4, 1, 0.5, 1, { seg: 8 }).cyl(0.025, 0.025, 0.5, C.red, 0.57, 0.46, 0.34, -0.2, 0, -0.2, { seg: 6 }).cyl(0.025, 0.025, 0.16, C.red, 0.62, 0.7, 0.29, 0, 0, PI / 2 - 0.2, { seg: 6 });
});
def('fishbox', 'low', 1.45, 0.82, 1.0, (b) => {
  const FISH = [0x9fb8cc, 0x7fa0bb, 0xffb08a];
  const fish = (x, y, z, ry, c) => b.at(x, y, z, ry, () => { b.sph(0.085, c, 0, 0, 0, 0.75, 0.8, 2.6, { seg: 8 }).sph(0.07, 0xf4f8fa, 0, -0.03, 0.02, 0.7, 0.6, 2.4, { seg: 6 }).prism(0.2, 0.16, 0.03, c, 0, -0.02, -0.25); for (const sx of [-1, 1]) b.sph(0.022, INK, sx * 0.055, 0.02, 0.15, 1, 1, 1, { seg: 5, grad: 1 }); });
  b.at(-0.36, 0, 0.05, 0.08, () => fishBoxInto(b, 0x2f7fe0)); b.at(-0.36, 0.28, 0.05, -0.1, () => fishBoxInto(b, C.teal));
  b.at(0.36, 0, -0.03, -0.06, () => fishBoxInto(b, C.coral)); b.at(0.36, 0.28, -0.03, 0.12, () => fishBoxInto(b, C.orange));
  b.at(0.02, 0.55, 0, 0.1, () => { b.box(0.86, 0.17, 0.56, 0x2f7fe0, 0, 0.085, 0).box(0.92, 0.05, 0.62, 0x5aa0ee, 0, 0.16, 0).box(0.78, 0.03, 0.48, 0xeefaff, 0, 0.19, 0); });
  for (let i = 0; i < 4; i++) fish(-0.27 + i * 0.18, 0.79 + (i % 2) * 0.03, 0.03, 0.25 - i * 0.12, FISH[i % 3]);
  for (let i = 0; i < 9; i++) b.box(0.07, 0.06, 0.07, 0xd8f4ff, -0.35 + i * 0.09, 0.76, 0.22 - (i % 3) * 0.21, i, i, 0, { sharp: true, grad: 1 });
});

// ---------- tall obstacles ----------
def('cart', 'tall', 1.55, 3.0, 1.9, (b) => {
  // an ice-cream tricycle: a round-shouldered painted box, a wafer-brown counter, tubs under the glass, a scalloped parasol and one enormous cornet
  const P = 0xff8fbf, D = 0xe8508f, W = 0xfff8ec, M = 0x9fe6d2;
  b.box(1.36, 0.9, 1.5, P, 0, 0.98, 0).box(1.4, 0.14, 1.54, D, 0, 0.55, 0).box(1.5, 0.12, 1.66, W, 0, 1.47, 0);
  for (let i = 0; i < 7; i++) if (i % 2 === 0) b.box(0.19, 0.76, 1.54, W, -0.585 + i * 0.195, 1.02, 0, 0, 0, 0, { sharp: true });
  scallopsInto(b, -0.75, 0.75, 8, 1.41, 0.82, D, W, 0.1, 0.05);
  b.cyl(0.34, 0.34, 0.05, W, 0, 1.0, 0.78, PI / 2, 0, 0, { seg: 18, grad: 1 }).tor(0.33, 0.035, BRASS, 0, 1.0, 0.8, 0, 0, 0, { seg: 18 });       // badge: a cornet
  b.cone(0.11, 0.26, 0xe0a050, 0, 0.9, 0.82, PI, 0, 0, { seg: 8 }).sph(0.12, D, 0, 1.07, 0.82, 1, 1, 0.6, { seg: 8 }).sph(0.08, W, 0, 1.18, 0.82, 1, 1, 0.6, { seg: 8 });
  for (const sx of [-1, 1]) {
    b.tor(0.36, 0.05, C.rubber, sx * 0.76, 0.41, 0.12, 0, PI / 2, 0, { seg: 18 }).tor(0.29, 0.02, W, sx * 0.76, 0.41, 0.12, 0, PI / 2, 0, { seg: 16 }).sph(0.08, BRASS, sx * 0.78, 0.41, 0.12, 0.8, 1, 1, { seg: 8 });
    for (let i = 0; i < 4; i++) b.box(0.025, 0.62, 0.03, W, sx * 0.76, 0.41, 0.12, i * PI / 4, 0, 0, { sharp: true });
    b.dome(0.44, D, sx * 0.76, 0.43, 0.12, 0, 0, 0, 0.18, 1, 1, { seg: 12 });
  }
  for (let i = 0; i < 4; i++) b.cyl(0.16, 0.14, 0.1, W, -0.48 + i * 0.32, 1.56, 0.42, 0, 0, 0, { seg: 10 }).sph(0.15, [D, 0xfff2c4, M, 0x8a5a3c][i], -0.48 + i * 0.32, 1.6, 0.42, 1, 0.75, 1, { seg: 9 });
  b.box(1.42, 0.3, 0.03, 0xbfeaf5, 0, 1.68, 0.76, -0.12, 0, 0).box(1.46, 0.05, 0.08, BRASS, 0, 1.84, 0.74);
  b.cyl(0.045, 0.045, 1.3, W, 0, 2.1, -0.25);
  canopyInto(b, 1.04, 0.5, 0, 2.42, -0.2, D, W, 12, 0.11);
  b.sph(0.09, BRASS, 0, 2.95, -0.2);
  b.at(0.5, 1.53, 0.0, 0, () => { b.cone(0.17, 0.5, 0xe0a050, 0, 0.25, 0, PI, 0, 0, { seg: 10 }).tor(0.165, 0.035, 0xc98438, 0, 0.5, 0, PI / 2, 0, 0, { seg: 10 }); });
  b.sph(0.2, 0xfff6e0, 0.5, 2.1, 0.0, 1, 0.8, 1, { seg: 10 }).sph(0.14, 0xfff6e0, 0.5, 2.24, 0.0, 1, 0.8, 1, { seg: 8 }).cyl(0.03, 0.03, 0.32, 0x6b3a22, 0.58, 2.3, 0.02, 0, 0, -0.5, { seg: 6 });
  b.tor(0.3, 0.035, C.steel, 0, 1.25, -0.98, 0, 0, 0, { arc: PI, seg: 10 });
  b.sph(0.1, BRASS, -0.52, 1.6, 0.02, 1, 0.9, 1, { seg: 8 }).cyl(0.13, 0.13, 0.03, BRASS_D, -0.52, 1.55, 0.02, 0, 0, 0, { seg: 10 });      // the bell
}, { cols: 1 });
def('stack', 'tall', 1.65, 2.9, 1.65, (b) => {
  b.at(0, 0, 0, 0.06, () => crateInto(b, 1.55, 1.25, 1.55, 0xc9935a, 0x74502f));
  b.at(0.05, 1.26, -0.03, -0.16, () => crateInto(b, 1.2, 0.92, 1.2, 0xe2b77c, 0xa06f40));
  // a tarpaulin thrown over the top one, with a wavy hem and ropes
  const T = 0x2f9a86, T2 = 0x257a6c;
  b.at(0.05, 2.0, -0.03, -0.16, () => {
    b.box(1.36, 0.2, 1.36, T, 0, 0.13, 0).dome(0.62, T, 0, 0.18, 0, 0, 0, 0, 1, 0.3, 1, { seg: 12 });
    for (let s = 0; s < 4; s++) b.at(0, 0, 0, s * PI / 2, () => { for (let i = 0; i < 5; i++) b.cone(0.19, 0.3 + (i % 2) * 0.12, i % 2 ? T : T2, -0.54 + i * 0.27, -0.02 - (i % 2) * 0.05, 0.62, PI, 0, 0, { seg: 6 }); });
    for (const a of [0, PI / 2]) b.box(0.05, 0.05, 1.44, C.rope, 0, 0.24, 0, 0, a, 0);
  });
  b.cyl(0.36, 0.36, 0.04, 0xfff3d6, 0, 0.62, 0.8, PI / 2, 0, 0, { seg: 18, grad: 1 }).tor(0.33, 0.03, 0x2f6fd0, 0, 0.62, 0.82, 0, 0, 0, { seg: 18 });
  b.sph(0.13, 0x2f6fd0, -0.03, 0.62, 0.82, 1.6, 0.85, 0.3, { seg: 10 }).cone(0.12, 0.17, 0x2f6fd0, 0.2, 0.62, 0.82, 0, 0, PI / 2, { seg: 4 }).sph(0.025, 0xffffff, -0.14, 0.65, 0.86, 1, 1, 1, { seg: 5, grad: 1 });      // fish mark
  seagullInto(b, 0.02, 2.32, 0.1, 0.62, 0.25);
});
function hutDef(name, col, style = 0) {
  def(name, 'tall', 1.85, 3.15, 1.9, (b) => {
    // a beach hut: real boards, a shingled roof with a cut-out edge, a stable door ajar on a lit little room, and seaside clutter on the step
    const W = 0xfffaf0, dk = new THREE.Color(col).multiplyScalar(0.72).getHex(), lit = style === 2;
    b.box(1.9, 0.14, 1.95, 0x9a7048, 0, 0.07, 0).box(0.9, 0.1, 0.22, 0xb98a5a, -0.3, 0.05, 1.02);
    if (style === 1) for (let i = 0; i < 10; i++) b.box(1.7, 0.205, 1.7, i % 2 ? col : W, 0, 0.24 + i * 0.21, 0);                 // striped along
    else { b.box(1.62, 2.1, 1.62, W, 0, 1.19, 0); for (let i = 0; i < 9; i++) for (const sz of [-1, 1]) b.box(0.18, 2.1, 0.06, i % 2 ? col : W, -0.752 + i * 0.188, 1.19, sz * 0.83).box(0.06, 2.1, 0.18, i % 2 ? W : col, sz * 0.83, 1.19, -0.752 + i * 0.188); }      // or up and down
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.13, 2.12, 0.13, W, sx * 0.83, 1.19, sz * 0.83);
    b.prism(1.72, 0.72, 1.66, style === 1 ? W : col, 0, 2.22, 0);
    for (const sx of [-1, 1]) {
      for (let r = 0; r < 4; r++) b.box(0.42, 0.06, 2.02, r % 2 ? col : dk, sx * (0.92 - r * 0.245), 2.29 + r * 0.2, 0, 0, 0, sx * -0.7);
      for (let i = 0; i < 6; i++) b.cyl(0.095, 0.095, 0.05, W, sx * (0.96 - i * 0.17), 2.2 + i * 0.14, 1.01, PI / 2, 0, 0, { seg: 8, grad: 1 });
    }
    b.cyl(0.06, 0.06, 2.06, W, 0, 3.05, 0, PI / 2, 0, 0, { seg: 8 });
    // door: open at the top, somebody's kettle on inside
    b.box(0.76, 1.7, 0.06, W, -0.3, 1.05, 0.85).box(0.62, 0.78, 0.05, lit ? 0xffd98a : 0x5a4a5e, -0.3, 1.44, 0.87, 0, 0, 0, lit ? { glow: true, grad: 0.7 } : { grad: 0.8 }).box(0.62, 0.76, 0.09, dk, -0.3, 0.6, 0.88);
    b.box(0.72, 0.07, 0.2, W, -0.3, 1.02, 0.94).cyl(0.09, 0.11, 0.17, 0xffffff, -0.16, 1.14, 0.95, 0, 0, 0, { seg: 9 }).tor(0.05, 0.015, 0xffffff, -0.05, 1.14, 0.95, 0, 0, 0, { seg: 7 }).cyl(0.1, 0.1, 0.03, style === 1 ? 0x2f6fd0 : 0xe5383b, -0.16, 1.15, 0.95, 0, 0, 0, { seg: 9 });
    for (const s of [-1, 1]) b.box(0.62, 0.06, 0.03, W, -0.3, 0.6, 0.93, 0, 0, s * 0.85);
    // round window with a flower box
    b.cyl(0.27, 0.27, 0.07, W, 0.46, 1.5, 0.86, PI / 2, 0, 0, { seg: 16 }).cyl(0.2, 0.2, 0.03, lit ? 0xffe9a8 : 0x86d3ea, 0.46, 1.5, 0.9, PI / 2, 0, 0, lit ? { seg: 14, glow: true, grad: 0.9 } : { seg: 14, grad: 1 }).box(0.03, 0.4, 0.02, W, 0.46, 1.5, 0.92).box(0.4, 0.03, 0.02, W, 0.46, 1.5, 0.92);
    b.box(0.58, 0.16, 0.2, dk, 0.46, 1.06, 0.95);
    for (let i = 0; i < 5; i++) b.sph(0.085, [0xff5a8a, 0xffd23f, 0xffffff][i % 3], 0.26 + i * 0.1, 1.19 + (i % 2) * 0.05, 0.97, 1, 1, 1, { seg: 6 });
    b.tor(0.2, 0.065, C.red, 0, 2.52, 0.88, 0, 0, 0, { seg: 14 });
    for (let a = 0; a < 4; a++) b.box(0.09, 0.15, 0.05, W, Math.cos(a * PI / 2 + 0.78) * 0.2, 2.52 + Math.sin(a * PI / 2 + 0.78) * 0.2, 0.9, 0, 0, a * PI / 2 + 0.78);
    // bucket and spade, or a bodyboard, by the door
    if (style === 1) b.box(0.42, 1.0, 0.06, 0xffc928, 0.52, 0.55, 0.98, -0.16, 0, 0.08).cyl(0.21, 0.21, 0.06, 0xffc928, 0.48, 1.05, 0.9, PI / 2 - 0.16, 0, 0, { seg: 12 }).box(0.44, 0.1, 0.065, 0x2f6fd0, 0.52, 0.62, 0.975, -0.16, 0, 0.08);
    else b.cyl(0.17, 0.13, 0.26, 0xffc928, 0.42, 0.27, 0.92, 0, 0, 0, { seg: 10 }).cyl(0.022, 0.022, 0.62, 0xe5383b, 0.68, 0.45, 0.93, -0.15, 0, -0.1, { seg: 6 }).box(0.17, 0.24, 0.04, 0xe5383b, 0.65, 0.24, 0.96, -0.15, 0, -0.1);
    if (lit) for (let i = 0; i < 11; i++) { const t = (i / 10) * 2 - 1; b.sph(0.07, [0xffe27a, 0xff8ab0, 0x8ff0ff][i % 3], t * 0.94, 3.08 - Math.abs(t) * 0.8, 1.06, 1, 1, 1, { seg: 6, glow: true, grad: 1 }); }
  });
}
hutDef('hutA', 0x1fb5ac); hutDef('hutB', 0xff7a5c, 1);
def('boat', 'tall', 1.8, 3.3, 4.6, (b) => {
  // a clinker fishing boat up on its cradle, bow toward the runner, with a gull for a skipper
  const top = hullInto(b, 0, 0.42, -0.02, 4.4, 1.72, 1.1, (k) => [0xc8402f, 0xc8402f, 0xfff6e6, 0x1f8fb5, 0x2aa7cf, 0xfff6e6][k], 0, 0x8a5a34);
  for (const sx of [-1, 1]) { b.cyl(0.15, 0.15, 0.04, 0xffffff, sx * 0.47, 1.62, 1.52, 0, 0, PI / 2 - sx * 0.0, { seg: 14, grad: 1 }).cyl(0.08, 0.08, 0.06, INK, sx * 0.485, 1.62, 1.55, 0, 0, PI / 2, { seg: 10, grad: 1 }); }       // eyes painted on the bows, for luck
  b.box(1.1, 0.95, 1.25, 0xfffaf0, 0, 1.92, -0.35).box(1.14, 0.2, 1.3, 0xe5383b, 0, 1.55, -0.35).box(1.32, 0.12, 1.56, 0x1f8fb5, 0, 2.44, -0.33);
  for (const sx of [-1, 1]) { b.box(0.38, 0.38, 0.04, 0x35576e, sx * 0.26, 2.1, 0.285).box(0.44, 0.05, 0.08, 0xffffff, sx * 0.26, 1.89, 0.29); b.box(0.04, 0.38, 0.42, 0x35576e, sx * 0.555, 2.1, -0.05).box(0.04, 0.38, 0.42, 0x35576e, sx * 0.555, 2.1, -0.62); b.tor(0.2, 0.07, C.orange, sx * 0.62, 1.78, -0.35, 0, PI / 2, 0, { seg: 12 }); }
  b.cyl(0.045, 0.05, 0.85, 0xd9a662, 0.34, 2.85, -0.7, 0, 0, 0, { seg: 8 }).sph(0.08, 0xff5a4a, 0.34, 3.28, -0.7, 1, 1, 1, { glow: true, grad: 1, seg: 8 }).flat([[[0.34, 3.18, -0.7], [0.34, 2.9, -0.7], [0.34, 3.04, -1.15]], [[0.34, 3.18, -0.7], [0.34, 3.04, -1.15], [0.34, 2.9, -0.7]]], 0xffc928);
  seagullInto(b, -0.12, 2.5, 0.05, 0.68, 0.1, { hat: 'souwester' });
  b.at(0, 1.4, 0.95, 0.15, () => crateInto(b, 0.6, 0.34, 0.5)); for (let i = 0; i < 3; i++) b.sph(0.13, [C.orange, 0xffffff, C.yellow][i], -0.4 + i * 0.4, 1.5, -1.5, 1, 1, 1, { seg: 8 });
  // the cradle
  for (const z of [-1.3, 1.0]) { b.box(1.78, 0.16, 0.24, 0x7a5434, 0, 0.08, z); for (const sx of [-1, 1]) b.box(0.13, 1.15, 0.16, 0xa87444, sx * 0.74, 0.62, z, 0, 0, sx * 0.2); }
  b.box(0.22, 0.2, 3.4, 0x7a5434, 0, 0.26, -0.2);
  for (const sx of [-1, 1]) b.cyl(0.13, 0.13, 0.3, C.rubber, sx * 0.86, 1.18, 0.1, 0, 0, 0, { seg: 10 });      // fenders
});
function containerDef(name, col, kind = 0) {
  def(name, 'tall', 1.95, 2.75, 5.0, (b) => {
    // a shipping container: deep ribs, chunky corner castings, doors with locking bars; each colour has its own joke
    const c = new THREE.Color(col), dk = c.clone().multiplyScalar(0.7).getHex(), lt = c.clone().lerp(new THREE.Color(0xffffff), 0.22).getHex(), W = 0xfff6e6;
    b.box(1.78, 2.5, 4.8, dk, 0, 1.37, 0);
    for (let i = 0; i < 13; i++) for (const sx of [-1, 1]) b.box(0.07, 2.3, 0.22, i % 3 === 1 ? lt : col, sx * 0.905, 1.4, -2.16 + i * 0.36, 0, 0, 0, { sharp: true });
    for (let i = 0; i < 9; i++) b.box(1.72, 0.05, 0.3, i % 2 ? lt : col, 0, 2.63, -2.08 + i * 0.52, 0, 0, 0, { sharp: true, grad: 1 });
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) { b.box(0.16, 2.55, 0.16, col, sx * 0.88, 1.38, sz * 2.4); for (const y of [0.12, 2.63]) b.box(0.24, 0.24, 0.24, 0x4a5560, sx * 0.86, y, sz * 2.38); } b.box(0.12, 0.16, 4.8, col, sx * 0.9, 2.62, 0).box(0.12, 0.18, 4.8, dk, sx * 0.9, 0.12, 0); }
    b.box(1.76, 0.18, 0.16, col, 0, 2.6, 2.42).box(1.76, 0.2, 0.16, dk, 0, 0.12, 2.42);
    for (const sx of [-1, 1]) {
      b.box(0.8, 2.24, 0.07, col, sx * 0.415, 1.37, 2.41);
      for (let r = 0; r < 3; r++) b.box(0.66, 0.58, 0.05, lt, sx * 0.415, 0.67 + r * 0.7, 2.44);
      for (const dx of [0.18, 0.62]) { b.cyl(0.032, 0.032, 2.3, 0xdfe6ec, sx * dx, 1.37, 2.5, 0, 0, 0, { seg: 6 }); for (const y of [0.35, 1.37, 2.4]) b.box(0.12, 0.08, 0.07, 0x4a5560, sx * dx, y, 2.5); }
      b.box(0.3, 0.07, 0.06, 0xdfe6ec, sx * 0.3, 1.15, 2.53, 0, 0, sx * 0.12);
    }
    b.cyl(0.36, 0.36, 0.05, W, -0.0, 1.76, 2.5, PI / 2, 0, 0, { seg: 18, grad: 1 });
    if (kind === 0) { b.sph(0.15, 0x2f7fb6, 0.03, 1.76, 2.53, 1.5, 0.85, 0.2, { seg: 10 }).cone(0.13, 0.18, 0x2f7fb6, -0.23, 1.76, 2.53, 0, 0, -PI / 2, { seg: 4 }).sph(0.028, 0xffffff, 0.15, 1.8, 2.56, 1, 1, 1, { seg: 5, grad: 1 }); seagullInto(b, 0.4, 2.66, 1.9, 0.62, -0.2); }
    else if (kind === 1) {      // an anchor, and a cat asleep on the roof
      b.box(0.06, 0.4, 0.03, 0xc65a3a, 0, 1.76, 2.535).box(0.22, 0.05, 0.03, 0xc65a3a, 0, 1.88, 2.535).tor(0.15, 0.03, 0xc65a3a, 0, 1.72, 2.535, 0, 0, PI, { arc: PI, seg: 10 });
      const G = 0xf0a050; b.sph(0.27, G, -0.3, 2.82, 1.7, 1.35, 0.7, 1, { seg: 10 }).sph(0.18, G, 0.04, 2.86, 1.86, 1, 0.9, 1, { seg: 10 }).cone(0.07, 0.14, G, -0.04, 3.03, 1.86, 0, 0, 0.2, { seg: 4 }).cone(0.07, 0.14, G, 0.13, 3.03, 1.86, 0, 0, -0.2, { seg: 4 }).tor(0.3, 0.06, 0xd98838, -0.3, 2.72, 1.75, PI / 2, 0, 0.5, { arc: PI * 1.1, seg: 10 });
      for (const sx of [-1, 1]) b.tor(0.035, 0.01, INK, 0.04 + sx * 0.07, 2.88, 2.03, 0, 0, PI, { arc: PI, seg: 5 });
    } else {      // an octopus has moved in: it has pushed its arms out over the top of the doors
      const O = 0xff7ab0, O2 = 0xffc2d8;
      b.sph(0.36, O, 0, 2.92, 1.95, 1, 0.95, 0.9, { seg: 12 }); for (const sx of [-1, 1]) { eyeInto(b, sx * 0.14, 2.98, 2.26, 0.105, sx * -0.1); b.sph(0.07, 0xff5a8a, sx * 0.26, 2.84, 2.2, 1, 0.7, 0.5, { seg: 6 }); }
      b.tor(0.07, 0.016, INK, 0, 2.85, 2.29, 0, 0, PI, { arc: PI, seg: 7 });
      for (const [x, l] of [[-0.72, 0.8], [-0.42, 0.45], [0.42, 0.55], [0.74, 0.95]]) { b.cap(0.1, 0.4, O, x, 2.72, 2.2, PI / 2 - 0.15, 0, 0).cap(0.095, l, O, x, 2.6 - l / 2, 2.56).sph(0.1, O, x * 0.94, 2.5 - l, 2.6, 1, 1, 1, { seg: 8 }); for (let k = 0; k < 3; k++) b.sph(0.04, O2, x, 2.45 - k * l * 0.3, 2.65, 1, 1, 0.5, { seg: 5 }); }
      b.tor(0.17, 0.05, 0x3f9a78, 0, 1.76, 2.53, 0, 0, 0, { seg: 12 });
    }
  });
}
containerDef('containerA', 0x2f86c6); containerDef('containerB', 0xd8643c, 1); containerDef('containerC', 0x3fa884, 2);

hutDef('hutC', 0x8f52dc, 2);
// funfair popcorn cart
def('popcorn', 'tall', 1.6, 3.2, 1.8, (b) => {
  const R = 0xe8303a, W = 0xfff4dc, PC = 0xfff3c4;
  // a giant striped carton of popcorn on wheels, brim-full and spilling over
  const box = (y) => 0.6 + (y - 0.45) * 0.13;
  for (let s = 0; s < 4; s++) b.at(0, 0, 0, s * PI / 2, () => { for (let i = 0; i < 6; i++) { const u0 = -1 + i / 3, u1 = u0 + 1 / 3, y0 = 0.45, y1 = 1.95, a = box(y0), c = box(y1); b.flat([[[u0 * a, y0, a], [u1 * a, y0, a], [u1 * c, y1, c]], [[u0 * a, y0, a], [u1 * c, y1, c], [u0 * c, y1, c]]], i % 2 ? W : R, 0, 0, 0, 0, 0, 0, { grad: 0.9 }); b.cyl(0.13, 0.13, 0.05, i % 2 ? W : R, (u0 + 1 / 6) * c, y1, c, PI / 2 - 0.12, 0, 0, { seg: 8, grad: 1 }); } });
  b.sph(0.72, PC, 0, 1.92, 0, 1, 0.55, 1, { seg: 12 });
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 34) * 0.72, y = 1.98 + 0.36 * (1 - (r / 0.75) ** 2) + (i % 3) * 0.03; b.sph(0.11 + (i % 3) * 0.02, i % 4 === 1 ? 0xffd873 : i % 4 === 2 ? 0xffffff : PC, Math.cos(a) * r, y, Math.sin(a) * r, 1, 0.9, 1, { seg: 6 }); }
  for (const [x, z] of [[-0.62, 0.86], [0.5, 0.92], [0.74, 0.6]]) b.sph(0.1, PC, x, 0.09, z, 1, 0.9, 1, { seg: 6 });
  // its face
  for (const sx of [-1, 1]) { eyeInto(b, sx * 0.2, 1.36, 0.75, 0.13, sx * -0.1); b.sph(0.09, 0xff8ab0, sx * 0.4, 1.14, 0.73, 1, 0.7, 0.4, { seg: 7 }); }
  b.tor(0.15, 0.035, INK, 0, 1.16, 0.74, -0.1, 0, PI, { arc: PI, seg: 10 });
  b.box(1.36, 0.14, 1.36, BRASS, 0, 0.42, 0);
  for (const sx of [-1, 1]) { b.tor(0.32, 0.055, C.rubber, sx * 0.72, 0.38, 0, 0, PI / 2, 0, { seg: 16 }).cyl(0.28, 0.28, 0.05, BRASS, sx * 0.72, 0.38, 0, 0, 0, PI / 2, { seg: 14 }).sph(0.09, R, sx * 0.76, 0.38, 0, 0.6, 1, 1, { seg: 8 }); for (const sz of [-1, 1]) b.cyl(0.035, 0.035, 0.9, BRASS, sx * 0.66, 2.35, sz * 0.66, 0, 0, 0, { seg: 6 }); }
  canopyInto(b, 1.1, 0.42, 0, 2.72, 0, R, W, 12, 0.1);
  b.sph(0.09, BRASS, 0, 3.15, 0);
  for (let i = 0; i < 12; i++) b.sph(0.065, i % 2 ? 0xffe27a : 0x8ff0ff, Math.sin(i * PI / 6) * 1.08, 2.76, Math.cos(i * PI / 6) * 1.08, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
});
// storm level: a boulder pile and a beached navigation buoy
def('rock', 'tall', 1.9, 2.9, 1.9, (b) => {
  const g1 = 0x6f7477, g2 = 0x858a8c, g3 = 0x5c6266;
  b.add(new THREE.DodecahedronGeometry(1.0), g1, 0, 0.78, 0, 0.3, 0.5, 0, 0.94, 0.88, 0.9);
  b.add(new THREE.DodecahedronGeometry(0.8), g2, 0.12, 1.72, -0.05, 1.1, 0.2, 0.4, 0.95, 0.9, 0.95);
  b.add(new THREE.DodecahedronGeometry(0.52), g3, -0.18, 2.42, 0.05, 0.4, 1.3, 0.2);
  b.add(new THREE.DodecahedronGeometry(0.42), g3, -0.55, 0.32, 0.55, 2, 1, 0).add(new THREE.DodecahedronGeometry(0.38), g2, 0.6, 0.28, 0.5, 1, 2, 0.5);
  for (let i = 0; i < 6; i++) b.cone(0.06, 0.42 + (i % 3) * 0.12, i % 2 ? 0x3d8b4f : 0x2f6f4a, -0.7 + i * 0.26, 0.2 + (i % 3) * 0.06, 0.82 - (i % 2) * 0.08, (i % 3 - 1) * 0.25, 0, (i % 2 ? 1 : -1) * 0.22, { seg: 5 });
  for (let i = 0; i < 5; i++) b.sph(0.05, 0xe9e2cf, Math.cos(i * 1.9) * 0.6, 0.9 + (i % 3) * 0.3, 0.72 - (i % 2) * 0.1, 1, 1, 0.5, { seg: 6 });   // barnacles
  for (let a = 0; a < 5; a++) b.cap(0.035, 0.16, C.orange, 0.3 + Math.cos(a * 1.257) * 0.12, 1.35 + Math.sin(a * 1.257) * 0.12, 0.72, 0, 0, a * 1.257 + PI / 2);   // starfish
  b.cyl(0.03, 0.03, 1.3, C.steel, 0.72, 0.65, 0.78).flat([[[0.42, 1.3, 0.8], [1.02, 1.3, 0.8], [0.72, 1.85, 0.8]]], C.yellow)
    .box(0.05, 0.22, 0.02, C.black, 0.72, 1.56, 0.815).box(0.05, 0.05, 0.02, C.black, 0.72, 1.39, 0.815);
});
def('buoyBig', 'tall', 1.7, 3.2, 1.7, (b) => {
  // a washed-up navigation buoy, leaning, with a worried face, weed round its middle and its lamp still going
  const R = 0xe63a30, W = 0xfff8ee, D = 0xa8241c;
  b.at(0, 0, 0, 0, () => {
    b.cyl(0.62, 0.5, 0.16, 0x3a434d, 0, 0.08, 0, 0, 0, 0, { seg: 16 }).cyl(0.84, 0.64, 0.5, R, 0, 0.4, 0, 0, 0, 0, { seg: 16 }).cyl(0.85, 0.85, 0.42, W, 0, 0.86, 0, 0, 0, 0, { seg: 16 }).cyl(0.7, 0.84, 0.22, R, 0, 1.18, 0, 0, 0, 0, { seg: 16 }).tor(0.84, 0.06, D, 0, 0.64, 0, PI / 2, 0, 0, { seg: 18 }).tor(0.84, 0.06, D, 0, 1.08, 0, PI / 2, 0, 0, { seg: 18 });
    for (const sx of [-1, 1]) { eyeInto(b, sx * 0.24, 0.94, 0.83, 0.13, sx * -0.12); b.box(0.22, 0.045, 0.05, INK, sx * 0.25, 1.13, 0.84, 0, 0, sx * -0.3); }
    b.tor(0.11, 0.032, INK, 0, 0.66, 0.86, 0, 0, 0, { arc: PI, seg: 9 });
    for (let a = 0; a < 4; a++) { const cx = Math.cos(a * PI / 2 + 0.78), cz = Math.sin(a * PI / 2 + 0.78); b.cyl(0.05, 0.06, 1.35, W, cx * 0.4, 1.9, cz * 0.4, -cz * 0.24, 0, cx * 0.24, { seg: 8 }); }
    b.tor(0.4, 0.04, R, 0, 1.9, 0, PI / 2, 0, 0, { seg: 14 }).dome(0.22, BRASS, 0, 1.55, 0, 0, 0, 0, 1, 1.2, 1, { seg: 12 }).cyl(0.26, 0.26, 0.05, BRASS_D, 0, 1.55, 0, 0, 0, 0, { seg: 12 }).sph(0.07, BRASS_D, 0, 1.47, 0, 1, 1, 1, { seg: 6 });
    b.cyl(0.36, 0.32, 0.1, R, 0, 2.58, 0, 0, 0, 0, { seg: 12 }).cyl(0.2, 0.2, 0.32, 0xffe08a, 0, 2.78, 0, 0, 0, 0, { glow: true, grad: 0.8, seg: 10 }).cone(0.28, 0.24, R, 0, 3.05, 0, 0, 0, 0, { seg: 10 });
    for (let i = 0; i < 3; i++) b.tor(0.23, 0.018, 0x3a434d, 0, 2.68 + i * 0.1, 0, PI / 2, 0, 0, { seg: 10 });
  });
  for (let i = 0; i < 9; i++) { const a = i * 0.7; b.cap(0.05, 0.28 + (i % 3) * 0.13, i % 2 ? 0x4a9a4a : 0x2f7a4a, Math.cos(a) * 0.86, 0.5, Math.sin(a) * 0.86, 0, 0, 0.1); }      // weed
  for (let i = 0; i < 7; i++) b.tor(0.12, 0.035, 0x4a5560, -0.78 + i * 0.2, 0.06 + (i % 2) * 0.04, 0.82 + Math.sin(i) * 0.04, i % 2 ? PI / 2 : 0.3, 0.2, 0, { seg: 8 });       // chain
});

// sandcastle bay: a sandcastle tower and a rack of surfboards
const SAND = 0xedd9a3, SAND_D = 0xd6bd84;
const SAND_LT = 0xf9ecc4, SAND_DD = 0xb8955c;
// A round sandcastle turret standing at (x, y, z): courses pressed into the sand, a flared top with battlements. Returns the height of its top.
export function turretSandInto(b, x, y, z, r, h, o = {}) {
  const n = Math.max(2, Math.round(h / 0.42)), ch = h / n;
  for (let i = 0; i < n; i++) b.cyl(r * (0.97 - (i / n) * 0.12), r * (1.02 - (i / n) * 0.12), ch - 0.03, i % 2 ? SAND : SAND_LT, x, y + ch * (i + 0.5), z, 0, 0, 0, { seg: 12 }).cyl(r * 0.88, r * 0.88, 0.05, SAND_D, x, y + ch * (i + 1) - 0.01, z, 0, 0, 0, { seg: 12, sharp: true });
  b.cyl(r * 1.08, r * 0.86, r * 0.36, SAND, x, y + h + r * 0.14, z, 0, 0, 0, { seg: 14 });
  const m = o.m || 7; for (let i = 0; i < m; i++) { const a = (i / m) * PI * 2; b.box(r * 0.5, r * 0.36, r * 0.26, SAND_LT, x + Math.sin(a) * r * 0.94, y + h + r * 0.46, z + Math.cos(a) * r * 0.94, 0, a, 0); }
  if (o.cone) b.cone(r * 0.7, r * 1.15, o.cone, x, y + h + r * 0.85, z, 0, 0, 0, { seg: 12 });
  if (o.flag) { const t = y + h + r * (o.cone ? 1.3 : 0.4); b.cyl(0.025, 0.025, 0.62, 0xfff6e0, x, t + 0.3, z, 0, 0, 0, { seg: 6 }).flat([[[x, t + 0.6, z], [x, t + 0.28, z], [x + 0.44, t + 0.44, z]], [[x, t + 0.6, z], [x + 0.44, t + 0.44, z], [x, t + 0.28, z]]], o.flag); }
  return y + h + r * 0.6;
}
def('castleOb', 'tall', 1.85, 3.1, 1.85, (b) => {
  // a keep with two little turrets, a drawbridge, windows, and a crab on guard
  b.sph(0.94, SAND_D, 0, 0.02, 0, 1, 0.22, 1, { seg: 14 });
  turretSandInto(b, 0, 0.08, -0.12, 0.66, 1.95, { cone: 0xff7a5c, flag: 0x2f86e0, m: 8 });
  turretSandInto(b, -0.58, 0.05, 0.36, 0.3, 1.1, { flag: 0xffffff, m: 6 }); turretSandInto(b, 0.58, 0.05, 0.36, 0.3, 1.35, { m: 6, cone: 0x35bfb5 });
  b.box(0.95, 0.72, 0.3, SAND, 0, 0.42, 0.5); for (let i = 0; i < 4; i++) b.box(0.15, 0.15, 0.3, SAND_LT, -0.33 + i * 0.22, 0.85, 0.5);
  b.box(0.36, 0.42, 0.06, 0x7a5434, 0, 0.3, 0.65).cyl(0.18, 0.18, 0.06, 0x7a5434, 0, 0.5, 0.65, PI / 2, 0, 0, { seg: 12 }).box(0.4, 0.05, 0.36, 0xa87444, 0, 0.1, 0.82);
  for (const [x, y] of [[0, 1.65], [-0.26, 1.2], [0.26, 1.2]]) b.box(0.15, 0.24, 0.06, SAND_DD, x, y, 0.5, 0, x * 1.2, 0).cyl(0.075, 0.075, 0.06, SAND_DD, x, y + 0.12, 0.5, PI / 2, 0, -x * 1.2, { seg: 8 });
  for (let i = 0; i < 9; i++) { const a = i * 0.42 - 0.1; b.sph(0.085, [0xff8fb8, 0xffffff, 0xffb08a][i % 3], Math.cos(a) * 0.86, 0.14, Math.sin(a) * 0.8, 1, 0.6, 1, { seg: 6 }); }
  b.sph(0.13, 0xe8492f, 0.0, 1.06, 0.56, 1.25, 0.7, 0.9, { seg: 8 }); for (const sx of [-1, 1]) { eyeInto(b, sx * 0.065, 1.2, 0.6, 0.045); b.sph(0.065, 0xe8492f, sx * 0.21, 1.12, 0.6, 0.9, 1.25, 0.8, { seg: 7 }); }
});
def('surfRack', 'tall', 1.9, 3.0, 1.2, (b) => {
  // three boards with their own painted pictures, stuck upright in a rack
  b.box(1.9, 0.16, 0.9, 0x8a6038, 0, 0.08, 0);
  for (const sx of [-1, 1]) b.box(0.12, 1.5, 0.12, 0xb98a5a, sx * 0.88, 0.75, -0.2).box(0.12, 0.12, 0.8, 0xb98a5a, sx * 0.88, 0.3, 0.1);
  b.box(1.86, 0.12, 0.12, 0xb98a5a, 0, 1.45, -0.22).box(1.86, 0.1, 0.1, 0xb98a5a, 0, 0.7, -0.16);
  const cols = [[0xff6a55, 0xfff3d6, 0xffc928], [0x1fb5ac, 0xffffff, 0xff8a3c], [0x3f7fe8, 0xfff3d6, 0xff7ab8]];
  for (let i = 0; i < 3; i++) {
    const [c1, c2, c3] = cols[i], x = -0.6 + i * 0.6, z = 0.06 + i * 0.03, h = 1.36 + (i % 2) * 0.08;
    b.add(new THREE.SphereGeometry(1, 16, 12), c2, x, 1.52, z - 0.02, -0.13, 0, 0, 0.3, h, 0.07).add(new THREE.SphereGeometry(1, 16, 12), c1, x, 1.52, z, -0.13, 0, 0, 0.26, h * 0.94, 0.075);
    b.box(0.045, h * 1.7, 0.02, c2, x, 1.51, z + 0.075, -0.13, 0, 0);
    if (i === 0) b.cyl(0.15, 0.15, 0.02, c3, x, 2.1, z - 0.0, PI / 2 - 0.13, 0, 0, { seg: 14, grad: 1 });
    if (i === 1) for (const y of [1.3, 1.6, 1.9]) b.box(0.4, 0.07, 0.03, c3, x, y, z + 0.075 - (y - 1.52) * 0.13, -0.13, 0, 0.35).box(0.4, 0.05, 0.035, c2, x, y + 0.1, z + 0.075 - (y - 1.5) * 0.13, -0.13, 0, 0.35);
    if (i === 2) for (let a = 0; a < 5; a++) b.sph(0.075, a === 4 ? 0xffd23f : c3, x + (a === 4 ? 0 : Math.cos(a * PI / 2) * 0.1), 2.05 + (a === 4 ? 0 : Math.sin(a * PI / 2) * 0.1), z + 0.015, 1, 1, 0.4, { seg: 7 });
  }
  b.tor(0.3, 0.1, 0xff8fb8, 0.72, 0.34, 0.55, 0.25, 0, 0, { seg: 14 }); for (let a = 0; a < 4; a++) b.tor(0.3, 0.104, 0xffffff, 0.72, 0.34, 0.55, 0.25, 0, a * PI / 2, { arc: 0.6, seg: 4 });
  b.box(0.9, 0.34, 0.05, 0xfff3d6, -0.3, 0.34, 0.5, -0.1, 0, 0); for (let i = 0; i < 4; i++) b.tor(0.07, 0.022, 0x2f86e0, -0.58 + i * 0.18, 0.32, 0.54, -0.1, 0, 0, { arc: PI, seg: 6 });
});

// ---- the Promenade ----
// a puppet theatre: a striped booth, red curtains, a crocodile who has got hold of the sausages, and a very cross king
def('puppets', 'tall', 1.8, 3.15, 1.4, (b) => {
  const R = 0xe8343a, W = 0xfff6e4, NV = 0x22365c;
  b.box(1.56, 1.64, 1.16, W, 0, 0.84, -0.05); for (let i = 0; i < 9; i++) if (i % 2 === 0) { b.cyl(0.1, 0.12, 1.66, R, -0.74 + i * 0.185, 0.85, 0.52, 0, 0, 0, { seg: 8 }); for (const sx of [-1, 1]) if (i < 7) b.box(0.05, 1.64, 0.16, R, sx * 0.79, 0.84, -0.48 + i * 0.16); }
  b.box(1.72, 0.14, 1.3, 0x8a4fd0, 0, 1.72, 0.0).box(1.8, 0.1, 0.34, BRASS, 0, 1.78, 0.56); scallopsInto(b, -0.86, 0.86, 9, 1.64, 0.68, BRASS, R, 0.095);
  b.box(1.5, 1.0, 0.1, NV, 0, 2.3, -0.5).box(0.14, 1.05, 1.1, W, -0.78, 2.3, -0.05).box(0.14, 1.05, 1.1, W, 0.78, 2.3, -0.05);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) b.cap(0.085, 0.72 - i * 0.14, R, sx * (0.66 - i * 0.12), 2.34 + i * 0.08, 0.36);
  b.prism(1.86, 0.5, 1.3, 0x8a4fd0, 0, 2.8, 0); for (let i = 0; i < 8; i++) b.cyl(0.115, 0.115, 0.05, i % 2 ? R : W, -0.81 + i * 0.231, 2.78, 0.63, PI / 2, 0, 0, { seg: 9, grad: 1 });
  b.box(1.84, 0.12, 0.08, BRASS, 0, 2.84, 0.64); b.cyl(0.17, 0.17, 0.05, BRASS, 0, 3.0, 0.66, PI / 2, 0, 0, { seg: 12 }).sph(0.09, BRASS, 0, 3.12, 0, 1, 1, 1, { seg: 8 });
  // the crocodile
  const G = 0x52b848; b.cap(0.15, 0.3, G, -0.3, 1.98, 0.36).sph(0.17, G, -0.3, 2.3, 0.38, 1, 0.9, 1, { seg: 9 }).box(0.19, 0.08, 0.42, G, -0.3, 2.32, 0.66, -0.2, 0, 0).box(0.17, 0.06, 0.4, 0x3f9a3a, -0.3, 2.17, 0.62, 0.15, 0, 0);
  for (const sx of [-1, 1]) { eyeInto(b, -0.3 + sx * 0.085, 2.45, 0.46, 0.07); for (let i = 0; i < 3; i++) b.cone(0.025, 0.06, 0xffffff, -0.3 + sx * 0.07, 2.27, 0.58 + i * 0.1, PI, 0, 0, { seg: 4, grad: 1 }); }
  for (let i = 0; i < 5; i++) b.cap(0.055, 0.12, 0xd8693f, -0.2 + i * 0.16, 2.06 - Math.sin((i / 4) * PI) * 0.14, 0.74, 0, 0, PI / 2 + (i - 2) * -0.4);      // the sausages
  // the king
  b.cap(0.16, 0.28, 0x2f86e0, 0.36, 1.98, 0.34).sph(0.17, C.skin, 0.36, 2.32, 0.36, 1, 1, 1, { seg: 9 }).sph(0.05, 0xf08a7a, 0.36, 2.3, 0.54, 1, 1, 1, { seg: 6 }).sph(0.12, 0xffffff, 0.36, 2.2, 0.42, 1.2, 0.8, 0.8, { seg: 7 }).cyl(0.17, 0.15, 0.1, BRASS, 0.36, 2.48, 0.35, 0, 0, 0, { seg: 9 });
  for (let i = 0; i < 5; i++) b.cone(0.045, 0.12, BRASS, 0.36 + Math.cos(i * 1.257) * 0.13, 2.57, 0.35 + Math.sin(i * 1.257) * 0.13, 0, 0, 0, { seg: 4 });
  for (const sx of [-1, 1]) { eyeInto(b, 0.36 + sx * 0.065, 2.37, 0.5, 0.045); b.cap(0.05, 0.16, 0x2f86e0, 0.36 + sx * 0.2, 2.06, 0.46, 0.8, 0, sx * -0.6); }
});
// somebody's chips, and somebody else eating them
def('chips', 'low', 1.4, 0.98, 1.1, (b) => {
  const P = 0xfdf8ea;
  b.box(1.16, 0.3, 0.8, P, 0, 0.17, 0, 0, 0.06, 0); for (const sz of [-1, 1]) b.box(1.3, 0.34, 0.05, P, 0, 0.3, sz * 0.46, sz * 0.35, 0.06, 0); for (const sx of [-1, 1]) b.box(0.05, 0.34, 0.86, P, sx * 0.62, 0.3, 0, 0, 0.06, sx * -0.35);
  for (let i = 0; i < 4; i++) b.box(0.8 - (i % 2) * 0.2, 0.025, 0.02, 0x9aa0a8, -0.05, 0.24 + i * 0.06, 0.475 + i * 0.022, 0.35, 0.06, 0, { sharp: true });      // newsprint
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); b.box(0.11, 0.11, 0.42 + (i % 3) * 0.06, i % 3 ? 0xffd463 : 0xf2b440, Math.cos(a) * r * 0.44, 0.44 + (1 - r) * 0.16 + (i % 2) * 0.03, Math.sin(a) * r * 0.26, (i % 5 - 2) * 0.35, i * 1.7, 0); }
  b.sph(0.13, 0xd8262a, -0.42, 0.52, 0.22, 1.3, 0.5, 1, { seg: 8 });
  b.box(0.05, 0.5, 0.07, 0xd9a662, -0.32, 0.66, 0.05, 0.2, 0, 0.35); for (const k of [-1, 0, 1]) b.box(0.025, 0.14, 0.03, 0xd9a662, -0.42 + k * 0.045, 0.93, 0.1, 0.2, 0, 0.35);
  seagullInto(b, 0.4, 0.44, -0.1, 0.56, -0.35, { chip: true });
});
// a dropped cornet, upside down in its own puddle and rather sad about it
def('coneSplat', 'low', 1.3, 1.05, 1.2, (b) => {
  const PK = 0xff9ac4, CR = 0xfff3d6;
  b.cyl(0.6, 0.64, 0.06, PK, 0, 0.03, 0, 0, 0, 0, { seg: 18 }); for (const [x, z, r] of [[-0.5, 0.25, 0.2], [0.48, 0.3, 0.22], [0.1, 0.52, 0.18], [0.45, -0.38, 0.17], [-0.42, -0.36, 0.2]]) b.cyl(r, r + 0.02, 0.05, PK, x, 0.025, z, 0, 0, 0, { seg: 12 });
  b.sph(0.46, PK, 0, 0.26, 0, 1, 0.72, 1, { seg: 14 }).sph(0.38, CR, 0.02, 0.5, 0, 1, 0.5, 1, { seg: 12 });
  b.at(0.03, 0.52, 0, 0.3, () => { b.add(new THREE.ConeGeometry(0.33, 0.62, 12, 4), (x, y, z) => ((Math.floor(Math.atan2(z, x) * 3.82 + y * 5 + 40) + Math.floor(Math.atan2(z, x) * 3.82 - y * 5 + 40)) % 2 ? 0xe0a050 : 0xc98438), 0, 0.26, 0, 0, 0, -0.1).cyl(0.36, 0.36, 0.09, 0xd99444, 0, -0.02, 0, 0, 0, -0.1, { seg: 14 }); });
  for (const sx of [-1, 1]) { eyeInto(b, sx * 0.15, 0.32, 0.43, 0.085); b.box(0.15, 0.03, 0.03, INK, sx * 0.16, 0.45, 0.42, 0, 0, sx * -0.35); }
  b.tor(0.07, 0.02, INK, 0, 0.15, 0.47, 0, 0, 0, { arc: PI, seg: 8 }).sph(0.045, 0x8fd8ff, 0.21, 0.2, 0.47, 0.8, 1.3, 0.6, { seg: 6 });
  for (let i = 0; i < 12; i++) b.box(0.04, 0.12, 0.04, [0x5ac8ff, 0xffe24a, 0x7be07b, 0xffffff][i % 4], Math.cos(i * 2.4) * (0.2 + (i % 4) * 0.12), 0.5 - (i % 4) * 0.1, Math.sin(i * 2.4) * (0.2 + (i % 4) * 0.12), i, i, 1, { sharp: true });
});
// the Promenade's set piece: a giant, very pleased ice-cream cornet
function bigConeDef(name, f1, f2, f3, sauce) {
  def(name, 'tall', 1.6, 3.15, 1.6, (b) => {
    b.cyl(0.62, 0.7, 0.18, 0xfff8ec, 0, 0.09, 0, 0, 0, 0, { seg: 18 }).tor(0.64, 0.05, f1, 0, 0.18, 0, PI / 2, 0, 0, { seg: 18 }).cyl(0.36, 0.46, 0.22, 0xfff8ec, 0, 0.27, 0, 0, 0, 0, { seg: 14 });
    b.add(new THREE.CylinderGeometry(0.62, 0.24, 1.2, 16, 5), (x, y, z) => ((Math.floor(Math.atan2(z, x) * 2.546 + y * 3 + 40) + Math.floor(Math.atan2(z, x) * 2.546 - y * 3 + 40)) % 2 ? 0xeab268 : 0xd2914a), 0, 0.92, 0);
    b.cyl(0.71, 0.66, 0.2, 0xe0a050, 0, 1.52, 0, 0, 0, 0, { seg: 18 }).tor(0.68, 0.05, 0xf2c480, 0, 1.61, 0, PI / 2, 0, 0, { seg: 18 });
    b.sph(0.72, f1, 0, 1.86, 0, 1, 0.72, 1, { seg: 18 }); for (let i = 0; i < 10; i++) b.sph(0.17, f1, Math.cos(i * 0.628) * 0.6, 1.66 - (i % 2) * 0.05, Math.sin(i * 0.628) * 0.6, 1, 1 + (i % 2) * 0.5, 1, { seg: 6 });
    b.sph(0.54, f2, 0, 2.34, 0, 1, 0.72, 1, { seg: 16 }).sph(0.34, f3, 0, 2.7, 0, 1, 0.75, 1, { seg: 12 });
    b.dome(0.36, sauce, 0, 2.7, 0, 0, 0, 0, 1, 0.78, 1, { seg: 12 }); for (let i = 0; i < 6; i++) b.cap(0.055, 0.08 + (i % 3) * 0.07, sauce, Math.cos(i * 1.047 + 0.3) * 0.34, 2.66 - (i % 3) * 0.03, Math.sin(i * 1.047 + 0.3) * 0.34);
    b.sph(0.11, 0xe5202e, 0, 3.02, 0, 1, 1, 1, { seg: 10 }).cyl(0.012, 0.012, 0.16, 0x4f8f3a, 0.04, 3.12, 0, 0, 0, -0.5, { seg: 5 });
    b.cyl(0.055, 0.055, 0.9, 0x7a4526, 0.42, 2.72, -0.16, 0, 0, -0.42, { seg: 9 });
    for (const sx of [-1, 1]) { eyeInto(b, sx * 0.22, 1.98, 0.64, 0.13, sx * -0.08); b.sph(0.1, 0xff6a8a, sx * 0.42, 1.8, 0.58, 1, 0.7, 0.4, { seg: 8 }); }
    b.tor(0.13, 0.03, INK, 0, 1.84, 0.7, -0.1, 0, PI, { arc: PI, seg: 10 }).sph(0.07, 0xff5a7a, 0, 1.73, 0.7, 1, 0.8, 0.5, { seg: 7 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 2.2 + (i % 5) * 0.08, r = 0.56 - (y - 2.2) * 0.5; b.box(0.05, 0.13, 0.05, [0x5ac8ff, 0xffe24a, 0x7be07b, 0xffffff, 0xff5a8a][i % 5], Math.cos(a) * r, y, Math.sin(a) * r, i, i * 2, 1, { sharp: true }); }
  });
}
bigConeDef('bigConeA', 0xff9ac4, 0xfff6e0, 0xff9ac4, 0x7a4526); bigConeDef('bigConeB', 0x9fe8cf, 0xfff6e0, 0x9fe8cf, 0xe5383b); bigConeDef('bigConeC', 0xc4a8f4, 0xffe9a8, 0xc4a8f4, 0xff7a5c);

// ---- the Grand Pier ----
// a seaside photograph board: a strongman and a mermaid with holes for the faces, one of them already taken
def('photoBoard', 'tall', 1.95, 2.95, 0.8, (b) => {
  const Z = 0.1, F = { grad: 1 };
  b.box(1.95, 2.5, 0.1, 0x6fcdf2, 0, 1.38, 0).box(1.95, 0.7, 0.03, 0x2f9ad8, 0, 0.72, 0.06, 0, 0, 0, F).box(1.95, 0.32, 0.04, 0xf2d99a, 0, 0.3, 0.065, 0, 0, 0, F);
  for (let i = 0; i < 8; i++) b.tor(0.12, 0.02, 0xffffff, -0.85 + i * 0.243, 1.05, 0.08, 0, 0, 0, { arc: PI, seg: 6 });
  b.cyl(0.2, 0.2, 0.03, 0xffe27a, 0, 2.3, 0.06, PI / 2, 0, 0, { seg: 14, grad: 1 });
  for (const sx of [-1, 1]) b.box(0.1, 2.62, 0.16, BRASS, sx * 0.95, 1.36, 0.02).box(0.12, 0.12, 0.76, 0x8a5a34, sx * 0.7, 0.07, -0.02).box(0.08, 1.4, 0.08, 0x8a5a34, sx * 0.7, 0.72, -0.24, 0.28, 0, 0);
  b.box(2.0, 0.12, 0.16, BRASS, 0, 0.14, 0.02).box(1.5, 0.34, 0.14, 0xe5383b, 0, 2.72, 0.02).cyl(0.17, 0.17, 0.14, 0xe5383b, -0.75, 2.72, 0.02, PI / 2, 0, 0, { seg: 12 }).cyl(0.17, 0.17, 0.14, 0xe5383b, 0.75, 2.72, 0.02, PI / 2, 0, 0, { seg: 12 });
  for (let i = 0; i < 7; i++) b.sph(0.055, i % 2 ? 0xffffff : 0xffe27a, -0.66 + i * 0.22, 2.72, 0.11, 1, 1, 1, { seg: 6, glow: true, grad: 1 });
  // the strongman
  b.at(-0.48, 0, 0, 0, () => {
    b.flat([[[-0.36, 1.5, Z], [-0.2, 0.86, Z], [0.2, 0.86, Z]], [[-0.36, 1.5, Z], [0.2, 0.86, Z], [0.36, 1.5, Z]]], C.skin, 0, 0, 0, 0, 0, 0, F);
    for (let i = 0; i < 5; i++) b.box(0.42 + i * 0.045, 0.085, 0.03, i % 2 ? 0xffffff : 0xe5383b, 0, 0.9 + i * 0.09, Z, 0, 0, 0, F);
    for (const sx of [-1, 1]) { b.box(0.17, 0.44, 0.03, C.skin, sx * 0.12, 0.6, Z, 0, 0, 0, F).box(0.19, 0.16, 0.035, 0xe5383b, sx * 0.12, 0.76, Z, 0, 0, 0, F).cap(0.075, 0.26, C.skin, sx * 0.38, 1.68, Z, 0, 0, sx * 0.15).sph(0.12, C.skin, sx * 0.36, 1.52, Z, 1, 1, 0.5, { seg: 8 }).sph(0.17, INK, sx * 0.42, 2.02, Z + 0.02, 1, 1, 0.5, { seg: 10 }); }
    b.cyl(0.03, 0.03, 0.8, INK, 0, 2.02, Z + 0.02, 0, 0, PI / 2, { seg: 6 }).tor(0.19, 0.04, 0xfff3d6, 0, 1.68, Z, 0, 0, 0, { seg: 14 }).cyl(0.18, 0.18, 0.04, 0x3a4a5a, 0, 1.68, 0.07, PI / 2, 0, 0, { seg: 14, grad: 1 });
    // a gull has got in first
    b.sph(0.15, GULLW, 0, 1.68, 0.16, 1, 1, 1, { seg: 9 }).cone(0.06, 0.24, BEAK, 0, 1.65, 0.38, PI / 2 + 0.1, 0, 0, { seg: 7 }); for (const sx of [-1, 1]) eyeInto(b, sx * 0.075, 1.74, 0.27, 0.052, sx * -0.1);
  });
  // the mermaid
  b.at(0.46, 0, 0, 0, () => {
    const T = 0x2fb88a; b.flat([[[-0.24, 1.18, Z], [-0.14, 0.62, Z], [0.14, 0.7, Z]], [[-0.24, 1.18, Z], [0.14, 0.7, Z], [0.24, 1.18, Z]]], T, 0, 0, 0, 0, 0, 0, F).box(0.22, 0.36, 0.03, T, 0.08, 0.56, Z, 0, 0, 0.5, F);
    b.cone(0.15, 0.3, 0x7be0b0, 0.14, 0.36, Z, 0, 0, 0.9, { seg: 4 }).cone(0.15, 0.3, 0x7be0b0, 0.36, 0.44, Z, 0, 0, -0.5, { seg: 4 });
    for (let i = 0; i < 6; i++) b.cyl(0.055, 0.055, 0.02, 0x7be0b0, -0.12 + (i % 3) * 0.11, 0.98 - Math.floor(i / 3) * 0.13, Z + 0.02, PI / 2, 0, 0, { seg: 8, grad: 1 });
    b.box(0.34, 0.36, 0.03, C.skin, 0, 1.34, Z, 0, 0, 0, F); for (const sx of [-1, 1]) b.sph(0.1, 0xff7ab8, sx * 0.09, 1.36, Z + 0.02, 1, 0.9, 0.4, { seg: 8 }).cap(0.045, 0.34, C.skin, sx * 0.24, 1.26, Z, 0, 0, sx * 0.35).cap(0.09, 0.44, 0xff8a3c, sx * 0.22, 1.6, Z - 0.02, 0, 0, sx * 0.12);
    b.tor(0.22, 0.085, 0xff8a3c, 0, 1.72, Z - 0.02, 0, 0, 0, { seg: 12 }).tor(0.18, 0.035, 0xfff3d6, 0, 1.7, Z + 0.02, 0, 0, 0, { seg: 14 }).cyl(0.17, 0.17, 0.04, 0x3a4a5a, 0, 1.7, 0.07, PI / 2, 0, 0, { seg: 14, grad: 1 }).sph(0.06, 0xffd23f, 0.14, 1.94, Z + 0.06, 1, 1, 0.5, { seg: 6 });
  });
});
// an old penny machine: a gull tells your fortune (chips, usually)
def('fortune', 'tall', 1.55, 3.1, 1.4, (b) => {
  const R = 0xb8283a, W = 0xfff3d6, P = 0x5a2f9a;
  b.box(1.4, 1.2, 1.2, R, 0, 0.66, 0).box(1.5, 0.16, 1.3, BRASS_D, 0, 0.08, 0).box(1.52, 0.12, 1.34, BRASS, 0, 1.3, 0);
  b.box(0.9, 0.66, 0.05, W, 0, 0.7, 0.61).tor(0.19, 0.03, P, -0.18, 0.72, 0.65, 0, 0, 0, { seg: 12 }).sph(0.12, 0x8a4fd0, -0.18, 0.72, 0.64, 1, 1, 0.3, { seg: 9 }).box(0.16, 0.24, 0.06, BRASS, 0.27, 0.72, 0.65).box(0.03, 0.12, 0.07, INK, 0.27, 0.76, 0.66);
  b.box(1.24, 1.12, 0.06, P, 0, 1.92, -0.5); for (const sx of [-1, 1]) { b.box(0.1, 1.2, 0.1, BRASS, sx * 0.67, 1.94, 0.56).box(0.1, 1.2, 0.1, BRASS, sx * 0.67, 1.94, -0.52); for (let i = 0; i < 3; i++) b.cap(0.08, 0.9 - i * 0.22, 0xff7ab8, sx * (0.57 - i * 0.1), 2.0 + i * 0.1, 0.38 - i * 0.03); }
  for (let i = 0; i < 6; i++) b.sph(0.04, 0xffe27a, -0.4 + ((i * 7) % 6) * 0.16, 1.7 + ((i * 5) % 6) * 0.15, -0.44, 1, 1, 0.5, { seg: 5, glow: true, grad: 1 });
  seagullInto(b, 0, 1.36, -0.08, 0.98, 0, { hat: 'turban' });
  b.sph(0.2, 0x8ff0ff, 0, 1.52, 0.42, 1, 1, 1, { seg: 12, glow: true, grad: 0.6 }).cyl(0.16, 0.2, 0.1, BRASS, 0, 1.37, 0.42, 0, 0, 0, { seg: 12 });
  b.box(1.54, 0.16, 1.32, BRASS, 0, 2.58, 0).box(1.4, 0.3, 1.16, R, 0, 2.76, 0); b.cyl(0.5, 0.5, 0.14, R, 0, 2.76, 0.56, PI / 2, 0, 0, { seg: 18 }).tor(0.48, 0.04, BRASS, 0, 2.76, 0.63, 0, 0, 0, { seg: 18 });
  starPt(b, 0, 2.8, 0.66, 0.2, 0xffe27a); for (let i = 0; i < 9; i++) { const a = (i / 8) * PI; b.sph(0.045, i % 2 ? 0xffffff : 0xff8ab0, Math.cos(a) * 0.37, 2.78 + Math.sin(a) * 0.37, 0.65, 1, 1, 1, { seg: 5, glow: true, grad: 1 }); }
});
// a five-pointed star lying in the x-y plane
function starPt(b, x, y, z, r, col, o = { glow: true, grad: 1 }) { const T = []; for (let i = 0; i < 5; i++) { const a = PI / 2 + i * PI * 0.4, p = (k, q) => [Math.cos(k) * q, Math.sin(k) * q, 0]; T.push([[0, 0, r * 0.25], p(a - PI / 5, r * 0.45), p(a, r)], [[0, 0, r * 0.25], p(a, r), p(a + PI / 5, r * 0.45)]); } b.flat(T, col, x, y, z, 0, 0, 0, o); }
export { starPt };
// the pier band: gulls in scarlet coats, each with something loud
function drumInto(b, r, d, x, y, z, col = COAT) {
  b.cyl(r, r, d, col, x, y, z, PI / 2, 0, 0, { seg: 20 }); for (const sz of [-1, 1]) b.tor(r, 0.045, BRASS, x, y, z + sz * d / 2, 0, 0, 0, { seg: 20 }).cyl(r * 0.94, r * 0.94, 0.03, 0xfffaf0, x, y, z + sz * (d / 2 + 0.01), PI / 2, 0, 0, { seg: 18, grad: 1 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; b.box(0.02, 0.02, d * 1.05, 0xfffaf0, x + Math.cos(a) * (r + 0.01), y + Math.sin(a) * (r + 0.01), z, 0, (i % 2 ? 1 : -1) * 0.3, 0, { sharp: true }); }
}
def('bassDrum', 'low', 1.5, 1.05, 0.95, (b) => {
  drumInto(b, 0.46, 0.5, -0.18, 0.55, 0); starPt(b, -0.18, 0.55, 0.28, 0.26, 0x2f86e0, { grad: 1 });
  for (const sz of [-1, 1]) b.box(0.8, 0.09, 0.09, 0x8a5a34, -0.18, 0.05, sz * 0.2).box(0.09, 0.3, 0.09, 0x8a5a34, -0.52, 0.16, sz * 0.2, 0, 0, 0.5).box(0.09, 0.3, 0.09, 0x8a5a34, 0.16, 0.16, sz * 0.2, 0, 0, -0.5);
  b.at(0.52, 0, 0.12, 0, () => { b.cyl(0.24, 0.24, 0.32, 0x2f86e0, 0, 0.42, 0, 0.12, 0, 0, { seg: 14 }).cyl(0.255, 0.255, 0.05, BRASS, 0, 0.58, 0.02, 0.12, 0, 0, { seg: 14 }).cyl(0.255, 0.255, 0.05, BRASS, 0, 0.27, -0.02, 0.12, 0, 0, { seg: 14 }).cyl(0.23, 0.23, 0.02, 0xfffaf0, 0, 0.61, 0.02, 0.12, 0, 0, { seg: 14, grad: 1 }); for (let i = 0; i < 3; i++) b.cyl(0.025, 0.025, 0.36, BRASS_D, Math.cos(i * 2.1) * 0.18, 0.14, Math.sin(i * 2.1) * 0.18, 0, 0, 0, { seg: 5 }); for (const sx of [-1, 1]) b.cyl(0.018, 0.018, 0.42, 0xd9a662, sx * 0.04, 0.645, 0.02, PI / 2, sx * 0.6, 0, { seg: 5 }); });
  b.cap(0.03, 0.4, 0xd9a662, -0.2, 1.0, -0.02, 0, 0.3, PI / 2 - 0.12).sph(0.09, 0xfffaf0, 0.06, 1.02, -0.02, 1, 0.9, 1, { seg: 8 });
});
function bandDef(name, kind) {
  def(name, 'tall', 1.4, 2.8, 1.5, (b) => {
    const NV = 0x22365c;
    for (const sx of [-1, 1]) { b.cyl(0.05, 0.05, 0.36, BEAK, sx * 0.2, 0.22, 0, 0, 0, 0, { seg: 7 }).sph(0.16, BEAK, sx * 0.2, 0.05, 0.1, 1, 0.32, 1.5, { seg: 8 }).cyl(0.13, 0.15, 0.18, NV, sx * 0.2, 0.44, 0, 0, 0, 0, { seg: 9 }); }
    b.sph(0.54, COAT, 0, 1.02, 0, 0.95, 1.12, 0.85, { seg: 16 }).cyl(0.52, 0.54, 0.09, 0xfffaf0, 0, 0.92, 0, 0, 0, 0, { seg: 18 }).box(0.17, 0.13, 0.06, BRASS, 0, 0.92, 0.48).cone(0.16, 0.44, NV, 0, 0.8, -0.56, -1.9, 0, 0, { seg: 6 });
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) b.sph(0.045, BRASS, sx * 0.15, 1.1 + i * 0.13, 0.46 - i * 0.035, 1, 1, 0.6, { seg: 6 });
    for (const sx of [-1, 1]) b.sph(0.17, BRASS, sx * 0.44, 1.44, 0, 1, 0.45, 1, { seg: 9 });
    b.cyl(0.3, 0.34, 0.12, NV, 0, 1.6, 0.02, 0, 0, 0, { seg: 14 }).sph(0.36, GULLW, 0, 1.86, 0.04, 1, 0.95, 1, { seg: 14 }).cone(0.11, kind === 1 || kind === 0 ? 0.2 : 0.38, BEAK, 0, 1.8, kind === 2 ? 0.52 : 0.44, PI / 2 + 0.1, 0, 0, { seg: 9 });
    for (const sx of [-1, 1]) { eyeInto(b, sx * 0.14, 1.94, 0.33, 0.1, sx * -0.12); b.sph(0.08, 0xff9ab0, sx * 0.25, 1.78, 0.29, 1, 0.8, 0.5, { seg: 7 }); }
    b.cyl(0.32, 0.29, 0.4, NV, 0, 2.3, 0.0, -0.04, 0, 0, { seg: 16 }).cyl(0.325, 0.325, 0.07, BRASS, 0, 2.48, 0, -0.04, 0, 0, { seg: 16 }).cyl(0.3, 0.3, 0.08, BRASS, 0, 2.14, 0.01, -0.04, 0, 0, { seg: 16 }).box(0.42, 0.03, 0.2, INK, 0, 2.08, 0.34, 0.25, 0, 0).sph(0.09, BRASS, 0, 2.32, 0.3, 1, 1.1, 0.4, { seg: 8 }).sph(0.12, 0xfffaf0, 0, 2.6, 0.22, 0.8, 1.3, 0.8, { seg: 8 }).sph(0.1, COAT, 0.03, 2.74, 0.2, 0.8, 1.1, 0.8, { seg: 7 }).sph(0.07, BRASS, 0, 2.48, 0.29, 1, 1, 0.8, { seg: 7 });
    const arm = (sx, y, z, rx, rz, hy, hx, hz) => b.cap(0.11, 0.34, COAT, sx * 0.48, y, z, rx, 0, rz).sph(0.12, GULLW, hx, hy, hz, 1, 1, 1, { seg: 8 });
    if (kind === 0) {      // tuba
      arm(1, 1.12, 0.3, -0.9, 0.3, 0.98, 0.3, 0.56); arm(-1, 1.12, 0.3, -0.9, -0.3, 1.1, -0.32, 0.52);
      b.tor(0.26, 0.085, BRASS, 0.04, 1.05, 0.6, 0, 0.1, 0, { seg: 16 }).cyl(0.1, 0.1, 0.8, BRASS, -0.26, 1.35, 0.6, 0, 0, 0.12, { seg: 10 }).cyl(0.46, 0.11, 0.46, BRASS, -0.36, 1.98, 0.6, 0.35, 0, 0.12, { seg: 16, open: false }).cyl(0.4, 0.4, 0.02, BRASS_D, -0.39, 2.2, 0.69, 0.35, 0, 0.12, { seg: 16 }).tor(0.46, 0.035, 0xffe08a, -0.385, 2.2, 0.68, PI / 2 + 0.35, 0.12, 0, { seg: 18 }).cyl(0.035, 0.035, 0.5, BRASS, 0.14, 1.52, 0.56, 0, 0, 0.35, { seg: 6 });
      for (let i = 0; i < 3; i++) b.cyl(0.04, 0.04, 0.16, 0xffe08a, -0.02 + i * 0.09, 1.2, 0.7, 0, 0, 0, { seg: 6 });
    } else if (kind === 1) {      // trumpet
      arm(1, 1.38, 0.3, -1.2, 0.3, 1.66, 0.2, 0.66); arm(-1, 1.38, 0.3, -1.2, -0.3, 1.66, -0.2, 0.6);
      b.cyl(0.045, 0.045, 0.7, BRASS, 0, 1.76, 0.76, PI / 2 - 0.1, 0, 0, { seg: 8 }).cyl(0.24, 0.06, 0.3, BRASS, 0, 1.82, 1.02 + 0.12, PI / 2 - 0.1, 0, 0, { seg: 14 }).tor(0.24, 0.03, 0xffe08a, 0, 1.835, 1.28, 0.1, 0, 0, { seg: 16 }).cyl(0.2, 0.2, 0.02, BRASS_D, 0, 1.835, 1.27, PI / 2 - 0.1, 0, 0, { seg: 14 }).tor(0.1, 0.035, BRASS, 0, 1.66, 0.74, 0, PI / 2, 0, { seg: 10 });
      b.box(0.34, 0.36, 0.02, 0x2f86e0, 0, 1.52, 0.86, 0, PI / 2, 0).box(0.36, 0.06, 0.025, BRASS, 0, 1.36, 0.86, 0, PI / 2, 0);
    } else {      // cymbals, mid-crash
      arm(1, 1.3, 0.3, -1.1, 0.6, 1.44, 0.4, 0.62); arm(-1, 1.3, 0.3, -1.1, -0.6, 1.44, -0.4, 0.62);
      for (const sx of [-1, 1]) b.cyl(0.42, 0.42, 0.04, BRASS, sx * 0.26, 1.4, 0.72, 0, sx * 0.35, PI / 2, { seg: 20 }).sph(0.13, 0xffe08a, sx * 0.29, 1.4, 0.73, 0.5, 1, 1, { seg: 8 }).tor(0.41, 0.03, BRASS_D, sx * 0.26, 1.4, 0.72, 0, PI / 2 + sx * 0.35, 0, { seg: 20 });
    }
  });
}
bandDef('bandTuba', 0); bandDef('bandTrumpet', 1); bandDef('bandCymbal', 2);

// ---- the Old Harbour ----
def('potStack', 'tall', 1.8, 3.0, 1.5, (b) => {
  // lobster pots piled up, and the lobster who has climbed out on top
  for (const [x, y, r] of [[-0.44, 0, 0.05], [0.44, 0, -0.06], [-0.42, 0.68, -0.05], [0.43, 0.68, 0.07]]) b.at(x, y, 0, r, () => lobsterPotInto(b), 1.36 * 1);
  b.at(0, 1.36, 0, 0.1, () => lobsterPotInto(b), 1.5);
  for (const [x, y] of [[-0.44, 0.24], [0.43, 0.92]]) { for (const sx of [-1, 1]) eyeInto(b, x + sx * 0.07, y + 0.05, 0.55, 0.06); }
  lobsterInto(b, 0, 1.76, 0.1, 0.95, 0, 0.8);
  b.sph(0.22, C.orange, -0.68, 0.22, 0.62, 1, 1, 1, { seg: 10 }).cyl(0.225, 0.225, 0.08, 0xffffff, -0.68, 0.22, 0.62, 0, 0, 0, { seg: 12 }).sph(0.19, 0xffd23f, 0.68, 0.19, 0.62, 1, 1, 1, { seg: 10 }).cyl(0.195, 0.195, 0.07, 0x2f86e0, 0.68, 0.19, 0.62, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 3; i++) b.tor(0.2 - i * 0.02, 0.045, C.rope, 0.1, 0.05 + i * 0.075, 0.66, PI / 2, 0, 0, { seg: 12 });
});
def('anchorOb', 'tall', 1.9, 3.1, 1.3, (b) => {
  // a great ship's anchor set up on a stone, with a gull sat on the stock
  const A = 0x3f5a78, L = 0x5f7f9f;
  b.box(1.4, 0.34, 1.1, 0xb9b2a4, 0, 0.17, 0).box(1.5, 0.12, 1.2, 0x9a9488, 0, 0.06, 0);
  b.box(0.26, 2.1, 0.24, A, 0, 1.42, 0).box(0.32, 0.3, 0.3, L, 0, 0.5, 0);
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) { const a = -PI / 2 + sx * (i + 0.5) * 0.26; b.box(0.28, 0.24, 0.24, A, Math.cos(a) * 0.86 * 1.0, 1.32 + Math.sin(a) * 0.86, 0, 0, 0, a + PI / 2); }
    b.cone(0.26, 0.5, L, sx * 0.84, 1.36, 0, 0, 0, sx * -0.22, { seg: 4 });
  }
  b.cyl(0.085, 0.085, 1.5, L, 0, 2.3, 0, 0, 0, PI / 2, { seg: 10 }); for (const sx of [-1, 1]) b.sph(0.13, A, sx * 0.76, 2.3, 0, 1, 1, 1, { seg: 8 });
  b.tor(0.2, 0.06, L, 0, 2.66, 0, 0, 0.5, 0, { seg: 14 });
  for (let i = 0; i < 12; i++) { const t = i / 11, x = -0.62 + t * 1.24, y = 0.42 + (i % 2) * 0.03 + Math.abs(t - 0.5) * 0.05; b.tor(0.11, 0.035, 0x6f7f8f, x, y, 0.42, i % 2 ? PI / 2 : 0, 0, 0, { seg: 8 }); }
  for (let i = 0; i < 7; i++) b.cap(0.045, 0.2 + (i % 3) * 0.1, i % 2 ? 0x4a9a4a : 0x2f7a4a, -0.5 + i * 0.17, 0.72 - Math.abs(i - 3) * -0.06, 0.15);
  for (let i = 0; i < 6; i++) b.sph(0.05, 0xf4efe0, Math.sin(i * 2) * 0.1, 0.9 + i * 0.2, 0.13, 1, 1, 0.6, { seg: 5 });
  seagullInto(b, 0.44, 2.37, 0, 0.68, -0.2);
});
def('lobster', 'low', 1.5, 1.0, 1.4, (b) => { lobsterInto(b, 0, 0, 0.12, 1.12, 0, 0.1); }, { zap: true });

// ---- the Midnight Funfair ----
// A galloper: a carousel horse facing +z, its hooves clear of the ground, hung on a twisted brass pole. (x, y, z) is under its middle; about 1.5 high to its ears.
export function galloperInto(b, x, y, z, s = 1, ry = 0, coat = 0xfffaf2, trim = 0xe8508f, pole = 3, far = false) {
  if (far) return farGalloper(b, x, y, z, s, ry, coat, trim, pole);
  const MANE = 0xffd24a;
  b.at(x, y, z, ry, () => {
    b.sph(0.36, coat, 0, 0.82, -0.04, 0.82, 0.86, 1.55, { seg: 12 }).sph(0.3, coat, 0, 0.86, 0.34, 0.85, 1, 0.9, { seg: 10 }).sph(0.3, coat, 0, 0.86, -0.4, 0.9, 1, 0.9, { seg: 10 });
    b.cap(0.17, 0.42, coat, 0, 1.2, 0.5, 0.45, 0, 0).sph(0.19, coat, 0, 1.5, 0.66, 0.9, 0.95, 1.05, { seg: 10 }).cap(0.12, 0.22, coat, 0, 1.4, 0.88, PI / 2 + 0.45, 0, 0).sph(0.1, 0xf7b6c4, 0, 1.33, 1.04, 1, 0.8, 0.7, { seg: 8 });
    for (const sx of [-1, 1]) {
      b.cone(0.06, 0.18, coat, sx * 0.1, 1.7, 0.6, -0.1, 0, sx * -0.2, { seg: 5 }); eyeInto(b, sx * 0.13, 1.54, 0.79, 0.055);
      b.cap(0.075, 0.3, coat, sx * 0.17, 0.62, 0.62, -1.1, 0, 0).cap(0.06, 0.24, coat, sx * 0.17, 0.42, 0.72, 0.5, 0, 0).cyl(0.075, 0.085, 0.1, trim, sx * 0.17, 0.27, 0.62, 0.5, 0, 0, { seg: 8 });
      b.cap(0.08, 0.3, coat, sx * 0.18, 0.56, -0.62, 0.8, 0, 0).cap(0.06, 0.26, coat, sx * 0.18, 0.3, -0.82, 0.5, 0, 0).cyl(0.075, 0.085, 0.1, trim, sx * 0.18, 0.12, -0.92, 0.5, 0, 0, { seg: 8 });
      for (let i = 0; i < 3; i++) b.sph(0.05, [0x58d8ff, 0xffe27a, 0xff6a8a][i], sx * 0.29, 0.86, -0.25 + i * 0.24, 0.5, 1, 1, { seg: 6 });
    }
    for (let i = 0; i < 5; i++) b.sph(0.12, MANE, 0, 1.66 - i * 0.14, 0.5 - i * 0.065, 0.7, 1, 1, { seg: 6 });
    b.sph(0.09, MANE, 0, 1.68, 0.72, 1, 0.7, 1, { seg: 7 }); for (let i = 0; i < 4; i++) b.sph(0.13 - i * 0.015, MANE, 0, 0.98 - i * 0.15, -0.78 - Math.sin(i * 0.9) * 0.14, 0.8, 1.1, 0.8, { seg: 7 });
    b.box(0.6, 0.08, 0.5, trim, 0, 1.12, -0.05).sph(0.2, 0x8a4fd0, 0, 1.15, -0.05, 1.2, 0.5, 1.2, { seg: 9 }).box(0.2, 0.14, 0.08, BRASS, 0, 1.22, -0.26).tor(0.31, 0.04, trim, 0, 0.92, 0.36, 0.35, 0, 0, { seg: 12, tseg: 4 });
    b.tor(0.15, 0.022, trim, 0, 1.4, 0.82, 0.4, 0, 0, { seg: 10, tseg: 4 });
    if (pole) { b.cyl(0.05, 0.05, pole, BRASS, 0, pole / 2, -0.05, 0, 0, 0, { seg: 8 }); for (let i = 0; i < Math.round(pole * 2); i++) if (i * 0.5 > 1.2 || i * 0.5 < 0.4) b.tor(0.055, 0.022, 0xffe9a0, 0, 0.12 + i * 0.5, -0.05, PI / 2 + 0.5, 0, 0, { seg: 7, tseg: 4 }); }
  }, s);
}
// the same horse with far fewer triangles, for the roundabouts beside the boards
function farGalloper(b, x, y, z, s, ry, coat, trim, pole) {
  const M = 0xffd24a, S = { sharp: true };
  b.at(x, y, z, ry, () => {
    b.sph(0.36, coat, 0, 0.84, -0.02, 0.85, 0.9, 1.75, { seg: 7 }).cyl(0.14, 0.23, 0.62, coat, 0, 1.2, 0.5, 0.45, 0, 0, { seg: 6, sharp: true }).sph(0.19, coat, 0, 1.5, 0.68, 0.85, 0.9, 1.1, { seg: 7 }).cyl(0.1, 0.15, 0.34, coat, 0, 1.4, 0.9, PI / 2 + 0.45, 0, 0, { seg: 6, sharp: true });
    for (const sx of [-1, 1]) { b.cone(0.06, 0.2, coat, sx * 0.1, 1.71, 0.6, -0.1, 0, sx * -0.2, { seg: 4 }).sph(0.045, 0x1b1f24, sx * 0.14, 1.54, 0.8, 1, 1, 1, { seg: 5 }).box(0.13, 0.42, 0.14, coat, sx * 0.17, 0.62, 0.64, -1.0, 0, 0, S).box(0.11, 0.34, 0.12, coat, sx * 0.17, 0.42, 0.74, 0.5, 0, 0, S).box(0.13, 0.12, 0.15, trim, sx * 0.17, 0.26, 0.64, 0.5, 0, 0, S).box(0.14, 0.42, 0.15, coat, sx * 0.18, 0.56, -0.64, 0.8, 0, 0, S).box(0.11, 0.36, 0.12, coat, sx * 0.18, 0.3, -0.84, 0.5, 0, 0, S).box(0.13, 0.12, 0.15, trim, sx * 0.18, 0.12, -0.94, 0.5, 0, 0, S); }
    b.box(0.13, 0.75, 0.24, M, 0, 1.38, 0.34, 0.45, 0, 0, S).box(0.14, 0.62, 0.2, M, 0, 0.8, -0.82, 0.35, 0, 0, S).box(0.66, 0.1, 0.52, trim, 0, 1.13, -0.05, 0, 0, 0, S).box(0.3, 0.16, 0.4, 0x8a4fd0, 0, 1.22, -0.05, 0, 0, 0, S).box(0.62, 0.12, 0.1, trim, 0, 0.98, 0.42, 0.4, 0, 0, S);
    b.cyl(0.05, 0.05, pole, BRASS, 0, pole / 2, -0.05, 0, 0, 0, { seg: 6 });
  }, s);
}
function gallopDef(name, coat, trim) {
  def(name, 'tall', 1.25, 3.1, 2.3, (b) => {
    b.cyl(0.6, 0.68, 0.16, trim, 0, 0.08, 0, 0, 0, 0, { seg: 18 }).tor(0.62, 0.04, BRASS, 0, 0.17, 0, PI / 2, 0, 0, { seg: 18 });
    for (let i = 0; i < 10; i++) b.sph(0.055, [0xffe27a, 0x8ff0ff, 0xff8ab0][i % 3], Math.cos(i * 0.628) * 0.66, 0.1, Math.sin(i * 0.628) * 0.66, 1, 1, 1, { seg: 5, glow: true, grad: 1 });
    galloperInto(b, 0, 0.35, 0, 1.12, 0, coat, trim, 2.3); b.cone(0.3, 0.24, trim, 0, 2.98, -0.06, 0, 0, 0, { seg: 10 }); starPt(b, 0, 2.98, 0.24, 0.16, 0xffe27a);
  });
}
gallopDef('gallopA', 0xfffaf2, 0xe8308a); gallopDef('gallopB', 0xbfe6ff, 0x5a3ad0); gallopDef('gallopC', 0xffc8dc, 0x18a7a0);
// a waltzer: a teacup to sit in, with bulbs round the saucer
def('teacup', 'low', 1.55, 1.0, 1.4, (b) => {
  const P = 0xff6fae, W = 0xfffaf2;
  b.cyl(0.72, 0.5, 0.12, W, 0, 0.12, 0, 0, 0, 0, { seg: 20 }).tor(0.7, 0.04, P, 0, 0.18, 0, PI / 2, 0, 0, { seg: 20 }).cyl(0.4, 0.46, 0.08, 0x6a2fb0, 0, 0.04, 0, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 12; i++) b.sph(0.05, [0xffe27a, 0x8ff0ff, 0xa6ff9a][i % 3], Math.cos(i * 0.5236) * 0.72, 0.1, Math.sin(i * 0.5236) * 0.72, 1, 1, 1, { seg: 5, glow: true, grad: 1 });
  b.cyl(0.54, 0.34, 0.66, W, 0, 0.53, 0, 0, 0, 0, { seg: 20 }).tor(0.54, 0.05, P, 0, 0.87, 0, PI / 2, 0, 0, { seg: 20 }).cyl(0.48, 0.48, 0.03, 0x5a2f6a, 0, 0.87, 0, 0, 0, 0, { seg: 16 }).tor(0.17, 0.05, P, 0.56, 0.58, 0, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 7; i++) b.sph(0.09, i % 2 ? P : 0x35c8c0, Math.sin(i * 0.9 - 2.7) * 0.475, 0.42 + (i % 2) * 0.0, Math.cos(i * 0.9 - 2.7) * 0.475, 1, 1, 0.8, { seg: 7 });
  for (const sx of [-1, 1]) { eyeInto(b, sx * 0.16, 0.66, 0.47, 0.085, sx * -0.1); b.sph(0.06, 0xff9ab0, sx * 0.3, 0.55, 0.4, 1, 0.7, 0.5, { seg: 6 }); } b.tor(0.075, 0.02, INK, 0, 0.55, 0.475, 0, 0, PI, { arc: PI, seg: 8 });
  b.cyl(0.05, 0.05, 0.14, BRASS, 0, 0.92, 0, 0, 0, 0, { seg: 7 }).cyl(0.2, 0.2, 0.04, BRASS, 0, 0.98, 0, 0, 0, 0, { seg: 14 });
});
def('rockHorse', 'low', 1.2, 1.05, 1.5, (b) => {
  // a little galloper on rockers, for hopping over
  galloperInto(b, 0, 0.0, -0.05, 0.6, 0, 0xfff6e8, 0x18a7a0, 0);
  for (const sx of [-1, 1]) { b.tor(0.95, 0.045, 0xe5383b, sx * 0.28, 1.0, 0, 0, PI / 2, -PI / 2 - 0.75, { arc: 1.5, seg: 12 }); }
  for (const z of [-0.5, 0, 0.5]) b.box(0.6, 0.05, 0.12, z ? 0xe5383b : BRASS, 0, 1.0 - Math.sqrt(0.9 - z * z) + 0.02, z, z * -1.1, 0, 0);
});

// ---- Storm Point ----
def('puffinRock', 'tall', 1.9, 2.9, 1.8, (b) => {
  // slabs of rock in layers, puffins on every ledge, a rock pool and a starfish
  const S = [0x8794a2, 0x9dabb8, 0x74818f];
  const slab = (x, y, z, w, h, d, c, ry) => { b.add(new THREE.CylinderGeometry(0.5, 0.56, h, 7), c, x, y + h / 2, z, 0, ry, 0, w, 1, d).add(new THREE.CylinderGeometry(0.44, 0.5, 0.07, 7), 0xc4d0d8, x, y + h + 0.03, z, 0, ry, 0, w, 1, d); };
  slab(0, 0, 0, 1.7, 0.7, 1.55, S[2], 0.2); slab(-0.12, 0.7, -0.1, 1.35, 0.62, 1.2, S[0], 0.9); slab(0.12, 1.32, -0.14, 1.05, 0.55, 0.95, S[1], 0.4); slab(-0.05, 1.87, -0.16, 0.72, 0.36, 0.7, S[0], 1.3);
  slab(0.62, 0, 0.5, 0.62, 0.42, 0.6, S[1], 0.6); slab(-0.62, 0, 0.55, 0.58, 0.3, 0.55, S[0], 1.6);
  puffinInto(b, -0.06, 2.26, -0.05, 0.86, 0.1); puffinInto(b, 0.5, 0.45, 0.6, 0.7, -0.3); puffinInto(b, -0.5, 1.36, 0.22, 0.68, 0.35);
  for (let i = 0; i < 8; i++) b.cap(0.055, 0.2 + (i % 3) * 0.12, i % 2 ? 0x6aa84a : 0x3f8a4f, -0.75 + i * 0.2, 0.52 - (i % 3) * 0.06, 0.74 - Math.abs(i - 3.5) * 0.05, 0.15, 0, 0);
  for (let a = 0; a < 5; a++) b.cap(0.055, 0.15, 0xff8a3c, 0.06 + Math.cos(a * 1.257) * 0.13, 0.95 + Math.sin(a * 1.257) * 0.13, 0.55, 0, 0, a * 1.257 + PI / 2);
  for (let i = 0; i < 6; i++) b.sph(0.13, 0xf6fbff, -0.8 + i * 0.32, 0.06, 0.86 - Math.abs(i - 2.5) * 0.04, 1, 0.6, 0.8, { seg: 7 });      // spray at its foot
});
def('sandbags', 'low', 1.7, 1.0, 0.95, (b) => {
  const bag = (x, y, c, z = 0) => b.sph(0.32, c, x, y, z, 0.98, 0.5, 1.15, { seg: 10 }).cap(0.035, 0.14, 0xa8894f, x, y + 0.02, z + 0.35, 0, 0, PI / 2);
  for (let i = 0; i < 3; i++) bag(-0.53 + i * 0.53, 0.15, i % 2 ? 0xd9c08a : 0xc9ae76); for (let i = 0; i < 2; i++) bag(-0.27 + i * 0.54, 0.42, i % 2 ? 0xc9ae76 : 0xdcc592); bag(-0.12, 0.66, 0xd2b880);
  b.at(0.42, 0.56, 0.02, 0, () => { b.cyl(0.13, 0.15, 0.06, 0xe5383b, 0, 0.03, 0, 0, 0, 0, { seg: 10 }).cyl(0.1, 0.1, 0.22, 0xffd27a, 0, 0.17, 0, 0, 0, 0, { glow: true, grad: 0.85, seg: 10 }).cone(0.14, 0.12, 0xe5383b, 0, 0.34, 0, 0, 0, 0, { seg: 10 }).tor(0.08, 0.015, 0x3a434d, 0, 0.42, 0, 0, 0, 0, { seg: 8 }); });
  puffinInto(b, -0.12, 0.76, 0.02, 0.32, 0.2);
});
// somebody's umbrella, inside out, bowling along in the gale
def('brolly', 'low', 1.7, 1.05, 1.2, (b) => {
  const c1 = 0xff5a6a, c2 = 0xfff6e4, n = 10, R = 0.66;
  b.at(0, 0, 0, 0, () => {
    const T = [[], []], m = [0.42, 0.52, 0], ax = [Math.cos(0.5), Math.sin(0.5), 0], P = (i, k) => { const a = (i / n) * PI * 2, r = k ? R : 0.05, along = k ? -0.42 : 0.1; const u = Math.cos(a) * r, w = Math.sin(a) * r; return [m[0] - 0.5 + ax[0] * along - ax[1] * u * 0.72, m[1] + 0.02 + ax[1] * along + ax[0] * u * 0.72, w * 0.8]; };
    for (let i = 0; i < n; i++) { const a = P(i, 0), c = P(i, 1), d = P(i + 1, 1); T[i % 2].push([a, c, d], [a, d, c]); b.cyl(0.014, 0.014, Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), C.steel, 0, 0, 0, 0, 0, 0, { seg: 4 }); const q = b.solid[b.solid.length - 1], v = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(); q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v), new THREE.Vector3(1, 1, 1))); b.sph(0.03, BRASS, c[0], c[1], c[2], 1, 1, 1, { seg: 5 }); }
    b.flat(T[0], c1, 0, 0, 0, 0, 0, 0, { grad: 0.95 }).flat(T[1], c2, 0, 0, 0, 0, 0, 0, { grad: 0.95 });
    b.cyl(0.028, 0.028, 1.1, 0x8a5a34, 0.38, 0.77 - 0.0, 0, 0, 0, 0.5 - PI / 2, { seg: 7 });
  });
  b.tor(0.1, 0.035, 0x8a5a34, 0.76, 0.93, 0, 0, 0, -0.5, { arc: PI, seg: 8 });
});
// a wave that has come over the rail and rolls up the boards: three side by side make one breaker right across
def('breaker', 'low', 2.2, 0.95, 1.5, (b) => {
  const W = 1.1, N = 4, D1 = 0x2fb0d0, D2 = 0x5fd4dc, D3 = 0x8fe6ee;
  const prof = [[0.02, -0.75], [0.3, -0.42], [0.62, -0.12], [0.82, 0.16], [0.84, 0.4], [0.68, 0.56], [0.5, 0.5], [0.3, 0.38], [0.02, 0.46]];      // the curl, seen from the side: (height, along)
  for (let i = 0; i < prof.length - 1; i++) { const [y0, z0] = prof[i], [y1, z1] = prof[i + 1], T = []; T.push([[-W, y0, z0], [W, y1, z1], [W, y0, z0]], [[-W, y0, z0], [-W, y1, z1], [W, y1, z1]]); b.flat(T.map(([a, c, d]) => [a, d, c]), i < 2 ? D2 : i < 5 ? D1 : i < 7 ? D3 : D2, 0, 0, 0, 0, 0, 0, { grad: 1 }); b.flat(T, i < 2 ? D2 : D1, 0, 0, 0, 0, 0, 0, { grad: 1 }); }
  for (let k = 0; k < 8; k++) { const x = -W + (k + 0.5) * (2 * W / 8), u = 0.13 + 0.07 * Math.abs(Math.sin(k * 1.9 + 0.6)); b.sph(u + 0.02, 0xffffff, x, 0.84 - u * 0.2, 0.3 + (k % 2) * 0.1, 1.15, 0.8, 1.1, { seg: 7, grad: 0.95 }); }
  for (let k = 0; k < 7; k++) b.sph(0.08 + (k * 5 % 4) * 0.025, 0xf2fbff, -W + 0.12 + k * 0.32, 0.05, 0.52 + (k % 3) * 0.07, 1.5, 0.7, 1.1, { seg: 6, grad: 0.95 });
  // a merry face under the curl: these waves only want to play
  for (const sx of [-1, 1]) { eyeInto(b, sx * 0.2, 0.5, 0.58, 0.14); b.sph(0.08, 0xff9ab8, sx * 0.46, 0.34, 0.47, 1.1, 0.7, 0.4, { seg: 7, grad: 1 }); }
  b.tor(0.12, 0.03, INK, 0, 0.32, 0.5, 0, 0, PI, { arc: PI, seg: 9 }).sph(0.07, 0xff6a8a, 0, 0.23, 0.48, 1, 0.7, 0.4, { seg: 6, grad: 1 });
  for (let k = 0; k < 6; k++) b.box(0.04, 0.03, 0.7, 0xe6fbff, -W + 0.2 + k * 0.36, 0.38, -0.33, -0.78, 0, 0, { sharp: true, grad: 1 });
});

// ---- Sandcastle Bay ----
def('bucketPies', 'low', 1.5, 1.0, 1.1, (b) => {
  // three sand pies straight out of the bucket, with paper flags, and the bucket itself
  for (const [x, z, r, h, f] of [[-0.42, 0.05, 0.3, 0.5, 0xe5383b], [0.12, -0.16, 0.34, 0.6, 0x2f86e0], [0.02, 0.36, 0.2, 0.32, 0]]) { b.cyl(r * 0.78, r, h, SAND, x, h / 2, z, 0, 0, 0, { seg: 12 }).tor(r * 0.9, 0.035, SAND_LT, x, h * 0.45, z, PI / 2, 0, 0, { seg: 12 }); for (let i = 0; i < 6; i++) b.box(r * 0.36, 0.1, r * 0.24, SAND_LT, x + Math.sin(i * 1.047) * r * 0.66, h + 0.04, z + Math.cos(i * 1.047) * r * 0.66, 0, i * 1.047, 0); if (f) b.cyl(0.015, 0.015, 0.36, 0xfff6e0, x, h + 0.2, z, 0, 0, 0, { seg: 5 }).box(0.2, 0.13, 0.015, f, x + 0.1, h + 0.31, z).box(0.2, 0.04, 0.02, 0xffffff, x + 0.1, h + 0.31, z); }
  b.at(0.52, 0.24, 0.2, 0, () => { b.cyl(0.24, 0.17, 0.4, 0xe5383b, 0, 0, 0, PI / 2 - 0.25, 0, 0.3, { seg: 14 }).cyl(0.255, 0.255, 0.05, 0xffc928, -0.05, 0.05, 0.2, PI / 2 - 0.25, 0, 0.3, { seg: 14 }).cyl(0.2, 0.2, 0.02, 0x8a1f24, -0.055, 0.055, 0.225, PI / 2 - 0.25, 0, 0.3, { seg: 12 }); });
  b.sph(0.62, SAND_D, 0, 0.0, 0.02, 1.15, 0.12, 0.85, { seg: 12 }); starfishInto(b, -0.4, 0.12, 0.5, 0.16, 0xff8a5a);
});
function starfishInto(b, x, y, z, r, col, flat = true) { b.sph(r * 0.45, col, x, y, z, 1, flat ? 0.6 : 1, flat ? 1 : 0.6, { seg: 6 }); for (let a = 0; a < 5; a++) { const t = a * 1.257, c = Math.cos(t) * r * 0.62, u = Math.sin(t) * r * 0.62; b.add(new THREE.ConeGeometry(r * 0.32, r * 1.1, 5), col, x + c, y + (flat ? 0 : u), z + (flat ? u : 0), flat ? PI / 2 : 0, 0, flat ? t - PI / 2 : t - PI / 2); } }
export { starfishInto };
def('duckRing', 'low', 1.45, 1.05, 1.3, (b) => {
  // a blow-up duck swimming ring
  const Y = 0xffd83a, O = 0xff8a2a;
  b.add(new THREE.TorusGeometry(0.44, 0.22, 10, 20), Y, 0, 0.23, -0.06, PI / 2, 0, 0); for (let a = 0; a < 6; a++) b.add(new THREE.TorusGeometry(0.44, 0.224, 10, 4, 0.34), a % 2 ? 0xffffff : 0x58c8f0, 0, 0.23, -0.06, PI / 2, 0, a * 1.047 + 0.5);
  b.cap(0.15, 0.2, Y, 0, 0.5, 0.42, 0.1, 0, 0).sph(0.23, Y, 0, 0.78, 0.44, 1, 0.95, 1, { seg: 12 }).sph(0.1, O, 0, 0.72, 0.68, 1.2, 0.45, 1.2, { seg: 8 }).sph(0.09, 0xe86a1a, 0, 0.68, 0.66, 1.1, 0.4, 1.1, { seg: 7 });
  for (const sx of [-1, 1]) { eyeInto(b, sx * 0.1, 0.86, 0.62, 0.062); b.sph(0.18, 0xf7c41f, sx * 0.55, 0.4, -0.06, 0.5, 0.8, 1.3, { seg: 8 }); }
  b.cone(0.14, 0.26, Y, 0, 0.5, -0.66, -0.7, 0, 0, { seg: 6 }).cone(0.05, 0.16, Y, 0.03, 1.02, 0.4, 0, 0, -0.3, { seg: 5 });
});
// the pieces of the big sandcastle Robyn runs through
def('sandWall', 'low', 2.2, 0.95, 0.9, (b) => {
  b.box(2.2, 0.66, 0.6, SAND, 0, 0.33, 0).box(2.2, 0.12, 0.76, SAND_D, 0, 0.06, 0).box(2.2, 0.1, 0.72, SAND_LT, 0, 0.66, 0);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) b.box(0.42, 0.19, 0.04, r % 2 ? SAND_LT : SAND_D, -0.8 + i * 0.54 - r * 0.12, 0.24 + r * 0.24, 0.31);
  for (let i = 0; i < 4; i++) b.box(0.32, 0.24, 0.5, SAND_LT, -0.825 + i * 0.55, 0.82, 0);
  for (let i = 0; i < 5; i++) b.sph(0.075, [0xff8fb8, 0xffffff, 0x7ad8e8][i % 3], -0.88 + i * 0.44, 0.1, 0.42, 1, 0.8, 0.8, { seg: 6 });
});
def('sandGate', 'tall', 2.0, 3.6, 1.9, (b) => {
  // a gate tower: the biggest turret on the beach
  b.sph(1.0, SAND_D, 0, 0.02, 0, 1, 0.2, 0.95, { seg: 14 });
  turretSandInto(b, 0, 0.05, 0, 0.88, 2.2, { m: 9 }); turretSandInto(b, 0, 2.2, 0, 0.5, 0.62, { m: 7, cone: 0x2f9ae0, flag: 0xff5a6a });
  b.box(0.24, 0.4, 0.06, SAND_DD, 0, 1.55, 0.8).cyl(0.12, 0.12, 0.06, SAND_DD, 0, 1.75, 0.8, PI / 2, 0, 0, { seg: 8 });
  b.box(0.7, 0.9, 0.04, 0xff5a6a, 0, 0.75, 0.9).flat([[[-0.35, 0.3, 0.9], [0, 0.1, 0.9], [0.35, 0.3, 0.9]]], 0xff5a6a); starfishInto(b, 0, 0.82, 0.95, 0.2, 0xffe27a, false);
  for (let i = 0; i < 10; i++) { const a = i * 0.36 - 0.05; b.sph(0.1, [0xff8fb8, 0xffffff, 0x7ad8e8][i % 3], Math.cos(a) * 0.92, 0.12, Math.sin(a) * 0.86, 1, 0.6, 1, { seg: 6 }); }
});

// (the busiest of these need no extra sides on their round parts)
for (const [k, l] of [[1, ['puppets', 'fortune', 'photoBoard', 'popcorn', 'cart', 'boat', 'hutA', 'hutB', 'hutC', 'bandTuba', 'bandTrumpet', 'bandCymbal', 'castleOb', 'sandGate', 'sandWall', 'breaker', 'puffinRock', 'buoyBig', 'anchorOb', 'lobster', 'teacup', 'bassDrum', 'chips', 'bucketPies', 'duckRing', 'brolly']], [0.78, ['containerA', 'containerB', 'containerC', 'pots', 'potStack', 'coneSplat', 'sandbags', 'gallopA', 'gallopB', 'gallopC', 'rockHorse', 'bigConeA', 'bigConeB', 'bigConeC']]]) for (const n of l) { const f = DEF[n].fn; DEF[n].fn = (b) => { b.detail = k; f(b); }; }
for (const n of ['gallopA', 'gallopB', 'gallopC', 'rockHorse', 'puppets', 'containerA', 'containerB', 'containerC', 'popcorn', 'fortune', 'bandTuba', 'bandTrumpet', 'bandCymbal', 'anchorOb', 'sandWall', 'pots', 'potStack', 'photoBoard', 'boat']) DEF[n].square = true;

// smugglers' cove: a cluster of glowing crystals and a pile of treasure
function crystalInto(b, x, y, z, s, col, lean = 0, ry = 0) {
  b.add(new THREE.OctahedronGeometry(1), col, x, y + s * 1.25, z, lean, ry, lean * 0.7, s * 0.34, s * 1.3, s * 0.34, { glow: true, grad: 0.55 });
}
// A six-sided crystal growing from (x, y, z) along its own axis; every side has its own shade, so it reads as cut stone although it glows.
export function gemPrismInto(b, x, y, z, h, r, col, rx = 0, rz = 0, ry = 0) {
  const base = new THREE.Color(col), hi = base.clone().lerp(new THREE.Color(0xffffff), 0.55).getHex(), T = [1, 0.62, 0.42, 0.55, 0.8, 0.95].map((k) => shade(col, k));
  const body = new THREE.CylinderGeometry(r, r * 0.72, h * 0.7, 6, 1, true).toNonIndexed().translate(0, h * 0.35, 0), tip = new THREE.ConeGeometry(r, h * 0.3, 6, 1, true).toNonIndexed().translate(0, h * 0.85, 0);
  b.add(body, (px, py, pz, i) => T[Math.floor(i / 6) % 6], x, y, z, rx, ry, rz, 1, 1, 1, { glow: true, grad: 0.45 });
  b.add(tip, (px, py, pz, i) => { const k = Math.floor(i / (tip.attributes.position.count / 6)) % 6; return k === 0 || k === 5 ? hi : T[k]; }, x, y, z, rx, ry, rz, 1, 1, 1, { glow: true, grad: 0.85 });
}
// Round cartoon eyes looking along +z, and a smile under them: (x, y, z) is the point between the eyes.
export function palFaceInto(b, x, y, z, s = 1, gap = 0.16, o = {}) {
  for (const sx of [-1, 1]) {
    b.sph(0.085 * s, 0xffffff, x + sx * gap * s, y, z, 1, 1.2, 0.55, { seg: 9, grad: 1 }).sph(0.05 * s, 0x1b1f24, x + sx * (gap - 0.012) * s, y - 0.006 * s, z + 0.036 * s, 1, 1.15, 0.5, { seg: 8, grad: 1 }).sph(0.018 * s, 0xffffff, x + sx * (gap - 0.012) * s + 0.018 * s, y + 0.026 * s, z + 0.062 * s, 1, 1, 0.5, { seg: 5, grad: 1 });
    if (o.cheek) b.sph(0.06 * s, o.cheek, x + sx * (gap + 0.13) * s, y - 0.13 * s, z - 0.03 * s, 1, 0.65, 0.4, { seg: 7, grad: 1 });
  }
  if (o.smile !== false) b.tor(0.085 * s, 0.016 * s, o.mouth || 0x4a2420, x, y - 0.13 * s, z + 0.005, 0, 0, PI, { arc: PI, seg: 9 });
}
def('crystal', 'tall', 1.85, 3.0, 1.7, (b) => {
  // a great geode, split open: chiselled rock outside, a fan of glowing crystals growing out of a sparkling hollow
  const R = [0x4a5a68, 0x5d6f7e, 0x3a4856];
  for (const [x, y, z, r, c] of [[0, 0.3, -0.25, 0.78, 0], [-0.62, 0.3, 0.12, 0.45, 1], [0.62, 0.3, 0.1, 0.46, 2], [-0.42, 0.75, -0.35, 0.5, 2], [0.45, 0.8, -0.38, 0.52, 1], [0.12, 0.14, 0.55, 0.3, 1], [-0.4, 0.12, 0.58, 0.24, 0]]) b.add(new THREE.DodecahedronGeometry(1), R[c], x, y, z, x * 2, y * 3, z, r, r * 0.85, r);
  b.sph(0.52, 0x1c2f4a, 0, 0.72, 0.02, 1.05, 0.8, 0.8, { seg: 12 });
  gemPrismInto(b, 0, 0.55, -0.05, 2.4, 0.33, 0x3fe6ff, 0.02, 0.03, 0.3);
  gemPrismInto(b, 0.24, 0.5, 0.05, 1.85, 0.26, 0xff6fe0, 0.12, -0.36, 0.6);
  gemPrismInto(b, -0.26, 0.5, 0.03, 1.7, 0.25, 0x6dffb4, 0.1, 0.4, 0.2);
  gemPrismInto(b, 0.38, 0.45, 0.2, 1.05, 0.18, 0xb48cff, 0.42, -0.62, 0.9);
  gemPrismInto(b, -0.36, 0.42, 0.22, 0.95, 0.17, 0x3fe6ff, 0.45, 0.66, 0.1);
  gemPrismInto(b, 0.02, 0.4, 0.34, 0.95, 0.19, 0xff6fe0, 0.75, 0.05, 0.5);
  for (const [x, z, h] of [[-0.74, 0.42, 0.42], [0.74, 0.4, 0.36], [0.4, 0.72, 0.3]]) gemPrismInto(b, x, 0.18, z, h, 0.08, 0x6dffb4, 0.3, x > 0 ? -0.4 : 0.4);
});
function chestInto(b, w, h, d, open) {
  b.box(w, h, d, 0x8a5a3c, 0, h / 2, 0);
  for (const sx of [-0.36, 0, 0.36]) b.box(0.07, h + 0.02, d + 0.03, C.gold, sx * w, h / 2, 0);
  b.box(w + 0.03, 0.07, d + 0.03, 0x5c3a25, 0, h - 0.03, 0);
  if (open) {
    b.add(new THREE.CylinderGeometry(d / 2, d / 2, w, 10, 1, false, 0, PI), 0x8a5a3c, 0, h + d * 0.36, -d * 0.52, 0.5, 0, PI / 2);
    for (let i = 0; i < 12; i++) b.sph(0.085, i % 3 ? 0xffd24a : 0xffef9a, (i % 4 - 1.5) * w * 0.2, h + 0.05 + (i % 3) * 0.04, (Math.floor(i / 4) - 1) * d * 0.25, 1, 0.5, 1, { glow: true, seg: 6, grad: 0.8 });
    b.add(new THREE.OctahedronGeometry(0.12), 0xff5a7a, w * 0.2, h + 0.2, 0.05, 0, 0.5, 0, 1, 1, 1, { glow: true, grad: 0.7 }).add(new THREE.OctahedronGeometry(0.1), 0x58e6ff, -w * 0.22, h + 0.18, -0.08, 0, 0.2, 0, 1, 1, 1, { glow: true, grad: 0.7 });
  } else {
    b.add(new THREE.CylinderGeometry(d / 2, d / 2, w, 10, 1, false, 0, PI), 0x9a6746, 0, h, 0, 0, 0, PI / 2);
    b.box(0.14, 0.18, 0.04, C.gold, 0, h - 0.02, d / 2 + 0.02);
  }
}
// A parrot in a spotted neckerchief, about 0.8 s high, facing +z.
export function parrotInto(b, x, y, z, s = 1, ry = 0) {
  b.at(x, y, z, ry, () => {
    const R = 0xe8432f;
    b.sph(0.22, R, 0, 0.34, 0, 0.95, 1.35, 0.9, { seg: 12 }).sph(0.17, 0xffb03a, 0, 0.3, 0.1, 0.8, 1.2, 0.7, { seg: 10 }).sph(0.2, R, 0, 0.72, 0.02, 1, 1, 1, { seg: 12 });
    b.sph(0.13, 0xfff3e0, 0, 0.7, 0.12, 1.1, 0.9, 0.6, { seg: 9 }).cone(0.09, 0.2, 0x2a2f36, 0, 0.66, 0.24, 2.1, 0, 0, { seg: 8 });
    palFaceInto(b, 0, 0.76, 0.18, 0.75, 0.13, { smile: false });
    for (const sx of [-1, 1]) b.sph(0.15, 0x2f7fe0, sx * 0.2, 0.36, -0.03, 0.4, 1.4, 0.9, { seg: 9 }).sph(0.09, 0xffc928, sx * 0.22, 0.48, 0.02, 0.4, 1, 0.9, { seg: 7 }).sph(0.05, 0x5a4636, sx * 0.08, 0.03, 0.06, 1, 0.5, 1.4, { seg: 6 });
    b.box(0.14, 0.42, 0.05, 0x2f7fe0, 0, 0.12, -0.24, 0.5, 0, 0.06).box(0.09, 0.4, 0.05, R, 0.07, 0.12, -0.22, 0.5, 0, -0.1);
    for (let i = 0; i < 3; i++) b.cone(0.035, 0.18, [R, 0xffc928, R][i], (i - 1) * 0.06, 0.94, -0.03, -0.3, 0, (1 - i) * 0.4, { seg: 6 });
  }, s);
}
// A mound of gold coins and gems, round and glowing, r across and h high.
export function goldHeapInto(b, x, y, z, r, h, d = r, n = 26) {
  b.sph(1, 0xf2ae2c, x, y, z, r, h, d, { seg: 14, grad: 0.6 });
  for (let i = 0; i < n; i++) { const a = i * 2.399, u = Math.sqrt((i + 0.5) / n) * 0.94, k = Math.sqrt(1 - u * u); b.cyl(0.085, 0.085, 0.03, i % 3 ? 0xffd24a : 0xfff0a0, x + Math.cos(a) * u * r, y + k * h + 0.012, z + Math.sin(a) * u * d, Math.sin(a) * u * 0.8 + (i % 4) * 0.12, 0, -Math.cos(a) * u * 0.8, { seg: 6, glow: true, grad: 0.75, sharp: true }); }
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.6, u = 0.6; b.add(new THREE.OctahedronGeometry(0.1), [0xff4a7a, 0x3fd8ff, 0x7dff9a, 0xc88cff][i], x + Math.cos(a) * u * r, y + 0.82 * h + 0.05, z + Math.sin(a) * u * d, 0.3, a, 0, 1, 1.1, 1, { glow: true, grad: 0.55 }); }
}
// A sea chest w wide, h high and d deep: planked, bound in brass, with a heart-shaped lock plate; its lid is a rounded barrel.
export function seaChestInto(b, w, h, d, open = false) {
  const W1 = 0x9a5a34, W2 = 0x7d4526, BR = 0xe0a83a;
  b.box(w - 0.04, h, d - 0.04, W2, 0, h / 2, 0);
  for (let i = 0; i < 3; i++) for (const sz of [-1, 1]) b.box(w - 0.1, h / 3 - 0.025, 0.05, i % 2 ? W1 : 0xa86640, 0, h * (i + 0.5) / 3, sz * (d / 2 - 0.02));
  const lid = (yy, zz, rx) => {
    const g = new THREE.CylinderGeometry(d / 2, d / 2, w, 12, 1, false, 0, PI); b.add(g, W1, 0, yy, zz, rx, 0, PI / 2);
    for (const sx of [-0.4, 0, 0.4]) b.add(new THREE.TorusGeometry(d / 2 + 0.005, 0.035, 6, 14, PI), BR, sx * w, yy, zz, rx, PI / 2, 0);
  };
  if (open === 'none') b.box(w - 0.1, 0.02, d - 0.1, 0x3a2014, 0, h - 0.01, 0); else if (open) { lid(h + d * 0.456, -d * 0.296, -1.15); b.box(w - 0.04, 0.04, d - 0.05, 0x5a321c, 0, h + d * 0.456, -d * 0.296, -1.15, 0, 0); } else lid(h, 0, 0);
  for (const sx of [-0.4, 0.4]) b.box(0.09, h + 0.02, d + 0.03, BR, sx * w, h / 2, 0);
  for (const y of [0.05, h - 0.04]) b.box(w + 0.03, 0.08, d + 0.03, BR, 0, y, 0);
  for (const sx of [-1, 1]) b.sph(0.045, 0xffe08a, sx * 0.4 * w, h * 0.5, d / 2 + 0.02, 1, 1, 0.6, { seg: 6 }).tor(0.09, 0.022, C.iron, sx * (w / 2 + 0.04), h * 0.55, 0, 0, PI / 2, 0, { seg: 9 });
  b.box(0.2, 0.24, 0.05, 0xffd05a, 0, h - 0.06, d / 2 + 0.03).cyl(0.035, 0.035, 0.03, 0x2a1d14, 0, h - 0.03, d / 2 + 0.06, PI / 2, 0, 0, { seg: 7 }).box(0.03, 0.08, 0.03, 0x2a1d14, 0, h - 0.09, d / 2 + 0.06);
}
def('treasure', 'tall', 1.8, 2.95, 1.6, (b) => { b.detail = 1;
  // a hoard piled up in a hurry: a sea chest, a keg and an open chest full of gold, with the ship's parrot on guard
  b.at(0, 0, 0, 0.06, () => seaChestInto(b, 1.62, 0.72, 1.1, false));
  b.at(0.06, 1.12, -0.02, -0.12, () => { b.box(1.3, 0.1, 0.95, C.woodDark, 0, 0.03, 0); seaChestInto(b, 1.2, 0.52, 0.8, true); goldHeapInto(b, 0, 0.5, 0.02, 0.52, 0.24, 0.32, 16); });
  parrotInto(b, -0.16, 1.86, 0.12, 1.12, 0.15);
  b.at(-0.66, 0, 0.62, 0.3, () => barrelInto(b, 0.21, 0.5, 0xa86640));
  for (let i = 0; i < 7; i++) b.cyl(0.09, 0.09, 0.035, i % 2 ? 0xffd24a : 0xfff0a0, 0.1 + (i % 4) * 0.17, 0.03 + (i > 3 ? 0.035 : 0), 0.7 - (i % 3) * 0.05, 0, 0, 0, { glow: true, grad: 0.8, seg: 7, sharp: true });
  b.sph(0.06, 0xffffff, 0.62, 1.05, 0.5, 1, 1, 1, { seg: 7 });
  for (let i = 0; i < 8; i++) b.sph(0.045, 0xfbf6ff, 0.62 + Math.sin(i * 0.5) * 0.1, 1.2 - i * 0.09, 0.57, 1, 1, 1, { seg: 6, grad: 1 });      // a string of pearls over the edge
});
def('kegs', 'low', 1.8, 0.98, 1.2, (b) => { b.detail = 1;
  // two fat kegs of ginger beer side by side on a cradle, their painted ends toward Robyn, one with a tap
  const keg = (x, col, head) => {
    b.cyl(0.42, 0.36, 0.5, col, x, 0.52, 0.25, PI / 2, 0, 0, { seg: 14, grad: 0.85 }).cyl(0.36, 0.42, 0.5, col, x, 0.52, -0.25, PI / 2, 0, 0, { seg: 14, grad: 0.85 });
    for (const z of [-0.42, -0.14, 0.14, 0.42]) { const r = 0.425 - Math.abs(z) * 0.1 + 0.012; b.cyl(r, r, 0.07, 0x3a444e, x, 0.52, z, PI / 2, 0, 0, { seg: 14 }); }
    b.cyl(0.33, 0.33, 0.04, head, x, 0.52, 0.5, PI / 2, 0, 0, { seg: 14, grad: 0.9 }).tor(0.345, 0.035, 0x6b4226, x, 0.52, 0.51, 0, 0, 0, { seg: 16 });
  };
  keg(-0.44, 0xb5713c, 0xf3e2bd); keg(0.44, 0xa35f32, 0xf3e2bd);
  b.sph(0.12, 0xd8342f, -0.44, 0.54, 0.53, 1, 1, 0.3, { seg: 10 }); for (const sx of [-1, 1]) b.box(0.34, 0.06, 0.03, 0x2a2f36, -0.44, 0.54, 0.535, 0, 0, sx * 0.7);
  b.cyl(0.04, 0.05, 0.2, 0xe0a83a, 0.44, 0.42, 0.62, PI / 2, 0, 0, { seg: 8 }).cyl(0.03, 0.03, 0.14, 0xe0a83a, 0.44, 0.36, 0.7, 0, 0, 0, { seg: 7 }).box(0.14, 0.04, 0.04, 0xd8342f, 0.44, 0.52, 0.66);
  for (const z of [-0.34, 0.34]) b.box(1.7, 0.16, 0.14, 0x5c4030, 0, 0.09, z); for (const sx of [-1, 1]) b.box(0.12, 0.26, 0.9, 0x7b5a3c, sx * 0.86, 0.16, 0);
});
def('chestLow', 'low', 1.5, 0.98, 1.1, (b) => {
  // a sea chest left open on the boards, so full of gold that a hermit crab has moved in
  b.at(0, 0, 0, 0, () => { seaChestInto(b, 1.4, 0.6, 1.0, 'none'); });
  goldHeapInto(b, 0, 0.56, 0.0, 0.62, 0.3, 0.43, 28);
  b.sph(0.2, 0xff8a5a, 0.3, 0.86, 0.12, 1, 0.75, 1, { seg: 10 }).sph(0.13, 0xffd0a8, 0.34, 0.98, 0.08, 1, 1, 1, { seg: 8 });
  for (const sx of [-1, 1]) b.cyl(0.02, 0.02, 0.14, 0xe8492f, 0.3 + sx * 0.07, 0.98, 0.3, 0, 0, 0, { seg: 5 }).sph(0.05, 0xffffff, 0.3 + sx * 0.07, 1.06, 0.31, 1, 1, 1, { seg: 7, grad: 1 }).sph(0.026, 0x1b1f24, 0.3 + sx * 0.07, 1.06, 0.355, 1, 1, 0.5, { seg: 6, grad: 1 }).sph(0.085, 0xe8492f, 0.3 + sx * 0.24, 0.86, 0.32, 1, 0.8, 0.8, { seg: 7 });
});
def('ropeAnchor', 'low', 1.55, 0.95, 1.2, (b) => { b.detail = 1;
  // a great coil of rope with an anchor resting on it
  for (let i = 0; i < 5; i++) b.tor(0.56 - (i % 2) * 0.03, 0.085, i % 2 ? 0xc9ab72 : 0xdcc08a, -0.08, 0.085 + i * 0.145, -0.05, PI / 2, 0, i * 0.7, { seg: 18, tseg: 7 });
  b.cyl(0.46, 0.46, 0.06, 0x3a2c20, -0.08, 0.5, -0.05, 0, 0, 0, { seg: 12 });
  const A = 0x46566a, L = 0x6b7f96;
  b.at(0.12, 0.42, 0.5, 0, () => {
    b.cyl(0.055, 0.075, 0.86, A, 0, 0.05, 0, -0.55, 0, 0.0, { seg: 8 }).tor(0.36, 0.065, L, 0, -0.02, 0.1, -0.55, 0, PI, { arc: PI, seg: 14, tseg: 8 }).box(0.5, 0.09, 0.09, A, 0, 0.3, -0.14).tor(0.1, 0.03, L, 0, 0.45, -0.25, -0.55, 0, 0, { seg: 10 });
    for (const sx of [-1, 1]) b.cone(0.1, 0.2, L, sx * 0.37, 0.05, 0.05, -0.55, 0, 0, { seg: 5 });
  });
});
def('moleCrew', 'tall', 1.5, 2.75, 1.4, (b) => { b.detail = 1;
  // one of the smugglers: a short-sighted mole in a striped jersey, on lookout on top of a barrel with his lantern
  const F = 0x4a4458, P = 0xffa8b4, S1 = 0xf6efe2, S2 = 0x2f5fa8;
  barrelInto(b, 0.62, 1.02, 0xa8683c, 0x39434d);
  b.add(new THREE.SphereGeometry(0.52, 18, 14), (x, y) => (Math.floor((y + 3) / 0.13) % 2 ? S1 : S2), 0, 1.45, 0, 0, 0, 0, 1, 1.0, 0.9);
  b.sph(0.43, F, 0, 2.05, 0.04, 1.05, 0.95, 0.95, { seg: 14 }).cone(0.2, 0.36, 0x6a6078, 0, 2.0, 0.5, PI / 2, 0, 0, { seg: 10 }).sph(0.1, P, 0, 2.02, 0.68, 1.1, 0.9, 0.8, { seg: 9 });
  for (const sx of [-1, 1]) {
    b.tor(0.13, 0.025, 0xe0a83a, sx * 0.17, 2.16, 0.4, 0.1, sx * 0.2, 0, { seg: 12 }).sph(0.115, 0xdff4ff, sx * 0.17, 2.16, 0.385, 1, 1, 0.35, { seg: 9, grad: 1 }).sph(0.045, 0x1b1f24, sx * 0.15, 2.15, 0.44, 1, 1, 0.4, { seg: 7, grad: 1 });      // specs
    b.sph(0.15, F, sx * 0.3, 0.98 + 0.08, 0.34, 1, 0.6, 1.3, { seg: 8 }).sph(0.1, P, sx * 0.3, 1.06, 0.5, 1, 0.6, 1, { seg: 7 });
  }
  b.cap(0.1, 0.34, 0x2f5fa8, -0.52, 1.52, 0.18, 0.7, 0, -0.5).sph(0.13, P, -0.6, 1.4, 0.42, 1, 1, 1, { seg: 8 });
  b.cap(0.1, 0.34, 0x2f5fa8, 0.5, 1.6, 0.18, 1.0, 0, 0.5).sph(0.13, P, 0.56, 1.62, 0.44, 1, 1, 1, { seg: 8 });
  // the hat, turned up at three corners, and a lantern held up to see by
  b.sph(0.4, 0x6a3f8a, 0, 2.38, 0, 1, 0.85, 1, { seg: 12 });
  for (const a of [0, 2.09, 4.19]) b.box(1.06, 0.24, 0.07, 0x6a3f8a, Math.sin(a) * 0.36, 2.46, Math.cos(a) * 0.36, 0, a, 0).box(1.08, 0.05, 0.085, 0xe0a83a, Math.sin(a) * 0.36, 2.58, Math.cos(a) * 0.36, 0, a, 0);
  b.sph(0.1, 0xd8342f, 0, 2.48, 0.41, 1, 1, 0.4, { seg: 8 });
  b.tor(0.1, 0.018, C.iron, 0.58, 1.55, 0.56, 0, 0, 0, { seg: 9 }).cyl(0.13, 0.13, 0.28, 0xffc860, 0.58, 1.28, 0.56, 0, 0, 0, { seg: 8, glow: true, grad: 0.8 }).cone(0.18, 0.14, C.iron, 0.58, 1.46, 0.56, 0, 0, 0, { seg: 8 }).cyl(0.16, 0.16, 0.05, C.iron, 0.58, 1.13, 0.56, 0, 0, 0, { seg: 8 });
});
def('goldWall', 'tall', 1.9, 2.5, 5.6, (b) => { b.detail = 1;
  // for the set piece: one stretch of the great hoard that runs down the middle lane (laid end to end it makes one long ridge of gold)
  b.box(1.85, 0.42, 5.55, 0x6b4226, 0, 0.21, 0); for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) b.box(0.08, 0.5, 0.12, 0xe0a83a, sx * 0.92, 0.24, -2.4 + i * 0.96);
  goldHeapInto(b, 0, 0.38, 1.4, 0.88, 0.8, 1.45, 26); goldHeapInto(b, 0, 0.38, -1.4, 0.88, 1.0, 1.45, 26);
  b.at(-0.1, 1.05, 1.5, 0.35, () => { seaChestInto(b, 1.1, 0.5, 0.75, true); goldHeapInto(b, 0, 0.48, 0.02, 0.46, 0.22, 0.3, 12); });
  b.at(0.1, 1.2, -1.3, -0.3, () => seaChestInto(b, 0.95, 0.46, 0.7, false));
  gemPrismInto(b, 0.55, 0.9, 0.2, 1.1, 0.16, 0xff6fe0, 0.1, -0.25); gemPrismInto(b, -0.5, 1.0, -0.2, 1.3, 0.18, 0x3fe6ff, -0.1, 0.2); gemPrismInto(b, -0.45, 0.8, -2.2, 0.9, 0.14, 0x6dffb4, 0, 0.3);
  // a tall jug, a crown on a cushion
  b.sph(0.24, 0xe0a83a, 0.42, 1.3, -0.5, 1, 1.2, 1, { seg: 10 }).cyl(0.08, 0.12, 0.3, 0xe0a83a, 0.42, 1.68, -0.5, 0, 0, 0, { seg: 9 }).tor(0.12, 0.03, 0xffe08a, 0.42, 1.84, -0.5, PI / 2, 0, 0, { seg: 10 });
  b.cyl(0.24, 0.2, 0.2, 0xffd24a, 0.1, 1.98, -1.3, 0, 0, 0, { seg: 10, glow: true, grad: 0.7 }); for (let i = 0; i < 5; i++) b.sph(0.055, [0xff4a7a, 0x3fd8ff][i % 2], 0.1 + Math.sin(i * 1.257) * 0.23, 2.14, -1.3 + Math.cos(i * 1.257) * 0.23, 1, 1, 1, { seg: 6, glow: true });
});
// frosty pier: a giant snowman and a decorated fir tree in a tub
def('snowman', 'tall', 1.75, 3.1, 1.6, (b) => { b.detail = 1;
  const W = 0xf6f9ff, W2 = 0xdde9f8, K = 0x20252e;
  b.sph(0.86, W2, 0, 0.1, 0, 1.0, 0.22, 0.95, { seg: 12 });
  b.sph(0.8, W, 0, 0.72, 0, 1, 0.92, 0.95, { seg: 16 }).sph(0.6, W, 0, 1.72, 0, 1, 0.92, 0.95, { seg: 16 }).sph(0.5, W, 0, 2.42, 0.02, 1.06, 0.95, 1, { seg: 16 });
  for (const [x, y, r] of [[-0.5, 1.08, 0.18], [0.42, 1.2, 0.2], [0.62, 0.4, 0.2], [-0.66, 0.42, 0.18]]) b.sph(r, W2, x, y, 0.42, 1, 0.7, 0.6, { seg: 8 });
  // the face: a big carrot, bright eyes, rosy cheeks and a wide grin of coal
  b.cone(0.11, 0.56, 0xff8a2a, 0, 2.4, 0.74, PI / 2 + 0.08, 0, 0, { seg: 9 }).tor(0.075, 0.012, 0xd9681a, 0, 2.4, 0.66, 0, 0, 0, { seg: 9 }).tor(0.05, 0.01, 0xd9681a, 0, 2.4, 0.8, 0, 0, 0, { seg: 9 });
  palFaceInto(b, 0, 2.58, 0.46, 1.25, 0.15, { smile: false });
  for (const sx of [-1, 1]) b.sph(0.1, 0xffa0a8, sx * 0.34, 2.36, 0.37, 1, 0.7, 0.4, { seg: 8, grad: 1 }).box(0.17, 0.045, 0.05, K, sx * 0.2, 2.76, 0.42, 0, 0, sx * -0.22);
  for (let i = -3; i <= 3; i++) b.sph(0.045, K, i * 0.085, 2.17 + Math.abs(i) ** 1.6 * 0.017, 0.485 - Math.abs(i) * 0.02, 1, 1, 0.6, { seg: 6, grad: 1 });
  for (const y of [1.45, 1.75]) b.sph(0.08, 0xd8342f, 0, y, 0.57, 1, 1, 0.5, { seg: 8 });
  // a striped scarf blowing out to one side
  b.add(new THREE.TorusGeometry(0.46, 0.13, 9, 22), (x, y, z) => (Math.floor((Math.atan2(z, x) + PI) / 0.45) % 2 ? 0xd8342f : 0xfff6e6), 0, 2.02, 0.02, PI / 2, 0, 0);
  for (let i = 0; i < 4; i++) b.box(0.26, 0.19, 0.09, i % 2 ? 0xfff6e6 : 0xd8342f, 0.3 + i * 0.05, 1.86 - i * 0.18, 0.54 + i * 0.02, -0.1, 0, 0.2);
  // hat with a holly sprig and snow on its brim
  b.at(0.03, 2.82, -0.02, 0, () => { b.cyl(0.6, 0.6, 0.07, K, 0, 0, 0, 0.06, 0, -0.1, { seg: 16 }).cyl(0.4, 0.36, 0.44, K, 0.03, 0.22, -0.01, 0.06, 0, -0.1, { seg: 16 }).cyl(0.375, 0.375, 0.11, 0xd8342f, 0.01, 0.09, 0, 0.06, 0, -0.1, { seg: 16 }).sph(0.4, W, 0.05, 0.44, -0.02, 0.95, 0.14, 0.95, { seg: 10 }); for (const sx of [-1, 1]) b.sph(0.12, 0x2f9d5c, 0.2 + sx * 0.09, 0.12, 0.37, 1, 0.5, 0.35, { seg: 7 }); b.sph(0.05, 0xff4a3a, 0.2, 0.13, 0.42, 1, 1, 1, { seg: 6 }); });
  // a twiggy wave, and mittens
  for (const sx of [-1, 1]) { b.cyl(0.035, 0.05, 0.62, 0x6b4a34, sx * 0.72, 1.95, 0.05, 0, 0, sx * -0.95, { seg: 6 }); b.sph(0.13, 0x2f7fe0, sx * 1.0, 2.15, 0.05, 1, 1.15, 0.7, { seg: 9 }).cyl(0.09, 0.09, 0.09, 0xfff6e6, sx * 0.93, 2.06, 0.05, 0, 0, sx * -0.95, { seg: 8 }).sph(0.055, 0x2f7fe0, sx * 0.9, 2.21, 0.07, 1, 1.3, 1, { seg: 6 }); }
});
def('firPot', 'tall', 1.8, 3.25, 1.8, (b) => {
  const G = 0x2f7d4f, G2 = 0x3a9460, W = 0xf4f8ff, L = [0xffe27a, 0xff6f6f, 0x8ff0ff, 0xff9ee0];
  b.cyl(0.5, 0.4, 0.5, C.red, 0, 0.25, 0, 0, 0, 0, { seg: 12 }).cyl(0.53, 0.53, 0.08, C.gold, 0, 0.5, 0, 0, 0, 0, { seg: 12 }).cyl(0.1, 0.12, 0.4, C.woodDark, 0, 0.7, 0);
  for (let i = 0; i < 4; i++) {
    const r = 0.88 - i * 0.18, y = 1.1 + i * 0.52;
    b.cone(r, 0.85, i % 2 ? G2 : G, 0, y + 0.1, 0, 0, i * 0.5, 0, { seg: 10 }).cone(r * 0.55, 0.5, W, 0, y + 0.31, 0, 0, i * 0.5, 0, { seg: 10 });
    for (let k = 0; k < 6; k++) { const a = k * 1.047 + i * 0.5; b.sph(0.065, L[(k + i) % 4], Math.cos(a) * r * 0.72, y - 0.12, Math.sin(a) * r * 0.72, 1, 1, 1, { glow: true, seg: 6, grad: 1 }); }
  }
  b.add(new THREE.OctahedronGeometry(0.16), 0xffe27a, 0, 3.12, 0, 0, 0.6, 0, 1, 1.3, 0.5, { glow: true, grad: 0.8 });
  for (const [x, z, c] of [[0.62, 0.5, C.blue], [-0.6, 0.55, C.rose]]) b.box(0.34, 0.26, 0.34, c, x, 0.13, z, 0, 0.4, 0).box(0.36, 0.05, 0.08, C.gold, x, 0.2, z, 0, 0.4, 0).box(0.08, 0.05, 0.36, C.gold, x, 0.2, z, 0, 0.4, 0);
});

const ICE_C = 0xa8e4fa, ICE_L = 0xe2f8ff, ICE_D = 0x5fb8e0;
def('iceBlock', 'low', 1.5, 0.95, 1.1, (b) => {
  // a block of clear ice with a very surprised fish inside it
  b.box(1.4, 0.86, 1.0, ICE_C, 0, 0.46, 0, 0, 0.0, 0, { grad: 0.72 }).box(1.44, 0.07, 1.04, ICE_L, 0, 0.88, 0, 0, 0, 0, { grad: 1 });
  for (const sx of [-1, 1]) b.box(0.07, 0.88, 0.07, ICE_L, sx * 0.69, 0.46, 0.49, 0, 0, 0, { grad: 0.9 });
  b.box(1.3, 0.74, 0.03, ICE_D, 0, 0.45, 0.5, 0, 0, 0, { grad: 0.85 });
  b.sph(0.24, 0xff8a3c, -0.04, 0.46, 0.5, 1.45, 0.85, 0.35, { seg: 12 }).add(new THREE.ConeGeometry(0.2, 0.26, 4), 0xffb03a, 0.42, 0.46, 0.51, 0, 0, PI / 2, 1, 1, 0.3).box(0.06, 0.36, 0.03, 0xffffff, 0.02, 0.46, 0.585, 0, 0, 0.05);
  b.sph(0.09, 0xffffff, -0.23, 0.52, 0.57, 1, 1, 0.4, { seg: 9, grad: 1 }).sph(0.045, 0x1b1f24, -0.24, 0.52, 0.605, 1, 1, 0.4, { seg: 7, grad: 1 }).tor(0.04, 0.014, 0x8a2f1a, -0.34, 0.4, 0.545, 0, 0, 0, { seg: 8 });
  for (const [x, y, r] of [[-0.48, 0.62, 0.04], [-0.52, 0.74, 0.028], [0.5, 0.68, 0.035]]) b.sph(r, 0xffffff, x, y, 0.52, 1, 1, 0.4, { seg: 6, grad: 1 });
  b.box(0.05, 0.42, 0.012, 0xffffff, 0.54, 0.4, 0.52, 0, 0, -0.35, { grad: 1 });
  for (const [x, z, r] of [[-0.55, 0.1, 0.24], [0.2, -0.2, 0.3], [0.5, 0.28, 0.17]]) b.sph(r, 0xf6f9ff, x, 0.92, z, 1.2, 0.3, 1, { seg: 8 });
  for (let i = 0; i < 6; i++) b.sph(0.16, 0xf6f9ff, -0.62 + i * 0.25, 0.03, 0.56 - (i % 2) * 0.06, 1.2, 0.6, 0.8, { seg: 7 });
});
def('sealNap', 'low', 1.7, 0.95, 1.0, (b) => { b.detail = 1;
  // a seal pup fast asleep across the lane in a bobble hat
  const S = 0xb8c6da, S2 = 0x93a5c0, L = 0xf0f4fa;
  b.sph(0.42, S, 0.18, 0.4, 0, 1.55, 0.92, 0.95, { seg: 14 }).sph(0.34, L, 0.1, 0.26, 0.12, 1.5, 0.65, 0.95, { seg: 11 }).sph(0.34, S, -0.44, 0.5, 0.12, 1, 0.95, 1, { seg: 14 });
  for (const sx of [-1, 1]) b.sph(0.13, L, -0.44 + sx * 0.09, 0.42, 0.42, 1.05, 0.85, 0.75, { seg: 9 }).tor(0.06, 0.017, 0x2a2f36, -0.44 + sx * 0.17, 0.57, 0.425, 0, 0, PI, { arc: PI, seg: 8 }).sph(0.055, 0xffa0b0, -0.44 + sx * 0.27, 0.44, 0.36, 1, 0.7, 0.5, { seg: 6, grad: 1 });
  b.sph(0.055, 0x2a2f36, -0.44, 0.48, 0.52, 1.2, 0.8, 0.8, { seg: 7 });
  for (const s of [-1, 1]) b.sph(0.17, S2, 0.92 - 0.06, 0.22, s * 0.16, 1.2, 0.28, 0.75, { seg: 8 });
  b.sph(0.18, S2, -0.02, 0.18, 0.44, 0.7, 0.28, 1.2, { seg: 8 });
  for (let i = 0; i < 5; i++) b.sph(0.045, S2, 0.1 + i * 0.13, 0.7 - Math.abs(i - 2) * 0.05, 0.16 + (i % 2) * 0.1, 1, 0.4, 1, { seg: 6 });
  b.add(new THREE.SphereGeometry(0.345, 16, 10, 0, PI * 2, 0, PI / 2), (x, y, z) => (Math.floor((y - 0.6) / 0.075) % 2 ? 0xfff6e6 : 0xe0483a), -0.46, 0.62, 0.06, -0.15, 0, 0.12, 1, 0.8, 1).tor(0.33, 0.06, 0xe0483a, -0.46, 0.64, 0.06, PI / 2 - 0.15, 0.12, 0, { seg: 16 }).sph(0.11, 0xfff6e6, -0.5, 0.92, 0.02, 1, 0.85, 1, { seg: 9 });
});
def('snowFort', 'low', 1.9, 0.98, 0.9, (b) => {
  // a wall of packed snow bricks with a heap of snowballs, ready for a fight
  const A = 0xf2f7ff, B = 0xcfe0f4;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r === 2 ? 1 : 0); i++) { const n = r === 1 ? 0.3 : 0; b.box(0.58, 0.27, 0.5, (i + r) % 2 ? A : B, -0.6 + i * 0.6 + (r === 2 ? 0 : n - (r === 1 ? 0.3 : 0)), 0.15 + r * 0.28, -0.12, 0, (i % 2) * 0.03, 0); }
  b.box(0.58, 0.27, 0.5, A, 0.6, 0.71, -0.12).box(0.3, 0.14, 0.42, B, -0.6, 0.92, -0.12).box(0.3, 0.14, 0.42, A, 0.62, 0.92, -0.12);
  for (const [x, y, z] of [[-0.24, 0.16, 0.3], [0.08, 0.16, 0.34], [0.4, 0.16, 0.3], [-0.08, 0.41, 0.28], [0.24, 0.41, 0.28], [0.08, 0.64, 0.24]]) b.sph(0.17, y > 0.3 ? A : 0xe2ecfa, x, y, z, 1, 1, 1, { seg: 10 });
  b.cyl(0.02, 0.02, 0.52, 0x6b4a34, -0.72, 0.85, 0.16).box(0.3, 0.2, 0.02, 0xe0483a, -0.57, 0.98, 0.17, 0, 0.2, 0);
});
def('icePenguin', 'tall', 1.6, 2.95, 1.5, (b) => {
  // an ice sculpture: a proud penguin, carved and polished, on a snowy plinth with a rosette for first prize
  b.cyl(0.74, 0.8, 0.3, 0x8a9cc0, 0, 0.15, 0, 0, 0, 0, { seg: 8 }).cyl(0.66, 0.72, 0.3, 0xf2f7ff, 0, 0.42, 0, 0, 0, 0, { seg: 8 }).cyl(0.7, 0.66, 0.08, 0xffffff, 0, 0.58, 0, 0, 0, 0, { seg: 8 });
  const f = (g, c, ...r) => b.add(g.toNonIndexed(), c, ...r);
  f(new THREE.IcosahedronGeometry(1, 2), (x, y, z, i) => [0x86d2f0, 0x92d9f4, 0xa2e2f8][Math.floor(i / 3) % 3], 0, 1.35, 0, 0, 0.3, 0, 0.6, 0.78, 0.55, { grad: 0.75 });
  f(new THREE.IcosahedronGeometry(1, 1), (x, y, z, i) => [0xe8faff, 0xd2f3ff][Math.floor(i / 3) % 2], 0, 1.25, 0.2, 0, 0.1, 0, 0.45, 0.62, 0.42, { grad: 0.85 });
  f(new THREE.IcosahedronGeometry(1, 2), (x, y, z, i) => [0x86d2f0, 0x92d9f4, 0xa2e2f8][Math.floor(i / 3) % 3], 0, 2.3, 0.02, 0, 0.6, 0, 0.42, 0.42, 0.42);
  b.cone(0.13, 0.36, ICE_L, 0, 2.24, 0.52, PI / 2, 0, 0, { seg: 6 });
  for (const sx of [-1, 1]) { f(new THREE.IcosahedronGeometry(1, 1), (x, y, z, i) => (i % 2 ? 0x6fc4ea : 0x9be0f8), sx * 0.64, 1.5, 0, 0, 0, sx * 0.55, 0.13, 0.5, 0.26); b.sph(0.18, ICE_L, sx * 0.24, 0.66, 0.34, 1, 0.45, 1.5, { seg: 7 }).sph(0.075, 0x2f6f9a, sx * 0.17, 2.4, 0.36, 1, 1.2, 0.5, { seg: 8, grad: 1 }).sph(0.025, 0xffffff, sx * 0.15, 2.43, 0.4, 1, 1, 0.5, { seg: 5, grad: 1 }); }
  b.box(0.3, 0.05, 0.02, 0xffffff, -0.3, 1.75, 0.5, 0.2, -0.5, 0.9, { grad: 1 });
  b.at(0.02, 1.62, 0.6, 0, () => { b.cyl(0.17, 0.17, 0.05, 0xe0483a, 0, 0, 0, PI / 2, 0, 0, { seg: 10 }).cyl(0.11, 0.11, 0.07, 0xfff6e6, 0, 0, 0, PI / 2, 0, 0, { seg: 10 }); for (const sx of [-1, 1]) b.box(0.09, 0.3, 0.03, 0xe0483a, sx * 0.07, -0.24, 0, 0, 0, sx * 0.2); });
  for (let i = 0; i < 6; i++) b.sph(0.2, 0xffffff, Math.cos(i * 1.05) * 0.66, 0.62, Math.sin(i * 1.05) * 0.6, 1, 0.4, 1, { seg: 7 });
});
def('cocoaGiant', 'tall', 1.8, 2.8, 1.6, (b) => { b.detail = 1;
  // a mug of hot chocolate as big as a wardrobe, in a knitted cosy, with marshmallows bobbing in the cream
  b.cyl(0.84, 0.9, 0.12, 0xf6efe2, 0, 0.06, 0, 0, 0, 0, { seg: 18 });
  b.cyl(0.78, 0.68, 1.7, 0xd8342f, 0, 0.98, 0, 0, 0, 0, { seg: 20 }).cyl(0.82, 0.8, 0.12, 0xfff6e6, 0, 1.84, 0, 0, 0, 0, { seg: 20 });
  // the cosy: a cream band with a zigzag of knitting and snowflakes
  b.cyl(0.8, 0.755, 0.9, 0xfff6e6, 0, 0.98, 0, 0, 0, 0, { seg: 20 });
  for (let i = 0; i < 28; i++) { const a = (i + 0.5) * PI / 14; for (const y of [0.64, 1.32]) b.box(0.21, 0.07, 0.04, 0x2f7fe0, Math.sin(a) * (0.745 + y * 0.037), y, Math.cos(a) * (0.745 + y * 0.037), 0, a, i % 2 ? 0.6 : -0.6, { sharp: true }); }
  palFaceInto(b, 0, 1.06, 0.8, 1.9, 0.14, { cheek: 0xff9aa8 });
  b.tor(0.36, 0.11, 0xd8342f, 0.82, 1.05, 0, 0, 0, -PI / 2, { arc: PI, seg: 12, tseg: 8 });
  b.sph(0.72, 0xfffaf2, 0, 1.92, 0, 1, 0.42, 1, { seg: 14 }).sph(0.48, 0xfffaf2, 0.03, 2.16, 0, 1, 0.5, 1, { seg: 12 }).sph(0.26, 0xfffaf2, 0, 2.4, 0, 1, 0.8, 1, { seg: 10 });
  mallowInto(b, 0.19, 0.24, 0xffc4d8, -0.42, 2.02, 0.4); mallowInto(b, 0.18, 0.24, 0xffffff, 0.3, 2.06, 0.5); mallowInto(b, 0.17, 0.22, 0xffc4d8, 0.52, 2.04, 0.05);
  b.cyl(0.07, 0.07, 1.0, 0xffffff, -0.34, 2.36, -0.2, 0, 0, 0.35, { seg: 8 }); for (let i = 0; i < 4; i++) b.cyl(0.074, 0.074, 0.12, 0xd8342f, -0.34 - (i * 0.24 - 0.36) * 0.34, 2.36 + (i * 0.24 - 0.36) * 0.94, -0.2, 0, 0, 0.35, { seg: 8 });
  for (let i = 0; i < 9; i++) b.box(0.05, 0.03, 0.1, 0x6b3a22, Math.cos(i * 2.4) * 0.34, 2.2 + (i % 3) * 0.06, Math.sin(i * 2.4) * 0.34, 0.4, i, 0);
});
def('skiRack', 'tall', 1.75, 2.85, 1.0, (b) => {
  // skis, snowboards and a sledge stood up in a rack, with a woolly hat somebody has left behind
  const W = 0x8a5f3e;
  for (const sx of [-1, 1]) b.box(0.12, 1.3, 0.12, W, sx * 0.8, 0.65, -0.3).box(0.12, 0.12, 0.9, W, sx * 0.8, 0.08, 0);
  b.box(1.72, 0.14, 0.1, 0xa87850, 0, 1.2, -0.24).box(1.72, 0.12, 0.1, 0xa87850, 0, 0.42, -0.2);
  const board = (x, w, h, c1, c2, rz) => b.at(x, 0, 0, 0, () => { b.box(w, h - w, 0.08, c1, 0, h / 2, 0.02, -0.1, 0, rz).cyl(w / 2, w / 2, 0.08, c1, -Math.sin(rz) * (h / 2 - w / 2), h - w / 2, 0.02 - (h / 2 - w / 2) * 0.1, PI / 2 - 0.1, 0, 0, { seg: 12 }); for (const k of [0.3, 0.52, 0.7]) b.box(w + 0.01, 0.12, 0.09, c2, -Math.sin(rz) * (k - 0.5) * h, h * k, 0.02 - (k - 0.5) * h * 0.1, -0.1, 0, rz); });
  board(-0.52, 0.42, 2.45, 0x2f7fe0, 0xffffff, 0.03); board(0.06, 0.46, 2.7, 0xe0483a, 0xffd0a0, -0.03); board(0.56, 0.17, 2.6, 0x2fb89a, 0xffffff, 0); board(0.76, 0.17, 2.6, 0x2fb89a, 0xffffff, 0.02);
  b.at(0.06, 2.0, 0.14, 0, () => b.add(new THREE.OctahedronGeometry(0.16), 0xffffff, 0, -0.25, 0, 0, 0, 0, 1, 1, 0.3));
  b.sph(0.24, 0x8a4fd0, 0.66, 2.62, -0.14, 1, 0.9, 1, { seg: 12 }).tor(0.22, 0.055, 0xfff6e6, 0.66, 2.55, -0.14, PI / 2, 0, 0, { seg: 12 }).sph(0.09, 0xfff6e6, 0.66, 2.86, -0.14, 1, 1, 1, { seg: 8 });
  for (let i = 0; i < 8; i++) b.sph(0.24, i % 2 ? 0xf6f9ff : 0xdde9f8, -0.8 + i * 0.23, 0.04, 0.18 + (i % 2) * 0.12, 1.1, 0.55, 1, { seg: 7 });
  b.at(-0.66, 0, 0.36, 0.3, () => { b.box(0.16, 0.26, 0.3, 0xffffff, 0, 0.24, 0).box(0.05, 0.06, 0.42, C.steel, 0, 0.07, 0.02).box(0.17, 0.06, 0.2, 0xe0483a, 0, 0.38, -0.04); });
});
def('penguinSled', 'low', 6.4, 0.98, 1.1, (b) => { b.detail = 1;
  // for the set piece: three penguins and their ice sledge, sliding right across the pier in one long line; it faces +x
  for (const sz of [-1, 1]) b.box(6.1, 0.1, 0.1, 0xe0483a, 0, 0.06, sz * 0.36).tor(0.2, 0.05, 0xe0483a, 3.05, 0.25, sz * 0.36, 0, 0, -PI / 2, { arc: PI, seg: 9 });
  b.box(6.0, 0.14, 0.86, 0x9be0f8, 0, 0.2, 0, 0, 0, 0, { grad: 0.8 }).box(6.0, 0.04, 0.9, 0xffffff, 0, 0.29, 0);
  [-2.05, 0, 2.05].forEach((x, i) => {
    const K = [0x26303c, 0x2f3a56, 0x26303c][i], col = [0xe0483a, 0x2fb89a, 0xffa03a][i];
    b.sph(0.3, K, x - 0.1, 0.5, 0, 1.75, 0.85, 1.05, { seg: 13 }).sph(0.25, 0xf6f8fb, x, 0.44, 0, 1.75, 0.8, 1.12, { seg: 11 });
    b.sph(0.25, K, x + 0.5, 0.68, 0, 1, 0.98, 1, { seg: 12 }).sph(0.16, 0xf6f8fb, x + 0.62, 0.64, 0, 0.75, 0.9, 1.25, { seg: 9 }).cone(0.07, 0.22, 0xff8a2a, x + 0.78, 0.64, 0, 0, 0, -PI / 2, { seg: 7 });
    for (const sz of [-1, 1]) b.sph(0.06, 0xffffff, x + 0.6, 0.76, sz * 0.18, 1, 1.1, 0.6, { seg: 7, grad: 1 }).sph(0.032, 0x1b1f24, x + 0.62, 0.76, sz * 0.215, 1, 1, 0.5, { seg: 6, grad: 1 }).sph(0.2, K, x - 0.12, 0.66, sz * 0.36, 1.2, 0.3, 0.8, { seg: 8 }).sph(0.11, 0xff8a2a, x - 0.66, 0.42, sz * 0.14, 1.4, 0.5, 0.9, { seg: 7 });
    b.tor(0.22, 0.06, col, x + 0.33, 0.6, 0, 0, PI / 2, 0, { seg: 12 }).box(0.34, 0.12, 0.05, col, x + 0.08, 0.72, 0.28, 0, 0, 0.2);
    b.sph(0.2, col, x + 0.46, 0.84, 0, 1, 0.55, 1, { seg: 10 }).sph(0.07, 0xffffff, x + 0.43, 0.97, 0, 1, 0.8, 1, { seg: 7 });
  });
});
// ---------- Christmas Pier ----------
// A wrapped present with a ribbon both ways and a bow on top; (x, y, z) is the middle of its base.
export function giftInto(b, w, h, d, col, rib, x = 0, y = 0, z = 0, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.box(w, h, d, col, 0, h / 2, 0).box(w + 0.03, h * 0.16, d + 0.03, shade(col, 0.82), 0, h * 0.9, 0);
    b.box(w * 0.16, h + 0.03, d + 0.05, rib, 0, h / 2, 0).box(w + 0.05, h + 0.03, d * 0.16, rib, 0, h / 2, 0);
    // a proper bow: two loops, two tails and a knot
    for (const sx of [-1, 1]) b.tor(w * 0.11, w * 0.035, rib, sx * w * 0.15, h + w * 0.09, 0, 0, 0, sx * 0.35, { seg: 10, tseg: 5 }).box(w * 0.09, 0.02, w * 0.3, shade(rib, 0.9), sx * w * 0.1, h + 0.025, w * 0.14, 0, sx * 0.5, 0);
    b.sph(0.5, shade(rib, 0.85), 0, h + w * 0.07, 0, w * 0.13, w * 0.13, w * 0.13, { seg: 7 });
  });
}
// A giant candy cane standing at (x, y, z): h is the height of the straight part, dir the side the crook bends to.
export function caneInto(b, x, y, z, h, r, dir = 1, ry = 0) {
  b.at(x, y, z, ry, () => {
    const n = Math.max(4, Math.round(h / (r * 2.6))), seg = h / n, R = r * 3.2;
    for (let i = 0; i < n; i++) b.cyl(r, r, seg + 0.01, i % 2 ? 0xffffff : 0xe5383b, 0, seg * (i + 0.5), 0, 0, 0, 0, { seg: 9 });
    // the crook: five short arcs over the top, from the shaft across to the far side
    for (let k = 0; k < 5; k++) b.tor(R, r, (k + (dir > 0 ? n : n + 1)) % 2 ? 0xffffff : 0xe5383b, dir * R, h, 0, 0, 0, k * (PI / 5), { arc: PI / 5 + 0.03, seg: 5, tseg: 9 });
    b.sph(r, 0xe5383b, dir * R * 2, h, 0, 1, 1, 1, { seg: 8 });
  });
}
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const GIFT = [[0xe5383b, 0xffd24a], [0x2f9d5c, 0xffffff], [0x2f6fd0, 0xffd24a], [0xff7ab8, 0xffffff], [0xf2c23a, 0xe5383b], [0x8a4fd0, 0x9ff0e0]];
def('gift', 'low', 1.35, 0.92, 1.1, (b) => {
  giftInto(b, 1.25, 0.84, 1.0, GIFT[0][0], GIFT[0][1]);
  for (let i = 0; i < 6; i++) b.sph(0.045, 0xffffff, -0.5 + i * 0.2, 0.3 + (i % 2) * 0.28, 0.51, 1, 1, 0.4, { seg: 5 });      // a spotty wrapping paper
});
def('pudding', 'low', 1.3, 0.92, 1.3, (b) => {
  // a Christmas pudding the size of a barrel, with icing running down it and a sprig of holly
  b.cyl(0.66, 0.6, 0.07, 0xf4f8ff, 0, 0.035, 0, 0, 0, 0, { seg: 16 }).cyl(0.7, 0.66, 0.03, 0xd9e6f5, 0, 0.08, 0, 0, 0, 0, { seg: 16 });
  b.sph(0.56, 0x6b3a22, 0, 0.44, 0, 1, 0.78, 1, { seg: 16 });
  for (let i = 0; i < 14; i++) { const a = i * 2.4, u = 0.35 + (i % 4) * 0.25; b.sph(0.045, i % 2 ? 0x3a1d10 : 0xb5562a, Math.cos(a) * Math.sin(u) * 0.56, 0.44 + Math.cos(u) * 0.43, Math.sin(a) * Math.sin(u) * 0.56, 1, 1, 1, { seg: 5 }); }
  b.sph(0.4, 0xfffaf0, 0, 0.7, 0, 1, 0.42, 1, { seg: 14 });
  for (let i = 0; i < 7; i++) { const a = i * 0.9; b.sph(0.14, 0xfffaf0, Math.cos(a) * 0.36, 0.62 - (i % 3) * 0.07, Math.sin(a) * 0.36, 1, 1.5 + (i % 3) * 0.5, 1, { seg: 7 }); }
  for (const sx of [-1, 1]) b.sph(0.16, 0x2f9d5c, sx * 0.12, 0.89, 0, 1, 0.22, 0.5, { seg: 7 });
  for (const [x, z] of [[0, 0.06], [0.07, -0.04], [-0.07, -0.04]]) b.sph(0.055, 0xe5383b, x, 0.92, z, 1, 1, 1, { seg: 6 });
});
def('sledge', 'low', 1.4, 0.9, 1.3, (b) => {
  for (const sx of [-1, 1]) {
    b.box(0.07, 0.07, 1.25, 0xc23b2e, sx * 0.48, 0.05, 0).tor(0.16, 0.035, 0xc23b2e, sx * 0.48, 0.2, 0.62, 0, PI / 2, 0, { arc: PI, seg: 8 });
    for (const z of [-0.4, 0.3]) b.box(0.06, 0.26, 0.06, 0x8a5f3e, sx * 0.48, 0.2, z);
  }
  for (let i = 0; i < 4; i++) b.box(0.26, 0.05, 1.2, i % 2 ? 0xc9a26a : 0xb88d55, -0.39 + i * 0.26, 0.35, 0);
  b.sph(0.38, 0x8a5f3e, -0.1, 0.62, -0.25, 1, 0.75, 1, { seg: 10 }).cyl(0.1, 0.16, 0.14, 0x8a5f3e, -0.1, 0.9, -0.25, 0, 0, 0, { seg: 8 }).tor(0.12, 0.025, 0xffd24a, -0.1, 0.86, -0.25, PI / 2, 0, 0, { seg: 8 });
  giftInto(b, 0.42, 0.34, 0.42, GIFT[2][0], GIFT[2][1], 0.3, 0.38, 0.3, 0.3);
  giftInto(b, 0.3, 0.26, 0.3, GIFT[3][0], GIFT[3][1], -0.28, 0.38, 0.36, -0.4);
});
def('giftStack', 'tall', 1.65, 2.95, 1.65, (b) => {
  giftInto(b, 1.5, 1.1, 1.5, GIFT[1][0], GIFT[1][1], 0, 0, 0, 0);
  giftInto(b, 1.15, 0.9, 1.15, GIFT[4][0], GIFT[4][1], 0.05, 1.1, 0, 0.3);
  giftInto(b, 0.8, 0.7, 0.8, GIFT[5][0], GIFT[5][1], -0.05, 2.0, 0.02, -0.25);
  for (let i = 0; i < 5; i++) b.sph(0.07, 0xffffff, -0.6 + i * 0.3, 0.3 + (i % 2) * 0.45, 0.76, 1, 1, 0.4, { seg: 5 });
});
def('nutcracker', 'tall', 1.5, 3.15, 1.3, (b) => {
  // a toy soldier as tall as a beach hut, standing to attention on a little drum
  const RED = 0xd8342f, BLUE = 0x2a4fa8, GOLD = 0xffd24a, SKIN = 0xf2c9a4;
  b.cyl(0.62, 0.62, 0.42, 0xfffaf0, 0, 0.21, 0, 0, 0, 0, { seg: 14 }).cyl(0.65, 0.65, 0.07, GOLD, 0, 0.42, 0, 0, 0, 0, { seg: 14 }).cyl(0.65, 0.65, 0.07, GOLD, 0, 0.04, 0, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 8; i++) b.box(0.03, 0.34, 0.03, RED, Math.cos(i * 0.785) * 0.63, 0.22, Math.sin(i * 0.785) * 0.63, 0, 0, (i % 2 ? 0.35 : -0.35));
  for (const sx of [-1, 1]) {
    b.box(0.3, 0.26, 0.42, 0x1f2933, sx * 0.2, 0.58, 0.04).box(0.26, 0.72, 0.28, BLUE, sx * 0.2, 1.06, 0).box(0.05, 0.72, 0.29, GOLD, sx * 0.34, 1.06, 0);
    b.box(0.2, 0.82, 0.24, RED, sx * 0.5, 1.8, 0).box(0.21, 0.1, 0.25, GOLD, sx * 0.5, 1.44, 0).sph(0.12, 0xfffaf0, sx * 0.5, 1.32, 0, 1, 1, 1, { seg: 7 });
    b.box(0.3, 0.09, 0.34, GOLD, sx * 0.5, 2.24, 0);
  }
  b.box(0.74, 0.86, 0.42, RED, 0, 1.84, 0).box(0.76, 0.1, 0.44, 0x1f2933, 0, 1.47, 0).box(0.16, 0.14, 0.05, GOLD, 0, 1.47, 0.22);
  for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) b.sph(0.045, GOLD, sx * 0.13, 1.7 + i * 0.2, 0.22, 1, 1, 0.5, { seg: 6 });
  b.box(0.52, 0.5, 0.44, SKIN, 0, 2.52, 0).box(0.54, 0.16, 0.2, 0xfffaf0, 0, 2.36, 0.16).box(0.36, 0.09, 0.05, 0xfffaf0, 0, 2.4, 0.23);
  for (let i = 0; i < 4; i++) b.box(0.012, 0.09, 0.055, 0x8a5f3e, -0.135 + i * 0.09, 2.4, 0.235);
  b.box(0.1, 0.12, 0.1, 0xe89a7a, 0, 2.56, 0.24).box(0.42, 0.07, 0.06, 0x3a2a20, 0, 2.47, 0.23, 0, 0, 0);
  for (const sx of [-1, 1]) b.sph(0.05, 0x1f2933, sx * 0.13, 2.64, 0.22, 1, 1, 0.5, { seg: 6 }).box(0.16, 0.04, 0.04, 0x3a2a20, sx * 0.13, 2.72, 0.23, 0, 0, sx * -0.25).sph(0.07, 0xff9a8a, sx * 0.2, 2.53, 0.2, 1, 0.7, 0.4, { seg: 6 });
  b.box(0.56, 0.3, 0.3, 0xfffaf0, 0, 2.5, -0.2);
  b.cyl(0.3, 0.27, 0.42, 0x1f2933, 0, 2.94, 0, 0, 0, 0, { seg: 12 }).cyl(0.31, 0.31, 0.06, GOLD, 0, 2.77, 0, 0, 0, 0, { seg: 12 }).box(0.14, 0.14, 0.04, GOLD, 0, 2.94, 0.29).sph(0.09, RED, 0, 3.15, 0, 1, 1.2, 1, { seg: 7 });
});
def('candyCanes', 'tall', 1.7, 3.0, 1.2, (b) => { b.detail = 1;
  b.sph(1, 0xf4f8ff, 0, 0, 0, 0.85, 0.3, 0.6, { seg: 9 });
  caneInto(b, 0.52, 0, 0, 2.5, 0.13, -1); caneInto(b, -0.52, 0, 0.05, 2.2, 0.13, 1); caneInto(b, 0.05, 0, -0.2, 1.6, 0.1, 1, 0.5);
  b.tor(0.16, 0.05, 0x2f9d5c, 0, 1.3, 0.16, 0, 0, 0, { seg: 10 }).sph(0.07, 0xffd24a, 0, 1.3, 0.2, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) b.sph(0.2, 0x2f9d5c, sx * 0.24, 1.3, 0.16, 1, 0.55, 0.3, { seg: 7 }).box(0.09, 0.4, 0.03, 0x2f9d5c, sx * 0.1, 1.02, 0.18, 0, 0, sx * 0.3);
});
def('cracker', 'low', 1.8, 0.95, 1.0, (b) => {
  // a giant Christmas cracker lying across the lane, crimped at the ends, with a paper crown on top
  const P = 0x8a3fc0, G = 0xffd24a;
  b.cyl(0.4, 0.4, 0.86, P, 0, 0.42, 0, 0, 0, PI / 2, { seg: 18 }).cyl(0.41, 0.41, 0.34, 0xfff6e6, 0, 0.42, 0, 0, 0, PI / 2, { seg: 18 });
  for (const sx of [-1, 1]) {
    b.cyl(0.415, 0.415, 0.06, G, sx * 0.38, 0.42, 0, 0, 0, PI / 2, { seg: 18 });
    b.add(new THREE.CylinderGeometry(0.2, 0.4, 0.16, 18, 1, true), P, sx * 0.51, 0.42, 0, 0, 0, sx * -PI / 2).tor(0.2, 0.04, G, sx * 0.59, 0.42, 0, 0, PI / 2, 0, { seg: 14 });
    // the frilled end: a fan of folds
    const g = new THREE.CylinderGeometry(0.42, 0.2, 0.28, 20, 1, true).toNonIndexed();
    b.add(g, (x, y, z, i) => (Math.floor(i / 6) % 2 ? P : 0xb06ae0), sx * 0.74, 0.42, 0, 0, 0, sx * -PI / 2).cyl(0.4, 0.4, 0.02, 0x5a2a86, sx * 0.86, 0.42, 0, 0, 0, PI / 2, { seg: 18 });
  }
  b.sph(0.13, 0xd8342f, 0, 0.44, 0.4, 1, 1, 0.35, { seg: 10 }); for (const sx of [-1, 1]) b.sph(0.13, 0x2f9d5c, sx * 0.16, 0.5, 0.39, 1, 0.5, 0.35, { seg: 8 });
  b.cyl(0.24, 0.22, 0.12, 0xff6a4a, 0.05, 0.86, 0, 0, 0, -0.08, { seg: 14 }); for (let i = 0; i < 7; i++) b.cone(0.09, 0.16, 0xff6a4a, 0.05 + Math.sin(i * 0.9) * 0.2, 0.97, Math.cos(i * 0.9) * 0.2, 0, 0, 0, { seg: 4 });
});
def('snowGlobe', 'tall', 1.75, 2.85, 1.7, (b) => { b.detail = 1;
  // a snow globe big enough to live in: a cottage, a tree and a snowman under glass, on a carved wooden stand
  b.cyl(0.8, 0.88, 0.26, 0x7a3020, 0, 0.13, 0, 0, 0, 0, { seg: 20 }).cyl(0.72, 0.8, 0.5, 0xa8452c, 0, 0.5, 0, 0, 0, 0, { seg: 20 }).cyl(0.78, 0.78, 0.1, 0xffd24a, 0, 0.78, 0, 0, 0, 0, { seg: 20 }).cyl(0.84, 0.84, 0.08, 0xffd24a, 0, 0.27, 0, 0, 0, 0, { seg: 20 });
  b.box(0.8, 0.26, 0.05, 0xffd24a, 0, 0.52, 0.78, -0.1, 0, 0).box(0.7, 0.17, 0.06, 0x7a3020, 0, 0.52, 0.785, -0.1, 0, 0); for (let i = 0; i < 3; i++) b.sph(0.045, 0xffe9b0, -0.2 + i * 0.2, 0.52, 0.82, 1, 1, 0.5, { seg: 6 });
  // the night inside is painted on the back half of the ball, so that you can look in from the front
  const back = new THREE.SphereGeometry(0.98, 22, 14, PI, PI); b.add(back.scale(-1, 1, 1), (x, y, z, i) => [0x2a4f9a, 0x3560ac][Math.floor(i / 3) % 2], 0, 1.72, 0, 0, 0, 0, 1, 1, 1, { grad: 0.6 });
  b.add(new THREE.SphereGeometry(0.985, 22, 14, PI, PI), 0x4f7fc8, 0, 1.72, 0, 0, 0, 0, 1, 1, 1);
  b.sph(0.9, 0xf6f9ff, 0, 0.98, 0.0, 1, 0.34, 1, { seg: 16 });
  b.box(0.5, 0.4, 0.42, 0xd8552f, -0.28, 1.4, -0.12).prism(0.6, 0.32, 0.6, 0xf6f9ff, -0.28, 1.58, -0.12).box(0.12, 0.24, 0.03, 0x5a321c, -0.34, 1.32, 0.1).box(0.12, 0.12, 0.03, 0xffd98a, -0.15, 1.42, 0.1, 0, 0, 0, { glow: true });
  for (let i = 0; i < 3; i++) b.cone(0.28 - i * 0.07, 0.36, i % 2 ? 0x3a9460 : 0x2f7d4f, 0.38, 1.4 + i * 0.22, -0.08, 0, 0, 0, { seg: 10 }); b.sph(0.06, 0xffe27a, 0.38, 2.06, -0.08, 1, 1, 1, { seg: 6, glow: true });
  b.sph(0.15, 0xffffff, 0.08, 1.38, 0.42, 1, 1, 1, { seg: 10 }).sph(0.1, 0xffffff, 0.08, 1.58, 0.42, 1, 1, 1, { seg: 9 }).cone(0.02, 0.1, 0xff8a2a, 0.08, 1.58, 0.54, PI / 2, 0, 0, { seg: 5 }).cyl(0.07, 0.07, 0.09, 0x20252e, 0.08, 1.7, 0.42);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.25 + (i % 5) * 0.14; b.sph(0.032, 0xffffff, Math.cos(a) * r, 1.6 + (i * 0.37 % 1) * 0.85, -0.2 + Math.sin(a) * r * 0.6, 1, 1, 1, { seg: 5, grad: 1 }); }
  // the glass: just its rim and two curved shines
  b.tor(0.98, 0.028, 0xe8f6ff, 0, 1.72, 0, 0, 0, 0, { seg: 32, tseg: 6 }).tor(0.8, 0.035, 0xffffff, 0, 1.72, 0.55, 0, 0, 2.1, { arc: 0.75, seg: 10, tseg: 5 }).tor(0.8, 0.03, 0xffffff, 0, 1.72, 0.55, 0, 0, 3.0, { arc: 0.22, seg: 5, tseg: 5 });
  b.sph(0.34, 0xf6f9ff, 0, 2.66, 0, 1.3, 0.32, 1.1, { seg: 10 });
});
def('teddyGift', 'tall', 1.6, 2.75, 1.5, (b) => { b.detail = 1;
  // a teddy bear just unwrapped: he sits in his box with the lid on his head
  const T = 0xb97a45, L = 0xe8c698;
  giftInto(b, 1.4, 0.95, 1.25, 0x2f7fd0, 0xfff6e6); b.box(1.46, 0.12, 1.31, 0x2566b0, 0, 0.92, 0).box(1.2, 0.1, 1.06, 0xfff6e6, 0, 1.0, 0);
  for (let i = 0; i < 12; i++) b.sph(0.17, i % 2 ? 0xffffff : 0xffd8e4, Math.cos(i * 0.524) * 0.5, 1.03, Math.sin(i * 0.524) * 0.43, 1, 0.8, 1, { seg: 7 });
  b.sph(0.45, T, 0, 1.35, 0, 1, 1, 0.9, { seg: 14 }).sph(0.3, L, 0, 1.36, 0.2, 1, 1.05, 0.7, { seg: 12 }).sph(0.43, T, 0, 2.03, 0.04, 1.05, 0.95, 0.95, { seg: 15 }).sph(0.19, L, 0, 1.94, 0.38, 1.1, 0.85, 0.75, { seg: 10 }).sph(0.065, 0x3a2418, 0, 2.02, 0.53, 1.25, 0.85, 0.7, { seg: 7 });
  palFaceInto(b, 0, 2.13, 0.39, 0.95, 0.17, { smile: false }); b.tor(0.06, 0.014, 0x3a2418, 0, 1.92, 0.52, 0, 0, PI, { arc: PI, seg: 8 });
  for (const sx of [-1, 1]) b.sph(0.16, T, sx * 0.34, 2.36, 0, 1, 1, 0.6, { seg: 10 }).sph(0.1, L, sx * 0.34, 2.36, 0.07, 1, 1, 0.5, { seg: 8 }).cap(0.12, 0.3, T, sx * 0.5, 1.45, 0.22, 0.5, 0, sx * 0.9).sph(0.13, L, sx * 0.66, 1.3, 0.36, 1, 1, 0.9, { seg: 8 });
  for (const sx of [-1, 1]) b.sph(0.17, 0xd8342f, sx * 0.17, 1.68, 0.36, 1.1, 0.7, 0.5, { seg: 8 }); b.sph(0.08, 0xffd24a, 0, 1.68, 0.44, 1, 1, 0.8, { seg: 7 });
  b.at(0.1, 2.42, -0.02, 0.3, () => { b.box(0.72, 0.13, 0.66, 0xd8342f, 0, 0.07, 0, 0, 0, -0.14).box(0.74, 0.14, 0.13, 0xffd24a, 0, 0.07, 0, 0, 0, -0.14); for (const sx of [-1, 1]) b.tor(0.08, 0.03, 0xffd24a, sx * 0.11, 0.24, 0, 0, 0, sx * 0.4, { seg: 9 }); });
});
def('toyTrain', 'low', 1.5, 0.98, 1.15, (b) => {
  // a clockwork engine that trundles from side to side across the pier; it faces +x
  const RED = 0xd8342f, GREEN = 0x2f9d5c, GOLD = 0xffd24a;
  b.box(1.4, 0.12, 0.7, 0x1f2933, 0, 0.28, 0).cyl(0.27, 0.27, 0.78, RED, 0.22, 0.6, 0, 0, 0, PI / 2, { seg: 12 }).cyl(0.29, 0.29, 0.06, GOLD, 0.62, 0.6, 0, 0, 0, PI / 2, { seg: 12 }).cyl(0.29, 0.29, 0.05, GOLD, 0.1, 0.6, 0, 0, 0, PI / 2, { seg: 12 });
  b.sph(0.1, 0xfff1c2, 0.66, 0.6, 0, 0.5, 1, 1, { seg: 7, glow: true, grad: 0.9 });
  b.box(0.5, 0.62, 0.72, GREEN, -0.42, 0.65, 0).box(0.6, 0.07, 0.82, GOLD, -0.42, 0.97, 0).box(0.3, 0.26, 0.74, 0xbfe6f5, -0.42, 0.74, 0);
  b.cyl(0.07, 0.07, 0.22, 0x1f2933, 0.42, 0.9, 0, 0, 0, 0, { seg: 8 }).cyl(0.12, 0.07, 0.1, GOLD, 0.42, 0.98, 0, 0, 0, 0, { seg: 8 }).sph(0.1, GOLD, 0.1, 0.87, 0, 1, 0.8, 1, { seg: 8 });
  b.prism(0.5, 0.26, 0.36, GOLD, 0.84, 0.2, 0, PI / 2);
  for (const sz of [-1, 1]) for (const [x, r] of [[-0.42, 0.24], [0.12, 0.17], [0.5, 0.17]]) b.cyl(r, r, 0.08, GOLD, x, r, sz * 0.39, PI / 2, 0, 0, { seg: 10 }).cyl(r * 0.4, r * 0.4, 0.1, RED, x, r, sz * 0.39, PI / 2, 0, 0, { seg: 6 });
  b.cyl(0.05, 0.05, 0.16, GOLD, -0.42, 1.08, 0, 0, 0, 0, { seg: 6 });      // the key in the top
  for (const sx of [-1, 1]) b.cyl(0.07, 0.07, 0.03, GOLD, -0.42 + sx * 0.08, 1.2, 0, PI / 2, 0, 0, { seg: 8 });
});
def('bauble', 'low', 1.1, 1.0, 1.0, (b) => {
  // a giant tree bauble that rolls down the lane
  b.add(new THREE.SphereGeometry(0.5, 18, 12), (x, y, z) => (Math.abs(x) < 0.1 ? 0xffd24a : Math.abs(x) < 0.17 ? 0xffffff : 0xd8342f), 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 0.85 });
  for (const sx of [-1, 1]) b.cyl(0.11, 0.11, 0.1, 0xffd24a, sx * 0.5, 0, 0, 0, 0, PI / 2, { seg: 8 });
  for (let i = 0; i < 8; i++) b.sph(0.05, 0xffffff, 0.3 * (i % 2 ? 1 : -1), Math.cos(i * 0.785) * 0.39, Math.sin(i * 0.785) * 0.39, 1, 1, 1, { seg: 5 });
}, { center: true });
def('giftBomb', 'low', 1.05, 1.0, 1.0, (b) => {
  // what Grumpy Santa lobs from his sleigh: a present that tumbles along the lane
  giftInto(b, 0.82, 0.82, 0.82, 0x2f9d5c, 0xe5383b, 0, -0.41, 0);
  for (const [x, y] of [[-0.22, 0.14], [0.2, -0.16], [0.22, 0.2], [-0.2, -0.2]]) for (const sz of [-1, 1]) b.sph(0.05, 0xffe27a, x, y, sz * 0.42, 1, 1, 0.4, { seg: 5 });
}, { center: true });

def('toyMarcher', 'tall', 1.5, 2.95, 1.1, (b) => { b.detail = 1;
  // for the set piece: a toy soldier of the parade, marching with a big drum (he rocks from foot to foot as he comes)
  const RED = 0x2f9d5c, NAVY = 0x22365c, GOLD = 0xffd24a, SKIN = 0xf2c9a4;
  for (const sx of [-1, 1]) {
    b.cap(0.15, 0.42, 0xfff6e6, sx * 0.2, 0.62, sx * 0.14, sx * -0.3, 0, 0).box(0.28, 0.2, 0.44, 0x1f2933, sx * 0.2, 0.13 + (sx > 0 ? 0.07 : 0), sx * 0.24 + 0.05, sx * -0.12, 0, 0);
    b.cap(0.115, 0.34, RED, sx * 0.5, 1.6, 0.16, 0.8, 0, sx * -0.12).sph(0.12, 0xffffff, sx * 0.44, 1.4, 0.42, 1, 1, 1, { seg: 8 }).sph(0.17, GOLD, sx * 0.42, 1.84, 0.02, 1.1, 0.5, 1.1, { seg: 9 });
    b.cyl(0.022, 0.022, 0.52, 0xf0d8a0, sx * 0.28, 1.5, 0.5, 0.5, 0, sx * 1.0, { seg: 5 }).sph(0.05, 0xffffff, sx * 0.08, 1.62, 0.52, 1, 1, 1, { seg: 6 });
  }
  b.cyl(0.36, 0.42, 0.86, RED, 0, 1.42, 0, 0, 0, 0, { seg: 14 }).cyl(0.43, 0.43, 0.09, 0xfff6e6, 0, 1.06, 0, 0, 0, 0, { seg: 14 });
  for (const sx of [-1, 1]) b.box(0.1, 0.8, 0.05, 0xfff6e6, 0, 1.5, 0.38, -0.05, 0, sx * 0.62);
  b.cyl(0.42, 0.42, 0.42, 0xd8342f, 0, 1.16, 0.62, 0, 0, 0, { seg: 16 }).cyl(0.4, 0.4, 0.44, 0xfffaf0, 0, 1.16, 0.62, 0, 0, 0, { seg: 16 }); for (const y of [0.95, 1.37]) b.cyl(0.45, 0.45, 0.06, GOLD, 0, y, 0.62, 0, 0, 0, { seg: 16 });
  for (let i = 0; i < 9; i++) b.box(0.03, 0.42, 0.02, GOLD, Math.sin((i - 4) * 0.4) * 0.43, 1.16, 0.62 + Math.cos((i - 4) * 0.4) * 0.43, 0, (i - 4) * 0.4, i % 2 ? 0.35 : -0.35);
  b.sph(0.36, SKIN, 0, 2.18, 0.03, 1, 0.98, 0.95, { seg: 14 }); palFaceInto(b, 0, 2.22, 0.35, 1.0, 0.14, { cheek: 0xff9a8a, smile: false });
  for (const sx of [-1, 1]) b.sph(0.1, 0x5a3420, sx * 0.09, 2.07, 0.36, 1.3, 0.55, 0.6, { seg: 8 }); b.sph(0.06, 0xe89a7a, 0, 2.14, 0.4, 1, 1, 1, { seg: 7 });
  b.cyl(0.36, 0.33, 0.52, 0x1f2933, 0, 2.62, -0.01, 0, 0, 0, { seg: 14 }).cyl(0.37, 0.37, 0.09, GOLD, 0, 2.4, 0, 0, 0, 0, { seg: 14 }).cyl(0.4, 0.4, 0.05, 0x1f2933, 0, 2.38, 0.08, 0.12, 0, 0, { seg: 14 }).sph(0.1, GOLD, 0, 2.62, 0.34, 1, 1.1, 0.4, { seg: 8 }).sph(0.11, 0xd8342f, 0, 2.92, 0.2, 0.9, 1.6, 0.9, { seg: 8 });
});
// ---------- Marshmallow Shore ----------
const MALLOW_P = 0xffb3d4, MALLOW_W = 0xfff6ee, DOUGH = 0xdba15c, CHOC = 0x6b3a22, SPRINK = [0xff5a8a, 0x5ac8ff, 0xffe24a, 0x7be07b, 0xffffff, 0xb07bff];
// A puffy marshmallow: (x, y, z) is the middle of its base.
export function mallowInto(b, r, h, col, x = 0, y = 0, z = 0) {
  b.cyl(r, r, h * 0.74, col, x, y + h / 2, z, 0, 0, 0, { seg: 16 }).sph(r * 0.985, col, x, y + h / 2, z, 1, (h * 0.5) / (r * 0.985), 1, { seg: 16 });
}
// A cute sleepy face on the front (+z) of something round of radius r, centred at height y.
function faceInto(b, r, y, s = 1, x = 0, z = 0) {
  // (every feature is set round the curve, so that none of it hangs in the air at the sides)
  const at = (dx, dy, fn) => { const a = Math.asin(Math.max(-0.95, Math.min(0.95, (dx * s) / r))); b.at(x + Math.sin(a) * r, y + dy * s, z + Math.cos(a) * r, a, fn); };
  for (const sx of [-1, 1]) { at(sx * 0.2, 0.06, () => b.tor(0.08 * s, 0.022 * s, 0x4a2a20, 0, 0, 0.005, 0, 0, PI, { arc: PI, seg: 9 })); at(sx * 0.36, -0.08, () => b.sph(0.085 * s, 0xff6f9c, 0, 0, 0, 1, 0.65, 0.3, { seg: 8, grad: 1 })); }
  at(0, -0.05, () => b.tor(0.08 * s, 0.022 * s, 0x4a2a20, 0, 0, 0.005, 0, 0, PI, { arc: PI, seg: 9 }));
}
// A ring doughnut with icing and sprinkles. flat: lying down (centre at x, y, z); otherwise standing, facing +z.
export function donutInto(b, R, tube, icing, x, y, z, flat = true, ry = 0) {
  b.at(x, y, z, ry, () => {
    const rx = flat ? PI / 2 : 0;
    b.tor(R, tube, DOUGH, 0, 0, 0, rx, 0, 0, { seg: 18, tseg: 9 });
    if (flat) b.tor(R, tube * 0.86, icing, 0, tube * 0.3, 0, rx, 0, 0, { seg: 18, tseg: 8 }); else b.tor(R, tube * 0.86, icing, 0, 0, tube * 0.3, rx, 0, 0, { seg: 18, tseg: 8 });
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, rr = R + ((i % 3) - 1) * tube * 0.35, c = SPRINK[i % 6]; if (flat) b.box(0.035, 0.03, 0.11, c, Math.cos(a) * rr, tube * 1.12, Math.sin(a) * rr, 0, a * 2, 0); else b.box(0.035, 0.11, 0.03, c, Math.cos(a) * rr, Math.sin(a) * rr, tube * 1.12, 0, 0, a * 2); }
  });
}
// A swirl lollipop on a stick, facing +z; (x, y, z) is the foot of the stick, h the height of the middle of the sweet.
export function lollyInto(b, x, y, z, h, r, c1, c2 = 0xffffff, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.cyl(r * 0.07, r * 0.07, h, 0xfff6ee, 0, h / 2, 0, 0, 0, 0, { seg: 6 });
    b.cyl(r, r, r * 0.26, c1, 0, h, 0, PI / 2, 0, 0, { seg: 18 }).cyl(r * 0.72, r * 0.72, r * 0.3, c2, 0, h, 0, PI / 2, 0, 0, { seg: 16 }).cyl(r * 0.46, r * 0.46, r * 0.34, c1, 0, h, 0, PI / 2, 0, 0, { seg: 12 }).cyl(r * 0.2, r * 0.2, r * 0.38, c2, 0, h, 0, PI / 2, 0, 0, { seg: 8 });
  });
}
// A cupcake: fluted paper case, a swirl of icing, sprinkles and a cherry. s is its overall size (about 2.9 s tall).
export function cupcakeInto(b, x, y, z, s, caseA, caseB, icing) {
  b.at(x, y, z, 0, () => {
    const g = new THREE.CylinderGeometry(0.86, 0.6, 1.1, 16, 1).toNonIndexed();
    b.add(g, (px, py, pz, i) => (i < 96 ? (Math.floor(i / 6) % 2 ? caseA : caseB) : caseA), 0, 0.55, 0);
    b.sph(0.95, DOUGH, 0, 1.1, 0, 1, 0.3, 1, { seg: 14 });
    for (let i = 0; i < 4; i++) b.sph(0.88 - i * 0.2, icing, (i % 2 ? 0.05 : -0.05), 1.42 + i * 0.36, 0, 1, 0.42, 1, { seg: 14 });
    b.sph(0.2, icing, 0, 2.62, 0, 1, 1.2, 1, { seg: 8 }).sph(0.17, 0xe5283b, 0, 2.8, 0, 1, 1, 1, { seg: 9 }).cyl(0.012, 0.012, 0.22, 0x4f8a3a, 0.04, 2.98, 0, 0, 0, -0.3, { seg: 4 });
    for (let i = 0; i < 12; i++) { const a = i * 1.9, yy = 1.5 + (i % 4) * 0.3, rr = 0.86 - (i % 4) * 0.19; b.box(0.04, 0.04, 0.13, SPRINK[i % 6], Math.cos(a) * rr, yy, Math.sin(a) * rr, 0.6, a, 0); }
  }, s);
}
def('mallow', 'low', 1.4, 0.95, 1.2, (b) => { b.detail = 1;
  // a dozing marshmallow with stubby arms, tucked up on a biscuit
  b.cyl(0.66, 0.66, 0.12, 0xd99a55, 0, 0.06, 0, 0, 0, 0, { seg: 20 }); for (let i = 0; i < 8; i++) b.sph(0.03, 0x9a6230, Math.sin(i * 0.785) * 0.665, 0.06, Math.cos(i * 0.785) * 0.665, 1, 1, 0.5, { seg: 5 });
  b.cyl(0.55, 0.57, 0.66, MALLOW_P, 0, 0.48, 0, 0, 0, 0, { seg: 22, grad: 0.88 }).sph(0.545, 0xffc8e0, 0, 0.79, 0, 1, 0.24, 1, { seg: 20 }).tor(0.52, 0.06, 0xffc8e0, 0, 0.78, 0, PI / 2, 0, 0, { seg: 22, tseg: 7 }).tor(0.54, 0.05, 0xf79cc4, 0, 0.18, 0, PI / 2, 0, 0, { seg: 22, tseg: 7 });
  faceInto(b, 0.57, 0.5, 1.15); for (const sx of [-1, 1]) b.sph(0.13, MALLOW_P, sx * 0.6, 0.42, 0.16, 1, 0.85, 1, { seg: 9 });
});
def('donut', 'low', 1.4, 0.9, 1.4, (b) => {
  donutInto(b, 0.42, 0.23, 0xff8fc0, 0, 0.23, 0); donutInto(b, 0.38, 0.21, CHOC, 0.05, 0.66, -0.03, true, 0.8);
});
def('jellyLow', 'low', 1.3, 0.92, 1.3, (b) => {
  b.cyl(0.66, 0.6, 0.06, 0xffffff, 0, 0.03, 0, 0, 0, 0, { seg: 16 });
  const g = new THREE.CylinderGeometry(0.34, 0.58, 0.74, 12, 1).toNonIndexed();
  b.add(g, (x, y, z, i) => (i < 72 ? (Math.floor(i / 6) % 2 ? 0xff4a6a : 0xff6f88) : 0xff8fa2), 0, 0.43, 0);
  b.sph(0.34, 0xff8fa2, 0, 0.8, 0, 1, 0.3, 1, { seg: 12 }).sph(0.15, 0xfff6ee, 0, 0.86, 0, 1, 0.8, 1, { seg: 8 });
});
def('toffees', 'low', 1.4, 0.86, 1.1, (b) => {
  // a heap of wrapped sweets
  const wrap = (x, y, z, ry, c, s = 1) => b.at(x, y, z, ry, () => { b.sph(0.3, c, 0, 0, 0, 1.25, 0.9, 0.9, { seg: 10 }); for (const sx of [-1, 1]) b.cone(0.2, 0.26, c, sx * 0.48, 0, 0, 0, 0, sx * PI / 2, { seg: 8 }); b.box(0.07, 0.56, 0.56, 0xffffff, 0, 0, 0, 0.78, 0, 0); }, s);
  wrap(-0.3, 0.27, 0.18, 0.3, 0xff5a8a); wrap(0.34, 0.27, -0.1, -0.5, 0x5ac8ff); wrap(0.0, 0.62, 0.02, 1.2, 0xffe24a, 0.85); wrap(0.25, 0.22, 0.42, 1.9, 0x7be07b, 0.7);
});
def('allsorts', 'low', 1.6, 0.98, 1.0, (b) => {
  // liquorice allsorts: striped slabs, a coconut wheel and a blue bobbly one
  const K = 0x2c2430, slab = (x, y, z, w, d, cols, ry) => b.at(x, y, z, ry, () => cols.forEach((c, i) => b.box(w, 0.125, d, c, 0, 0.063 + i * 0.12, 0)));
  slab(-0.36, 0, 0, 0.72, 0.72, [0xffffff, K, 0xff7ab0, K, 0xffffff], 0.08); slab(-0.32, 0.6, -0.02, 0.6, 0.6, [0xffa03a, K, 0xffa03a], -0.2);
  b.cyl(0.33, 0.33, 0.46, 0xff7ab0, 0.44, 0.33, 0.06, PI / 2, 0, 0, { seg: 18 }).cyl(0.15, 0.15, 0.48, K, 0.44, 0.33, 0.06, PI / 2, 0, 0, { seg: 14 }); for (let i = 0; i < 10; i++) b.sph(0.03, 0xffd8e8, 0.44 + Math.cos(i * 0.628) * 0.24, 0.33 + Math.sin(i * 0.628) * 0.24, 0.29, 1, 1, 0.6, { seg: 5 });
  b.sph(0.2, 0x4fa8f0, 0.42, 0.8, 0.04, 1, 0.85, 1, { seg: 12 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, u = Math.acos(1 - (i + 0.5) / 10); b.sph(0.035, 0x9fd4ff, 0.42 + Math.cos(a) * Math.sin(u) * 0.2, 0.8 + Math.cos(u) * 0.17, 0.04 + Math.sin(a) * Math.sin(u) * 0.2, 1, 1, 1, { seg: 5 }); }
});
def('battenberg', 'low', 1.5, 0.9, 1.1, (b) => {
  // a Battenberg cake: pink and lemon sponge in marzipan, with two slices cut
  const slice = (z, d, x, ry) => b.at(x, 0, z, ry, () => { b.box(1.16, 0.84, d, 0xffe0a0, 0, 0.42, 0); for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.box(0.51, 0.36, d + 0.03, sx * sy > 0 ? 0xff8fb4 : 0xfff2b8, sx * 0.265, 0.42 + sy * 0.19, 0); });
  b.box(1.5, 0.05, 1.1, 0xffffff, 0, 0.025, 0); slice(-0.22, 0.58, 0, 0); slice(0.2, 0.15, 0.03, 0.05); slice(0.42, 0.14, -0.05, -0.1);
});
def('mallowTower', 'tall', 1.7, 3.0, 1.6, (b) => { b.detail = 1;
  // three marshmallow friends standing on each other's heads; the top one has been dipped in chocolate
  const one = (r, h, y, c, c2, x) => b.cyl(r, r * 1.02, h * 0.8, c, x, y + h / 2, 0, 0, 0, 0, { seg: 22, grad: 0.9 }).tor(r * 0.95, h * 0.09, c2, x, y + h * 0.88, 0, PI / 2, 0, 0, { seg: 22, tseg: 7 }).tor(r * 0.95, h * 0.09, c, x, y + h * 0.12, 0, PI / 2, 0, 0, { seg: 22, tseg: 7 }).cyl(r * 0.95, r * 0.95, 0.06, c2, x, y + h * 0.94, 0, 0, 0, 0, { seg: 22 });
  one(0.78, 1.0, 0, MALLOW_W, 0xffffff, 0); one(0.71, 0.95, 0.98, MALLOW_P, 0xffc8e0, 0.05); one(0.64, 0.92, 1.9, 0xb8f0d0, 0xd4fae4, -0.04);
  faceInto(b, 0.79, 0.52, 1.35, 0, 0); faceInto(b, 0.65, 2.28, 1.25, -0.04, 0);
  palFaceInto(b, 0.05, 1.54, 0.72, 1.3, 0.17, { cheek: 0xff6f9c, mouth: 0x4a2a20 });
  for (const sx of [-1, 1]) b.cap(0.09, 0.2, MALLOW_P, 0.05 + sx * 0.76, 1.42, 0.1, 0, 0, sx * -0.9, { seg: 8 });
  b.cyl(0.655, 0.66, 0.2, CHOC, -0.04, 2.76, 0, 0, 0, 0, { seg: 22 }).sph(0.65, 0x7d4529, -0.04, 2.84, 0, 1, 0.2, 1, { seg: 18 }); for (let i = 0; i < 10; i++) b.sph(0.13, CHOC, -0.04 + Math.sin(i * 0.628) * 0.57, 2.64 - ((i * 3) % 4) * 0.045, Math.cos(i * 0.628) * 0.57, 1, 1.4, 0.9, { seg: 7 });
  for (let i = 0; i < 9; i++) b.box(0.05, 0.04, 0.15, SPRINK[i % 6], -0.04 + Math.cos(i * 2.4) * 0.4, 2.95 - (i % 3) * 0.015, Math.sin(i * 2.4) * 0.4, 0, i, 0);
});
// A real swirl lolly: a thick glossy sweet with a spiral on both faces, on a striped stick; (x, y, z) is the foot of the stick.
// A lolly's swirl facing +z. The disc itself is twisted so that its edges run along the stripes: they come out smooth, and it takes few triangles.
function twirl(R, c1, c2, arms, turns, m, rings) {
  const seg = arms * 2 * m, out = painted(new THREE.RingGeometry(0.0001, R, seg, rings), (x, y) => (Math.floor(((Math.atan2(y, x) / (PI * 2) + 1) % 1) * arms * 2) % 2 ? c1 : c2)), p = out[0].attributes.position;
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)), a = Math.atan2(p.getY(i), p.getX(i)) - PI * 2 * turns * (r / R); p.setXY(i, Math.cos(a) * r, Math.sin(a) * r); }
  return out;
}
export function swirlLollyInto(b, x, y, z, h, r, c1, c2 = 0xffffff, ry = 0, arms = 3) {
  b.at(x, y, z, ry, () => {
    const n = Math.max(3, Math.round(h / 0.32)); for (let i = 0; i < n; i++) b.cyl(r * 0.085, r * 0.085, h / n + 0.01, i % 2 ? c1 : 0xffffff, 0, (h / n) * (i + 0.5), 0, 0, 0, 0, { seg: 7 });
    b.tor(r * 0.9, r * 0.15, c1, 0, h, 0, 0, 0, 0, { seg: 24, tseg: 7 });
    const big = r > 0.6; for (const s of [0, PI]) b.at(0, h, 0, s, () => b.add(...twirl(r * 0.93, c1, c2, arms, 0.6, s ? 2 : big ? 4 : 3, s ? 3 : big ? 9 : 6), 0, 0, r * 0.13));
  });
}
def('lollyBig', 'tall', 1.8, 3.15, 1.0, (b) => { b.detail = 1;
  b.sph(1, 0xbff0dc, 0, 0, 0, 0.86, 0.24, 0.5, { seg: 14 });
  swirlLollyInto(b, 0, 0, -0.05, 2.28, 0.86, 0xff4f86); swirlLollyInto(b, -0.6, 0, 0.22, 1.02, 0.36, 0x3fb4f0, 0xffffff, 0.15, 2); swirlLollyInto(b, 0.62, 0, 0.2, 1.24, 0.34, 0xff9a3a, 0xffffff, -0.15, 2);
  for (const sx of [-1, 1]) b.sph(0.22, 0x9a6fe8, sx * 0.21, 1.34, 0.1, 1.1, 0.62, 0.4, { seg: 10 }).box(0.11, 0.42, 0.04, 0x9a6fe8, sx * 0.12, 1.1, 0.12, 0, 0, sx * 0.35); b.sph(0.09, 0xc0a0ff, 0, 1.34, 0.16, 1, 1, 0.8, { seg: 8 });
  for (let i = 0; i < 6; i++) b.sph(0.11, SPRINK[i % 6], -0.62 + i * 0.25, 0.12 + (i % 2) * 0.04, 0.42 - (i % 2) * 0.08, 1, 0.8, 1, { seg: 8 });
});
def('cupcakeOb', 'tall', 1.8, 3.05, 1.8, (b) => { b.detail = 1; cupcakeInto(b, 0, 0, 0, 1.0, 0x5fc0f8, 0xffffff, 0xff8cc4); b.at(0, 0.56, 0.68, 0, () => b.box(0.86, 0.5, 0.1, 0xffffff, 0, 0, 0.05, -0.22, 0, 0)); palFaceInto(b, 0, 0.66, 0.84, 1.15, 0.17, { cheek: 0xff6f9c }); });
def('gummyBear', 'tall', 1.5, 2.8, 1.4, (b) => { b.detail = 1;
  // a gummy bear, clear and glossy, with sugar on his tummy
  const G = 0x4fd06a, GL = 0x8ff09a, GD = 0x2fa84e;
  b.sph(0.62, G, 0, 1.0, 0, 1, 1.12, 0.86, { seg: 18, grad: 0.65 }).sph(0.44, GL, 0, 0.98, 0.26, 0.95, 1.1, 0.7, { seg: 14 }).sph(0.52, G, 0, 2.02, 0.04, 1.04, 0.94, 0.9, { seg: 18, grad: 0.7 }).sph(0.23, GL, 0, 1.9, 0.44, 1.15, 0.85, 0.7, { seg: 11 }).sph(0.07, GD, 0, 2.0, 0.6, 1.3, 0.9, 0.7, { seg: 8 });
  palFaceInto(b, 0, 2.14, 0.46, 1.15, 0.18, { smile: false }); b.tor(0.07, 0.016, 0x1f7a38, 0, 1.87, 0.6, 0, 0, PI, { arc: PI, seg: 8 });
  for (const sx of [-1, 1]) { b.sph(0.2, G, sx * 0.4, 2.44, 0, 1, 1, 0.65, { seg: 12 }).sph(0.12, GL, sx * 0.4, 2.44, 0.09, 1, 1, 0.5, { seg: 9 }).sph(0.23, G, sx * 0.52, 1.2, 0.3, 0.85, 0.85, 1.25, { seg: 12, grad: 0.7 }).sph(0.28, G, sx * 0.34, 0.27, 0.3, 0.95, 0.95, 1.3, { seg: 12, grad: 0.7 }).sph(0.13, GL, sx * 0.34, 0.28, 0.6, 1, 1, 0.5, { seg: 9 }); }
  b.sph(0.1, 0xffffff, -0.24, 2.3, 0.4, 0.6, 1.1, 0.3, { seg: 7, grad: 1 }); for (let i = 0; i < 12; i++) b.box(0.045, 0.045, 0.045, 0xffffff, Math.cos(i * 2.4) * (0.1 + (i % 4) * 0.08), 0.98 + Math.sin(i * 2.4) * (0.12 + (i % 4) * 0.09), 0.54 - (i % 4) * 0.03, i, i, 0, { grad: 1 });
});
def('jellyOb', 'tall', 1.7, 2.9, 1.7, (b) => {
  b.cyl(0.84, 0.76, 0.08, 0xffffff, 0, 0.04, 0, 0, 0, 0, { seg: 16 });
  [[0.78, 0.66, 1.0, 0x7be07b, 0x5fd06a], [0.6, 0.5, 0.85, 0xffe24a, 0xf5c93a], [0.44, 0.3, 0.75, 0xff5a8a, 0xf04478]].reduce((y, [rb, rt, h, c1, c2]) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, 12, 1).toNonIndexed();
    b.add(g, (px, py, pz, i) => (i < 72 ? (Math.floor(i / 6) % 2 ? c1 : c2) : c1), 0, y + h / 2, 0);
    return y + h;
  }, 0.08);
  b.sph(0.3, 0xfff6ee, 0, 2.7, 0, 1, 0.5, 1, { seg: 9 }).sph(0.12, 0xe5283b, 0, 2.86, 0, 1, 1, 1, { seg: 7 });
});
def('sundae', 'tall', 1.6, 3.2, 1.6, (b) => {
  b.cyl(0.5, 0.56, 0.1, 0xcfeaff, 0, 0.05, 0, 0, 0, 0, { seg: 14 }).cyl(0.1, 0.12, 0.6, 0xcfeaff, 0, 0.4, 0, 0, 0, 0, { seg: 8 }).cyl(0.72, 0.16, 1.2, 0xdff2ff, 0, 1.3, 0, 0, 0, 0, { seg: 14 });
  b.cyl(0.66, 0.4, 0.5, 0xff9fd0, 0, 1.62, 0, 0, 0, 0, { seg: 14 });
  b.sph(0.46, 0xfff1dc, -0.24, 2.1, 0.1, 1, 1, 1, { seg: 11 }).sph(0.46, 0xff9fd0, 0.26, 2.12, 0.02, 1, 1, 1, { seg: 11 }).sph(0.44, 0x8a5a3a, 0.02, 2.5, -0.12, 1, 1, 1, { seg: 11 });
  b.sph(0.3, CHOC, 0.02, 2.82, -0.12, 1.1, 0.4, 1.1, { seg: 9 }).sph(0.13, 0xe5283b, 0.02, 3.02, -0.12, 1, 1, 1, { seg: 7 });
  b.box(0.3, 0.9, 0.05, 0xe9c27a, -0.42, 2.7, -0.2, 0, 0, 0.35).box(0.05, 1.3, 0.05, 0xff5a8a, 0.5, 2.6, -0.1, 0, 0, -0.3);
});
def('donutWheel', 'tall', 1.5, 2.7, 1.0, (b) => { b.detail = 1;
  // for the set piece: an enormous iced doughnut that bowls right across the pier; centred on its axle, facing Robyn
  b.tor(0.88, 0.45, DOUGH, 0, 0, 0, 0, 0, 0, { seg: 30, tseg: 14 });
  for (const s of [-1, 1]) {
    b.tor(0.88, 0.4, 0xff5fa8, 0, 0, s * 0.1, 0, 0, 0, { seg: 30, tseg: 12 });
    for (let i = 0; i < 11; i++) b.sph(0.13, 0xff5fa8, Math.cos(i * 0.571) * 1.24, Math.sin(i * 0.571) * 1.24, s * 0.16, 1, 1, 0.8, { seg: 7 });
    for (let i = 0; i < 26; i++) { const a = i * 1.7, rr = 0.88 + ((i % 5) - 2) * 0.13; b.cap(0.035, 0.13, SPRINK[i % 6], Math.cos(a) * rr, Math.sin(a) * rr, s * (0.1 + Math.sqrt(Math.max(0, 0.16 - (rr - 0.88) ** 2)) + 0.01), 0, 0, i * 2.1, { seg: 5 }); }
  }
}, { center: true });
def('gingerMan', 'low', 1.15, 0.98, 1.0, (b) => {
  // a gingerbread man who has run away from the bakery; he faces +z and jogs from side to side
  const G = 0xc2783c, I = 0xfffaf0;
  b.sph(0.2, G, 0, 0.78, 0, 1, 1, 0.45, { seg: 12 }).sph(0.24, G, 0, 0.44, 0, 1, 1.1, 0.42, { seg: 12 });
  for (const sx of [-1, 1]) {
    b.cap(0.085, 0.24, G, sx * 0.31, 0.52, 0, 0, 0, sx * -1.15, { seg: 7 }).cap(0.095, 0.22, G, sx * 0.13, 0.13, 0, 0, 0, sx * -0.2, { seg: 7 });
    b.tor(0.085, 0.018, I, sx * 0.4, 0.57, 0.03, 0, PI / 2, 0, { seg: 8 }).tor(0.095, 0.018, I, sx * 0.14, 0.08, 0.03, PI / 2, 0, 0, { seg: 8 });
    b.sph(0.03, 0x3a1d10, sx * 0.075, 0.82, 0.09, 1, 1, 0.5, { seg: 6 }).sph(0.04, 0xff8fb0, sx * 0.13, 0.75, 0.08, 1, 0.7, 0.4, { seg: 6 });
  }
  b.tor(0.06, 0.014, I, 0, 0.75, 0.09, 0, 0, PI, { arc: PI, seg: 7 });
  for (let i = 0; i < 3; i++) b.sph(0.035, [0xff5a8a, 0x5ac8ff, 0x7be07b][i], 0, 0.56 - i * 0.12, 0.1, 1, 1, 0.6, { seg: 6 });
});
def('gobstopper', 'low', 1.1, 1.0, 1.0, (b) => {
  const band = [0xff5a8a, 0xffb347, 0xffe24a, 0x7be07b, 0x5ac8ff, 0xb07bff];
  b.add(new THREE.SphereGeometry(0.5, 20, 14), (x) => band[Math.min(5, Math.floor(((x + 0.5) / 1.0) * 6))], 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 0.88 });
  for (let i = 0; i < 10; i++) { const a = i * 2.4, c = Math.cos(i * 1.7); b.sph(0.04, 0xffffff, Math.sin(i * 1.7) * 0.45, Math.cos(a) * 0.47 * Math.abs(c), Math.sin(a) * 0.47 * Math.abs(c), 1, 1, 1, { seg: 5 }); }
}, { center: true });
def('bonbon', 'low', 1.05, 1.0, 1.0, (b) => {
  // what the candyfloss clouds drop: a striped sweet in a twist of paper, rolling down the lane
  b.add(new THREE.SphereGeometry(0.44, 16, 12), (x, y, z) => (Math.floor((Math.atan2(z, y) + PI) / (PI / 4)) % 2 ? 0xff5a8a : 0xffffff), 0, 0, 0, 0, 0, 0, 1.0, 1, 1, { grad: 0.9 });
  for (const sx of [-1, 1]) b.cone(0.3, 0.3, 0xfff1a8, sx * 0.52, 0, 0, 0, 0, sx * PI / 2, { seg: 9 });
}, { center: true });
cloudDef('flosscloud', 0xff9fd0, 0xe772ae, (b) => {
  // candyfloss on a paper cone, with a few sweets ready to drop
  b.cone(0.3, 0.9, 0xfff1dc, 0, -0.85, 0, PI, 0, 0, { seg: 8 });
  for (let i = 0; i < 4; i++) b.sph(0.07, [0xffe24a, 0x5ac8ff, 0x7be07b, 0xffffff][i], -0.55 + i * 0.36, -0.6 - (i % 2) * 0.12, 0.25, 1, 1, 1, { seg: 6 });
});

// ---------- Spiral Bay ----------
// Helpers for the ride levels (12 to 17).
// A tube along a list of points that swells and narrows as the radii say (tentacles, curls, horns, coils); cols go round in bands, n of them.
export function rdTube(pts, rad, sides = 8, cols = [0xffffff], bands = 0, fine = 2) {
  let V = pts.map((p) => new THREE.Vector3(...p));
  if (V.length < 9 && fine > 1) { const m = (V.length - 1) * fine; if (Array.isArray(rad)) { const q = rad; rad = (t) => { const u = t * (q.length - 1), i = Math.min(q.length - 2, Math.floor(u)); return q[i] + (q[i + 1] - q[i]) * (u - i); }; } V = new THREE.CatmullRomCurve3(V).getPoints(m); }      // (few points: round off the bends)
  const P = [], I = [], C2 = [], T = new THREE.Vector3(), N = new THREE.Vector3(0, 0, 1), B = new THREE.Vector3(), n = V.length, R = (i) => (typeof rad === 'function' ? rad(i / (n - 1)) : rad[i]);
  for (let i = 0; i < n; i++) {
    T.copy(V[Math.min(n - 1, i + 1)]).sub(V[Math.max(0, i - 1)]).normalize();
    if (Math.abs(T.dot(N)) > 0.95) N.set(1, 0, 0);
    N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
    for (let k = 0; k < sides; k++) { const a = (k / sides) * PI * 2, c = Math.cos(a) * R(i), s = Math.sin(a) * R(i); P.push(V[i].x + N.x * c + B.x * s, V[i].y + N.y * c + B.y * s, V[i].z + N.z * c + B.z * s); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + ((k + 1) % sides), c = a + sides, d = b + sides; I.push(a, b, d, a, d, c); C2.push(i, i); }
  P.push(V[0].x, V[0].y, V[0].z, V[n - 1].x, V[n - 1].y, V[n - 1].z);
  for (let k = 0; k < sides; k++) { const k2 = (k + 1) % sides, e = (n - 1) * sides; I.push(n * sides, k2, k, n * sides + 1, e + k, e + k2); C2.push(0, n - 2); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g = g.toNonIndexed();
  const m = bands || cols.length;
  return [g, cols.length === 1 ? cols[0] : (x, y, z, i) => cols[Math.floor((C2[(i / 3) | 0] / (n - 1)) * m) % cols.length]];
}
// Clean stripes that wind round the y axis: the columns of the geometry themselves are turned by twist(y, radius), so every edge is smooth.
// n stripes round (a divisor of the geometry's segments), taking the colours in cols in turn.
export function rdWound(geo, cols, n, twist) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, q = g.attributes.normal, out = [];
  for (let i = 0; i < p.count; i += 3) {
    let mx = 0, mz = 0; for (let k = 0; k < 3; k++) { mx += p.getX(i + k); mz += p.getZ(i + k); }
    out.push(cols[(((Math.floor((Math.atan2(mz, mx) / (PI * 2)) * n + 1e-4) % n) + n) % n) % cols.length]);
  }
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = twist(y, Math.hypot(x, z)), c = Math.cos(a), s = Math.sin(a), nx = q.getX(i), nz = q.getZ(i); p.setXYZ(i, x * c - z * s, y, x * s + z * c); q.setXYZ(i, nx * c - nz * s, q.getY(i), nx * s + nz * c); }
  return [g, (x, y, z, i) => out[(i / 3) | 0]];
}
// A coiled shell like a snail's: one fat tube winding in to the middle, its spiral facing +z. (x, y, z) is the middle and R the radius of the whole coil; dir -1 winds the other way.
export function rdCoilInto(b, x, y, z, R, cols, turns = 2.6, dir = 1, bands = 22, n = 46) {
  const pts = []; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = dir * (t * turns * PI * 2) - PI * 0.35 * dir, r = R * 0.68 * (1 - t) ** 1.15; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z + t * R * 0.34]); }
  b.add(...rdTube(pts, (t) => R * (0.33 * (1 - t) ** 0.9 + 0.075), 9, cols, bands)).sph(R * 0.14, cols[0], x, y, z + R * 0.4, 1, 1, 0.9, { seg: 8 });
}
// A small smooth ball of only 20 triangles, for the dozens of little dots (flowers, bubbles, cream) that never need more.
export function rdDot(b, r, c, x, y, z, sx = 1, sy = 1, sz = 1, o) {
  const g = new THREE.IcosahedronGeometry(r, 0), p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) q.setXYZ(i, p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r);
  return b.add(g, c, x, y, z, 0, 0, 0, sx, sy, sz, o);
}
// A friendly face looking along +z: (x, y, z) is the middle of the face on the surface, s its size (the eyes are 0.36 s apart).
export function rdFaceInto(b, x, y, z, s = 1, o = {}) {
  const K = o.ink ?? 0x2a1a1e, G = { seg: 8, grad: 1 };
  for (const sx of [-1, 1]) {
    const ex = x + sx * 0.18 * s;
    if (o.sleepy) b.tor(0.075 * s, 0.018 * s, K, ex, y + 0.06 * s, z + 0.02 * s, 0, 0, PI, { arc: PI, seg: 7, tseg: 4, grad: 1 });
    else b.sph(0.12 * s, 0xffffff, ex, y + 0.06 * s, z, 1, 1.2, 0.45, G).sph(0.066 * s, K, ex - sx * 0.02 * s, y + 0.05 * s, z + 0.045 * s, 1, 1.15, 0.4, G).sph(0.024 * s, 0xffffff, ex + 0.015 * s, y + 0.085 * s, z + 0.072 * s, 1, 1, 0.5, { seg: 5, grad: 1 });
    if (o.cheek !== null) b.sph(0.07 * s, o.cheek ?? 0xff8fa8, x + sx * 0.32 * s, y - 0.09 * s, z - 0.02 * s, 1.1, 0.7, 0.35, G);
  }
  if (o.open) b.sph(0.1 * s, 0x8a2436, x, y - 0.14 * s, z, 1.1, 0.9, 0.35, G).sph(0.055 * s, 0xff8a9a, x, y - 0.18 * s, z + 0.025 * s, 1.1, 0.6, 0.35, G);
  else b.tor(0.1 * s, 0.02 * s, K, x, y - 0.09 * s, z + 0.015 * s, 0, 0, PI, { arc: PI, seg: 9, tseg: 4, grad: 1 });
}
const SWIRL_A = 0xff5fb0, SWIRL_B = 0x35d6c8, SWIRL_C = 0xffd23f, SWIRL_D = 0x7a4fe0, SWIRL_W = 0xfff8ee;
// Paint a geometry one flat colour per triangle, chosen from the middle of each triangle (in the geometry's own
// coordinates). Returns [geometry, colour function], ready to spread into Builder.add.
export function painted(geo, pickCol) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, cols = [];
  for (let i = 0; i < p.count; i += 3) cols.push(pickCol((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3));
  return [g, (x, y, z, i) => cols[(i / 3) | 0]];
}
// barber-pole stripes round the y axis: n bands (an even number) that climb "pitch" bands for every metre of height
export const helix = (c1, c2, n = 4, pitch = 2) => (x, y, z) => ((((Math.floor((Math.atan2(z, x) / (PI * 2)) * n + y * pitch) % 2) + 2) % 2) ? c1 : c2);
// A flat disc facing +z painted with a spiral: "arms" arms of each colour that wind "turns" times on the way out.
export function swirlDisc(R, c1, c2, arms = 1, turns = 2, seg = 40, rings = 9) {
  // (the rings themselves are turned a little more each step out, so the edges of the spiral are smooth)
  const S = arms * 2 * Math.max(4, Math.round(seg / (4 * arms))), n = Math.max(6, Math.ceil(turns * 11)), g = new THREE.RingGeometry(0.0001, R, S, n).toNonIndexed(), p = g.attributes.position, cols = [];
  for (let i = 0; i < p.count; i += 3) { const mx = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), my = p.getY(i) + p.getY(i + 1) + p.getY(i + 2); cols.push(((Math.floor((Math.atan2(my, mx) / (PI * 2)) * arms * 2 + 1e-4) % 2) + 2) % 2 ? c1 : c2); }
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = (-Math.hypot(x, y) / R) * turns * PI * 2; p.setXY(i, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)); }
  return [g, (x, y, z, i) => cols[(i / 3) | 0]];
}
// A shape round the y axis with clean barber-pole stripes: n bands in the colours c1 and c2 (or a list) that climb "pitch" bands for every metre.
export const rdPole = (geo, c1, c2, n = 4, pitch = 2) => rdWound(geo, Array.isArray(c1) ? c1 : [c1, c2], n, (y) => (-y * pitch * PI * 2) / n);
// A spiral wheel: a thick disc facing +z with a swirl on its face and a rim.
export function swirlWheelInto(b, R, x, y, z, c1, c2, rim = SWIRL_C, arms = 1, turns = 2, seg = 36) {
  b.cyl(R, R, R * 0.16, rim, x, y, z, PI / 2, 0, 0, { seg: Math.round(seg * 0.6) });
  b.add(...swirlDisc(R * 0.93, c1, c2, arms, turns, seg, 8), x, y, z + R * 0.085, 0, 0, 0, 1, 1, 1, { grad: 1 });
  b.sph(R * 0.11, rim, x, y, z + R * 0.09, 1, 1, 0.6, { seg: 8 });
}
// A coiled snail shell facing +z (the coil turns in the x-y plane); (x, y, z) is its middle and R its radius.
export function coilInto(b, x, y, z, R, c1, c2) { rdCoilInto(b, x, y, z - R * 0.1, R, [c1, c2], 2.6, -1, 24, 44); }
// A tall pointed turret shell standing on its open end at (x, y, z): whorl upon whorl, narrowing to the tip.
export function turretInto(b, x, y, z, h, R, c1, c2) {
  const pts = [], n = 84, T = 6.5; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = 0.9 + t * T * PI * 2, r = R * 0.45 * (1 - t); pts.push([x + Math.cos(a) * r, y + R * 0.42 + (h - R * 0.55) * (1 - (1 - t) ** 1.75), z + Math.sin(a) * r]); }
  b.add(...rdTube(pts, (t) => R * (0.53 * (1 - t) + 0.05), 8, [c1, c2, c2], 60)).cone(R * 0.66, h * 0.9, c1, x, y + h * 0.45, z, 0, 0, 0, { seg: 12 });
}
// A coil spring standing at (x, y, z).
export function springInto(b, x, y, z, r, h, turns, col, tube = 0.05) {
  for (let i = 0; i < turns; i++) b.tor(r, tube, col, x, y + (h * (i + 0.5)) / turns, z, PI / 2 + (i % 2 ? 0.14 : -0.14), 0, 0, { seg: 14, tseg: 5 });
}
def('snail', 'low', 1.45, 0.98, 1.0, (b) => {
  // a giant sea snail crossing the pier, in no hurry at all; side on, so its shell shows its spiral
  const S = 0xffcf9a, SD = 0xf0a878;
  b.add(...rdTube([[-0.72, 0.05, 0], [-0.4, 0.12, 0], [0.1, 0.16, 0], [0.42, 0.2, 0.02], [0.56, 0.42, 0.06], [0.58, 0.56, 0.1]], [0.05, 0.16, 0.22, 0.2, 0.17, 0.16], 9, [S])).sph(0.5, SD, -0.08, 0.05, 0, 1.3, 0.14, 0.72, { seg: 14 });
  rdCoilInto(b, -0.14, 0.53, 0.05, 0.46, [SWIRL_A, SWIRL_W], 2.5, -1, 22, 44);
  b.sph(0.24, S, 0.56, 0.52, 0.14, 1, 0.92, 0.95, { seg: 12 });
  for (const sx of [-1, 1]) b.cyl(0.025, 0.035, 0.26, S, 0.56 + sx * 0.1, 0.78, 0.16, 0, 0, sx * -0.16, { seg: 6 }).sph(0.085, 0xffffff, 0.56 + sx * 0.125, 0.93, 0.18, 1, 1.1, 0.9, { seg: 8, grad: 1 }).sph(0.045, 0x2a1a1e, 0.56 + sx * 0.115, 0.93, 0.25, 1, 1.15, 0.5, { seg: 6, grad: 1 }).sph(0.055, 0xff8fa8, 0.56 + sx * 0.15, 0.47, 0.34, 1, 0.7, 0.4, { seg: 6, grad: 1 });
  b.tor(0.075, 0.018, 0x8a3a3a, 0.56, 0.5, 0.36, -0.1, 0, PI, { arc: PI, seg: 8, tseg: 4, grad: 1 });
});
def('rdSwirlShell', 'low', 1.4, 1.02, 0.8, (b) => {
  // a hermit crab at home in a spiral shell as big as a cartwheel, waving hello
  const C2 = 0xff7a4a, CD = 0xe05a34;
  rdCoilInto(b, 0.1, 0.56, -0.02, 0.47, [SWIRL_B, SWIRL_W, SWIRL_D], 2.5, 1, 21, 44);
  b.sph(0.24, C2, -0.34, 0.27, 0.26, 1.15, 0.85, 0.9, { seg: 12 });
  for (const sx of [-1, 1]) b.cyl(0.022, 0.028, 0.2, C2, -0.34 + sx * 0.09, 0.5, 0.32, 0, 0, sx * -0.12, { seg: 5 }).sph(0.08, 0xffffff, -0.34 + sx * 0.1, 0.62, 0.34, 1, 1.1, 0.9, { seg: 8, grad: 1 }).sph(0.042, 0x2a1a1e, -0.34 + sx * 0.09, 0.62, 0.405, 1, 1.15, 0.5, { seg: 6, grad: 1 }).sph(0.05, 0xffb0a0, -0.34 + sx * 0.17, 0.27, 0.47, 1, 0.7, 0.4, { seg: 5, grad: 1 });
  b.tor(0.075, 0.018, 0x7a2418, -0.34, 0.3, 0.485, 0, 0, PI, { arc: PI, seg: 8, tseg: 4, grad: 1 });
  for (let i = 0; i < 4; i++) b.cap(0.045, 0.24, CD, -0.62 + i * 0.22, 0.1, 0.36 + (i % 2) * 0.06, 0.5, 0, (i - 1.5) * -0.35, { seg: 6 });
  b.cap(0.055, 0.2, C2, -0.62, 0.36, 0.3, 0, 0, 0.6, { seg: 7 }).sph(0.13, C2, -0.7, 0.56, 0.32, 0.85, 1.15, 0.7, { seg: 9 }).cone(0.055, 0.17, CD, -0.76, 0.74, 0.32, 0, 0, 0.25, { seg: 6 }).cone(0.045, 0.14, CD, -0.65, 0.73, 0.32, 0, 0, -0.35, { seg: 6 });
});
def('springLow', 'low', 1.25, 1.02, 1.25, (b) => {
  // a fat rainbow spring, the sort that walks down stairs, with a ball balanced on top
  b.cyl(0.56, 0.6, 0.07, SWIRL_D, 0, 0.035, 0, 0, 0, 0, { seg: 16 });
  [SWIRL_A, SWIRL_C, SWIRL_B, SWIRL_D, SWIRL_A].forEach((c, i) => b.tor(0.46 - i * 0.012, 0.06, c, i % 2 ? 0.03 : -0.03, 0.14 + i * 0.125, 0, PI / 2 + (i % 2 ? 0.12 : -0.12), 0, 0, { seg: 16, tseg: 6 }));
  b.sph(0.25, SWIRL_C, 0, 0.82, 0, 1, 1, 1, { seg: 12 }); rdFaceInto(b, 0, 0.82, 0.235, 0.62, { cheek: 0xff8a5a });
});
def('whelk', 'low', 1.5, 0.95, 1.0, (b) => {
  // a pointed whelk shell lying on its side, with a pair of eyes looking out
  const pts = []; for (let i = 0; i < 52; i++) { const t = i / 51, a = t * 4.2 * PI * 2, r = 0.19 * (1 - t); pts.push([-0.34 + 1.08 * (1 - (1 - t) ** 1.6), 0.42 - t * 0.3 + Math.cos(a) * r, Math.sin(a) * r]); }
  b.add(...rdTube(pts, (t) => 0.25 * (1 - t) + 0.025, 8, [0xffb86b, SWIRL_W, 0xff8f6a], 39)).cone(0.3, 1.0, 0xffb86b, 0.1, 0.32, 0, 0, 0, -PI / 2 - 0.26, { seg: 10 });
  b.sph(0.36, 0xff9fb8, -0.44, 0.4, 0.1, 0.62, 1, 0.92, { seg: 12 }).sph(0.28, 0x6a3a6a, -0.5, 0.4, 0.17, 0.62, 1, 0.92, { seg: 10 });
  for (const sx of [-1, 1]) b.sph(0.09, 0xffffff, -0.53 + sx * 0.085, 0.45, 0.4, 1, 1.15, 0.6, { seg: 8, grad: 1 }).sph(0.045, 0x2a1a1e, -0.53 + sx * 0.08, 0.44, 0.45, 1, 1.15, 0.5, { seg: 6, grad: 1 });
});
def('hypnoWheel', 'tall', 1.9, 3.1, 0.9, (b) => {
  // a great hypnotic wheel on an easel
  for (const sx of [-1, 1]) b.box(0.1, 2.3, 0.1, SWIRL_D, sx * 0.62, 1.1, -0.12, 0.1, 0, sx * -0.2);
  b.box(0.1, 2.2, 0.1, SWIRL_D, 0, 1.05, -0.42, -0.32, 0, 0).box(1.5, 0.1, 0.12, SWIRL_D, 0, 0.5, -0.08);
  swirlWheelInto(b, 0.94, 0, 2.12, 0.06, SWIRL_A, SWIRL_W, SWIRL_C, 1, 2.6, 44);
  for (let i = 0; i < 12; i++) b.sph(0.055, i % 2 ? 0xffffff : SWIRL_B, Math.cos(i * 0.5236) * 0.94, 2.12 + Math.sin(i * 0.5236) * 0.94, 0.16, 1, 1, 1, { seg: 5, glow: true, grad: 1 });
});
def('twistPole', 'tall', 1.6, 3.2, 1.6, (b) => {
  // three twisty barber poles
  b.cyl(0.74, 0.8, 0.14, 0x4a3a8a, 0, 0.07, 0, 0, 0, 0, { seg: 16 });
  for (const [x, z, h, c1, r] of [[0, -0.1, 2.75, SWIRL_A, 0.2], [-0.42, 0.22, 1.9, SWIRL_B, 0.17], [0.44, 0.2, 2.3, SWIRL_D, 0.17]]) {
    b.add(...rdPole(new THREE.CylinderGeometry(r, r, h, 12, Math.round(h * 9)), c1, SWIRL_W, 4, 2.6), x, 0.14 + h / 2, z);
    b.cyl(r * 1.3, r * 1.3, 0.08, SWIRL_C, x, 0.16 + h, z, 0, 0, 0, { seg: 10 }).sph(r * 1.25, SWIRL_C, x, 0.16 + h + r * 1.2, z, 1, 1, 1, { seg: 10 });
  }
});
def('jackBox', 'tall', 1.5, 3.1, 1.5, (b) => {
  // a jack-in-the-box, sprung
  b.box(1.25, 1.1, 1.25, SWIRL_D, 0, 0.55, 0).box(1.3, 0.1, 1.3, SWIRL_C, 0, 1.12, 0).box(1.3, 0.1, 1.3, SWIRL_C, 0, 0.05, 0);
  b.add(...swirlDisc(0.42, SWIRL_C, SWIRL_D, 1, 1.8, 28, 6), 0, 0.58, 0.632, 0, 0, 0, 1, 1, 1, { grad: 1 });
  b.box(1.25, 0.08, 1.25, SWIRL_D, 0, 1.5, -0.86, -1.15, 0, 0);                                           // the lid, flung open
  b.cyl(0.04, 0.04, 0.3, 0xdfe6ee, 0.7, 0.6, 0, 0, 0, PI / 2, { seg: 6 }).sph(0.09, 0xe5383b, 0.9, 0.6, 0, 1, 1, 1, { seg: 7 });   // the crank
  springInto(b, 0, 1.15, 0, 0.26, 0.95, 5, 0xdfe6ee, 0.04);
  b.cone(0.42, 0.34, SWIRL_A, 0, 2.2, 0, PI, 0, 0, { seg: 10 });                                         // ruff
  b.sph(0.34, 0xffe2c8, 0, 2.52, 0, 1, 1, 1, { seg: 12 });
  for (const sx of [-1, 1]) b.sph(0.05, 0x1b1f24, sx * 0.12, 2.58, 0.31, 1, 1.2, 0.5, { seg: 6, grad: 1 }).sph(0.07, 0xff8fb0, sx * 0.2, 2.46, 0.28, 1, 0.7, 0.4, { seg: 6, grad: 1 });
  b.sph(0.07, 0xe5383b, 0, 2.5, 0.34, 1, 1, 1, { seg: 7 }).tor(0.12, 0.022, 0x8a2a2a, 0, 2.44, 0.3, 0, 0, PI, { arc: PI, seg: 8 });
  b.add(...rdPole(new THREE.ConeGeometry(0.3, 0.55, 12, 5), SWIRL_B, SWIRL_W, 4, 5), 0, 3.0, 0);
  b.sph(0.08, SWIRL_C, 0, 3.3, 0, 1, 1, 1, { seg: 6 });
});
def('shellTower', 'tall', 1.6, 3.2, 1.6, (b) => {
  // a turret shell as tall as a lamp post, with somebody peeping out of it
  b.sph(0.8, SAND, 0, 0, 0, 1, 0.14, 1, { seg: 10 });
  turretInto(b, 0, 0, 0, 3.1, 0.78, 0xffb86b, SWIRL_W);
  for (const sx of [-1, 1]) b.sph(0.1, 0xffffff, sx * 0.15, 0.62, 0.72, 1, 1.1, 0.6, { seg: 8, grad: 1 }).sph(0.05, 0x1b1f24, sx * 0.15, 0.61, 0.78, 1, 1, 0.5, { seg: 6, grad: 1 });
  b.tor(0.09, 0.02, 0x8a4a2a, 0, 0.42, 0.78, 0, 0, PI, { arc: PI, seg: 7 });
});
def('miniHelter', 'tall', 1.8, 3.25, 1.8, (b) => {
  // a toy helter-skelter
  b.cyl(0.86, 0.9, 0.12, 0x4a3a8a, 0, 0.06, 0, 0, 0, 0, { seg: 16 });
  b.add(...rdPole(new THREE.CylinderGeometry(0.42, 0.66, 2.3, 24, 10), 0xe5383b, SWIRL_W, 6, 1.3), 0, 1.27, 0);
  b.cyl(0.56, 0.48, 0.12, SWIRL_D, 0, 2.48, 0, 0, 0, 0, { seg: 12 }).cone(0.6, 0.6, SWIRL_D, 0, 2.84, 0, 0, 0, 0, { seg: 12 }).sph(0.08, SWIRL_C, 0, 3.17, 0, 1, 1, 1, { seg: 6 });
  for (let i = 0; i < 44; i++) { const t = i / 44, a = t * PI * 5, y = 2.32 - t * 2.1, r = 0.42 + 0.24 * t + 0.15; b.box(0.3, 0.05, 0.3, SWIRL_C, Math.cos(a) * r, y, Math.sin(a) * r, 0, -a, 0, { grad: 1 }).box(0.04, 0.14, 0.3, SWIRL_B, Math.cos(a) * (r + 0.15), y + 0.07, Math.sin(a) * (r + 0.15), 0, -a, 0, { grad: 1 }); }
});
def('rdWhippy', 'tall', 1.6, 3.2, 1.6, (b) => {
  // a whipped ice cream as tall as a door: a waffle cone in a stand, a great swirl of strawberry and vanilla, and a chocolate flake
  b.cyl(0.62, 0.72, 0.34, SWIRL_D, 0, 0.17, 0, 0, 0, 0, { seg: 16 }).cyl(0.66, 0.66, 0.08, SWIRL_C, 0, 0.36, 0, 0, 0, 0, { seg: 16 });
  b.add(...rdPole(new THREE.CylinderGeometry(0.62, 0.36, 1.05, 16, 6), 0xf0b45a, 0xd9943c, 16, 3), 0, 0.92, 0).tor(0.62, 0.075, 0xe8a850, 0, 1.45, 0, PI / 2, 0, 0, { seg: 16, tseg: 6 });
  const pts = []; for (let i = 0; i < 46; i++) { const t = i / 45, a = t * 3.6 * PI * 2, r = 0.44 * (1 - t) ** 0.9; pts.push([Math.cos(a) * r, 1.6 + 1.42 * (1 - (1 - t) ** 1.35), Math.sin(a) * r]); }
  b.add(...rdTube(pts, (t) => 0.33 * (1 - t) ** 0.8 + 0.04, 9, [SWIRL_W, SWIRL_W, 0xff9fc4], 24)).cone(0.5, 1.2, SWIRL_W, 0, 2.05, 0, 0, 0, 0, { seg: 12 });
  b.cyl(0.1, 0.1, 1.0, 0x6a3a24, 0.44, 2.5, -0.1, 0, 0, -0.45, { seg: 7 });
  rdFaceInto(b, 0, 1.0, 0.52, 1.15, { ink: 0x5a2a1a });
});
def('rdCurl', 'tall', 1.7, 3.3, 1.3, (b) => {
  // a sea fern in a tub, its fronds wound up tight like clock springs
  b.cyl(0.6, 0.46, 0.62, SWIRL_B, 0, 0.31, 0, 0, 0, 0, { seg: 14 }).tor(0.6, 0.07, SWIRL_W, 0, 0.62, 0, PI / 2, 0, 0, { seg: 14, tseg: 6 }).cyl(0.54, 0.54, 0.05, 0x6a4a3a, 0, 0.62, 0, 0, 0, 0, { seg: 12 });
  rdFrondInto(b, 0, 0.6, 0.02, 2.7, 1, 0x8f5fe8, 0xc79bff); rdFrondInto(b, -0.12, 0.6, 0.16, 1.75, -1, 0xff5fb0, 0xffa8d4); rdFrondInto(b, 0.16, 0.6, 0.26, 1.15, 1, 0x2fc4b4, 0x9ff0e4);
});
def('rdLolly', 'tall', 1.7, 3.2, 0.9, (b) => {
  // the stand of a giant spinning lollipop (the lollipop itself is rdLollyTop, which turns)
  b.sph(0.6, SWIRL_W, 0, 0.02, 0, 1, 0.42, 1, { seg: 12 }).cyl(0.4, 0.5, 0.2, SWIRL_A, 0, 0.26, 0, 0, 0, 0, { seg: 14 });
  b.add(...rdPole(new THREE.CylinderGeometry(0.085, 0.085, 1.5, 8, 12), SWIRL_D, SWIRL_W, 4, 5), 0, 1.0, 0);
  for (const sx of [-1, 1]) b.sph(0.24, SWIRL_C, sx * 0.2, 1.12, 0.07, 1.1, 0.62, 0.4, { seg: 8 }); b.sph(0.1, 0xff8a3c, 0, 1.12, 0.12, 1, 1, 0.7, { seg: 7 });
});
for (const [k, c1, c2] of [['A', SWIRL_A, SWIRL_W], ['B', 0x1fb8ac, SWIRL_W]]) def('rdLollyTop' + k, 'deco', 1.7, 1.7, 0.4, (b) => {
  b.cyl(0.86, 0.86, 0.2, c1, 0, 0, 0, PI / 2, 0, 0, { seg: 26 }); for (const s of [-1, 1]) b.add(...swirlDisc(0.8, c1, c2, 3, 0.75, 48), 0, 0, s * 0.112, 0, s < 0 ? PI : 0, 0, 1, 1, 1, { grad: 1 });
});
// One fiddlehead frond growing from (x, y, z), h tall, leaning and curling over to the side s.
export function rdFrondInto(b, x, y, z, h, s, c, tip, k = 1) {
  const pts = [], R = h * 0.2; for (let i = 0; i < 7; i++) { const t = i / 6; pts.push([x + s * R * 0.35 * Math.sin(t * PI) * -1, y + t * (h - R), z]); }
  for (let i = 1; i < 30; i++) { const t = i / 29, a = PI - t * 1.75 * PI * 2, r = R * (1 - t) ** 0.85; pts.push([x + s * (R + Math.cos(a) * r), y + h - R + Math.sin(a) * r, z + t * R * 0.25]); }
  b.add(...rdTube(pts, (t) => h * 0.034 * k * (1.25 - t * 0.75), k > 1 ? 5 : 7, [c], 0, 1)).sph(h * 0.05 * k, tip, x + s * R, y + h - R, z + R * 0.27, 1, 1, 1, { seg: 8 });
  for (let i = 0; i < 8; i++) { const a = PI - i * 0.52, r = R + h * 0.04 * k; rdDot(b, h * 0.03 * k, tip, x + s * (R + Math.cos(a) * r), y + h - R + Math.sin(a) * r, z); }
}
def('spinTop', 'low', 1.15, 1.0, 1.15, (b) => {
  // a humming top that whirls from side to side across the pier
  b.cone(0.5, 0.42, SWIRL_D, 0, 0.21, 0, PI, 0, 0, { seg: 16 });
  b.add(...rdPole(new THREE.SphereGeometry(0.52, 24, 12), [SWIRL_A, SWIRL_W, SWIRL_B, SWIRL_W, SWIRL_C, SWIRL_W], 0, 12, 4), 0, 0.52, 0, 0, 0, 0, 1, 0.42, 1, { grad: 0.92 });
  b.cyl(0.07, 0.1, 0.26, SWIRL_C, 0, 0.84, 0, 0, 0, 0, { seg: 8 }).sph(0.1, 0xe5383b, 0, 1.0, 0, 1, 0.9, 1, { seg: 8 });
});
def('marble', 'low', 1.1, 1.0, 1.0, (b) => {
  // a giant glass marble with a twist of colour through it, rolling down the lane
  const band = [SWIRL_A, SWIRL_W, SWIRL_B, SWIRL_W, SWIRL_C, SWIRL_W];
  b.add(...((q) => [q[0].rotateZ(PI / 2), q[1]])(rdPole(new THREE.SphereGeometry(0.5, 24, 14), band, 0, 6, 4)), 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 0.9 });
}, { center: true });
def('whirl', 'low', 1.05, 1.0, 1.0, (b) => {
  // what the little twisters fling: a ball of spinning wind
  b.add(...rdPole(new THREE.SphereGeometry(0.4, 12, 12), 0x9fece4, SWIRL_W, 4, 5), 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 0.92 });
  for (let i = 0; i < 3; i++) b.tor(0.5 - i * 0.08, 0.035, i % 2 ? SWIRL_W : SWIRL_B, 0, -0.2 + i * 0.2, 0, PI / 2 + 0.2 * (i - 1), 0, 0.15, { seg: 14, tseg: 5, arc: PI * 1.5 });
}, { center: true });
def('twister', 'deco', 2.2, 2.0, 1.8, (b) => {
  // a cheeky little whirlwind
  const cols = [0xdffbf7, 0x9fece4, 0xdffbf7, 0x7fdcd2, 0xdffbf7, 0x9fece4, 0x7fdcd2];
  for (let i = 0; i < 7; i++) { const t = i / 6, r = 1.05 - 0.86 * t; b.sph(r, cols[i], Math.sin(i * 1.1) * 0.12 * t * 2, 0.38 - t * 1.5, Math.cos(i * 1.3) * 0.06, 1, 0.3 / Math.max(r, 0.3), 0.8, { seg: 12 }); }
  b.tor(1.12, 0.045, 0xffffff, 0, 0.44, 0, PI / 2 + 0.12, 0, 0, { seg: 18, tseg: 5, arc: PI * 1.6 }).tor(0.7, 0.04, 0xffffff, 0.05, -0.3, 0, PI / 2 - 0.15, 0, 2, { seg: 14, tseg: 5, arc: PI * 1.5 });
  for (const sx of [-1, 1]) {
    b.sph(0.14, 0xffffff, sx * 0.26, 0.42, 0.74, 1, 1.15, 0.5, { seg: 8, grad: 1 }).sph(0.065, 0x15151f, sx * 0.24, 0.4, 0.8, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.box(0.28, 0.055, 0.04, 0x15151f, sx * 0.26, 0.62, 0.78, 0, 0, sx * -0.45);
    b.sph(0.1, 0xf5a9b0, sx * 0.46, 0.26, 0.68, 1, 0.7, 0.4, { seg: 6, grad: 1 });
  }
  b.tor(0.09, 0.03, 0x15151f, 0, 0.2, 0.8, 0, 0, 0, { seg: 9 });                                         // puckered up to blow
});

// ---------- Sky-High Mountain ----------
const BARK = 0x7a5236, BARK_D = 0x5f3f2a, WOOD_END = 0xe2c08a, STONE = 0x8d9399, STONE_D = 0x70767c, MOSS = 0x6fae52, PINE = 0x2f7d4f, PINE_D = 0x286c45;
// A log lying along x, centred on (x, y, z): bark, pale sawn ends with a ring, and a knot.
export function logInto(b, x, y, z, len, r, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.cyl(r, r, len, BARK, 0, 0, 0, 0, 0, PI / 2, { seg: 10 });
    for (const sx of [-1, 1]) b.cyl(r * 0.9, r * 0.9, 0.02, WOOD_END, sx * (len / 2 + 0.006), 0, 0, 0, 0, PI / 2, { seg: 10, grad: 1 }).cyl(r * 0.45, r * 0.45, 0.02, 0xcfa56e, sx * (len / 2 + 0.012), 0, 0, 0, 0, PI / 2, { seg: 8, grad: 1 });
    b.sph(r * 0.3, BARK_D, len * 0.18, r * 0.86, r * 0.3, 1, 0.5, 1, { seg: 6 });
  });
}
// A mountain goat facing +x, standing at (x, y, z); s is its size (about 1 high).
export function goatInto(b, x, y, z, s = 1, ry = 0) {
  b.at(x, y, z, ry, () => {
    const W = 0xf6f1e7, D = 0xd9d0bf, H = 0x4a4038;
    b.sph(0.3, W, 0, 0.56, 0, 1.45, 0.95, 0.9, { seg: 12 });
    for (const [lx, lz] of [[0.28, 0.13], [0.28, -0.13], [-0.28, 0.13], [-0.28, -0.13]]) b.cyl(0.045, 0.035, 0.36, D, lx, 0.2, lz, 0, 0, 0, { seg: 6 }).cyl(0.045, 0.05, 0.07, H, lx, 0.035, lz, 0, 0, 0, { seg: 6 });
    b.sph(0.17, W, 0.47, 0.84, 0, 1.15, 1, 0.9, { seg: 10 }).sph(0.09, D, 0.62, 0.78, 0, 1.1, 0.8, 0.9, { seg: 8 }).sph(0.03, 0x2a2420, 0.7, 0.8, 0, 1, 0.8, 1.4, { seg: 5 });
    b.cone(0.06, 0.22, W, 0.56, 0.62, 0, PI, 0, 0.2, { seg: 6 });                                         // beard
    for (const sz of [-1, 1]) {
      b.cone(0.035, 0.26, 0xb8a888, 0.4, 1.06, sz * 0.08, 0, 0, 0.5, { seg: 6 });                          // horns
      b.sph(0.06, D, 0.38, 0.9, sz * 0.16, 0.6, 0.4, 1.2, { seg: 6 });                                    // ears
      b.sph(0.032, 0x1b1f24, 0.57, 0.89, sz * 0.12, 1, 1.2, 0.6, { seg: 6, grad: 1 });
    }
    b.sph(0.07, W, -0.44, 0.7, 0, 1, 1, 1, { seg: 6 });                                                   // tail
    b.tor(0.13, 0.022, 0xd8342f, 0.38, 0.72, 0, 0, PI / 2, 0.5, { seg: 10 }).sph(0.05, 0xffd24a, 0.44, 0.58, 0, 1, 1.1, 1, { seg: 6 });   // collar and bell
  }, s);
}
// A pine tree standing at (x, y, z).
export function pineInto(b, x, y, z, h, snowy = false) {
  b.cyl(h * 0.04, h * 0.055, h * 0.24, BARK_D, x, y + h * 0.12, z, 0, 0, 0, { seg: 6 });
  for (let i = 0; i < 4; i++) {
    const r = h * 0.25 * (1 - i * 0.2), ty = y + h * (0.18 + i * 0.2), th = h * 0.36;
    b.cone(r, th, i % 2 ? PINE : PINE_D, x, ty + th / 2, z, 0, i * 0.6, 0, { seg: 8 });
    if (snowy) b.cone(r * 0.6, th * 0.6, 0xf4f8ff, x, ty + th * 0.71, z, 0, i * 0.6, 0, { seg: 8 });
  }
}
// A grey boulder sitting at (x, y, z), about 2 r across, with moss on top.
export function boulderInto(b, x, y, z, r, seed = 0, moss = true) {
  b.add(new THREE.DodecahedronGeometry(r), seed % 2 ? STONE : STONE_D, x, y + r * 0.62, z, seed * 0.9, seed * 1.7, 0.3, 1.15, 0.8, 1);
  b.add(new THREE.DodecahedronGeometry(r * 0.55), seed % 2 ? STONE_D : STONE, x + r * 0.75, y + r * 0.34, z + r * 0.3, seed, seed * 0.6, 0);
  if (moss) b.sph(r * 0.62, MOSS, x - r * 0.1, y + r * 1.02, z, 1, 0.22, 0.9, { seg: 7 });
}
def('log', 'low', 1.7, 0.86, 0.9, (b) => {
  logInto(b, 0, 0.38, 0, 1.56, 0.38, 0.06);
  b.cyl(0.07, 0.09, 0.4, BARK, -0.36, 0.78, -0.05, 0.2, 0, 0.5, { seg: 6 }).sph(0.14, 0x6fae52, -0.52, 0.95, -0.08, 1.2, 0.5, 0.9, { seg: 6 });
  for (const [x, c] of [[0.2, 0xe5383b], [0.42, 0xfff1dc]]) b.cyl(0.03, 0.035, 0.12, 0xfff6ee, x, 0.8, 0.12, 0, 0, 0, { seg: 5 }).sph(0.09, c, x, 0.88, 0.12, 1, 0.6, 1, { seg: 7 });   // toadstools
});
// Soft rounded stone: a ball with a few flat knocks in it. (x, y, z) is its middle.
function rdStoneInto(b, x, y, z, rx, ry, rz, c, seed = 0) {
  const g = new THREE.SphereGeometry(1, 12, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 + 0.09 * Math.sin(X * 4 + seed) * Math.cos(Z * 4 + seed * 2) - 0.05 * Math.abs(Y); p.setXYZ(i, X * k, Y * k, Z * k); } g.computeVertexNormals();
  b.add(g, c, x, y, z, 0, seed, 0, rx, ry, rz);
}
def('boulder', 'low', 1.6, 1.02, 1.2, (b) => {
  // a mossy old boulder, fast asleep: hill folk say they are trolls
  rdStoneInto(b, 0, 0.42, 0, 0.72, 0.5, 0.56, STONE, 1); rdStoneInto(b, 0, 0.4, 0.5, 0.17, 0.14, 0.17, 0x9ea5ab, 2);      // the nose
  b.sph(0.5, MOSS, 0, 0.72, -0.04, 1.12, 0.42, 0.9, { seg: 12 }); for (let i = 0; i < 7; i++) b.cone(0.09, 0.26, i % 2 ? 0x5f9a46 : MOSS, -0.48 + i * 0.16, 0.7 - Math.abs(i - 3) * 0.035, 0.4 - Math.abs(i - 3) * 0.05, PI - 0.5, 0, (i - 3) * 0.08, { seg: 5 });
  for (const sx of [-1, 1]) { b.tor(0.085, 0.022, 0x3a3e44, sx * 0.27, 0.5, 0.52, 0, sx * 0.3, PI, { arc: PI, seg: 8, tseg: 4, grad: 1 }).sph(0.09, 0xf0a0a0, sx * 0.4, 0.36, 0.44, 1, 0.7, 0.4, { seg: 7, grad: 1 }); rdStoneInto(b, sx * 0.66, 0.16, 0.22, 0.22, 0.17, 0.26, STONE_D, 3 + sx); b.sph(0.13, STONE, sx * 0.74, 0.5, 0, 0.6, 1.1, 0.8, { seg: 8 }); }
  b.tor(0.13, 0.024, 0x3a3e44, 0, 0.25, 0.53, 0, 0, PI, { arc: PI, seg: 8, tseg: 4, grad: 1 });
  for (let i = 0; i < 4; i++) { const x = -0.33 + i * 0.22, y = 0.93 - Math.abs(i - 1.5) * 0.05; for (let k = 0; k < 5; k++) rdDot(b, 0.05, [0xffffff, 0xff8fd0, 0xffe24a, 0x9a8fff][i], x + Math.cos(k * 1.257) * 0.06, y, 0.08 + Math.sin(k * 1.257) * 0.06, 1, 0.6, 1); rdDot(b, 0.045, 0xffb52a, x, y + 0.03, 0.08); }
});
def('rdSledge', 'low', 1.5, 1.05, 1.2, (b) => {
  // a wooden sledge stopped crosswise, with a marmot in a woolly hat aboard
  const M = 0xb8865a, L = 0xe8c89a;
  for (const sz of [-1, 1]) { b.add(...rdTube([[-0.66, 0.07, sz * 0.32], [0.45, 0.07, sz * 0.32], [0.66, 0.16, sz * 0.32], [0.72, 0.36, sz * 0.32], [0.6, 0.44, sz * 0.32]], () => 0.045, 6, [0xe5483b])); for (const x of [-0.5, 0.3]) b.box(0.07, 0.22, 0.07, WOOD_END, x, 0.2, sz * 0.32); }
  for (let i = 0; i < 4; i++) b.box(1.24, 0.05, 0.17, i % 2 ? 0xd9a864 : WOOD_END, -0.06, 0.34, -0.3 + i * 0.2);
  b.sph(0.26, M, -0.1, 0.56, 0.02, 1.05, 1.05, 0.95, { seg: 12 }).sph(0.19, L, -0.1, 0.52, 0.16, 0.95, 1.1, 0.7, { seg: 10 }).sph(0.21, M, -0.1, 0.8, 0.08, 1.1, 0.95, 1, { seg: 12 }).sph(0.12, L, -0.1, 0.76, 0.24, 1.15, 0.8, 0.8, { seg: 9 }).sph(0.045, 0x3a2416, -0.1, 0.8, 0.345, 1.2, 0.9, 1, { seg: 6 }).box(0.07, 0.07, 0.03, 0xffffff, -0.1, 0.7, 0.33, 0, 0, 0, { sharp: true });
  for (const sx of [-1, 1]) b.sph(0.045, 0x1b1420, -0.1 + sx * 0.1, 0.86, 0.255, 1, 1.2, 0.6, { seg: 7, grad: 1 }).sph(0.06, M, -0.1 + sx * 0.2, 0.86, 0.04, 0.7, 1, 0.7, { seg: 6 }).cap(0.06, 0.14, M, -0.1 + sx * 0.27, 0.6, 0.14, 0.7, 0, sx * 0.7, { seg: 6 });
  b.add(...rdPole(new THREE.SphereGeometry(0.2, 12, 5, 0, PI * 2, 0, PI / 2), 0x2f8fd0, 0xffffff, 6, 0), -0.1, 0.87, 0.05, -0.15, 0, 0, 1, 0.85, 1).tor(0.19, 0.045, 0xffffff, -0.1, 0.88, 0.05, PI / 2 - 0.15, 0, 0, { seg: 12, tseg: 5 }).sph(0.07, 0xe5483b, -0.1, 1.05, 0.02, 1, 1, 1, { seg: 7 });
});
def('cheese', 'low', 1.35, 0.92, 1.35, (b) => {
  // two wheels of mountain cheese, one with a wedge out of it
  const Y = 0xf6c64a, R = 0xe2a02c;
  b.cyl(0.62, 0.62, 0.42, R, 0, 0.21, 0, 0, 0, 0, { seg: 18 }).cyl(0.58, 0.58, 0.02, Y, 0, 0.425, 0, 0, 0, 0, { seg: 18, grad: 1 });
  b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16, 1, false, 0.5, PI * 1.7), R, 0.05, 0.64, 0.02).add(new THREE.CylinderGeometry(0.47, 0.47, 0.02, 16, 1, false, 0.5, PI * 1.7), Y, 0.05, 0.845, 0.02, 0, 0, 0, 1, 1, 1, { grad: 1 });
  b.box(0.02, 0.38, 0.48, Y, 0.17, 0.64, 0.23, 0, 0.5 - PI / 2, 0, { grad: 1 }).box(0.02, 0.38, 0.48, Y, 0.07, 0.64, 0.26, 0, 0.5 + PI * 1.7 - PI / 2, 0, { grad: 1 });
  for (const [x, y, z] of [[0.3, 0.2, 0.55], [-0.2, 0.26, 0.59], [-0.45, 0.16, 0.43], [0.52, 0.28, 0.34]]) b.sph(0.06, 0xc98a1e, x, y, z, 1, 1, 0.4, { seg: 6 });
});
def('hay', 'low', 1.5, 0.98, 1.0, (b) => {
  // a round bale of mountain hay with a pitchfork in it
  b.add(...painted(new THREE.CylinderGeometry(0.49, 0.49, 1.36, 16, 1), (x, y, z) => (((Math.floor((Math.atan2(z, x) / (PI * 2)) * 16) % 2) + 2) % 2 ? 0xe8c860 : 0xd9b64a)), 0, 0.49, 0, 0, 0, PI / 2);
  for (const sx of [-1, 1]) b.add(...swirlDisc(0.47, 0xf2d878, 0xd9b64a, 1, 2.5, 20, 5), sx * 0.685, 0.49, 0, 0, sx * PI / 2, 0, 1, 1, 1, { grad: 1 });
  for (const x of [-0.3, 0.3]) b.tor(0.5, 0.02, 0xc0563a, x, 0.49, 0, 0, PI / 2, 0, { seg: 16, tseg: 4 });
});
def('pineOb', 'tall', 1.8, 3.4, 1.8, (b) => {
  // a snowy pine with a lantern hung in it and a robin keeping watch
  b.sph(0.8, 0xf4f8ff, 0, 0, 0, 1, 0.16, 1, { seg: 12 }).cyl(0.13, 0.17, 0.7, BARK_D, 0, 0.35, 0, 0, 0, 0, { seg: 8 });
  for (let i = 0; i < 4; i++) {
    const r = 0.86 * (1 - i * 0.21), y = 0.62 + i * 0.6, h = 1.05, N = 9;
    b.cone(r, h, i % 2 ? PINE : PINE_D, 0, y + h / 2, 0, 0, i * 0.35, 0, { seg: N });
    for (let k = 0; k < N; k++) { const a = (k / N) * PI * 2 + i * 0.35; b.cone(r * 0.27, r * 0.5, i % 2 ? PINE : PINE_D, Math.sin(a) * r * 0.86, y + 0.02, Math.cos(a) * r * 0.86, PI * 0.62, a, 0, { seg: 5 }); }
    b.cone(r * 0.66, h * 0.66, 0xf4f8ff, 0, y + h * 0.7, 0, 0, i * 0.35, 0, { seg: N });
  }
  b.cyl(0.015, 0.015, 0.2, 0x3a3e44, 0.38, 1.36, 0.62, 0, 0, 0, { seg: 4 }).cyl(0.1, 0.1, 0.2, 0xffe08a, 0.38, 1.16, 0.62, 0, 0, 0, { seg: 8, glow: true, grad: 1 }).cone(0.14, 0.12, 0xe5483b, 0.38, 1.32, 0.62, 0, 0, 0, { seg: 8 }).cyl(0.12, 0.12, 0.04, 0xe5483b, 0.38, 1.05, 0.62, 0, 0, 0, { seg: 8 });
  b.sph(0.14, 0x9a6a44, -0.3, 1.82, 0.52, 1, 1, 1.05, { seg: 10 }).sph(0.11, 0xf0603a, -0.3, 1.79, 0.6, 0.95, 1, 0.75, { seg: 8 }).cone(0.03, 0.08, 0xffb52a, -0.3, 1.86, 0.7, PI / 2, 0, 0, { seg: 5 }).sph(0.05, 0x7a5030, -0.3, 1.83, 0.36, 0.7, 0.5, 2, { seg: 6 }); for (const sx of [-1, 1]) b.sph(0.024, 0x1b1420, -0.3 + sx * 0.06, 1.89, 0.635, 1, 1, 0.6, { seg: 5, grad: 1 });
  b.sph(0.1, 0xf4f8ff, 0, 3.42, 0, 1, 1, 1, { seg: 7 });
});
def('cairn', 'tall', 1.6, 3.1, 1.5, (b) => {
  // a walkers' cairn: smooth stones balanced one on another, painted by the people who came this way, and a flag on top
  let y = 0; const cs = [STONE_D, 0x9aa8b4, 0xb09a86, STONE, 0x8a9c8c, 0xb4aca4];
  [[0.78, 0.5], [0.66, 0.46], [0.57, 0.44], [0.46, 0.38], [0.36, 0.34], [0.25, 0.28]].forEach(([r, h], i) => { rdStoneInto(b, Math.sin(i * 2.1) * 0.07, y + h * 0.5, Math.cos(i * 1.7) * 0.04, r, h * 0.56, r * 0.86, cs[i], i * 1.3); y += h * 0.93; });
  b.sph(0.8, MOSS, 0, 0.02, 0, 1, 0.14, 0.95, { seg: 10 });
  rdFaceInto(b, 0.05, 1.18, 0.5, 0.9, { ink: 0x3a3e44 });
  for (let k = 0; k < 5; k++) rdDot(b, 0.06, 0xffffff, -0.1 + Math.cos(k * 1.257) * 0.08, 0.72 + Math.sin(k * 1.257) * 0.08, 0.57, 1, 1, 0.4); rdDot(b, 0.055, 0xffc83a, -0.1, 0.72, 0.59, 1, 1, 0.5);
  b.cyl(0.022, 0.022, 0.8, BARK_D, 0, y + 0.3, 0, 0, 0, 0, { seg: 5 }).box(0.5, 0.3, 0.02, 0xe5483b, 0.26, y + 0.52, 0, 0, 0, 0.06).box(0.12, 0.31, 0.03, 0xffffff, 0.26, y + 0.52, 0, 0, 0, 0.06, { sharp: true });
});
// A friendly yeti standing at (x, y, z), s = 1 is 3.1 m tall; pose 0 waves, 1 has both arms up.
export function rdYetiInto(b, x, y, z, s = 1, pose = 0, hat = 0xe5483b, ry = 0) {
  b.at(x, y, z, ry, () => {
    const W = 0xf6faff, D = 0xd4e2f4, F = 0x9fc8ea;
    b.sph(0.62, W, 0, 1.12, 0, 1.08, 1.18, 0.9, { seg: 16 });
    for (const [n, r, yy, c] of [[13, 0.62, 0.72, D], [13, 0.68, 1.08, W], [12, 0.6, 1.46, D]]) for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + yy; b.cone(0.13, 0.36, c, Math.sin(a) * r * 0.98, yy - 0.1, Math.cos(a) * r * 0.82, PI - 0.22, a, 0, { seg: 5 }); }
    b.sph(0.42, D, 0, 1.0, 0.36, 0.9, 1.05, 0.62, { seg: 12 });
    for (const sx of [-1, 1]) b.cyl(0.2, 0.22, 0.4, W, sx * 0.3, 0.3, 0.02, 0, 0, 0, { seg: 10 }).sph(0.26, F, sx * 0.33, 0.1, 0.14, 1, 0.45, 1.3, { seg: 10 });
    b.sph(0.52, W, 0, 2.06, 0.02, 1.12, 0.98, 0.95, { seg: 16 }).sph(0.4, F, 0, 1.98, 0.28, 1.08, 0.86, 0.62, { seg: 14 });
    for (let i = 0; i < 9; i++) { const a = -0.3 + i * 0.468; b.cone(0.11, 0.3, i % 2 ? W : D, Math.cos(a) * -0.52, 2.0 - Math.sin(a) * 0.42, 0.2, 0, 0, -a - PI / 2 + PI, { seg: 5 }); }
    rdFaceInto(b, 0, 2.02, 0.52, 1.15, { open: true, ink: 0x20304a }); b.sph(0.07, 0x4a86b8, 0, 1.99, 0.57, 1.2, 0.85, 0.8, { seg: 8 });
    const arm = (sx, up) => { const h = up ? [sx * 1.0, 2.3, 0.1] : [sx * 0.86, 0.86, 0.16]; b.add(...rdTube([[sx * 0.52, 1.55, 0], [sx * 0.86, up ? 1.62 : 1.3, 0.06], h], (t) => 0.2 - t * 0.03, 9, [W])).sph(0.2, F, h[0], h[1] + (up ? 0.12 : -0.1), h[2] + 0.02, 1, 1.1, 0.75, { seg: 10 }); for (let k = 0; k < 3; k++) b.sph(0.07, F, h[0] + (k - 1) * 0.12, h[1] + (up ? 0.32 : -0.3), h[2] + 0.04, 1, 1.3, 1, { seg: 6 }); };
    arm(1, true); arm(-1, pose === 1);
    b.add(...rdPole(new THREE.SphereGeometry(0.56, 16, 6, 0, PI * 2, 0, PI / 2), hat, 0xffffff, 8, 0), 0, 2.3, -0.02, -0.12, 0, 0, 1.02, 0.92, 0.92).tor(0.54, 0.1, 0xffffff, 0, 2.32, 0, PI / 2 - 0.12, 0, 0, { seg: 18, tseg: 6 }).sph(0.16, hat, 0, 2.88, -0.08, 1, 1, 1, { seg: 9 });
    b.tor(0.48, 0.12, hat, 0, 1.63, 0.03, PI / 2, 0, 0, { seg: 16, tseg: 6 }).box(0.22, 0.6, 0.08, hat, 0.26, 1.34, 0.56, -0.12, 0, 0.12).box(0.23, 0.1, 0.09, 0xffffff, 0.29, 1.14, 0.585, -0.12, 0, 0.12, { sharp: true });
  }, s);
}
def('rdYeti', 'tall', 1.9, 3.05, 1.4, (b) => { b.detail = 1.05; rdYetiInto(b, 0, 0, 0, 1); });
// The front of a cuckoo clock (w wide, standing at y): carved gable, dial, and the bird out on its perch.
export function rdCuckooInto(b, x, y, z, w) {
  b.at(x, y, z, 0, () => {
    const W = 0x9a5f38, D = 0x6e4024, R1 = 0xe5483b;
    b.box(0.8, 0.92, 0.42, W, 0, 0.5, 0).prism(1.16, 0.5, 0.62, R1, 0, 0.94, 0).box(1.2, 0.07, 0.66, 0xfff3dc, 0, 0.95, 0).box(0.94, 0.09, 0.5, D, 0, 0.05, 0);
    for (let i = 0; i < 7; i++) b.sph(0.055, 0xffffff, -0.48 + i * 0.16, 0.9, 0.32, 1, 1.2, 0.6, { seg: 6 });
    b.cyl(0.27, 0.27, 0.05, 0xfff8e8, 0, 0.42, 0.22, PI / 2, 0, 0, { seg: 18, grad: 1 }).tor(0.27, 0.035, D, 0, 0.42, 0.24, 0, 0, 0, { seg: 18, tseg: 5 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box(0.02, i % 3 ? 0.03 : 0.06, 0.02, D, Math.sin(a) * 0.22, 0.42 + Math.cos(a) * 0.22, 0.25, 0, 0, -a, { sharp: true }); }
    b.box(0.035, 0.18, 0.02, D, 0.03, 0.49, 0.262, 0, 0, -0.4, { sharp: true }).box(0.03, 0.14, 0.02, D, -0.05, 0.42, 0.262, 0, 0, 1.5, { sharp: true });
    b.box(0.26, 0.24, 0.04, 0x3a2416, 0, 0.8, 0.21).sph(0.12, 0xffd23f, 0, 0.84, 0.34, 1, 1, 1.1, { seg: 10 }).cone(0.04, 0.1, 0xff7a3c, 0, 0.84, 0.5, PI / 2, 0, 0, { seg: 6 }).box(0.14, 0.03, 0.26, D, 0, 0.71, 0.32); for (const sx of [-1, 1]) b.sph(0.024, 0x1b1420, sx * 0.055, 0.88, 0.435, 1, 1, 0.6, { seg: 5, grad: 1 }).box(0.13, 0.25, 0.03, 0x4fae6a, sx * 0.2, 0.8, 0.24, 0, sx * 0.6, 0).sph(0.12, 0x4fae6a, sx * 0.42, 0.26, 0.22, 0.5, 1.4, 0.4, { seg: 7 });
  }, w);
}
def('rdCuckoo', 'tall', 1.8, 3.3, 1.1, (b) => {
  // a cuckoo clock on a tree stump, pine cones and pendulum and all
  b.cyl(0.42, 0.52, 0.5, BARK, 0, 0.25, 0, 0, 0, 0, { seg: 12 }).cyl(0.38, 0.38, 0.02, WOOD_END, 0, 0.51, 0, 0, 0, 0, { seg: 12, grad: 1 }).box(0.34, 0.9, 0.26, 0x6e4024, 0, 0.9, -0.08);
  rdCuckooInto(b, 0, 1.25, 0, 1.38);
  b.box(0.03, 0.55, 0.02, 0xffc83a, 0, 1.02, 0.2, 0, 0, 0.18, { sharp: true }).cyl(0.13, 0.13, 0.04, 0xffc83a, 0.05, 0.74, 0.21, PI / 2, 0, 0, { seg: 12 }); for (const sx of [-1, 1]) b.cyl(0.012, 0.012, 0.3, 0xffc83a, sx * 0.36, 1.12, 0.2, 0, 0, 0, { seg: 4 }).sph(0.1, 0x7a4a2a, sx * 0.36, 0.86 + sx * 0.05, 0.2, 0.8, 1.6, 0.8, { seg: 7 });
});
def('rdSnowball', 'tall', 1.9, 1.9, 1.7, (b) => {
  // a giant snowball that has picked up a few things on its way down the mountain
  const g = new THREE.SphereGeometry(0.93, 20, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 + 0.035 * Math.sin(X * 6) * Math.sin(Y * 6 + 1) * Math.cos(Z * 6); p.setXYZ(i, X * k, Y * k, Z * k); } g.computeVertexNormals();
  b.add(g, (x, y, z) => (Math.sin(x * 5 + z * 3) + Math.sin(y * 6) > 0.9 ? 0xd9e8fa : 0xf8fbff), 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 0.94 });
  b.cap(0.13, 0.12, 0xe5483b, 0.2, 0.5, 0.8, 0.6, 0, 0.3, { seg: 8 }).cap(0.05, 0.08, 0xe5483b, 0.36, 0.5, 0.82, 0.6, 0, -0.8, { seg: 6 }).cyl(0.14, 0.14, 0.07, 0xffffff, 0.16, 0.36, 0.86, 0.6, 0, 0.3, { seg: 8 });
  b.cone(0.09, 0.42, 0xff8a3c, -0.3, -0.55, 0.78, PI * 0.72, 0, 0, { seg: 8 }).box(0.13, 0.02, 1.0, 0x2f8fd0, -0.86, 0.1, 0.0, 0.5, 0, 1.4).cone(0.2, 0.42, PINE, 0.5, -0.4, -0.74, -PI * 0.7, 0, 0, { seg: 7 }).cone(0.2, 0.42, PINE_D, 0.1, 0.72, -0.7, -0.8, 0, 0, { seg: 7 }).sph(0.14, STONE, 0.84, -0.1, 0.36, 1, 1, 1, { seg: 7 }).cap(0.12, 0.2, 0x4fae6a, -0.5, 0.74, 0.3, 0.4, 0, 0.6, { seg: 7 });
}, { center: true });
def('fingerpost', 'tall', 1.8, 3.2, 0.8, (b) => {
  // a signpost pointing every way at once
  b.cyl(0.36, 0.42, 0.16, STONE_D, 0, 0.08, 0, 0, 0, 0, { seg: 10 }).cyl(0.085, 0.1, 3.0, BARK, 0, 1.6, 0, 0, 0, 0, { seg: 8 }).cone(0.14, 0.2, 0xffd24a, 0, 3.2, 0, 0, 0, 0, { seg: 8 });
  [[2.75, 1, 0xe5383b], [2.3, -1, 0xffd24a], [1.85, 1, 0x35a7d6], [1.4, -1, 0x6fae52]].forEach(([y, sx, c], i) => {
    b.box(0.74, 0.3, 0.07, c, sx * 0.4, y, 0.06, 0, 0, sx * (i % 2 ? -0.06 : 0.08));
    b.flat([[[sx * 0.77, y + 0.2, 0.06], [sx * 0.77, y - 0.2, 0.06], [sx * 1.0, y, 0.06]]], c, 0, 0, 0, 0, 0, 0, { grad: 1 });
    b.box(0.5, 0.05, 0.02, 0xffffff, sx * 0.4, y, 0.105, 0, 0, sx * (i % 2 ? -0.06 : 0.08), { grad: 1 });
  });
});
def('woodShed', 'tall', 1.8, 2.95, 1.2, (b) => {
  // a store of firewood for the winter
  for (const sx of [-1, 1]) b.box(0.12, 2.3, 1.0, BARK, sx * 0.8, 1.15, 0);
  b.box(1.72, 2.3, 0.08, BARK_D, 0, 1.15, -0.46).box(1.72, 0.1, 1.0, BARK, 0, 0.05, 0);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 5 - (r % 2); c++) { const x = -0.6 + c * 0.3 + (r % 2) * 0.15, y = 0.27 + r * 0.33; b.cyl(0.16, 0.16, 0.9, (r + c) % 2 ? BARK : BARK_D, x, y, 0, PI / 2, 0, 0, { seg: 8 }).cyl(0.14, 0.14, 0.02, WOOD_END, x, y, 0.455, PI / 2, 0, 0, { seg: 8, grad: 1 }); }
  b.prism(2.1, 0.6, 1.3, 0xa33a2c, 0, 2.3, 0, 0).box(2.14, 0.08, 1.34, 0x8a2f24, 0, 2.3, 0);
});
def('goat', 'low', 1.2, 1.0, 1.0, (b) => goatInto(b, 0, 0, 0, 0.98));
def('pinecone', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the eagles drop: a giant pine cone that tumbles down the lane
  for (let i = 0; i < 6; i++) { const t = i / 5, r = 0.44 * Math.sin(0.5 + t * 2.3); for (let k = 0; k < 7; k++) { const a = k * 0.898 + i * 0.45; b.cone(0.15, 0.3, (i + k) % 2 ? 0x8a5a3a : 0x6f4528, -0.4 + t * 0.8, Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, a + PI / 2, 0, -0.9, { seg: 5 }); } }
  b.sph(0.3, 0x5f3f2a, 0, 0, 0, 1.45, 1, 1, { seg: 8 });
}, { center: true });
const EAGLE_B = 0x6b4a2e, EAGLE_D = 0x4f3520;
def('eagle', 'deco', 3.0, 1.0, 1.7, (b) => {
  // a grumpy eagle with a pine cone in its claws
  b.sph(0.4, EAGLE_B, 0, 0, 0, 0.95, 0.85, 1.5, { seg: 14 });
  b.sph(0.27, 0xfaf7ef, 0, 0.2, 0.5, 1, 1, 1, { seg: 12 });
  b.cone(0.1, 0.3, 0xffb300, 0, 0.14, 0.82, PI / 2 + 0.25, 0, 0, { seg: 8 }).cone(0.06, 0.14, 0xffb300, 0, 0.03, 0.92, PI, 0, 0, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.sph(0.07, 0xffe27a, sx * 0.13, 0.27, 0.71, 1, 1, 0.5, { seg: 8, grad: 1 }).sph(0.035, 0x1b1f24, sx * 0.13, 0.26, 0.75, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.box(0.2, 0.05, 0.04, EAGLE_D, sx * 0.13, 0.38, 0.72, 0, 0, sx * -0.5);                              // fierce brows
    b.cap(0.035, 0.12, 0xffb300, sx * 0.12, -0.36, 0.1, 0.4, 0, 0).sph(0.08, 0xffb300, sx * 0.12, -0.46, 0.16, 1, 0.5, 1.3, { seg: 6 });
  }
  for (const k of [-1, 0, 1]) b.sph(0.24, k ? EAGLE_D : 0xfaf7ef, k * 0.15, 0.0, -0.7 + Math.abs(k) * 0.05, 0.5, 0.12, 1.15, { seg: 8 });   // tail
}, {
  wings: (b, sx) => {
    b.sph(0.55, EAGLE_B, sx * 0.66, 0, 0, 1.3, 0.09, 0.7, { seg: 12 });
    for (let i = 0; i < 4; i++) b.sph(0.2, EAGLE_D, sx * (1.05 + i * 0.12), 0.005, 0.3 - i * 0.24, 1.3, 0.1, 0.5, { seg: 6 });   // fingered wing tips
  }, wingAt: [0.2, 0.12, 0.02],
});

// ---------- Rollercoaster World ----------
const RC_RED = 0xe5383b, RC_YEL = 0xffc928, RC_BLUE = 0x2f7fe0, RC_WHITE = 0xf4f6fa, RC_NAVY = 0x22365c, RC_TEAL = 0x18a7a0, RC_PINK = 0xff6fae;
// A rollercoaster car facing +z, standing at (x, y, z): a round bullet nose with a big grin, bright eyes for headlamps, padded seats, a lap bar and wheels.
export function carInto(b, x, y, z, col, s = 1, ry = 0, riders = false) {
  b.at(x, y, z, ry, () => {
    const trim = col === RC_YEL ? RC_RED : RC_YEL, K = 0x232a3a;
    b.box(1.14, 0.46, 1.1, col, 0, 0.5, -0.18).sph(0.57, col, 0, 0.5, 0.36, 1, 0.74, 0.86, { seg: 16 }).box(1.02, 0.5, 0.2, col, 0, 0.84, -0.66).sph(0.5, col, 0, 0.98, -0.66, 1.0, 0.36, 0.24, { seg: 12 });
    b.box(1.2, 0.1, 1.2, trim, 0, 0.3, -0.16).tor(0.585, 0.055, trim, 0, 0.3, 0.4, PI / 2, 0, 0, { arc: PI, seg: 14, tseg: 6 }).box(0.86, 0.1, 0.62, K, 0, 0.71, -0.2).box(0.8, 0.34, 0.1, K, 0, 0.88, -0.54);
    b.cyl(0.035, 0.035, 0.9, 0xe8eef4, 0, 0.9, 0.06, 0, 0, PI / 2, { seg: 7 }); for (const sx of [-1, 1]) b.cyl(0.03, 0.03, 0.24, 0xe8eef4, sx * 0.43, 0.79, 0.06, 0, 0, 0, { seg: 5 });
    for (const sx of [-1, 1]) {
      b.sph(0.14, 0xffffff, sx * 0.23, 0.66, 0.72, 1, 1.1, 0.5, { seg: 10, glow: true, grad: 1 }).sph(0.066, K, sx * 0.21, 0.65, 0.785, 1, 1.15, 0.4, { seg: 7, grad: 1 }).sph(0.024, 0xffffff, sx * 0.21 + 0.02, 0.69, 0.81, 1, 1, 0.5, { seg: 5, grad: 1 });
      b.add(...rdTube([[sx * 0.6, 0.58, 0.3], [sx * 0.61, 0.62, 0], [sx * 0.6, 0.7, -0.5]], (t) => 0.035 + t * 0.045, 5, [trim]));
      for (const sz of [-0.5, 0.3]) b.cyl(0.18, 0.18, 0.12, K, sx * 0.6, 0.18, sz, 0, 0, PI / 2, { seg: 12 }).cyl(0.09, 0.09, 0.14, trim, sx * 0.6, 0.18, sz, 0, 0, PI / 2, { seg: 8 });
    }
    b.sph(0.27, 0x7a1f30, 0, 0.42, 0.68, 1, 0.5, 0.65, { seg: 12, grad: 1 }).box(0.4, 0.07, 0.05, 0xffffff, 0, 0.485, 0.82, -0.2, 0, 0, { sharp: true }).sph(0.13, 0xff7a8a, 0, 0.345, 0.77, 1.1, 0.4, 0.6, { seg: 8, grad: 1 });
    if (riders) for (const sx of [-1, 1]) {
      const h = sx > 0 ? 0x5a3420 : 0xf0b84a; b.cap(0.15, 0.14, sx > 0 ? RC_TEAL : RC_PINK, sx * 0.26, 0.9, -0.24, 0, 0, 0, { seg: 8 }).sph(0.18, 0xf2c49a, sx * 0.26, 1.2, -0.22, 1, 1, 1, { seg: 10 }).sph(0.19, h, sx * 0.26, 1.25, -0.27, 1.05, 0.95, 1, { seg: 9 }).sph(0.055, 0x7a1f30, sx * 0.26, 1.13, -0.05, 1, 1.1, 0.5, { seg: 6, grad: 1 });
      for (const k of [-1, 1]) b.sph(0.026, K, sx * 0.26 + k * 0.065, 1.23, -0.045, 1, 1.2, 0.6, { seg: 5, grad: 1 }).cyl(0.042, 0.042, 0.4, 0xf2c49a, sx * 0.26 + k * 0.19, 1.4, -0.22, 0, 0, k * -0.35, { seg: 6 }).sph(0.06, 0xf2c49a, sx * 0.26 + k * 0.26, 1.61, -0.22, 1, 1, 1, { seg: 6 });
    }
  }, s);
}
// A bunch of balloons on strings, tied at (x, y, z).
export function balloonsInto(b, x, y, z, n = 5, h = 1.6, r = 0.3) {
  const cols = [RC_RED, RC_YEL, RC_BLUE, RC_PINK, 0x6fd06a, 0xb07bff];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, dx = Math.cos(a) * r * (0.9 + (i % 3) * 0.5), dz = Math.sin(a) * r * 0.9, hy = h + (i % 3) * r * 0.9, L = Math.hypot(dx, hy, dz);
    b.cyl(0.008, 0.008, L, 0xffffff, x + dx / 2, y + hy / 2, z + dz / 2, Math.atan2(dz, hy), 0, -Math.atan2(dx, hy), { seg: 3 });
    b.sph(r, cols[i % 6], x + dx, y + hy + r * 0.9, z + dz, 1, 1.18, 1, { seg: 9 }).cone(r * 0.2, r * 0.22, cols[i % 6], x + dx, y + hy - r * 0.15, z + dz, 0, 0, 0, { seg: 5 });
  }
}
def('coasterCar', 'low', 1.4, 1.0, 1.5, (b) => carInto(b, 0, 0, 0, RC_RED, 0.98, 0.12));
for (const [k, c] of [['A', 0xe5383b], ['B', 0x2f7fe0], ['C', 0xff6fae]]) def('rdTrain' + k, 'deco', 1.4, 1.6, 1.6, (b) => { b.detail = 1; carInto(b, 0, 0, 0, c, 1, 0, true); });
def('rdPopTub', 'low', 1.6, 1.0, 1.1, (b) => {
  // a giant tub of popcorn, tipped over and very pleased with itself
  const P = [0xfff3c8, 0xffe08a, 0xffffff];
  b.at(-0.12, 0.44, 0, 0.35, () => {
    b.add(...((q) => [q[0].rotateZ(-PI / 2), q[1]])(rdPole(new THREE.CylinderGeometry(0.43, 0.32, 0.9, 16, 1), RC_RED, 0xffffff, 16, 0)), -0.1, 0, 0).tor(0.43, 0.05, 0xffffff, 0.35, 0, 0, 0, PI / 2, 0, { seg: 16, tseg: 6 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.06 + (i / 9) * 0.3; b.sph(0.14, P[i % 3], 0.4 + (i % 2) * 0.05, Math.sin(a) * r, Math.cos(a) * r, 1, 1, 1, { seg: 6 }); }
  });
  rdFaceInto(b, -0.12, 0.46, 0.44, 0.95);
  for (let i = 0; i < 11; i++) { const x = 0.42 + (i % 4) * 0.12, z = -0.36 + (i * 0.37) % 0.85; b.sph(0.1, P[i % 3], x, 0.08 + (i % 3) * 0.05, z, 1.1, 0.9, 1, { seg: 6 }); rdDot(b, 0.07, P[(i + 1) % 3], x + 0.07, 0.15 + (i % 3) * 0.05, z + 0.05); }
});
def('turnstile', 'low', 1.7, 1.0, 0.8, (b) => {
  for (const sx of [-1, 1]) b.box(0.3, 0.96, 0.6, RC_BLUE, sx * 0.68, 0.48, 0).box(0.34, 0.08, 0.64, RC_YEL, sx * 0.68, 0.98, 0).sph(0.07, 0x6fd06a, sx * 0.68, 0.8, 0.31, 1, 1, 0.5, { seg: 6, glow: true, grad: 1 });
  b.cyl(0.09, 0.09, 0.3, 0xdfe6ee, 0, 0.62, 0, 0, 0, PI / 2, { seg: 8 });
  for (let i = 0; i < 3; i++) b.cyl(0.035, 0.035, 0.62, 0xdfe6ee, 0, 0.62 + Math.cos(i * 2.094) * 0.3, Math.sin(i * 2.094) * 0.3, i * 2.094, 0, 0, { seg: 6 }).cyl(0.035, 0.035, 0.9, 0xdfe6ee, 0, 0.62 + Math.cos(i * 2.094) * 0.58, Math.sin(i * 2.094) * 0.58 * 0.6, 0, 0, PI / 2, { seg: 6 });
});
def('duckTub', 'low', 1.5, 0.92, 1.5, (b) => {
  // hook-a-duck
  b.cyl(0.72, 0.62, 0.62, RC_RED, 0, 0.31, 0, 0, 0, 0, { seg: 16 }).cyl(0.74, 0.74, 0.07, RC_YEL, 0, 0.63, 0, 0, 0, 0, { seg: 16 }).cyl(0.66, 0.66, 0.02, 0x6fd0f0, 0, 0.66, 0, 0, 0, 0, { seg: 16, grad: 1 });
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, x = Math.cos(a) * 0.36, z = Math.sin(a) * 0.36; b.sph(0.13, 0xffd23f, x, 0.74, z, 1.2, 0.9, 1, { seg: 8 }).sph(0.085, 0xffd23f, x + 0.1, 0.87, z, 1, 1, 1, { seg: 7 }).cone(0.04, 0.09, 0xff8a3c, x + 0.2, 0.86, z, 0, 0, -PI / 2, { seg: 5 }); }
});
def('striker', 'tall', 1.7, 3.3, 1.1, (b) => {
  // test your strength: hit the pad and ring the bell
  b.box(1.5, 0.24, 1.0, RC_NAVY, 0, 0.12, 0).cyl(0.3, 0.34, 0.16, RC_RED, 0.42, 0.32, 0.18, 0, 0, 0, { seg: 14 }).cyl(0.22, 0.22, 0.05, 0xffffff, 0.42, 0.42, 0.18, 0, 0, 0, { seg: 12 });
  b.box(0.74, 2.5, 0.2, RC_WHITE, -0.2, 1.45, -0.14); const cs = [0x5fc86a, 0x9ad84a, RC_YEL, 0xffa03c, 0xff6a3c, RC_RED];
  for (let i = 0; i < 6; i++) b.box(0.58, 0.34, 0.08, cs[i], -0.2, 0.5 + i * 0.385, -0.01).box(0.1, 0.34, 0.03, 0x232a3a, -0.2, 0.5 + i * 0.385, 0.04, 0, 0, 0, { sharp: true });
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) rdDot(b, 0.055, i % 2 ? 0xffffff : 0xffe08a, -0.2 + sx * 0.35, 0.42 + i * 0.42, 0.0, 1, 1, 1, { glow: true, grad: 1 });
  b.sph(0.1, RC_PINK, -0.2, 1.95, 0.08, 1, 1, 0.7, { seg: 9 });
  b.sph(0.4, RC_YEL, -0.2, 2.86, -0.08, 1, 0.92, 0.7, { seg: 16 }).tor(0.36, 0.06, 0xe8a010, -0.2, 2.62, -0.08, PI / 2, 0, 0, { seg: 14, tseg: 6 }).sph(0.09, RC_RED, -0.2, 2.55, -0.02, 1, 1, 1, { seg: 7 }); rdFaceInto(b, -0.2, 2.88, 0.18, 0.9);
  b.cyl(0.05, 0.05, 1.1, 0xb07a4a, 0.56, 0.92, 0.2, 0, 0, -0.22, { seg: 8 }).cyl(0.19, 0.19, 0.5, 0x8a4a2a, 0.69, 1.5, 0.2, 0, 0, PI / 2 - 0.22, { seg: 12 }); for (const sx of [-1, 1]) b.cyl(0.21, 0.21, 0.08, RC_YEL, 0.69 + sx * 0.2, 1.5 - sx * 0.045, 0.2, 0, 0, PI / 2 - 0.22, { seg: 12 });
});
def('balloonCart', 'tall', 1.6, 3.3, 1.2, (b) => {
  b.box(1.2, 0.6, 0.8, RC_PINK, 0, 0.7, 0).box(1.28, 0.08, 0.88, RC_WHITE, 0, 1.03, 0);
  for (const sx of [-1, 1]) b.cyl(0.3, 0.3, 0.07, 0x2a2f36, sx * 0.64, 0.3, 0, 0, 0, PI / 2, { seg: 12 }).cyl(0.1, 0.1, 0.09, RC_YEL, sx * 0.64, 0.3, 0, 0, 0, PI / 2, { seg: 8 });
  b.cyl(0.03, 0.03, 0.7, 0xdfe6ee, 0, 0.5, 0.62, 1.1, 0, 0, { seg: 5 });
  balloonsInto(b, 0, 1.05, 0, 7, 1.3, 0.34);
});
def('ticketBooth', 'tall', 1.8, 3.25, 1.6, (b) => {
  // a round ticket booth like a little big top, with the seller leaning out
  b.cyl(0.84, 0.88, 0.14, RC_NAVY, 0, 0.07, 0, 0, 0, 0, { seg: 18 }).add(...rdPole(new THREE.CylinderGeometry(0.76, 0.76, 0.95, 16, 1), RC_RED, 0xffffff, 16, 0), 0, 0.6, 0).tor(0.79, 0.07, RC_YEL, 0, 1.1, 0, PI / 2, 0, 0, { seg: 18, tseg: 6 }).cyl(0.6, 0.6, 1.0, 0x5a3a6a, 0, 1.6, -0.12, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 5; i++) { const a = PI * (0.2 + i * 0.4) + PI / 2; b.cyl(0.05, 0.05, 1.15, RC_YEL, Math.cos(a) * 0.72, 1.62, Math.sin(a) * 0.72, 0, 0, 0, { seg: 7 }); }
  b.add(...rdPole(new THREE.ConeGeometry(1.0, 0.85, 16, 1), RC_RED, 0xffffff, 16, 0), 0, 2.62, 0); for (let i = 0; i < 16; i++) { const a = (i + 0.5) * PI / 8; b.sph(0.14, i % 2 ? RC_YEL : RC_BLUE, Math.sin(a) * 0.93, 2.17, Math.cos(a) * 0.93, 1, 0.8, 1, { seg: 6 }); }
  b.sph(0.12, RC_YEL, 0, 3.08, 0, 1, 1, 1, { seg: 8 });
  b.cap(0.22, 0.2, RC_TEAL, 0, 1.28, 0.42, 0, 0, 0, { seg: 10 }).sph(0.25, 0xf2c49a, 0, 1.68, 0.5, 1, 1, 0.95, { seg: 12 }).sph(0.26, RC_NAVY, 0, 1.78, 0.46, 1.03, 0.62, 1.03, { seg: 12 }).cyl(0.2, 0.2, 0.04, RC_NAVY, 0, 1.76, 0.68, 0.2, 0, 0, { seg: 10 }); rdFaceInto(b, 0, 1.63, 0.72, 0.62);
  b.box(0.5, 0.24, 0.02, 0xffe9a8, 0.36, 1.2, 0.86, -0.3, 0.2, 0.15).box(0.02, 0.2, 0.03, RC_RED, 0.36, 1.2, 0.87, -0.3, 0.2, 0.15, { sharp: true });
});
def('rdCups', 'tall', 1.8, 3.2, 1.5, (b) => {
  // teacups from the teacup ride, stacked up for the washing
  b.detail = 0.95;
  const cup = (x, y, z, c, c2, t, o) => b.at(x, y, z, o, () => {
    b.cyl(0.74, 0.5, 0.07, c2, 0, 0.04, 0, 0, 0, 0, { seg: 18 }).add(new THREE.LatheGeometry([[0.3, 0.07], [0.42, 0.14], [0.57, 0.36], [0.63, 0.66], [0.66, 0.78], [0.6, 0.78], [0.55, 0.62]].map(([u, w]) => new THREE.Vector2(u, w)), 18), c, 0, 0, 0).tor(0.64, 0.045, c2, 0, 0.78, 0, PI / 2, 0, 0, { seg: 18, tseg: 6 }).cyl(0.58, 0.58, 0.02, 0xb8703a, 0, 0.68, 0, 0, 0, 0, { seg: 16, grad: 1 });
    b.tor(0.2, 0.06, c2, 0.72, 0.46, 0, 0, 0, 0, { seg: 12, tseg: 6 }); for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.9; if (i !== 6) b.sph(0.085, c2, Math.sin(a) * 0.585, 0.42, Math.cos(a) * 0.585, 1, 1, 0.5, { seg: 6 }); }
    if (t) rdFaceInto(b, 0, 0.45, 0.6, 1);
  });
  b.box(1.5, 0.14, 1.3, RC_NAVY, 0, 0.07, 0);
  cup(0, 0.14, 0, RC_PINK, 0xffffff, true, 0.1); cup(0.06, 0.94, 0, 0x6fc8f0, RC_YEL, false, -0.5); cup(-0.05, 1.74, 0, 0xffffff, RC_RED, true, 0.2);
  b.cyl(0.04, 0.04, 0.75, 0xe8eef4, 0.2, 2.72, 0, 0, 0, -0.35, { seg: 6 }).sph(0.13, 0xe8eef4, 0.34, 3.08, 0, 0.8, 1.2, 0.5, { seg: 8 });
});
def('rdBigDuck', 'tall', 1.8, 3.1, 1.5, (b) => {
  // the top prize on the hook-a-duck stall: a cuddly duck bigger than the person who won it
  const Y = 0xffd23f, YD = 0xf5b820;
  b.sph(0.82, Y, 0, 0.86, 0, 1, 0.98, 0.86, { seg: 18 }).sph(0.56, 0xfff0b0, 0, 0.8, 0.32, 1, 1, 0.75, { seg: 14 }).sph(0.6, Y, 0, 2.1, 0.02, 1.05, 0.98, 0.98, { seg: 18 });
  b.sph(0.27, 0xff8a3c, 0, 1.98, 0.6, 1.25, 0.42, 0.95, { seg: 12 }).sph(0.2, 0xe06a20, 0, 1.92, 0.58, 1.1, 0.35, 0.9, { seg: 10 });
  for (const sx of [-1, 1]) b.sph(0.13, 0x1b1f2a, sx * 0.25, 2.26, 0.5, 1, 1.2, 0.5, { seg: 10, grad: 1 }).sph(0.045, 0xffffff, sx * 0.25 + 0.04, 2.32, 0.565, 1, 1, 0.5, { seg: 6, grad: 1 }).sph(0.12, 0xff9f8a, sx * 0.42, 2.02, 0.44, 1, 0.7, 0.4, { seg: 7, grad: 1 }).sph(0.34, YD, sx * 0.78, 0.98, 0.1, 0.42, 1.15, 0.85, { seg: 10 }).sph(0.3, 0xff8a3c, sx * 0.42, 0.12, 0.42, 0.95, 0.42, 1.25, { seg: 10 }).sph(0.23, RC_RED, sx * 0.24, 1.52, 0.52, 1.15, 0.75, 0.5, { seg: 9 });
  b.sph(0.12, 0xc02a30, 0, 1.52, 0.6, 1, 1, 0.7, { seg: 8 }); for (let i = 0; i < 3; i++) b.cone(0.09, 0.36, YD, (i - 1) * 0.13, 2.76, 0, 0, 0, (1 - i) * 0.45, { seg: 6 }); b.cyl(0.46, 0.46, 0.05, RC_BLUE, 0.52, 0.5, 0.62, PI / 2, 0, -0.1, { seg: 16 }).box(0.09, 0.42, 0.03, 0xffffff, 0.52, 0.5, 0.66, 0, 0, 0, { sharp: true });
});
def('carStack', 'tall', 1.6, 3.0, 1.6, (b) => {
  // spare cars waiting their turn, one on top of another
  b.detail = 0.95;
  carInto(b, 0, 0, 0, RC_BLUE, 1.0, 0.1); carInto(b, 0.03, 0.98, 0, RC_YEL, 0.98, -0.2); carInto(b, -0.02, 1.94, 0, RC_RED, 0.96, 0.25);
});
def('bumperCar', 'low', 1.3, 1.0, 1.5, (b) => {
  // a dodgem with nobody steering; it faces +x and slides from side to side
  b.sph(0.72, 0x2a2f36, 0, 0.26, 0, 1.08, 0.3, 0.86, { seg: 16 });                                         // rubber bumper
  b.sph(0.62, RC_TEAL, 0, 0.42, 0, 1.05, 0.55, 0.82, { seg: 14 }).box(0.5, 0.36, 0.86, 0x1b1f24, -0.12, 0.66, 0).box(0.14, 0.5, 0.8, RC_TEAL, -0.5, 0.74, 0);
  b.cyl(0.03, 0.03, 0.34, 0xdfe6ee, 0.2, 0.84, 0, 0, 0, -0.6, { seg: 5 }).tor(0.13, 0.03, 0x1b1f24, 0.1, 0.96, 0, 0, PI / 2, -0.6, { seg: 10 });
  for (const sz of [-1, 1]) b.sph(0.09, 0xfff6c8, 0.62, 0.5, sz * 0.28, 0.6, 1, 1, { seg: 7, glow: true, grad: 1 });
  b.box(0.5, 0.05, 0.9, RC_YEL, 0.3, 0.63, 0, 0, 0, -0.3);
});
def('runawayCar', 'low', 1.25, 0.95, 1.5, (b) => { b.detail = 1.05; carInto(b, 0, 0, 0, RC_YEL, 0.9, 0, true); });
def('waterBalloon', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the balloon bandits drop: a wobbly balloon full of water
  b.sph(0.44, 0x4fb6f0, 0, 0, 0, 1.05, 0.92, 1.05, { seg: 14 }).sph(0.16, 0xdff4ff, -0.16, 0.2, 0.2, 1, 0.8, 0.5, { seg: 6 }).cone(0.09, 0.14, 0x4fb6f0, 0, 0.46, 0, 0, 0, 0, { seg: 6 });
}, { center: true });
def('bandit', 'deco', 2.2, 2.4, 1.6, (b) => {
  // a cheeky monkey in a basket under a bunch of balloons
  const M = 0x8a5a36, F = 0xf2c9a0;
  b.cyl(0.5, 0.4, 0.5, 0xc99a5a, 0, -0.55, 0, 0, 0, 0, { seg: 12 }).tor(0.5, 0.05, 0x8a5a36, 0, -0.3, 0, PI / 2, 0, 0, { seg: 12 });
  b.sph(0.3, M, 0, 0.05, 0.05, 1, 1, 0.95, { seg: 12 }).sph(0.2, F, 0, 0.0, 0.24, 1.1, 0.95, 0.6, { seg: 10 });
  for (const sx of [-1, 1]) {
    b.sph(0.12, M, sx * 0.31, 0.1, 0.02, 0.5, 1, 1, { seg: 7 }).sph(0.07, F, sx * 0.33, 0.1, 0.06, 0.4, 0.9, 0.8, { seg: 6 });
    b.sph(0.055, 0xffffff, sx * 0.1, 0.1, 0.33, 1, 1.1, 0.5, { seg: 6, grad: 1 }).sph(0.03, 0x1b1f24, sx * 0.1, 0.09, 0.36, 1, 1, 0.5, { seg: 5, grad: 1 });
    b.box(0.14, 0.035, 0.03, 0x3a2416, sx * 0.1, 0.19, 0.34, 0, 0, sx * -0.4);
    b.cap(0.06, 0.2, M, sx * 0.42, -0.2, 0.12, 0, 0, sx * 0.5, { seg: 6 });
  }
  b.tor(0.08, 0.02, 0x3a2416, 0, -0.08, 0.34, 0, 0, PI, { arc: PI, seg: 7 });
  b.sph(0.2, 0x4fb6f0, 0.5, -0.12, 0.2, 1, 0.92, 1, { seg: 9 });                                          // a water balloon ready to drop
  balloonsInto(b, 0, -0.25, 0, 6, 1.0, 0.36);
});

// ---------- the Glass Tunnel ----------
def('clam', 'low', 1.5, 0.95, 1.2, (b) => {
  // a giant clam showing off its pearl
  const S = 0xc7a8e6, SD = 0x9a7ac8, rib = (x) => (Math.sin(x * 15) > 0 ? S : SD);
  b.add(new THREE.SphereGeometry(0.72, 16, 8, 0, PI * 2, 0, PI / 2), rib, 0, 0.38, 0, PI, 0, 0, 1, 0.52, 0.8);
  b.add(new THREE.SphereGeometry(0.72, 16, 8, 0, PI * 2, 0, PI / 2), rib, 0, 0.42, -0.3, -0.8, 0, 0, 1, 0.5, 0.8);
  b.sph(0.6, 0x4fd0c8, 0, 0.36, 0, 1, 0.16, 0.76, { seg: 12 }).sph(0.2, 0xfff6fb, 0, 0.52, 0.12, 1, 1, 1, { seg: 10, glow: true, grad: 1 });
});
def('wetSign', 'low', 1.3, 1.0, 0.9, (b) => {
  // a "mind the puddle" sign: the tunnel has sprung a tiny leak
  b.box(0.72, 1.02, 0.05, 0xffd23f, 0, 0.48, 0.17, -0.3, 0, 0).box(0.72, 1.02, 0.05, 0xf2b90f, 0, 0.48, -0.17, 0.3, 0, 0);
  b.sph(0.13, 0x2f7fe0, 0, 0.5, 0.24, 1, 1.25, 0.3, { seg: 8 }).cone(0.1, 0.2, 0x2f7fe0, 0, 0.7, 0.19, -0.3, 0, 0, { seg: 8 });
  b.cyl(0.62, 0.62, 0.02, 0x9fe0f6, 0.15, 0.012, 0.25, 0, 0, 0, { seg: 14, grad: 1 }).cyl(0.3, 0.3, 0.02, 0x9fe0f6, -0.4, 0.012, 0.1, 0, 0, 0, { seg: 10, grad: 1 });
});
def('bucket', 'low', 1.3, 1.0, 0.9, (b) => {
  // a mop and bucket
  b.cyl(0.36, 0.28, 0.52, 0x2f7fe0, -0.25, 0.26, 0, 0, 0, 0, { seg: 12 }).cyl(0.38, 0.38, 0.05, 0xdfe6ee, -0.25, 0.53, 0, 0, 0, 0, { seg: 12 }).cyl(0.32, 0.32, 0.02, 0x9fe0f6, -0.25, 0.56, 0, 0, 0, 0, { seg: 12, grad: 1 });
  b.tor(0.36, 0.02, 0xdfe6ee, -0.25, 0.55, 0, 0, PI / 2, 0, { arc: PI, seg: 10 });
  b.cyl(0.03, 0.03, 1.1, 0xb98a5a, 0.36, 0.56, 0, 0, 0, -0.32, { seg: 6 });
  for (let i = 0; i < 6; i++) b.cap(0.05, 0.22, 0xf2f2ea, 0.5 + Math.cos(i * 1.05) * 0.09, 0.1, Math.sin(i * 1.05) * 0.09, Math.sin(i * 1.05) * 0.5, 0, -Math.cos(i * 1.05) * 0.5 - 0.3, { seg: 5 });
});
def('tanks', 'tall', 1.5, 2.3, 1.0, (b) => {
  // a rack of divers' air tanks
  b.box(1.5, 0.22, 0.9, 0x4a626e, 0, 0.11, 0).box(1.5, 2.2, 0.08, 0x6f8a96, 0, 1.1, -0.38).box(1.5, 0.1, 0.5, 0x4a626e, 0, 2.25, -0.15);
  [0xffd23f, 0xff8a3c, 0x2fb0c8].forEach((c, i) => {
    const x = -0.46 + i * 0.46;
    b.cyl(0.2, 0.2, 1.4, c, x, 0.95, 0, 0, 0, 0, { seg: 12 }).sph(0.2, c, x, 1.65, 0, 1, 0.8, 1, { seg: 12 }).cyl(0.06, 0.06, 0.2, 0xdfe6ee, x, 1.88, 0, 0, 0, 0, { seg: 6 }).box(0.2, 0.07, 0.07, 0x2a2f36, x, 1.98, 0);
    b.box(0.44, 0.07, 0.03, 0x2a2f36, x, 1.2, 0.2).box(0.44, 0.07, 0.03, 0x2a2f36, x, 0.6, 0.2);
  });
});
def('divingSuit', 'tall', 1.3, 2.6, 1.0, (b) => {
  // an old brass-helmet diving suit on show
  const CV = 0xd9c9a0, BR = 0xc98a3c, BRD = 0x9a6424;
  b.box(1.2, 0.26, 0.9, 0x55707c, 0, 0.13, 0);
  for (const sx of [-1, 1]) {
    b.box(0.3, 0.2, 0.46, 0x4a3a2a, sx * 0.24, 0.36, 0.06).cyl(0.16, 0.18, 0.8, CV, sx * 0.24, 0.84, 0, 0, 0, 0, { seg: 8 });
    b.cap(0.13, 0.62, CV, sx * 0.56, 1.55, 0, 0, 0, sx * 0.22, { seg: 8 }).sph(0.15, 0x4a3a2a, sx * 0.66, 1.16, 0.02, 1, 1, 1, { seg: 7 });
  }
  b.cap(0.36, 0.42, CV, 0, 1.6, 0, 0, 0, 0, { seg: 12 }).box(0.6, 0.12, 0.5, 0x4a3a2a, 0, 1.24, 0).cyl(0.4, 0.46, 0.2, BR, 0, 1.98, 0, 0, 0, 0, { seg: 12 });
  b.sph(0.42, BR, 0, 2.3, 0, 1, 1, 1, { seg: 14 }).cyl(0.24, 0.24, 0.08, BRD, 0, 2.3, 0.4, PI / 2, 0, 0, { seg: 12 }).cyl(0.18, 0.18, 0.1, 0x2f6f9a, 0, 2.3, 0.41, PI / 2, 0, 0, { seg: 12, grad: 1 });
  for (const sx of [-1, 1]) b.cyl(0.13, 0.13, 0.06, BRD, sx * 0.4, 2.32, 0.08, 0, 0, PI / 2, { seg: 8 }).cyl(0.09, 0.09, 0.08, 0x2f6f9a, sx * 0.41, 2.32, 0.08, 0, 0, PI / 2, { seg: 8, grad: 1 });
  b.sph(0.07, BRD, 0, 2.74, 0, 1, 1, 1, { seg: 6 });
});
def('miniSub', 'tall', 1.9, 2.4, 2.6, (b) => {
  // a little yellow submarine on its stand
  const Y = 0xffd23f, YD = 0xe0a800;
  for (const z of [-0.7, 0.7]) b.box(1.5, 0.14, 0.2, 0x4a626e, 0, 0.07, z).box(0.14, 0.62, 0.14, 0x4a626e, -0.5, 0.36, z).box(0.14, 0.62, 0.14, 0x4a626e, 0.5, 0.36, z);
  b.sph(1, Y, 0, 1.35, 0, 0.8, 0.74, 1.25, { seg: 16 }).box(1.7, 0.1, 0.5, YD, 0, 1.3, -0.3).cyl(0.36, 0.42, 0.5, YD, 0, 2.1, -0.1, 0, 0, 0, { seg: 12 }).cyl(0.04, 0.04, 0.4, 0x4a626e, 0.1, 2.45, -0.1, 0, 0, 0, { seg: 5 }).box(0.2, 0.08, 0.08, 0x4a626e, 0.1, 2.62, -0.03);
  b.cyl(0.42, 0.42, 0.1, 0x4a626e, 0, 1.4, 1.08, PI / 2, 0, 0, { seg: 14 }).sph(0.36, 0x9fe0f6, 0, 1.4, 1.02, 1, 1, 0.5, { seg: 12, grad: 1 });
  for (const sx of [-1, 1]) b.cyl(0.17, 0.17, 0.08, 0x4a626e, sx * 0.76, 1.45, 0.25, 0, 0, PI / 2, { seg: 10 }).cyl(0.12, 0.12, 0.1, 0x9fe0f6, sx * 0.77, 1.45, 0.25, 0, 0, PI / 2, { seg: 10, grad: 1 });
  b.cyl(0.1, 0.16, 0.3, YD, 0, 1.35, -1.3, PI / 2, 0, 0, { seg: 8 });
  for (let i = 0; i < 3; i++) b.box(0.12, 0.62, 0.04, 0xff5a4a, 0, 1.35, -1.46, 0, 0, i * 2.094);
});
def('fishTank', 'tall', 1.6, 2.4, 1.1, (b) => {
  // a tank of tropical fish on a cupboard
  b.box(1.5, 0.95, 1.0, 0x6a4a34, 0, 0.475, 0).box(1.56, 0.08, 1.06, 0x4a3324, 0, 0.98, 0).box(0.05, 0.6, 0.02, 0x4a3324, 0, 0.5, 0.51);
  b.box(1.44, 1.2, 0.94, 0x58c4e6, 0, 1.62, 0, 0, 0, 0, 0, 0, 0, { grad: 0.75 }).box(1.56, 0.12, 1.06, 0x2a3440, 0, 2.28, 0).box(1.5, 0.1, 1.0, 0xe9dcb0, 0, 1.07, 0);
  for (const sx of [-1, 1]) b.box(0.06, 1.2, 0.06, 0x2a3440, sx * 0.73, 1.62, 0.48);
  [[-0.4, 1.9, 0xff8a2a], [0.3, 1.55, 0xffd23f], [-0.1, 1.4, 0xff6fae], [0.45, 2.0, 0x9a6fe0]].forEach(([x, y, c], i) => {
    const d = i % 2 ? 1 : -1;
    b.sph(0.14, c, x, y, 0.48, 1.4, 0.9, 0.3, { seg: 8, grad: 1 }).flat([[[-0.16 * d, 0, 0], [-0.34 * d, 0.13, 0], [-0.34 * d, -0.13, 0]]], c, x, y, 0.5).sph(0.03, 0x1b1f24, x + 0.11 * d, y + 0.03, 0.53, 1, 1, 0.5, { seg: 5, grad: 1 });
  });
  for (let i = 0; i < 4; i++) b.box(0.07, 0.5 + (i % 2) * 0.2, 0.02, 0x3fa85a, -0.55 + i * 0.36, 1.37 + (i % 2) * 0.1, 0.48, 0, 0, (i % 2 ? 1 : -1) * 0.15);
});
def('puffer', 'low', 1.1, 1.0, 1.0, (b) => {
  // a puffed-up puffer fish, rolling along like a ball
  b.add(new THREE.SphereGeometry(0.44, 16, 12), (x, y) => (y < -0.12 ? 0xfff6e0 : 0xf2c94c), 0, 0, 0);
  for (let i = 0; i < 26; i++) {
    const u = (i + 0.5) / 26, ph = Math.acos(1 - 2 * u), th = i * 2.4, x = Math.sin(ph) * Math.cos(th), y = Math.cos(ph), z = Math.sin(ph) * Math.sin(th);
    if (z > 0.55 && Math.abs(y) < 0.5) continue;
    b.cone(0.05, 0.16, 0xd9a520, x * 0.5, y * 0.5, z * 0.5, Math.atan2(z, Math.max(1e-3, Math.hypot(x, y))) * (y >= 0 ? 1 : -1), 0, -Math.atan2(x, y), { seg: 4 });
  }
  for (const sx of [-1, 1]) b.sph(0.12, 0xffffff, sx * 0.18, 0.12, 0.38, 1, 1, 0.6, { seg: 8, grad: 1 }).sph(0.06, 0x1b1f24, sx * 0.18, 0.12, 0.44, 1, 1, 0.5, { seg: 6, grad: 1 });
  b.sph(0.07, 0xff8a6a, 0, -0.08, 0.43, 1, 0.8, 0.5, { seg: 7, grad: 1 });
}, { center: true });
def('inkBlob', 'low', 1.0, 1.0, 1.0, (b) => {
  // a wobbly blob of ink
  b.sph(0.45, 0x3a2a6a, 0, 0, 0, 1, 0.94, 1, { seg: 12, grad: 0.6 }).sph(0.14, 0xb9a8ff, -0.14, 0.18, 0.3, 1, 0.8, 0.5, { seg: 7, grad: 1 });
  for (let i = 0; i < 6; i++) { const a = i * 1.05; b.sph(0.12, 0x2a1d52, Math.cos(a) * 0.42, Math.sin(i * 2.3) * 0.28, Math.sin(a) * 0.42, 1, 1, 1, { seg: 6, grad: 0.7 }); }
}, { center: true });
def('inkOcto', 'deco', 1.8, 1.7, 1.2, (b) => {
  // a cheeky little octopus with a propeller hat, who squirts ink
  const O = 0x9a6fe0, OD = 0x7a4fc0;
  b.sph(0.42, O, 0, 0.1, 0, 1, 1.08, 1, { seg: 14 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3; b.cap(0.07, 0.42, i % 2 ? O : OD, x * 1.1, -0.42, z * 1.1, z * 0.5, 0, -x * 0.5, { seg: 6 }).sph(0.09, OD, x * 1.35, -0.7, z * 1.35, 1, 1, 1, { seg: 6 }); }
  for (const sx of [-1, 1]) {
    b.sph(0.13, 0xffffff, sx * 0.17, 0.2, 0.34, 1, 1.1, 0.6, { seg: 8, grad: 1 }).sph(0.065, 0x1b1f24, sx * 0.17, 0.19, 0.41, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.box(0.2, 0.04, 0.03, 0x3a2a6a, sx * 0.17, 0.37, 0.38, 0, 0, sx * -0.35);
    b.box(0.5, 0.03, 0.14, 0xffd23f, sx * 0.27, 0.86, 0, 0, 0, sx * 0.12);
  }
  b.tor(0.09, 0.022, 0x3a2a6a, 0, 0.02, 0.4, 0.1, 0, PI, { arc: PI, seg: 7 });
  b.dome(0.26, 0xff5a4a, 0, 0.44, 0, 0, 0, 0, 1, 0.7, 1, { seg: 10 }).cyl(0.025, 0.025, 0.24, 0x2a2f36, 0, 0.74, 0, 0, 0, 0, { seg: 5 }).sph(0.05, 0xffd23f, 0, 0.87, 0, 1, 1, 1, { seg: 6 });
});

// The tunnel's own sea folk (Version 46).
const RDSEA = { coral: 0xff6f7d, coralD: 0xd94a62, peach: 0xffa06a, peachD: 0xe87a48, violet: 0x9a6fe8, violetD: 0x7549c4, violetL: 0xc3a5ff, mint: 0x7fe8cf, teal: 0x23a7a6, tealD: 0x177c86, rock: 0x6d7f96, rockD: 0x53647c, pearl: 0xfff2fa, cream: 0xffefd2 };
export { RDSEA };
// One half of a fluted sea shell: a bowl with "ribs" ridges that end in scallops round the rim, cream inside, opening upwards; its middle is at (x, y, z).
export function rdValveInto(b, R, ribs, c1, c2, x, y, z, rx = 0, deep = 0.62, inside = RDSEA.pearl) {
  const shape = (k) => {
    const g = new THREE.SphereGeometry(R * k, ribs * 4, 7, 0, PI * 2, PI / 2, PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), r = Math.hypot(X, Z) / R, w = 1 + 0.075 * r * Math.cos(Math.atan2(Z, X) * ribs); p.setXYZ(i, X * w, Y * deep + 0.1 * R * r * r * Math.cos(Math.atan2(Z, X) * ribs), Z * w); }
    g.computeVertexNormals(); return g;
  };
  const cols = []; for (let i = 0; i < ribs * 2; i++) cols.push(i % 2 ? c1 : c2);
  b.add(...rdWound(shape(1), [c1, c2], ribs * 2, () => 0), x, y, z, rx, 0, 0);
  const inn = shape(0.94), ix = inn.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } inn.computeVertexNormals();
  b.add(inn, inside, x, y, z, rx, 0, 0, 1, 1, 1, { grad: 0.72 });
}
// A five-armed starfish standing up and facing +z.
export function rdStarInto(b, x, y, z, R, c, c2, rz = 0, face = true) {
  for (let i = 0; i < 5; i++) {
    const a = PI / 2 + rz + (i * PI * 2) / 5, ca = Math.cos(a), sa = Math.sin(a);
    b.add(...rdTube([0, 0.25, 0.5, 0.75, 0.93, 1].map((t) => [x + ca * R * t, y + sa * R * t, z + Math.sin(t * 3) * 0.05 * R]), (t) => R * (0.36 - 0.2 * t) * (t > 0.95 ? 0.4 : 1), 8, [c], 0, 1));
    for (const t of [0.5, 0.72, 0.9]) b.sph(R * 0.055 * (1.4 - t * 0.6), c2, x + ca * R * t, y + sa * R * t, z + R * (0.36 - 0.19 * t), 1, 1, 0.6, { seg: 5 });
  }
  b.sph(R * 0.46, c, x, y, z + R * 0.02, 1, 1, 0.86, { seg: 12 });
  if (face) rdFaceInto(b, x, y + R * 0.02, z + R * 0.4, R * 0.95);
}
// Branching coral growing from (x, y, z), about h tall.
export function rdCoralInto(b, x, y, z, h, c, tip, seed = 0, n = 6, lo = true) {
  const sd = lo ? 5 : 7;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, out = h * (0.16 + 0.05 * (i % 3)), H = h * (0.72 + 0.28 * Math.sin(i * 1.9 + seed) ** 2), r = h * 0.062;
    const at = (t) => [x + Math.cos(a) * out * Math.sin(t * 1.7), y + H * t, z + Math.sin(a) * out * Math.sin(t * 1.7)];
    b.add(...rdTube([0, 0.3, 0.65, 1].map(at), (t) => r * (1.35 - 0.6 * t), sd, [c], 0, 1));
    const e = at(1), m = at(0.55), a2 = a + 0.9;
    rdDot(b, r * 1.12, tip, ...e);
    const f = [m[0] + Math.cos(a2) * h * 0.17, m[1] + h * 0.2, m[2] + Math.sin(a2) * h * 0.17];
    b.add(...rdTube([m, [m[0] + Math.cos(a2) * h * 0.13, m[1] + h * 0.06, m[2] + Math.sin(a2) * h * 0.13], f], (t) => r * (0.85 - 0.25 * t), sd, [c], 0, 1)); rdDot(b, r * 0.92, tip, ...f);
  }
}
// A jellyfish: a glowing bell with a scalloped frill, a sleepy smile and curling arms; (x, y, z) is the middle of the rim.
export function rdJellyInto(b, x, y, z, R, len, c = RDSEA.violet, cl = RDSEA.violetL, face = true) {
  const g = new THREE.SphereGeometry(R, 24, 8, 0, PI * 2, 0, PI * 0.56); b.add(...rdWound(g, [c, cl, c], 12, (Y) => Y * 0.25), x, y, z, 0, 0, 0, 1, 0.92, 1, { grad: 0.86 });
  b.sph(R * 0.93, 0x5a35a8, x, y - R * 0.05, z, 1, 0.12, 1, { seg: 14 });
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.sph(R * 0.17, i % 2 ? cl : 0xffffff, x + Math.cos(a) * R * 0.95, y - R * 0.12, z + Math.sin(a) * R * 0.95, 1, 0.9, 1, { seg: 5, glow: i % 2 === 0, grad: 1 }); }
  for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 0.3, L = len * (0.75 + 0.25 * (i % 2)); b.add(...rdTube([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [x + Math.cos(a) * R * 0.55 + Math.sin(t * 6 + i) * R * 0.16, y - R * 0.1 - L * t, z + Math.sin(a) * R * 0.55 + Math.cos(t * 6 + i) * R * 0.16]), (t) => R * 0.13 * (1 - 0.75 * t), 5, i % 2 ? [cl] : [c], 0, 1)); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1; b.add(...rdTube([0, 0.33, 0.66, 1].map((t) => [x + Math.cos(a + t * 3) * R * 0.2, y - len * 0.72 * t, z + Math.sin(a + t * 3) * R * 0.2]), (t) => R * 0.2 * (1 - 0.7 * t), 5, [0xffd9f2], 0, 1)); }
  if (face) rdFaceInto(b, x, y + R * 0.3, z + R * 0.965, R * 1.05, { sleepy: true });
  for (const [u, v] of [[-0.45, 0.72], [0.1, 0.84], [0.55, 0.62]]) b.sph(R * 0.09, 0xffffff, x + u * R, y + v * R * 0.92, z + Math.sqrt(Math.max(0, 1 - u * u - v * v)) * R, 1, 1, 0.7, { seg: 6, glow: true, grad: 1 });
}
function rdRockInto(b, r, x, y, z, seed = 0, c = RDSEA.rock, sy = 0.8) { b.add(new THREE.DodecahedronGeometry(r), c, x, y, z, seed * 0.9, seed * 1.7, 0.3, 1.15, sy, 1); }
def('rdClam', 'low', 1.7, 1.0, 1.25, (b) => {
  b.detail = 1.05;
  // a giant clam yawning open round a baby pearl
  rdValveInto(b, 0.76, 9, RDSEA.violet, RDSEA.violetL, 0, 0.44, 0.02);
  rdValveInto(b, 0.74, 9, RDSEA.violet, RDSEA.violetL, 0, 0.5, -0.12, PI + 0.95, 0.5);
  for (let i = 0; i < 14; i++) { const a = -0.35 + (i / 13) * (PI + 0.7); b.sph(0.14, i % 2 ? 0x37d3c6 : 0x8ff2e4, Math.cos(a) * 0.55, 0.42 + (i % 2) * 0.03, Math.sin(a) * 0.5, 1, 0.7, 1, { seg: 7 }); }
  b.sph(0.52, 0xff9fc4, 0, 0.36, 0, 1, 0.2, 0.9, { seg: 12 }).sph(0.27, RDSEA.pearl, 0, 0.6, 0.12, 1, 1, 1, { seg: 14, grad: 0.88 });
  rdFaceInto(b, 0, 0.61, 0.375, 0.5, { sleepy: true });
});
def('rdHermit', 'low', 1.6, 1.02, 1.1, (b) => {
  // a hermit crab who has moved into a stripy turban shell
  rdCoilInto(b, -0.18, 0.56, -0.14, 0.46, [RDSEA.teal, RDSEA.cream], 2.5, 1, 20);
  b.sph(0.34, RDSEA.coral, 0.22, 0.34, 0.16, 1.1, 0.8, 0.95, { seg: 12 });
  for (const sx of [-1, 1]) {
    b.cyl(0.035, 0.045, 0.3, RDSEA.coral, 0.22 + sx * 0.13, 0.64, 0.3, 0.1, 0, sx * -0.12, { seg: 6 }).sph(0.105, 0xffffff, 0.22 + sx * 0.15, 0.82, 0.33, 1, 1.1, 0.9, { seg: 9, grad: 1 }).sph(0.055, 0x1b1f24, 0.22 + sx * 0.14, 0.82, 0.42, 1, 1.1, 0.5, { seg: 7, grad: 1 });
    for (let i = 0; i < 3; i++) b.add(...rdTube([[0.22 + sx * 0.28, 0.28, 0.1 - i * 0.15], [0.22 + sx * (0.5 + i * 0.03), 0.34, 0.16 - i * 0.2], [0.22 + sx * (0.6 + i * 0.02), 0.03, 0.2 - i * 0.24]], (t) => 0.055 * (1 - 0.6 * t), 6, [RDSEA.coralD]));
  }
  b.tor(0.09, 0.018, 0x7a2430, 0.22, 0.34, 0.47, 0.1, 0, PI, { arc: PI, seg: 8, tseg: 4 });
  for (const [x, y, z, s] of [[0.62, 0.36, 0.42, 1.25], [-0.22, 0.24, 0.5, 0.85]]) b.sph(0.16 * s, RDSEA.coral, x, y, z, 1, 0.85, 0.75, { seg: 10 }).cone(0.09 * s, 0.26 * s, RDSEA.coral, x - 0.07 * s, y + 0.2 * s, z, 0, 0, 0.35, { seg: 7 }).cone(0.07 * s, 0.22 * s, RDSEA.coralD, x + 0.09 * s, y + 0.17 * s, z, 0, 0, -0.4, { seg: 7 });
});
def('rdStarfish', 'low', 1.5, 1.05, 0.9, (b) => {
  // a cheerful starfish leaning back on the rocks
  rdRockInto(b, 0.42, -0.3, 0.18, -0.12, 1); rdRockInto(b, 0.34, 0.38, 0.14, -0.08, 2, RDSEA.rockD); rdRockInto(b, 0.2, 0.62, 0.08, 0.24, 3);
  rdStarInto(b, 0, 0.55, 0.1, 0.56, RDSEA.peach, 0xfff0c8, 0.12);
  rdCoralInto(b, -0.62, 0.02, 0.12, 0.55, RDSEA.coral, 0xffd9e4, 1, 4);
});
def('rdCoral', 'tall', 1.8, 3.0, 1.5, (b) => {
  // a bank of coral as tall as a door, with a fish at home in it
  rdRockInto(b, 0.72, 0, 0.18, -0.1, 1, RDSEA.rock, 0.6); rdRockInto(b, 0.44, -0.56, 0.14, 0.24, 2, RDSEA.rockD); rdRockInto(b, 0.4, 0.6, 0.14, 0.16, 4, RDSEA.rockD);
  rdCoralInto(b, 0.12, 0.3, -0.12, 2.6, RDSEA.coral, 0xffe0ea, 0.4, 7);
  rdCoralInto(b, -0.56, 0.2, 0.2, 1.4, 0xffb347, 0xfff3c8, 2, 5);
  for (let i = 0; i < 4; i++) { const h = [0.9, 1.25, 0.7, 0.55][i], x = 0.5 + (i % 2) * 0.26, z = 0.16 + (i > 1 ? 0.3 : 0); b.cyl(0.15, 0.11, h, RDSEA.violet, x, 0.2 + h / 2, z, 0, 0, 0, { seg: 9 }).tor(0.13, 0.045, RDSEA.violetL, x, 0.2 + h, z, PI / 2, 0, 0, { seg: 10, tseg: 6 }).cyl(0.1, 0.1, 0.02, 0x3a2470, x, 0.2 + h, z, 0, 0, 0, { seg: 9 }); }
  b.sph(0.24, 0xff8a2a, -0.16, 1.62, 0.52, 1.3, 0.95, 0.6, { seg: 10 }).sph(0.246, 0xffffff, -0.1, 1.62, 0.52, 0.34, 0.95, 0.62, { seg: 10 }).cone(0.17, 0.24, 0xff8a2a, -0.52, 1.62, 0.52, 0, 0, -PI / 2, { seg: 6 }).sph(0.06, 0xffffff, 0.06, 1.68, 0.65, 1, 1, 0.5, { seg: 7, grad: 1 }).sph(0.032, 0x1b1f24, 0.075, 1.68, 0.685, 1, 1, 0.5, { seg: 6, grad: 1 });
});
def('rdJelly', 'tall', 1.7, 2.9, 1.5, (b) => rdJellyInto(b, 0, 2.05, 0, 0.82, 1.8));
def('rdJellyPink', 'tall', 1.7, 2.9, 1.5, (b) => rdJellyInto(b, 0, 2.05, 0, 0.82, 1.8, 0xff6fae, 0xffb3d6));
def('rdAnchor', 'tall', 1.9, 2.9, 1.1, (b) => {
  // a ship's anchor that came to rest here long ago, and the octopus who lives on it
  const I = 0x46607a, ID = 0x34495f, O = RDSEA.peach, OD = RDSEA.peachD;
  rdRockInto(b, 0.5, -0.42, 0.12, -0.05, 1); rdRockInto(b, 0.46, 0.46, 0.1, 0.05, 2, RDSEA.rockD); rdRockInto(b, 0.24, 0.05, 0.08, 0.4, 3);
  b.cyl(0.12, 0.15, 2.0, I, 0, 1.45, -0.1, 0, 0, 0, { seg: 10 }).tor(0.25, 0.075, ID, 0, 2.62, -0.1, 0, 0, 0, { seg: 16, tseg: 7 }).cyl(0.1, 0.1, 1.3, ID, 0, 2.16, -0.1, 0, 0, PI / 2, { seg: 9 });
  for (const sx of [-1, 1]) { b.sph(0.14, I, sx * 0.67, 2.16, -0.1, 1, 1, 1, { seg: 9 }); b.add(...rdTube([[0, 0.5, -0.1], [sx * 0.34, 0.42, -0.1], [sx * 0.66, 0.64, -0.1], [sx * 0.84, 1.02, -0.1]], (t) => 0.17 - 0.06 * t, 9, [I])).cone(0.2, 0.36, ID, sx * 0.84, 1.1, -0.1, 0, 0, sx * -0.35, { seg: 5 }); }
  b.add(...rdTube([[0.2, 2.7, -0.05], [0.4, 2.3, 0.18], [0.1, 1.8, 0.16], [-0.24, 1.4, 0.0], [0.05, 1.0, 0.16], [0.4, 0.6, 0.34], [0.7, 0.1, 0.42]], () => 0.045, 6, [C.rope]));
  b.sph(0.4, O, -0.05, 1.62, 0.22, 1, 1.1, 0.95, { seg: 14 });
  for (let i = 0; i < 6; i++) { const a = PI + (i / 5) * PI, x = Math.cos(a), k = i % 2 ? 1 : 0.8; b.add(...rdTube([[-0.05 + x * 0.24, 1.34, 0.26], [-0.05 + x * 0.5, 1.14, 0.34], [-0.05 + x * 0.6 * k, 0.86, 0.3], [-0.05 + x * 0.82 * k, 0.76, 0.32], [-0.05 + x * 0.86 * k, 0.92, 0.34]], (t) => 0.115 * (1 - 0.65 * t), 7, [i % 2 ? O : OD])); }
  rdFaceInto(b, -0.05, 1.62, 0.6, 0.85);
});
def('rdTurtle', 'deco', 2.4, 1.0, 2.2, (b) => {
  // the turtle who shows the way: she swims up the tunnel ahead of Robyn, so what shows is her fine shell (she faces -z)
  const SK = 0x8fdc72, SKD = 0x6cbf58, G = 0x1f9e78, GD = 0x157a62;
  b.sph(0.72, G, 0, 0.42, 0, 1, 0.6, 1.16, { seg: 18 }).sph(0.76, 0xfff0b8, 0, 0.36, 0, 1.02, 0.3, 1.17, { seg: 18 });
  for (let j = 0; j < 3; j++) for (let i = 0; i < [1, 6, 9][j]; i++) { const a = (i / [1, 6, 9][j]) * PI * 2 + j * 0.5, r = [0, 0.4, 0.66][j], h = Math.sqrt(Math.max(0, 1 - (r / 0.75) ** 2)); b.sph([0.2, 0.185, 0.12][j], j === 1 ? 0x7be0a4 : 0xffd98a, Math.cos(a) * r, 0.42 + h * 0.42, Math.sin(a) * r * 1.16, 1, 0.3, 1, { seg: 6 }); }
  b.sph(0.32, SK, 0, 0.5, -1.05, 0.95, 0.9, 1.1, { seg: 12 }).sph(0.16, SKD, 0, 0.3, 0.9, 0.6, 0.45, 1.3, { seg: 7 });
  for (const sx of [-1, 1]) b.sph(0.1, 0xffffff, sx * 0.2, 0.62, -1.2, 0.8, 1.1, 1, { seg: 8, grad: 1 }).sph(0.05, 0x1b1f24, sx * 0.26, 0.62, -1.26, 0.7, 1.1, 1, { seg: 6, grad: 1 }).sph(0.3, SKD, sx * 0.56, 0.32, 0.72, 1, 0.24, 0.8, { seg: 8 });
  b.tor(0.3, 0.07, RDSEA.coral, 0, 0.44, -0.86, 0.25, 0, 0, { seg: 14 }).sph(0.13, RDSEA.coral, 0, 0.82, -0.8, 1.6, 0.8, 0.6, { seg: 8 });     // a coral-pink bow
}, { wings: (b, sx) => { b.sph(0.6, 0x8fdc72, sx * 0.5, 0, 0.1, 1.15, 0.14, 0.42, { seg: 10 }).sph(0.3, 0x6cbf58, sx * 0.72, 0.05, 0.12, 1, 0.12, 0.42, { seg: 8 }); }, wingAt: [0.5, 0.36, -0.5] });

// ---------- Chocolate Coast ----------
export const MILK = 0x7a4526, MILK_L = 0x93592f, DARKC = 0x4a2412, WHITEC = 0xfff0d8, FOIL = 0xf2c230, CARAMEL = 0xd9902f, BISC = 0xe0b070, WRAP = 0xd2302c;
// A strawberry dipped in chocolate, point down; (x, y, z) is its middle, s its size.
export function dippedInto(b, x, y, z, s = 1, choc = DARKC) {
  b.cone(0.3 * s, 0.62 * s, 0xe5283b, x, y, z, PI, 0, 0, { seg: 10 }).cone(0.31 * s, 0.4 * s, choc, x, y - 0.12 * s, z, PI, 0, 0, { seg: 10 });
  for (let i = 0; i < 5; i++) b.cone(0.07 * s, 0.22 * s, 0x3fa85a, x + Math.cos(i * 1.26) * 0.14 * s, y + 0.33 * s, z + Math.sin(i * 1.26) * 0.14 * s, Math.sin(i * 1.26) * 0.9, 0, -Math.cos(i * 1.26) * 0.9, { seg: 4 });
}
// A sandwich biscuit lying flat: two dark biscuits with cream between; (x, y, z) is the middle of its base.
export function sandwichInto(b, r, x, y, z) {
  b.cyl(r, r, r * 0.22, DARKC, x, y + r * 0.11, z, 0, 0, 0, { seg: 16 }).cyl(r * 0.93, r * 0.93, r * 0.16, WHITEC, x, y + r * 0.3, z, 0, 0, 0, { seg: 16 }).cyl(r, r, r * 0.22, DARKC, x, y + r * 0.49, z, 0, 0, 0, { seg: 16 });
  for (let i = 0; i < 8; i++) b.sph(r * 0.07, MILK, x + Math.cos(i * 0.785) * r * 0.72, y + r * 0.6, z + Math.sin(i * 0.785) * r * 0.72, 1, 0.5, 1, { seg: 5 });
}
def('chocBar', 'low', 1.6, 0.92, 0.6, (b) => {
  // a giant bar of chocolate on its edge, half out of its wrapper
  b.box(1.5, 0.86, 0.26, MILK, 0, 0.43, 0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) for (const sz of [-1, 1]) b.box(0.2, 0.2, 0.05, MILK_L, -0.02 + i * 0.235, 0.17 + j * 0.26, sz * 0.14);
  b.box(0.62, 0.9, 0.3, WRAP, -0.46, 0.45, 0).box(0.63, 0.3, 0.31, WHITEC, -0.46, 0.45, 0).box(0.07, 0.92, 0.32, FOIL, -0.13, 0.45, 0);
  for (let i = 0; i < 5; i++) b.cone(0.06, 0.14, FOIL, -0.08, 0.1 + i * 0.18, 0, 0, 0, -PI / 2, { seg: 4 });
  for (const sz of [-1, 1]) b.sph(0.09, 0x7a1a18, -0.46, 0.45, sz * 0.16, 1.6, 1, 0.3, { seg: 8 });
});
def('truffleBox', 'low', 1.5, 0.96, 1.2, (b) => {
  // an open box of chocolates
  b.box(1.36, 0.22, 1.0, 0xb5202c, 0, 0.11, 0.05).box(1.24, 0.04, 0.88, 0x3a1d10, 0, 0.23, 0.05);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const x = -0.4 + i * 0.4, z = -0.17 + j * 0.42, k = i + j * 3, c = [MILK, WHITEC, DARKC, DARKC, MILK, WHITEC][k];
    b.cyl(0.17, 0.13, 0.08, FOIL, x, 0.27, z, 0, 0, 0, { seg: 10 });
    if (k % 3 === 0) b.sph(0.15, c, x, 0.31, z, 1, 0.9, 1, { seg: 9 }); else if (k % 3 === 1) b.box(0.24, 0.16, 0.24, c, x, 0.36, z, 0, 0.5, 0); else b.cone(0.15, 0.24, c, x, 0.4, z, 0, 0, 0, { seg: 9 });
    b.sph(0.04, k % 2 ? 0xe5283b : WHITEC, x, k % 3 === 2 ? 0.51 : 0.45, z, 1, 0.7, 1, { seg: 5 });
  }
  b.box(1.36, 0.92, 0.05, 0xb5202c, 0, 0.6, -0.6, -0.36, 0, 0).box(0.12, 0.94, 0.06, FOIL, 0, 0.6, -0.59, -0.36, 0, 0).box(1.38, 0.12, 0.06, FOIL, 0, 0.62, -0.585, -0.36, 0, 0);
  for (const sx of [-1, 1]) b.sph(0.14, FOIL, sx * 0.14, 0.66, -0.56, 1.2, 0.7, 0.4, { seg: 7 });
});
def('cocoaMug', 'low', 1.4, 1.0, 1.1, (b) => {
  // a mug of hot chocolate piled with cream
  b.cyl(0.6, 0.5, 0.05, 0xffffff, 0, 0.025, 0, 0, 0, 0, { seg: 16 }).cyl(0.42, 0.36, 0.6, 0xe84a4a, 0, 0.35, 0, 0, 0, 0, { seg: 16 }).tor(0.17, 0.045, 0xe84a4a, 0.5, 0.36, 0, 0, 0, 0, { seg: 10 });
  for (let i = 0; i < 6; i++) b.sph(0.06, 0xffffff, Math.cos(i * 1.05 + 0.5) * 0.4, 0.26 + (i % 2) * 0.2, Math.sin(i * 1.05 + 0.5) * 0.4, 1, 1, 1, { seg: 6 });
  b.cyl(0.39, 0.39, 0.03, MILK, 0, 0.65, 0, 0, 0, 0, { seg: 14 });
  b.sph(0.3, WHITEC, 0, 0.72, 0, 1, 0.6, 1, { seg: 10 }).sph(0.21, WHITEC, 0.02, 0.86, 0, 1, 0.6, 1, { seg: 9 }).sph(0.11, WHITEC, 0, 0.96, 0.01, 1, 0.8, 1, { seg: 8 });
  b.box(0.09, 0.5, 0.03, BISC, 0.22, 0.86, -0.08, 0, 0, -0.4);
  for (let i = 0; i < 5; i++) b.box(0.03, 0.025, 0.09, DARKC, Math.cos(i * 1.4) * 0.18, 0.86 + (i % 2) * 0.06, Math.sin(i * 1.4) * 0.18, 0, i, 0);
});
def('cookies', 'low', 1.4, 0.95, 1.3, (b) => {
  // a wobbly stack of chocolate-chip cookies
  for (let i = 0; i < 4; i++) {
    const x = Math.sin(i * 2.1) * 0.08, z = Math.cos(i * 1.7) * 0.07, y = 0.11 + i * 0.22;
    b.cyl(0.56, 0.52, 0.2, i % 2 ? 0xd9a25a : 0xcf9548, x, y, z, 0, i, 0, { seg: 14 });
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + i; b.sph(0.065, DARKC, x + Math.cos(a) * 0.52, y + ((k % 3) - 1) * 0.04, z + Math.sin(a) * 0.52, 1, 1, 1, { seg: 5 }); }
    if (i === 3) for (let k = 0; k < 6; k++) { const a = k * 1.05, r = k % 2 ? 0.34 : 0.16; b.sph(0.07, DARKC, x + Math.cos(a) * r, y + 0.1, z + Math.sin(a) * r, 1, 0.6, 1, { seg: 5 }); }
  }
});
def('chocFountain', 'tall', 1.6, 2.8, 1.6, (b) => {
  // a chocolate fountain, with strawberries ready for dipping
  const SV = 0xdfe6ee;
  b.cyl(0.74, 0.6, 0.3, SV, 0, 0.15, 0, 0, 0, 0, { seg: 16 }).cyl(0.68, 0.68, 0.06, MILK, 0, 0.31, 0, 0, 0, 0, { seg: 16 }).cyl(0.1, 0.1, 2.3, SV, 0, 1.4, 0, 0, 0, 0, { seg: 8 });
  for (const [rt, rb, h, y] of [[0.44, 0.6, 0.7, 0.7], [0.3, 0.46, 0.6, 1.42], [0.16, 0.32, 0.55, 2.08]]) {
    b.cyl(rt, rb, h, MILK, 0, y, 0, 0, 0, 0, { seg: 16 }).cyl(rt + 0.07, rt * 0.6, 0.1, SV, 0, y + h / 2 + 0.03, 0, 0, 0, 0, { seg: 16 }).cyl(rt + 0.03, rt + 0.03, 0.03, MILK_L, 0, y + h / 2 + 0.09, 0, 0, 0, 0, { seg: 16 });
  }
  b.sph(0.17, MILK, 0, 2.48, 0, 1, 1.1, 1, { seg: 9 });
  for (let i = 0; i < 3; i++) dippedInto(b, Math.cos(i * 2.09 + 0.6) * 0.62, 0.62, Math.sin(i * 2.09 + 0.6) * 0.62, 0.55, MILK);
});
def('chocBunny', 'tall', 1.4, 2.75, 1.2, (b) => {
  // a chocolate bunny in gold foil, with a red ribbon and a bell
  const G = FOIL, GD = 0xd9a520;
  b.cyl(0.62, 0.66, 0.1, DARKC, 0, 0.05, 0, 0, 0, 0, { seg: 14 });
  b.sph(0.52, G, 0, 0.78, -0.04, 1, 1.28, 0.9, { seg: 14 }).sph(0.4, G, 0, 1.7, 0.08, 1, 1, 0.95, { seg: 14 }).sph(0.17, G, 0, 0.5, -0.5, 1, 1, 1, { seg: 8 });
  for (const sx of [-1, 1]) {
    b.sph(0.3, GD, sx * 0.34, 0.36, 0.1, 0.8, 1, 1.25, { seg: 10 }).sph(0.13, GD, sx * 0.2, 0.98, 0.4, 1, 1.4, 1, { seg: 8 });
    b.sph(0.14, G, sx * 0.17, 2.36, 0, 1, 3.0, 0.55, { seg: 9 }).sph(0.07, 0xff9fb0, sx * 0.17, 2.36, 0.07, 1, 3.4, 0.3, { seg: 7 });
    b.sph(0.055, 0x3a1d10, sx * 0.15, 1.78, 0.43, 1, 1.2, 0.5, { seg: 7 }).sph(0.1, 0xffe9a8, sx * 0.1, 1.6, 0.42, 1, 0.8, 0.6, { seg: 7 });
  }
  b.sph(0.05, 0xff7a9a, 0, 1.67, 0.47, 1.2, 0.8, 0.6, { seg: 6 });
  b.tor(0.32, 0.06, WRAP, 0, 1.36, 0.02, PI / 2, 0, 0, { seg: 14 }).sph(0.1, 0xffe27a, 0, 1.24, 0.36, 1, 1, 1, { seg: 8, glow: true, grad: 0.8 });
  for (const sx of [-1, 1]) b.sph(0.13, WRAP, sx * 0.16, 1.4, 0.3, 1.3, 0.8, 0.4, { seg: 7 });
});
def('foilEgg', 'tall', 1.6, 2.7, 1.6, (b) => {
  // a giant chocolate egg in bright foil, sitting in an egg cup with a bow on top
  b.cyl(0.5, 0.6, 0.1, 0xffffff, 0, 0.05, 0, 0, 0, 0, { seg: 14 }).cyl(0.2, 0.3, 0.3, 0xffffff, 0, 0.25, 0, 0, 0, 0, { seg: 10 }).cyl(0.62, 0.3, 0.55, 0xffffff, 0, 0.66, 0, 0, 0, 0, { seg: 16 }).tor(0.62, 0.035, 0x5ac8ff, 0, 0.93, 0, PI / 2, 0, 0, { seg: 16 });
  const band = (x, y) => { const v = (y - 0.62) / 1.9; return v < 0.24 ? 0x8a4fd0 : v < 0.3 ? FOIL : v < 0.5 ? (Math.floor((Math.atan2(x, 0.3) + 4) * 3) % 2 ? 0xff7ab8 : 0x8a4fd0) : v < 0.56 ? FOIL : v < 0.8 ? 0x5ac8ff : 0x8a4fd0; };
  b.add(new THREE.SphereGeometry(0.7, 20, 16), band, 0, 1.58, 0, 0, 0, 0, 1, 1.34, 1, { grad: 0.9 });
  for (let i = 0; i < 8; i++) b.sph(0.07, FOIL, Math.cos(i * 0.785) * 0.62, 2.0, Math.sin(i * 0.785) * 0.62, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) b.sph(0.2, WRAP, sx * 0.24, 2.58, 0, 1.3, 0.75, 0.5, { seg: 8 }).box(0.1, 0.4, 0.03, WRAP, sx * 0.14, 2.32, 0.1, 0.3, 0, sx * 0.5);
  b.sph(0.09, WRAP, 0, 2.56, 0, 1, 1, 1, { seg: 7 });
});
def('biscuitTower', 'tall', 1.5, 2.8, 1.5, (b) => {
  // a tottering tower of sandwich biscuits with a dipped strawberry on top
  for (let i = 0; i < 6; i++) sandwichInto(b, 0.62 - i * 0.02, Math.sin(i * 2.3) * 0.07, i * 0.38, Math.cos(i * 1.9) * 0.06);
  dippedInto(b, 0, 2.56, 0, 0.9);
});
def('cakeSlice', 'tall', 1.5, 2.6, 1.6, (b) => {
  // a slice of chocolate cake on a tall cake stand
  b.cyl(0.5, 0.62, 0.1, 0xffffff, 0, 0.05, 0, 0, 0, 0, { seg: 14 }).cyl(0.11, 0.16, 0.8, 0xffffff, 0, 0.5, 0, 0, 0, 0, { seg: 8 }).cyl(0.82, 0.7, 0.1, 0xffffff, 0, 0.95, 0, 0, 0, 0, { seg: 18 }).tor(0.82, 0.03, 0xff9fd0, 0, 1.0, 0, PI / 2, 0, 0, { seg: 18 });
  const wedge = (h, c, y, r = 1.42) => b.add(new THREE.CylinderGeometry(r, r, h, 6, 1, false, -0.42, 0.84), c, 0, y + h / 2, -0.72);
  wedge(0.36, DARKC, 1.0); wedge(0.1, WHITEC, 1.36, 1.38); wedge(0.36, DARKC, 1.46); wedge(0.1, WHITEC, 1.82, 1.38); wedge(0.34, DARKC, 1.92); wedge(0.09, MILK, 2.26, 1.44);
  b.sph(0.18, WHITEC, 0, 2.42, 0.4, 1, 0.8, 1, { seg: 8 }).sph(0.12, 0xe5283b, 0, 2.56, 0.4, 1, 1, 1, { seg: 7 }).cyl(0.01, 0.01, 0.16, 0x4f8a3a, 0.03, 2.7, 0.4, 0, 0, -0.3, { seg: 4 });
  for (let i = 0; i < 3; i++) b.sph(0.08, MILK, -0.3 + i * 0.3, 2.2 - (i % 2) * 0.1, 0.66 - Math.abs(i - 1) * 0.06, 1, 1.8, 0.6, { seg: 6 });      // icing running down the front
});
def('truffle', 'low', 1.1, 1.0, 1.0, (b) => {
  // a rolling chocolate truffle, drizzled with white chocolate
  b.sph(0.48, DARKC, 0, 0, 0, 1, 1, 1, { seg: 16, grad: 0.85 });
  for (let i = 0; i < 4; i++) b.tor(0.485, 0.022, WHITEC, 0, 0, 0, 0.5 + i * 0.5, i * 0.9, 0, { seg: 18, tseg: 4 });
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, ph = Math.acos(1 - 2 * u), th = i * 2.4; b.sph(0.04, FOIL, Math.sin(ph) * Math.cos(th) * 0.49, Math.cos(ph) * 0.49, Math.sin(ph) * Math.sin(th) * 0.49, 1, 1, 1, { seg: 5 }); }
}, { center: true });
def('chocDrop', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the flying jug pours: a great big chocolate drop
  b.sph(0.44, MILK, 0, -0.05, 0, 1, 0.9, 1, { seg: 14, grad: 0.85 }).cone(0.3, 0.42, MILK, 0, 0.42, 0, 0, 0, 0, { seg: 12 }).sph(0.07, MILK, 0.03, 0.62, 0, 1, 1, 1, { seg: 6 });
  b.sph(0.12, MILK_L, -0.16, 0.12, 0.34, 1, 1.4, 0.4, { seg: 7 });
}, { center: true });
def('cakeTrolley', 'low', 1.5, 0.98, 1.15, (b) => {
  // a runaway tea trolley with a chocolate cake on it
  b.box(1.4, 0.06, 1.0, 0xfff6ee, 0, 0.32, 0).box(1.4, 0.05, 1.0, 0xfff6ee, 0, 0.12, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.cyl(0.11, 0.11, 0.06, C.rubber, sx * 0.58, 0.11, sz * 0.46, PI / 2, 0, 0, { seg: 10 }); b.box(0.05, 0.3, 0.05, FOIL, sx * 0.64, 0.2, sz * 0.44); }
  for (const sz of [-1, 1]) b.cyl(0.022, 0.022, 0.5, FOIL, -0.68, 0.58, sz * 0.4);
  b.cyl(0.028, 0.028, 0.84, FOIL, -0.68, 0.84, 0, PI / 2, 0, 0);
  b.cyl(0.5, 0.5, 0.04, 0xffffff, 0.1, 0.37, 0, 0, 0, 0, { seg: 16 }).cyl(0.42, 0.42, 0.34, DARKC, 0.1, 0.56, 0, 0, 0, 0, { seg: 16 }).cyl(0.44, 0.44, 0.07, MILK, 0.1, 0.75, 0, 0, 0, 0, { seg: 16 });
  for (let i = 0; i < 8; i++) { const a = i * 0.785; b.sph(0.07, WHITEC, 0.1 + Math.cos(a) * 0.34, 0.83, Math.sin(a) * 0.34, 1, 0.9, 1, { seg: 6 }); b.sph(0.06, MILK, 0.1 + Math.cos(a + 0.4) * 0.43, 0.6, Math.sin(a + 0.4) * 0.43, 1, 1.8, 1, { seg: 5 }); }
  b.sph(0.08, 0xe5283b, 0.1, 0.87, 0, 1, 1, 1, { seg: 7 });
});
def('chocJug', 'deco', 2.2, 1.6, 1.4, (b) => {
  // a cheeky flying jug of chocolate sauce
  const CH = 0xfff6ee, BL = 0x4f8fe0;
  b.cyl(0.36, 0.5, 0.84, CH, 0, 0, 0, 0, 0, 0, { seg: 16 }).sph(0.5, CH, 0, -0.42, 0, 1, 0.3, 1, { seg: 14 }).cyl(0.37, 0.37, 0.06, MILK, 0, 0.42, 0, 0, 0, 0, { seg: 14 });
  b.tor(0.46, 0.035, BL, 0, -0.2, 0, PI / 2, 0, 0, { seg: 16 }).tor(0.385, 0.03, BL, 0, 0.3, 0, PI / 2, 0, 0, { seg: 16 });
  b.cone(0.16, 0.34, CH, 0, 0.36, 0.42, 1.0, 0, 0, { seg: 8 }).sph(0.09, MILK, 0, 0.3, 0.56, 1, 1.5, 1, { seg: 7 }).sph(0.06, MILK, 0, 0.12, 0.6, 1, 1.6, 1, { seg: 6 });
  b.tor(0.2, 0.05, CH, 0, 0, -0.48, 0, PI / 2, 0, { seg: 10 });
  for (const sx of [-1, 1]) {
    b.sph(0.11, 0xffffff, sx * 0.16, 0.05, 0.4, 1, 1.15, 0.5, { seg: 8, grad: 1 }).sph(0.055, 0x1b1f24, sx * 0.15, 0.03, 0.45, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.box(0.2, 0.04, 0.03, 0x3a1d10, sx * 0.16, 0.22, 0.42, 0, 0, sx * -0.4).sph(0.08, 0xff9fb0, sx * 0.3, -0.1, 0.4, 1, 0.7, 0.4, { seg: 6, grad: 1 });
  }
  b.tor(0.1, 0.022, 0x3a1d10, 0, -0.14, 0.47, 0, 0, PI, { arc: PI, seg: 7 });
}, {
  wings: (b, sx) => { for (let i = 0; i < 3; i++) b.sph(0.3 - i * 0.05, 0xffffff, sx * (0.3 + i * 0.26), 0.02 + i * 0.03, -i * 0.06, 1.25, 0.14, 0.62 - i * 0.1, { seg: 8 }); }, wingAt: [0.36, 0.1, 0],
});

// Chocolate Coast's showpieces (Version 46).
export const RDCHOC = { pink: 0xff8fb4, pinkL: 0xffc4d6, straw: 0xe5283b, cream: 0xfff3df, creamD: 0xf0d9b8, foilL: 0xffe07a, teal: 0x3fc1c0, violet: 0x8a4fd0 };
// A swirl of whipped cream standing at (x, y, z), about 2 r across.
export function rdCreamInto(b, x, y, z, r, c = RDCHOC.cream) {
  const pts = []; for (let i = 0; i < 22; i++) { const t = i / 21, a = t * PI * 6.4, q = r * 0.62 * (1 - t) ** 0.9; pts.push([x + Math.cos(a) * q, y + r * 0.26 + t * r * 1.25, z + Math.sin(a) * q]); }
  b.add(...rdTube(pts, (t) => r * (0.4 - 0.32 * t), 6, [c])).sph(r * 0.7, c, x, y + r * 0.28, z, 1, 0.5, 1, { seg: 8 });
}
def('rdChocBar', 'low', 1.7, 1.0, 0.7, (b) => {
  b.detail = 1.05;
  // a cheeky bar of chocolate peeping out of its foil, with a bite already gone
  const w = 0.42, h = 0.31;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { if (i === 3 && j === 2) continue; const x = -0.63 + i * w, y = 0.16 + j * h; b.box(w - 0.015, h - 0.015, 0.34, i % 2 === j % 2 ? MILK : MILK_L, x, y, 0).box(w * 0.66, h * 0.62, 0.42, i % 2 === j % 2 ? MILK_L : 0xa86a38, x, y, 0); }
  for (const [x, y] of [[0.5, 0.86], [0.66, 0.7], [0.8, 0.6]]) b.sph(0.1, 0xb87a48, x, y, 0, 1, 1, 1.75, { seg: 7 });
  b.box(1.76, 0.42, 0.5, RDCHOC.pink, 0, 0.21, 0).box(1.78, 0.12, 0.52, RDCHOC.cream, 0, 0.2, 0);
  for (let i = 0; i < 9; i++) b.cone(0.11, 0.2, i % 2 ? FOIL : RDCHOC.foilL, -0.78 + i * 0.195, 0.5, 0, 0, i, 0, { seg: 4 });
  rdFaceInto(b, -0.2, 0.7, 0.225, 0.95);
});
def('rdFountain', 'tall', 1.8, 3.0, 1.7, (b) => {
  b.detail = 1.05;
  // a three-tier chocolate fountain with chocolate curling over the lip of every bowl
  const SV = 0xf4f7fb, SD = 0xb9c6d2;
  b.cyl(0.5, 0.66, 0.24, SD, 0, 0.12, 0, 0, 0, 0, { seg: 16 }).cyl(0.13, 0.2, 2.4, SV, 0, 1.4, 0, 0, 0, 0, { seg: 10 });
  for (const [R, y] of [[0.86, 0.62], [0.62, 1.42], [0.4, 2.12]]) {
    b.sph(R, SV, 0, y, 0, 1, 0.36, 1, { seg: 16 }).cyl(R * 1.02, R * 1.02, 0.09, SD, 0, y + 0.03, 0, 0, 0, 0, { seg: 18 }).cyl(R * 0.95, R * 1.0, 0.1, MILK, 0, y + 0.1, 0, 0, 0, 0, { seg: 16 });
    const n = Math.round(R * 13); for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, L = R * (0.32 + 0.3 * ((i * 5) % 3) / 2); b.sph(R * 0.13, i % 2 ? MILK : MILK_L, Math.cos(a) * R * 1.0, y + 0.06 - L * 0.42, Math.sin(a) * R * 1.0, 1, L * 0.62 / (R * 0.13), 1, { seg: 5 }); }
  }
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.35; b.cyl(0.07, 0.11, 0.72, MILK_L, Math.cos(a) * 0.2, 2.42 - (i % 2) * 0.05, Math.sin(a) * 0.2, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3, { seg: 6 }); }
  b.sph(0.26, MILK, 0, 2.72, 0, 1, 0.9, 1, { seg: 10 }).sph(0.13, RDCHOC.straw, 0, 2.98, 0, 1, 1.1, 1, { seg: 8 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5; dippedInto(b, Math.cos(a) * 0.66, 0.84, Math.sin(a) * 0.66, 0.52, i % 2 ? WHITEC : DARKC); }
});
def('rdEgg', 'tall', 1.7, 2.8, 1.6, (b) => {
  b.detail = 1.05;
  // a giant foil egg in an egg cup, wrapped in clean bands of colour, with a chick peeping out of the top
  b.cyl(0.52, 0.64, 0.12, RDCHOC.cream, 0, 0.06, 0, 0, 0, 0, { seg: 16 }).cyl(0.2, 0.32, 0.32, RDCHOC.cream, 0, 0.26, 0, 0, 0, 0, { seg: 12 }).cyl(0.7, 0.3, 0.52, RDCHOC.teal, 0, 0.66, 0, 0, 0, 0, { seg: 18 }).tor(0.7, 0.055, RDCHOC.cream, 0, 0.92, 0, PI / 2, 0, 0, { seg: 18, tseg: 6 });
  for (let i = 0; i < 9; i++) b.sph(0.07, RDCHOC.cream, Math.cos(i * 0.698) * 0.55, 0.68, Math.sin(i * 0.698) * 0.55, 1, 1, 1, { seg: 6 });
  const R = 0.74, H = 1.02, Y = 1.62, ring = [RDCHOC.violet, FOIL, RDCHOC.pink, RDCHOC.cream, RDCHOC.pink, FOIL, RDCHOC.violet], N = 14, tri = (i) => ring[Math.min(6, Math.floor((i / N) * 9))];
  const pts = [], rad = []; for (let i = 0; i <= N; i++) { const a = -PI / 2 + (i / N) * PI * 0.8; pts.push([0, Y + Math.sin(a) * H, 0]); rad.push(Math.max(0.01, Math.cos(a) * R * (1 - 0.1 * Math.sin(a)))); }
  const [g] = rdTube(pts, rad, 18, [1]); b.add(g, (x, y, z, i) => tri((i / 3 / 36) | 0));
  for (let i = 0; i < 9; i++) { const a = i * 0.698; b.sph(0.1, i % 2 ? RDCHOC.violet : FOIL, Math.cos(a) * 0.73, 1.64, Math.sin(a) * 0.73, 1, 1, 1, { seg: 6 }); }
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2; b.cone(0.13, 0.24, RDCHOC.violet, Math.cos(a) * 0.44, 2.44, Math.sin(a) * 0.44, 0, 0, 0, { seg: 4 }); }
  b.sph(0.38, 0xffe25a, 0, 2.5, 0, 1, 1.02, 1, { seg: 12 }).cone(0.09, 0.2, 0xff8a2a, 0, 2.52, 0.42, PI / 2, 0, 0, { seg: 6 }).sph(0.08, 0xffe25a, 0, 2.9, 0, 0.6, 1.4, 0.6, { seg: 6 });
  for (const sx of [-1, 1]) b.sph(0.06, 0x2a1a1e, sx * 0.15, 2.62, 0.335, 1, 1.2, 0.5, { seg: 7, grad: 1 }).sph(0.022, 0xffffff, sx * 0.14, 2.645, 0.365, 1, 1, 1, { seg: 5, grad: 1 });
});
def('rdBiscuits', 'tall', 1.7, 2.9, 1.6, (b) => {
  b.detail = 1.05;
  // a wobbly tower of sandwich biscuits, each with its own filling, and the top one is enjoying the view
  const fill = [RDCHOC.cream, RDCHOC.pink, 0xffc04a, RDCHOC.cream, RDCHOC.teal]; let y = 0;
  for (let i = 0; i < 5; i++) {
    const x = Math.sin(i * 1.9) * 0.1, z = Math.cos(i * 2.3) * 0.07, r = 0.76 - i * 0.03, c = i % 2 ? BISC : MILK, cd = i % 2 ? 0xc8925a : DARKC;
    b.cyl(r, r, 0.17, c, x, y + 0.085, z, 0, 0, 0, { seg: 13 }).cyl(r * 0.93, r * 0.93, 0.15, fill[i], x, y + 0.24, z, 0, 0, 0, { seg: 12, sharp: true }).cyl(r, r, 0.17, c, x, y + 0.4, z, 0, 0, 0, { seg: 13 });
    for (let k = 0; k < 7; k++) { const a = k * 0.898 + i; b.sph(0.065, cd, x + Math.cos(a) * r, y + 0.085 + (k % 2) * 0.315, z + Math.sin(a) * r, 1, 1, 1, { seg: 5 }); }
    if (i % 2 === 0) for (let k = 0; k < 3; k++) b.sph(0.12, fill[i], x + Math.cos(k * 1.1 + 0.6 + i) * r * 0.95, y + 0.17, z + Math.sin(k * 1.1 + 0.6 + i) * r * 0.95, 1, 1.5, 0.8, { seg: 6 });
    y += 0.485;
  }
  rdFaceInto(b, 0.08, 1.72, 0.72, 0.95, { open: true });
  rdCreamInto(b, 0.05, y - 0.02, 0, 0.34); b.sph(0.12, RDCHOC.straw, 0.05, y + 0.5, 0, 1, 1, 1, { seg: 8 });
});
def('rdChocBlock', 'low', 2.2, 0.72, 0.7, (b) => {
  // one length of a bar of chocolate that lies right across the boards, iced along the top
  for (let i = 0; i < 3; i++) b.box(0.72, 0.56, 0.6, i % 2 ? MILK_L : MILK, -0.73 + i * 0.73, 0.28, 0).box(0.48, 0.34, 0.7, i % 2 ? 0xa86a38 : MILK_L, -0.73 + i * 0.73, 0.28, 0);
  b.box(2.2, 0.13, 0.7, RDCHOC.cream, 0, 0.6, 0);
  for (let i = 0; i < 6; i++) b.sph(0.13, RDCHOC.cream, -0.92 + i * 0.37, 0.54 - (i % 3) * 0.05, 0.33, 1.1, 1.3 + (i % 2) * 0.5, 0.45, { seg: 7 }).box(0.05, 0.05, 0.16, [RDCHOC.pink, RDCHOC.violet, RDCHOC.teal][i % 3], -0.9 + i * 0.36, 0.68, ((i * 7) % 5 - 2) * 0.1, 0, i, 0, { sharp: true });
});
def('rdPress', 'tall', 1.95, 3.3, 1.5, (b) => {
  // a stamping press from the chocolate works: a stout pink frame with a hopper on top; the head that thumps up and down in it is rdStamp
  const F = RDCHOC.teal, FD = 0x2a9a9c, SV = 0xe8eef4;
  b.box(1.9, 0.3, 1.4, FD, 0, 0.15, 0).box(1.4, 0.12, 1.1, SV, 0, 0.34, 0).box(1.0, 0.1, 0.86, MILK, 0, 0.42, 0);
  for (const sx of [-1, 1]) { b.box(0.26, 2.5, 0.7, F, sx * 0.82, 1.5, -0.1).box(0.12, 2.2, 0.76, SV, sx * 0.7, 1.45, -0.1); for (let i = 0; i < 4; i++) b.sph(0.06, FOIL, sx * 0.82, 0.6 + i * 0.6, 0.27, 1, 1, 0.6, { seg: 6 }); }
  b.box(1.95, 0.46, 1.0, F, 0, 2.7, -0.05).box(1.99, 0.1, 1.04, RDCHOC.cream, 0, 2.5, -0.05);
  b.cyl(0.66, 0.36, 0.42, RDCHOC.pink, 0, 3.08, -0.05, 0, 0, 0, { seg: 14 }).cyl(0.6, 0.6, 0.06, MILK, 0, 3.28, -0.05, 0, 0, 0, { seg: 14 });
  for (const [sx, c] of [[-0.6, 0xff5a5a], [0, 0xffd23f], [0.6, 0x7fe07a]]) b.sph(0.12, c, sx, 2.73, 0.46, 1, 1, 0.5, { seg: 8, glow: true, grad: 1 });
});
def('rdStamp', 'deco', 1.2, 0.8, 1.0, (b) => {
  // the head of the press: a jolly pink stamp on a piston
  b.box(1.16, 0.34, 0.98, RDCHOC.pink, 0, 0.28, 0).box(1.22, 0.12, 1.04, RDCHOC.cream, 0, 0.1, 0).cyl(0.2, 0.24, 0.9, 0xe8eef4, 0, 0.85, 0, 0, 0, 0, { seg: 12 });
  rdFaceInto(b, 0, 0.3, 0.5, 0.72);
});

// ---------- Moo Town ----------
export const COW_W = 0xfffaf2, COW_B = 0x2a2420, COW_BR = 0x9a5a2e, COW_P = 0xf7b6b8, HOOF = 0x3a2a22, HORN = 0xf0e2c0, STRAW = 0xe6c462, STRAW_D = 0xc9a13e;
// A friendly cow person, standing on two legs and facing +z. (x, y, z) is the ground under the hooves and s the size
// (1 is a grown-up, about 2.3 tall). o.top: the colour of the clothes; o.kind: 'dungarees', 'dress', 'jumper' or 'apron';
// o.hat: 'straw', 'cap', 'bow', 'flower' or 'chef'; o.brown: a brown-and-white cow; o.arm false leaves off the right arm
// (scenery adds it as a separate part, so that it can wave); o.specs: glasses.
export function cowInto(b, x, y, z, ry = 0, s = 1, o = {}) {
  const W = COW_W, B = o.brown ? COW_BR : COW_B, top = o.top ?? 0x3f7fd0, kind = o.kind || 'dungarees';
  b.at(x, y, z, ry, () => {
    for (const sx of [-1, 1]) b.cyl(0.13, 0.12, 0.62, kind === 'dungarees' ? top : W, sx * 0.19, 0.43, 0, 0, 0, 0, { seg: 8 }).cyl(0.15, 0.17, 0.16, HOOF, sx * 0.19, 0.08, 0.02, 0, 0, 0, { seg: 8 });
    b.sph(0.44, W, 0, 1.12, 0, 1, 1.2, 0.88, { seg: 14 });
    b.sph(0.22, B, -0.37, 1.3, 0.02, 0.4, 1.0, 0.9, { seg: 8 }).sph(0.24, B, 0.16, 1.0, -0.33, 1, 0.9, 0.4, { seg: 8 });
    if (kind === 'dungarees') {
      b.sph(0.455, top, 0, 0.9, 0, 1, 0.72, 0.9, { seg: 12 }).box(0.5, 0.42, 0.08, top, 0, 1.24, 0.37, -0.08, 0, 0);
      for (const sx of [-1, 1]) b.box(0.07, 0.52, 0.05, top, sx * 0.2, 1.52, 0.27, -0.42, 0, 0).sph(0.035, 0xffc928, sx * 0.2, 1.4, 0.4, 1, 1, 0.5, { seg: 6 });
    } else if (kind === 'dress') {
      b.cyl(0.3, 0.64, 0.82, top, 0, 0.88, 0, 0, 0, 0, { seg: 12 }).sph(0.455, top, 0, 1.24, 0, 1, 0.86, 0.9, { seg: 12 }).tor(0.26, 0.05, 0xffffff, 0, 1.58, 0.03, PI / 2, 0, 0, { seg: 12 });
      for (let i = 0; i < 6; i++) b.sph(0.05, 0xffffff, Math.cos(i * 1.05) * 0.5, 0.62 + (i % 2) * 0.1, Math.sin(i * 1.05) * 0.5, 1, 1, 1, { seg: 5 });
    } else if (kind === 'jumper') {
      b.sph(0.46, top, 0, 1.16, 0, 1, 1.02, 0.9, { seg: 12 });
      for (let i = 0; i < 2; i++) b.tor(0.445 - i * 0.03, 0.035, 0xffffff, 0, 1.05 + i * 0.26, 0, PI / 2, 0, 0, { seg: 14 });
    } else {
      b.sph(0.455, top, 0, 1.16, 0, 1, 1.02, 0.9, { seg: 12 }).box(0.56, 0.9, 0.06, 0xffffff, 0, 1.0, 0.39, -0.05, 0, 0).box(0.3, 0.2, 0.07, 0xffffff, 0, 1.5, 0.33, -0.3, 0, 0).box(0.2, 0.16, 0.07, 0xffd9e2, 0, 0.9, 0.42, -0.05, 0, 0);
    }
    b.cap(0.09, 0.42, kind === 'dungarees' ? W : top, -0.52, 1.26, 0.02, 0, 0, -0.34, { seg: 7 }).sph(0.1, HOOF, -0.63, 0.96, 0.02, 1, 1, 1, { seg: 7 });
    if (o.arm !== false) b.cap(0.09, 0.42, kind === 'dungarees' ? W : top, 0.62, 1.66, 0.02, 0, 0, -0.72, { seg: 7 }).sph(0.1, HOOF, 0.84, 1.92, 0.02, 1, 1, 1, { seg: 7 });
    // head
    b.sph(0.34, W, 0, 1.95, 0.04, 1, 0.95, 0.95, { seg: 14 }).sph(0.16, B, 0.17, 2.05, 0.2, 1, 1.1, 0.7, { seg: 8 }).sph(0.25, COW_P, 0, 1.82, 0.28, 1.12, 0.72, 0.75, { seg: 12 });
    b.tor(0.1, 0.02, 0x8a4a50, 0, 1.79, 0.45, 0.25, 0, PI, { arc: PI, seg: 8 }).sph(0.1, B, 0, 2.27, 0.1, 1.3, 0.7, 1, { seg: 7 });
    for (const sx of [-1, 1]) {
      b.sph(0.032, 0x8a4a50, sx * 0.09, 1.87, 0.46, 1, 1.3, 0.5, { seg: 6 });
      b.sph(0.078, 0xffffff, sx * 0.14, 2.04, 0.3, 1, 1.15, 0.5, { seg: 8 }).sph(0.04, 0x1b1f24, sx * 0.14, 2.03, 0.335, 1, 1, 0.5, { seg: 6 });
      b.sph(0.13, sx > 0 ? B : W, sx * 0.41, 2.02, 0, 1.5, 0.6, 0.5, { seg: 8 }).sph(0.07, COW_P, sx * 0.42, 2.02, 0.04, 1.4, 0.55, 0.4, { seg: 6 });
      b.cone(0.055, 0.22, HORN, sx * 0.2, 2.3, 0, 0, 0, sx * -0.5, { seg: 6 });
      if (o.specs) b.tor(0.1, 0.015, 0x3a2a22, sx * 0.14, 2.04, 0.36, 0, 0, 0, { seg: 10 });
    }
    b.tor(0.25, 0.035, 0xd2302c, 0, 1.64, 0.04, PI / 2 - 0.15, 0, 0, { seg: 12 }).cyl(0.06, 0.1, 0.13, 0xffc928, 0, 1.52, 0.3, 0, 0, 0, { seg: 8 });      // a collar and a bell
    b.cap(0.03, 0.4, W, 0, 0.78, -0.47, -0.6, 0, 0, { seg: 5 }).sph(0.075, B, 0, 0.55, -0.62, 1, 1.3, 1, { seg: 6 });
    if (o.hat === 'straw') b.cyl(0.52, 0.52, 0.04, STRAW, 0, 2.25, 0.02, 0, 0, 0, { seg: 14 }).cyl(0.25, 0.3, 0.2, STRAW, 0, 2.36, 0.02, 0, 0, 0, { seg: 12 }).cyl(0.305, 0.305, 0.06, 0xd2302c, 0, 2.3, 0.02, 0, 0, 0, { seg: 12 });
    else if (o.hat === 'cap') b.sph(0.3, 0x6f7a5a, 0, 2.24, 0, 1, 0.42, 1, { seg: 10 }).box(0.34, 0.04, 0.22, 0x6f7a5a, 0, 2.2, 0.3, 0.15, 0, 0);
    else if (o.hat === 'bow') { for (const sx of [-1, 1]) b.sph(0.11, 0xff5a8a, sx * 0.1, 2.32, 0.06, 1.2, 0.8, 0.5, { seg: 7 }); b.sph(0.05, 0xd2306a, 0, 2.32, 0.08, 1, 1, 1, { seg: 6 }); }
    else if (o.hat === 'flower') { b.sph(0.06, 0xffd23f, 0.27, 2.24, 0.14, 1, 1, 1, { seg: 6 }); for (let i = 0; i < 5; i++) b.sph(0.06, 0xffffff, 0.27 + Math.cos(i * 1.26) * 0.09, 2.24 + Math.sin(i * 1.26) * 0.09, 0.12, 1, 1, 0.4, { seg: 5 }); }
    else if (o.hat === 'chef') b.cyl(0.24, 0.22, 0.3, 0xffffff, 0, 2.4, 0, 0, 0, 0, { seg: 10 }).sph(0.3, 0xffffff, 0, 2.62, 0, 1, 0.6, 1, { seg: 9 });
  }, s);
}
// A milk churn; (x, y, z) is the middle of its base.
export function churnInto(b, x, y, z, s = 1) {
  const M = 0xc9d2d8, MD = 0x9aa6ae;
  b.cyl(0.3 * s, 0.32 * s, 0.6 * s, M, x, y + 0.3 * s, z, 0, 0, 0, { seg: 12 }).cyl(0.18 * s, 0.3 * s, 0.16 * s, M, x, y + 0.68 * s, z, 0, 0, 0, { seg: 12 }).cyl(0.2 * s, 0.18 * s, 0.1 * s, M, x, y + 0.81 * s, z, 0, 0, 0, { seg: 12 }).cyl(0.23 * s, 0.23 * s, 0.05 * s, MD, x, y + 0.88 * s, z, 0, 0, 0, { seg: 12 });
  b.tor(0.325 * s, 0.02 * s, MD, x, y + 0.12 * s, z, PI / 2, 0, 0, { seg: 12 }).tor(0.315 * s, 0.02 * s, MD, x, y + 0.5 * s, z, PI / 2, 0, 0, { seg: 12 });
  for (const sx of [-1, 1]) b.tor(0.07 * s, 0.018 * s, MD, x + sx * 0.3 * s, y + 0.66 * s, z, 0, 0, 0, { seg: 8 });
}
// A milk bottle with a foil top; (x, y, z) is the middle of its base, s its size (1 is 1 m tall).
export function bottleInto(b, x, y, z, s = 1, cap = 0xd2302c) {
  b.cyl(0.2 * s, 0.2 * s, 0.6 * s, 0xfffdf6, x, y + 0.3 * s, z, 0, 0, 0, { seg: 12 }).cyl(0.1 * s, 0.2 * s, 0.2 * s, 0xfffdf6, x, y + 0.7 * s, z, 0, 0, 0, { seg: 12 }).cyl(0.1 * s, 0.1 * s, 0.14 * s, 0xfffdf6, x, y + 0.87 * s, z, 0, 0, 0, { seg: 10 }).cyl(0.115 * s, 0.115 * s, 0.06 * s, cap, x, y + 0.97 * s, z, 0, 0, 0, { seg: 10 });
}
// A rectangular bale of hay tied with twine; (x, y, z) is the middle of its base.
export function baleInto(b, w, h, d, x, y, z, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.box(w, h, d, STRAW, 0, h / 2, 0);
    for (const sx of [-1, 1]) b.box(0.05, h + 0.03, d + 0.03, 0xb98a3a, sx * w * 0.28, h / 2, 0);
    for (let i = 0; i < 6; i++) b.box(0.05, 0.03, 0.26, STRAW_D, -w * 0.4 + i * w * 0.16, h + 0.012, ((i % 3) - 1) * d * 0.25, 0, i, 0);
  });
}
def('churns', 'low', 1.4, 0.95, 1.0, (b) => {
  churnInto(b, -0.36, 0, 0.05); churnInto(b, 0.34, 0, -0.08, 0.92);
  b.sph(0.3, 0xfffdf6, 0.3, 0.012, 0.42, 1, 0.04, 0.7, { seg: 8 });      // a little spilt milk
});
def('milkCrate', 'low', 1.4, 0.95, 1.0, (b) => {
  // a crate of milk bottles
  b.box(1.26, 0.1, 0.86, 0x4f8fe0, 0, 0.05, 0);
  for (const sx of [-1, 1]) b.box(0.07, 0.5, 0.86, 0x4f8fe0, sx * 0.6, 0.3, 0).box(1.26, 0.12, 0.07, 0x4f8fe0, 0, 0.46, sx * 0.4).box(1.26, 0.1, 0.07, 0x4f8fe0, 0, 0.2, sx * 0.4);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) bottleInto(b, -0.38 + i * 0.38, 0.1, -0.2 + j * 0.4, 0.82, (i + j) % 2 ? 0xd2302c : 0xf2c230);
});
def('trough', 'low', 1.7, 0.9, 1.0, (b) => {
  // a water trough with a rubber duck in it
  const WD = 0x8a5a3c, WDD = 0x6a4326;
  b.box(1.56, 0.5, 0.74, WD, 0, 0.45, 0).box(1.4, 0.04, 0.6, 0x5ac8e6, 0, 0.71, 0, 0, 0, 0, { grad: 1 });
  for (const sx of [-1, 1]) b.box(0.12, 0.72, 0.8, WDD, sx * 0.68, 0.36, 0).box(1.6, 0.08, 0.07, WDD, 0, 0.7, sx * 0.37);
  b.sph(0.13, 0xffd23f, 0.3, 0.8, 0.02, 1.2, 0.9, 1, { seg: 8 }).sph(0.085, 0xffd23f, 0.4, 0.93, 0.02, 1, 1, 1, { seg: 7 }).cone(0.035, 0.08, 0xff8a3c, 0.5, 0.92, 0.02, 0, 0, -PI / 2, { seg: 5 });
});
def('bigBottle', 'tall', 1.5, 2.8, 1.5, (b) => {
  // an enormous bottle of milk with a cow-patch label
  b.cyl(0.62, 0.62, 1.7, 0xfffdf6, 0, 0.85, 0, 0, 0, 0, { seg: 18 }).cyl(0.3, 0.62, 0.55, 0xfffdf6, 0, 1.97, 0, 0, 0, 0, { seg: 18 }).cyl(0.3, 0.3, 0.36, 0xfffdf6, 0, 2.42, 0, 0, 0, 0, { seg: 14 }).cyl(0.34, 0.34, 0.14, 0xd2302c, 0, 2.66, 0, 0, 0, 0, { seg: 14 }).cyl(0.33, 0.28, 0.06, 0xb5202c, 0, 2.76, 0, 0, 0, 0, { seg: 14 });
  b.cyl(0.635, 0.635, 0.8, 0x5ab0f0, 0, 0.95, 0, 0, 0, 0, { seg: 18 });
  for (const [a, y, r] of [[0.2, 1.05, 0.2], [1.3, 0.8, 0.16], [-0.9, 1.1, 0.18], [2.6, 1.0, 0.2], [-2.2, 0.85, 0.15], [3.6, 1.15, 0.13]]) b.sph(r, COW_B, Math.sin(a) * 0.62, y, Math.cos(a) * 0.62, 1, 1.1, 1, { seg: 7 });
  b.sph(0.14, 0xffffff, -0.25, 1.9, 0.42, 0.6, 1.8, 0.3, { seg: 6 });
});
def('hayStack', 'tall', 1.7, 2.7, 1.3, (b) => {
  // bales of hay piled up, with a pitchfork stuck in the top
  baleInto(b, 1.6, 0.85, 1.1, 0, 0, 0, 0.05); baleInto(b, 1.5, 0.85, 1.05, 0.04, 0.85, 0, -0.08); baleInto(b, 1.3, 0.8, 1.0, -0.05, 1.7, 0, 0.1);
  b.cyl(0.03, 0.03, 1.1, 0x8a5a3c, 0.3, 2.9, 0, 0, 0, 0.25, { seg: 6 });
});
def('scareCow', 'tall', 1.9, 2.9, 1.0, (b) => {
  // a scarecrow, made to look like a cow, with a crow's nest in its hat (it scares nobody)
  b.cyl(0.07, 0.07, 2.2, 0x8a5a3c, 0, 1.1, 0, 0, 0, 0, { seg: 6 }).cyl(0.05, 0.05, 1.8, 0x8a5a3c, 0, 1.75, 0, 0, 0, PI / 2, { seg: 6 });
  b.box(0.8, 1.0, 0.36, 0xd2302c, 0, 1.5, 0).box(0.82, 0.14, 0.38, 0xf2c230, 0, 1.2, 0);
  for (const sx of [-1, 1]) { b.box(0.62, 0.24, 0.26, 0xd2302c, sx * 0.62, 1.75, 0); for (let i = 0; i < 4; i++) b.box(0.03, 0.3, 0.03, STRAW, sx * (0.92 + (i % 2) * 0.06), 1.62 + (i % 2) * 0.1, (i - 1.5) * 0.06, 0, 0, sx * (0.6 + i * 0.3)); }
  for (let i = 0; i < 6; i++) b.box(0.04, 0.34, 0.03, STRAW, -0.3 + i * 0.12, 0.92, 0.1, 0, 0, (i - 2.5) * 0.12);
  b.sph(0.36, 0xfff6e0, 0, 2.36, 0.02, 1, 0.95, 0.9, { seg: 12 }).sph(0.24, COW_P, 0, 2.24, 0.26, 1.1, 0.7, 0.7, { seg: 10 }).sph(0.15, COW_B, 0.18, 2.46, 0.2, 1, 1.1, 0.6, { seg: 7 });
  for (const sx of [-1, 1]) { b.box(0.1, 0.03, 0.02, 0x1b1f24, sx * 0.14, 2.46, 0.33, 0, 0, 0.78).box(0.1, 0.03, 0.02, 0x1b1f24, sx * 0.14, 2.46, 0.33, 0, 0, -0.78); b.cone(0.05, 0.2, HORN, sx * 0.2, 2.7, 0, 0, 0, sx * -0.5, { seg: 6 }); }
  b.tor(0.1, 0.018, 0x8a4a50, 0, 2.21, 0.41, 0.25, 0, PI, { arc: PI, seg: 8 });
  b.cyl(0.56, 0.56, 0.04, STRAW, 0, 2.68, 0, 0, 0, 0.08, { seg: 12 }).cyl(0.26, 0.32, 0.22, STRAW, 0, 2.8, 0, 0, 0, 0.08, { seg: 10 });
});
def('milkFloat', 'tall', 1.9, 2.4, 2.6, (b) => {
  // the milk cart, loaded with crates and churns
  const BL = 0x5ab0f0;
  b.box(1.7, 0.5, 2.4, 0xfffdf6, 0, 0.62, 0).box(1.72, 0.14, 2.42, BL, 0, 0.9, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.3, 0.3, 0.16, 0x2a2f36, sx * 0.86, 0.3, sz * 0.75, 0, 0, PI / 2, { seg: 12 }).cyl(0.13, 0.13, 0.18, 0xd2302c, sx * 0.86, 0.3, sz * 0.75, 0, 0, PI / 2, { seg: 8 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.04, 0.04, 1.3, 0xdfe6ee, sx * 0.78, 1.6, sz * 1.1, 0, 0, 0, { seg: 6 });
  b.box(1.9, 0.12, 2.6, BL, 0, 2.3, 0);
  for (let i = 0; i < 5; i++) b.box(0.38, 0.14, 2.62, i % 2 ? 0xfffdf6 : BL, -0.76 + i * 0.38, 2.31, 0);
  churnInto(b, -0.42, 0.97, 0.7); churnInto(b, 0.38, 0.97, 0.75, 0.9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) bottleInto(b, -0.4 + i * 0.4, 0.97, -0.75 + j * 0.42, 0.8, i % 2 ? 0xd2302c : 0xf2c230);
  for (const [x, y, r] of [[-0.5, 0.6, 0.16], [0.3, 0.68, 0.2], [0.62, 0.5, 0.12]]) b.sph(r, COW_B, x, y, 1.2, 1, 1, 0.12, { seg: 7 });
});
def('butterChurn', 'tall', 1.4, 2.6, 1.4, (b) => {
  // an old wooden butter churn with a pat of butter on the stool beside it
  const WD = 0xb07a4a, WDD = 0x7a4f2c;
  b.cyl(0.42, 0.6, 1.7, WD, 0, 0.85, -0.1, 0, 0, 0, { seg: 14 });
  for (const y of [0.3, 0.9, 1.5]) b.tor(0.6 - y * 0.106 + 0.01, 0.03, 0x5a6068, 0, y, -0.1, PI / 2, 0, 0, { seg: 14 });
  b.cyl(0.46, 0.44, 0.1, WDD, 0, 1.74, -0.1, 0, 0, 0, { seg: 14 }).cyl(0.04, 0.04, 0.9, WDD, 0, 2.2, -0.1, 0, 0, 0, { seg: 6 }).cyl(0.04, 0.04, 0.5, WDD, 0, 2.6, -0.1, 0, 0, PI / 2, { seg: 6 });
  b.cyl(0.24, 0.24, 0.06, WDD, 0.42, 0.5, 0.46, 0, 0, 0, { seg: 10 });
  for (let i = 0; i < 3; i++) b.cyl(0.03, 0.03, 0.5, WDD, 0.42 + Math.cos(i * 2.09) * 0.17, 0.25, 0.46 + Math.sin(i * 2.09) * 0.17, 0, 0, 0, { seg: 5 });
  b.box(0.3, 0.14, 0.2, 0xffe27a, 0.42, 0.6, 0.46, 0, 0.4, 0);
});
def('roundBale', 'low', 1.2, 1.0, 1.0, (b) => {
  // a big round bale of hay, rolling down the lane
  b.cyl(0.5, 0.5, 1.0, STRAW, 0, 0, 0, 0, 0, PI / 2, { seg: 18 });
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) b.tor(0.14 + i * 0.14, 0.02, STRAW_D, sx * 0.505, 0, 0, 0, PI / 2, 0, { seg: 14, tseg: 4 });
  for (const x of [-0.25, 0.25]) b.tor(0.505, 0.018, 0xb98a3a, x, 0, 0, 0, PI / 2, 0, { seg: 18, tseg: 4 });
}, { center: true });
def('cornCob', 'low', 1.1, 1.0, 1.0, (b) => {
  // what the crows drop: a great big cob of corn
  b.cap(0.3, 0.44, 0xffd23f, 0, 0, 0, 0, 0, PI / 2, { seg: 12 });
  for (let i = 0; i < 6; i++) b.tor(0.3, 0.035, 0xf2b90f, -0.25 + i * 0.1, 0, 0, 0, PI / 2, 0, { seg: 12, tseg: 4 });
  for (let i = 0; i < 4; i++) b.cone(0.14, 0.5, 0x4fae56, -0.5, Math.sin(i * 1.57) * 0.16, Math.cos(i * 1.57) * 0.16, 0, 0, PI / 2 + 0.3, { seg: 5 });
}, { center: true });
def('calfScoot', 'low', 1.2, 0.98, 1.0, (b) => {
  // a calf whizzing along on a scooter; it faces +x
  b.box(0.9, 0.05, 0.22, 0xd2302c, 0, 0.14, 0);
  for (const sx of [-1, 1]) b.cyl(0.1, 0.1, 0.06, 0x2a2f36, sx * 0.42, 0.1, 0, PI / 2, 0, 0, { seg: 10 });
  b.cyl(0.02, 0.02, 0.72, 0xdfe6ee, 0.4, 0.5, 0, 0, 0, -0.12, { seg: 6 }).cyl(0.02, 0.02, 0.4, 0x2a2f36, 0.44, 0.86, 0, PI / 2, 0, 0, { seg: 6 });
  cowInto(b, -0.02, 0.16, 0, PI / 2, 0.36, { top: 0xf2c230, kind: 'jumper', hat: 'cap', arm: false });
  b.cap(0.035, 0.2, 0xf2c230, 0.24, 0.72, 0.14, 0, 0, -1.2, { seg: 5 }).cap(0.035, 0.2, 0xf2c230, 0.24, 0.72, -0.14, 0, 0, -1.2, { seg: 5 });
});
def('crow', 'deco', 2.4, 1.0, 1.5, (b) => {
  // a bossy crow in a straw hat, with a cob of corn to drop
  const K = 0x2a2a36, KD = 0x1b1b24;
  b.sph(0.36, K, 0, 0, 0, 0.95, 0.9, 1.4, { seg: 12 }).sph(0.26, K, 0, 0.2, 0.42, 1, 1, 1, { seg: 12 });
  b.cone(0.1, 0.34, 0xffb300, 0, 0.16, 0.74, PI / 2 + 0.15, 0, 0, { seg: 7 });
  for (const sx of [-1, 1]) {
    b.sph(0.08, 0xffffff, sx * 0.12, 0.28, 0.6, 1, 1, 0.5, { seg: 8, grad: 1 }).sph(0.04, 0x1b1f24, sx * 0.12, 0.27, 0.64, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.box(0.18, 0.04, 0.03, KD, sx * 0.12, 0.39, 0.6, 0, 0, sx * -0.45);
    b.cap(0.03, 0.1, 0xffb300, sx * 0.1, -0.34, 0.05, 0.3, 0, 0, { seg: 5 });
  }
  for (const k of [-1, 0, 1]) b.sph(0.2, KD, k * 0.12, 0.02, -0.62, 0.5, 0.12, 1.1, { seg: 7 });
  b.cyl(0.3, 0.3, 0.03, STRAW, 0, 0.42, 0.4, 0.1, 0, 0, { seg: 10 }).cyl(0.14, 0.17, 0.14, STRAW, 0, 0.5, 0.39, 0.1, 0, 0, { seg: 8 });
  b.cap(0.1, 0.2, 0xffd23f, 0, -0.44, 0.08, 0, 0, PI / 2, { seg: 8 });
}, {
  wings: (b, sx) => {
    b.sph(0.5, 0x2a2a36, sx * 0.56, 0, 0, 1.25, 0.09, 0.7, { seg: 10 });
    for (let i = 0; i < 4; i++) b.sph(0.18, 0x1b1b24, sx * (0.92 + i * 0.1), 0.005, 0.28 - i * 0.2, 1.3, 0.1, 0.5, { seg: 6 });
  }, wingAt: [0.2, 0.1, 0],
});

// Moo Town's showpieces (Version 46).
// A cow's head looking along +z, about 1 s across; (x, y, z) is its middle.
export function rdCowHeadInto(b, x, y, z, s = 1, o = {}) {
  const B = o.brown ? COW_BR : COW_B;
  b.at(x, y, z, o.ry || 0, () => {
    b.sph(0.42, COW_W, 0, 0, 0, 1, 1, 0.92, { seg: 14 }).sph(0.21, B, 0.2, 0.12, 0.23, 1, 1.15, 0.62, { seg: 9 }).sph(0.31, COW_P, 0, -0.17, 0.3, 1.15, 0.72, 0.72, { seg: 12 }).sph(0.13, B, 0, 0.4, 0.08, 1.4, 0.7, 1, { seg: 8 });
    for (const sx of [-1, 1]) {
      if (o.sleepy) b.tor(0.07, 0.02, 0x2a1a1e, sx * 0.17, 0.12, 0.375, 0, 0, PI, { arc: PI, seg: 7, tseg: 4 });
      else b.sph(0.1, 0xffffff, sx * 0.17, 0.12, 0.34, 1, 1.2, 0.5, { seg: 9, grad: 1 }).sph(0.055, 0x1b1f24, sx * 0.155, 0.11, 0.39, 1, 1.15, 0.4, { seg: 7, grad: 1 }).sph(0.02, 0xffffff, sx * 0.14, 0.14, 0.415, 1, 1, 0.6, { seg: 5, grad: 1 });
      b.sph(0.035, 0xa8505a, sx * 0.11, -0.1, 0.515, 1, 1.3, 0.5, { seg: 6 }).sph(0.17, sx > 0 ? B : COW_W, sx * 0.5, 0.1, -0.02, 1.4, 0.6, 0.5, { seg: 9 }).sph(0.1, COW_P, sx * 0.51, 0.1, 0.04, 1.3, 0.5, 0.4, { seg: 7 });
      b.add(...rdTube([[sx * 0.2, 0.36, 0], [sx * 0.33, 0.47, 0], [sx * 0.34, 0.62, 0]], (t) => 0.075 * (1 - 0.75 * t), 6, [HORN], 0, 1));
    }
    b.tor(0.12, 0.022, 0x8a3a46, 0, -0.22, 0.51, 0.2, 0, PI, { arc: PI, seg: 8, tseg: 4 });
  }, s);
}
// A bale of hay with straw sticking out of it and two bands of twine; (x, y, z) is the middle of its base.
export function rdBaleInto(b, w, h, d, x, y, z, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.box(w, h, d, 0xe8b93e, 0, h / 2, 0);
    for (let j = 0; j < 4; j++) for (const sz of [-1, 1]) b.box(w * 0.94, h * 0.1, 0.05, j % 2 ? 0xf5d368 : 0xcf9c2c, ((j * 3) % 2) * 0.03, h * (0.16 + j * 0.23), sz * d / 2, 0, 0, (j % 2 ? 1 : -1) * 0.02, { sharp: true });
    for (const sx of [-1, 1]) b.box(0.07, h + 0.05, d + 0.07, 0xc8452f, sx * w * 0.27, h / 2, 0, 0, 0, 0, { sharp: true });
    for (let i = 0; i < 10; i++) { const u = (i / 9 - 0.5) * w * 0.9; b.cone(0.035, 0.26, i % 2 ? 0xf5d368 : 0xe8b93e, u, h + 0.05, ((i * 5) % 4 - 1.5) * d * 0.2, (i % 3 - 1) * 0.7, 0, (i % 2 ? 1 : -1) * 0.6, { seg: 3 }).cone(0.03, 0.22, 0xf5d368, u, h * (0.2 + 0.16 * (i % 5)), d / 2 + 0.05, 1.2, 0, (i % 3 - 1) * 0.5, { seg: 3 }); }
  });
}
def('rdCowBath', 'low', 1.7, 1.05, 1.1, (b) => {
  b.detail = 1.05;
  // bath time: a calf up to the chin in bubbles, in a claw-footed tub, with a rubber duck
  b.at(0, 0, 0, 0, () => {
    b.sph(0.8, 0x4fb4ee, 0, 0.5, 0, 1, 0.5, 0.66, { seg: 16, t: 1 }).add(new THREE.TorusGeometry(0.78, 0.075, 6, 26), 0xffffff, 0, 0.6, 0, PI / 2, 0, 0, 1, 0.68, 1);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.sph(0.11, 0xffc83a, sx * 0.48, 0.09, sz * 0.3, 1, 0.9, 1.2, { seg: 7 });
    for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.12 + (i / 17) * 0.52; b.sph(0.15 + (i % 3) * 0.03, i % 4 === 3 ? 0xd9f1ff : 0xffffff, Math.cos(a) * r * 1.15, 0.64 + (i % 2) * 0.05, Math.sin(a) * r * 0.66, 1, 0.9, 1, { seg: 6 }); }
    rdCowHeadInto(b, -0.2, 0.86, 0.02, 0.56); b.sph(0.13, 0xffffff, -0.2, 1.1, 0.02, 1.3, 0.8, 1, { seg: 7 });
    b.sph(0.13, 0xffd23f, 0.45, 0.8, 0.14, 1.25, 0.9, 1, { seg: 8 }).sph(0.095, 0xffd23f, 0.55, 0.94, 0.14, 1, 1, 1, { seg: 8 }).cone(0.045, 0.1, 0xff7a2a, 0.67, 0.92, 0.14, 0, 0, -PI / 2, { seg: 5 });
    b.cyl(0.04, 0.04, 0.34, 0xffc83a, 0.76, 0.78, -0.12, 0, 0, 0, { seg: 6 }).cyl(0.04, 0.04, 0.24, 0xffc83a, 0.66, 0.95, -0.12, 0, 0, PI / 2, { seg: 6 });
  });
});
def('rdHayNap', 'tall', 1.85, 2.9, 1.4, (b) => {
  // bales of hay stacked up, with one of the calves fast asleep on the top
  rdBaleInto(b, 1.75, 0.82, 1.2, 0, 0, 0, 0.04); rdBaleInto(b, 1.55, 0.78, 1.1, 0.05, 0.82, 0, -0.1); rdBaleInto(b, 1.35, 0.42, 1.0, -0.03, 1.6, 0, 0.08);
  b.sph(0.42, COW_W, 0.16, 2.26, -0.1, 1.35, 0.72, 0.9, { seg: 12 }).sph(0.2, COW_B, 0.4, 2.42, 0.06, 1, 0.8, 0.9, { seg: 8 });
  for (const sx of [-1, 1]) b.cap(0.09, 0.2, COW_W, sx * 0.34 + 0.06, 2.06, 0.42, PI / 2, 0, 0, { seg: 6 }).sph(0.1, HOOF, sx * 0.34 + 0.06, 2.06, 0.6, 1, 1, 1, { seg: 7 });
  rdCowHeadInto(b, -0.16, 2.34, 0.28, 0.78, { sleepy: true });
  b.cyl(0.4, 0.4, 0.05, 0xf5d368, -0.16, 2.68, 0.2, -0.25, 0, 0.1, { seg: 12 }).cyl(0.2, 0.24, 0.2, 0xf5d368, -0.16, 2.78, 0.18, -0.25, 0, 0.1, { seg: 10 }).cyl(0.245, 0.245, 0.06, 0xd2302c, -0.16, 2.72, 0.19, -0.25, 0, 0.1, { seg: 10 });
});
def('rdShake', 'tall', 1.6, 3.2, 1.5, (b) => {
  // the milk bar's biggest milkshake, in a tall glass with a face on it
  b.cyl(0.6, 0.68, 0.14, 0xffffff, 0, 0.07, 0, 0, 0, 0, { seg: 16 }).cyl(0.72, 0.5, 1.9, 0xff9cc0, 0, 1.1, 0, 0, 0, 0, { seg: 20 }).cyl(0.62, 0.52, 0.5, 0xffc9dc, 0, 0.42, 0, 0, 0, 0, { seg: 20 }).tor(0.73, 0.06, 0xffffff, 0, 2.05, 0, PI / 2, 0, 0, { seg: 20, tseg: 6 });
  for (let i = 0; i < 10; i++) b.box(0.09, 1.7, 0.05, 0xffd6e4, Math.cos(i * 0.628 + 0.3) * 0.64, 1.12, Math.sin(i * 0.628 + 0.3) * 0.64, 0, PI / 2 - i * 0.628 - 0.3, 0, { sharp: true });
  rdCreamInto(b, 0, 2.0, 0, 0.66, 0xffffff); b.sph(0.17, 0xe5283b, 0.05, 3.0, 0, 1, 1, 1, { seg: 9 });
  b.add(...rdTube([[0.3, 2.1, -0.1], [0.42, 2.6, -0.12], [0.55, 3.0, -0.14], [0.85, 3.12, -0.16]], () => 0.075, 8, [0xd2302c, 0xffffff], 9));
  for (let i = 0; i < 9; i++) b.box(0.05, 0.05, 0.15, [0x5ab0f0, 0xffd23f, 0x7bd06a][i % 3], Math.cos(i * 0.7) * 0.46, 2.36 + (i % 2) * 0.12, Math.sin(i * 0.7) * 0.46, 0.4, i, 0, { sharp: true });
  rdFaceInto(b, 0, 1.4, 0.655, 1.25, { cheek: 0xff5f8f });
});
def('rdMilky', 'tall', 1.5, 2.95, 1.5, (b) => {
  // an enormous bottle of milk, very pleased with itself, in a cow-patch jersey
  b.cyl(0.66, 0.7, 1.75, 0xfffdf6, 0, 0.88, 0, 0, 0, 0, { seg: 20 }).cyl(0.31, 0.66, 0.6, 0xfffdf6, 0, 2.03, 0, 0, 0, 0, { seg: 20 }).cyl(0.31, 0.31, 0.3, 0xfffdf6, 0, 2.45, 0, 0, 0, 0, { seg: 16 });
  b.cyl(0.4, 0.42, 0.24, 0xd2302c, 0, 2.7, 0, 0, 0, 0, { seg: 16 }).cyl(0.3, 0.36, 0.1, 0xf0564a, 0, 2.86, 0, 0, 0, 0, { seg: 16 });
  for (const [a, y, r] of [[-0.95, 0.5, 0.3], [0.85, 0.42, 0.24], [2.2, 1.1, 0.3], [-2.2, 0.9, 0.34], [1.2, 1.5, 0.22], [-1.35, 1.45, 0.2], [3.3, 0.45, 0.25]]) b.sph(r, COW_B, Math.sin(a) * 0.6, y, Math.cos(a) * 0.6, 1, 1.1, 1, { seg: 8 });
  b.cyl(0.72, 0.72, 0.16, 0x4f9fe8, 0, 1.78, 0, 0, 0, 0, { seg: 20 }).cyl(0.1, 0.15, 0.22, 0xffc83a, 0, 1.62, 0.74, 0, 0, 0, { seg: 9 });
  rdFaceInto(b, 0, 1.2, 0.665, 1.35);
});
def('rdScareCow', 'tall', 1.95, 3.05, 1.0, (b) => {
  // a scarecow in a patched red coat, with a robin on his arm (he scares nobody)
  b.cyl(0.09, 0.11, 1.1, 0x8a5a3c, 0, 0.5, -0.06, 0, 0, 0, { seg: 7 }).sph(0.42, 0x7fbf4a, 0, 0, 0, 1.2, 0.3, 1, { seg: 9 });
  b.cyl(0.36, 0.56, 1.0, 0xd2302c, 0, 1.36, 0, 0, 0, 0, { seg: 12 }).box(0.3, 0.3, 0.06, 0x4f9fe8, -0.2, 1.2, 0.46, -0.18, 0, 0.12).box(0.24, 0.24, 0.06, 0xffc83a, 0.22, 1.5, 0.41, -0.18, 0, -0.2);
  b.cap(0.17, 1.35, 0xd2302c, 0, 1.72, 0, 0, 0, PI / 2, { seg: 9 }).tor(0.32, 0.09, 0xffc83a, 0, 1.92, 0, PI / 2, 0, 0, { seg: 12, tseg: 6 });
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) b.cone(0.05, 0.34, i % 2 ? 0xf5d368 : 0xe8b93e, sx * 0.92, 1.72 + (i - 2.5) * 0.05, (i % 3 - 1) * 0.07, 0, 0, sx * -(PI / 2) + (i - 2.5) * 0.24, { seg: 4 });
  for (let i = 0; i < 9; i++) b.cone(0.06, 0.36, i % 2 ? 0xf5d368 : 0xe8b93e, Math.cos(i * 0.7) * 0.46, 0.78, Math.sin(i * 0.7) * 0.46, PI, 0, 0, { seg: 4 });
  rdCowHeadInto(b, 0, 2.28, 0.06, 0.9);
  b.cyl(0.62, 0.62, 0.06, 0xf5d368, 0, 2.62, 0, -0.1, 0, 0.08, { seg: 14 }).cyl(0.26, 0.34, 0.3, 0xf5d368, -0.02, 2.78, 0, -0.1, 0, 0.08, { seg: 12 }).cyl(0.345, 0.345, 0.09, 0x4f9fe8, 0, 2.68, 0, -0.1, 0, 0.08, { seg: 12 });
  b.sph(0.14, 0x8a6a4a, 0.66, 2.02, 0, 1, 1, 1.1, { seg: 8 }).sph(0.1, 0xe8542f, 0.66, 2.0, 0.07, 1, 1, 0.8, { seg: 7 }).cone(0.03, 0.09, 0x2a2420, 0.66, 2.06, 0.18, PI / 2, 0, 0, { seg: 4 });
});
def('rdHayHop', 'low', 1.8, 0.78, 0.95, (b) => {
  // a bale to hop over, with daisies on it
  rdBaleInto(b, 1.7, 0.68, 0.85, 0, 0, 0, 0);
  for (const [x, z] of [[-0.5, 0.2], [0.1, 0.28], [0.56, 0.14]]) { for (let k = 0; k < 5; k++) b.sph(0.065, 0xffffff, x + Math.cos(k * 1.26) * 0.09, 0.73, z + Math.sin(k * 1.26) * 0.09, 1, 0.5, 1, { seg: 5 }); b.sph(0.055, 0xffb92a, x, 0.76, z, 1, 0.7, 1, { seg: 5 }); }
});
// The Moo Town parade: the bandleader with her baton, a drummer, a tuba player and flag wavers, all marching towards Robyn down the outside lanes.
const rdMarcher = (b, k) => {
  b.detail = 0.72;      // (there are a lot of them)
  const P = [{ top: 0xd2302c, kind: 'jumper' }, { top: 0x3f7fd0, kind: 'jumper', brown: true }, { top: 0xffc83a, kind: 'dress' }, { top: 0x3fae5a, kind: 'dungarees' }][k];
  cowInto(b, 0, 0, 0, 0, 0.98, { ...P, arm: k === 0 || k === 3 });
  // a tall bandsman's hat with a plume
  b.cyl(0.27, 0.23, 0.42, P.top, 0, 2.4, 0.02, 0, 0, 0, { seg: 12 }).cyl(0.29, 0.29, 0.08, 0xffc83a, 0, 2.24, 0.02, 0, 0, 0, { seg: 12 }).box(0.36, 0.05, 0.2, 0x2a2420, 0, 2.22, 0.27, 0.2, 0, 0).sph(0.12, 0xffffff, 0, 2.74, 0.02, 0.8, 1.6, 0.8, { seg: 7 }).sph(0.07, 0xffc83a, 0, 2.42, 0.28, 1, 1, 0.5, { seg: 6 });
  if (k === 0) b.cyl(0.035, 0.035, 1.0, 0xffffff, 0.84, 2.2, 0.1, 0.3, 0, 0.5, { seg: 6 }).sph(0.12, 0xffc83a, 0.6, 2.64, 0.24, 1, 1, 1, { seg: 8 });
  else if (k === 1) { b.cyl(0.52, 0.52, 0.42, 0xd2302c, 0, 1.06, 0.66, PI / 2, 0, 0, { seg: 16 }).cyl(0.5, 0.5, 0.45, 0xfff6e0, 0, 1.06, 0.66, PI / 2, 0, 0, { seg: 16 }).tor(0.52, 0.05, 0xffc83a, 0, 1.06, 0.88, 0, 0, 0, { seg: 16, tseg: 5 }); for (let i = 0; i < 4; i++) b.sph(0.13, COW_B, Math.cos(i * 1.7 + 0.5) * 0.28, 1.06 + Math.sin(i * 1.7 + 0.5) * 0.28, 0.88, 1.2, 1, 0.12, { seg: 7 }); for (const sx of [-1, 1]) b.cap(0.085, 0.4, 0x3f7fd0, sx * 0.56, 1.35, 0.32, 0.9, 0, sx * 0.3, { seg: 6 }).sph(0.11, 0xffffff, sx * 0.6, 1.1, 0.62, 1, 1, 1, { seg: 7 }); }
  else if (k === 2) { b.add(...rdTube([[0.1, 1.72, 0.5], [0.5, 1.4, 0.56], [0.3, 0.9, 0.52], [-0.3, 0.95, 0.5], [-0.5, 1.5, 0.4], [-0.5, 2.1, 0.34], [-0.46, 2.4, 0.4]], (t) => 0.06 + 0.12 * t * t, 8, [0xffc83a])).cone(0.44, 0.5, 0xffd86a, -0.44, 2.62, 0.44, PI + 0.25, 0, 0, { seg: 14 }).cap(0.085, 0.36, 0xffc83a, 0.5, 1.4, 0.3, 0.9, 0, 0.3, { seg: 6 }); }
  else { b.cyl(0.03, 0.03, 1.5, 0x8a5a3c, 0.84, 2.4, 0.02, 0, 0, 0, { seg: 5 }).box(0.04, 0.5, 0.8, 0xfffaf2, 0.84, 2.86, 0.42, 0, 0, 0); for (const [y, z, r] of [[2.92, 0.3, 0.12], [2.74, 0.55, 0.1], [2.98, 0.65, 0.08]]) b.sph(r, COW_B, 0.84, y, z, 0.3, 1, 1, { seg: 6 }); }
};
for (let k = 0; k < 4; k++) def('rdMarch' + k, 'tall', 1.5, 2.9, 1.3, (b) => rdMarcher(b, k));

// ---------- the Land of Mirrors ----------
export const MGOLD = 0xffd257, MGOLD_D = 0xe3a63a, MSILV = 0xe2eaf4, PEARL = 0xfbf6ff, GEMS = [0xff8fc8, 0x8fe6ff, 0xfff3a8, 0xc8a8ff, 0x9ff5c8];
const _g1 = new THREE.Color(), _g2 = new THREE.Color(), _gw = new THREE.Color(0xffffff);
// The colour of looking-glass: sky blue at the top fading to pearl at the foot, with streaks of light slanting across it.
export const glassCol = (y0, h, ph = 0) => (x, y, z) => {
  const u = Math.min(1, Math.max(0, (y - y0) / h)), t = (((x + z) * 0.33 + y * 0.3 + ph) % 1 + 1) % 1;
  const streak = Math.max(0, 1 - Math.abs(t - 0.42) / 0.11) + 0.7 * Math.max(0, 1 - Math.abs(t - 0.66) / 0.05);
  return _g1.set(0xdff3ff).lerp(_g2.set(0x4f9cf0), u).lerp(_gw, Math.min(1, streak) * 0.92);
};
// A flat pane of looking-glass, w wide and h high, standing on (x, y, z) and facing along z (turned by ry).
export function glassInto(b, w, h, x, y, z, ry = 0, ph = 0) {
  b.add(new THREE.BoxGeometry(w, h, 0.03, Math.min(12, Math.ceil(w * 5)), Math.min(16, Math.ceil(h * 5)), 1), glassCol(y, h, ph), x, y + h / 2, z, 0, ry, 0, 1, 1, 1, { glow: true, grad: 1 });
}
// A round or oval looking-glass, centred on (x, y, z).
export function ovalGlassInto(b, rx, ryy, x, y, z, ry = 0, ph = 0) {
  b.add(new THREE.SphereGeometry(1, 16, 12), glassCol(y - ryy, ryy * 2, ph), x, y, z, 0, ry, 0, rx, ryy, 0.035, { glow: true, grad: 1 });
}
// A mirror ball: every little facet catches the light differently.
const BALL = [0xffffff, 0x8fc0f0, 0xdfe8f2, 0x5a9be0, 0xffd0ea, 0xbfe8ff];
export function mirrorBallInto(b, r, x, y, z) {
  b.add(new THREE.IcosahedronGeometry(r, 2), (px, py, pz, i) => BALL[(Math.floor(i / 3) * 7 + Math.floor(i / 9)) % 6], x, y, z, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
}
// A cut gem.
export function gemInto(b, x, y, z, s, col, ry = 0, rz = 0) {
  b.add(new THREE.OctahedronGeometry(1), col, x, y + s * 0.62, z, 0, ry, rz, s * 0.5, s * 0.62, s * 0.5, { glow: true, grad: 0.6 });
  b.add(new THREE.OctahedronGeometry(1), 0xffffff, x, y + s * 0.9, z, 0, ry, rz, s * 0.2, s * 0.3, s * 0.2, { glow: true, grad: 1 });
}
// A four-pointed sparkle.
export function sparkleInto(b, x, y, z, s, col = 0xffffff) {
  b.add(new THREE.OctahedronGeometry(1), col, x, y, z, 0, 0, 0, s * 0.16, s, s * 0.16, { glow: true, grad: 1 });
  b.add(new THREE.OctahedronGeometry(1), col, x, y, z, 0, 0, 0, s, s * 0.16, s * 0.16, { glow: true, grad: 1 });
}
// A colour mixed towards white (k above 0) or darkened (k below 0).
export const tone = (c, k) => { const q = new THREE.Color(c); return (k > 0 ? q.lerp(_gw, k) : q.multiplyScalar(1 + k)).getHex(); };
// Colours for the faces of a cut stone: every flat face (n corners each) takes the next of a few tones, so it sparkles like a gem.
const facets = (c, n = 3) => { const T = [0.05, 0.42, -0.2, 0.68, -0.08, 0.26, -0.3, 0.5].map((k) => tone(c, k)); return (x, y, z, i) => T[(Math.floor(i / n) * 3) % 8]; };
// A six-sided crystal growing up from (x, y, z), h high, leaning by rz and rx.
export function shardInto(b, x, y, z, h, r, col, rz = 0, rx = 0) {
  const o = { glow: true, grad: 0.78 }, e = new THREE.Euler(rx, 0, rz), up = (k) => new THREE.Vector3(0, k, 0).applyEuler(e);
  const p = up(h * 0.36), q = up(h * 0.86);
  b.add(new THREE.CylinderGeometry(r, r * 0.86, h * 0.72, 6, 1, true).toNonIndexed(), facets(col, 6), x + p.x, y + p.y, z + p.z, rx, 0, rz, 1, 1, 1, o);
  b.add(new THREE.ConeGeometry(r, h * 0.28, 6, 1, true).toNonIndexed(), facets(tone(col, 0.45), 6), x + q.x, y + q.y, z + q.z, rx, 0, rz, 1, 1, 1, o);
}
// A cut stone, s across, sitting at (x, y, z).
export function stoneInto(b, x, y, z, s, col, ry = 0, rz = 0) {
  b.add(new THREE.IcosahedronGeometry(0.5, 0), facets(col), x, y + s * 0.42, z, 0.3, ry, rz, s, s * 0.9, s, { glow: true, grad: 0.85 });
}
// A gold scallop shell of beads, to crown a frame: n beads fanned out over radius r.
const fanInto = (b, x, y, z, r, n = 5, c = MGOLD) => { for (let i = 0; i < n; i++) { const a = PI * (i + 0.5) / n; b.cap(r * 0.2, r * 0.5, i % 2 ? MGOLD_D : c, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, z, 0, 0, a - PI / 2, { seg: 6 }); } b.sph(r * 0.28, 0xff8fc8, x, y + r * 0.08, z + r * 0.16, 1, 1, 0.7, { seg: 8 }); };
def('handMirror', 'low', 1.5, 0.98, 1.0, (b) => {
  // a giant hand mirror having a rest on a velvet cushion; it has seen itself, and likes what it sees
  b.add(new THREE.SphereGeometry(1, 14, 8), 0x8a5ae0, 0, 0.17, -0.02, 0, 0, 0, 0.74, 0.2, 0.46);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.sph(0.08, MGOLD, sx * 0.62, 0.15, sz * 0.34 - 0.02, 1, 1, 1, { seg: 7 }).cone(0.05, 0.12, MGOLD_D, sx * 0.7, 0.07, sz * 0.4 - 0.02, 0, 0, sx * 0.5, { seg: 6 });
  b.at(0, 0.58, 0, 0, () => {
    const t = -0.42;
    b.cyl(0.47, 0.47, 0.12, 0xff7ab8, 0, 0, -0.03, PI / 2 + t, 0, 0, { seg: 22 }).tor(0.44, 0.065, MGOLD, 0, 0, 0.02, t, 0, 0, { seg: 24 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6 + 0.26, yy = Math.sin(a) * 0.445; b.sph(0.045, PEARL, Math.cos(a) * 0.445, yy * Math.cos(t) - 0.085 * Math.sin(t), 0.085 * Math.cos(t) + yy * Math.sin(t), 1, 1, 1, { seg: 6 }); }
    b.add(new THREE.SphereGeometry(1, 18, 10), glassCol(-0.4, 0.8), 0, 0.02, 0.05, t, 0, 0, 0.385, 0.385, 0.03, { glow: true, grad: 1 });
    for (const sx of [-1, 1]) b.sph(0.05, 0x2a3a6a, sx * 0.13, 0.1, 0.075, 1, 1.5, 0.5, { glow: true, seg: 7, grad: 1 }).sph(0.055, 0xff9fc8, sx * 0.23, -0.02, 0.115, 1.2, 0.7, 0.3, { glow: true, seg: 6, grad: 1 });
    b.tor(0.1, 0.02, 0x2a3a6a, 0, -0.01, 0.125, t, 0, PI, { arc: PI, seg: 8, glow: true, grad: 1 });
  });
  b.cyl(0.075, 0.1, 0.44, MGOLD, 0, 0.13, 0.42, PI / 2 - 0.25, 0, 0, { seg: 9 }).sph(0.1, MGOLD_D, 0, 0.21, 0.26, 1.5, 1, 0.8, { seg: 8 });
});
def('gemPile', 'low', 1.5, 0.98, 1.0, (b) => {
  // a jewel box, open, with a looking-glass in its lid and cut stones piled up in it
  const P = 0x7a5ad8, D = 0x5a3cb0;
  b.box(1.42, 0.42, 0.84, P, 0, 0.27, 0.02).box(1.48, 0.08, 0.9, MGOLD, 0, 0.48, 0.02).box(1.48, 0.08, 0.9, MGOLD, 0, 0.08, 0.02).box(1.2, 0.05, 0.62, 0xff7ab8, 0, 0.5, 0.02);
  for (const sx of [-1, 1]) { b.box(0.1, 0.44, 0.88, MGOLD_D, sx * 0.44, 0.27, 0.025); for (const sz of [-1, 1]) b.sph(0.08, MGOLD_D, sx * 0.64, 0.05, sz * 0.36, 1, 0.8, 1, { seg: 6 }); }
  b.cyl(0.13, 0.13, 0.05, MGOLD, 0, 0.34, 0.46, PI / 2, 0, 0, { seg: 12 }).box(0.05, 0.1, 0.03, D, 0, 0.33, 0.49);
  b.box(1.42, 0.52, 0.09, P, 0, 0.72, -0.44, -0.12, 0, 0).box(1.46, 0.06, 0.12, MGOLD, 0, 0.96, -0.47, -0.12, 0, 0);
  b.add(new THREE.BoxGeometry(1.22, 0.4, 0.03, 8, 4, 1), glassCol(0.5, 0.45), 0, 0.72, -0.385, -0.12, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
  for (const [x, z, s, i] of [[-0.42, 0.1, 0.4, 0], [0.43, 0.12, 0.42, 1], [-0.06, 0.18, 0.46, 3], [-0.24, -0.16, 0.36, 4], [0.24, -0.16, 0.38, 2]]) stoneInto(b, x, 0.44, z, s, GEMS[i], i * 0.9, i * 0.3);
  stoneInto(b, 0.12, 0.62, 0.02, 0.32, 0xff5fa8, 0.4, 0.3);
  for (let i = 0; i < 6; i++) b.sph(0.055, PEARL, 0.5 + Math.sin(i * 0.5) * 0.09, 0.5 - i * 0.075, 0.46 + Math.sin(i) * 0.02, 1, 1, 1, { seg: 6 });
  sparkleInto(b, 0.16, 0.84, 0.2, 0.13);
});
def('glassBricks', 'low', 1.6, 0.96, 0.9, (b) => {
  // a little wall of coloured glass bricks, lit up from inside, with a snail made of crystal having a slide along the top
  const cs = [0x6fc8ff, 0xff9fd0, 0xb89cff, 0x7fe6c8, 0xffc48f];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3 - j; i++) {
    const x = (i - (2 - j) / 2) * 0.52, y = 0.21 + j * 0.36, c = cs[(i + j * 3) % 5];
    b.box(0.5, 0.35, 0.56, tone(c, -0.25), x, y, 0).box(0.42, 0.27, 0.58, c, x, y, 0, 0, 0, 0, { glow: true, grad: 0.8 }).box(0.26, 0.13, 0.6, tone(c, 0.62), x + 0.02, y + 0.02, 0, 0, 0, 0, { glow: true, grad: 1 });
    b.box(0.1, 0.04, 0.61, 0xffffff, x - 0.13, y + 0.09, 0, 0, 0, 0.5, { glow: true, grad: 1 });
  }
  b.box(1.6, 0.06, 0.7, MGOLD, 0, 0.03, 0);
  b.cap(0.06, 0.3, 0xdff3ff, 0.0, 0.8, 0, 0, 0, PI / 2, { seg: 7 }).sph(0.15, 0xc8a8ff, 0.04, 0.88, 0, 1, 1, 0.7, { seg: 9 }).tor(0.09, 0.022, 0xffffff, 0.04, 0.88, 0.09, 0, 0, 0, { seg: 10, tseg: 4 });
  for (const sz of [-1, 1]) b.cyl(0.012, 0.012, 0.12, 0xdff3ff, -0.22, 0.9, sz * 0.05, 0, 0, 0.3, { seg: 4 }).sph(0.03, 0x2a3a6a, -0.24, 0.96, sz * 0.05, 1, 1, 1, { seg: 5 });
});
def('miniBall', 'low', 1.2, 0.98, 1.0, (b) => {
  // a little mirror ball in a gold cradle
  b.cyl(0.4, 0.46, 0.1, MGOLD_D, 0, 0.05, 0, 0, 0, 0, { seg: 12 }).cyl(0.07, 0.1, 0.2, MGOLD, 0, 0.18, 0, 0, 0, 0, { seg: 8 }).tor(0.26, 0.04, MGOLD, 0, 0.3, 0, PI / 2, 0, 0, { seg: 14 });
  mirrorBallInto(b, 0.36, 0, 0.6, 0);
  sparkleInto(b, 0.3, 0.86, 0.22, 0.14); sparkleInto(b, -0.32, 0.5, 0.26, 0.1);
});
def('standMirror', 'tall', 1.7, 2.9, 1.0, (b) => {
  // a tall dressing mirror in a gold and rose frame, crowned with a shell and standing on lion's feet
  for (const sx of [-1, 1]) {
    b.cyl(0.1, 0.12, 2.0, MGOLD, sx * 0.68, 1.2, 0, 0, 0, 0, { seg: 9 }).cyl(0.13, 0.13, 0.1, 0xff7ab8, sx * 0.68, 1.2, 0, 0, 0, 0, { seg: 9 }).sph(0.15, MGOLD_D, sx * 0.68, 2.24, 0, 1, 1, 1, { seg: 8 }).sph(0.07, PEARL, sx * 0.68, 2.42, 0, 1, 1, 1, { seg: 6 });
    b.cap(0.09, 0.7, MGOLD_D, sx * 0.68, 0.16, 0, PI / 2, 0, 0, { seg: 7 });
    for (const sz of [-1, 1]) { b.sph(0.13, MGOLD, sx * 0.68, 0.1, sz * 0.4, 1, 0.75, 1.2, { seg: 8 }); for (let i = -1; i <= 1; i++) b.sph(0.045, PEARL, sx * 0.68 + i * 0.08, 0.05, sz * 0.52, 1, 0.8, 1, { seg: 5 }); }
    b.tor(0.13, 0.035, MGOLD, sx * 0.5, 0.36, 0.05, 0, 0, 0, { seg: 10 });
  }
  b.box(1.34, 0.16, 0.16, MGOLD, 0, 0.36, 0).box(1.24, 1.86, 0.1, 0xff7ab8, 0, 1.34, -0.04).cyl(0.64, 0.64, 0.1, 0xff7ab8, 0, 2.2, -0.04, PI / 2, 0, 0, { seg: 24 });
  b.tor(0.62, 0.07, MGOLD, 0, 2.2, 0.02, 0, 0, 0, { arc: PI, seg: 18 });
  glassInto(b, 1.1, 1.8, 0, 0.44, 0.02);
  b.add(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 20, 1, false, PI / 2, PI), glassCol(0.44, 2.3), 0, 2.22, 0.02, PI / 2, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
  fanInto(b, 0, 2.72, 0.02, 0.34);
  sparkleInto(b, -0.3, 2.3, 0.08, 0.17);
});
def('mirrorPillar', 'tall', 1.3, 2.9, 1.3, (b) => {
  // an obelisk of looking-glass
  b.box(1.2, 0.2, 1.2, MGOLD_D, 0, 0.1, 0).box(1.0, 0.14, 1.0, MGOLD, 0, 0.27, 0);
  b.add(new THREE.CylinderGeometry(0.42, 0.62, 2.2, 4, 8), glassCol(0.34, 2.2), 0, 1.44, 0, 0, PI / 4, 0, 1, 1, 1, { glow: true, grad: 1 });
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; b.cyl(0.03, 0.035, 2.22, MGOLD, Math.sin(a) * 0.52, 1.44, Math.cos(a) * 0.52, Math.cos(a) * -0.09, 0, Math.sin(a) * 0.09, { seg: 5 }); }
  b.box(0.66, 0.08, 0.66, MGOLD, 0, 2.56, 0).cone(0.44, 0.36, MGOLD_D, 0, 2.78, 0, 0, PI / 4, 0, { seg: 4 });
  sparkleInto(b, 0.38, 2.2, 0.45, 0.2);
});
def('wonkyMirror', 'tall', 1.6, 2.7, 1.0, (b) => {
  // a wobbly mirror from the hall of mirrors, in a striped frame
  for (const sx of [-1, 1]) for (let i = 0; i < 8; i++) b.cyl(0.1, 0.1, 0.3, i % 2 ? 0xfffdf6 : 0xe5383b, sx * 0.7, 0.3 + i * 0.3, 0, 0, 0, 0, { seg: 8 });
  b.box(1.6, 0.16, 0.5, 0x3a4a8a, 0, 0.08, 0).box(1.62, 0.2, 0.3, 0x3a4a8a, 0, 2.6, 0);
  for (let i = 0; i < 5; i++) b.sph(0.07, i % 2 ? 0xffe27a : 0xffffff, -0.6 + i * 0.3, 2.62, 0.17, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
  b.box(1.24, 2.34, 0.05, 0xb8c4d0, 0, 1.33, -0.04);
  // the glass bulges in and out
  b.add(new THREE.BoxGeometry(1.2, 2.3, 0.03, 8, 16, 1), glassCol(0.18, 2.3, 0.3), 0, 1.33, 0, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
  for (const [y, r, c] of [[0.75, 0.42, 0xd8f0ff], [1.5, 0.3, 0xffffff], [2.1, 0.22, 0xd8f0ff]]) b.add(new THREE.SphereGeometry(1, 12, 8), glassCol(y - r, r * 2, y), 0, y, 0.02, 0, 0, 0, r * 1.15, r, 0.05, { glow: true, grad: 1 });
});
def('prismTower', 'tall', 1.5, 2.85, 1.2, (b) => {
  // crystals growing out of a pearl rock, every face a different shade
  b.sph(0.7, PEARL, 0, 0.1, 0, 1, 0.36, 0.86, { seg: 10 }).sph(0.3, 0xe0d4f5, 0.5, 0.1, 0.3, 1, 0.6, 1, { seg: 7 }).sph(0.24, 0xe0d4f5, -0.52, 0.08, 0.32, 1, 0.6, 1, { seg: 7 });
  for (const [x, z, h, r, i, rz, rx] of [[0, -0.05, 2.7, 0.3, 1, 0.02, 0], [-0.32, 0.04, 1.8, 0.22, 0, 0.22, 0], [0.34, 0, 2.0, 0.23, 3, -0.2, 0], [0.12, 0.3, 1.15, 0.18, 4, -0.08, 0.2], [-0.2, 0.32, 0.85, 0.15, 2, 0.2, 0.3], [-0.12, -0.3, 1.5, 0.2, 4, 0.1, -0.15]]) shardInto(b, x, 0.12, z, h, r, GEMS[i], rz, rx);
  sparkleInto(b, -0.5, 2.0, 0.3, 0.22); sparkleInto(b, 0.55, 1.3, 0.35, 0.15);
});
// The three pieces of the set piece (see src/levels/wonders.js). A looking-glass on wheels that turns a ray of light round a corner:
// it stands on the shoulder of the pier, so it is never in a lane.
def('rayMirror', 'deco', 0.6, 0.05, 3.0, (b) => {
  // (the glass faces +x, and is 2.4 m wide along z)
  b.box(0.5, 0.12, 2.6, MGOLD_D, 0, 0.2, 0);
  for (const sz of [-1, 1]) { b.cyl(0.16, 0.16, 0.12, 0x5a3cb0, 0, 0.16, sz * 1.0, PI / 2, 0, 0, { seg: 12 }).cyl(0.09, 0.11, 2.7, MGOLD, 0, 1.55, sz * 1.24, 0, 0, 0, { seg: 8 }).sph(0.19, 0xff7ab8, 0, 2.98, sz * 1.24, 1, 1, 1, { seg: 8 }).sph(0.09, PEARL, 0, 3.2, sz * 1.24, 1, 1, 1, { seg: 6 }); }
  b.box(0.12, 2.5, 2.36, 0x7a5ad8, 0, 1.58, 0).box(0.18, 0.14, 2.5, MGOLD, 0, 0.36, 0).box(0.18, 0.14, 2.5, MGOLD, 0, 2.84, 0);
  b.at(0.07, 0, 0, PI / 2, () => { glassInto(b, 2.2, 2.32, 0, 0.44, 0); fanInto(b, 0, 2.9, 0, 0.55, 7); });
}, {});
def('lightRay', 'deco', 0.5, 0.03, 3.0, (b) => {
  // a ray of light lying along the boards, one metre long (it is stretched to fit): white in the middle, with the rainbow down its sides
  const C7 = [0xff6f9f, 0xffb06a, 0xfff08a, 0xffffff, 0x8ff5b8, 0x7fd8ff, 0xb89cff];
  for (let k = 0; k < 8; k++) C7.forEach((c, i) => b.box(0.105, 0.012, 0.126, c, (i - 3) * 0.1, 0.03, -0.0625 - k * 0.125, 0, 0, 0, { glow: true, grad: 1, sharp: true }));
}, {});
def('prismBlock', 'tall', 1.5, 2.7, 1.3, (b) => {
  // the great prism that splits the light in two
  b.cyl(0.78, 0.84, 0.24, MGOLD_D, 0, 0.12, 0, 0, 0, 0, { seg: 14 }).cyl(0.66, 0.7, 0.16, MGOLD, 0, 0.32, 0, 0, 0, 0, { seg: 14 });
  b.add(new THREE.CylinderGeometry(0.62, 0.62, 1.8, 3, 1, true).toNonIndexed(), (x, y, z, i) => [0x8fe6ff, 0xffa8d8, 0xc8b0ff][Math.floor(i / 6) % 3], 0, 1.3, 0, 0, PI, 0, 1, 1, 1, { glow: true, grad: 0.75 });
  b.add(new THREE.ConeGeometry(0.62, 0.42, 3, 1, true).toNonIndexed(), (x, y, z, i) => [0xdff8ff, 0xffe0f2, 0xe8dcff][Math.floor(i / 6) % 3], 0, 2.41, 0, 0, PI, 0, 1, 1, 1, { glow: true, grad: 0.9 });
  sparkleInto(b, 0, 1.6, 0.66, 0.34); sparkleInto(b, 0.3, 2.5, 0.2, 0.2);
});
def('vanity', 'tall', 1.8, 2.6, 1.1, (b) => {
  // a dressing table with a round mirror ringed with light bulbs
  b.box(1.7, 0.1, 0.8, PEARL, 0, 0.9, 0).box(1.6, 0.3, 0.72, 0xff9fd0, 0, 0.72, 0);
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) b.cyl(0.05, 0.035, 0.6, MGOLD, sx * 0.72, 0.3, sz * 0.3, 0, 0, 0, { seg: 6 }); b.sph(0.045, MGOLD, sx * 0.36, 0.72, 0.37, 1, 1, 1, { seg: 6 }); }
  b.cyl(0.1, 0.16, 0.2, MGOLD, 0, 1.05, -0.2, 0, 0, 0, { seg: 8 }).cyl(0.82, 0.82, 0.08, MGOLD, 0, 1.86, -0.2, PI / 2, 0, 0, { seg: 22 });
  ovalGlassInto(b, 0.7, 0.7, 0, 1.86, -0.15);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.sph(0.075, i % 2 ? 0xfff3a8 : 0xffffff, Math.cos(a) * 0.79, 1.86 + Math.sin(a) * 0.79, -0.12, 1, 1, 1, { glow: true, seg: 6, grad: 1 }); }
  b.cyl(0.09, 0.11, 0.24, 0x8fe6ff, -0.55, 1.07, 0.1, 0, 0, 0, { seg: 8 }).sph(0.06, MGOLD, -0.55, 1.23, 0.1, 1, 1, 1, { seg: 6 });
  b.cyl(0.13, 0.13, 0.1, 0xc8a8ff, 0.5, 1.0, 0.12, 0, 0, 0, { seg: 10 }).box(0.34, 0.03, 0.08, MGOLD, 0.15, 0.97, 0.22, 0, 0.5, 0);
});
def('mirrorBall', 'low', 1.1, 1.0, 1.0, (b) => {
  // a mirror ball that has got loose and rolls down the lane
  mirrorBallInto(b, 0.5, 0, 0, 0);
  b.tor(0.5, 0.025, MGOLD, 0, 0, 0, 0, PI / 2, 0, { seg: 18, tseg: 4 });
}, { center: true });
def('sparkle', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the flying mirror flashes down the lane: a dazzle of light
  sparkleInto(b, 0, 0, 0, 0.5, 0xfffbe0);
  b.add(new THREE.OctahedronGeometry(1), 0xffffff, 0, 0, 0, 0, 0, PI / 4, 0.3, 0.3, 0.12, { glow: true, grad: 1 });
  b.sph(0.2, 0xffffff, 0, 0, 0, 1, 1, 1, { glow: true, seg: 8, grad: 1 });
}, { center: true });
def('mirrorCart', 'low', 1.5, 0.98, 1.1, (b) => {
  // a runaway gold trolley carrying a looking-glass; it faces +x
  b.box(1.4, 0.08, 0.9, MGOLD, 0, 0.26, 0).box(1.3, 0.05, 0.8, 0xc23b6a, 0, 0.32, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.12, 0.12, 0.07, 0x3a4252, sx * 0.5, 0.12, sz * 0.44, PI / 2, 0, 0, { seg: 10 }).cyl(0.05, 0.05, 0.09, MGOLD, sx * 0.5, 0.12, sz * 0.44, PI / 2, 0, 0, { seg: 6 });
  b.cyl(0.025, 0.025, 0.5, MGOLD_D, -0.66, 0.56, 0.36, 0, 0, 0.2, { seg: 5 }).cyl(0.025, 0.025, 0.5, MGOLD_D, -0.66, 0.56, -0.36, 0, 0, 0.2, { seg: 5 }).cyl(0.03, 0.03, 0.76, MGOLD, -0.71, 0.8, 0, PI / 2, 0, 0, { seg: 6 });
  b.box(0.95, 0.6, 0.1, MGOLD, 0.1, 0.65, 0, 0, 0.5, 0);
  b.add(new THREE.BoxGeometry(0.8, 0.46, 0.03, 5, 4, 1), glassCol(0.4, 0.5), 0.1, 0.65, 0, 0, 0.5, 0, 1, 1, 4, { glow: true, grad: 1 });
});
def('flashMirror', 'deco', 2.2, 1.6, 1.3, (b) => {
  // a cheeky flying hand mirror that dazzles the lane below
  b.cyl(0.56, 0.56, 0.1, MGOLD, 0, 0.1, 0, PI / 2, 0, 0, { seg: 20 }).tor(0.56, 0.06, MGOLD_D, 0, 0.1, 0, 0, 0, 0, { seg: 20 });
  ovalGlassInto(b, 0.48, 0.48, 0, 0.1, 0.05);
  b.cap(0.08, 0.34, MGOLD, 0, -0.68, 0, 0, 0, 0, { seg: 8 }).sph(0.11, MGOLD_D, 0, -0.92, 0, 1, 1, 1, { seg: 7 }).sph(0.1, MGOLD_D, 0, -0.45, 0, 1.3, 0.8, 1, { seg: 7 });
  for (const sx of [-1, 1]) {
    b.sph(0.1, 0xffffff, sx * 0.17, 0.2, 0.09, 1, 1.15, 0.4, { glow: true, seg: 8, grad: 1 }).sph(0.055, 0x1b1f24, sx * 0.16, 0.18, 0.12, 1, 1.1, 0.4, { glow: true, seg: 6, grad: 1 });
    b.box(0.18, 0.035, 0.02, 0x3a4a8a, sx * 0.17, 0.36, 0.1, 0, 0, sx * -0.4, { glow: true, grad: 1 }).sph(0.07, 0xff9fc0, sx * 0.3, 0.02, 0.09, 1, 0.7, 0.3, { glow: true, seg: 6, grad: 1 });
  }
  b.tor(0.1, 0.02, 0x3a4a8a, 0, -0.02, 0.1, 0, 0, PI, { arc: PI, seg: 7, glow: true, grad: 1 });
  b.sph(0.08, MGOLD_D, 0, 0.72, 0, 1.6, 1, 1, { seg: 6 });
}, {
  wings: (b, sx) => {
    b.sph(0.4, 0xffffff, sx * 0.46, 0, 0, 1.2, 0.1, 0.55, { seg: 9 });
    for (let i = 0; i < 3; i++) b.sph(0.16, 0xeaf6ff, sx * (0.74 + i * 0.1), 0.005, 0.2 - i * 0.2, 1.3, 0.1, 0.5, { seg: 6 });
  }, wingAt: [0.5, 0.1, -0.05],
});

// ---------- the Museum ----------
export const MARBLE = 0xf4f0e8, MARBLE_D = 0xd9d2c4, VELVET = 0xb0203a, BONE = 0xf6eed8, BONE_D = 0xdccfae, STEEL = 0xc4ccd6, STEEL_D = 0x8c96a4;
// A brass post for a velvet rope.
export function stanchionInto(b, x, z, h = 0.92) {
  b.cyl(0.2, 0.23, 0.07, MGOLD_D, x, 0.035, z, 0, 0, 0, { seg: 9, sharp: true }).cyl(0.1, 0.16, 0.08, MGOLD, x, 0.11, z, 0, 0, 0, { seg: 7, sharp: true }).cyl(0.045, 0.055, h - 0.1, MGOLD, x, h / 2, z, 0, 0, 0, { seg: 6, sharp: true }).cyl(0.08, 0.06, 0.07, MGOLD_D, x, h - 0.14, z, 0, 0, 0, { seg: 6, sharp: true }).sph(0.095, MGOLD, x, h - 0.03, z, 1, 1, 1, { seg: 7 });
}
// A velvet rope sagging between (x0, z0) and (x1, z1), hung at height y.
export function ropeInto(b, x0, z0, x1, z1, y = 0.8, sag = 0.2, col = VELVET) {
  const n = 6, L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0);
  b.at(x0, 0, z0, ry, () => { for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a = [u0 * L, y - sag * Math.sin(PI * u0)], c = [u1 * L, y - sag * Math.sin(PI * u1)]; b.cyl(0.04, 0.04, Math.hypot(c[0] - a[0], c[1] - a[1]) + 0.03, col, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0, 0, 0, Math.atan2(c[1] - a[1], c[0] - a[0]) - PI / 2, { seg: 6 }); } });
}
// A marble plinth, w square and h high, standing on (x, y, z).
export function plinthInto(b, w, h, x, y, z) {
  b.box(w + 0.16, 0.12, w + 0.16, MARBLE_D, x, y + 0.06, z).box(w, h - 0.22, w, MARBLE, x, y + h / 2, z).box(w + 0.14, 0.1, w + 0.14, MARBLE_D, x, y + h - 0.05, z);
}
// A fluted column, h high.
export function columnInto(b, r, h, x, y, z) {
  b.box(r * 2.7, 0.2, r * 2.7, MARBLE_D, x, y + 0.1, z).cyl(r * 1.15, r * 1.25, 0.16, MARBLE, x, y + 0.28, z, 0, 0, 0, { seg: 12 }).cyl(r * 0.88, r, h - 0.7, MARBLE, x, y + h / 2, z, 0, 0, 0, { seg: 12 });
  b.cyl(r * 1.2, r * 0.9, 0.18, MARBLE, x, y + h - 0.27, z, 0, 0, 0, { seg: 12 }).box(r * 2.7, 0.18, r * 2.7, MARBLE_D, x, y + h - 0.09, z);
}
// A marble head and shoulders; it faces +z and is about 1.15 s high.
export function bustInto(b, x, y, z, s = 1, col = MARBLE) {
  // a jolly old Roman with curls, a big nose, a moustache and a gold laurel
  const SH = 0xd6cdbd, INK = 0x5a5248;
  b.at(x, y, z, 0, () => {
    b.cyl(0.2, 0.3, 0.14, SH, 0, 0.06, 0, 0, 0, 0, { seg: 10 }).sph(0.48, col, 0, 0.3, 0, 1, 0.52, 0.6, { seg: 12 }).cyl(0.13, 0.17, 0.26, col, 0, 0.56, 0, 0, 0, 0, { seg: 8 });
    for (let i = 0; i < 4; i++) b.tor(0.3 - i * 0.045, 0.028, SH, 0.02, 0.36 + i * 0.045, 0.06, PI / 2 - 0.5, 0.15, 0, { seg: 12, tseg: 4 });      // folds of a toga
    b.sph(0.29, col, 0, 0.86, 0.02, 0.94, 1.08, 1, { seg: 12 }).sph(0.075, col, 0, 0.84, 0.31, 0.85, 1.25, 1.1, { seg: 7 }).sph(0.08, col, 0, 0.66, 0.24, 1.2, 0.8, 0.8, { seg: 7 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 5.5 - 0.35, k = i < 11; if (k) b.sph(0.1, i % 2 ? SH : col, Math.cos(a) * 0.24, 1.03 + Math.sin(i * 2.1) * 0.03, Math.sin(a) * -0.24 + 0.02, 1, 0.9, 1, { seg: 6 }); }
    b.sph(0.2, SH, 0, 1.1, -0.02, 1.1, 0.7, 1.1, { seg: 8 });
    for (const sx of [-1, 1]) {
      b.sph(0.05, 0xffffff, sx * 0.11, 0.92, 0.265, 1, 1.15, 0.5, { seg: 7, grad: 1 }).sph(0.027, INK, sx * 0.105, 0.915, 0.295, 1, 1.2, 0.5, { seg: 5, grad: 1 }).box(0.13, 0.03, 0.05, SH, sx * 0.12, 1.0, 0.27, 0, 0, sx * -0.25);
      b.sph(0.065, SH, sx * 0.09, 0.745, 0.29, 1.5, 0.6, 0.7, { seg: 6 }).sph(0.07, col, sx * 0.285, 0.85, 0, 0.5, 1, 0.8, { seg: 6 });
      for (let i = 0; i < 4; i++) b.sph(0.06, MGOLD, sx * (0.29 - i * 0.055), 1.0 + i * 0.055, 0.1 + i * 0.05, 0.6, 1.3, 0.5, { seg: 5 });
    }
    b.tor(0.06, 0.014, INK, 0, 0.7, 0.29, 0, 0, PI, { arc: PI, seg: 6, tseg: 4 });
  }, s);
}
// A big painted vase, about 2 s high.
export function vaseInto(b, x, y, z, s = 1, c1 = 0xfdfaf2, c2 = 0x2f62c0) {
  b.at(x, y, z, 0, () => {
    b.cyl(0.3, 0.36, 0.14, c2, 0, 0.07, 0, 0, 0, 0, { seg: 12 }).cyl(0.2, 0.3, 0.2, c1, 0, 0.24, 0, 0, 0, 0, { seg: 12 }).sph(0.56, c1, 0, 0.92, 0, 1, 1.15, 1, { seg: 14 });
    b.cyl(0.3, 0.22, 0.4, c1, 0, 1.62, 0, 0, 0, 0, { seg: 12 }).cyl(0.36, 0.3, 0.1, c2, 0, 1.87, 0, 0, 0, 0, { seg: 12 });
    for (const yy of [0.55, 1.3]) b.tor(0.47, 0.035, c2, 0, yy, 0, PI / 2, 0, 0, { seg: 14, tseg: 5 });
    for (let i = 0; i < 6; i++) { const a = i * PI / 3; b.sph(0.11, c2, Math.cos(a) * 0.55, 0.95, Math.sin(a) * 0.55, 1, 1.5, 0.35, { seg: 6 }).sph(0.05, MGOLD, Math.cos(a + 0.52) * 0.56, 0.95, Math.sin(a + 0.52) * 0.56, 1, 1, 1, { seg: 5 }); }
    for (const sx of [-1, 1]) b.tor(0.2, 0.04, c2, sx * 0.42, 1.5, 0, 0, 0, sx * -0.5, { arc: PI * 1.1, seg: 8 });
  }, s);
}
// A suit of armour, standing to attention with a shield; it faces +z and is about 2.3 s high.
export function armourInto(b, x, y, z, s = 1) {
  b.at(x, y, z, 0, () => {
    for (const sx of [-1, 1]) {
      b.cap(0.12, 0.6, STEEL, sx * 0.17, 0.52, 0, 0, 0, 0, { seg: 8 }).sph(0.14, STEEL_D, sx * 0.17, 0.62, 0.04, 1, 0.8, 1, { seg: 7 }).sph(0.16, STEEL_D, sx * 0.17, 0.08, 0.08, 0.9, 0.55, 1.5, { seg: 7 });
      b.sph(0.2, STEEL_D, sx * 0.46, 1.58, 0, 1, 0.8, 1, { seg: 8 }).cap(0.09, 0.5, STEEL, sx * 0.52, 1.2, 0.02, 0, 0, sx * 0.1, { seg: 7 }).sph(0.11, STEEL_D, sx * 0.56, 0.86, 0.04, 1, 1, 1, { seg: 6 });
    }
    b.sph(0.4, STEEL, 0, 1.36, 0, 1, 1.0, 0.72, { seg: 12 }).cyl(0.3, 0.36, 0.3, STEEL_D, 0, 0.98, 0, 0, 0, 0, { seg: 10 }).box(0.06, 0.5, 0.03, MGOLD, 0, 1.4, 0.28);
    b.sph(0.25, STEEL, 0, 1.98, 0, 1, 1.12, 1, { seg: 12 }).box(0.34, 0.05, 0.1, 0x2a2f38, 0, 2.02, 0.21).box(0.04, 0.22, 0.1, STEEL_D, 0, 1.9, 0.23).cyl(0.2, 0.24, 0.1, STEEL_D, 0, 1.74, 0, 0, 0, 0, { seg: 10 });
    for (let i = 0; i < 5; i++) b.sph(0.1, 0xd2302c, 0, 2.3 + Math.sin(i * 0.7) * 0.1, 0.04 - i * 0.09, 0.7, 1.2 - i * 0.1, 1, { seg: 6 });
    // the shield, on the left arm
    b.cyl(0.36, 0.36, 0.06, 0x2f62c0, -0.56, 1.05, 0.2, PI / 2, 0, 0, { seg: 5 }).cyl(0.2, 0.2, 0.07, MGOLD, -0.56, 1.05, 0.21, PI / 2, 0, 0, { seg: 5 }).sph(0.07, STEEL, -0.56, 1.05, 0.26, 1, 1, 0.6, { seg: 6 });
    b.cyl(0.02, 0.02, 2.1, 0x8a5a3c, 0.6, 1.05, 0.1, 0, 0, 0, { seg: 5 }).box(0.26, 0.3, 0.03, STEEL, 0.6, 2.1, 0.1).cone(0.05, 0.3, STEEL, 0.6, 2.38, 0.1, 0, 0, 0, { seg: 5 });
  }, s);
}
// A painted mummy case, standing up; friendly, with a big smile. It faces +z and is about 2.4 s high.
export function mummyInto(b, x, y, z, s = 1) {
  const BL = 0x2f62c0, TQ = 0x3fc0b0;
  b.at(x, y, z, 0, () => {
    b.cap(0.42, 1.2, MGOLD, 0, 1.0, 0, 0, 0, 0, { seg: 12 }).sph(0.4, MGOLD, 0, 0.3, 0.06, 1, 0.6, 1.1, { seg: 10 });
    for (let i = 0; i < 6; i++) b.tor(0.425, 0.035, [BL, TQ, 0xd2302c][i % 3], 0, 0.5 + i * 0.17, 0, PI / 2, 0, 0, { seg: 14, tseg: 5 });
    b.sph(0.5, BL, 0, 1.95, -0.06, 1, 1.05, 0.8, { seg: 12 }).sph(0.3, 0xf2c98a, 0, 1.92, 0.2, 1, 1.1, 0.7, { seg: 10 });
    for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) b.box(0.16, 0.05, 0.1, MGOLD, sx * 0.4, 1.56 + i * 0.16, 0.16, 0, sx * 0.5, 0);
    for (const sx of [-1, 1]) b.sph(0.06, 0xffffff, sx * 0.11, 1.98, 0.39, 1, 0.8, 0.4, { seg: 6, grad: 1 }).sph(0.035, 0x1b1f24, sx * 0.11, 1.98, 0.41, 1, 1, 0.4, { seg: 5, grad: 1 }).box(0.16, 0.025, 0.02, 0x1b1f24, sx * 0.14, 2.05, 0.4, 0, 0, sx * 0.1);
    b.tor(0.08, 0.016, 0x8a3a2a, 0, 1.84, 0.4, 0, 0, PI, { arc: PI, seg: 7 }).cyl(0.04, 0.06, 0.24, BL, 0, 1.62, 0.36, 0.2, 0, 0, { seg: 6 });
    b.sph(0.08, MGOLD, 0, 2.42, 0.2, 0.7, 1.5, 0.7, { seg: 6 });
    for (const sx of [-1, 1]) b.cap(0.07, 0.4, 0xf2c98a, sx * 0.12, 1.2, 0.4, 0, 0, sx * 0.9, { seg: 6 });
    b.box(0.03, 0.44, 0.03, TQ, -0.26, 1.26, 0.46, 0, 0, 0.5).box(0.03, 0.44, 0.03, 0xd2302c, 0.26, 1.26, 0.46, 0, 0, -0.5);
  }, s);
}
// A picture in a gold frame, w by h, centred on (x, y, z) and facing +z (turned by ry). Six pictures: 0 a sailing boat, 1 Pixel the cat,
// 2 Izzi the dog, 3 coloured squares, 4 a bowl of fruit, 5 sunflowers.
export function pictureInto(b, w, h, x, y, z, ry = 0, kind = 0) {
  b.at(x, y, z, ry, () => {
    const t = 0.16, u = Math.min(w, h) - 0.3, f = 0.07;
    b.box(w + t * 2, h + t * 2, 0.1, MGOLD, 0, 0, 0).box(w + t * 2 + 0.1, 0.1, 0.16, MGOLD_D, 0, h / 2 + t, 0).box(w + t * 2 + 0.1, 0.1, 0.16, MGOLD_D, 0, -h / 2 - t, 0);
    const bg = [0x8fd0f5, 0x3fb0a0, 0xf08fb0, 0xfdf6e6, 0x6a4a8a, 0x8fd0f5][kind];
    b.box(w, h, 0.04, bg, 0, 0, 0.04, 0, 0, 0, { grad: 1 });
    const d = (r, c, px, py, sx = 1, sy = 1) => b.sph(r * u, c, px * u, py * u, f, sx, sy, 0.06, { seg: 10, grad: 1 });
    if (kind === 0) { b.box(w, h * 0.36, 0.05, 0x2f62c0, 0, -h * 0.32, 0.045, 0, 0, 0, { grad: 1 }); d(0.13, 0xffd23f, 0.28, 0.3); b.box(u * 0.5, u * 0.08, 0.03, 0xd2302c, -0.05 * u, -0.14 * u, f); b.flat([[[-0.06 * u, -0.08 * u, f], [-0.06 * u, 0.36 * u, f], [0.22 * u, -0.08 * u, f]], [[-0.1 * u, -0.08 * u, f], [-0.28 * u, -0.08 * u, f], [-0.1 * u, 0.26 * u, f]]], 0xffffff); }
    else if (kind === 1) { d(0.3, 0x24262c, 0, -0.04, 1, 0.92); d(0.16, 0xffffff, 0, -0.14, 1.1, 1); b.flat([[[-0.3 * u, 0.1 * u, f], [-0.24 * u, 0.36 * u, f], [-0.08 * u, 0.2 * u, f]], [[0.3 * u, 0.1 * u, f], [0.08 * u, 0.2 * u, f], [0.24 * u, 0.36 * u, f]]], 0x24262c); for (const sx of [-1, 1]) { d(0.06, 0x9fe04a, sx * 0.12, 0.04, 1, 1.1); b.sph(0.02 * u, 0x1b1f24, sx * 0.12 * u, 0.04 * u, f + 0.012, 1, 2, 0.4, { seg: 5, grad: 1 }); } d(0.03, 0xff9fb0, 0, -0.1); }
    else if (kind === 2) { d(0.3, 0x24262c, 0, 0, 1, 1); d(0.14, 0xffffff, 0, 0.05, 0.7, 2.0); d(0.17, 0xffffff, 0, -0.16, 1.1, 0.9); for (const sx of [-1, 1]) { d(0.12, 0x24262c, sx * 0.27, 0.24, 0.8, 1.2); d(0.04, 0x6a4326, sx * 0.13, 0.06); } d(0.05, 0x1b1f24, 0, -0.1, 1.2, 0.9); d(0.05, 0xff8fa0, 0, -0.25, 1, 1.4); }
    else if (kind === 3) { const cs = [0xd2302c, 0xffd23f, 0x2f62c0, 0xfdf6e6, 0x1b1f24]; let i = 0; for (const [px, py, sw, sh] of [[-0.25, 0.2, 0.4, 0.5], [0.2, 0.28, 0.5, 0.34], [0.26, -0.14, 0.36, 0.5], [-0.2, -0.26, 0.5, 0.36]]) b.box(sw * w, sh * h, 0.02, cs[i++], px * w, py * h, f, 0, 0, 0, { grad: 1 }); b.box(0.04, h, 0.025, cs[4], -0.02 * w, 0, f + 0.005).box(w, 0.04, 0.025, cs[4], 0, 0.02 * h, f + 0.005); }
    else if (kind === 4) { b.box(w, h * 0.3, 0.05, 0x8a5a3c, 0, -h * 0.35, 0.045, 0, 0, 0, { grad: 1 }); d(0.26, 0xfdf6e6, 0, -0.18, 1.3, 0.55); d(0.11, 0xe5283b, -0.14, 0.0); d(0.11, 0xffd23f, 0.02, 0.05, 1.5, 0.7); d(0.1, 0xff8a3c, 0.16, 0.0); d(0.08, 0x6fc24a, 0.04, 0.16); }
    else { b.box(w, h * 0.25, 0.05, 0x6fc24a, 0, -h * 0.375, 0.045, 0, 0, 0, { grad: 1 }); for (const [px, py] of [[-0.2, 0.08], [0.12, 0.2], [0.24, -0.08]]) { b.box(0.03 * u, 0.4 * u, 0.02, 0x3f9a4a, px * u, (py - 0.22) * u, f - 0.01); for (let i = 0; i < 8; i++) d(0.05, 0xffd23f, px + Math.cos(i * 0.785) * 0.1, py + Math.sin(i * 0.785) * 0.1); d(0.07, 0x6a4326, px, py); } }
  });
}
def('ropeBarrier', 'low', 1.7, 0.98, 0.7, (b) => {
  // "keep back, please": two fat velvet ropes between brass posts, with a little sign hung on them
  for (const sx of [-1, 1]) { stanchionInto(b, sx * 0.7, 0); b.cyl(0.085, 0.085, 0.72, 0x2f4fb0, sx * 0.7, 0.44, 0, 0, 0, 0, { seg: 9 }).tor(0.09, 0.02, MGOLD, sx * 0.7, 0.8, 0, PI / 2, 0, 0, { seg: 9, tseg: 4 }); }
  for (const [y, sag] of [[0.8, 0.16], [0.48, 0.14]]) for (let i = 0; i < 8; i++) { const u = i / 8, v = (i + 1) / 8, y0 = y - sag * Math.sin(PI * u), y1 = y - sag * Math.sin(PI * v); b.cyl(0.075, 0.075, Math.hypot(0.175, y1 - y0) + 0.05, i % 2 ? 0x4f7fe8 : 0x3a62d0, -0.7 + (u + v) * 0.7, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, 0.175) - PI / 2, { seg: 8 }); }
  b.box(0.5, 0.34, 0.05, 0xfff6e2, 0, 0.44, 0.12, -0.06, 0, 0.04).box(0.56, 0.4, 0.03, MGOLD_D, 0, 0.44, 0.095, -0.06, 0, 0.04);
  // (a hand held up, on the sign)
  b.sph(0.075, 0xe5383b, 0, 0.4, 0.15, 1, 1, 0.3, { seg: 8 }); for (let i = 0; i < 4; i++) b.cap(0.018, 0.07, 0xe5383b, -0.05 + i * 0.034, 0.5, 0.15, 0, 0, (1.5 - i) * 0.12, { seg: 5 }); b.cap(0.018, 0.05, 0xe5383b, 0.09, 0.42, 0.15, 0, 0, -0.9, { seg: 5 });
});
def('displayCase', 'low', 1.5, 0.98, 1.0, (b) => {
  // the crown jewel, singular: one enormous crown on a cushion, in a case with gold corners
  b.box(1.36, 0.28, 0.92, 0x7a4a2e, 0, 0.16, 0).box(1.44, 0.07, 1.0, 0xa0683e, 0, 0.32, 0).box(1.44, 0.06, 1.0, 0x5a3420, 0, 0.03, 0);
  for (const sx of [-1, 1]) b.box(0.44, 0.13, 0.03, 0xa0683e, sx * 0.32, 0.17, 0.465).sph(0.03, MGOLD, sx * 0.32, 0.17, 0.49, 1, 1, 1, { seg: 5 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.05, 0.6, 0.05, MGOLD, sx * 0.67, 0.65, sz * 0.45).sph(0.05, MGOLD_D, sx * 0.67, 0.95, sz * 0.45, 1, 0.7, 1, { seg: 6 });
  for (const sz of [-1, 1]) b.box(1.34, 0.04, 0.05, MGOLD, 0, 0.94, sz * 0.45); for (const sx of [-1, 1]) b.box(0.05, 0.04, 0.9, MGOLD, sx * 0.67, 0.94, 0);
  b.sph(0.42, 0x8a4fd0, 0, 0.42, 0, 1.05, 0.26, 0.86, { seg: 12 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.sph(0.05, MGOLD, sx * 0.34, 0.41, sz * 0.27, 1, 1, 1, { seg: 5 });
  b.cyl(0.3, 0.27, 0.13, MGOLD, 0, 0.55, 0, 0, 0, 0, { seg: 14 }).sph(0.25, VELVET, 0, 0.62, 0, 1, 0.75, 1, { seg: 10 });
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.39, x = Math.cos(a) * 0.29, z = Math.sin(a) * 0.29; b.cone(0.085, 0.24, MGOLD, x, 0.72, z, Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15, { seg: 5 }).sph(0.042, 0xfffaf0, x * 1.1, 0.85, z * 1.1, 1, 1, 1, { seg: 6 }).sph(0.045, [0xe5283b, 0x3f8fe0, 0x4fae56, 0xff8fd0][i % 4], x * 1.02, 0.55, z * 1.02, 1, 1, 1, { seg: 6, glow: true, grad: 1 }); }
  for (const [x, w] of [[-0.42, 0.34], [-0.26, 0.16]]) b.box(w, 0.025, 0.006, 0xffffff, x, 0.72, 0.475, 0, 0, 0.9, { glow: true, grad: 1 });
});
def('dinoEggs', 'low', 1.4, 0.95, 1.1, (b) => {
  // a nest of dinosaur eggs, and one of them is hatching
  b.tor(0.5, 0.17, 0xb98a3a, 0, 0.17, 0, PI / 2, 0, 0, { seg: 14 }).cyl(0.5, 0.5, 0.1, 0x8a6a34, 0, 0.1, 0, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 9; i++) b.box(0.5, 0.03, 0.03, STRAW, Math.cos(i * 0.7) * 0.5, 0.3 + (i % 3) * 0.03, Math.sin(i * 0.7) * 0.5, 0, -i * 0.7 + 1.4, 0.2);
  for (const [x, z, r] of [[-0.24, 0.1, 0.2], [0.26, 0.16, -0.25]]) { b.sph(0.21, 0xfdf3dc, x, 0.46, z, 1, 1.3, 1, { seg: 10 }); for (let i = 0; i < 5; i++) b.sph(0.035, 0x9fb8a0, x + Math.cos(i * 1.3) * 0.17, 0.4 + (i % 3) * 0.1, z + Math.sin(i * 1.3) * 0.17, 1, 1, 1, { seg: 5 }); }
  b.sph(0.2, 0xfdf3dc, 0.02, 0.36, -0.2, 1, 0.9, 1, { seg: 10 });
  b.sph(0.16, 0x6fc24a, 0.02, 0.62, -0.18, 1, 0.95, 1.1, { seg: 9 }).sph(0.09, 0x6fc24a, 0.02, 0.58, -0.04, 1, 0.8, 1, { seg: 7 });
  for (const sx of [-1, 1]) b.sph(0.05, 0xffffff, 0.02 + sx * 0.08, 0.7, -0.07, 1, 1, 0.6, { seg: 6, grad: 1 }).sph(0.026, 0x1b1f24, 0.02 + sx * 0.08, 0.7, -0.035, 1, 1, 0.6, { seg: 5, grad: 1 });
  b.sph(0.08, 0xfdf3dc, 0.04, 0.8, -0.24, 1.2, 0.5, 1.2, { seg: 6 });
});
def('noTouch', 'low', 1.4, 1.0, 0.8, (b) => {
  // "please do not touch": and somebody has, with jam
  b.cyl(0.32, 0.36, 0.08, MGOLD_D, 0, 0.04, 0, 0, 0, 0, { seg: 14 }).cyl(0.06, 0.09, 0.3, MGOLD, 0, 0.2, 0, 0, 0, 0, { seg: 8 });
  b.box(1.24, 0.66, 0.05, MGOLD, 0, 0.63, -0.03, -0.12, 0, 0).box(1.14, 0.56, 0.06, 0xfffdf6, 0, 0.63, 0.0, -0.12, 0, 0, { grad: 1 });
  b.at(0, 0.63, 0.045, 0, () => {
    const H = 0xffc49a, o = { grad: 1 };
    b.box(0.2, 0.17, 0.02, H, -0.26, -0.09, 0.01, 0, 0, 0, o); for (let i = 0; i < 4; i++) b.cap(0.022, 0.12 - Math.abs(i - 1.4) * 0.02, H, -0.335 + i * 0.05, 0.06, 0.0, 0, 0, 0, { seg: 5, ...o });
    b.cap(0.022, 0.08, H, -0.13, -0.05, 0.01, 0, 0, -0.7, { seg: 5, ...o });
    b.tor(0.235, 0.035, 0xe5283b, -0.25, -0.01, 0.025, -0.12, 0, 0, { seg: 20, tseg: 5, ...o }).box(0.44, 0.055, 0.025, 0xe5283b, -0.25, -0.01, 0.04, -0.12, 0, 0.785, o);
    // a sticky red handprint
    b.sph(0.085, 0xc22a5a, 0.3, -0.06, 0.012, 1, 1, 0.12, { seg: 8, ...o }); for (let i = 0; i < 4; i++) b.sph(0.03, 0xc22a5a, 0.215 + i * 0.056, 0.075 - Math.abs(i - 1.5) * 0.018, 0.0, 0.8, 1.7, 0.2, { seg: 5, ...o });
    b.sph(0.03, 0xc22a5a, 0.42, -0.03, 0.01, 1.6, 0.8, 0.2, { seg: 5, ...o }).sph(0.02, 0xc22a5a, 0.28, -0.19, 0.03, 1, 2.2, 0.3, { seg: 5, ...o });
  });
});
def('artCrate', 'low', 1.4, 0.94, 1.1, (b) => {
  // a packing case, with the corner of a painting showing
  b.at(0, 0, 0, -0.12, () => crateInto(b, 1.25, 0.84, 1.0, 0xc9a26b, 0x8a6a48));
  b.box(0.5, 0.36, 0.06, MGOLD, 0.2, 0.9, 0.0, 0, -0.12, 0.3).box(0.38, 0.26, 0.07, 0x8fd0f5, 0.2, 0.9, 0.0, 0, -0.12, 0.3, { grad: 1 });
  for (let i = 0; i < 6; i++) b.box(0.4, 0.025, 0.025, STRAW, -0.25 + (i % 3) * 0.15, 0.86 + (i % 2) * 0.03, -0.2 + i * 0.07, 0, i * 1.1, 0.25);
  b.cone(0.09, 0.14, 0xd2302c, -0.3, 0.52, 0.51, PI, -0.12, 0, { seg: 8 }).cyl(0.012, 0.012, 0.14, 0xd2302c, -0.3, 0.4, 0.51, 0, 0, 0, { seg: 4 }).cyl(0.06, 0.06, 0.015, 0xd2302c, -0.3, 0.33, 0.51, 0, 0, 0, { seg: 8 });
});
def('statueBust', 'tall', 1.4, 2.9, 1.3, (b) => {
  // a marble Roman on a column, with a pigeon that has made itself at home
  columnInto(b, 0.38, 1.5, 0, 0, 0);
  for (let i = 0; i < 9; i++) b.box(0.06, 0.86, 0.04, MARBLE_D, Math.sin((i - 4) * 0.36) * 0.36, 0.76, Math.cos((i - 4) * 0.36) * 0.36, 0, (i - 4) * 0.36, 0);
  bustInto(b, 0, 1.5, 0, 1.1);
  b.at(0.02, 2.72, 0, -0.5, () => {
    b.sph(0.13, 0x8f9fb8, 0, 0.09, 0, 0.85, 0.85, 1.3, { seg: 8 }).sph(0.085, 0x7a8aa8, 0, 0.22, 0.12, 1, 1, 1, { seg: 7 }).cone(0.025, 0.07, 0xffb347, 0, 0.21, 0.22, PI / 2, 0, 0, { seg: 5 }).box(0.12, 0.02, 0.16, 0x5a6a88, 0, 0.1, -0.2, 0.2, 0, 0);
    for (const sx of [-1, 1]) b.sph(0.02, 0x1b1f24, sx * 0.055, 0.25, 0.18, 1, 1, 1, { seg: 5 }).sph(0.09, 0x6a7a98, sx * 0.09, 0.1, -0.03, 0.4, 0.8, 1.3, { seg: 6 });
  });
});
// The pieces of the set piece (see src/levels/wonders.js): Robyn hops into a friendly old dinosaur's mouth and runs right through it.
// Its head, high over the boards, facing the player; its cheeks come down either side of the lanes.
const DB = 0xfff4dc, DB2 = 0xe9d8b0, DB3 = 0xdcc99c;
def('dinoHead', 'deco', 0.5, 0.05, 3.0, (b) => {
  b.sph(2.5, DB, 0, 8.1, -1.4, 1.12, 0.78, 1.0, { seg: 16 }).sph(2.0, DB, 0, 6.95, 1.2, 1.18, 0.5, 1.1, { seg: 16 }).sph(1.5, DB2, 0, 6.5, 0.9, 1.3, 0.4, 1.2, { seg: 12 });
  for (const sx of [-1, 1]) {
    b.sph(0.26, 0x6a5a44, sx * 0.62, 7.55, 2.9, 1, 1.2, 0.6, { seg: 8 });                                         // nostrils
    b.sph(0.8, 0x8a7656, sx * 1.3, 8.35, 0.55, 1, 1, 0.7, { seg: 12 }).sph(0.74, 0xffffff, sx * 1.3, 8.35, 0.75, 1, 1, 0.7, { seg: 12, grad: 1 }).sph(0.38, 0x2a4a8a, sx * 1.14, 8.25, 1.2, 1, 1.1, 0.5, { seg: 10, grad: 1 }).sph(0.13, 0xffffff, sx * 1.0, 8.42, 1.4, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.cap(0.24, 1.1, DB2, sx * 1.4, 9.4, 0.6, 0, 0, PI / 2 + sx * -0.42, { seg: 8 });                             // brows
    b.cap(0.42, 1.6, DB, sx * 3.0, 6.2, -1.2, 0, 0, sx * 0.75, { seg: 9 }).cap(0.34, 4.4, DB2, sx * 3.85, 3.0, -1.2, 0, 0, sx * 0.04, { seg: 9 }).sph(0.62, DB, sx * 3.86, 0.55, -1.0, 0.8, 1, 1.2, { seg: 10 });
    b.cap(0.3, 2.6, DB, sx * 3.75, 0.36, 0.9, PI / 2, 0, 0, { seg: 8 }).sph(0.4, DB2, sx * 3.72, 0.36, 2.5, 1, 1, 1, { seg: 8 });                                     // the lower jaw, along the shoulder of the pier
    for (let i = 0; i < 3; i++) b.cone(0.3, 0.7, DB3, sx * (0.8 + i * 0.8), 10.0 - i * 0.35, -1.6, 0, 0, sx * -(0.2 + i * 0.25), { seg: 7 });      // a frill of little horns
  }
  // top teeth, round and rather gappy
  for (let i = 0; i < 9; i++) { const a = -1.15 + i * 0.2875; if (i !== 5) b.cap(0.2, 0.28, 0xffffff, Math.sin(a) * 2.2, 6.3, 1.0 + Math.cos(a) * 1.95, 0, 0, 0, { seg: 8 }); }
});
def('dinoTeeth', 'low', 2.2, 0.92, 0.8, (b) => {
  // three of the bottom teeth, in their gum
  b.cap(0.26, 1.7, 0xf59aa8, 0, 0.2, 0, 0, 0, PI / 2, { seg: 10 }).box(2.2, 0.22, 0.5, DB2, 0, 0.1, 0);
  for (let i = -1; i <= 1; i++) b.cap(0.25, 0.3, 0xffffff, i * 0.72, 0.52, 0, 0, 0, i * -0.05, { seg: 10 }).sph(0.07, 0xfff4d0, i * 0.72 - 0.09, 0.62, 0.22, 1, 1.6, 0.4, { seg: 6 });
});
def('dinoRib', 'deco', 0.5, 0.05, 3.0, (b) => {
  // a pair of ribs that meet at the backbone, overhead
  const R = 3.95, o = { seg: 8 };
  b.add(new THREE.TorusGeometry(R, 0.23, 7, 20, PI), (x, y, z) => (y > 5.4 ? DB : y > 2.2 ? DB2 : DB3), 0, 0, 0, 0, 0, 0, 1, 1.68, 1);
  for (const sx of [-1, 1]) b.sph(0.36, DB, sx * R, 0.22, 0, 1, 0.9, 1.1, o);
  b.sph(0.62, DB, 0, 6.75, 0, 1, 0.85, 1.1, { seg: 10 }).cone(0.3, 0.95, DB2, 0, 7.5, 0, 0, 0, 0, { seg: 7 }); for (const sx of [-1, 1]) b.cap(0.17, 0.5, DB2, sx * 0.7, 6.85, 0, 0, 0, sx * -1.1, { seg: 7 });
});
def('dinoSpine', 'deco', 0.5, 0.05, 3.0, (b) => {
  // one metre of backbone (it is stretched to reach from rib to rib)
  for (let i = 0; i < 3; i++) b.cyl(0.3, 0.3, 0.22, i % 2 ? DB : DB2, 0, 6.72, -0.17 - i * 0.33, PI / 2, 0, 0, { seg: 9 });
  b.cyl(0.17, 0.17, 1, DB3, 0, 6.72, -0.5, PI / 2, 0, 0, { seg: 7 });
});
def('dinoBone', 'low', 2.1, 0.86, 0.7, (b) => {
  // a big old bone, fallen across the lane
  b.cap(0.2, 1.1, DB, 0, 0.38, 0, 0, 0, PI / 2, { seg: 10 }).cyl(0.24, 0.24, 0.16, DB2, 0, 0.38, 0, 0, 0, PI / 2, { seg: 10 });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.sph(0.27, sy > 0 ? DB : DB2, sx * 0.76, 0.38 + sy * 0.19, sy * 0.05, 1, 1, 1, { seg: 10 });
});
def('bigVase', 'tall', 1.4, 2.6, 1.4, (b) => {
  // a priceless vase (mind your elbows)
  plinthInto(b, 0.9, 0.6, 0, 0, 0);
  vaseInto(b, 0, 0.6, 0, 1.0);
});
def('armour', 'tall', 1.6, 2.7, 1.0, (b) => {
  // a suit of armour standing guard
  b.cyl(0.6, 0.66, 0.18, MARBLE_D, 0, 0.09, 0, 0, 0, 0, { seg: 12 });
  armourInto(b, 0, 0.18, 0, 1.04);
});
def('easel', 'tall', 1.6, 2.7, 1.2, (b) => {
  // a painting on an easel
  for (const sx of [-1, 1]) b.box(0.08, 2.7, 0.08, 0x8a5a3c, sx * 0.5, 1.33, 0.12, -0.12, 0, sx * -0.14);
  b.box(0.08, 2.6, 0.08, 0x8a5a3c, 0, 1.28, -0.32, 0.26, 0, 0).box(1.3, 0.08, 0.2, 0x6a4326, 0, 0.92, 0.26);
  pictureInto(b, 1.1, 1.3, 0, 1.75, 0.2, 0, 0);
  b.sph(0.1, 0xd2302c, 0.36, 1.0, 0.36, 1, 0.5, 1, { seg: 6 }).sph(0.1, 0xffd23f, 0.16, 1.0, 0.36, 1, 0.5, 1, { seg: 6 }).sph(0.1, 0x2f62c0, -0.04, 1.0, 0.36, 1, 0.5, 1, { seg: 6 });
});
def('mummyCase', 'tall', 1.3, 2.75, 1.1, (b) => {
  // a painted mummy case, smiling politely
  b.box(1.1, 0.2, 0.9, MARBLE_D, 0, 0.1, 0);
  mummyInto(b, 0, 0.2, 0, 1.03);
});
def('globe', 'low', 1.1, 1.0, 1.0, (b) => {
  // the museum's globe has rolled off its stand
  b.sph(0.5, 0x3f8fe0, 0, 0, 0, 1, 1, 1, { seg: 18, grad: 0.85 });
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, ph = Math.acos(1 - 2 * u), th = i * 2.4, r = 0.46; b.sph(0.2 - (i % 3) * 0.04, i % 4 === 3 ? 0xe6c462 : 0x4fae56, Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r, Math.sin(ph) * Math.sin(th) * r, 1.2, 0.5 + (i % 2) * 0.4, 1, { seg: 7 }); }
  b.tor(0.52, 0.02, MGOLD, 0, 0, 0, 0, PI / 2, 0, { seg: 18, tseg: 4 });
}, { center: true });
def('ammonite', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the little pterodactyl drops: a fossil that rolls like a wheel
  b.cyl(0.46, 0.46, 0.22, 0xc9a87a, 0, 0, 0, 0, 0, PI / 2, { seg: 18 });
  for (const sx of [-1, 1]) { for (let i = 0; i < 4; i++) b.tor(0.4 - i * 0.1, 0.035, i % 2 ? 0xb08a5a : 0xe0c49a, sx * 0.115, 0, (i % 2) * 0.03, 0, PI / 2, 0, { seg: 14, tseg: 5 }); b.sph(0.07, 0xb08a5a, sx * 0.13, 0, 0, 0.5, 1, 1, { seg: 6 }); }
  for (let i = 0; i < 12; i++) b.box(0.24, 0.05, 0.03, 0xb08a5a, 0, Math.cos(i * PI / 6) * 0.46, Math.sin(i * PI / 6) * 0.46, i * PI / 6, 0, 0);
}, { center: true });
def('polisher', 'low', 1.5, 0.98, 1.1, (b) => {
  // a floor polisher that has set off on its own; it faces +x
  b.sph(0.5, 0xffc928, 0, 0.42, 0, 1.2, 0.6, 0.95, { seg: 12 }).cyl(0.56, 0.56, 0.1, 0x3a4252, 0.1, 0.1, 0, 0, 0, 0, { seg: 16 }).cyl(0.6, 0.6, 0.04, 0xfdfaf2, 0.1, 0.03, 0, 0, 0, 0, { seg: 16 });
  b.cyl(0.03, 0.03, 0.7, STEEL, -0.52, 0.66, 0, 0, 0, 0.5, { seg: 6 }).cyl(0.035, 0.035, 0.5, 0x3a4252, -0.7, 0.94, 0, PI / 2, 0, 0, { seg: 6 });
  for (const sz of [-1, 1]) b.sph(0.11, 0xffffff, 0.5, 0.56, sz * 0.17, 0.5, 1.1, 1, { seg: 8, grad: 1 }).sph(0.055, 0x1b1f24, 0.55, 0.55, sz * 0.17, 0.5, 1, 1, { seg: 6, grad: 1 });
  b.tor(0.1, 0.02, 0x8a3a2a, 0.58, 0.4, 0, PI / 2, PI / 2, 0, { arc: PI, seg: 7 }).sph(0.07, 0xe5283b, 0, 0.74, 0, 1, 0.8, 1, { glow: true, seg: 6, grad: 1 });
  b.box(0.5, 0.05, 0.02, 0x3a4252, 0, 0.5, 0.47).box(0.5, 0.05, 0.02, 0x3a4252, 0, 0.5, -0.47);
});
def('pteroBones', 'deco', 2.4, 1.2, 1.6, (b) => {
  // a little pterodactyl skeleton that has flapped down off its stand, with a fossil to drop
  b.sph(0.26, BONE, 0, 0, 0, 0.9, 0.8, 1.3, { seg: 10 });
  for (let i = 0; i < 4; i++) b.tor(0.25, 0.028, BONE_D, 0, 0, -0.24 + i * 0.16, 0, 0, 0, { seg: 10, tseg: 4 });
  b.cyl(0.05, 0.05, 0.3, BONE, 0, 0.12, 0.42, 1.0, 0, 0, { seg: 6 });
  b.sph(0.2, BONE, 0, 0.26, 0.62, 0.9, 0.9, 1.1, { seg: 10 }).cone(0.1, 0.62, BONE, 0, 0.2, 1.08, PI / 2 + 0.1, 0, 0, { seg: 7 }).cone(0.08, 0.5, BONE_D, 0, 0.4, 0.34, -1.1, 0, 0, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.sph(0.085, 0xffffff, sx * 0.12, 0.32, 0.72, 1, 1.1, 0.6, { seg: 8, grad: 1 }).sph(0.045, 0x1b1f24, sx * 0.12, 0.31, 0.76, 1, 1, 0.6, { seg: 6, grad: 1 });
    b.cap(0.025, 0.2, BONE_D, sx * 0.1, -0.3, -0.05, 0.3, 0, 0, { seg: 5 });
  }
  b.box(0.2, 0.02, 0.02, 0x6a5a48, 0, 0.17, 0.95, 0, 0, 0);
  for (let i = 0; i < 4; i++) b.sph(0.045 - i * 0.006, BONE, 0, -0.02 - i * 0.02, -0.4 - i * 0.13, 1, 1, 1.5, { seg: 5 });
  b.cyl(0.2, 0.2, 0.1, 0xc9a87a, 0, -0.42, 0.05, 0, 0, PI / 2, { seg: 10 });
}, {
  wings: (b, sx) => {
    b.cap(0.035, 0.6, BONE, sx * 0.36, 0, 0.05, 0, 0, PI / 2, { seg: 6 }).cap(0.03, 0.56, BONE, sx * 0.94, 0, -0.06, 0, sx * 0.3, PI / 2, { seg: 6 });
    for (let i = 0; i < 3; i++) b.cap(0.018, 0.4 - i * 0.06, BONE_D, sx * (0.5 + i * 0.26), -0.005, -0.3, PI / 2, 0, sx * 0.25, { seg: 5 });
    b.sph(0.5, 0xfdf3dc, sx * 0.62, -0.012, -0.22, 1.2, 0.03, 0.62, { seg: 9 });
  }, wingAt: [0.2, 0.06, 0],
});

// ---------- Dream Time ----------
export const DREAM = { lilac: 0xc8b8f0, deep: 0x5a4aa8, cream: 0xfff6e0, blue: 0x8fb8f5, pink: 0xf7a8c8, star: 0xffe27a, mint: 0xa8e6cf, teddy: 0xc9955a, teddyL: 0xecd0a0 };
// A plump pillow, lying flat; s is its length.
export function pillowInto(b, x, y, z, s = 1, col = 0xffffff, ry = 0, rz = 0, trim = DREAM.lilac) {
  // (two puffed-out sheets sewn together round the edge, with the corners sticking out like a real pillow's)
  const N = 8, P = [], I = [], pt = (i, j, sg) => { const u = (i / N) * 2 - 1, v = (j / N) * 2 - 1, k = ((1 - u * u) * (1 - v * v)) ** 0.42; return [u * 0.52 * s * (1 - 0.1 * (1 - v * v)), sg * 0.19 * s * k, v * 0.37 * s * (1 - 0.13 * (1 - u * u))]; };
  for (const sg of [1, -1]) { const o = P.length / 3; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) P.push(...pt(i, j, sg)); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i, c = a + 1, d = a + N + 1, e = d + 1; if (sg > 0) I.push(a, d, c, c, d, e); else I.push(a, c, d, c, e, d); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  b.at(x, y, z, ry, () => {
    b.add(g, col, 0, 0.18 * s, 0, 0, 0, rz);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.sph(0.055 * s, trim, sx * 0.5 * s, 0.18 * s + sx * Math.sin(rz) * 0.5 * s, sz * 0.355 * s, 1, 1, 1, { seg: 6 });
    for (let i = -2; i <= 2; i++) b.sph(0.035 * s, trim, i * 0.17 * s, 0.18 * s + Math.sin(rz) * i * 0.17 * s, 0.33 * s, 1.3, 0.8, 0.8, { seg: 5 });
  });
}
// A five-pointed star, flat on to +z.
export function starInto(b, x, y, z, s = 1, col = DREAM.star, o) {
  for (let i = 0; i < 5; i++) { const a = PI / 2 + i * PI * 0.4; b.add(new THREE.ConeGeometry(0.21 * s, 0.56 * s, 4), col, x + Math.cos(a) * 0.36 * s, y + Math.sin(a) * 0.36 * s, z, 0, 0, a - PI / 2, 1, 1, 0.45, o); }
  b.sph(0.3 * s, col, x, y, z, 1, 1, 0.4, { seg: 8, ...o });
}
// A crescent moon, flat on to +z, with a sleepy smile; s is its height.
export function moonInto(b, x, y, z, s = 1, col = 0xfff3b0, o = { glow: true, grad: 0.9 }) {
  const sh = new THREE.Shape(); sh.absarc(0, 0, 0.5, 0.796, PI * 2 - 0.796, false); sh.absarc(0.22, 0, 0.38, PI * 2 - 1.222, 1.222, true);
  b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 1, curveSegments: 10 }), col, x + 0.04 * s, y, z - 0.06 * s, 0, 0, 0, s, s, s, o);
  const INK = 0x6a5a9a, f = z + 0.12 * s, e = { ...o, grad: 1 };
  b.tor(0.05 * s, 0.014 * s, INK, x - 0.27 * s, y + 0.11 * s, f, 0, 0, PI, { arc: PI, seg: 7, tseg: 4, ...e }).tor(0.075 * s, 0.015 * s, INK, x - 0.24 * s, y - 0.09 * s, f, 0, 0, PI, { arc: PI, seg: 8, tseg: 4, ...e });
  b.sph(0.05 * s, 0xffa8bc, x - 0.35 * s, y - 0.01 * s, f - 0.01 * s, 1, 0.75, 0.3, { seg: 7, ...e }).sph(0.035 * s, 0xffe28a, x - 0.17 * s, y + 0.02 * s, f, 1.3, 0.9, 0.6, { seg: 6, ...e });
}
// A letter Z, for somebody fast asleep.
export function zedInto(b, x, y, z, s = 1, col = 0xffffff) {
  const o = { glow: true, grad: 1 };
  b.box(0.5 * s, 0.1 * s, 0.06 * s, col, x, y + 0.26 * s, z, 0, 0, 0, o).box(0.5 * s, 0.1 * s, 0.06 * s, col, x, y - 0.26 * s, z, 0, 0, 0, o).box(0.66 * s, 0.1 * s, 0.06 * s, col, x, y, z, 0, 0, 0.9, o);
}
// A nightcap with a bobble, to sit on a head of radius r at (x, y, z); it flops over to one side.
export function nightcapInto(b, x, y, z, r, col = DREAM.blue, side = 1) {
  b.cyl(r * 0.92, r * 1.02, r * 0.3, 0xffffff, x, y, z, 0, 0, 0, { seg: 10 }).cone(r * 0.88, r * 1.3, col, x + side * r * 0.2, y + r * 0.7, z, 0, 0, side * -0.45, { seg: 10 });
  b.cap(r * 0.16, r * 0.6, col, x + side * r * 0.9, y + r * 1.0, z, 0, 0, side * 0.9, { seg: 6 }).sph(r * 0.26, 0xffffff, x + side * r * 1.25, y + r * 0.72, z, 1, 1, 1, { seg: 7 });
}
// A teddy bear facing +z: sitting (about 0.92 s high and 0.85 s wide) or, with o.stand, standing (about 1.5 s high and 0.8 s wide).
export function teddyInto(b, x, y, z, s = 1, o = {}) {
  const T = o.col || DREAM.teddy, L = DREAM.teddyL, st = !!o.stand, by = st ? 0.78 : 0.3, hy = by + 0.44;
  b.at(x, y, z, o.ry || 0, () => {
    b.sph(0.3, o.pj || T, 0, by, 0, 1, st ? 1.25 : 1.05, 0.9, { seg: 12 }).sph(0.19, L, 0, by - 0.02, 0.17, 1, 1.05, 0.6, { seg: 9 });
    if (o.pj) for (let i = 0; i < 3; i++) b.sph(0.03, 0xffffff, 0, by - 0.16 + i * 0.14, 0.28 - Math.abs(i - 1) * 0.02, 1, 1, 0.6, { seg: 5 });
    b.sph(0.24, T, 0, hy, 0.02, 1.05, 0.95, 1, { seg: 12 }).sph(0.11, L, 0, hy - 0.06, 0.2, 1.15, 0.85, 0.8, { seg: 8 }).sph(0.04, 0x3a2a22, 0, hy - 0.02, 0.29, 1.2, 0.8, 0.7, { seg: 6 });
    for (const sx of [-1, 1]) {
      b.sph(0.09, T, sx * 0.19, hy + 0.2, 0, 1, 1, 0.6, { seg: 7 }).sph(0.05, L, sx * 0.19, hy + 0.2, 0.04, 1, 1, 0.5, { seg: 6 });
      if (o.asleep) b.tor(0.04, 0.01, 0x3a2a22, sx * 0.1, hy + 0.04, 0.22, 0, 0, PI, { arc: PI, seg: 6 }); else b.sph(0.03, 0x1b1f24, sx * 0.1, hy + 0.05, 0.22, 1, 1, 0.6, { seg: 6 });
      if (st) { b.cap(0.085, 0.3, o.pj || T, sx * 0.34, by + 0.02, 0.02, 0, 0, sx * 0.3, { seg: 7 }).sph(0.09, T, sx * 0.42, by - 0.2, 0.04, 1, 1, 1, { seg: 6 }); b.cap(0.11, 0.36, o.pj || T, sx * 0.15, 0.3, 0, 0, 0, 0, { seg: 7 }).sph(0.13, T, sx * 0.15, 0.08, 0.05, 1, 0.6, 1.3, { seg: 7 }); }
      else { b.cap(0.085, 0.22, T, sx * 0.32, by + 0.05, 0.1, 0.9, 0, sx * 0.4, { seg: 7 }); b.cap(0.11, 0.2, T, sx * 0.2, 0.12, 0.3, PI / 2, sx * 0.25, 0, { seg: 7 }).sph(0.08, L, sx * 0.25, 0.12, 0.5, 1, 1, 0.4, { seg: 6 }); }
    }
    if (o.cap) nightcapInto(b, 0, hy + 0.18, 0, 0.2, o.cap, 1);
  }, s);
}
// A woolly sheep facing +x, about 0.95 s high; o.ball curls it up into a ball of wool (for rolling).
export function sheepInto(b, x, y, z, s = 1, o = {}) {
  const W = 0xffffff, K = 0x3a3440;
  b.at(x, y, z, o.ry || 0, () => {
    const cy = o.ball ? 0 : 0.52, R = o.ball ? 0.4 : 0.3;
    for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, ph = Math.acos(1 - 2 * u), th = i * 2.4; b.sph(0.17, i % 3 ? W : 0xf0ecff, Math.sin(ph) * Math.cos(th) * R * (o.ball ? 1 : 1.25), cy + Math.cos(ph) * R, Math.sin(ph) * Math.sin(th) * R, 1, 1, 1, { seg: 7 }); }
    b.sph(R * 0.95, W, 0, cy, 0, o.ball ? 1 : 1.25, 1, 1, { seg: 9 });
    const hx = o.ball ? 0.36 : 0.46, hy = o.ball ? 0.12 : 0.66;
    b.sph(0.15, K, hx, hy, 0, 1.15, 1, 0.9, { seg: 9 }).sph(0.12, W, hx - 0.07, hy + 0.12, 0, 1, 0.7, 1, { seg: 7 });
    for (const sz of [-1, 1]) {
      b.sph(0.06, K, hx - 0.05, hy + 0.05, sz * 0.15, 0.6, 0.5, 1.2, { seg: 5 });
      if (o.asleep || o.ball) b.tor(0.03, 0.008, 0xffffff, hx + 0.1, hy + 0.03, sz * 0.09, 0, PI / 2, PI, { arc: PI, seg: 5 }); else b.sph(0.03, 0xffffff, hx + 0.1, hy + 0.04, sz * 0.08, 0.6, 1, 1, { seg: 5, grad: 1 }).sph(0.015, 0x1b1f24, hx + 0.12, hy + 0.04, sz * 0.08, 0.6, 1, 1, { seg: 4, grad: 1 });
      if (!o.ball) for (const sx of [-1, 1]) b.cap(0.04, 0.2, K, sx * 0.2, 0.14, sz * 0.14, 0, 0, 0, { seg: 5 });
    }
  }, s);
}
def('pillowPile', 'low', 1.6, 0.98, 1.0, (b) => {
  // a heap of plump pillows, and one kitten-sized sheep who has got there first
  pillowInto(b, 0, 0, 0, 1.55, 0xf6f0ff, 0.06, 0, DREAM.lilac); pillowInto(b, 0.08, 0.26, 0, 1.3, DREAM.pink, -0.2, 0.05, 0xffffff); pillowInto(b, -0.06, 0.5, 0, 1.08, DREAM.blue, 0.2, -0.04, 0xffffff);
  sheepInto(b, 0.0, 0.62, 0.05, 0.46, { asleep: true, ry: -0.9 });
});
def('sleepyTeddy', 'low', 1.25, 0.98, 1.0, (b) => {
  // a teddy bear, fast asleep in its nightcap
  teddyInto(b, 0, 0, 0, 0.98, { asleep: true, cap: DREAM.pink });
});
def('slippers', 'low', 1.5, 0.85, 1.1, (b) => {
  // a giant pair of bunny slippers
  for (const sx of [-1, 1]) b.at(sx * 0.38, 0, 0, sx * -0.12, () => {
    b.sph(0.34, DREAM.pink, 0, 0.26, 0.05, 1, 0.75, 1.5, { seg: 10 }).sph(0.27, 0xffffff, 0, 0.36, -0.2, 1, 0.5, 1, { seg: 8 }).sph(0.2, 0x6a5a9a, 0, 0.4, -0.22, 1, 0.3, 1, { seg: 7 });
    for (const s2 of [-1, 1]) { b.sph(0.07, DREAM.pink, s2 * 0.12, 0.66, 0.26, 0.8, 2.2, 0.5, { seg: 6 }).sph(0.04, 0xffffff, s2 * 0.12, 0.66, 0.29, 0.8, 2.0, 0.4, { seg: 5 }); b.sph(0.035, 0x1b1f24, s2 * 0.1, 0.42, 0.5, 1, 1, 0.6, { seg: 5 }); }
    b.sph(0.045, 0xff7aa8, 0, 0.34, 0.55, 1.2, 0.8, 0.7, { seg: 5 }).sph(0.06, 0xffffff, 0, 0.2, -0.46, 1, 1, 1, { seg: 5 });
  });
});
def('nightLight', 'low', 1.2, 0.98, 1.0, (b) => {
  // a toadstool night-light
  b.cyl(0.2, 0.28, 0.44, DREAM.cream, 0, 0.22, 0, 0, 0, 0, { seg: 10 }).cyl(0.34, 0.38, 0.06, DREAM.lilac, 0, 0.03, 0, 0, 0, 0, { seg: 12 });
  b.add(new THREE.SphereGeometry(0.52, 14, 8, 0, PI * 2, 0, PI / 2), 0xffb0c8, 0, 0.42, 0, 0, 0, 0, 1, 0.95, 1, { glow: true, grad: 0.8 });
  for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 0.3 + (i % 2) * 0.12; b.sph(0.07, 0xffffff, Math.cos(a) * r, 0.44 + Math.sqrt(Math.max(0, 0.27 - r * r)) * 0.95, Math.sin(a) * r, 1, 0.5, 1, { glow: true, seg: 6, grad: 1 }); }
  for (const sx of [-1, 1]) b.tor(0.03, 0.01, 0x6a5a9a, sx * 0.08, 0.28, 0.2, 0, 0, PI, { arc: PI, seg: 5 });
  b.tor(0.04, 0.01, 0x6a5a9a, 0, 0.18, 0.24, 0, 0, PI, { arc: PI, seg: 5 });
});
def('toyBlocks', 'low', 1.5, 0.98, 1.0, (b) => {
  // building blocks left out at bedtime, with a moon, a star and a heart on them, and a wind-up mouse on top
  for (const [x, y, z, c, r, k] of [[-0.36, 0.25, 0, DREAM.blue, 0.12, 0], [0.34, 0.25, 0.03, DREAM.pink, -0.14, 1], [-0.02, 0.7, 0, DREAM.mint, 0.3, 2]]) b.at(x, y, z, r, () => {
    const h = k === 2 ? 0.4 : 0.5, w = k === 2 ? 0.44 : 0.62; b.box(w, h, 0.54, 0xfff8ea, 0, 0, 0);
    for (const sz of [-1, 1]) for (const [px, py, pw, ph] of [[0, h / 2 - 0.035, w, 0.07], [0, -h / 2 + 0.035, w, 0.07], [w / 2 - 0.035, 0, 0.07, h], [-w / 2 + 0.035, 0, 0.07, h]]) b.box(pw + 0.02, ph + 0.02, 0.03, c, px, py, sz * 0.27);
    b.box(w + 0.01, 0.02, 0.4, c, 0, h / 2, 0);
    if (k === 0) moonInto(b, 0.02, 0, 0.3, 0.32, 0xffc94a, { grad: 1 }); else if (k === 1) starInto(b, 0, 0, 0.29, 0.34, 0x9a7ae0); else b.sph(0.075, 0xff6f9a, -0.05, 0.03, 0.29, 1, 1, 0.4, { seg: 7 }).sph(0.075, 0xff6f9a, 0.05, 0.03, 0.29, 1, 1, 0.4, { seg: 7 }).cone(0.105, 0.14, 0xff6f9a, 0, -0.06, 0.29, PI, 0, 0, { seg: 8 });
  });
});
def('dreamClock', 'tall', 1.5, 2.95, 1.0, (b) => {
  // a grandfather clock, nodding off: round face, rosy cheeks, slippers on
  const WD = 0x9a78d0, WDD = 0x6f50a8, TR = 0xffdf8a;
  for (const sx of [-1, 1]) b.sph(0.2, DREAM.pink, sx * 0.3, 0.12, 0.26, 1, 0.6, 1.4, { seg: 9 }).sph(0.07, 0xffffff, sx * 0.3, 0.2, 0.42, 1, 1, 1, { seg: 6 });
  b.box(1.14, 0.36, 0.76, WDD, 0, 0.32, 0).box(1.2, 0.07, 0.82, TR, 0, 0.51, 0).box(0.82, 1.1, 0.6, WD, 0, 1.06, 0).box(1.02, 0.08, 0.72, TR, 0, 1.6, 0);
  b.box(0.54, 0.92, 0.05, 0x3a2a6a, 0, 1.05, 0.29).box(0.6, 0.05, 0.08, TR, 0, 1.53, 0.3).box(0.6, 0.05, 0.08, TR, 0, 0.57, 0.3); for (const sx of [-1, 1]) b.box(0.05, 0.96, 0.08, TR, sx * 0.29, 1.05, 0.3);
  b.cyl(0.018, 0.018, 0.6, TR, 0.07, 1.2, 0.34, 0, 0, 0.14, { seg: 5 }).cyl(0.15, 0.15, 0.05, TR, 0.12, 0.84, 0.35, PI / 2, 0, 0, { seg: 14, glow: true, grad: 1 });
  b.cyl(0.66, 0.66, 0.66, WD, 0, 2.12, 0, PI / 2, 0, 0, { seg: 26 }).tor(0.6, 0.075, TR, 0, 2.12, 0.33, 0, 0, 0, { seg: 26 }).cyl(0.54, 0.54, 0.05, 0xfff8e4, 0, 2.12, 0.33, PI / 2, 0, 0, { seg: 24 });
  for (let i = 0; i < 12; i++) b.box(0.035, i % 3 ? 0.06 : 0.11, 0.03, WDD, Math.sin(i * PI / 6) * 0.45, 2.12 + Math.cos(i * PI / 6) * 0.45, 0.365, 0, 0, -i * PI / 6);
  for (const sx of [-1, 1]) b.tor(0.085, 0.02, 0x3a2a5a, sx * 0.19, 2.2, 0.375, 0, 0, PI, { arc: PI, seg: 8 }).sph(0.085, 0xffb0c0, sx * 0.31, 2.05, 0.36, 1, 0.75, 0.3, { seg: 7 });
  b.sph(0.06, 0x3a2a5a, 0, 1.94, 0.37, 1, 1.25, 0.4, { seg: 7 });
  nightcapInto(b, 0, 2.66, 0, 0.36, DREAM.blue, 1);
});
def('pillowTower', 'tall', 1.5, 2.75, 1.0, (b) => {
  // a wobbly tower of pillows with a sheep asleep on top
  const cols = [0xffffff, DREAM.pink, DREAM.blue, DREAM.mint, DREAM.lilac, DREAM.cream];
  for (let i = 0; i < 6; i++) pillowInto(b, Math.sin(i * 1.9) * 0.08, i * 0.34, 0, 1.25 - i * 0.03, cols[i], Math.sin(i * 2.3) * 0.3, 0, i % 2 ? 0xffffff : DREAM.lilac);
  sheepInto(b, -0.05, 2.02, 0, 0.72, { asleep: true, ry: -0.5 });
});
def('bigTeddy', 'tall', 1.5, 2.8, 1.0, (b) => {
  // a great big teddy in stripy pyjamas, out of bed
  teddyInto(b, 0, 0, 0, 1.78, { stand: true, pj: DREAM.blue, cap: DREAM.pink });
});
def('moonLamp', 'tall', 1.6, 2.95, 1.0, (b) => {
  // a bedside lamp: a fat crescent moon in a nightcap, balanced on a cloud, with stars hanging from it
  for (const [x, z, r] of [[0, 0.05, 0.36], [-0.4, 0, 0.27], [0.4, 0, 0.28], [0.16, 0.28, 0.24], [-0.2, 0.26, 0.22]]) b.sph(r, 0xf6f0ff, x, r * 0.7, z, 1.1, 0.8, 1, { seg: 9 });
  for (let i = 0; i < 5; i++) b.cyl(0.09, 0.09, 0.2, i % 2 ? 0xffffff : DREAM.pink, 0, 0.62 + i * 0.2, 0, 0, 0, 0, { seg: 9 }); b.sph(0.14, DREAM.star, 0, 1.6, 0, 1, 0.8, 1, { seg: 8 });
  moonInto(b, 0.02, 2.25, 0, 1.42);
  b.cone(0.2, 0.46, DREAM.blue, 0.28, 2.95, 0, 0, 0, -0.9, { seg: 9 }).tor(0.17, 0.06, 0xffffff, 0.13, 2.84, 0, PI / 2, -0.9, 0, { seg: 10 }).sph(0.09, 0xffffff, 0.5, 3.08, 0, 1, 1, 1, { seg: 7 });
  for (const [x, y, s] of [[0.42, 2.02, 0.34], [0.2, 2.3, 0.22]]) b.cyl(0.01, 0.01, 2.62 - y, 0xffffff, x, (2.62 + y) / 2, 0, 0, 0, 0, { seg: 3 }).add(new THREE.OctahedronGeometry(0.01), 0xffffff, x, y, 0), starInto(b, x, y, 0, s, DREAM.star, { glow: true, grad: 1 });
});
def('wardrobe', 'tall', 1.8, 2.9, 1.1, (b) => {
  // a wardrobe with the doors ajar, and somebody shy with big eyes peeping out from between the coats
  const WD = 0x8fc0f8, WDD = 0x5f8fdc, IN = 0x2a2458, CR = 0xfff6e0;
  b.box(1.5, 2.3, 0.78, WD, 0, 1.4, -0.1).box(1.66, 0.16, 0.94, WDD, 0, 2.56, -0.08).box(1.62, 0.22, 0.9, WDD, 0, 0.22, -0.08).cyl(0.5, 0.5, 0.8, WDD, 0, 2.58, -0.08, PI / 2, 0, 0, { seg: 18 }); starInto(b, 0, 2.8, 0.34, 0.36, DREAM.star, { glow: true, grad: 1 });
  for (const sx of [-1, 1]) b.sph(0.13, CR, sx * 0.62, 0.08, 0.24, 1, 0.8, 1, { seg: 8 }).sph(0.13, CR, sx * 0.62, 0.08, -0.36, 1, 0.8, 1, { seg: 8 });
  b.box(1.2, 2.0, 0.06, IN, 0, 1.4, 0.29);
  for (const sx of [-1, 1]) b.at(sx * 0.74, 1.4, 0.3, sx * 0.62, () => { b.box(0.66, 2.1, 0.07, WD, -sx * 0.33, 0, 0.03); for (const yy of [-0.52, 0.52]) b.box(0.48, 0.86, 0.03, 0xb8d8ff, -sx * 0.33, yy, 0.07).box(0.36, 0.74, 0.03, WD, -sx * 0.33, yy, 0.085); if (sx < 0) moonInto(b, 0.34, 0.54, 0.12, 0.42, CR, { grad: 1 }); else starInto(b, -0.33, 0.54, 0.12, 0.3, CR); b.sph(0.06, DREAM.star, -sx * 0.58, 0, 0.12, 1, 1, 1, { seg: 7 }); });
  // the shy one: a fluffy purple fellow
  b.sph(0.34, 0xb48af0, 0, 1.3, 0.34, 0.9, 1.15, 0.5, { seg: 10 }); for (let i = 0; i < 7; i++) b.cone(0.07, 0.2, 0xc8a4ff, (i - 3) * 0.085, 1.68 - Math.abs(i - 3) * 0.035, 0.4, 0.2, 0, (3 - i) * 0.25, { seg: 5 });
  for (const sx of [-1, 1]) b.sph(0.115, 0xffffff, sx * 0.12, 1.42, 0.49, 1, 1.1, 0.5, { glow: true, seg: 9, grad: 1 }).sph(0.055, 0x2a1a4a, sx * 0.11, 1.4, 0.54, 1, 1.1, 0.5, { glow: true, seg: 7, grad: 1 }).cap(0.05, 0.1, 0xc8a4ff, sx * 0.24, 1.08, 0.5, 0, 0, sx * 0.4, { seg: 6 });
  b.tor(0.055, 0.014, 0x4a2a7a, 0, 1.24, 0.52, 0, 0, PI, { arc: PI, seg: 7 });
  for (let i = 0; i < 6; i++) b.box(0.2, 0.17, 0.06, i % 2 ? 0xff7a9a : 0xffffff, 0.14 + i * 0.012, 0.86 - i * 0.14, 0.42 + i * 0.02, 0, 0, 0.08);
});
// The pieces of the set piece (see src/levels/wonders.js): a small bed with a bounce in it (the bounce pad stands on the quilt), which is never in the way ...
def('bounceBed', 'deco', 0.5, 0.05, 4.0, (b) => {
  const Q = [DREAM.pink, DREAM.blue, DREAM.mint, DREAM.cream, DREAM.lilac], WD = 0xfff4e0;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) b.box(0.49, 0.1, 0.55, Q[(i * 2 + j * 3) % 5], (i - 1.5) * 0.48, 0.05, 1.45 - j * 0.54);
  b.box(2.06, 0.13, 0.5, 0xffffff, 0, 0.065, -1.2).box(2.12, 0.07, 3.6, DREAM.lilac, 0, 0.035, -0.05);
  pillowInto(b, 0, 0.1, -1.5, 1.35, 0xffffff, 0, 0, DREAM.pink);
  // the headboard, low enough to sail over, like a cloud with a star on it
  for (const [x, r] of [[0, 0.52], [-0.58, 0.4], [0.58, 0.4]]) b.cyl(r, r, 0.14, WD, x, 0.42, -1.98, PI / 2, 0, 0, { seg: 16 }); b.box(1.95, 0.5, 0.14, WD, 0, 0.25, -1.98); starInto(b, 0, 0.56, -1.88, 0.42, DREAM.star, { glow: true, grad: 1 });
  for (const sx of [-1, 1]) b.cyl(0.07, 0.08, 0.9, 0x9a78d0, sx * 1.02, 0.45, -1.98, 0, 0, 0, { seg: 8 }).sph(0.13, DREAM.star, sx * 1.02, 0.96, -1.98, 1, 1, 1, { seg: 8, glow: true, grad: 1 }).cyl(0.06, 0.07, 0.36, 0x9a78d0, sx * 1.02, 0.18, 1.7, 0, 0, 0, { seg: 8 }).sph(0.09, DREAM.star, sx * 1.02, 0.4, 1.7, 1, 1, 1, { seg: 7, glow: true, grad: 1 });
});
// ... and a sheep on a cushion, bouncing along in the next lane.
def('bounceSheep', 'low', 1.4, 0.98, 1.0, (b) => { sheepInto(b, 0, 0, 0, 1.0, { ry: 0.45 - PI / 2 }); nightcapInto(b, 0.18, 0.84, 0.36, 0.15, DREAM.pink, 1); });
def('woolBall', 'low', 1.1, 1.0, 1.0, (b) => {
  // a sheep that has curled up and rolled out of somebody's dream
  sheepInto(b, 0, 0, 0, 1.0, { ball: true, ry: -PI / 2 });
}, { center: true });
def('sockBall', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the owl drops: a rolled-up pair of stripy socks
  b.sph(0.44, 0xffffff, 0, 0, 0, 1, 1, 1, { seg: 14, grad: 0.88 });
  for (let i = 0; i < 4; i++) b.tor(0.44 * Math.cos((i - 1.5) * 0.5), 0.05, i % 2 ? DREAM.pink : DREAM.blue, (i - 1.5) * 0.21, 0, 0, 0, PI / 2, 0, { seg: 14, tseg: 5 });
  b.sph(0.14, DREAM.pink, 0, 0.36, 0.2, 1.3, 0.7, 1, { seg: 6 });
}, { center: true });
def('sheepHop', 'low', 1.2, 0.98, 0.9, (b) => {
  // one of the sheep you count, hopping across; it faces +x
  sheepInto(b, 0, 0, 0, 1.0);
  b.cyl(0.07, 0.09, 0.08, DREAM.star, 0.36, 0.5, 0, 0, 0, 0, { seg: 7 });
});
def('nightOwl', 'deco', 2.2, 1.4, 1.3, (b) => {
  // an owl in a nightcap, up past bedtime, with socks to drop
  const O = 0x9a7ab8, OL = 0xe6d8f5;
  b.sph(0.46, O, 0, 0, 0, 1, 1.15, 0.95, { seg: 12 }).sph(0.32, OL, 0, -0.12, 0.2, 1, 1.1, 0.7, { seg: 10 });
  for (let i = 0; i < 5; i++) b.sph(0.05, O, -0.16 + (i % 3) * 0.16, -0.2 + Math.floor(i / 3) * 0.16, 0.42, 1, 0.6, 0.4, { seg: 5 });
  for (const sx of [-1, 1]) {
    b.sph(0.17, 0xffffff, sx * 0.17, 0.2, 0.36, 1, 1, 0.5, { seg: 10, grad: 1 }).sph(0.08, 0x1b1f24, sx * 0.16, 0.19, 0.44, 1, 1, 0.5, { seg: 7, grad: 1 }).sph(0.03, 0xffffff, sx * 0.14, 0.22, 0.48, 1, 1, 0.5, { seg: 5, grad: 1 });
    b.box(0.24, 0.05, 0.04, 0x5a4280, sx * 0.18, 0.39, 0.4, 0, 0, sx * 0.2).cone(0.08, 0.2, O, sx * 0.3, 0.52, 0.05, 0, 0, sx * -0.3, { seg: 5 });
    b.cap(0.03, 0.08, 0xffb347, sx * 0.14, -0.52, 0.12, 0.4, 0, 0, { seg: 5 });
  }
  b.cone(0.07, 0.16, 0xffb347, 0, 0.08, 0.5, PI / 2 + 0.5, 0, 0, { seg: 5 });
  nightcapInto(b, 0, 0.46, 0, 0.3, DREAM.blue, -1);
  b.sph(0.2, 0xffffff, 0, -0.62, 0.1, 1, 1, 1, { seg: 8 }).tor(0.2, 0.03, DREAM.pink, 0, -0.62, 0.1, 0, PI / 2, 0, { seg: 10, tseg: 4 });
}, {
  wings: (b, sx) => {
    b.sph(0.44, 0x9a7ab8, sx * 0.46, 0, 0, 1.25, 0.1, 0.7, { seg: 10 });
    for (let i = 0; i < 4; i++) b.sph(0.17, 0x7a5a9a, sx * (0.78 + i * 0.09), 0.005, 0.26 - i * 0.18, 1.3, 0.1, 0.5, { seg: 6 });
  }, wingAt: [0.3, 0.1, 0],
});

// ---------- Pixel Land ----------
export const PXPAL = { R: 0xe5383b, W: 0xffffff, Y: 0xffd23f, K: 0x24262c, G: 0x7fe04a, P: 0xff8fb0, B: 0x4f8fe0, E: 0x8a5a3c, N: 0x1b1f24, T: 0xff8fa0, O: 0xff8a3c, L: 0x4fae56, D: 0x2f7a34, S: 0x9aa6ae, V: 0xa070e0, C: 0x5ad0e0 };
export const PXART = {
  heart: ['.RR...RR.', 'RWRR.RRRR', 'RRRRRRRRR', 'RRRRRRRRR', '.RRRRRRR.', '..RRRRR..', '...RRR...', '....R....'],
  star: ['....Y....', '....Y....', '...YYY...', 'YYYYYYYYY', '.YYYYYYY.', '..YYYYY..', '..YYYYY..', '.YYY.YYY.', '.Y.....Y.'],
  cat: ['K........K', 'KK......KK', 'KKKKKKKKKK', 'KKKKKKKKKK', 'KGKKKKKKGK', 'KKKWWWWKKK', 'KKWWPPWWKK', '.KWWWWWWK.', '..KKKKKK..'],
  dog: ['KK......KK', 'KKK....KKK', 'KKKKWWKKKK', 'KKKKWWKKKK', 'KEKWWWWKEK', 'KKWWWWWWKK', '.KWWNNWWK.', '.KWWWWWWK.', '..KWTTWK..'],
  smiley: ['..YYYY..', '.YYYYYY.', 'YYKYYKYY', 'YYYYYYYY', 'YKYYYYKY', 'YYKKKKYY', '.YYYYYY.', '..YYYY..'],
  rocket: ['...R...', '..RRR..', '..WWW..', '.WWBWW.', '.WWBWW.', '.WWWWW.', 'RWWWWWR', 'RR.O.RR', '...O...', '...Y...'],
  duck: ['...YYY...', '..YYKY...', '..YYYOO..', '..YYY....', 'YYYYYYY..', 'YYYYYYYY.', '.YYYYYYY.', '..YYYYY..'],
  flower: ['..P.P..', '.PPPPP.', '..PYP..', '.PPPPP.', '..P.P..', '...L...', '.L.L...', '..LL.L.', '...LL..'],
};
// A picture made of cubes: rows of letters (see PXPAL), the top row first; s is the size of a cube. It stands on (x, y, z) and faces +z.
export function pixelArtInto(b, rows, x, y, z, s = 0.2, ry = 0, depth = 1) {
  b.at(x, y, z, ry, () => {
    const w = rows[0].length, h = rows.length;
    rows.forEach((row, j) => { let i = 0; while (i < w) { const c = row[i]; if (c === '.') { i++; continue; } let n = 1; while (i + n < w && row[i + n] === c) n++; b.box(n * s, s, s * depth, PXPAL[c], (i + n / 2 - w / 2) * s, (h - j - 0.5) * s, 0, 0, 0, 0, { grad: 0.92, sharp: true }); i += n; } });
  });
}
// A cube with a darker rim round its top and foot, like a block out of an old computer game.
export function blockInto(b, s, col, x, y, z, ry = 0, dark) {
  const d = dark ?? new THREE.Color(col).multiplyScalar(0.72).getHex();
  b.box(s, s, s, d, x, y + s / 2, z, 0, ry, 0, { grad: 1 }).box(s * 0.8, s * 0.8, s * 1.02, col, x, y + s / 2, z, 0, ry, 0, { grad: 1 }).box(s * 1.02, s * 0.8, s * 0.8, col, x, y + s / 2, z, 0, ry, 0, { grad: 1 }).box(s * 0.8, s * 1.02, s * 0.8, col, x, y + s / 2, z, 0, ry, 0, { grad: 1 });
}
// A tree made of cubes: a trunk h high and a blocky crown.
export function cubeTreeInto(b, x, y, z, s = 1, crown = 0x4fae56, crown2 = 0x3f9a4a) {
  b.box(0.4 * s, 1.4 * s, 0.4 * s, 0x8a5a3c, x, y + 0.7 * s, z).box(1.6 * s, 0.8 * s, 1.6 * s, crown2, x, y + 1.8 * s, z).box(1.2 * s, 0.6 * s, 1.2 * s, crown, x, y + 2.5 * s, z).box(0.6 * s, 0.4 * s, 0.6 * s, crown, x, y + 3.0 * s, z);
  b.box(0.2 * s, 0.2 * s, 0.2 * s, 0xe5383b, x + 0.5 * s, y + 1.9 * s, z + 0.82 * s).box(0.2 * s, 0.2 * s, 0.2 * s, 0xe5383b, x - 0.4 * s, y + 2.4 * s, z + 0.62 * s);
}
// Square eyes, looking along +z from (x, y, z); gap is how far apart they are.
const pxEyes = (b, x, y, z, s, gap) => { for (const sx of [-1, 1]) b.box(s, s * 1.3, 0.03, 0xffffff, x + sx * gap, y, z, 0, 0, 0, { grad: 1 }).box(s * 0.5, s * 0.6, 0.04, 0x1b1f24, x + sx * gap, y - s * 0.2, z + 0.01, 0, 0, 0, { grad: 1 }); };
def('pxCrate', 'low', 1.5, 0.98, 1.0, (b) => {
  // a treasure chest out of an old computer game, full to the brim with square jewels
  const W = 0xb8743c, D = 0x7a4826, G = 0xffd23f;
  b.box(1.3, 0.5, 0.8, W, 0, 0.27, 0, 0, 0, 0, { grad: 0.9 }).box(1.36, 0.1, 0.86, D, 0, 0.05, 0).box(1.36, 0.1, 0.86, G, 0, 0.5, 0); for (const x of [-0.62, 0, 0.62]) b.box(0.14, 0.52, 0.86, x ? G : D, x, 0.27, 0);
  for (const y of [0.2, 0.36]) b.box(1.28, 0.03, 0.82, D, 0, y, 0);
  b.box(0.3, 0.3, 0.08, G, 0, 0.42, 0.44).box(0.1, 0.14, 0.1, 0x24262c, 0, 0.4, 0.45);
  b.box(1.3, 0.44, 0.16, W, 0, 0.74, -0.42, -0.2, 0, 0).box(1.36, 0.1, 0.2, G, 0, 0.94, -0.46, -0.2, 0, 0).box(1.1, 0.3, 0.06, D, 0, 0.72, -0.33, -0.2, 0, 0);
  for (const [x, y, z, s, c] of [[-0.42, 0.62, 0.1, 0.24, 0xe5383b], [-0.14, 0.64, 0.16, 0.28, 0x5ad0e0], [0.18, 0.62, 0.08, 0.26, 0x7fe04a], [0.45, 0.61, 0.14, 0.22, 0xff8fb0], [0.0, 0.76, -0.1, 0.26, 0xa070e0], [0.34, 0.72, -0.14, 0.2, 0xffffff], [-0.3, 0.72, -0.14, 0.22, 0xffb347]]) b.box(s, s, s, c, x, y, z, 0, 0.5, 0, { grad: 0.8 }).box(s * 0.4, s * 0.4, s * 1.04, 0xffffff, x - s * 0.1, y + s * 0.15, z, 0, 0.5, 0, { grad: 1 });
});
def('cubeJelly', 'low', 1.3, 0.95, 1.0, (b) => {
  // a wobbly green cube of jelly, very pleased to see you
  b.box(1.0, 0.8, 0.9, 0x5fd06a, 0, 0.4, 0, 0, 0, 0, { grad: 0.8 }).box(0.8, 0.12, 0.7, 0xa8f0a0, 0, 0.84, 0).box(0.2, 0.2, 0.02, 0xd8ffd0, -0.3, 0.6, 0.46);
  pxEyes(b, 0, 0.5, 0.46, 0.16, 0.2);
  b.box(0.3, 0.06, 0.03, 0x1b1f24, 0, 0.26, 0.46).box(0.06, 0.06, 0.03, 0x1b1f24, -0.18, 0.32, 0.46).box(0.06, 0.06, 0.03, 0x1b1f24, 0.18, 0.32, 0.46);
});
def('retroTV', 'low', 1.4, 0.98, 1.0, (b) => {
  // an old telly showing a smiley
  b.box(1.2, 0.8, 0.8, 0x8a5a3c, 0, 0.5, 0).box(0.84, 0.6, 0.04, 0x24262c, -0.12, 0.5, 0.4).box(0.14, 0.14, 0.06, 0xe5383b, 0.44, 0.66, 0.4).box(0.14, 0.14, 0.06, 0xffd23f, 0.44, 0.44, 0.4);
  for (const sx of [-1, 1]) b.box(0.12, 0.12, 0.12, 0x24262c, sx * 0.4, 0.05, 0.2).box(0.04, 0.4, 0.04, 0x9aa6ae, sx * 0.2, 1.0, -0.1, 0, 0, sx * -0.5);
  pixelArtInto(b, PXART.smiley, -0.12, 0.24, 0.425, 0.065, 0, 0.3);
});
def('joystick', 'low', 1.5, 1.0, 1.0, (b) => {
  // a great big joystick with a happy base, a red cube for a knob, and two buttons to stamp on
  b.box(1.36, 0.36, 0.94, 0x5a4ab8, 0, 0.2, 0, 0, 0, 0, { grad: 0.88 }).box(1.44, 0.1, 1.0, 0x3a2f80, 0, 0.05, 0).box(1.2, 0.05, 0.78, 0x8a7ae8, 0, 0.4, 0).box(0.56, 0.06, 0.56, 0x3a2f80, -0.24, 0.43, -0.04);
  b.box(0.15, 0.4, 0.15, 0xe8ecf4, -0.28, 0.6, -0.05, 0, 0, 0.14).box(0.4, 0.34, 0.4, 0xf04a4a, -0.33, 0.86, -0.05, 0, 0, 0.14, { grad: 0.85 }).box(0.12, 0.12, 0.42, 0xffc0c0, -0.42, 0.94, -0.05, 0, 0, 0.14);
  b.box(0.3, 0.12, 0.3, 0xffd23f, 0.34, 0.46, -0.16).box(0.3, 0.12, 0.3, 0x5ad0e0, 0.34, 0.46, 0.2).box(0.12, 0.03, 0.12, 0xffffff, 0.3, 0.53, -0.18).box(0.12, 0.03, 0.12, 0xffffff, 0.3, 0.53, 0.18);
  pxEyes(b, 0, 0.26, 0.475, 0.13, 0.2); b.box(0.24, 0.05, 0.03, 0x1b1f24, 0, 0.12, 0.48);
});
def('pxBush', 'low', 1.6, 0.98, 1.1, (b) => {
  // a hedge made of cubes, with somebody hiding in it
  const L = [0x3f9a4a, 0x57b858, 0x74d064];
  for (const [x, y, z, w, h, d, c] of [[0, 0.22, 0, 1.4, 0.44, 0.9, 0], [-0.34, 0.56, 0, 0.7, 0.3, 0.76, 1], [0.38, 0.52, 0.02, 0.6, 0.24, 0.7, 1], [-0.3, 0.78, -0.02, 0.44, 0.2, 0.5, 2], [0.42, 0.7, 0, 0.36, 0.16, 0.44, 2], [-0.6, 0.3, 0.4, 0.3, 0.26, 0.2, 1], [0.1, 0.2, 0.46, 0.4, 0.24, 0.16, 1], [0.62, 0.3, 0.38, 0.26, 0.3, 0.24, 1], [-0.24, 0.12, 0.48, 0.24, 0.24, 0.12, 2]]) b.box(w, h, d, L[c], x, y, z, 0, 0, 0, { grad: 0.88 });
  b.box(0.44, 0.22, 0.05, 0x1f4a28, 0.02, 0.5, 0.42); pxEyes(b, 0.02, 0.5, 0.45, 0.13, 0.11);
  for (const [x, y, z, c] of [[-0.44, 0.94, 0.12, 0xff8fb0], [0.5, 0.84, 0.1, 0xffffff], [-0.62, 0.52, 0.46, 0xffd23f], [0.42, 0.4, 0.5, 0xff8fb0], [-0.12, 0.34, 0.54, 0xffffff]]) b.box(0.22, 0.08, 0.05, c, x, y, z).box(0.08, 0.22, 0.05, c, x, y, z).box(0.08, 0.08, 0.07, c === 0xffd23f ? 0xff8a3c : 0xffd23f, x, y, z);
});
def('arcade', 'tall', 1.4, 2.7, 1.1, (b) => {
  // an arcade machine with a game of hearts and stars on its screen
  b.box(1.2, 1.2, 0.9, 0x3a4aa8, 0, 0.6, 0).box(1.2, 0.2, 1.0, 0x24262c, 0, 1.3, 0.1, -0.2, 0, 0).box(1.2, 1.0, 0.7, 0x3a4aa8, 0, 1.9, -0.1).box(1.24, 0.3, 0.8, 0xe5383b, 0, 2.52, -0.05);
  b.box(0.96, 0.76, 0.04, 0x10142a, 0, 1.92, 0.26).box(0.12, 0.2, 0.12, 0x9aa6ae, -0.3, 1.44, 0.3).box(0.2, 0.16, 0.2, 0xe5383b, -0.3, 1.6, 0.3).box(0.14, 0.06, 0.14, 0xffd23f, 0.16, 1.39, 0.36).box(0.14, 0.06, 0.14, 0x5ad0e0, 0.38, 1.39, 0.36);
  pixelArtInto(b, PXART.heart, -0.2, 1.72, 0.285, 0.045, 0, 0.3); pixelArtInto(b, PXART.star, 0.24, 1.86, 0.285, 0.04, 0, 0.3);
  for (let i = 0; i < 5; i++) b.box(0.14, 0.14, 0.03, [0xffd23f, 0xffffff, 0x5ad0e0, 0xffffff, 0xffd23f][i], -0.44 + i * 0.22, 2.52, 0.36, 0, 0, 0, { glow: true, grad: 1 });
  b.box(0.3, 0.1, 0.04, 0x24262c, 0, 0.6, 0.46).box(1.24, 0.1, 0.94, 0x24262c, 0, 0.05, 0);
});
def('pxTree', 'tall', 1.8, 2.95, 1.7, (b) => {
  // an apple tree made of cubes, with an owl's front door in the trunk
  const L = [0x3a9448, 0x55b657, 0x78d268], A = 0xf04a4a;
  b.box(0.56, 1.4, 0.56, 0x9a6640, 0, 0.7, 0, 0, 0, 0, { grad: 0.85 }).box(0.16, 1.4, 0.58, 0x7a4c2c, -0.12, 0.7, 0).box(0.84, 0.2, 0.84, 0x7a4c2c, 0, 0.1, 0).box(0.3, 0.16, 0.3, 0x9a6640, 0.42, 0.95, 0.05);
  b.box(0.3, 0.36, 0.06, 0x3a2418, 0.05, 0.86, 0.28); pxEyes(b, 0.05, 0.88, 0.31, 0.1, 0.075);
  for (const [x, y, z, w, h, d, c] of [[0, 1.65, 0, 1.7, 0.56, 1.6, 0], [0, 2.1, 0, 1.36, 0.46, 1.3, 1], [0.05, 2.5, 0, 0.94, 0.42, 0.9, 1], [0, 2.8, 0, 0.5, 0.26, 0.5, 2], [-0.62, 1.95, 0.55, 0.44, 0.3, 0.44, 2], [0.6, 1.98, 0.5, 0.4, 0.26, 0.4, 2], [0.32, 2.36, 0.46, 0.36, 0.24, 0.3, 2], [-0.4, 1.4, 0.6, 0.5, 0.26, 0.4, 1], [0.56, 1.42, 0.5, 0.44, 0.24, 0.5, 0]]) b.box(w, h, d, L[c], x, y, z, 0, 0, 0, { grad: 0.88 });
  for (const [x, y, z] of [[-0.3, 1.66, 0.84], [0.36, 1.74, 0.84], [-0.1, 2.12, 0.7], [0.72, 1.5, 0.8], [0.02, 2.52, 0.48], [-0.76, 1.58, 0.82]]) b.box(0.22, 0.22, 0.16, A, x, y, z).box(0.07, 0.07, 0.18, 0xffd0d0, x - 0.05, y + 0.05, z).box(0.05, 0.09, 0.06, 0x7a4c2c, x, y + 0.15, z);
});
def('blockTower', 'tall', 1.4, 2.95, 1.2, (b) => {
  // four friends standing on each other's heads: a pig, a frog, a cat and a chick, all perfectly square
  const S = 0.72, face = (y, c, d, ry, fn) => b.at(Math.sin(y * 3) * 0.05, y, 0, ry, () => { b.box(1.0, S - 0.04, 0.86, c, 0, S / 2, 0, 0, 0, 0, { grad: 0.86 }).box(1.04, 0.1, 0.9, d, 0, 0.05, 0); fn(); });
  face(0, 0xff9ab8, 0xe56f94, 0.08, () => { b.box(0.4, 0.26, 0.12, 0xffc0d2, 0, 0.3, 0.45).box(0.08, 0.12, 0.04, 0xb84a6a, -0.09, 0.3, 0.52).box(0.08, 0.12, 0.04, 0xb84a6a, 0.09, 0.3, 0.52); pxEyes(b, 0, 0.54, 0.435, 0.13, 0.3); });
  face(S, 0x6fce5a, 0x4aa03c, -0.12, () => { for (const sx of [-1, 1]) b.box(0.26, 0.2, 0.3, 0x6fce5a, sx * 0.28, S + 0.02, 0.26); pxEyes(b, 0, 0.7, 0.42, 0.15, 0.28); b.box(0.64, 0.07, 0.04, 0x1f5a28, 0, 0.3, 0.44).box(0.08, 0.08, 0.04, 0x1f5a28, -0.34, 0.36, 0.44).box(0.08, 0.08, 0.04, 0x1f5a28, 0.34, 0.36, 0.44).box(0.18, 0.12, 0.05, 0xff7a94, 0.1, 0.24, 0.44); });
  face(S * 2, 0x5a5f78, 0x3c4058, 0.1, () => { b.box(0.44, 0.28, 0.06, 0xffffff, 0, 0.24, 0.43).box(0.12, 0.08, 0.05, 0xff8fb0, 0, 0.36, 0.46); for (const sx of [-1, 1]) b.box(0.24, 0.05, 0.04, 0xffffff, sx * 0.44, 0.26, 0.45); pxEyes(b, 0, 0.5, 0.435, 0.14, 0.24); });
  face(S * 3, 0xffd84a, 0xf0b020, -0.06, () => { b.box(0.3, 0.16, 0.24, 0xff8a3c, 0, 0.32, 0.5).box(0.16, 0.12, 0.16, 0xff8a3c, 0, S + 0.03, 0).box(0.1, 0.12, 0.1, 0xff8a3c, 0.1, S + 0.1, 0); pxEyes(b, 0, 0.5, 0.435, 0.14, 0.24); for (const sx of [-1, 1]) b.box(0.12, 0.3, 0.4, 0xf0b020, sx * 0.54, 0.34, 0); });
});
def('boxRobot', 'tall', 1.5, 2.7, 1.0, (b) => {
  // a robot made of boxes, waving hello
  const M = 0xb8c4d0, MD = 0x8c96a4;
  for (const sx of [-1, 1]) b.box(0.3, 0.8, 0.3, MD, sx * 0.25, 0.4, 0).box(0.4, 0.16, 0.5, 0x3a4252, sx * 0.25, 0.08, 0.06).box(0.22, 0.8, 0.22, MD, sx * 0.62, sx > 0 ? 1.9 : 1.3, 0, 0, 0, sx > 0 ? -0.5 : 0).box(0.28, 0.24, 0.28, 0xe5383b, sx > 0 ? 0.84 : -0.62, sx > 0 ? 2.32 : 0.86, 0);
  b.box(0.96, 0.9, 0.6, M, 0, 1.25, 0).box(0.5, 0.36, 0.04, 0x10142a, 0, 1.3, 0.3).box(0.1, 0.1, 0.06, 0x7fe04a, -0.12, 1.34, 0.31, 0, 0, 0, { glow: true, grad: 1 }).box(0.1, 0.1, 0.06, 0xffd23f, 0.1, 1.26, 0.31, 0, 0, 0, { glow: true, grad: 1 });
  b.box(0.2, 0.14, 0.2, MD, 0, 1.77, 0).box(0.8, 0.66, 0.6, M, 0, 2.17, 0).box(0.06, 0.24, 0.06, MD, 0, 2.62, 0).box(0.14, 0.14, 0.14, 0xe5383b, 0, 2.78, 0, 0, 0, 0, { glow: true, grad: 1 });
  pxEyes(b, 0, 2.24, 0.31, 0.16, 0.18);
  b.box(0.36, 0.06, 0.03, 0x1b1f24, 0, 1.98, 0.31).box(0.06, 0.06, 0.03, 0x1b1f24, -0.2, 2.04, 0.31).box(0.06, 0.06, 0.03, 0x1b1f24, 0.2, 2.04, 0.31);
});
def('heartSign', 'tall', 1.7, 2.95, 1.0, (b) => {
  // a great big heart on a striped post, smiling, with a little heart on a spring either side
  b.box(1.0, 0.24, 0.8, 0x7c8890, 0, 0.12, 0).box(0.7, 0.14, 0.6, 0xb8c4d0, 0, 0.3, 0); for (let i = 0; i < 5; i++) b.box(0.24, 0.2, 0.24, i % 2 ? 0xf04a4a : 0xffffff, 0, 0.46 + i * 0.2, 0);
  pixelArtInto(b, PXART.heart, 0, 1.38, 0, 0.19, 0, 2.2); for (const [x, y, w, h] of [[-0.5, 1.9, 0.14, 0.4], [0.5, 1.9, 0.14, 0.4]]) b.box(w, h, 0.44, 0xc42f34, x * 1.4, y + 0.2, 0);
  pxEyes(b, 0, 2.2, 0.225, 0.17, 0.22); b.box(0.3, 0.07, 0.05, 0x5a1218, 0, 1.92, 0.22).box(0.07, 0.07, 0.05, 0x5a1218, -0.18, 1.99, 0.22).box(0.07, 0.07, 0.05, 0x5a1218, 0.18, 1.99, 0.22);
  for (const sx of [-1, 1]) { b.box(0.08, 0.6, 0.08, 0xffd23f, sx * 0.62, 0.5, 0); pixelArtInto(b, PXART.heart, sx * 0.62, 0.7, 0.05, 0.055, 0, 2.4); }
});
// The pieces of the set piece (see src/levels/wonders.js): blocks that drop out of the sky into the lanes, and the square on the boards that says where.
const dropBlock = (name, c, mouth) => def(name, 'tall', 1.9, 2.0, 1.3, (b) => {
  const T = (k) => tone(c, k);
  b.box(1.96, 1.96, 1.36, T(-0.34), 0, 0.98, 0, 0, 0, 0, { grad: 0.9 }).box(1.6, 1.6, 1.4, c, 0, 0.98, 0, 0, 0, 0, { grad: 0.92 }).box(2.0, 1.6, 1.0, T(-0.1), 0, 0.98, 0, 0, 0, 0, { grad: 0.9 }).box(1.6, 2.0, 1.0, T(0.3), 0, 0.98, 0, 0, 0, 0, { grad: 1 });
  b.box(0.3, 0.3, 1.42, T(0.55), -0.58, 1.56, 0).box(0.16, 0.16, 1.42, T(0.55), -0.3, 1.63, 0).box(0.16, 0.16, 1.42, T(0.55), -0.65, 1.24, 0);
  for (const sx of [-1, 1]) for (const sy of [0.18, 1.78]) b.box(0.16, 0.16, 1.4, T(0.5), sx * 0.8, sy, 0);
  pxEyes(b, 0, 1.12, 0.71, 0.3, 0.34); for (const sx of [-1, 1]) b.box(0.24, 0.14, 0.02, 0xffb0c0, sx * 0.62, 0.76, 0.71);
  if (mouth) b.box(0.3, 0.26, 0.03, 0x1b1f24, 0, 0.6, 0.71).box(0.18, 0.1, 0.03, 0xff7a94, 0, 0.53, 0.72); else b.box(0.4, 0.09, 0.03, 0x1b1f24, 0, 0.58, 0.71).box(0.09, 0.09, 0.03, 0x1b1f24, -0.24, 0.67, 0.71).box(0.09, 0.09, 0.03, 0x1b1f24, 0.24, 0.67, 0.71);
}, { square: true });
dropBlock('dropRed', 0xf0564a, 1); dropBlock('dropBlue', 0x4f9cf0, 0); dropBlock('dropGreen', 0x62c84e, 1); dropBlock('dropPink', 0xff86c0, 0);
def('dropBrick', 'low', 2.0, 0.94, 1.0, (b) => {
  // a flat one, to jump over
  b.box(2.0, 0.9, 1.0, 0xc87a1e, 0, 0.45, 0, 0, 0, 0, { grad: 0.9 }).box(1.72, 0.64, 1.04, 0xffb03a, 0, 0.45, 0, 0, 0, 0, { grad: 0.92 }).box(1.72, 0.94, 0.72, 0xffcf7a, 0, 0.45, 0).box(0.24, 0.14, 1.06, 0xfff0c8, -0.64, 0.64, 0).box(0.12, 0.14, 1.06, 0xfff0c8, -0.42, 0.64, 0);
  pxEyes(b, 0, 0.52, 0.53, 0.2, 0.3); b.box(0.22, 0.12, 0.03, 0x1b1f24, 0, 0.3, 0.53);
}, { square: true });
def('dropMark', 'deco', 0.5, 0.03, 3.0, (b) => {
  const o = { glow: true, grad: 1, sharp: true };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.7, 0.03, 0.18, 0xff5a5a, sx * 0.64, 0.045, sz * 0.66, 0, 0, 0, o).box(0.18, 0.03, 0.7, 0xff5a5a, sx * 0.9, 0.045, sz * 0.4, 0, 0, 0, o);
  b.box(0.5, 0.03, 0.18, 0xffffff, 0, 0.045, 0, 0, 0, 0, o).box(0.18, 0.031, 0.5, 0xffffff, 0, 0.045, 0, 0, 0, 0, o);
}, { square: true });
def('rollCube', 'low', 1.1, 1.0, 1.0, (b) => {
  // a cube tumbling down the lane
  b.box(0.74, 0.74, 0.74, 0xa070e0, 0, 0, 0, 0, 0, 0, { grad: 1 });
  [[0.38, 0, 0, 0xffd23f, 0.02, 0.5, 0.5], [-0.38, 0, 0, 0x5ad0e0, 0.02, 0.5, 0.5], [0, 0.38, 0, 0xff8fb0, 0.5, 0.02, 0.5], [0, -0.38, 0, 0x7fe04a, 0.5, 0.02, 0.5], [0, 0, 0.38, 0xffb347, 0.5, 0.5, 0.02], [0, 0, -0.38, 0xffffff, 0.5, 0.5, 0.02]].forEach(([x, y, z, c, w, h, d]) => b.box(w, h, d, c, x, y, z, 0, 0, 0, { grad: 1 }));
}, { center: true });
def('cubeEgg', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the block bird drops: a square egg (it still rolls, somehow)
  b.box(0.6, 0.72, 0.6, 0xfff6e0, 0, 0, 0, 0, 0, 0, { grad: 0.92 }).box(0.44, 0.9, 0.44, 0xfff6e0, 0, 0, 0, 0, 0, 0, { grad: 0.92 });
  for (const [x, y, z] of [[0.31, 0.1, 0.1], [-0.31, -0.15, -0.1], [0.1, 0.2, 0.31], [-0.12, -0.1, -0.31], [0.05, 0.46, 0.05]]) b.box(0.14, 0.14, 0.14, 0x5ad0e0, x * 0.94, y, z * 0.94);
}, { center: true });
def('cubePillar', 'low', 1.5, 0.9, 0.9, (b) => {
  // a caterpillar made of cubes, humping across; it faces +x
  [0x7fe04a, 0x4fae56, 0x7fe04a, 0x4fae56].forEach((c, i) => b.box(0.36, 0.36, 0.44, c, -0.52 + i * 0.3, 0.2 + (i % 2) * 0.08, 0, 0, 0, 0, { grad: 0.9 }));
  b.box(0.46, 0.46, 0.5, 0xffd23f, 0.52, 0.34, 0, 0, 0, 0, { grad: 0.9 });
  for (const sz of [-1, 1]) b.box(0.03, 0.16, 0.14, 0xffffff, 0.76, 0.4, sz * 0.13, 0, 0, 0, { grad: 1 }).box(0.04, 0.08, 0.07, 0x1b1f24, 0.77, 0.37, sz * 0.13, 0, 0, 0, { grad: 1 }).box(0.05, 0.22, 0.05, 0x1b1f24, 0.56, 0.66, sz * 0.13).box(0.1, 0.1, 0.1, 0xe5383b, 0.56, 0.8, sz * 0.13);
  b.box(0.03, 0.05, 0.2, 0x1b1f24, 0.76, 0.22, 0);
  for (let i = 0; i < 4; i++) for (const sz of [-1, 1]) b.box(0.08, 0.1, 0.08, 0x2f7a34, -0.52 + i * 0.3, 0.05, sz * 0.2);
});
def('blockBird', 'deco', 2.2, 1.2, 1.4, (b) => {
  // a bird made of blocks, with a square egg to drop
  b.box(0.7, 0.6, 0.9, 0x4f8fe0, 0, 0, 0, 0, 0, 0, { grad: 0.9 }).box(0.5, 0.3, 0.6, 0xffffff, 0, -0.2, 0.06).box(0.5, 0.5, 0.5, 0x4f8fe0, 0, 0.34, 0.5, 0, 0, 0, { grad: 0.9 }).box(0.2, 0.14, 0.3, 0xffb347, 0, 0.26, 0.86);
  pxEyes(b, 0, 0.42, 0.76, 0.14, 0.15);
  b.box(0.16, 0.26, 0.16, 0xe5383b, 0, 0.7, 0.44).box(0.3, 0.1, 0.5, 0x3a6ac0, 0, 0.1, -0.6).box(0.2, 0.1, 0.3, 0x3a6ac0, 0, 0.2, -0.86);
  for (const sx of [-1, 1]) b.box(0.08, 0.2, 0.08, 0xffb347, sx * 0.16, -0.4, 0.05);
  b.box(0.3, 0.36, 0.3, 0xfff6e0, 0, -0.6, 0.05);
}, {
  wings: (b, sx) => { b.box(0.7, 0.1, 0.6, 0x4f8fe0, sx * 0.4, 0, 0).box(0.4, 0.1, 0.44, 0x3a6ac0, sx * 0.9, 0, -0.06).box(0.2, 0.1, 0.26, 0x3a6ac0, sx * 1.16, 0, -0.14); }, wingAt: [0.3, 0.1, 0],
});
for (const n of ['pxCrate', 'cubeJelly', 'retroTV', 'joystick', 'pxBush', 'arcade', 'pxTree', 'blockTower', 'boxRobot', 'heartSign', 'rollCube', 'cubeEgg', 'cubePillar', 'blockBird']) DEF[n].square = true;

// ---------- Disco Land ----------
export const NEON = { pink: 0xff3fa4, cyan: 0x2fe0ff, yellow: 0xffe23f, purple: 0x9a4fff, green: 0x5fff8f, orange: 0xff8a3c };
export const NEONS = [NEON.pink, NEON.cyan, NEON.yellow, NEON.purple, NEON.green, NEON.orange];
const GLITTER = [0xffffff, 0xff9fd8, 0x9fe8ff, 0xfff0a0, 0xd0b0ff, 0xe8e8f0];
const GLOW = { glow: true, grad: 1 };
// A glitter ball: every little mirror a different colour.
export function discoBallInto(b, r, x, y, z) {
  b.add(new THREE.IcosahedronGeometry(r, 2), (px, py, pz, i) => GLITTER[(Math.floor(i / 3) * 5 + Math.floor(i / 12)) % 6], x, y, z, 0, 0, 0, 1, 1, 1, GLOW);
}
// A loudspeaker, w wide, h high and d deep, standing on (x, y, z) and facing +z.
export function speakerInto(b, x, y, z, w, h, d, col = NEON.pink) {
  b.box(w, h, d, 0x5a4a96, x, y + h / 2, z, 0, 0, 0, { grad: 0.85 }).box(w * 0.9, h * 0.94, 0.04, 0x3a2f68, x, y + h / 2, z + d / 2);
  const R = Math.min(w, h * 0.6) * 0.36, f = z + d / 2 + 0.03;
  b.cyl(R, R, 0.05, 0x15121a, x, y + h * 0.36, f, PI / 2, 0, 0, { seg: 14 }).tor(R, 0.035, col, x, y + h * 0.36, f + 0.02, 0, 0, 0, { seg: 16, tseg: 4, ...GLOW }).sph(R * 0.4, 0x4a4456, x, y + h * 0.36, f, 1, 1, 0.5, { seg: 8 });
  b.cyl(R * 0.45, R * 0.45, 0.05, 0x15121a, x, y + h * 0.8, f, PI / 2, 0, 0, { seg: 10 }).sph(R * 0.2, 0xd8d0e8, x, y + h * 0.8, f, 1, 1, 0.5, { seg: 6 });
}
// A record: a black disc with a bright label. It lies flat unless it is turned.
export function recordInto(b, r, x, y, z, rx = 0, ry = 0, rz = 0, col = NEON.pink) {
  b.at(x, y, z, ry, () => { b.cyl(r, r, 0.04, 0x1b1820, 0, 0, 0, rx, 0, rz, { seg: 18 }).cyl(r * 0.72, r * 0.72, 0.046, 0x2c2834, 0, 0, 0, rx, 0, rz, { seg: 18 }).cyl(r * 0.38, r * 0.38, 0.056, col, 0, 0, 0, rx, 0, rz, { seg: 12 }).cyl(r * 0.06, r * 0.06, 0.066, 0xffffff, 0, 0, 0, rx, 0, rz, { seg: 6 }); });
}
// A music note, about 1.1 s high, flat in x and y.
export function noteInto(b, x, y, z, s = 1, col = NEON.cyan, two = false, o = GLOW) {
  b.at(x, y, z, 0, () => {
    b.sph(0.2, col, 0, 0.15, 0, 1.25, 0.85, 0.6, { seg: 9, ...o }).box(0.07, 0.85, 0.07, col, 0.2, 0.6, 0, 0, 0, 0, o);
    if (two) b.sph(0.2, col, 0.62, 0.27, 0, 1.25, 0.85, 0.6, { seg: 9, ...o }).box(0.07, 0.85, 0.07, col, 0.82, 0.72, 0, 0, 0, 0, o).box(0.7, 0.16, 0.07, col, 0.51, 1.04, 0, 0, 0, 0.19, o);
    else b.box(0.34, 0.14, 0.07, col, 0.36, 0.92, 0, 0, 0, -0.5, o);
  }, s);
}
// A dancer, about 1.75 s tall, facing +z: flared trousers, a big round hairdo and one arm pointing at the sky.
export function dancerInto(b, x, y, z, s = 1, o = {}) {
  const top = o.top ?? NEON.pink, legs = o.legs ?? 0xffffff, skin = o.skin ?? 0xc98a5a, hair = o.hair ?? 0x2a1c16, left = o.left ? -1 : 1;
  b.at(x, y, z, o.ry || 0, () => {
    for (const sx of [-1, 1]) b.cyl(0.09, 0.2, 0.8, legs, sx * (0.14 + 0.06), 0.42, 0, 0, 0, sx * -0.12, { seg: 8 }).box(0.2, 0.08, 0.3, 0xffe23f, sx * 0.25, 0.04, 0.05);
    b.cap(0.2, 0.36, top, 0, 1.08, 0, 0, 0, 0, { seg: 9 }).cyl(0.21, 0.21, 0.07, 0xffe23f, 0, 0.84, 0, 0, 0, 0, { seg: 9 });
    b.sph(0.2, skin, 0, 1.56, 0, 1, 1.05, 1, { seg: 10 }).sph(0.3, hair, 0, 1.68, -0.06, 1.1, 0.95, 1, { seg: 10 });
    for (const sx of [-1, 1]) b.sph(0.03, 0x1b1f24, sx * 0.08, 1.57, 0.18, 1, 1.2, 0.6, { seg: 5 });
    b.tor(0.07, 0.014, 0x7a2a2a, 0, 1.5, 0.17, 0.3, 0, PI, { arc: PI, seg: 7, tseg: 3 });
    // one arm up, pointing; the other on the hip
    b.cap(0.065, 0.5, top, left * 0.36, 1.5, 0, 0, 0, left * -0.6, { seg: 6 }).sph(0.08, skin, left * 0.54, 1.8, 0, 1, 1, 1, { seg: 6 });
    b.cap(0.065, 0.3, top, -left * 0.3, 1.12, 0, 0, 0, -left * 0.9, { seg: 6 }).sph(0.075, skin, -left * 0.24, 0.94, 0.06, 1, 1, 1, { seg: 6 });
  }, s);
}
def('recordStack', 'low', 1.3, 0.7, 1.1, (b) => {
  // a pile of records, with two leaning against it
  for (let i = 0; i < 7; i++) recordInto(b, 0.42, Math.sin(i * 2.3) * 0.05, 0.03 + i * 0.07, Math.cos(i * 1.7) * 0.05, 0, i, 0, NEONS[i % 6]);
  recordInto(b, 0.38, 0.5, 0.36, 0.1, 0, 0, PI / 2 - 0.3, NEON.cyan); recordInto(b, 0.36, -0.52, 0.34, 0.12, 0, 0, PI / 2 + 0.3, NEON.yellow);
});
def('boomBox', 'low', 1.6, 0.98, 0.9, (b) => {
  // a big happy portable stereo: the loudspeakers are its eyes, and the slot for the tape is its mouth
  b.box(1.5, 0.74, 0.56, 0xff5fb4, 0, 0.42, 0, 0, 0, 0, { grad: 0.86 }).box(1.56, 0.1, 0.6, 0xffffff, 0, 0.8, 0).box(1.38, 0.6, 0.04, 0x4a3f78, 0, 0.42, 0.29);
  for (const sx of [-1, 1]) {
    b.cyl(0.29, 0.29, 0.06, 0xffffff, sx * 0.4, 0.46, 0.31, PI / 2, 0, 0, { seg: 14 }).tor(0.29, 0.035, sx > 0 ? NEON.yellow : NEON.cyan, sx * 0.4, 0.46, 0.33, 0, 0, 0, { seg: 14, tseg: 4, ...GLOW }).sph(0.15, 0x1b1820, sx * 0.4 - sx * 0.04, 0.44, 0.34, 1, 1.1, 0.4, { seg: 9 }).sph(0.05, 0xffffff, sx * 0.4 + 0.02, 0.51, 0.39, 1, 1, 0.5, { seg: 6 });
    b.box(0.12, 0.08, 0.6, 0x4a3f78, sx * 0.5, 0.04, 0).cyl(0.03, 0.03, 0.18, 0xe8e0f4, sx * 0.56, 0.9, 0, 0, 0, 0, { seg: 6 });
  }
  b.tor(0.16, 0.035, 0xffffff, 0, 0.32, 0.32, 0, 0, PI, { arc: PI, seg: 9, tseg: 4 }).cap(0.035, 1.0, 0xe8e0f4, 0, 0.98, 0, 0, 0, PI / 2, { seg: 6 });
  for (let i = 0; i < 5; i++) b.box(0.1, 0.05, 0.1, NEONS[i], -0.28 + i * 0.14, 0.87, 0.14, 0, 0, 0, GLOW);
  b.cyl(0.015, 0.015, 0.5, 0xe8e0f4, 0.72, 1.0, -0.16, 0, 0, -0.5, { seg: 5 }).sph(0.05, NEON.yellow, 0.84, 1.2, -0.16, 1, 1, 1, { seg: 6 });
});
def('platformShoes', 'low', 1.5, 0.98, 1.1, (b) => {
  // a pair of enormous glittery platform shoes, one just stepping out
  for (const sx of [-1, 1]) {
    const c = sx > 0 ? 0xb06fff : 0xff5fb4;
    b.at(sx * 0.36, 0, sx * 0.06, sx * 0.2, () => {
      b.box(0.5, 0.2, 1.0, 0xffffff, 0, 0.1, 0.02, 0, 0, 0, { grad: 0.92 }).box(0.52, 0.08, 1.02, NEON.yellow, 0, 0.2, 0.02).box(0.5, 0.14, 1.0, c, 0, 0.31, 0.02).box(0.42, 0.3, 0.34, 0xffffff, 0, 0.48, -0.3);
      b.sph(0.27, c, 0, 0.44, 0.24, 0.95, 0.72, 1.25, { seg: 11 }).cyl(0.22, 0.24, 0.42, c, 0, 0.7, -0.24, 0, 0, 0, { seg: 11 }).tor(0.22, 0.045, 0xffffff, 0, 0.91, -0.24, PI / 2, 0, 0, { seg: 12, tseg: 5 }).cyl(0.19, 0.19, 0.02, 0x3a2f58, 0, 0.91, -0.24, 0, 0, 0, { seg: 10 });
      starInto(b, 0, 0.58, 0.42, 0.13, NEON.yellow, GLOW); b.box(0.5, 0.07, 0.12, NEON.cyan, 0, 0.62, 0.02, 0.5, 0, 0);
    });
  }
});
def('floorLights', 'low', 1.6, 0.98, 0.9, (b) => {
  // three fat stage lamps having a sing-song on their stand
  b.box(1.56, 0.14, 0.6, 0x5a4a96, 0, 0.07, 0, 0, 0, 0, { grad: 0.9 }).box(1.6, 0.05, 0.64, NEON.pink, 0, 0.03, 0, 0, 0, 0, GLOW);
  for (let i = -1; i <= 1; i++) { const c = [NEON.pink, NEON.yellow, NEON.cyan][i + 1], y = 0.52 + (i ? 0 : 0.1); b.at(i * 0.5, 0, 0, i * 0.3, () => {
    for (const sx of [-1, 1]) b.box(0.05, y - 0.06, 0.1, 0xe8e0f4, sx * 0.24, y / 2 + 0.06, 0);
    b.cyl(0.25, 0.19, 0.4, 0x7a68c0, 0, y, 0, 1.15, 0, 0, { seg: 12 }).tor(0.25, 0.04, 0xffffff, 0, y + 0.085, 0.185, 1.15 - PI / 2, 0, 0, { seg: 12, tseg: 5 }).cyl(0.22, 0.22, 0.04, c, 0, y + 0.08, 0.18, 1.15, 0, 0, { seg: 12, ...GLOW });
    for (const sx of [-1, 1]) b.sph(0.045, 0x1b1820, sx * 0.08, y + 0.13, 0.225, 1, 1.4, 0.5, { seg: 6 }); b.tor(0.06, 0.016, 0x1b1820, 0, y + 0.05, 0.25, -0.4, 0, PI, { arc: PI, seg: 7, tseg: 4 });
  }); }
});
def('cassette', 'low', 1.7, 0.98, 0.7, (b) => {
  // a giant cassette tape, with the two reels for eyes and a pencil through one of them
  b.box(1.6, 0.94, 0.26, 0x35c4e0, 0, 0.48, 0, 0, 0, 0, { grad: 0.88 }).box(1.44, 0.58, 0.3, 0xffffff, 0, 0.55, 0).box(1.44, 0.1, 0.31, NEON.pink, 0, 0.78, 0).box(1.44, 0.06, 0.31, NEON.yellow, 0, 0.7, 0).box(1.04, 0.32, 0.33, 0x4a3f78, 0, 0.48, 0).box(0.9, 0.16, 0.36, 0x2a93ac, 0, 0.09, 0);
  for (const sx of [-1, 1]) {
    b.cyl(0.14, 0.14, 0.36, 0xffffff, sx * 0.32, 0.48, 0, PI / 2, 0, 0, { seg: 12 }).sph(0.065, 0x1b1820, sx * 0.3, 0.47, 0.18, 1, 1.2, 0.4, { seg: 7 }).cyl(0.035, 0.035, 0.3, 0xffffff, sx * 0.72, 0.1, 0, PI / 2, 0, 0, { seg: 6 });
    b.box(0.3, 0.12, 0.6, 0x4a3f78, sx * 0.6, 0.05, 0);
  }
  b.tor(0.09, 0.022, 0xffffff, 0, 0.45, 0.17, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
});
def('speakerStack', 'tall', 1.6, 2.9, 1.2, (b) => {
  // a stack of loudspeakers singing its heart out: the big one below is the mouth, the two up above are the eyes
  b.box(1.5, 1.5, 1.0, 0x7a5fd8, 0, 0.8, 0, 0, 0, 0, { grad: 0.86 }).box(1.3, 1.3, 0.05, 0x4a3f78, 0, 0.8, 0.5).box(1.6, 0.12, 1.1, 0xffffff, 0, 0.06, 0);
  b.cyl(0.54, 0.54, 0.06, 0x2a2440, 0, 0.78, 0.53, PI / 2, 0, 0, { seg: 18 }).tor(0.54, 0.05, NEON.pink, 0, 0.78, 0.56, 0, 0, 0, { seg: 18, tseg: 5, ...GLOW }).sph(0.3, 0xff7a94, 0, 0.6, 0.54, 1.2, 0.7, 0.4, { seg: 10 }).box(0.5, 0.12, 0.05, 0xffffff, 0, 1.12, 0.56);
  b.at(0, 1.55, 0, 0, () => {
    b.box(1.36, 0.94, 0.86, 0xff5fb4, 0, 0.48, 0, 0, 0, 0, { grad: 0.88 }).box(1.2, 0.78, 0.05, 0x4a3f78, 0, 0.48, 0.43);
    for (const sx of [-1, 1]) b.cyl(0.26, 0.26, 0.06, 0xffffff, sx * 0.3, 0.5, 0.46, PI / 2, 0, 0, { seg: 14 }).tor(0.26, 0.035, NEON.cyan, sx * 0.3, 0.5, 0.49, 0, 0, 0, { seg: 14, tseg: 4, ...GLOW }).sph(0.12, 0x1b1820, sx * 0.27, 0.48, 0.5, 1, 1.15, 0.4, { seg: 8 }).sph(0.04, 0xffffff, sx * 0.27 + 0.05, 0.54, 0.54, 1, 1, 0.5, { seg: 5 });
    b.cyl(0.02, 0.02, 0.3, 0xe8e0f4, -0.4, 1.06, 0, 0, 0, 0.3, { seg: 5 });
  });
  noteInto(b, 0.1, 2.5, 0, 0.42, NEON.yellow, true);
});
def('lavaLamp', 'tall', 1.1, 2.8, 1.1, (b) => {
  // a lava lamp as tall as a lamp-post
  b.cyl(0.3, 0.5, 0.6, 0xc8c0d8, 0, 0.3, 0, 0, 0, 0, { seg: 12 }).cyl(0.42, 0.3, 0.3, 0xc8c0d8, 0, 0.75, 0, 0, 0, 0, { seg: 12 });
  b.cyl(0.24, 0.44, 1.5, NEON.purple, 0, 1.65, 0, 0, 0, 0, { seg: 12, ...GLOW }).cyl(0.16, 0.24, 0.36, 0xc8c0d8, 0, 2.58, 0, 0, 0, 0, { seg: 12 });
  for (const [x, y, r] of [[0.08, 1.2, 0.2], [-0.1, 1.65, 0.15], [0.06, 2.0, 0.12], [-0.04, 2.25, 0.08]]) b.sph(r, NEON.orange, x, y, 0.42 - (y - 0.9) * 0.133, 1, 1.25, 0.5, { seg: 8, ...GLOW });
});
def('jukebox', 'tall', 1.5, 2.6, 1.0, (b) => {
  // a jukebox with a round top and glowing tubes
  b.box(1.3, 1.5, 0.8, 0x7a2a5a, 0, 0.75, 0, 0, 0, 0, { grad: 0.85 }).cyl(0.65, 0.65, 0.8, 0x7a2a5a, 0, 1.5, 0, PI / 2, 0, 0, { seg: 18 });
  b.tor(0.58, 0.07, NEON.yellow, 0, 1.5, 0.4, 0, 0, 0, { arc: PI, seg: 14, tseg: 5, ...GLOW }).tor(0.42, 0.06, NEON.cyan, 0, 1.5, 0.41, 0, 0, 0, { arc: PI, seg: 12, tseg: 5, ...GLOW });
  for (const sx of [-1, 1]) b.box(0.13, 1.4, 0.06, NEON.yellow, sx * 0.58, 0.8, 0.4, 0, 0, 0, GLOW).box(0.11, 1.4, 0.06, NEON.cyan, sx * 0.42, 0.8, 0.41, 0, 0, 0, GLOW);
  b.box(0.66, 0.5, 0.04, 0x15121a, 0, 1.2, 0.41).box(0.66, 0.6, 0.04, 0xe8c070, 0, 0.5, 0.41);
  recordInto(b, 0.2, 0, 1.22, 0.44, PI / 2, 0, 0, NEON.pink);
  for (let i = 0; i < 5; i++) b.box(0.07, 0.07, 0.03, NEONS[i], -0.22 + i * 0.11, 0.86, 0.42, 0, 0, 0, GLOW);
  b.box(1.4, 0.12, 0.9, 0x3a1830, 0, 0.06, 0);
});
def('neonNote', 'tall', 1.4, 2.8, 0.9, (b) => {
  // a giant neon note on a little stage
  b.cyl(0.6, 0.7, 0.3, 0x24202c, 0, 0.15, 0, 0, 0, 0, { seg: 12 }).tor(0.62, 0.04, NEON.pink, 0, 0.3, 0, PI / 2, 0, 0, { seg: 16, tseg: 4, ...GLOW });
  noteInto(b, -0.5, 0.42, 0, 2.0, NEON.cyan, true);
});
def('ballStand', 'tall', 1.5, 2.9, 1.3, (b) => {
  // a glitter ball in headphones and star-shaped sunglasses, on a chrome stand
  b.cyl(0.62, 0.7, 0.16, 0xe8e0f4, 0, 0.08, 0, 0, 0, 0, { seg: 14 }).tor(0.64, 0.045, NEON.cyan, 0, 0.17, 0, PI / 2, 0, 0, { seg: 16, tseg: 4, ...GLOW }).cyl(0.1, 0.3, 0.4, 0x7a68c0, 0, 0.34, 0, 0, 0, 0, { seg: 10 }).cyl(0.09, 0.09, 1.2, 0xe8e0f4, 0, 0.9, 0, 0, 0, 0, { seg: 8 }).sph(0.18, NEON.pink, 0, 0.95, 0, 1, 0.8, 1, { seg: 9 });
  b.add(new THREE.IcosahedronGeometry(0.7, 2), (px, py, pz, i) => [0xffffff, 0xffb8e4, 0xb8f0ff, 0xfff0a0, 0xd8c0ff, 0xe8e8f4][(Math.floor(i / 3) * 5 + Math.floor(i / 12)) % 6], 0, 2.05, 0);
  b.tor(0.76, 0.06, 0xff5fb4, 0, 2.08, 0, 0, 0, 0, { arc: PI, seg: 14, tseg: 6 }); for (const sx of [-1, 1]) b.cyl(0.26, 0.26, 0.18, 0xff5fb4, sx * 0.74, 2.05, 0, 0, 0, PI / 2, { seg: 12 }).cyl(0.18, 0.18, 0.2, 0xffffff, sx * 0.76, 2.05, 0, 0, 0, PI / 2, { seg: 10 });
  for (const sx of [-1, 1]) { b.at(sx * 0.25, 2.14, 0.66, sx * 0.3, () => { starInto(b, 0, 0, 0, 0.26, 0xffe23f, {}); starInto(b, 0, 0, 0.05, 0.17, 0x2a2440, {}); }); }
  b.box(0.2, 0.05, 0.05, 0xffe23f, 0, 2.16, 0.74).tor(0.2, 0.04, 0x2a2440, 0, 1.86, 0.66, 0.3, 0, PI, { arc: PI, seg: 10, tseg: 5 });
});
// Four dancers for the set piece (see src/levels/wonders.js) and for ordinary rows: taller than Robyn, each on a lit-up box, facing the runner.
const groover = (name, o) => def(name, 'tall', 1.6, 2.9, 1.0, (b) => {
  const c = o.box, L = o.left ? -1 : 1, skin = o.skin, top = o.top, legs = o.legs;
  b.cyl(0.66, 0.72, 0.24, 0x7a68c0, 0, 0.12, 0, 0, 0, 0, { seg: 10 }).cyl(0.6, 0.6, 0.05, c, 0, 0.25, 0, 0, 0, 0, { seg: 10, grad: 1 });
  // flares, platform shoes and a wide shiny belt
  for (const sx of [-1, 1]) b.cyl(0.13, 0.3, 0.86, legs, sx * 0.24, 0.76, 0, 0, 0, sx * 0.16, { seg: 8 }).box(0.24, 0.12, 0.42, o.shoe, sx * 0.33, 0.32, 0.08).tor(0.29, 0.03, c, sx * 0.31, 0.38, 0, PI / 2, 0, 0, { seg: 9, tseg: 4 });
  b.cap(0.27, 0.4, top, 0, 1.42, 0, 0, 0, 0, { seg: 8 }).cyl(0.29, 0.29, 0.13, 0xffe23f, 0, 1.13, 0, 0, 0, 0, { seg: 8 }).box(0.16, 0.16, 0.06, 0xffffff, 0, 1.13, 0.28);
  // a big pointed collar, one arm up at the stars and one on the hip
  for (const sx of [-1, 1]) b.cone(0.11, 0.3, 0xffffff, sx * 0.13, 1.62, 0.23, PI - 0.2, 0, sx * 0.5, { seg: 4 }); b.sph(0.06, 0xffe23f, 0, 1.5, 0.27, 1, 1, 0.5, { seg: 5 });
  b.cap(0.095, 0.5, top, L * 0.46, 1.86, 0, 0, 0, L * -0.62, { seg: 6 }).cone(0.17, 0.2, top, L * 0.6, 2.08, 0, 0, 0, PI + L * -0.62, { seg: 6 }).sph(0.11, skin, L * 0.69, 2.2, 0, 1, 1, 1, { seg: 6 }).cap(0.035, 0.14, skin, L * 0.75, 2.32, 0, 0, 0, L * -0.4, { seg: 5 });
  b.cap(0.095, 0.3, top, -L * 0.4, 1.52, 0, 0, 0, -L * 0.8, { seg: 6 }).cap(0.09, 0.22, top, -L * 0.42, 1.28, 0.08, 0, 0, L * 0.9, { seg: 6 }).sph(0.1, skin, -L * 0.3, 1.18, 0.14, 1, 1, 1, { seg: 5 });
  // the head
  b.sph(0.29, skin, 0, 2.06, 0.02, 1, 1.02, 0.96, { seg: 9 }).sph(0.05, skin, 0, 2.02, 0.31, 1, 0.9, 1, { seg: 6 }); for (const sx of [-1, 1]) b.sph(0.055, 0xff9a8a, sx * 0.19, 1.96, 0.24, 1, 0.7, 0.4, { seg: 6 });
  if (o.specs) for (const sx of [-1, 1]) b.sph(0.1, 0x2a2440, sx * 0.12, 2.1, 0.27, 1.15, 0.9, 0.4, { seg: 6 }).tor(0.105, 0.022, 0xffe23f, sx * 0.12, 2.1, 0.29, 0, 0, 0, { seg: 7, tseg: 4 }); else for (const sx of [-1, 1]) b.sph(0.05, 0x1b1f24, sx * 0.11, 2.09, 0.28, 1, 1.3, 0.5, { seg: 5 }).sph(0.018, 0xffffff, sx * 0.11 + 0.015, 2.11, 0.31, 1, 1, 0.5, { seg: 4 });
  b.tor(0.1, 0.028, 0x7a2a2a, 0, 1.96, 0.27, 0.2, 0, PI, { arc: PI, seg: 6, tseg: 4 });
  if (o.hair === 'puff') { b.sph(0.5, o.hc, 0, 2.36, -0.14, 1.05, 0.84, 0.8, { seg: 9 }); for (let i = 0; i < 7; i++) { const a = i / 6 * PI; b.sph(0.15, o.hc, Math.cos(a) * 0.44, 2.32 + Math.sin(a) * 0.38, 0.0, 1, 1, 1, { seg: 5 }); } b.tor(0.31, 0.04, c, 0, 2.28, 0.03, PI / 2 + 0.25, 0, 0, { seg: 10, tseg: 4 }); }
  else if (o.hair === 'quiff') b.sph(0.32, o.hc, 0, 2.18, -0.07, 1, 0.9, 0.95, { seg: 8 }).sph(0.2, o.hc, 0.06, 2.4, 0.18, 1.4, 0.75, 0.9, { seg: 6 }).sph(0.12, o.hc, 0.26, 2.44, 0.2, 1, 0.8, 1, { seg: 5 });
  else b.sph(0.32, o.hc, 0, 2.17, -0.07, 1.02, 0.92, 0.95, { seg: 8 }).sph(0.17, o.hc, -0.3, 2.42, -0.02, 1, 1, 1, { seg: 6 }).sph(0.17, o.hc, 0.3, 2.42, -0.02, 1, 1, 1, { seg: 6 }).tor(0.09, 0.03, c, -0.24, 2.34, -0.02, PI / 2, 0, 0.7, { seg: 6, tseg: 4 }).tor(0.09, 0.03, c, 0.24, 2.34, -0.02, PI / 2, 0, -0.7, { seg: 6, tseg: 4 });
});
groover('grooveRon', { box: NEON.cyan, top: 0xffffff, legs: 0xffffff, shoe: 0xff5fb4, skin: 0xf0c8a0, hair: 'quiff', hc: 0x6a3a20, specs: true });
groover('grooveBev', { box: NEON.pink, top: 0xff8a3c, legs: 0xff5fb4, shoe: 0xffffff, skin: 0x9a6440, hair: 'puff', hc: 0x4a2c1c, left: true });
groover('grooveSid', { box: NEON.yellow, top: 0x35c4e0, legs: 0xb06fff, shoe: 0xffe23f, skin: 0xc98a5a, hair: 'puff', hc: 0xc8642a, specs: true, left: true });
groover('grooveDot', { box: NEON.green, top: 0x5fd87f, legs: 0xffd84a, shoe: 0xff5fb4, skin: 0xf4d0b0, hair: 'buns', hc: 0xf0b84a });
// The floor they dance on: soft squares of light laid on the boards, three lanes wide and 12 m long. Two sets take turns.
for (const v of [0, 1]) def('danceTiles' + v, 'deco', 0.5, 0.03, 12.0, (b) => {
  const C = [0x5a1c50, 0x1a4870, 0x4a3a70, 0x38206c];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) b.box(1.02, 0.014, 1.1, C[(i + j * 2 + v * 2 + ((i * j) % 2)) % 4], (i - 2.5) * 1.1, 0.03, (j - 4.5) * 1.2, 0, 0, 0, { ...GLOW, sharp: true });
});
def('glitterBall', 'low', 1.1, 1.0, 1.0, (b) => {
  // a glitter ball rolling down the lane
  discoBallInto(b, 0.5, 0, 0, 0);
  b.tor(0.5, 0.025, 0xc8c0d8, 0, 0, 0, 0, PI / 2, 0, { seg: 18, tseg: 4 });
}, { center: true });
def('vinyl', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the flying stereo throws: a record, tumbling end over end
  b.cyl(0.5, 0.5, 0.09, 0x1b1820, 0, 0, 0, 0, 0, 0, { seg: 18 }).cyl(0.36, 0.36, 0.1, 0x2c2834, 0, 0, 0, 0, 0, 0, { seg: 18 }).cyl(0.2, 0.2, 0.11, NEON.yellow, 0, 0, 0, 0, 0, 0, { seg: 12, ...GLOW }).cyl(0.04, 0.04, 0.12, 0xffffff, 0, 0, 0, 0, 0, 0, { seg: 6 });
  b.tor(0.5, 0.03, NEON.pink, 0, 0, 0, PI / 2, 0, 0, { seg: 18, tseg: 4, ...GLOW });
}, { center: true });
def('rollerBoot', 'low', 1.4, 0.95, 0.9, (b) => {
  // a roller boot that has skated off by itself; it faces +x
  b.box(0.9, 0.1, 0.34, 0xc8c0d8, 0, 0.26, 0).sph(0.2, 0xffffff, 0.26, 0.42, 0, 1.5, 0.75, 0.85, { seg: 9 }).cyl(0.17, 0.19, 0.5, 0xffffff, -0.2, 0.58, 0, 0, 0, 0.06, { seg: 9 }).cyl(0.2, 0.19, 0.08, NEON.pink, -0.22, 0.86, 0, 0, 0, 0.06, { seg: 9 });
  b.box(0.3, 0.05, 0.36, NEON.pink, 0.1, 0.5, 0, 0, 0, -0.5).box(0.7, 0.07, 0.36, NEON.cyan, 0.05, 0.34, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.13, 0.13, 0.1, NEON.yellow, sx * 0.3, 0.13, sz * 0.19, PI / 2, 0, 0, { seg: 10 }).cyl(0.05, 0.05, 0.11, 0xffffff, sx * 0.3, 0.13, sz * 0.19, PI / 2, 0, 0, { seg: 6 });
  b.cyl(0.07, 0.09, 0.12, NEON.orange, 0.5, 0.14, 0, 0, 0, -0.5, { seg: 7 });
  for (let i = 0; i < 3; i++) b.box(0.03, 0.03, 0.2, NEON.pink, -0.02 + i * 0.07, 0.56 + i * 0.07 - i * i * 0.03, 0);
});
def('flyBox', 'deco', 2.4, 1.2, 1.2, (b) => {
  // a stereo that has grown wings, with a record ready to throw
  b.box(1.3, 0.66, 0.6, 0x3a3444, 0, 0, 0, 0, 0, 0, { grad: 0.85 }).box(1.3, 0.07, 0.6, 0xc8c0d8, 0, 0.36, 0).box(0.36, 0.16, 0.04, NEON.cyan, 0, 0.14, 0.31, 0, 0, 0, GLOW);
  for (const sx of [-1, 1]) { b.cyl(0.22, 0.22, 0.05, 0x15121a, sx * 0.4, -0.04, 0.31, PI / 2, 0, 0, { seg: 12 }).tor(0.22, 0.03, sx > 0 ? NEON.pink : NEON.yellow, sx * 0.4, -0.04, 0.33, 0, 0, 0, { seg: 12, tseg: 4, ...GLOW }); b.sph(0.07, 0xffffff, sx * 0.14, 0.14, 0.34, 1, 1.2, 0.5, { seg: 7 }).sph(0.035, 0x1b1f24, sx * 0.14, 0.13, 0.37, 1, 1.2, 0.5, { seg: 6 }); }
  b.tor(0.1, 0.02, 0x15121a, 0, -0.16, 0.32, 0, 0, PI, { arc: PI, seg: 7, tseg: 3 }).box(0.9, 0.05, 0.05, 0xc8c0d8, 0, 0.56, 0).box(0.05, 0.2, 0.05, 0xc8c0d8, -0.44, 0.46, 0).box(0.05, 0.2, 0.05, 0xc8c0d8, 0.44, 0.46, 0);
  recordInto(b, 0.3, 0, -0.5, 0.05, 0, 0, 0, NEON.yellow);
}, {
  wings: (b, sx) => { for (let i = 0; i < 4; i++) b.sph(0.2, i % 2 ? 0xffffff : 0xffd0ea, sx * (0.3 + i * 0.26), 0.02 - i * 0.02, -0.04 * i, 1.5, 0.3, 1.4 - i * 0.22, { seg: 8 }); }, wingAt: [0.62, 0.1, 0],
});

// ---------- the Upside-Down World ----------
export const UPS = { wall: 0xfff3d6, roofs: [0xe5383b, 0x4f8fe0, 0xffb347, 0x7fc46a], leaf: 0x5fbf4a, leafD: 0x3f9a4a, trunk: 0x8a5a3c, earth: 0x9a6a44, rock: 0x8c8478 };
// A round tree, about 2.6 s high, standing on (x, y, z).
export function roundTreeInto(b, x, y, z, s = 1, leaf = UPS.leaf, fruit = 0xe5383b) {
  b.cyl(0.14 * s, 0.2 * s, 1.3 * s, UPS.trunk, x, y + 0.65 * s, z, 0, 0, 0, { seg: 7 }).sph(0.8 * s, leaf, x, y + 1.8 * s, z, 1, 0.95, 1, { seg: 10 }).sph(0.5 * s, UPS.leafD, x + 0.4 * s, y + 1.5 * s, z + 0.3 * s, 1, 1, 1, { seg: 8 }).sph(0.45 * s, leaf, x - 0.45 * s, y + 2.1 * s, z - 0.2 * s, 1, 1, 1, { seg: 8 });
  for (const [dx, dy, dz] of [[0.5, 1.9, 0.55], [-0.3, 1.6, 0.7], [0.1, 2.3, 0.5], [-0.7, 1.9, 0.2], [0.75, 1.5, -0.1]]) b.sph(0.1 * s, fruit, x + dx * s, y + dy * s, z + dz * s, 1, 1, 1, { seg: 6 });
}
// A cottage, w wide: walls, a pitched roof, a door, two lit windows and a chimney. It faces +z.
export function cottageInto(b, x, y, z, ry = 0, w = 2.4, roof = UPS.roofs[0], wall = UPS.wall) {
  b.at(x, y, z, ry, () => {
    const h = w * 0.7, d = w * 0.8;
    b.box(w, h, d, wall, 0, h / 2, 0, 0, 0, 0, { grad: 0.9 }).prism(w * 1.14, w * 0.5, d * 1.12, roof, 0, h, 0, 0);
    b.box(w * 0.2, h * 0.56, 0.06, 0x7a4a2e, 0, h * 0.28, d / 2 + 0.02).sph(0.04 * w, 0xffd23f, w * 0.06, h * 0.28, d / 2 + 0.06, 1, 1, 1, { seg: 5 });
    for (const sx of [-1, 1]) b.box(w * 0.2, w * 0.2, 0.06, 0xffe9a0, sx * w * 0.3, h * 0.58, d / 2 + 0.02, 0, 0, 0, { glow: true, grad: 1 }).box(w * 0.24, 0.05, 0.08, 0xffffff, sx * w * 0.3, h * 0.58 - w * 0.12, d / 2 + 0.03);
    b.box(w * 0.14, w * 0.4, w * 0.14, 0xb5553c, w * 0.3, h + w * 0.32, -d * 0.15);
    for (let i = 0; i < 3; i++) b.sph(w * (0.07 + i * 0.025), 0xffffff, w * 0.3 + i * 0.06 * w, h + w * (0.62 + i * 0.16), -d * 0.15, 1, 1, 1, { seg: 6 });
  });
}
def('upCone', 'low', 1.2, 0.98, 1.0, (b) => {
  // somebody has dropped an ice cream as big as a bollard: scoop down, cone up
  b.sph(0.52, 0xff9fc0, 0, 0.1, 0, 1.15, 0.5, 1.15, { seg: 12 }).sph(0.4, 0xff9fc0, 0, 0.3, 0, 1, 0.8, 1, { seg: 12 });
  for (const [x, z, r] of [[0.6, 0.1, 0.16], [-0.5, 0.4, 0.14], [-0.3, -0.6, 0.12], [0.4, -0.5, 0.1]]) b.sph(r, 0xff9fc0, x, 0.03, z, 1, 0.3, 1, { seg: 7 });
  b.cone(0.34, 0.75, 0xe0a85a, 0, 0.6, 0, 0, 0, 0.08, { seg: 12 });
  for (let i = 0; i < 3; i++) b.tor(0.3 - i * 0.09, 0.012, 0xb5803c, 0.01 * i, 0.36 + i * 0.2, 0, PI / 2, 0, 0, { seg: 10, tseg: 3 });
  for (const [x, y, z, c] of [[0.2, 0.42, 0.3, 0xffffff], [-0.25, 0.38, 0.25, 0x5ad0e0], [0, 0.34, 0.42, 0xffd23f]]) b.cap(0.02, 0.07, c, x, y, z, 0.6, x * 3, 0.5, { seg: 4 });
});
def('upBoat', 'low', 1.7, 0.98, 1.1, (b) => {
  // a rowing boat turned over, propped up on its own oars, with two feet and a pair of eyes underneath: somebody is out for a walk in it
  b.sph(1, 0x3f8ff0, 0, 0.3, 0, 0.84, 0.56, 0.5, { seg: 14 }).sph(1, 0xffffff, 0, 0.29, 0, 0.86, 0.2, 0.52, { seg: 14 }).box(1.3, 0.1, 0.09, 0xffffff, 0, 0.84, 0, 0, 0, 0).cyl(0.78, 0.78, 0.05, 0x24406a, 0, 0.27, 0, 0, 0, 0, { seg: 12 });
  for (const sx of [-1, 1]) { b.box(0.3, 0.1, 0.36, 0xffc83a, sx * 0.26, 0.05, 0.34, 0, sx * 0.2, 0).cyl(0.07, 0.07, 0.24, 0xffc83a, sx * 0.26, 0.17, 0.26, 0, 0, 0, { seg: 7 }).sph(0.1, 0xffffff, sx * 0.13, 0.3, 0.5, 1, 1.15, 0.5, { seg: 8 }).sph(0.05, 0x1b1f24, sx * 0.12, 0.3, 0.55, 1, 1.15, 0.5, { seg: 6 }); b.cyl(0.03, 0.03, 1.5, 0xc89058, sx * 0.1, 0.5, -0.5, 0, 0, sx * 1.15, { seg: 5 }); }
  b.box(0.5, 0.2, 0.04, 0xffffff, 0, 0.55, 0.455, -0.62, 0, 0);
  // a crab sunbathing on the keel
  b.sph(0.13, 0xf0564a, 0.36, 0.92, 0, 1.3, 0.6, 1, { seg: 8 }); for (const sx of [-1, 1]) b.sph(0.06, 0xf0564a, 0.36 + sx * 0.22, 0.98, 0.04, 1, 1, 1, { seg: 6 }).sph(0.035, 0xffffff, 0.36 + sx * 0.06, 1.0, 0.06, 1, 1, 1, { seg: 5 }).sph(0.018, 0x1b1f24, 0.36 + sx * 0.06, 1.0, 0.09, 1, 1, 1, { seg: 4 });
});
def('upTable', 'low', 1.5, 0.98, 1.1, (b) => {
  // afternoon tea the wrong way up: a round table on its back, checked cloth and all, with a cake on one leg and the teapot on another
  b.cyl(0.66, 0.66, 0.08, 0xfff3e0, 0, 0.12, 0, 0, 0, 0, { seg: 16 }).cyl(0.72, 0.78, 0.1, 0xf0564a, 0, 0.05, 0, 0, 0, 0, { seg: 16 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.box(0.26, 0.11, 0.05, 0xffffff, Math.sin(a) * 0.74, 0.05, Math.cos(a) * 0.74, 0, a, 0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.045, 0.065, 0.56, 0x7a5fd8, sx * 0.38, 0.42, sz * 0.32, sz * 0.12, 0, sx * -0.12, { seg: 7 }).sph(0.075, 0xffffff, sx * 0.42, 0.71, sz * 0.36, 1, 0.7, 1, { seg: 7 });
  b.sph(0.21, 0x35b8c8, -0.36, 0.84, 0.3, 1.1, 0.75, 1, { seg: 11 }).sph(0.05, 0xffd84a, -0.36, 1.02, 0.3, 1, 1, 1, { seg: 6 }).cyl(0.025, 0.05, 0.2, 0x35b8c8, -0.62, 0.88, 0.3, 0, 0, 0.8, { seg: 7 }).tor(0.09, 0.024, 0x35b8c8, -0.13, 0.85, 0.3, 0, 0, 0, { seg: 9, tseg: 5 }); for (const sx of [-1, 1]) b.sph(0.03, 0x1b1f24, -0.36 + sx * 0.08, 0.88, 0.5, 1, 1.3, 0.5, { seg: 5 });
  b.cyl(0.24, 0.24, 0.03, 0xffffff, 0.4, 0.77, 0.3, 0, 0, 0, { seg: 12 }).cyl(0.17, 0.17, 0.09, 0xf5c878, 0.4, 0.83, 0.3, 0, 0, 0, { seg: 11 }).cyl(0.18, 0.18, 0.05, 0xff8fb8, 0.4, 0.89, 0.3, 0, 0, 0, { seg: 11 }).sph(0.05, 0xe5383b, 0.4, 0.95, 0.3, 1, 1, 1, { seg: 6 });
  b.cyl(0.13, 0.09, 0.14, 0xffd84a, 0.05, 0.23, 0.12, 0, 0, 0, { seg: 9 }).tor(0.06, 0.018, 0xffd84a, 0.2, 0.23, 0.12, 0, 0, 0, { seg: 8, tseg: 4 });
});
def('upBucket', 'low', 1.4, 0.98, 1.1, (b) => {
  // a seaside bucket upside down with a hermit crab living in it, and the spade stuck in the roof
  b.cyl(0.36, 0.54, 0.66, 0xf0564a, 0, 0.42, 0, 0, 0, 0, { seg: 14, grad: 0.88 }).cyl(0.57, 0.57, 0.1, 0xffd84a, 0, 0.14, 0, 0, 0, 0, { seg: 14 }).cyl(0.37, 0.37, 0.05, 0xffd84a, 0, 0.76, 0, 0, 0, 0, { seg: 12 }).tor(0.52, 0.03, 0xffffff, 0, 0.12, 0, 0.5, 0, 0, { arc: PI, seg: 12, tseg: 4 });
  b.sph(0.3, 0x5a2420, 0, 0.2, 0.42, 1.05, 0.75, 0.5, { seg: 10 }); for (const sx of [-1, 1]) { b.cyl(0.02, 0.02, 0.2, 0xffa040, sx * 0.1, 0.32, 0.6, 0.2, 0, 0, { seg: 5 }).sph(0.08, 0xffffff, sx * 0.1, 0.42, 0.63, 1, 1.1, 1, { seg: 7 }).sph(0.04, 0x1b1f24, sx * 0.095, 0.42, 0.7, 1, 1.2, 0.6, { seg: 5 }).sph(0.13, 0xffa040, sx * 0.44, 0.15, 0.5, 1.2, 0.9, 1, { seg: 8 }).cone(0.07, 0.18, 0xffa040, sx * 0.54, 0.24, 0.56, 0.3, 0, sx * -0.5, { seg: 6 }); } b.sph(0.16, 0xffa040, 0, 0.18, 0.56, 1.2, 0.8, 0.7, { seg: 8 });
  for (let i = 0; i < 5; i++) { const a = i * 1.257; b.cone(0.07, 0.2, 0xffd84a, -0.02 + Math.sin(a) * 0.09, 0.53 + Math.cos(a) * 0.09, 0.46, 0, 0, -a, { seg: 4 }); }
  b.cyl(0.03, 0.03, 0.2, 0xc89058, 0.08, 0.86, 0, 0, 0, 0.2, { seg: 5 }).box(0.22, 0.1, 0.05, 0x3f8ff0, 0.06, 0.95, 0, 0, 0, 0.2);
});
def('upHat', 'low', 1.2, 0.98, 1.0, (b) => {
  // a top hat, brim up, with the rabbit looking out
  b.cyl(0.4, 0.34, 0.6, 0x24262c, 0, 0.3, 0, 0, 0, 0, { seg: 12 }).cyl(0.6, 0.6, 0.05, 0x24262c, 0, 0.6, 0, 0, 0, 0, { seg: 14 }).cyl(0.41, 0.36, 0.1, 0xe5383b, 0, 0.5, 0, 0, 0, 0, { seg: 12 });
  b.sph(0.2, 0xffffff, 0, 0.72, 0.06, 1, 0.9, 1, { seg: 9 }).sph(0.035, 0xff8fb0, 0, 0.7, 0.25, 1, 0.8, 0.6, { seg: 5 });
  for (const sx of [-1, 1]) b.sph(0.03, 0x1b1f24, sx * 0.08, 0.76, 0.22, 1, 1.2, 0.6, { seg: 5 }).cap(0.05, 0.2, 0xffffff, sx * 0.09, 0.9, 0, 0, 0, sx * -0.2, { seg: 6 }).cap(0.025, 0.14, 0xff8fb0, sx * 0.09, 0.9, 0.035, 0, 0, sx * -0.2, { seg: 5 });
});
def('upTree', 'tall', 1.8, 2.95, 1.7, (b) => {
  // a tree standing on its head, very surprised about it, with its roots waving and a nest of chicks up there
  const L = 0x66c850, LD = 0x46a848;
  b.sph(0.78, L, 0, 0.78, 0, 1.05, 0.95, 1, { seg: 14 }).sph(0.5, LD, -0.44, 0.52, 0.1, 1, 0.9, 1, { seg: 10 }).sph(0.5, LD, 0.46, 0.6, -0.1, 1, 0.95, 1, { seg: 10 }).sph(0.46, 0x84dc64, 0.2, 1.2, 0.22, 1, 0.8, 1, { seg: 10 }).sph(0.42, 0x84dc64, -0.36, 1.14, -0.1, 1, 0.8, 1, { seg: 10 });
  for (const sx of [-1, 1]) b.sph(0.13, 0xffffff, sx * 0.19, 0.9, 0.71, 1, 1.2, 0.5, { seg: 9 }).sph(0.06, 0x1b1f24, sx * 0.18, 0.92, 0.78, 1, 1.2, 0.5, { seg: 7 }); b.sph(0.1, 0x7a2a2a, 0, 0.6, 0.76, 1, 1.15, 0.4, { seg: 8 });
  for (const [x, y, z] of [[-0.55, 0.78, 0.52], [0.5, 0.42, 0.6], [0.58, 1.05, 0.5], [-0.3, 0.3, 0.62], [-0.2, 1.36, 0.42]]) b.sph(0.11, 0xf0564a, x, y, z, 1, 1, 1, { seg: 7 }).cone(0.03, 0.08, 0x46a848, x, y - 0.12, z, 0, 0, 0, { seg: 4 });
  b.cyl(0.3, 0.2, 1.2, 0xa87048, 0, 1.95, 0, 0, 0, 0, { seg: 10 }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; b.at(0, 2.5, 0, a, () => b.cyl(0.05, 0.12, 0.44, 0xa87048, 0.32, 0.1, 0, 0, 0, -1.0, { seg: 6 }).sph(0.055, 0xa87048, 0.54, 0.3, 0, 1, 1.8, 1, { seg: 5 })); }
  b.cyl(0.36, 0.22, 0.2, 0xd8a858, 0, 2.62, 0, 0, 0, 0, { seg: 10 }).tor(0.35, 0.05, 0xb88840, 0, 2.7, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 });
  for (const sx of [-1, 1]) b.sph(0.14, 0xffd84a, sx * 0.15, 2.8, 0.06, 1, 1, 1, { seg: 8 }).cone(0.045, 0.1, 0xff8a3c, sx * 0.15, 2.79, 0.22, PI / 2, 0, 0, { seg: 5 }).sph(0.022, 0x1b1f24, sx * 0.15 - 0.05, 2.84, 0.17, 1, 1, 1, { seg: 4 }).sph(0.022, 0x1b1f24, sx * 0.15 + 0.05, 2.84, 0.17, 1, 1, 1, { seg: 4 });
});
def('upLamp', 'tall', 1.3, 2.95, 1.2, (b) => {
  // a lamp-post doing a handstand, with a sleepy lantern for a face and daisies growing out of its foot
  const G = 0x2f9a8c, GD = 0x1f7468;
  b.cone(0.46, 0.24, GD, 0, 0.12, 0, PI, 0, 0, { seg: 8 }).cyl(0.52, 0.42, 0.08, G, 0, 0.27, 0, 0, 0, 0, { seg: 8 }).cyl(0.32, 0.4, 0.66, 0xffe9a0, 0, 0.64, 0, 0, 0, 0, { seg: 8, glow: true, grad: 1 }).cyl(0.42, 0.36, 0.1, G, 0, 1.02, 0, 0, 0, 0, { seg: 8 });
  for (const sx of [-1, 1]) b.sph(0.05, 0x3a2418, sx * 0.12, 0.72, 0.36, 1, 1.4, 0.5, { seg: 6 }); b.tor(0.09, 0.022, 0x3a2418, 0, 0.6, 0.38, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
  for (const sx of [-1, 1]) b.cap(0.06, 0.4, G, sx * 0.44, 0.36, 0.1, 0, 0, sx * 0.45, { seg: 7 }).sph(0.12, 0xffffff, sx * 0.56, 0.12, 0.12, 1.1, 0.8, 1.2, { seg: 8 });
  b.cyl(0.09, 0.12, 1.3, G, 0, 1.7, 0, 0, 0, 0, { seg: 9 }).tor(0.13, 0.04, 0xffd84a, 0, 1.4, 0, PI / 2, 0, 0, { seg: 10, tseg: 4 }).tor(0.13, 0.04, 0xffd84a, 0, 2.0, 0, PI / 2, 0, 0, { seg: 10, tseg: 4 }).cyl(0.42, 0.14, 0.26, GD, 0, 2.42, 0, 0, 0, 0, { seg: 9 }).cyl(0.44, 0.44, 0.1, G, 0, 2.58, 0, 0, 0, 0, { seg: 9 }).sph(0.38, 0x66c850, 0, 2.62, 0, 1, 0.3, 1, { seg: 9 });
  for (const [x, z, h] of [[-0.2, 0.1, 0.16], [0.16, 0.18, 0.22], [0.04, -0.14, 0.26]]) { b.cyl(0.015, 0.015, h, 0x46a848, x, 2.7 + h / 2, z, 0, 0, 0, { seg: 4 }); b.sph(0.05, 0xffd84a, x, 2.72 + h, z + 0.02, 1, 1, 1, { seg: 5 }); for (let i = 0; i < 5; i++) b.add(new THREE.OctahedronGeometry(0.06, 0), 0xffffff, x + Math.cos(i * 1.257) * 0.07, 2.72 + h + Math.sin(i * 1.257) * 0.07, z, 0, 0, 0, 1, 1, 0.5); }
});
def('upHut', 'tall', 1.5, 2.7, 1.2, (b) => {
  // a beach hut balancing on the point of its roof
  b.flip(0, 2.66, 0, () => {
    b.box(1.3, 1.7, 1.0, 0xffffff, 0, 0.85, 0, 0, 0, 0, { grad: 0.9 }).prism(1.5, 0.9, 1.16, 0x4f8fe0, 0, 1.7, 0, 0);
    for (let i = -2; i <= 2; i += 2) b.box(0.26, 1.7, 0.03, 0x4f8fe0, i * 0.26, 0.85, 0.51);
    b.box(0.44, 1.0, 0.04, 0xffd23f, 0, 0.5, 0.52).sph(0.04, 0x24262c, 0.14, 0.5, 0.56, 1, 1, 1, { seg: 5 }).box(1.4, 0.1, 1.1, 0x9a6a44, 0, 0.05, 0);
  });
});
def('headTeddy', 'tall', 1.3, 2.6, 1.0, (b) => {
  // a bear standing on its head
  b.flip(0, 2.62, 0, () => teddyInto(b, 0, 0, 0, 1.65, { stand: true, pj: 0xe5383b }));
  b.cyl(0.5, 0.5, 0.06, 0x5ad0e0, 0, 0.03, 0, 0, 0, 0, { seg: 12 });
});
def('upBrolly', 'tall', 1.8, 2.95, 1.7, (b) => {
  // a beach umbrella standing on its point and full of water, with a duck in a shower cap having a bath in it
  b.cyl(0.34, 0.44, 0.24, 0xf2dca0, 0, 0.12, 0, 0, 0, 0, { seg: 10 }).cyl(0.06, 0.06, 1.5, 0xffffff, 0, 0.9, 0, 0, 0, 0, { seg: 8 }).tor(0.06, 0.03, 0xffd84a, 0, 0.7, 0, PI / 2, 0, 0, { seg: 8, tseg: 4 });
  b.add(new THREE.ConeGeometry(0.88, 0.95, 10, 1, true).toNonIndexed(), (x, y, z, i) => (Math.floor(i / 3) % 2 ? 0xf0564a : 0xffffff), 0, 1.85, 0, PI, 0, 0);
  b.cyl(0.8, 0.8, 0.05, 0x5cd0e8, 0, 2.26, 0, 0, 0, 0, { seg: 10 }); for (let i = 0; i < 10; i++) { const a = (i + 0.5) * PI / 5; b.sph(0.12, i % 2 ? 0xf0564a : 0xffffff, Math.cos(a) * 0.84, 2.3, Math.sin(a) * 0.84, 1, 0.8, 1, { seg: 6 }); }
  b.sph(0.32, 0xffd84a, 0, 2.36, 0, 1, 0.75, 1.15, { seg: 11 }).sph(0.24, 0xffd84a, 0, 2.62, 0.14, 1, 1, 1, { seg: 11 }).cone(0.09, 0.2, 0xff8a3c, 0, 2.57, 0.42, PI / 2, 0, 0, { seg: 7 }).sph(0.25, 0x7ab8ff, 0, 2.7, 0.1, 1, 0.8, 1, { seg: 10 }).tor(0.23, 0.045, 0xffffff, 0, 2.68, 0.12, PI / 2 + 0.2, 0, 0, { seg: 12, tseg: 4 });
  for (const sx of [-1, 1]) b.sph(0.035, 0x1b1f24, sx * 0.1, 2.62, 0.36, 1, 1.3, 0.6, { seg: 5 }).sph(0.14, 0xffc030, sx * 0.3, 2.38, -0.04, 0.5, 0.7, 1.3, { seg: 7 }); for (const [x, z, r] of [[-0.5, 0.3, 0.13], [0.5, 0.36, 0.11], [0.42, -0.4, 0.14], [-0.46, -0.3, 0.1], [0.66, 0.05, 0.08], [-0.6, 0.02, 0.09]]) b.sph(r, 0xffffff, x, 2.32, z, 1, 1, 1, { seg: 7 });
});
// The pieces of the set piece (see src/levels/wonders.js): things tied to a bunch of balloons, which float off up into the sky before Robyn
// gets there. They are only for show (2.8 m tall to look at, but nothing to bump into).
const liftBunchInto = (b, y, cs) => {
  for (const [x, dy, z, i] of [[-0.42, 1.5, 0.05, 0], [0.42, 1.55, 0.0, 1], [0, 1.95, -0.1, 2], [-0.12, 1.3, 0.34, 3]]) b.sph(0.36, cs[i % cs.length], x, y + dy, z, 1, 1.18, 1, { seg: 10 }).sph(0.09, 0xffffff, x - 0.13, y + dy + 0.18, z + 0.28, 1, 1.4, 0.5, { seg: 5 }).cone(0.07, 0.1, cs[i % cs.length], x, y + dy - 0.46, z, 0, 0, 0, { seg: 5 }).cyl(0.012, 0.012, dy - 0.5, 0xffffff, x / 2, y + (dy - 0.5) / 2, z / 2, z / (dy - 0.5), 0, -x / (dy - 0.5), { seg: 3 });
};
def('awayCow', 'deco', 0.5, 0.03, 1.4, (b) => { cowInto(b, 0, 0.05, 0, 0.35, 1.15); b.tor(0.46, 0.06, 0xf0564a, 0, 0.85, 0, 0, PI / 2 + 0.35, 0, { seg: 14, tseg: 5 }); liftBunchInto(b, 1.7, [0xf0564a, 0xffd84a, 0x4fa8f8, 0xff86c0]); });
def('awayTeddy', 'deco', 0.5, 0.03, 1.4, (b) => {
  b.cyl(0.66, 0.5, 0.72, 0xd8a058, 0, 0.4, 0, 0, 0, 0, { seg: 12, grad: 0.88 }).tor(0.66, 0.08, 0xa87038, 0, 0.78, 0, PI / 2, 0, 0, { seg: 14, tseg: 5 }).cyl(0.62, 0.58, 0.1, 0xffffff, 0, 0.5, 0, 0, 0, 0, { seg: 12 });
  teddyInto(b, 0, 0.4, 0, 1.0, { stand: true, pj: 0x4fa8f8 }); liftBunchInto(b, 1.75, [0xffd84a, 0xff86c0, 0x66c850, 0xf0564a]);
});
def('awayHut', 'deco', 0.5, 0.03, 1.4, (b) => {
  b.box(1.4, 1.3, 1.0, 0xffffff, 0, 0.7, 0, 0, 0, 0, { grad: 0.92 }).prism(1.66, 0.66, 1.2, 0xff86c0, 0, 1.34, 0, 0).box(1.5, 0.12, 1.12, 0xa87048, 0, 0.06, 0); for (let i = -1; i <= 1; i++) b.box(0.22, 1.28, 0.04, 0xff86c0, i * 0.56, 0.7, 0.5);
  b.box(0.5, 0.96, 0.06, 0x35b8c8, 0, 0.58, 0.52).cyl(0.14, 0.14, 0.05, 0xfff0b0, 0, 0.8, 0.54, PI / 2, 0, 0, { seg: 10 }); for (const sx of [-1, 1]) b.sph(0.045, 0x1b1f24, sx * 0.06, 0.82, 0.57, 1, 1.2, 0.5, { seg: 5 }); liftBunchInto(b, 1.95, [0x4fa8f8, 0xf0564a, 0xffd84a, 0x66c850]);
});
def('turtleSkate', 'low', 1.5, 0.9, 0.9, (b) => {
  // a tortoise riding a skateboard on its back, feet in the air; it faces +x
  b.box(1.3, 0.06, 0.44, 0xe5383b, 0, 0.2, 0).box(0.2, 0.06, 0.44, 0xe5383b, 0.72, 0.24, 0, 0, 0, 0.4).box(0.2, 0.06, 0.44, 0xe5383b, -0.72, 0.24, 0, 0, 0, -0.4);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.09, 0.09, 0.08, 0xffd23f, sx * 0.42, 0.09, sz * 0.2, PI / 2, 0, 0, { seg: 8 });
  b.sph(0.42, 0x4f8f4a, 0, 0.24, 0, 1.15, 0.5, 0.9, { seg: 11 }).sph(0.4, 0xe8d8a0, 0, 0.36, 0, 1.1, 0.5, 0.85, { seg: 11 });
  b.sph(0.16, 0x7fc46a, 0.56, 0.44, 0, 1.1, 0.9, 0.9, { seg: 8 }).tor(0.05, 0.012, 0x1b1f24, 0.7, 0.42, 0, 0, PI / 2, 0, { arc: PI, seg: 6, tseg: 3 });
  for (const sz of [-1, 1]) { b.sph(0.03, 0x1b1f24, 0.66, 0.5, sz * 0.09, 1, 1, 1, { seg: 5 }); for (const sx of [-1, 1]) b.cap(0.06, 0.2, 0x7fc46a, sx * 0.26, 0.66, sz * 0.24, 0, 0, sx * -0.4, { seg: 6 }); }
  b.cone(0.04, 0.16, 0x7fc46a, -0.52, 0.42, 0, 0, 0, PI / 2 + 0.3, { seg: 5 });
});
def('flipGull', 'deco', 2.2, 1.1, 1.3, (b) => {
  // a seagull that flies on its back, feet in the air, with an egg tucked under one wing
  b.sph(0.36, 0xffffff, 0, 0, 0, 0.85, 0.75, 1.3, { seg: 10 }).sph(0.3, 0xb8c4d0, 0, -0.14, -0.04, 0.85, 0.5, 1.25, { seg: 9 });
  b.sph(0.22, 0xffffff, 0, -0.08, 0.5, 1, 1, 1, { seg: 9 }).cone(0.07, 0.24, 0xffb347, 0, -0.1, 0.76, PI / 2, 0, 0, { seg: 6 });
  for (const sx of [-1, 1]) { b.sph(0.035, 0x1b1f24, sx * 0.12, -0.14, 0.66, 1, 1, 0.6, { seg: 5 }); b.cyl(0.018, 0.018, 0.24, 0xffb347, sx * 0.1, 0.36, -0.05, 0, 0, 0, { seg: 4 }).box(0.1, 0.02, 0.14, 0xffb347, sx * 0.1, 0.48, 0.0); }
  b.cone(0.16, 0.36, 0xb8c4d0, 0, -0.06, -0.6, -PI / 2, 0, 0, { seg: 5 });
  b.sph(0.18, 0xfff6e0, 0.2, 0.24, 0.1, 0.85, 1.1, 0.85, { seg: 8 });
}, {
  wings: (b, sx) => { b.sph(0.5, 0xffffff, sx * 0.45, 0, 0, 1.2, 0.12, 0.6, { seg: 8 }).sph(0.3, 0xb8c4d0, sx * 0.95, 0.0, -0.05, 1.3, 0.1, 0.5, { seg: 7 }); }, wingAt: [0.25, -0.05, 0],
});

// ---------- Giraffe World ----------
export const GIR = { coat: 0xf2c14e, pale: 0xfbe3a0, spot: 0xa85a24, hoof: 0x4a3424, horn: 0x6a4428, grass: 0xe0c060, grassD: 0xc8a848, leaf: 0x6fa83c, leafD: 0x4f8a34, bark: 0x7a5a3c };
// A giraffe's head, about 0.6 long, facing +z, with the top of the neck at the origin.
export function giraffeHeadInto(b, o = {}) {
  const C = o.coat ?? GIR.coat;
  if (o.far) {      // one that is only ever seen a long way off
    b.sph(0.25, C, 0, 0.12, 0.1, 0.95, 0.95, 1.2, { seg: 6 }).sph(0.19, GIR.pale, 0, 0.02, 0.42, 1.0, 0.8, 1.25, { seg: 5 });
    for (const sx of [-1, 1]) b.add(new THREE.IcosahedronGeometry(0.08, 0), 0x1b1f24, sx * 0.17, 0.23, 0.26).add(new THREE.IcosahedronGeometry(0.15, 0), C, sx * 0.32, 0.3, -0.04, 0, 0, 0, 1.25, 0.5, 0.75).cyl(0.04, 0.05, 0.3, GIR.horn, sx * 0.1, 0.46, 0.02, 0, 0, 0, { seg: 4 });
    return;
  }
  b.sph(0.25, C, 0, 0.12, 0.1, 0.95, 0.95, 1.2, { seg: 10 }).sph(0.19, GIR.pale, 0, 0.02, 0.42, 1.0, 0.8, 1.25, { seg: 9 });
  b.tor(0.1, 0.016, GIR.hoof, 0, -0.02, 0.535, PI / 2 - 0.5, 0, PI, { arc: PI, seg: 7, tseg: 3 });
  for (const sx of [-1, 1]) {
    b.sph(0.022, GIR.hoof, sx * 0.065, 0.075, 0.65, 1, 1, 1, { seg: 4 }).sph(0.05, 0xf4a8a0, sx * 0.175, -0.01, 0.46, 0.5, 0.8, 1, { seg: 5 });
    if (o.asleep) b.tor(0.055, 0.014, GIR.hoof, sx * 0.2, 0.2, 0.2, 0, sx * 1.1, PI, { arc: PI, seg: 6, tseg: 3 });
    else b.sph(0.085, 0xffffff, sx * 0.17, 0.23, 0.2, 0.75, 1.15, 1, { seg: 7 }).sph(0.05, 0x1b1f24, sx * 0.21, 0.23, 0.24, 0.6, 1.2, 1, { seg: 6 }).sph(0.017, 0xffffff, sx * 0.236, 0.262, 0.262, 1, 1, 1, { seg: 4 }).box(0.03, 0.02, 0.15, GIR.hoof, sx * 0.225, 0.318, 0.2, 0, 0, sx * 0.45);
    b.sph(0.14, C, sx * 0.32, 0.3, -0.04, 1.25, 0.5, 0.75, { seg: 7 }).sph(0.09, 0xf4a8a0, sx * 0.335, 0.31, -0.005, 1.1, 0.35, 0.6, { seg: 6 });
    b.cyl(0.032, 0.045, 0.22, C, sx * 0.1, 0.44, 0.02, 0, 0, sx * -0.12, { seg: 6 }).sph(0.07, GIR.horn, sx * 0.115, 0.57, 0.02, 1, 1, 1, { seg: 6 });
  }
  b.sph(0.08, GIR.spot, 0, 0.34, 0.14, 1.3, 0.5, 1.3, { seg: 6 });
}
// One of the patches on a giraffe's coat: a chunky button half sunk into it.
const girSpotInto = (b, r, x, y, z, sy = 1) => b.add(new THREE.IcosahedronGeometry(r, 0), GIR.spot, x, y, z, x * 9, y * 7, 0, 1, sy, 1);
// A neck L long with the head on top, leaning forward (towards +z) by `tilt`; the bottom of the neck is at the origin.
export function giraffeNeckInto(b, L = 2.2, tilt = 0.35, o = {}) {
  const C = o.coat ?? GIR.coat, ca = Math.cos(tilt), sa = Math.sin(tilt);
  b.cyl(0.15, 0.3, L, C, 0, L / 2 * ca, L / 2 * sa, tilt, 0, 0, { seg: 9 });
  b.box(0.05, L * 0.9, 0.1, GIR.spot, 0, L * 0.52 * ca + 0.2 * sa, L * 0.52 * sa - 0.2 * ca, tilt, 0, 0);
  const n = Math.max(3, Math.round(L / 0.36));
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const u = (i + 0.5) / n, r = 0.3 - 0.15 * u, a = k * 2.094 + i * 1.05 + 0.5, lx = Math.sin(a) * r * 0.96, lz = Math.cos(a) * r * 0.96, ly = u * L;
    girSpotInto(b, 0.125 - 0.03 * u, lx, ly * ca - lz * sa, ly * sa + lz * ca, 1.25);
  }
  b.at(0, L * ca, L * sa, 0, () => giraffeHeadInto(b, o));
}
// The rest of a giraffe: body, legs and tail, facing +z, about 2.5 high at the shoulder. The neck starts at (0, 2.35, 0.62).
export function giraffeBodyInto(b, o = {}) {
  const C = o.coat ?? GIR.coat;
  b.sph(0.56, C, 0, 2.08, 0.34, 0.85, 0.85, 1.05, { seg: 11 }).sph(0.5, C, 0, 1.94, -0.42, 0.85, 0.82, 1.05, { seg: 10 }).sph(0.4, GIR.pale, 0, 1.76, 0, 0.8, 0.5, 1.6, { seg: 8 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.cyl(0.12, 0.075, 1.75, C, sx * 0.27, 0.95, sz * 0.52 - 0.05, 0, 0, 0, { seg: 7 }).sph(0.1, C, sx * 0.27, 0.95, sz * 0.52 - 0.05, 1, 1, 1, { seg: 6 }).cyl(0.085, 0.1, 0.16, GIR.hoof, sx * 0.27, 0.08, sz * 0.52 - 0.05, 0, 0, 0, { seg: 7 });
    b.sph(0.09, GIR.spot, sx * 0.36, 1.55, sz * 0.52 - 0.05, 0.5, 1.3, 1, { seg: 5 });
  }
  for (let i = 0; i < 16; i++) {
    const u = (i + 0.5) / 16, ph = Math.acos(1 - 1.5 * u), th = i * 2.4, sx = Math.sin(ph) * Math.cos(th), sy = Math.cos(ph), sz = Math.sin(ph) * Math.sin(th), front = i % 2 === 0;
    if (front) girSpotInto(b, 0.16 + (i % 3) * 0.02, sx * 0.56 * 0.83, 2.08 + sy * 0.56 * 0.83, 0.34 + sz * 0.56 * 1.02);
    else girSpotInto(b, 0.15 + (i % 3) * 0.02, sx * 0.5 * 0.83, 1.94 + sy * 0.5 * 0.8, -0.42 + sz * 0.5 * 1.02);
  }
  b.cyl(0.025, 0.035, 0.85, C, 0, 1.6, -0.98, -0.18, 0, 0, { seg: 5 }).sph(0.08, GIR.hoof, 0, 1.15, -1.06, 1, 1.5, 1, { seg: 6 });
}
// A whole giraffe, about 5 s tall, standing on (x, y, z) and facing +z (turned by o.ry).
export function giraffeInto(b, x, y, z, s = 1, o = {}) {
  b.at(x, y, z, o.ry || 0, () => { giraffeBodyInto(b, o); b.at(0, 2.35, 0.62, 0, () => giraffeNeckInto(b, o.neck ?? 2.2, o.tilt ?? 0.35, o)); }, s);
}
// A flat-topped thorn tree, about 4 s high.
export function acaciaInto(b, x, y, z, s = 1, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.cyl(0.15, 0.27, 1.5, GIR.bark, 0, 0.75, 0, 0, 0, 0.1, { seg: 7 }).cyl(0.11, 0.15, 0.9, 0x8a6a48, 0.0, 1.85, 0, 0, 0, -0.22, { seg: 6 });
    for (const [a, l] of [[0.95, 1.5], [-1.0, 1.4], [0.15, 1.0]]) b.cyl(0.05, 0.1, l, GIR.bark, Math.sin(a) * l * 0.42 + 0.05, 2.15 + Math.cos(a) * l * 0.42, a * 0.2, 0, 0, -a, { seg: 5 });
    // the crown: dark underneath, then flat clumps in two greens with the light on top of them
    const D = 0x3f7a2c, L = 0x86bf48;
    b.sph(1.75, D, 0.05, 3.02, 0, 1, 0.16, 0.82, { seg: 9 });
    for (const [px, py, pz, r, c] of [[-0.95, 3.12, 0.3, 0.95, GIR.leafD], [1.0, 3.14, 0.22, 0.9, GIR.leaf], [0.05, 3.22, -0.4, 1.05, GIR.leafD], [-0.35, 3.36, 0.2, 0.85, GIR.leaf], [0.5, 3.42, -0.05, 0.72, L], [-0.9, 3.36, -0.12, 0.5, L]]) b.add(new THREE.IcosahedronGeometry(1, r > 0.8 ? 1 : 0), c, px, py, pz, 0, px * 4, 0, r, r * 0.3, r * 0.85, { grad: 0.72 });
  }, s);
}
// A tuft of long dry grass: a few blades leaning out from the middle.
export function savTuftInto(b, x, y, z, s = 1, c = GIR.grassD, n = 5) {
  for (let i = 0; i < n; i++) { const a = i * 2.4 + x * 3, l = 0.14 + (i % 3) * 0.16; b.cone(0.07 * s, (0.62 + (i % 2) * 0.24) * s, i % 2 ? c : 0xf0d888, x + Math.cos(a) * l * 0.5 * s, y + 0.28 * s, z + Math.sin(a) * l * 0.5 * s, Math.sin(a) * l * 1.6, 0, -Math.cos(a) * l * 1.6, { seg: 3 }); }
}
// A chubby young giraffe with a big head, sitting or standing at (0, 0, 0) and facing +z: about 2.3 high.
function cubGiraffeInto(b, o = {}) {
  const C = GIR.coat;
  b.sph(0.36, C, 0, 0.92, -0.08, 0.95, 0.95, 1.2, { seg: 11 }).sph(0.27, GIR.pale, 0, 0.82, 0.12, 0.85, 0.85, 0.95, { seg: 9 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.1, 0.085, 0.72, C, sx * 0.2, 0.4, sz * 0.24 - 0.06, 0, 0, 0, { seg: 7 }).cyl(0.1, 0.115, 0.14, GIR.hoof, sx * 0.2, 0.07, sz * 0.24 - 0.06, 0, 0, 0, { seg: 7 });
  b.cyl(0.13, 0.22, 0.9, C, 0, 1.45, 0.16, 0.16, 0, 0, { seg: 9 });
  b.box(0.07, 0.78, 0.1, GIR.horn, 0, 1.5, 0.0, 0.16, 0, 0);
  for (const [px, py, pz, r] of [[0.31, 1.0, 0.1, 0.1], [-0.31, 0.92, 0.12, 0.09], [0.3, 0.84, -0.24, 0.09], [-0.3, 1.04, -0.24, 0.1], [0, 1.24, -0.22, 0.1], [0.14, 1.42, 0.26, 0.065], [-0.13, 1.6, 0.27, 0.06], [-0.15, 1.3, 0.2, 0.065], [0.12, 1.72, 0.27, 0.05]]) girSpotInto(b, r * 1.1, px, py, pz, 1.1);
  b.at(0, 1.86, 0.22, o.look || 0, () => giraffeHeadInto(b, o), 1.35);
  b.cyl(0.02, 0.03, 0.4, C, 0, 0.95, -0.56, -0.5, 0, 0, { seg: 5 }).sph(0.07, GIR.hoof, 0, 0.78, -0.66, 1, 1.4, 1, { seg: 5 });
}
def('calfNap', 'low', 1.5, 0.9, 1.1, (b) => {
  // a giraffe calf having a nap, its long neck curled round to its tail
  b.sph(0.42, GIR.coat, 0, 0.3, 0, 1.3, 0.72, 0.9, { seg: 10 }).sph(0.3, GIR.pale, 0, 0.16, 0.1, 1.3, 0.5, 0.9, { seg: 8 });
  for (let i = 0; i < 7; i++) b.sph(0.1, GIR.spot, -0.36 + i * 0.12, 0.5 + Math.sin(i * 0.5) * 0.06, (i % 2 ? 0.2 : -0.15), 1, 0.6, 1, { seg: 5 });
  for (let i = 0; i < 6; i++) { const a = -0.4 + i * 0.42; b.sph(0.15 - i * 0.008, GIR.coat, 0.5 + Math.sin(a) * 0.1 - i * 0.02, 0.26 - i * 0.012, 0.1 + Math.cos(a) * 0.1 + i * 0.07, 1, 1, 1, { seg: 7 }); }
  b.at(0.34, 0.2, 0.5, -1.7, () => giraffeHeadInto(b, { asleep: true }), 0.9);
  for (const sx of [-1, 1]) b.cap(0.06, 0.4, GIR.coat, sx * 0.3, 0.07, -0.42, PI / 2, sx * 0.5, 0, { seg: 6 }).sph(0.065, GIR.hoof, sx * 0.4, 0.07, -0.66, 1, 1, 1, { seg: 5 });
  zedInto(b, -0.3, 0.84, 0, 0.5);
});
def('leafBasket', 'low', 1.5, 1.0, 1.15, (b) => {
  // lunch: a woven basket piled with leaves and red berries, and a caterpillar who got there first
  const W = 0xc8964a, D = 0x9a6a30;
  b.cyl(0.62, 0.46, 0.46, D, 0, 0.24, 0, 0, 0, 0, { seg: 12 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const a = (i + (r % 2) * 0.5) * PI / 6, R = 0.5 + r * 0.055; b.box(0.24, 0.13, 0.07, r % 2 ? W : 0xe0b060, Math.cos(a) * R, 0.1 + r * 0.145, Math.sin(a) * R, 0, -a + PI / 2, 0); }
  b.tor(0.63, 0.06, 0xe8bc70, 0, 0.48, 0, PI / 2, 0, 0, { seg: 14, tseg: 5 });
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = i < 7 ? 0.42 : i < 12 ? 0.22 : 0; b.sph(0.22, [GIR.leaf, GIR.leafD, 0x8fcf50][i % 3], Math.cos(a) * r, 0.58 + (i < 7 ? 0 : i < 12 ? 0.14 : 0.24), Math.sin(a) * r, 1.25, 0.42, 0.75, { seg: 6 }); }
  for (let i = 0; i < 5; i++) b.sph(0.07, 0xe5383b, Math.cos(i * 1.3 + 0.4) * 0.34, 0.74, Math.sin(i * 1.3 + 0.4) * 0.34, 1, 1, 1, { seg: 6 });
  for (let i = 0; i < 4; i++) b.sph(0.085, i % 2 ? 0xff8fb0 : 0xffb0c8, -0.2 + i * 0.12, 0.86 + (i === 3 ? 0.07 : (i % 2) * 0.03), 0.22, 1, 1, 1, { seg: 7 });
  for (const sz of [-1, 1]) b.sph(0.022, 0x1b1f24, 0.23, 0.95, 0.22 + sz * 0.035, 1, 1.2, 1, { seg: 4 });
});
def('hoofBoots', 'low', 1.5, 0.8, 0.9, (b) => {
  // four wellies in a row: one for each foot
  for (let i = 0; i < 4; i++) { const x = -0.54 + i * 0.36, c = [0xe5383b, 0xffd23f, 0x4f8fe0, 0x7fc46a][i]; b.cyl(0.13, 0.12, 0.56, c, x, 0.36, -0.06, 0, 0, 0, { seg: 8 }).sph(0.14, c, x, 0.12, 0.1, 0.95, 0.8, 1.5, { seg: 8 }).cyl(0.14, 0.14, 0.05, 0xffffff, x, 0.64, -0.06, 0, 0, 0, { seg: 8 }).box(0.3, 0.05, 0.5, 0x4a3424, x, 0.025, 0.06); }
});
def('scarfPile', 'low', 1.4, 0.75, 1.2, (b) => {
  // a very, very long scarf, coiled up ready for a very long neck
  for (let i = 0; i < 4; i++) for (let k = 0; k < 10; k++) { const a = k * 0.628 + i * 0.3, r = 0.52 - i * 0.1; b.sph(0.12, (k + i) % 2 ? 0xe5383b : 0xfff3d6, Math.cos(a) * r, 0.1 + i * 0.16, Math.sin(a) * r, 1.4, 0.7, 1.4, { seg: 5 }); }
  b.cap(0.09, 0.36, 0xe5383b, 0.62, 0.1, 0.3, PI / 2, 0.5, 0, { seg: 6 });
  for (let i = -1; i <= 1; i++) b.box(0.03, 0.03, 0.14, 0xfff3d6, 0.74 + i * 0.05, 0.08, 0.56 + Math.abs(i) * -0.02, 0, 0.5, 0);
});
def('antHill', 'low', 1.5, 1.0, 1.2, (b) => {
  // a termite castle with lots of towers and lit windows, a flag on top and two of the family out for a walk
  const M = 0xc4703c, D = 0x9a5028, L = 0xdc9058;
  b.sph(0.66, D, 0, 0.04, 0, 1.05, 0.3, 0.8, { seg: 11 });
  for (const [x, z, r, h, c] of [[0, -0.08, 0.3, 0.86, M], [-0.36, 0.06, 0.23, 0.6, L], [0.36, 0.0, 0.24, 0.68, L], [0.16, 0.28, 0.17, 0.44, M], [-0.14, 0.3, 0.16, 0.36, D]]) {
    b.cyl(r * 0.5, r, h, c, x, h / 2, z, 0, 0, 0, { seg: 8 }).sph(r * 0.52, c, x, h, z, 1, 0.9, 1, { seg: 7 });
    b.cyl(r * 0.98, r * 1.02, 0.05, D, x, h * 0.2, z, 0, 0, 0, { seg: 8 }).cyl(r * 0.74, r * 0.78, 0.045, D, x, h * 0.58, z, 0, 0, 0, { seg: 8 });
  }
  for (const [x, y, z, r] of [[0, 0.62, 0.13, 0.06], [-0.36, 0.4, 0.22, 0.05], [0.36, 0.48, 0.17, 0.05], [0.17, 0.26, 0.42, 0.045]]) b.sph(r * 1.5, D, x, y, z - 0.01, 1, 1.25, 0.5, { seg: 7 }).sph(r, 0xffe27a, x, y, z + 0.03, 1, 1.25, 0.5, { seg: 6, glow: true, grad: 1 });
  b.cyl(0.01, 0.01, 0.2, 0x4a3424, 0, 1.0, -0.08, 0, 0, 0, { seg: 3 }).box(0.16, 0.1, 0.015, 0xe5383b, 0.08, 1.03, -0.08);
  for (const [x, z, r] of [[-0.42, 0.46, 0.4], [0.5, 0.4, -0.5]]) b.at(x, 0, z, r, () => { for (let i = 0; i < 3; i++) b.sph(0.07 - (i === 1 ? 0.02 : 0), 0x6a2f1c, 0, 0.1, (i - 1) * 0.1, 1, 1, 1.1, { seg: 6 }); for (const s of [-1, 1]) b.sph(0.024, 0xffffff, s * 0.035, 0.13, 0.155, 1, 1, 0.6, { seg: 4 }).cyl(0.008, 0.008, 0.12, 0x6a2f1c, s * 0.04, 0.2, 0.13, 0.4, 0, s * -0.4, { seg: 3 }); });
});
def('youngGiraffe', 'tall', 1.6, 2.85, 1.3, (b) => {
  // a young giraffe with a flower in her mouth and a satchel, off to school, and her small brother hiding behind her legs
  b.at(-0.16, 0, -0.1, 0.18, () => { cubGiraffeInto(b); b.tor(0.2, 0.06, 0xe5383b, 0, 1.28, 0.1, PI / 2 - 0.16, 0, 0, { seg: 10, tseg: 5 }).box(0.12, 0.34, 0.05, 0xe5383b, 0.12, 1.1, 0.3, -0.2, 0, -0.1).box(0.12, 0.3, 0.4, 0x4f8fe0, -0.38, 0.86, 0, 0, 0, 0.1).box(0.05, 0.12, 0.3, 0xffffff, -0.45, 0.86, 0, 0, 0, 0.1); b.cyl(0.018, 0.018, 0.5, GIR.leafD, 0.1, 1.86, 1.02, 0, 0, PI / 2 - 0.2, { seg: 4 }); for (let i = 0; i < 5; i++) b.sph(0.075, 0xff6f9f, 0.36 + Math.cos(i * 1.257) * 0.09, 1.92 + Math.sin(i * 1.257) * 0.09, 1.02, 1, 1, 0.5, { seg: 5 }); b.sph(0.055, 0xffffff, 0.36, 1.92, 1.05, 1, 1, 0.6, { seg: 5 }); }, 1.12);
  b.at(0.44, 0, 0.3, -0.35, () => cubGiraffeInto(b, { far: true }), 0.56);
});
def('acaciaTree', 'tall', 1.7, 2.85, 1.5, (b) => {
  // a little thorn tree with a flat top, in a ring of stones with grass round its foot, and a weaver bird's nest hanging from it
  acaciaInto(b, 0, 0, 0, 0.78, 0.3);
  for (let i = 0; i < 8; i++) b.add(new THREE.DodecahedronGeometry(0.15), i % 2 ? 0xd8b080 : 0xb88a58, Math.cos(i * 0.785) * 0.5, 0.07, Math.sin(i * 0.785) * 0.46, i, i, 0, 1, 0.8, 1);
  savTuftInto(b, 0.3, 0.02, 0.2, 0.7); savTuftInto(b, -0.3, 0.02, 0.1, 0.8); savTuftInto(b, 0.05, 0.02, -0.3, 0.7);
  b.cyl(0.012, 0.012, 0.36, GIR.bark, 0.6, 2.1, 0.3, 0, 0, 0, { seg: 3 }).sph(0.17, 0xe0b860, 0.6, 1.8, 0.3, 1, 1.25, 1, { seg: 8 }).sph(0.07, 0x4a3424, 0.6, 1.78, 0.45, 1, 1, 0.5, { seg: 6 }).sph(0.05, 0xffd23f, 0.6, 1.79, 0.47, 1, 1, 0.8, { seg: 5 }).cone(0.02, 0.06, 0xe5383b, 0.6, 1.78, 0.53, PI / 2, 0, 0, { seg: 4 });
});
def('tallDoor', 'tall', 1.6, 2.9, 0.9, (b) => {
  // a front door for somebody tall: a step, a striped awning, a letter box at giraffe height, and somebody looking out of the top half
  b.box(1.5, 0.16, 0.8, 0xd8b080, 0, 0.08, 0.02).box(1.3, 0.14, 0.6, 0xf0d8a8, 0, 0.22, -0.02);
  b.box(1.46, 2.6, 0.24, 0xfff3d6, 0, 1.55, -0.16, 0, 0, 0, { grad: 0.9 }).box(1.0, 2.3, 0.06, 0x5a3a24, 0, 1.44, -0.02);
  b.box(0.98, 1.3, 0.1, 0x2f8fd8, 0, 0.94, 0.04).box(0.74, 0.42, 0.04, 0x6fc0f8, 0, 1.26, 0.09).box(0.74, 0.42, 0.04, 0x6fc0f8, 0, 0.7, 0.09).sph(0.07, 0xffd23f, 0.36, 0.98, 0.13, 1, 1, 1, { seg: 7 });
  b.box(0.1, 0.96, 0.5, 0x2f8fd8, -0.52, 2.08, 0.22);      // the top half stands open
  b.at(0.04, 1.86, 0.02, 0.1, () => giraffeHeadInto(b), 1.25);
  b.cyl(0.2, 0.26, 0.4, GIR.coat, 0.04, 1.78, -0.06, 0.3, 0, 0, { seg: 9 });
  for (let i = 0; i < 6; i++) b.box(0.27, 0.07, 0.62, i % 2 ? 0xffffff : 0xe5383b, -0.675 + i * 0.27, 2.74, 0.2, 0.42, 0, 0).cyl(0.135, 0.135, 0.05, i % 2 ? 0xffffff : 0xe5383b, -0.675 + i * 0.27, 2.6, 0.48, PI / 2 + 0.3, 0, 0, { seg: 8 });
  for (const sx of [-1, 1]) { b.cyl(0.15, 0.11, 0.26, 0xc8583a, sx * 0.64, 0.29, 0.26, 0, 0, 0, { seg: 8 }).sph(0.2, GIR.leaf, sx * 0.64, 0.52, 0.26, 1, 1, 1, { seg: 7 }); for (let i = 0; i < 4; i++) b.sph(0.05, 0xff6f9f, sx * 0.64 + Math.cos(i * 1.6) * 0.14, 0.58, 0.26 + Math.sin(i * 1.6) * 0.14, 1, 1, 1, { seg: 5 }); }
});
def('topiary', 'tall', 1.5, 2.85, 1.4, (b) => {
  // a bush clipped into the shape of a giraffe, in a striped tub, with the shears left on the rim
  const lf = (x, y, z, r, sx, sy, sz, c = GIR.leaf) => b.add(new THREE.IcosahedronGeometry(1, 1), c, x, y, z, 0, x * 5 + y, 0, r * sx, r * sy, r * sz, { grad: 0.7 });
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box(0.34, 0.56, 0.1, i % 2 ? 0xffffff : 0xe5583a, Math.cos(a) * 0.55, 0.3, Math.sin(a) * 0.55, 0, -a + PI / 2, 0); }
  b.cyl(0.56, 0.56, 0.5, 0x7a4a2c, 0, 0.27, 0, 0, 0, 0, { seg: 12 }).tor(0.62, 0.05, 0xffc89a, 0, 0.58, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.12, 0.13, 0.6, GIR.leafD, sx * 0.22, 0.82, sz * 0.3 - 0.06, 0, 0, 0, { seg: 7 });
  lf(0, 1.32, -0.05, 0.42, 1, 0.9, 1.45); lf(0, 1.75, 0.34, 0.24, 1, 1.4, 1, GIR.leaf); lf(0, 2.12, 0.42, 0.21, 1, 1.4, 1, 0x7fbf44); lf(0, 2.46, 0.56, 0.27, 1, 0.95, 1.5, 0x86c84a);
  for (const sx of [-1, 1]) { b.cyl(0.04, 0.05, 0.22, GIR.leafD, sx * 0.1, 2.74, 0.44, 0, 0, 0, { seg: 5 }); lf(sx * 0.1, 2.86, 0.44, 0.075, 1, 1, 1, GIR.leafD); lf(sx * 0.32, 2.6, 0.42, 0.13, 1.3, 0.5, 0.8, GIR.leafD); b.sph(0.05, 0xffffff, sx * 0.17, 2.54, 0.82, 1, 1.1, 0.7, { seg: 6 }).sph(0.028, 0x1b1f24, sx * 0.175, 2.54, 0.855, 1, 1.1, 0.6, { seg: 5 }); }
  for (const [x, y, z] of [[0.36, 1.45, 0.25], [-0.38, 1.3, 0.1], [0.3, 1.2, 0.44], [-0.22, 1.5, 0.42], [0.2, 1.86, 0.5], [-0.18, 2.1, 0.55], [0.38, 1.35, -0.3]]) for (let i = 0; i < 4; i++) b.sph(0.05, 0xff8fb0, x + Math.cos(i * 1.57) * 0.06, y + Math.sin(i * 1.57) * 0.06, z, 1, 1, 0.8, { seg: 4 });
});
def('heightChart', 'tall', 1.5, 2.85, 0.9, (b) => {
  // "how tall are you today?": a great big ruler with a giraffe painted on it, and a little bird on top who is the tallest of all
  b.box(1.3, 0.2, 0.8, 0x8a5a34, 0, 0.1, 0).box(1.1, 0.12, 0.66, 0xb07a48, 0, 0.26, 0);
  b.box(1.14, 2.26, 0.14, 0x2f8f8a, 0, 1.42, -0.02).box(0.98, 2.1, 0.06, 0xfff3d6, 0, 1.42, 0.05, 0, 0, 0, { grad: 0.95 });
  for (let i = 0; i < 10; i++) b.box(i % 2 ? 0.14 : 0.24, 0.045, 0.03, i % 2 ? 0x3a4252 : 0xe5383b, -0.49 + (i % 2 ? 0.07 : 0.12), 0.5 + i * 0.2, 0.09);
  // the painted giraffe
  const z = 0.1; b.sph(0.2, GIR.coat, 0.2, 0.96, z, 1.15, 0.8, 0.16, { seg: 9 }).box(0.11, 0.86, 0.04, GIR.coat, 0.27, 1.42, z).sph(0.13, GIR.coat, 0.24, 1.94, z, 1.35, 0.85, 0.2, { seg: 8 });
  for (const x of [0.04, 0.14, 0.27, 0.36]) b.box(0.05, 0.42, 0.04, GIR.coat, x, 0.66, z);
  for (const [x, y] of [[0.14, 1.0], [0.3, 0.94], [0.26, 1.2], [0.29, 1.42], [0.25, 1.62]]) b.sph(0.05, GIR.spot, x, y, z + 0.025, 1, 1, 0.3, { seg: 5 });
  b.sph(0.03, 0x1b1f24, 0.22, 1.98, z + 0.03, 1, 1, 0.4, { seg: 5 }).box(0.03, 0.12, 0.03, GIR.horn, 0.3, 2.1, z);
  // the slider, the bird, and a cub-sized footprint
  b.box(1.34, 0.12, 0.3, 0xe5383b, 0, 2.58, 0.06, 0, 0, 0.04).sph(0.17, 0x2f9fe0, -0.1, 2.76, 0.08, 1, 0.9, 1.1, { seg: 9 }).sph(0.1, 0xfff3d6, -0.1, 2.72, 0.18, 1, 0.9, 0.8, { seg: 7 }).cone(0.035, 0.12, 0xffb347, -0.1, 2.79, 0.3, PI / 2, 0, 0, { seg: 5 });
  for (const sx of [-1, 1]) b.sph(0.026, 0x1b1f24, -0.1 + sx * 0.08, 2.83, 0.22, 1, 1, 0.6, { seg: 5 });
});
def('spottyBall', 'low', 1.1, 1.0, 1.0, (b) => {
  // a ball in a giraffe's coat, rolling down the lane
  b.sph(0.5, GIR.coat, 0, 0, 0, 1, 1, 1, { seg: 12 });
  for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, ph = Math.acos(1 - 2 * u), th = i * 2.4; b.sph(0.15, GIR.spot, Math.sin(ph) * Math.cos(th) * 0.42, Math.cos(ph) * 0.42, Math.sin(ph) * Math.sin(th) * 0.42, 1, 1, 1, { seg: 5 }); }
}, { center: true });
def('marula', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the oxpecker drops: a big yellow fruit with a leaf on it
  b.sph(0.46, 0xffd23f, 0, 0, 0, 1, 0.94, 1, { seg: 11 }).sph(0.2, 0xffe680, 0.18, 0.22, 0.2, 1, 1, 1, { seg: 6 });
  b.cyl(0.03, 0.03, 0.16, GIR.bark, 0, 0.48, 0, 0, 0, 0.3, { seg: 4 }).sph(0.16, GIR.leaf, 0.14, 0.52, 0, 1.4, 0.25, 0.7, { seg: 6 });
}, { center: true });
def('calfTrot', 'low', 1.5, 0.98, 0.8, (b) => {
  // a very small giraffe at a gallop, neck stretched out in front and a red ribbon flying; it faces +x
  b.sph(0.27, GIR.coat, -0.06, 0.5, 0, 1.45, 0.9, 0.95, { seg: 10 }).sph(0.2, GIR.pale, -0.04, 0.42, 0, 1.4, 0.7, 0.9, { seg: 8 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.07, 0.05, 0.42, GIR.coat, sx * 0.24 + sx * 0.08, 0.26, sz * 0.13, 0, 0, sx * 0.5, { seg: 6 }).sph(0.065, GIR.hoof, sx * 0.24 + sx * 0.19, 0.06, sz * 0.13, 1.1, 0.8, 1, { seg: 6 });
  b.cyl(0.09, 0.15, 0.44, GIR.coat, 0.4, 0.66, 0, 0, 0, -0.8, { seg: 8 }).tor(0.12, 0.04, 0xe5383b, 0.42, 0.68, 0, 0.0, PI / 2, 0, { seg: 9, tseg: 4 }).box(0.34, 0.09, 0.02, 0xe5383b, 0.2, 0.86, 0.08, 0, 0.2, 0.25);
  b.at(0.56, 0.72, 0, PI / 2, () => giraffeHeadInto(b), 0.72);
  for (let i = 0; i < 8; i++) b.sph(0.07, GIR.spot, -0.36 + i * 0.1, 0.62 + (i % 2) * 0.05, (i % 2 ? 0.18 : -0.18), 1, 1, 0.6, { seg: 5 });
  b.cyl(0.018, 0.024, 0.3, GIR.coat, -0.5, 0.64, 0, 0, 0, 1.0, { seg: 4 }).sph(0.055, GIR.hoof, -0.64, 0.74, 0, 1, 1, 1, { seg: 5 });
});
// ---- the set piece: three enormous giraffes in wellies, standing over the boards (src/levels/wild.js) ----
// One leg, from the welly on the boards up to the hip, 8 m up. `c` is the colour of the welly.
const giantLeg = (c) => (b) => {
  b.box(1.5, 0.16, 1.9, 0x3a2c24, 0, 0.08, 0.12).sph(0.72, c, 0, 0.42, 0.4, 0.98, 0.75, 0.98, { seg: 12 }).cyl(0.62, 0.66, 1.9, c, 0, 1.2, -0.1, 0, 0, 0, { seg: 12, grad: 0.86 });
  b.cyl(0.74, 0.74, 0.3, 0xffffff, 0, 2.2, -0.1, 0, 0, 0, { seg: 12 }).sph(0.3, 0xffffff, 0, 1.35, 0.5, 1, 1, 0.25, { seg: 9 });
  for (let i = 0; i < 5; i++) b.sph(0.12, c, Math.cos(i * 1.257 + 0.3) * 0.16, 1.35 + Math.sin(i * 1.257 + 0.3) * 0.16, 0.57, 1, 1, 0.25, { seg: 5 });
  b.cyl(0.42, 0.36, 2.7, GIR.coat, 0, 3.6, -0.1, 0, 0, 0, { seg: 10 }).sph(0.48, GIR.coat, 0, 4.95, -0.1, 1, 0.9, 1, { seg: 9 }).cyl(0.62, 0.42, 3.4, GIR.coat, 0, 6.6, -0.1, 0, 0, 0, { seg: 10 });
  for (let i = 0; i < 12; i++) { const y = 2.8 + i * 0.44, a = i * 2.2 + 0.6, r = (y < 5 ? 0.38 : 0.44 + (y - 5) * 0.06) * 0.92; b.sph(0.2 + (i % 3) * 0.05, GIR.spot, Math.sin(a) * r, y, -0.1 + Math.cos(a) * r, 1, 1.35, 1, { seg: 6 }); }
};
def('giantLegA', 'tall', 1.6, 6, 1.9, giantLeg(0xe5383b));
def('giantLegB', 'tall', 1.6, 6, 1.9, giantLeg(0x2f8fd8));
def('giantLegC', 'tall', 1.6, 6, 1.9, giantLeg(0x3fae6a));
// The rest of her, 8 m up and well over Robyn's head: the body, the tail, and the neck coming down so that she can see who it is. She faces +z.
def('giantGiraffe', 'deco', 6, 8, 9, (b) => {
  b.sph(2.5, GIR.coat, 0, 10.0, 0, 1.12, 0.88, 1.75, { seg: 14 }).sph(2.2, GIR.pale, 0, 9.3, 0.2, 1.0, 0.72, 1.6, { seg: 12 });
  for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, ph = Math.acos(1 - 1.7 * u), th = i * 2.4, r = 0.46 + (i % 3) * 0.12; b.sph(r, GIR.spot, Math.sin(ph) * Math.cos(th) * 2.62, 10.0 + Math.cos(ph) * 2.05, Math.sin(ph) * Math.sin(th) * 4.1, 1, 1, 1, { seg: 6 }); }
  b.cyl(0.12, 0.18, 3.4, GIR.coat, 0, 9.6, -4.6, -0.25, 0, 0, { seg: 6 }).sph(0.4, GIR.hoof, 0, 7.9, -4.95, 1, 1.5, 1, { seg: 7 });
});
def('giantNeck', 'deco', 4, 8, 6, (b) => {
  // from the chest (the origin) up, forward and down again to a smiling face
  const P = (u) => { const a = 1 - u; return [2 * a * u * 0.4 + u * u * 1.0, a * a * 0 + 2 * a * u * 6.4 + u * u * 1.7, 2 * a * u * 2.6 + u * u * 5.0]; }, N = 11;
  for (let i = 0; i < N; i++) {
    const p = P(i / N), q = P((i + 1) / N), d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length(), r0 = 1.0 - 0.45 * i / N, r1 = 1.0 - 0.45 * (i + 1) / N;
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    b.cyl(r1, r0, L * 1.06, GIR.coat, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, e.x, e.y, e.z, { seg: 10 }).sph(r1, GIR.coat, q[0], q[1], q[2], 1, 1, 1, { seg: 9 });
    for (const k of [0, 1, 2]) { const a = k * 2.1 + i * 1.1, v = new THREE.Vector3(Math.cos(a) * r0 * 0.9, 0, Math.sin(a) * r0 * 0.9).applyEuler(e); b.sph(0.34 - i * 0.012, GIR.spot, (p[0] + q[0]) / 2 + v.x, (p[1] + q[1]) / 2 + v.y, (p[2] + q[2]) / 2 + v.z, 1, 1, 1, { seg: 6 }); }
  }
  b.at(1.0, 1.35, 5.3, 0, () => giraffeHeadInto(b), 4.6);
});
// Something that is never seen: it carries a mover, for things that hang over the boards and are only there to be looked at.
def('stageHand', 'deco', 0.1, 0.1, 0.1, (b) => { b.box(0.02, 0.02, 0.02, 0xffffff, 0, -1, 0); });
def('oxpecker', 'deco', 2.0, 1.0, 1.2, (b) => {
  // the little bird that rides about on giraffes, with a fruit in its feet
  b.sph(0.34, 0x8a6a4a, 0, 0, 0, 0.85, 0.8, 1.3, { seg: 10 }).sph(0.26, 0xf0d8a8, 0, -0.1, 0.06, 0.8, 0.6, 1.2, { seg: 8 });
  b.sph(0.2, 0x8a6a4a, 0, 0.14, 0.44, 1, 1, 1, { seg: 9 }).cone(0.07, 0.2, 0xe5383b, 0, 0.1, 0.68, PI / 2, 0, 0, { seg: 6 }).cone(0.045, 0.1, 0xffd23f, 0, 0.1, 0.78, PI / 2, 0, 0, { seg: 5 });
  for (const sx of [-1, 1]) b.sph(0.05, 0xffd23f, sx * 0.13, 0.2, 0.56, 0.6, 1, 1, { seg: 6 }).sph(0.028, 0x1b1f24, sx * 0.15, 0.2, 0.58, 0.6, 1, 1, { seg: 5 }).cyl(0.016, 0.016, 0.2, 0x4a3424, sx * 0.1, -0.34, 0, 0, 0, 0, { seg: 4 });
  b.cone(0.14, 0.4, 0x6a4f38, 0, 0.02, -0.56, -PI / 2, 0, 0, { seg: 5 });
  b.sph(0.2, 0xffd23f, 0, -0.56, 0, 1, 0.94, 1, { seg: 8 });
}, {
  wings: (b, sx) => { b.sph(0.42, 0x8a6a4a, sx * 0.4, 0, 0, 1.2, 0.12, 0.6, { seg: 8 }).sph(0.26, 0x6a4f38, sx * 0.82, 0, -0.06, 1.3, 0.1, 0.5, { seg: 7 }); }, wingAt: [0.24, 0.06, 0],
});

// ---------- Orchard Land ----------
export const ORCH = { leaf: 0x5fae3c, leafD: 0x4a9432, bark: 0x7a5a3c, apple: 0xe5383b, pear: 0xd8d04a, orange: 0xff9a2e, plum: 0x8a4fb0, cherry: 0xc8203a, blossom: 0xffc0d8, blossomW: 0xfff0f4, crate: 0xc8964a, crateD: 0xa87a3a, straw: 0xe8c860 };
const FRUITS = [ORCH.apple, ORCH.pear, ORCH.orange, ORCH.plum, ORCH.cherry];
// One fruit, r across: 0 an apple, 1 a pear, 2 an orange, 3 a plum, 4 a cherry.
export function fruitInto(b, kind, x, y, z, r = 0.12, seg = 7) {
  const c = FRUITS[kind];
  if (kind === 1) b.sph(r, c, x, y, z, 1, 1, 1, { seg }).sph(r * 0.66, c, x, y + r * 0.8, z, 1, 1.1, 1, { seg });
  else b.sph(r, c, x, y, z, 1, kind === 3 ? 1.2 : 0.92, 1, { seg });
  b.cyl(r * 0.07, r * 0.07, r * 0.5, ORCH.bark, x, y + r * (kind === 1 ? 1.6 : 1.05), z, 0, 0, 0.3, { seg: 4 });
  if (kind !== 2) b.sph(r * 0.4, ORCH.leaf, x + r * 0.4, y + r * (kind === 1 ? 1.7 : 1.15), z, 1.5, 0.3, 0.8, { seg: 5 });
}
// A slatted crate, w wide, heaped with fruit of one kind.
export function fruitCrateInto(b, x, y, z, w = 1.0, kind = 0, ry = 0) {
  b.at(x, y, z, ry, () => {
    const d = w * 0.7, h = w * 0.5;
    b.box(w, h * 0.3, d, ORCH.crateD, 0, h * 0.15, 0);
    for (let i = 0; i < 3; i++) b.box(w, h * 0.22, 0.04, ORCH.crate, 0, h * (0.14 + i * 0.36), d / 2).box(w, h * 0.22, 0.04, ORCH.crate, 0, h * (0.14 + i * 0.36), -d / 2).box(0.04, h * 0.22, d, ORCH.crate, w / 2, h * (0.14 + i * 0.36), 0).box(0.04, h * 0.22, d, ORCH.crate, -w / 2, h * (0.14 + i * 0.36), 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.06, h, 0.06, ORCH.crateD, sx * w / 2, h / 2, sz * d / 2);
    const r = w * 0.13;
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) fruitInto(b, kind, (i - 1) * w * 0.29, h * 0.95 + (i === 1 ? r * 0.5 : 0), (k - 0.5) * d * 0.5 + (i % 2) * 0.03, r);
    fruitInto(b, kind, w * 0.1, h * 0.95 + r * 1.5, 0, r);
  });
}
// A fruit tree made of few, flat faces (there are whole rows of them): about 3.6 s high. `kind` is its fruit (see fruitInto), or 5 and
// 6 for a tree all in pink or white blossom.
export function orchTreeInto(b, x, y, z, s = 1, kind = 0, a0 = 0, rich = false) {
  const bl = kind >= 5, leaf = kind === 5 ? ORCH.blossom : kind === 6 ? ORCH.blossomW : (kind % 2 ? ORCH.leafD : ORCH.leaf);
  const ico = (c, dx, dy, dz, rx, ry, rz, n = 1) => b.add(new THREE.IcosahedronGeometry(1, n), c, x + dx * s, y + dy * s, z + dz * s, 0, a0 + dx * 3, 0, rx * s, ry * s, rz * s, { grad: 0.66 });
  b.cyl(0.13 * s, 0.24 * s, 1.5 * s, ORCH.bark, x, y + 0.75 * s, z, 0, 0, 0, { seg: 6 });
  if (!rich) {
    ico(leaf, 0, 2.4, 0, 1.35, 1.15, 1.35);
    ico(kind === 5 ? 0xffe0ec : bl ? 0xffffff : 0x78c44c, 0.45, 3.0, -0.2, 0.8, 0.62, 0.8, 0);
  } else {
    // the trees nearest the boards: branches, and a crown of clumps, dark below and sunny on top, with grass and petals round the foot
    const lo = kind === 5 ? 0xf59ac0 : kind === 6 ? 0xf6c8dc : 0x3f8a2c, hi = kind === 5 ? 0xffdcea : kind === 6 ? 0xffffff : 0x86cc50, c = Math.cos(a0), q = Math.sin(a0);
    for (const sd of [-1, 1]) b.cyl(0.07 * s, 0.12 * s, 1.0 * s, ORCH.bark, x + sd * 0.3 * c * s, y + 1.65 * s, z + sd * 0.3 * q * s, sd * 0.55 * q, 0, -sd * 0.55 * c, { seg: 5 });
    ico(lo, 0, 2.05, 0, 1.3, 0.75, 1.3); ico(leaf, 0.62 * c, 2.42, 0.62 * q, 0.92, 0.82, 0.92); ico(leaf, -0.66 * c, 2.5, -0.5 * q, 0.9, 0.84, 0.95); ico(leaf, -0.4 * q, 2.6, 0.6 * c, 0.85, 0.8, 0.8, 0); ico(hi, 0.12, 3.08, -0.05, 0.92, 0.66, 0.9);
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + a0; b.cone(0.07 * s, 0.42 * s, i % 2 ? ORCH.leafD : 0x86cc50, x + Math.cos(a) * 0.3 * s, y + 0.18 * s, z + Math.sin(a) * 0.3 * s, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3, { seg: 3 }); }
  }
  if (!bl && rich !== null) for (let i = 0; i < (rich ? 10 : 5); i++) { const u = (i + 0.5) / (rich ? 10 : 5), ph = Math.acos(0.8 - 1.4 * u), th = i * 2.4 + a0, k = rich ? 1.36 : 1.33; b.add(new THREE.IcosahedronGeometry(1, 0), FRUITS[kind], x + Math.sin(ph) * Math.cos(th) * k * s, y + 2.4 * s + Math.cos(ph) * 1.0 * s, z + Math.sin(ph) * Math.sin(th) * k * s, 0, i, 0, 0.18 * s, (kind === 1 ? 0.24 : 0.18) * s, 0.18 * s); }
}
// A hedgehog facing +x, about 0.5 high, with something speared on its prickles.
function hedgehogInto(b, x, y, z, s = 1) {
  b.at(x, y, z, 0, () => {
    b.sph(0.34, 0x6a4a32, 0, 0.3, 0, 1.25, 0.85, 1, { seg: 9 }).sph(0.2, 0xe0c090, 0.36, 0.22, 0, 1.3, 0.85, 0.9, { seg: 8 }).sph(0.045, 0x1b1f24, 0.62, 0.2, 0, 1, 1, 1, { seg: 5 });
    for (const sz of [-1, 1]) { b.sph(0.03, 0x1b1f24, 0.46, 0.3, sz * 0.11, 1, 1, 1, { seg: 5 }).sph(0.06, 0x6a4a32, 0.3, 0.4, sz * 0.16, 0.6, 1, 1, { seg: 5 }); for (const sx of [-1, 1]) b.sph(0.06, 0xe0c090, sx * 0.2 + 0.05, 0.05, sz * 0.18, 1.3, 0.7, 1, { seg: 5 }); }
    for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 22, ph = Math.acos(1 - 1.15 * u), th = i * 2.4; const nx = Math.sin(ph) * Math.cos(th), ny = Math.cos(ph), nz = Math.sin(ph) * Math.sin(th); if (nx > 0.75) continue; b.cone(0.045, 0.2, 0x4a3424, nx * 0.42 - 0.02, 0.3 + ny * 0.3, nz * 0.34, nz * 1.2, 0, -nx * 1.2, { seg: 4 }); }
  }, s);
}
def('fruitCrate', 'low', 1.4, 0.9, 1.0, (b) => {
  // a crate heaped with apples, and a smaller one of pears on the side
  fruitCrateInto(b, -0.12, 0, 0, 1.1, 0, 0.1); fruitCrateInto(b, 0.5, 0, 0.3, 0.5, 1, -0.5);
});
def('fruitBaskets', 'low', 1.5, 0.85, 1.0, (b) => {
  // two baskets, one of plums and one of oranges
  for (const sx of [-1, 1]) {
    b.cyl(0.36, 0.28, 0.4, 0xc8964a, sx * 0.36, 0.2, 0, 0, 0, 0, { seg: 10 }).tor(0.36, 0.03, 0xa87a3a, sx * 0.36, 0.4, 0, PI / 2, 0, 0, { seg: 10, tseg: 4 }).tor(0.34, 0.025, 0xa87a3a, sx * 0.36, 0.4, 0, 0, 0.4, 0, { arc: PI, seg: 10, tseg: 4 });
    for (let i = 0; i < 6; i++) fruitInto(b, sx > 0 ? 2 : 3, sx * 0.36 + Math.cos(i * 1.05) * (i < 5 ? 0.18 : 0), 0.44 + (i === 5 ? 0.14 : 0), Math.sin(i * 1.05) * (i < 5 ? 0.18 : 0), 0.11, 6);
  }
});
def('wheelbarrow', 'low', 1.4, 1.02, 1.5, (b) => {
  // a wheelbarrow heaped with oranges, coming to meet you wheel first, with a robin on the front edge
  const G = 0x2f9a58, D = 0x1f7040, W = 0xb07a40;
  b.cyl(0.62, 0.42, 0.44, G, 0, 0.54, -0.02, 0, PI / 4, 0, { seg: 4, grad: 0.8 }).cyl(0.64, 0.64, 0.07, 0xbfeccf, 0, 0.77, -0.02, 0, PI / 4, 0, { seg: 4 }).cyl(0.56, 0.56, 0.04, D, 0, 0.8, -0.02, 0, PI / 4, 0, { seg: 4 });
  b.cyl(0.27, 0.27, 0.13, 0x2a2c34, 0, 0.27, 0.56, 0, 0, PI / 2, { seg: 13 }).cyl(0.16, 0.16, 0.15, 0xe5383b, 0, 0.27, 0.56, 0, 0, PI / 2, { seg: 10 }).cyl(0.05, 0.05, 0.3, 0xffffff, 0, 0.27, 0.56, 0, 0, PI / 2, { seg: 6 });
  for (const sx of [-1, 1]) b.box(0.07, 0.07, 1.5, W, sx * 0.34, 0.42, -0.2, 0.16, sx * 0.14, 0).box(0.06, 0.4, 0.06, W, sx * 0.34, 0.2, -0.42).cap(0.05, 0.14, 0x2a2c34, sx * 0.235, 0.54, -0.92, PI / 2 + 0.16, 0, 0, { seg: 6 });
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = i < 7 ? 0.3 : i < 11 ? 0.16 : 0; fruitInto(b, 2, Math.cos(a) * r, 0.84 + (i < 7 ? 0 : i < 11 ? 0.13 : 0.22), -0.02 + Math.sin(a) * r, 0.14, 7); }
  b.sph(0.08, 0x8a5a3c, 0.3, 0.86, 0.36, 1, 1, 1.1, { seg: 7 }).sph(0.055, 0xff6a3a, 0.3, 0.85, 0.42, 1, 1, 0.8, { seg: 6 }).cone(0.02, 0.05, 0xffb347, 0.3, 0.9, 0.48, PI / 2, 0, 0, { seg: 4 });
});
def('wormApple', 'low', 1.4, 1.02, 1.2, (b) => {
  // an enormous shiny apple with a front door, and the worm who lives there leaning out of the window to say hello
  b.sph(0.54, ORCH.apple, 0, 0.48, 0, 1.12, 0.92, 1.0, { seg: 14, grad: 0.7 }).sph(0.4, 0xf2564a, -0.16, 0.6, 0.12, 1.08, 0.82, 1.0, { seg: 10 });
  b.cyl(0.035, 0.05, 0.24, ORCH.bark, 0, 1.0, 0, 0, 0, 0.25, { seg: 6 }).sph(0.2, 0x7fd04a, 0.2, 1.0, 0, 1.4, 0.25, 0.75, { seg: 7 });
  b.box(0.3, 0.36, 0.06, 0xfff3d6, 0.18, 0.2, 0.49).cyl(0.15, 0.15, 0.06, 0xfff3d6, 0.18, 0.38, 0.49, PI / 2, 0, 0, { seg: 10 }).box(0.22, 0.34, 0.07, 0x3f8fd0, 0.18, 0.19, 0.505).cyl(0.11, 0.11, 0.07, 0x3f8fd0, 0.18, 0.36, 0.505, PI / 2, 0, 0, { seg: 9 }).sph(0.025, 0xffd23f, 0.25, 0.2, 0.55, 1, 1, 1, { seg: 4 });
  b.box(0.42, 0.06, 0.2, 0xb8b0a0, 0.18, 0.03, 0.6);
  b.tor(0.15, 0.04, 0xfff3d6, -0.22, 0.54, 0.48, 0, -0.3, 0, { seg: 10, tseg: 5 }).sph(0.14, 0x4a2c20, -0.22, 0.54, 0.45, 1, 1, 0.4, { seg: 7 });
  for (let i = 0; i < 4; i++) b.sph(0.115 + (i === 3 ? 0.03 : 0), i % 2 ? 0xa8e070 : 0x86cc4a, -0.23 - i * 0.014, 0.54 + i * 0.07, 0.54 + i * 0.06, 1, 1, 1, { seg: 8 });
  for (const sx of [-1, 1]) b.sph(0.055, 0xffffff, -0.27 + sx * 0.06, 0.8, 0.84, 1, 1.15, 0.7, { seg: 6 }).sph(0.03, 0x1b1f24, -0.27 + sx * 0.055, 0.8, 0.875, 1, 1.2, 0.7, { seg: 5 });
  b.cyl(0.09, 0.115, 0.12, 0x2f5fd0, -0.27, 0.92, 0.72, 0, 0, 0.1, { seg: 8 }).cyl(0.16, 0.16, 0.025, 0x2f5fd0, -0.27, 0.87, 0.72, 0, 0, 0.1, { seg: 9 });
});
def('wateringCan', 'low', 1.5, 1.0, 1.0, (b) => {
  // a big dented watering can with a daisy painted on it, and three pots of tulips
  const T = 0x35b8d0, D = 0x1f8aa0;
  b.cyl(0.33, 0.37, 0.56, T, -0.24, 0.3, -0.04, 0, 0, 0, { seg: 13, grad: 0.8 }).cyl(0.38, 0.38, 0.06, D, -0.24, 0.05, -0.04, 0, 0, 0, { seg: 13 }).cyl(0.35, 0.35, 0.06, D, -0.24, 0.58, -0.04, 0, 0, 0, { seg: 13 }).sph(0.3, T, -0.24, 0.58, -0.04, 1, 0.36, 1, { seg: 10 });
  b.cyl(0.055, 0.1, 0.72, T, 0.24, 0.48, -0.04, 0, 0, -0.75, { seg: 8 }).cyl(0.17, 0.06, 0.14, D, 0.52, 0.76, -0.04, 0, 0, -0.75, { seg: 10 }).cyl(0.14, 0.14, 0.02, 0xe8f8fc, 0.575, 0.81, -0.04, 0, 0, -0.75, { seg: 10 });
  b.tor(0.26, 0.045, D, -0.52, 0.5, -0.04, 0, 0, PI / 2 - 0.3, { seg: 12, tseg: 5, arc: PI * 1.2 }).tor(0.2, 0.035, D, -0.24, 0.66, -0.04, 0, 0, 0, { seg: 10, tseg: 5, arc: PI });
  for (let i = 0; i < 8; i++) b.sph(0.06, 0xffffff, -0.24 + Math.cos(i * 0.785) * 0.1, 0.32 + Math.sin(i * 0.785) * 0.1, 0.32, 1, 1, 0.3, { seg: 5 }); b.sph(0.055, 0xffd23f, -0.24, 0.32, 0.335, 1, 1, 0.4, { seg: 6 });
  [[0.24, 0.32, 0xff6f9f], [0.5, 0.2, 0xe5383b], [0.62, -0.18, 0xffffff]].forEach(([x, z, c]) => { b.cyl(0.13, 0.095, 0.2, 0xd8703a, x, 0.1, z, 0, 0, 0, { seg: 9 }).cyl(0.145, 0.145, 0.05, 0xe88a54, x, 0.2, z, 0, 0, 0, { seg: 9 }).cyl(0.016, 0.016, 0.24, ORCH.leafD, x, 0.32, z, 0, 0, 0, { seg: 4 }).cone(0.05, 0.3, ORCH.leaf, x + 0.06, 0.32, z, 0, 0, -0.35, { seg: 4 }).cone(0.05, 0.26, ORCH.leaf, x - 0.05, 0.3, z, 0, 0, 0.35, { seg: 4 }).sph(0.075, c, x, 0.48, z, 1, 1.3, 1, { seg: 6 }); for (let i = 0; i < 3; i++) b.cone(0.04, 0.1, c, x + Math.cos(i * 2.1) * 0.04, 0.58, z + Math.sin(i * 2.1) * 0.04, 0, 0, 0, { seg: 4 }); });
});
def('stepLadder', 'tall', 1.6, 2.85, 1.2, (b) => {
  // a picker's ladder against a pile of crates, with a basket of cherries on top and a cat asleep half way up
  const L = 0xe0a860, D = 0xa87038;
  for (const sx of [-1, 1]) b.box(0.13, 2.7, 0.11, L, sx * (0.52 - 0.06), 1.3, 0.34, -0.2, 0, sx * 0.035).box(0.1, 2.6, 0.1, D, sx * 0.44, 1.25, -0.36, 0.22, 0, sx * 0.03);
  for (let i = 0; i < 6; i++) b.box(0.98 - i * 0.03, 0.08, 0.24, i % 2 ? L : 0xf0c080, 0, 0.32 + i * 0.38, 0.55 - i * 0.076);
  b.box(1.1, 0.1, 0.5, L, 0, 2.52, 0.02).box(0.7, 0.05, 0.05, 0xe5383b, 0, 1.0, -0.2, 0.3, 0, 0);
  b.cyl(0.34, 0.26, 0.26, 0xc8964a, 0, 2.7, 0.02, 0, 0, 0, { seg: 11 }).tor(0.34, 0.045, 0xe8bc70, 0, 2.83, 0.02, PI / 2, 0, 0, { seg: 12, tseg: 5 });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i < 6 ? 0.2 : 0.07; fruitInto(b, 4, Math.cos(a) * r, 2.87 + (i < 6 ? 0 : 0.1), 0.02 + Math.sin(a) * r, 0.095, 6); }
  for (const [x, y, z] of [[0.36, 2.66, 0.34], [0.42, 2.56, 0.34]]) b.sph(0.08, ORCH.cherry, x, y, z, 1, 1, 1, { seg: 7 });
  // the cat
  b.sph(0.2, 0xf0943a, 0.02, 1.3, 0.42, 1.5, 0.72, 0.8, { seg: 9 }).sph(0.14, 0xf0943a, -0.28, 1.34, 0.5, 1, 0.9, 1, { seg: 8 }).sph(0.07, 0xfff3e0, -0.3, 1.3, 0.61, 1.1, 0.7, 0.7, { seg: 6 });
  for (const sx of [-1, 1]) b.cone(0.05, 0.1, 0xf0943a, -0.28 + sx * 0.08, 1.48, 0.5, 0, 0, 0, { seg: 4 }).box(0.05, 0.012, 0.012, 0x3a2a20, -0.29 + sx * 0.055, 1.365, 0.625);
  b.cap(0.04, 0.34, 0xf0943a, 0.32, 1.1, 0.5, 0, 0, 0.12, { seg: 6 }).sph(0.05, 0xfff3e0, 0.34, 0.9, 0.5, 1, 1.2, 1, { seg: 5 }); for (let i = 0; i < 3; i++) b.box(0.04, 0.04, 0.26, 0xc8702a, -0.08 + i * 0.12, 1.435, 0.42);
});
def('sapling', 'tall', 1.6, 2.85, 1.5, (b) => {
  // a young tree in full blossom in a half barrel, with a ribbon round it and a bird box on the trunk
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box(0.29, 0.5, 0.08, i % 2 ? 0xb07a40 : 0xc89050, Math.cos(a) * 0.52, 0.27, Math.sin(a) * 0.52, 0, -a + PI / 2, 0); }
  b.cyl(0.52, 0.52, 0.42, 0x5a3a24, 0, 0.25, 0, 0, 0, 0, { seg: 12 }).tor(0.57, 0.035, 0x4a4a58, 0, 0.14, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 }).tor(0.57, 0.035, 0x4a4a58, 0, 0.44, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 });
  for (let i = 0; i < 9; i++) b.sph(0.09, [0xffffff, 0xffd23f, 0xb48ae8][i % 3], Math.cos(i * 0.7) * 0.38, 0.54, Math.sin(i * 0.7) * 0.38, 1, 0.8, 1, { seg: 5 });
  b.cyl(0.1, 0.16, 1.4, ORCH.bark, 0, 1.05, 0, 0, 0, 0.04, { seg: 7 }).cyl(0.05, 0.08, 0.7, ORCH.bark, 0.2, 1.65, 0, 0, 0, -0.6, { seg: 5 }).cyl(0.05, 0.08, 0.7, ORCH.bark, -0.2, 1.65, 0.05, 0, 0, 0.6, { seg: 5 });
  b.box(0.3, 0.34, 0.24, 0x5ad0e0, 0.0, 1.16, 0.22).prism(0.4, 0.16, 0.32, 0xe5383b, 0, 1.33, 0.22, 0).sph(0.06, 0x2a2c34, 0, 1.18, 0.34, 1, 1, 0.3, { seg: 7 }).cyl(0.012, 0.012, 0.1, ORCH.bark, 0, 1.06, 0.38, PI / 2, 0, 0, { seg: 4 });
  for (const [x, y, z, r, c] of [[0, 1.98, 0, 0.72, 0xf59ac0], [0.42, 2.12, 0.1, 0.5, ORCH.blossom], [-0.44, 2.14, 0.06, 0.5, ORCH.blossom], [0.02, 2.2, 0.36, 0.48, 0xffd4e4], [0.0, 2.2, -0.34, 0.46, ORCH.blossom], [0.02, 2.5, 0.02, 0.48, 0xffe6f0]]) b.add(new THREE.IcosahedronGeometry(1, 1), c, x, y, z, 0, x * 5 + y, 0, r, r * 0.78, r, { grad: 0.72 });
  for (let i = 0; i < 10; i++) { const a = i * 2.4, y = 1.9 + (i % 4) * 0.2, r = 0.82 - (i % 4) * 0.1; b.sph(0.08, i % 2 ? 0xffffff : 0xff6f9f, Math.cos(a) * r, y, Math.sin(a) * r * 0.9, 1, 1, 1, { seg: 5 }); }
});
def('beeHives', 'tall', 1.5, 2.8, 1.2, (b) => {
  // a wobbly stack of beehives in ice-cream colours, dripping honey, with a big sleepy bee on the roof
  b.box(1.2, 0.12, 1.0, 0x8a5a3c, 0, 0.32, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.13, 0.32, 0.13, 0x6a4028, sx * 0.48, 0.16, sz * 0.36);
  [[0xfff3d6, 0], [0xffb8d0, 0.04], [0xa8dcf0, -0.05], [0xc8f0b0, 0.03]].forEach(([c, dx], i) => { b.box(1.1 - i * 0.04, 0.44, 0.94 - i * 0.03, c, dx, 0.6 + i * 0.47, 0, 0, dx, 0, { grad: 0.85 }).box(1.16 - i * 0.04, 0.05, 1.0 - i * 0.03, 0xffffff, dx, 0.82 + i * 0.47, 0, 0, dx, 0); if (i < 3) b.box(0.26, 0.07, 0.05, 0x6a4028, dx, 0.68 + i * 0.47, 0.5 - i * 0.015); });
  b.prism(1.34, 0.4, 1.12, 0xe5583a, 0.02, 2.26, 0, 0).box(0.44, 0.06, 0.24, 0x8a5a3c, 0, 0.42, 0.56).sph(0.09, 0x2a2420, 0, 0.5, 0.475, 2, 0.7, 0.4, { seg: 7 });
  for (const [x, y, l] of [[-0.34, 0.8, 0.2], [-0.22, 0.8, 0.12], [0.3, 1.26, 0.24], [0.42, 1.26, 0.14], [-0.3, 1.74, 0.18]]) b.cap(0.045, l, 0xffa820, x, y - l / 2, 0.49, 0, 0, 0, { seg: 6 });
  const bee = (x, y, z, s, ry) => b.at(x, y, z, ry, () => { b.sph(0.1, 0xffc83a, 0, 0, 0, 1, 0.95, 1.4, { seg: 8 }).sph(0.1, 0x2a2420, 0, 0, -0.03, 1.02, 0.98, 0.32, { seg: 8 }).sph(0.075, 0x2a2420, 0, 0.01, 0.14, 1, 1, 0.9, { seg: 7 }); for (const sx of [-1, 1]) b.sph(0.03, 0xffffff, sx * 0.032, 0.03, 0.195, 1, 1.1, 0.6, { seg: 5 }).sph(0.08, 0xeaf6ff, sx * 0.09, 0.11, -0.01, 1.2, 0.25, 0.7, { seg: 6 }); }, s);
  bee(0.46, 1.06, 0.6, 1.0, 0.4); bee(-0.5, 1.5, 0.56, 0.9, -0.5); bee(0.1, 1.98, 0.62, 0.8, 0.1); bee(0.02, 2.72, 0.2, 1.6, 0.25);
});
def('scareFriend', 'tall', 1.7, 2.9, 0.9, (b) => {
  // a stout scarecrow with his arms out for a hug: a patched coat, a turnip-round face, and a crow who has moved in with him
  const S = ORCH.straw, C = 0x3f7fd8;
  b.cyl(0.08, 0.08, 0.8, 0x8a5a3c, 0, 0.4, 0, 0, 0, 0, { seg: 6 }).cyl(0.4, 0.46, 0.2, 0x6fae44, 0, 0.08, 0, 0, 0, 0, { seg: 9 });
  for (let i = 0; i < 9; i++) b.cone(0.07, 0.34, i % 2 ? S : 0xf4dc90, Math.cos(i * 0.7) * 0.26, 0.66, Math.sin(i * 0.7) * 0.2, PI, 0, 0, { seg: 4 });
  b.cyl(0.34, 0.44, 0.46, 0xc8442e, 0, 0.98, 0, 0, 0, 0, { seg: 9 }).cyl(0.34, 0.42, 0.78, C, 0, 1.46, 0, 0, 0, 0, { seg: 9, grad: 0.82 }).tor(0.42, 0.045, 0x7a4a2e, 0, 1.1, 0, PI / 2, 0, 0, { seg: 11, tseg: 4 }).box(0.14, 0.12, 0.05, 0xffd23f, 0, 1.1, 0.42);
  b.box(0.2, 0.2, 0.03, 0xffd23f, 0.18, 1.36, 0.385, 0.1, 0.3, 0.1).box(0.17, 0.17, 0.03, 0xff8fb0, -0.16, 0.92, 0.43, 0.2, -0.2, -0.1); for (let i = 0; i < 2; i++) b.sph(0.045, 0xffffff, -0.05, 1.34 + i * 0.22, 0.39 - i * 0.02, 1, 1, 0.5, { seg: 6 });
  for (const sx of [-1, 1]) { b.cyl(0.15, 0.19, 0.56, C, sx * 0.5, 1.7, 0, 0, 0, sx * -1.36, { seg: 8 }).cyl(0.2, 0.2, 0.06, 0xffffff, sx * 0.76, 1.755, 0, 0, 0, PI / 2, { seg: 8 }); for (let i = 0; i < 5; i++) b.cone(0.05, 0.26, i % 2 ? S : 0xf4dc90, sx * 0.9, 1.77 + (i - 2) * 0.045, (i % 2 - 0.5) * 0.1, 0, 0, sx * -PI / 2 + (i - 2) * 0.3, { seg: 4 }); }
  b.tor(0.26, 0.09, 0xe5383b, 0, 1.88, 0, PI / 2, 0, 0, { seg: 11, tseg: 5 }).box(0.16, 0.36, 0.05, 0xe5383b, 0.14, 1.68, 0.36, 0, 0, -0.15);
  b.sph(0.35, 0xf6d8a0, 0, 2.2, 0, 1.08, 0.98, 1, { seg: 12 }).cyl(0.62, 0.66, 0.06, S, 0, 2.44, 0, 0, 0, 0, { seg: 14 }).cyl(0.2, 0.33, 0.36, S, 0, 2.64, 0, 0, 0, 0.06, { seg: 10 }).cyl(0.325, 0.34, 0.09, 0xe5383b, 0, 2.51, 0, 0, 0, 0.0, { seg: 11 }).sph(0.09, 0xffffff, 0.24, 2.56, 0.22, 1, 1, 0.6, { seg: 6 }).sph(0.045, 0xffd23f, 0.24, 2.56, 0.28, 1, 1, 0.6, { seg: 5 });
  for (const sx of [-1, 1]) { b.sph(0.055, 0x2a2420, sx * 0.13, 2.26, 0.315, 1, 1.25, 0.5, { seg: 7 }).sph(0.018, 0xffffff, sx * 0.13 + 0.015, 2.285, 0.34, 1, 1, 0.5, { seg: 4 }).sph(0.07, 0xff9a80, sx * 0.23, 2.14, 0.27, 1, 0.8, 0.4, { seg: 6 }); for (let i = 0; i < 3; i++) b.cone(0.05, 0.24, S, sx * (0.3 + i * 0.02), 2.3 - i * 0.07, 0.05, 0, 0, sx * -2.2, { seg: 4 }); }
  b.cone(0.06, 0.22, 0xff8a3c, 0, 2.19, 0.44, PI / 2, 0, 0, { seg: 7 }).tor(0.13, 0.02, 0x7a2a2a, 0, 2.13, 0.31, 0.15, 0, PI, { arc: PI, seg: 9, tseg: 4 });
  b.sph(0.13, 0x2f3646, -0.68, 1.98, 0, 1, 0.95, 1.3, { seg: 8 }).sph(0.09, 0x2f3646, -0.68, 2.12, 0.1, 1, 1, 1, { seg: 7 }).cone(0.035, 0.12, 0xffb347, -0.68, 2.11, 0.22, PI / 2, 0, 0, { seg: 5 }); for (const sx of [-1, 1]) b.sph(0.022, 0xffffff, -0.68 + sx * 0.05, 2.15, 0.17, 1, 1, 0.6, { seg: 4 });
});
def('juiceBarrels', 'tall', 1.6, 2.8, 1.2, (b) => {
  // two barrels of apple juice with a third on its side on top, a big brass tap dripping into a mug, and a sign with an apple on it
  const barrel = (x, y, z, r, h, lay) => b.at(x, y, z, 0, () => {
    const rx = lay ? PI / 2 : 0, P = (t) => (lay ? [0, 0, t] : [0, t, 0]);
    for (const [t, r0, r1] of [[-0.25, 0.86, 1], [0.25, 1, 0.86]]) { const [px, py, pz] = P(t * h); b.cyl(r * r1, r * r0, h / 2, 0xc08a4c, px, py, pz, rx, 0, 0, { seg: 13, grad: lay ? 0.8 : 0.9 }); }
    for (const t of [-0.4, -0.16, 0.16, 0.4]) { const [px, py, pz] = P(t * h), k = r * (1.02 - Math.abs(t) * 0.26); b.cyl(k, k, 0.07, 0x4a4a5c, px, py, pz, rx, 0, 0, { seg: 13 }); }
    const [px, py, pz] = P(h * 0.5); b.cyl(r * 0.78, r * 0.78, 0.03, 0x9a6a34, px, py, pz, rx, 0, 0, { seg: 12 });
  });
  barrel(-0.38, 0.58, -0.06, 0.4, 1.1); barrel(0.4, 0.58, -0.02, 0.4, 1.1); b.box(1.6, 0.12, 0.7, 0x8a5a34, 0, 1.2, -0.02);
  for (const sx of [-1, 1]) b.box(0.18, 0.2, 0.7, 0x8a5a34, sx * 0.42, 1.34, -0.02, 0, 0, sx * 0.5);
  barrel(0, 1.78, -0.04, 0.52, 1.0, true);
  b.sph(0.2, ORCH.apple, 0, 1.92, 0.5, 1.1, 1, 0.3, { seg: 10 }).sph(0.08, ORCH.leaf, 0.12, 2.13, 0.5, 1.4, 0.6, 0.4, { seg: 6 });
  b.cyl(0.05, 0.05, 0.26, 0xffc83a, 0, 1.52, 0.58, PI / 2, 0, 0, { seg: 7 }).cyl(0.05, 0.06, 0.16, 0xffc83a, 0, 1.46, 0.7, 0, 0, 0, { seg: 7 }).box(0.22, 0.05, 0.06, 0xe5383b, 0, 1.6, 0.64).sph(0.035, 0xffb347, 0, 1.34, 0.7, 1, 1.6, 1, { seg: 5 });
  b.cyl(0.11, 0.1, 0.22, 0xffffff, 0, 0.12, 0.6, 0, 0, 0, { seg: 9 }).cyl(0.09, 0.09, 0.02, 0xffb347, 0, 0.24, 0.6, 0, 0, 0, { seg: 9 }).tor(0.07, 0.022, 0xffffff, 0.13, 0.13, 0.6, 0, 0, 0, { seg: 8, tseg: 4 });
  for (const [x, z, k] of [[-0.16, -0.1, 0], [0.16, 0.0, 1], [0, 0.02, 0]]) fruitInto(b, k, x, k === 0 && x === 0 ? 2.62 : 2.4, z, 0.17, 8);
});
// ---- the set piece: a chain of bounce pads under the boughs, with apples rolling down the far lane (src/levels/wild.js) ----
def('appleCart', 'tall', 1.8, 2.3, 2.2, (b) => {
  // the cart they all fell out of: tipped up on its nose with its back board down
  b.at(0, 0, 0, 0, () => {
    for (const sx of [-1, 1]) { b.cyl(0.62, 0.62, 0.12, 0xe5383b, sx * 0.82, 0.62, -0.2, 0, 0, PI / 2, { seg: 14 }).cyl(0.48, 0.48, 0.14, 0xffe0a8, sx * 0.82, 0.62, -0.2, 0, 0, PI / 2, { seg: 14 }).cyl(0.14, 0.14, 0.2, 0xe5383b, sx * 0.82, 0.62, -0.2, 0, 0, PI / 2, { seg: 9 }); for (let i = 0; i < 4; i++) b.box(0.16, 1.05, 0.09, 0xe5383b, sx * 0.82, 0.62, -0.2, i * PI / 4, 0, 0); }
    b.box(1.4, 0.12, 2.1, 0xa87038, 0, 0.98, -0.2, 0.42, 0, 0);
    for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) b.box(0.08, 0.26, 2.1, i ? 0x4fae56 : 0x3f8f48, sx * 0.7, 1.22 + i * 0.3, -0.32 - i * 0.12, 0.42, 0, 0);
    b.box(1.46, 0.62, 0.08, 0x3f8f48, 0, 1.86, -1.18, 0.42, 0, 0).box(1.4, 0.08, 0.5, 0x3f8f48, 0, 0.46, 0.9, 0.7, 0, 0);
    for (let i = 0; i < 16; i++) { const u = (i % 4 - 1.5) * 0.32, w = Math.floor(i / 4); fruitInto(b, 0, u + (w % 2) * 0.1, 1.22 + w * 0.17, 0.5 - w * 0.42, 0.2, 7); }
    for (const [x, z, r] of [[-0.5, 1.0, 0.18], [0.3, 1.1, 0.2], [0.66, 0.8, 0.16], [-0.1, 0.8, 0.17]]) fruitInto(b, 0, x, r * 0.9, z, r, 7);
  });
});
def('orchBough', 'deco', 6, 3, 3, (b) => {
  // a great leaning tree: the trunk stands at the origin, beside the boards, and its bough hangs out over them to +x, about 7.5 up
  b.cyl(0.5, 0.85, 4.4, ORCH.bark, 0.2, 2.1, 0, 0, 0, -0.1, { seg: 9 }).cyl(0.32, 0.5, 3.6, ORCH.bark, 0.9, 5.6, 0, 0, 0, -0.42, { seg: 8 }).cyl(0.16, 0.32, 4.0, ORCH.bark, 3.3, 7.9, 0, 0, 0, -1.2, { seg: 7 }).cyl(0.2, 0.34, 2.4, ORCH.bark, -0.5, 5.2, 0.2, 0, 0, 0.7, { seg: 7 });
  for (const [x, y, z, r, c] of [[5.0, 9.1, 0, 1.5, ORCH.leaf], [3.4, 9.0, 0.7, 1.5, ORCH.leafD], [1.8, 8.9, -0.4, 1.7, ORCH.leaf], [3.6, 9.8, -0.5, 1.6, 0x86cc50], [0.4, 8.4, 0.5, 1.7, ORCH.leafD], [-1.3, 7.0, 0.2, 1.5, ORCH.leaf], [0.9, 9.8, 0.1, 1.5, 0x86cc50], [6.2, 8.8, 0.1, 1.0, 0x86cc50]]) b.add(new THREE.IcosahedronGeometry(1, 1), c, x, y, z, 0, x, 0, r, r * 0.72, r, { grad: 0.68 });
  for (let i = 0; i < 14; i++) fruitInto(b, 0, -1.6 + i * 0.6, (i < 3 ? 6.2 : 7.9) - (i % 3) * 0.14, ((i * 7) % 5 - 2) * 0.5, 0.26, 7);
});
def('rollApple', 'low', 1.1, 1.0, 1.0, (b) => {
  // a great big apple rolling down the lane
  b.sph(0.5, ORCH.apple, 0, 0, 0, 1, 0.94, 1, { seg: 12 }).sph(0.3, 0xffd23f, 0.2, -0.1, 0.28, 1, 1, 0.5, { seg: 6 });
  b.cyl(0.035, 0.035, 0.2, ORCH.bark, 0, 0.5, 0, 0, 0, 0.3, { seg: 5 }).sph(0.16, ORCH.leaf, 0.16, 0.54, 0, 1.5, 0.3, 0.8, { seg: 6 }).sph(0.07, 0x4a3424, 0, -0.46, 0, 1, 0.4, 1, { seg: 5 });
}, { center: true });
def('honeyPot', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the bumblebee drops: a pot of honey, rolling
  b.sph(0.44, 0xe0a030, 0, 0, 0, 1, 0.92, 1, { seg: 11 }).cyl(0.3, 0.34, 0.14, 0xfff3d6, 0, 0.36, 0, 0, 0, 0, { seg: 10 }).sph(0.3, 0xffd23f, 0, 0.4, 0, 1, 0.3, 1, { seg: 8 });
  b.box(0.36, 0.2, 0.02, 0xfff3d6, 0, 0, 0.43).sph(0.1, 0xffd23f, 0.3, 0.2, 0.22, 1, 1.6, 0.6, { seg: 6 });
}, { center: true });
def('hedgeTrot', 'low', 1.3, 0.95, 0.9, (b) => {
  // a hedgehog hurrying home with an apple on its prickles; it faces +x
  hedgehogInto(b, 0, 0, 0, 1.1);
  fruitInto(b, 0, -0.08, 0.78, 0, 0.17);
});
def('bumble', 'deco', 2.0, 1.1, 1.3, (b) => {
  // a bumblebee as big as a football, carrying a pot of honey
  b.sph(0.4, 0xffd23f, 0, 0, 0, 1, 0.95, 1.25, { seg: 11 });
  for (const z of [-0.2, 0.14]) b.cyl(0.39 - Math.abs(z) * 0.2, 0.39 - Math.abs(z) * 0.2, 0.14, 0x24262c, 0, 0, z, PI / 2, 0, 0, { seg: 12 });
  b.sph(0.26, 0x24262c, 0, 0.04, 0.48, 1, 1, 0.9, { seg: 9 }).cone(0.07, 0.2, 0x24262c, 0, -0.02, -0.56, -PI / 2, 0, 0, { seg: 5 });
  for (const sx of [-1, 1]) { b.sph(0.08, 0xffffff, sx * 0.12, 0.1, 0.68, 1, 1.15, 0.6, { seg: 7 }).sph(0.04, 0x1b1f24, sx * 0.12, 0.09, 0.73, 1, 1.15, 0.6, { seg: 5 }).sph(0.05, 0xff8fb0, sx * 0.2, -0.04, 0.66, 1, 0.7, 0.4, { seg: 5 }); b.cyl(0.012, 0.012, 0.26, 0x24262c, sx * 0.08, 0.36, 0.5, 0.3, 0, sx * -0.3, { seg: 3 }).sph(0.035, 0x24262c, sx * 0.12, 0.48, 0.54, 1, 1, 1, { seg: 4 }); }
  b.tor(0.07, 0.014, 0xffffff, 0, -0.04, 0.7, 0.2, 0, PI, { arc: PI, seg: 6, tseg: 3 });
  b.sph(0.22, 0xe0a030, 0, -0.56, 0.05, 1, 0.92, 1, { seg: 8 }).cyl(0.15, 0.17, 0.08, 0xfff3d6, 0, -0.38, 0.05, 0, 0, 0, { seg: 8 });
  for (const sx of [-1, 1]) b.cyl(0.014, 0.014, 0.22, 0x24262c, sx * 0.12, -0.3, 0.05, 0, 0, sx * 0.3, { seg: 3 });
}, {
  wings: (b, sx) => { b.sph(0.36, 0xeaf6ff, sx * 0.3, 0.08, 0, 1.2, 0.08, 0.6, { seg: 8 }).sph(0.24, 0xd8ecfa, sx * 0.26, 0.04, -0.3, 1.1, 0.08, 0.55, { seg: 7 }); }, wingAt: [0.16, 0.3, 0],
});

// ---------- the Friendly Ghost World ----------
export const BOO = { white: 0xffffff, hem: 0xe2fff4, eye: 0x24263a, cheek: 0xffa8c0, purple: 0x6a4aa8, purpleL: 0x7a5ab8, purpleD: 0x4a3280, pumpkin: 0xff9a3c, pumpkinD: 0xf08424, stalk: 0x5a8a3a, glow: 0xffe27a, wisp: 0xbffff0, iron: 0x2a2a44 };
// A friendly ghost, facing +z: about 0.95 s high, more with a hat on. (x, y, z) is the bottom of its wavy hem. Options: ry; hat (1 a
// bobble hat, 2 a top hat, 3 a party hat, 4 a nightcap, 5 a bow) in colour hatC; scarf and bow (tie) are colours; wave lifts an arm;
// face 1 is singing and 2 is fast asleep; arms: false leaves the arms off.
export function ghostInto(b, x, y, z, s = 1, o = {}) {
  const W = BOO.white, hc = o.hatC ?? 0xe5383b, seg = o.seg || 12;
  b.at(x, y, z, o.ry || 0, () => {
    b.sph(0.3, W, 0, 0.62, 0, 1, 1, 1, { seg }).cyl(0.3, 0.35, 0.46, W, 0, 0.39, 0, 0, 0, 0, { seg });
    for (let i = 0; i < 7; i++) { const a = i * 0.898; b.sph(0.118, BOO.hem, Math.cos(a) * 0.245, 0.15, Math.sin(a) * 0.245, 1, 1.2, 1, { seg: seg > 12 ? 9 : 6 }); }
    if (o.arms !== false) {
      b.sph(0.1, W, -0.37, 0.42, 0.06, 0.9, 1.3, 0.9, { seg: 6 });
      if (o.wave) b.cap(0.08, 0.2, W, 0.42, 0.66, 0.04, 0, 0, -0.7, { seg: 6 }); else b.sph(0.1, W, 0.37, 0.42, 0.06, 0.9, 1.3, 0.9, { seg: 6 });
    }
    const f = o.face || 0;
    for (const sx of [-1, 1]) {
      if (f === 2) b.tor(0.05, 0.013, BOO.eye, sx * 0.115, 0.68, 0.276, 0, 0, PI, { arc: PI, seg: 6, tseg: 3 });
      else b.sph(0.055, BOO.eye, sx * 0.115, 0.67, 0.262, 1, 1.35, 0.5, { seg: 7 }).sph(0.02, 0xffffff, sx * 0.115 + 0.018, 0.7, 0.288, 1, 1, 0.5, { seg: 4 });
      b.sph(0.045, BOO.cheek, sx * 0.2, 0.56, 0.228, 1, 0.7, 0.4, { seg: 5 });
    }
    if (f === 1) b.sph(0.04, BOO.eye, 0, 0.535, 0.288, 1, 1.25, 0.4, { seg: 6 });
    else b.tor(0.05, 0.012, BOO.eye, 0, 0.57, 0.29, 0, 0, PI, { arc: PI, seg: 6, tseg: 3 });
    const h = o.hat || 0;
    if (h === 1) b.sph(0.27, hc, 0, 0.8, 0, 1, 0.75, 1, { seg: 10 }).tor(0.265, 0.045, 0xffffff, 0, 0.775, 0, PI / 2, 0, 0, { seg: 12, tseg: 5 }).sph(0.075, 0xffffff, 0, 1.03, 0, 1, 1, 1, { seg: 6 });
    else if (h === 2) b.cyl(0.3, 0.3, 0.035, BOO.purpleD, 0, 0.875, 0, 0, 0, 0, { seg: 12 }).cyl(0.18, 0.19, 0.28, BOO.purpleD, 0, 1.03, 0, 0, 0, 0, { seg: 12 }).cyl(0.195, 0.195, 0.07, hc, 0, 0.93, 0, 0, 0, 0, { seg: 12 });
    else if (h === 3) b.cone(0.15, 0.36, hc, 0, 1.05, 0, 0, 0, 0, { seg: 8 }).sph(0.05, 0xffd23f, 0, 1.24, 0, 1, 1, 1, { seg: 5 });
    else if (h === 4) b.cone(0.22, 0.44, hc, 0.07, 1.02, 0, 0, 0, -0.45, { seg: 8 }).tor(0.2, 0.04, 0xffffff, 0, 0.85, 0, PI / 2, 0, 0, { seg: 10, tseg: 4 }).sph(0.065, 0xffffff, 0.18, 1.2, 0, 1, 1, 1, { seg: 5 });
    else if (h === 5) { for (const sx of [-1, 1]) b.sph(0.09, hc, sx * 0.09, 0.94, 0.05, 1.2, 0.9, 0.6, { seg: 6 }); b.sph(0.045, hc, 0, 0.94, 0.08, 1, 1, 1, { seg: 5 }); }
    if (o.scarf != null) b.tor(0.31, 0.055, o.scarf, 0, 0.4, 0, PI / 2, 0, 0, { seg: 12, tseg: 5 }).box(0.11, 0.26, 0.05, o.scarf, 0.15, 0.27, 0.34, 0.1, 0, -0.1);
    if (o.bow != null) { for (const sx of [-1, 1]) b.cone(0.07, 0.13, o.bow, sx * 0.08, 0.43, 0.34, 0, 0, sx * PI / 2, { seg: 5 }); b.sph(0.035, o.bow, 0, 0.43, 0.345, 1, 1, 1, { seg: 5 }); }
  }, s);
}
// A pumpkin lantern with a big smile, lit from inside: 2 r across and about 1.7 r high, the face towards +z.
export function pumpkinInto(b, x, y, z, r = 0.3, ry = 0, lit = true) {
  b.at(x, y, z, ry, () => {
    b.sph(1, BOO.pumpkin, 0, 0.8, 0, 1, 0.8, 1, { seg: 10 });
    for (let i = 0; i < 3; i++) b.at(0, 0, 0, i * PI / 3 + 0.5, () => b.sph(1, BOO.pumpkinD, 0, 0.8, 0, 0.42, 0.83, 1.03, { seg: 8 }));
    b.cyl(0.08, 0.12, 0.28, BOO.stalk, 0.02, 1.68, 0, 0, 0, 0.2, { seg: 5 });
    if (lit) {
      for (const sx of [-1, 1]) b.sph(0.13, BOO.glow, sx * 0.32, 0.98, 0.9, 1, 1.25, 0.4, { seg: 6, glow: true, grad: 1 });
      b.tor(0.34, 0.06, BOO.glow, 0, 0.74, 0.93, 0, 0, PI, { arc: PI, seg: 8, tseg: 4, glow: true, grad: 1 });
    }
  }, r);
}
def('ghostNap', 'low', 1.5, 0.98, 1.3, (b) => {
  // a little ghost fast asleep in its own small bed, under a patchwork quilt, with a moon on the bedhead and a night light
  const P = BOO.purpleL, D = BOO.purpleD;
  b.box(1.24, 0.2, 1.1, P, 0, 0.26, 0).box(1.16, 0.16, 1.02, 0xffffff, 0, 0.42, 0);
  for (const sx of [-1, 1]) { b.cyl(0.06, 0.07, 0.86, D, sx * 0.62, 0.43, -0.5, 0, 0, 0, { seg: 7 }).sph(0.09, 0xffd23f, sx * 0.62, 0.89, -0.5, 1, 1, 1, { seg: 6 }).cyl(0.06, 0.07, 0.5, D, sx * 0.62, 0.25, 0.54, 0, 0, 0, { seg: 7 }).sph(0.08, 0xffd23f, sx * 0.62, 0.53, 0.54, 1, 1, 1, { seg: 6 }); }
  b.box(1.16, 0.42, 0.1, P, 0, 0.6, -0.5).cyl(0.3, 0.3, 0.1, P, 0, 0.74, -0.5, PI / 2, 0, 0, { seg: 12 }).box(1.16, 0.26, 0.09, P, 0, 0.32, 0.55);
  b.tor(0.11, 0.035, BOO.glow, 0.34, 0.68, -0.43, 0, 0, 2, { seg: 8, tseg: 4, arc: 3.6, glow: true, grad: 1 });
  // the quilt, patch by patch, over a small round tummy
  const Q = [0xff8fb0, 0x5ad0e0, 0xffe27a, 0x9ff0c8];
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) b.box(0.31, 0.1, 0.28, Q[(i + k * 3) % 4], -0.465 + i * 0.31, 0.51 + (i === 1 || i === 2 ? 0.09 : 0) + (k === 1 ? 0.03 : 0), -0.02 + k * 0.27, 0, 0, [0.3, 0.1, -0.1, -0.3][i]);
  b.sph(0.34, 0xeaf4ff, 0, 0.52, -0.28, 1.3, 0.4, 0.55, { seg: 9 });
  b.sph(0.26, 0xffffff, 0, 0.68, -0.18, 1.05, 0.98, 0.9, { seg: 11 }).cone(0.18, 0.34, 0x5ad0e0, 0.09, 0.93, -0.3, -0.2, 0, -0.8, { seg: 8 }).tor(0.17, 0.04, 0xffffff, 0.02, 0.86, -0.26, PI / 2 + 0.35, 0.2, 0, { seg: 10, tseg: 4 }).sph(0.065, 0xffffff, 0.27, 0.92, -0.24, 1, 1, 1, { seg: 5 });
  for (const sx of [-1, 1]) b.tor(0.05, 0.014, BOO.eye, sx * 0.1, 0.67, 0.045, 0, 0, PI, { arc: PI, seg: 6, tseg: 3 }).sph(0.04, BOO.cheek, sx * 0.17, 0.6, 0.02, 1, 0.7, 0.4, { seg: 5 }).sph(0.09, 0xffffff, sx * 0.3, 0.63, 0.02, 1.2, 0.8, 1, { seg: 6 });
});
def('pumpkinPals', 'low', 1.5, 0.85, 1.1, (b) => {
  // three pumpkin lanterns, all smiles
  pumpkinInto(b, -0.38, 0, -0.05, 0.42, 0.15); pumpkinInto(b, 0.4, 0, 0, 0.33, -0.2); pumpkinInto(b, 0.04, 0, 0.5, 0.2, 0.1);
});
def('ghostTea', 'low', 1.4, 0.95, 1.1, (b) => {
  // a table laid for tea, where the teapot pours all by itself
  b.cyl(0.52, 0.57, 0.42, 0xffffff, 0, 0.21, 0, 0, 0, 0, { seg: 12, grad: 0.88 }).cyl(0.54, 0.54, 0.04, BOO.cheek, 0, 0.44, 0, 0, 0, 0, { seg: 12 });
  b.sph(0.15, 0x5ad0e0, -0.1, 0.74, 0, 1, 0.9, 1, { seg: 9 }).cyl(0.03, 0.045, 0.2, 0x5ad0e0, 0.08, 0.76, 0, 0, 0, -0.9, { seg: 5 }).tor(0.08, 0.02, 0x5ad0e0, -0.27, 0.74, 0, 0, 0, 0, { seg: 7, tseg: 3 }).sph(0.04, 0xffd23f, -0.1, 0.89, 0, 1, 1, 1, { seg: 5 });
  b.cyl(0.012, 0.012, 0.26, 0xd8904a, 0.17, 0.66, 0, 0, 0, 0, { seg: 3 });
  for (const [x, z] of [[0.17, 0], [-0.26, 0.26]]) b.cyl(0.11, 0.11, 0.015, 0xffffff, x, 0.47, z, 0, 0, 0, { seg: 8 }).cyl(0.075, 0.055, 0.08, 0xffffff, x, 0.51, z, 0, 0, 0, { seg: 7 }).cyl(0.06, 0.06, 0.01, 0xd8904a, x, 0.55, z, 0, 0, 0, { seg: 6 });
  b.cyl(0.15, 0.15, 0.1, 0xff8fb0, 0.02, 0.51, -0.26, 0, 0, 0, { seg: 9 }).cyl(0.155, 0.155, 0.03, 0xffffff, 0.02, 0.57, -0.26, 0, 0, 0, { seg: 9 }).sph(0.035, 0xe5383b, 0.02, 0.61, -0.26, 1, 1, 1, { seg: 5 });
  ghostInto(b, 0.52, 0.05, 0.36, 0.42, { hat: 3, hatC: 0xffd23f, ry: -0.5 });
});
def('sheetBasket', 'low', 1.4, 0.98, 1.1, (b) => {
  // bath night: a small ghost in a tin tub, up to its cheeks in glowing bubbles, with a duck and a scrubbing brush
  const T = 0x6ab8d8, D = 0x3f86b0;
  b.cyl(0.64, 0.5, 0.42, T, 0, 0.27, 0, 0, 0, 0, { seg: 14, grad: 0.8 }).tor(0.64, 0.05, 0xd8f0fa, 0, 0.48, 0, PI / 2, 0, 0, { seg: 16, tseg: 5 }).cyl(0.59, 0.57, 0.05, D, 0, 0.18, 0, 0, 0, 0, { seg: 14 });
  for (const sx of [-1, 1]) b.tor(0.11, 0.03, 0xffd23f, sx * 0.66, 0.36, 0, 0, 0, 0, { seg: 8, tseg: 4 });
  for (let i = 0; i < 4; i++) b.sph(0.09, 0xffd23f, Math.cos(i * 1.57 + 0.78) * 0.4, 0.06, Math.sin(i * 1.57 + 0.78) * 0.4, 1, 0.9, 1, { seg: 6 });
  ghostInto(b, -0.08, 0.3, -0.06, 0.64, { wave: true, arms: true });
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.24 + (i % 4) * 0.09; b.sph(0.11 + (i % 3) * 0.035, i % 3 ? 0xffffff : BOO.wisp, Math.cos(a) * r, 0.5 + (i % 2) * 0.05, Math.sin(a) * r, 1, 0.85, 1, { seg: 6 }); }
  for (const [x, y, z, r] of [[-0.42, 0.78, 0.2, 0.07], [0.2, 0.92, -0.2, 0.05], [0.5, 0.74, -0.2, 0.06]]) b.sph(r, BOO.wisp, x, y, z, 1, 1, 1, { seg: 6, glow: true, grad: 0.9 });
  b.at(0.33, 0.6, 0.2, 0.5, () => { b.sph(0.12, 0xffd23f, 0, 0, 0, 0.9, 0.75, 1.3, { seg: 8 }).sph(0.085, 0xffd23f, 0, 0.13, 0.1, 1, 1, 1, { seg: 7 }).cone(0.045, 0.09, 0xff8a3c, 0, 0.12, 0.2, PI / 2, 0, 0, { seg: 5 }); for (const sx of [-1, 1]) b.sph(0.018, BOO.eye, sx * 0.045, 0.16, 0.165, 1, 1, 1, { seg: 4 }); });
});
def('booBooks', 'low', 1.4, 0.9, 1.0, (b) => {
  // a pile of bedtime stories, with a small ghost reading one by lantern light
  const cols = [BOO.purple, 0x5ad0e0, 0xff8fb0];
  for (let i = 0; i < 3; i++) b.box(0.9 - i * 0.08, 0.14, 0.66, cols[i], -0.12 + i * 0.03, 0.07 + i * 0.15, 0, 0, (i - 1) * 0.18, 0).box(0.84 - i * 0.08, 0.1, 0.7, 0xfff8e0, -0.12 + i * 0.03, 0.07 + i * 0.15, 0, 0, (i - 1) * 0.18, 0);
  ghostInto(b, -0.12, 0.4, -0.04, 0.46);
  for (const sx of [-1, 1]) b.box(0.15, 0.2, 0.02, 0xffd23f, -0.12 + sx * 0.07, 0.56, 0.17, -0.35, sx * -0.3, 0);
  b.cyl(0.09, 0.09, 0.04, BOO.iron, 0.52, 0.02, 0.2, 0, 0, 0, { seg: 6 }).box(0.13, 0.2, 0.13, BOO.glow, 0.52, 0.14, 0.2, 0, 0, 0, { glow: true, grad: 1 }).cone(0.12, 0.09, BOO.iron, 0.52, 0.285, 0.2, 0, PI / 4, 0, { seg: 4 }).tor(0.06, 0.012, BOO.iron, 0.52, 0.35, 0.2, 0, 0, 0, { seg: 7, tseg: 3 });
});
def('tallGhost', 'tall', 1.6, 2.75, 1.0, (b) => {
  // a very tall ghost in a top hat and bow tie, waving hello
  ghostInto(b, 0, 0.2, 0, 2.15, { hat: 2, hatC: BOO.cheek, bow: 0xe5383b, wave: true, seg: 16 });
  pumpkinInto(b, -0.62, 0, 0.5, 0.17, 0.3);
});
def('ghostStack', 'tall', 1.4, 2.7, 1.0, (b) => {
  // three ghosts standing on one another's heads
  ghostInto(b, 0, 0.05, 0, 1.0, { scarf: 0xe5383b });
  ghostInto(b, 0, 0.82, 0, 0.92, { bow: 0xffd23f, ry: 0.15 });
  ghostInto(b, 0, 1.54, 0, 0.84, { hat: 3, hatC: 0x5ad0e0, wave: true, face: 1, ry: -0.1 });
});
def('ghostClock', 'tall', 1.6, 2.85, 1.0, (b) => {
  // a fat, crooked grandfather clock with a smile on its face, and the ghost who lives inside it leaning out of the door to wave
  const P = BOO.purpleL, D = BOO.purpleD, L = 0x9a78dc;
  b.at(-0.1, 0, 0, 0, () => {
    b.box(1.14, 0.26, 0.76, D, 0, 0.13, 0).box(0.98, 0.1, 0.66, 0xffd23f, 0, 0.3, 0).box(0.86, 1.36, 0.56, P, 0.02, 0.98, 0, 0, 0, -0.03, { grad: 0.85 });
    b.box(1.08, 0.12, 0.72, D, 0.03, 1.68, 0, 0, 0, 0.03).box(0.98, 0.84, 0.64, L, 0.03, 2.12, 0, 0, 0, 0.03, { grad: 0.92 }).prism(1.24, 0.34, 0.8, D, 0.02, 2.54, 0, 0).sph(0.1, 0xffd23f, 0.02, 2.82, 0.0, 1, 1, 1, { seg: 7 });
    for (const sx of [-1, 1]) b.sph(0.09, 0xffd23f, 0.02 + sx * 0.54, 2.6, 0.26, 1, 1, 1, { seg: 6 });
    // the face: hands at ten past ten, and rosy cheeks
    b.cyl(0.36, 0.36, 0.05, 0xffd23f, 0.03, 2.12, 0.32, PI / 2, 0, 0, { seg: 16 }).cyl(0.31, 0.31, 0.05, 0xfff6d8, 0.03, 2.12, 0.345, PI / 2, 0, 0, { seg: 16 });
    for (const sx of [-1, 1]) b.sph(0.04, BOO.eye, 0.03 + sx * 0.12, 2.17, 0.375, 1, 1.4, 0.4, { seg: 6 }).sph(0.045, BOO.cheek, 0.03 + sx * 0.19, 2.06, 0.372, 1, 0.7, 0.3, { seg: 5 }).box(0.034, 0.2, 0.02, BOO.purple, 0.03 + sx * 0.075, 2.3, 0.38, 0, 0, sx * 0.95);
    b.tor(0.09, 0.02, BOO.eye, 0.03, 2.05, 0.375, 0, 0, PI, { arc: PI, seg: 7, tseg: 3 });
    // inside, with the door open
    b.box(0.6, 1.16, 0.06, 0x1f1440, 0.0, 0.98, 0.27).cyl(0.02, 0.02, 0.6, 0xffd23f, -0.2, 1.24, 0.32, 0, 0, 0.16, { seg: 4 }).sph(0.1, 0xffd23f, -0.25, 0.92, 0.33, 1, 1, 0.45, { seg: 8, glow: true, grad: 0.9 });
    b.box(0.07, 1.16, 0.56, L, 0.42, 0.98, 0.5, 0, 0.45, 0).sph(0.05, 0xffd23f, 0.6, 0.98, 0.74, 1, 1, 1, { seg: 5 });
  });
  ghostInto(b, 0.08, 0.46, 0.34, 0.86, { ry: 0.12, wave: true, hat: 5, hatC: 0xff8fb0 });
});
def('ghostLamp', 'tall', 1.5, 2.85, 1.2, (b) => {
  // a wobbly tower of pumpkin lanterns, every one of them smiling, and the small ghost who built it on the top
  pumpkinInto(b, 0, 0, 0, 0.64, 0.1); pumpkinInto(b, -0.05, 0.93, 0, 0.51, -0.18); pumpkinInto(b, 0.05, 1.67, 0, 0.4, 0.2);
  ghostInto(b, 0.02, 2.2, 0.02, 0.62, { scarf: 0x5ad0e0, wave: true });
  for (const [x, z, a] of [[-0.55, 0.42, 0.6], [0.56, 0.4, -0.5], [0.0, 0.62, 0]]) b.sph(0.13, 0x6fb84a, x, 0.05, z, 1.6, 0.25, 0.9, { seg: 6 }).tor(0.09, 0.018, BOO.stalk, x * 1.05, 0.1, z - 0.06, 0, a, 0, { seg: 7, tseg: 3 });
});
def('sheetLine', 'tall', 1.7, 2.85, 1.0, (b) => {
  // washing day: chunky striped posts, a spotty sheet, odd socks, and one ghost who has been pegged out by mistake
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i++) b.cyl(0.08, 0.08, 0.42, i % 2 ? 0xffffff : 0x3fb8b0, sx * 0.74, 0.34 + i * 0.42, -0.1, 0, 0, 0, { seg: 8 });
    b.sph(0.13, 0xffd23f, sx * 0.74, 2.74, -0.1, 1, 1, 1, { seg: 7 }).cyl(0.2, 0.26, 0.18, BOO.purpleD, sx * 0.74, 0.09, -0.1, 0, 0, 0, { seg: 9 });
  }
  b.cyl(0.022, 0.022, 1.44, 0xe8d8a0, 0, 2.56, -0.1, 0, 0, PI / 2, { seg: 4 });
  b.box(0.62, 1.72, 0.05, 0xffc0d8, -0.36, 1.68, -0.1, 0.03, 0, 0, { grad: 0.92 }).box(0.64, 0.14, 0.07, 0xffffff, -0.36, 0.9, -0.08);
  for (let i = 0; i < 6; i++) b.cyl(0.085, 0.085, 0.02, 0xffffff, -0.52 + (i % 2) * 0.32, 1.22 + (i >> 1) * 0.46 + (i % 2) * 0.2, -0.06, PI / 2, 0, 0, { seg: 8 });
  ghostInto(b, 0.32, 1.42, 0, 1.12, { bow: 0xe5383b });
  for (const x of [-0.6, -0.12, 0.16, 0.48]) b.box(0.07, 0.18, 0.1, 0xffd23f, x, 2.54, -0.08);
  ghostInto(b, 0.34, 0.03, 0.16, 0.86, { hat: 1, hatC: 0x5ad0e0, wave: true });
  b.cyl(0.32, 0.25, 0.32, 0xc8964a, -0.38, 0.16, 0.2, 0, 0, 0, { seg: 11, grad: 0.85 }).tor(0.32, 0.035, 0xe8b870, -0.38, 0.32, 0.2, PI / 2, 0, 0, { seg: 12, tseg: 4 }).sph(0.27, 0xffffff, -0.38, 0.34, 0.2, 1, 0.5, 1, { seg: 7 }).sph(0.14, 0x9ff0c8, -0.26, 0.42, 0.3, 1.2, 0.6, 1, { seg: 6 });
});
// The three who play peekaboo in the set piece. Each stands filling a lane, hands together and trying not to laugh.
[['peekGhostA', { hat: 1, hatC: 0xe5383b, scarf: 0xe5383b }], ['peekGhostB', { hat: 3, hatC: 0xffd23f, bow: 0x5ad0e0 }], ['peekGhostC', { hat: 5, hatC: 0xff8fb0, scarf: 0xff8fb0 }]].forEach(([n, o]) => def(n, 'tall', 1.7, 2.6, 1.3, (b) => {
  ghostInto(b, 0, 0.0, 0, 2.3, { ...o, arms: false, face: 1, seg: 14 });
  for (const sx of [-1, 1]) b.sph(0.21, 0xffffff, sx * 0.8, 1.02, 0.24, 0.9, 1.25, 0.95, { seg: 7 });
}));
def('rollPumpkin', 'low', 1.15, 1.0, 1.0, (b) => {
  // a big pumpkin lantern rolling down the lane, smiling all the way
  pumpkinInto(b, 0, -0.47, 0, 0.58);
}, { center: true });
def('wispBall', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the cheeky ghost drops: a glowing will-o'-the-wisp with a smile, rolling
  b.sph(0.42, BOO.wisp, 0, 0, 0, 1, 1, 1, { seg: 12, glow: true, grad: 0.8 }).cone(0.2, 0.3, 0xe6fff8, 0.05, 0.46, 0, 0, 0, -0.3, { seg: 6, glow: true, grad: 1 });
  for (const sx of [-1, 1]) b.sph(0.065, BOO.eye, sx * 0.15, 0.08, 0.385, 1, 1.3, 0.5, { seg: 6 }).sph(0.05, BOO.cheek, sx * 0.26, -0.04, 0.32, 1, 0.7, 0.5, { seg: 5 });
  b.tor(0.07, 0.016, BOO.eye, 0, -0.07, 0.41, 0, 0, PI, { arc: PI, seg: 6, tseg: 3 });
  for (let i = 0; i < 5; i++) b.sph(0.05, 0xffffff, Math.cos(i * 1.257) * 0.52, Math.sin(i * 1.257) * 0.52, -0.1, 1, 1, 1, { seg: 4, glow: true, grad: 1 });
}, { center: true });
def('ghostPup', 'low', 1.3, 0.95, 0.9, (b) => {
  // a ghost puppy scampering across with its favourite bone; it faces +x
  const W = BOO.white;
  b.sph(0.3, W, -0.05, 0.44, 0, 1.45, 0.95, 1, { seg: 10 });
  for (let i = 0; i < 6; i++) b.sph(0.1, BOO.hem, -0.4 + i * 0.15, 0.2, (i % 2 ? 0.14 : -0.14), 1, 1.2, 1, { seg: 5 });
  b.sph(0.24, W, 0.4, 0.66, 0, 1, 0.95, 1, { seg: 10 }).sph(0.13, W, 0.6, 0.6, 0, 1.2, 0.8, 0.9, { seg: 7 }).sph(0.045, BOO.eye, 0.75, 0.63, 0, 1, 1, 1, { seg: 5 });
  for (const sz of [-1, 1]) b.sph(0.11, 0xcfeee2, 0.34, 0.66, sz * 0.24, 0.7, 1.5, 0.4, { seg: 6 }).sph(0.04, BOO.eye, 0.57, 0.74, sz * 0.13, 0.6, 1.2, 1, { seg: 5 }).sph(0.04, BOO.cheek, 0.52, 0.6, sz * 0.19, 1, 0.7, 0.5, { seg: 5 });
  b.cone(0.08, 0.3, W, -0.54, 0.6, 0, 0, 0, 0.9, { seg: 5 });
  b.tor(0.2, 0.035, 0xe5383b, 0.25, 0.56, 0, 0, PI / 2, 0, { seg: 10, tseg: 4 }).sph(0.04, 0xffd23f, 0.3, 0.37, 0, 1, 1, 1, { seg: 5 });
  b.cyl(0.03, 0.03, 0.34, 0xfff3d6, 0.73, 0.54, 0, PI / 2, 0, 0, { seg: 5 });
  for (const sz of [-1, 1]) b.sph(0.05, 0xfff3d6, 0.73, 0.54, sz * 0.18, 1, 1, 1, { seg: 5 });
});
def('booFlyer', 'deco', 2.0, 1.2, 1.3, (b) => {
  // a cheeky ghost in flying goggles and a cape, with a will-o'-the-wisp ready to drop
  ghostInto(b, 0, -0.55, 0, 1.1, { arms: false });
  for (const sx of [-1, 1]) b.tor(0.085, 0.022, 0xc8964a, sx * 0.127, 0.19, 0.31, 0, 0, 0, { seg: 8, tseg: 4 });
  b.tor(0.335, 0.025, 0x7a4a2e, 0, 0.2, 0, PI / 2, 0, 0, { seg: 12, tseg: 3 });
  b.box(0.62, 0.72, 0.04, 0xe5383b, 0, -0.22, -0.42, 0.35, 0, 0).tor(0.36, 0.045, 0xe5383b, 0, -0.1, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 });
  b.sph(0.15, BOO.wisp, 0, -0.66, 0.1, 1, 1, 1, { seg: 7, glow: true, grad: 0.9 });
}, {
  wings: (b, sx) => { b.sph(0.3, 0xffffff, sx * 0.3, 0, 0, 1.3, 0.3, 0.6, { seg: 8 }).sph(0.13, BOO.hem, sx * 0.64, -0.02, 0, 1, 0.5, 0.8, { seg: 6 }); }, wingAt: [0.28, -0.05, 0],
});

// ---------- Ancient Greece ----------
export const GRK = { marble: 0xf6f2e8, marbleD: 0xdcd6c8, blue: 0x2f6fd8, blueD: 0x1f4fa8, terra: 0xd8703a, terraD: 0xb85a2a, black: 0x2a2420, gold: 0xf2c230, olive: 0x9ab878, oliveD: 0x7a9a5a, bark: 0x8a7a5a, wood: 0xb5814f, woodD: 0x8a5a3c };
// A marble column with its foot at (x, y, z): r is its radius and h its height. flutes: n draws n grooves down the shaft.
export function greekColInto(b, x, y, z, r, h, o = {}) {
  const c = o.c ?? GRK.marble, seg = o.seg || 10;
  b.cyl(r * 1.3, r * 1.4, h * 0.05, GRK.marbleD, x, y + h * 0.025, z, 0, 0, 0, { seg }).cyl(r * 0.88, r * 0.96, h * 0.86, c, x, y + h * 0.48, z, 0, 0, 0, { seg, grad: 0.9 });
  b.cyl(r * 1.25, r * 0.9, h * 0.05, c, x, y + h * 0.935, z, 0, 0, 0, { seg }).box(r * 2.7, h * 0.04, r * 2.7, GRK.marbleD, x, y + h * 0.98, z);
  if (o.flutes) for (let i = 0; i < o.flutes; i++) { const a = i * 6.283 / o.flutes; b.box(r * 0.1, h * 0.84, r * 0.1, GRK.marbleD, x + Math.cos(a) * r * 0.94, y + h * 0.48, z + Math.sin(a) * r * 0.94, 0, -a, 0); }
}
// A painted jar with two handles, about h high: one colour for the clay and another for the band round its middle.
export function amphoraInto(b, x, y, z, h = 1, c = GRK.terra, band = GRK.black) {
  b.at(x, y, z, 0, () => {
    b.cyl(0.12, 0.16, 0.06, c, 0, 0.03, 0, 0, 0, 0, { seg: 8 }).sph(0.3, c, 0, 0.42, 0, 1, 1.25, 1, { seg: 10 }).cyl(0.312, 0.312, 0.13, band, 0, 0.46, 0, 0, 0, 0, { seg: 10 });
    b.cyl(0.1, 0.16, 0.26, c, 0, 0.84, 0, 0, 0, 0, { seg: 8 }).cyl(0.16, 0.11, 0.06, band, 0, 0.98, 0, 0, 0, 0, { seg: 8 });
    for (const sx of [-1, 1]) b.tor(0.13, 0.025, c, sx * 0.2, 0.8, 0, 0, 0, 0, { seg: 7, tseg: 3 });
    for (let i = 0; i < 8; i++) b.sph(0.03, c, Math.cos(i * 0.785) * 0.315, 0.46, Math.sin(i * 0.785) * 0.315, 1, 1, 1, { seg: 4 });
  }, h);
}
// An olive tree, about 3 s high: a twisted trunk and a cloud of silvery leaves.
export function oliveInto(b, x, y, z, s = 1, a0 = 0) {
  b.at(x, y, z, a0, () => {
    b.cyl(0.14, 0.24, 0.9, GRK.bark, 0.05, 0.45, 0, 0, 0, -0.14, { seg: 6 }).cyl(0.1, 0.15, 0.8, GRK.bark, 0.02, 1.2, 0, 0, 0, 0.3, { seg: 6 }).cyl(0.07, 0.1, 0.7, GRK.bark, 0.2, 1.4, 0.1, 0.3, 0, -0.6, { seg: 5 });
    for (const [px, py, pz, r] of [[0, 2.2, 0, 0.85], [-0.6, 1.9, 0.2, 0.6], [0.65, 1.95, -0.1, 0.62], [0.1, 2.75, -0.1, 0.5]]) b.add(new THREE.IcosahedronGeometry(1, 1), py > 2.1 ? GRK.olive : GRK.oliveD, px, py, pz, 0, px * 3, 0, r, r * 0.72, r, { grad: 0.75 });
    for (let i = 0; i < 7; i++) b.sph(0.045, i % 2 ? 0x3a3a2a : 0x6a7a3a, Math.cos(i * 2.4) * 0.75, 1.75 + (i % 3) * 0.2, Math.sin(i * 2.4) * 0.7, 1, 1.3, 1, { seg: 4 });
  }, s);
}
// A wise little owl, about s high, facing +z.
export function owlInto(b, x, y, z, s = 1, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.sph(0.36, 0x9a7a5a, 0, 0.4, 0, 1, 1.1, 0.9, { seg: 9 }).sph(0.26, 0xe8d8b8, 0, 0.34, 0.14, 1, 1.1, 0.7, { seg: 8 }).sph(0.3, 0x9a7a5a, 0, 0.78, 0, 1.05, 0.85, 0.9, { seg: 9 });
    for (const sx of [-1, 1]) {
      b.sph(0.11, 0xffffff, sx * 0.12, 0.8, 0.22, 1, 1, 0.5, { seg: 7 }).sph(0.06, GRK.gold, sx * 0.12, 0.8, 0.26, 1, 1, 0.5, { seg: 6 }).sph(0.032, 0x1b1f24, sx * 0.12, 0.8, 0.285, 1, 1, 0.5, { seg: 5 });
      b.cone(0.07, 0.16, 0x7a5a3c, sx * 0.2, 1.02, 0, 0, 0, sx * -0.3, { seg: 5 }).sph(0.14, 0x7a5a3c, sx * 0.34, 0.42, 0, 0.5, 1.5, 1, { seg: 6 }).sph(0.06, 0xffb347, sx * 0.12, 0.03, 0.1, 1, 0.5, 1.4, { seg: 5 });
    }
    b.cone(0.045, 0.1, 0xffb347, 0, 0.71, 0.28, PI, 0, 0, { seg: 5 });
  }, s);
}
def('amphorae', 'low', 1.5, 0.98, 1.1, (b) => {
  // three fat painted jars, one with an octopus on it and one lying down with its olives spilling out, and a sparrow
  amphoraInto(b, -0.42, 0, -0.12, 0.96, 0xe0793c, 0x2f6fd8); amphoraInto(b, 0.12, 0, -0.26, 0.86, 0xfff0d8, 0xe5583a);
  b.at(-0.42, 0.62, 0.17, 0, () => { b.sph(0.08, 0xfff3d6, 0, 0, 0, 1, 1.1, 0.4, { seg: 7 }); for (let i = 0; i < 5; i++) b.cap(0.018, 0.09, 0xfff3d6, -0.08 + i * 0.04, -0.11, 0.0, 0, 0, (i - 2) * -0.35, { seg: 4 }); for (const s of [-1, 1]) b.sph(0.016, 0x2a2420, s * 0.03, 0.01, 0.035, 1, 1, 0.5, { seg: 4 }); });
  b.at(0.48, 0.27, 0.14, -0.35, () => {
    b.sph(0.27, 0x3f7fd0, 0, 0, -0.1, 1, 1, 1.3, { seg: 11 }).cyl(0.272, 0.272, 0.1, 0xfff3d6, 0, 0, -0.1, PI / 2, 0, 0, { seg: 11 }).cyl(0.13, 0.19, 0.2, 0x3f7fd0, 0, 0, 0.28, PI / 2, 0, 0, { seg: 9 }).tor(0.14, 0.035, 0xfff3d6, 0, 0, 0.38, 0, 0, 0, { seg: 10, tseg: 4 }).cyl(0.12, 0.12, 0.02, 0x2a2420, 0, 0, 0.385, PI / 2, 0, 0, { seg: 9 });
  });
  for (let i = 0; i < 9; i++) b.sph(0.06, i % 3 ? 0x8aa83a : 0x3f4a2a, 0.5 + Math.sin(i * 2.1) * 0.17 + (i % 2) * 0.05, 0.055 + (i === 4 ? 0.09 : 0), 0.52 + (i % 4) * 0.07, 1, 0.95, 1.2, { seg: 5 });
});
def('laurelPrize', 'low', 1.6, 1.0, 1.1, (b) => {
  // the winners' steps, one, two and three, with a golden cup in a crown of leaves on the top one
  const st = [[0, 0.52, GRK.marble, GRK.blue], [-0.52, 0.36, 0xe8e2d4, 0xe5583a], [0.52, 0.26, 0xe8e2d4, 0x5fa84a]];
  st.forEach(([x, h, c, k], i) => {
    b.box(0.5, h, 0.8, c, x, h / 2, 0, 0, 0, 0, { grad: 0.92 }).box(0.53, 0.07, 0.86, k, x, h, 0);
    for (let q = 0; q < (i === 1 ? 2 : i === 2 ? 3 : 1); q++) b.box(0.05, 0.16, 0.03, k, x + (q - (i === 1 ? 0.5 : i === 2 ? 1 : 0)) * 0.1, h * 0.5, 0.41);
  });
  b.cyl(0.13, 0.16, 0.06, GRK.gold, 0, 0.585, 0, 0, 0, 0, { seg: 9 }).cyl(0.05, 0.07, 0.08, GRK.gold, 0, 0.65, 0, 0, 0, 0, { seg: 7 }).cyl(0.2, 0.08, 0.24, GRK.gold, 0, 0.8, 0, 0, 0, 0, { seg: 11 }).cyl(0.21, 0.21, 0.04, 0xffe680, 0, 0.93, 0, 0, 0, 0, { seg: 11 });
  for (const sx of [-1, 1]) b.tor(0.085, 0.024, GRK.gold, sx * 0.22, 0.82, 0, 0, 0, 0, { seg: 8, tseg: 4 });
  for (let i = 0; i < 12; i++) { const a = -0.9 + i * 0.345 + (i > 5 ? 0.0 : 0); b.sph(0.075, i % 2 ? 0x8fc06a : 0x6a9a4a, Math.cos(a - 0.2) * 0.3, 0.6 + 0.02 * (i % 2), 0.1 + Math.sin(a - 0.2) * 0.26, 0.6, 0.5, 1.2, { seg: 5 }); }
  b.cyl(0.13, 0.13, 0.04, 0xd8dde8, -0.52, 0.42, 0.06, 0, 0, 0, { seg: 10 }).cyl(0.13, 0.13, 0.04, 0xd8904a, 0.52, 0.32, 0.06, 0, 0, 0, { seg: 10 });
});
def('lyreScrolls', 'low', 1.4, 1.0, 1.0, (b) => {
  // a big golden lyre with curly arms, and a basket of songs to play on it
  b.box(0.86, 0.12, 0.6, GRK.blue, -0.2, 0.06, 0).box(0.76, 0.06, 0.5, 0xffffff, -0.2, 0.14, 0);
  b.sph(0.25, 0xb8703c, -0.2, 0.38, 0, 1.15, 0.85, 0.6, { seg: 10 }).sph(0.2, 0xe0a860, -0.2, 0.38, 0.06, 1.1, 0.8, 0.5, { seg: 9 });
  for (const sx of [-1, 1]) b.cap(0.05, 0.36, GRK.gold, -0.2 + sx * 0.3, 0.66, 0, 0, 0, sx * -0.16, { seg: 7 }).tor(0.075, 0.032, GRK.gold, -0.2 + sx * 0.4, 0.89, 0, 0, 0, 0, { seg: 9, tseg: 4 });
  b.cyl(0.04, 0.04, 0.74, GRK.gold, -0.2, 0.84, 0, 0, 0, PI / 2, { seg: 7 }); for (const sx of [-1, 1]) b.sph(0.055, 0xe5383b, -0.2 + sx * 0.36, 0.84, 0, 1, 1, 1, { seg: 5 });
  for (let i = 0; i < 5; i++) b.cyl(0.011, 0.011, 0.44, 0xffffff, -0.36 + i * 0.08, 0.64, 0.05, 0, 0, 0, { seg: 3 });
  b.cyl(0.24, 0.19, 0.34, GRK.wood, 0.46, 0.17, 0.08, 0, 0, 0, { seg: 10, grad: 0.85 }).tor(0.24, 0.035, GRK.woodD, 0.46, 0.34, 0.08, PI / 2, 0, 0, { seg: 11, tseg: 4 });
  for (const [x, z, rx, rz, h] of [[0.38, 0.0, -0.12, 0.16, 0.6], [0.54, 0.02, -0.1, -0.2, 0.52], [0.46, 0.16, 0.16, 0, 0.56]]) b.cyl(0.075, 0.075, h, 0xfff3d6, x, 0.48, z, rx, 0, rz, { seg: 8 }).cyl(0.08, 0.08, 0.06, 0xe5583a, x, 0.52, z, rx, 0, rz, { seg: 8 });
});
def('oliveBaskets', 'low', 1.5, 0.95, 1.1, (b) => {
  // a picnic in a sunny spot: a check cloth, a basket of olives, bread and grapes, and a round blue jug
  b.box(1.5, 0.05, 1.0, 0xffffff, 0, 0.03, 0.02); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) if ((i + k) % 2 === 0) b.box(0.3, 0.02, 0.33, GRK.blue, -0.6 + i * 0.3, 0.06, -0.31 + k * 0.33);
  b.cyl(0.36, 0.27, 0.42, 0xd89a58, -0.3, 0.26, -0.12, 0, 0, 0, { seg: 12, grad: 0.82 }).tor(0.36, 0.045, 0xa86a34, -0.3, 0.47, -0.12, PI / 2, 0, 0, { seg: 12, tseg: 4 }).tor(0.32, 0.035, 0xa86a34, -0.3, 0.24, -0.12, PI / 2, 0, 0, { seg: 12, tseg: 4 }).tor(0.34, 0.03, 0xa86a34, -0.3, 0.5, -0.12, 0, 0, 0, { arc: PI, seg: 12, tseg: 4 });
  for (let i = 0; i < 10; i++) b.sph(0.095, i % 3 ? 0x9ab83a : 0x4a5a2a, -0.3 + Math.cos(i * 0.9) * (i < 7 ? 0.22 : 0.08), 0.5 + (i > 6 ? 0.1 : 0), -0.12 + Math.sin(i * 0.9) * (i < 7 ? 0.22 : 0.08), 1, 1.2, 1, { seg: 6 });
  b.sph(0.22, 0x3f8fd8, 0.38, 0.28, -0.16, 1, 1, 1, { seg: 10 }).cyl(0.222, 0.222, 0.07, 0xffffff, 0.38, 0.29, -0.16, 0, 0, 0, { seg: 10 }).cyl(0.1, 0.12, 0.22, 0x3f8fd8, 0.38, 0.55, -0.16, 0, 0, 0, { seg: 8 }).cyl(0.13, 0.1, 0.06, 0xffffff, 0.38, 0.67, -0.16, 0, 0, 0, { seg: 8 }).tor(0.12, 0.03, 0x3f8fd8, 0.58, 0.46, -0.16, 0, 0, 0, { seg: 8, tseg: 4 });
  b.sph(0.18, 0xd89a4a, 0.1, 0.14, 0.32, 1.3, 0.65, 0.9, { seg: 8 }); for (let i = 0; i < 3; i++) b.box(0.03, 0.02, 0.18, 0xf6d898, 0.0 + i * 0.1, 0.255, 0.32, 0, 0.3, 0);
  for (let i = 0; i < 8; i++) b.sph(0.06, i % 2 ? 0x8a4fb0 : 0x6a3a94, 0.52 + (i % 3) * 0.08 - (i > 5 ? -0.04 : 0), 0.1 + (i > 5 ? 0.08 : 0), 0.3 + Math.floor(i % 6 / 3) * 0.09, 1, 1, 1, { seg: 5 });
});
def('colDrums', 'low', 1.5, 0.92, 1.1, (b) => {
  // a column that fell over long ago, and the tortoise who sunbathes on it
  b.cyl(0.36, 0.36, 0.6, GRK.marble, -0.36, 0.36, 0, 0, 0.12, PI / 2, { seg: 12 }).cyl(0.36, 0.36, 0.5, GRK.marble, 0.3, 0.36, 0.1, 0, -0.2, PI / 2, { seg: 12 });
  for (const x of [-0.62, -0.1, 0.08, 0.52]) b.tor(0.36, 0.02, GRK.marbleD, x, 0.36, x > 0 ? 0.1 : 0, 0, PI / 2 + (x > 0 ? -0.2 : 0.12), 0, { seg: 12, tseg: 3 });
  b.box(0.5, 0.12, 0.5, GRK.marbleD, 0.45, 0.06, 0.52, 0, 0.5, 0);
  b.sph(0.17, 0x6a8a4a, -0.3, 0.74, 0, 1.15, 0.7, 1, { seg: 8 }).sph(0.07, 0x9ab868, -0.08, 0.76, 0, 1, 1, 1, { seg: 6 }).sph(0.018, 0x1b1f24, -0.03, 0.78, 0.04, 1, 1, 1, { seg: 4 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.sph(0.05, 0x9ab868, -0.3 + sx * 0.13, 0.7, sz * 0.14, 1, 0.7, 1, { seg: 4 });
});
def('owlColumn', 'tall', 1.5, 2.85, 1.1, (b) => {
  // a column with curly shoulders, ivy winding up it, and a wise owl with an open book on the top
  b.box(1.16, 0.18, 1.0, GRK.marbleD, 0, 0.09, 0).box(0.96, 0.14, 0.86, GRK.marble, 0, 0.24, 0);
  greekColInto(b, 0, 0.3, 0, 0.33, 1.62, { flutes: 9, seg: 12 });
  b.box(1.04, 0.14, 0.66, GRK.marble, 0, 1.96, 0); for (const sx of [-1, 1]) b.cyl(0.17, 0.17, 0.62, GRK.marble, sx * 0.44, 1.83, 0, PI / 2, 0, 0, { seg: 10 }).cyl(0.1, 0.1, 0.66, GRK.gold, sx * 0.44, 1.83, 0, PI / 2, 0, 0, { seg: 8 });
  for (let i = 0; i < 13; i++) { const a = i * 0.62 - 0.8, y = 0.36 + i * 0.105; b.sph(0.1, i % 3 ? 0x5fa84a : 0x86c860, Math.sin(a) * 0.35, y, Math.cos(a) * 0.35, 1, 0.8, 0.6, { seg: 5 }); }
  owlInto(b, 0, 2.03, -0.02, 0.7);
  for (const sx of [-1, 1]) b.box(0.24, 0.03, 0.3, 0xffffff, sx * 0.115, 2.1, 0.31, 0.5, 0, sx * 0.16).box(0.26, 0.03, 0.32, 0xe5583a, sx * 0.118, 2.08, 0.315, 0.5, 0, sx * 0.16);
});
def('heroStatue', 'tall', 1.6, 2.9, 1.1, (b) => {
  // a champion in marble, chest out and one arm up with the torch, in a gold crown of leaves and a blue cloak
  const M = 0xfbf8f0, D = GRK.marbleD, G = GRK.gold;
  b.box(1.16, 0.18, 0.96, D, 0, 0.09, 0).box(1.0, 0.42, 0.82, GRK.blue, 0, 0.38, 0, 0, 0, 0, { grad: 0.9 }).box(1.1, 0.1, 0.92, M, 0, 0.62, 0); for (let i = 0; i < 3; i++) b.add(new THREE.OctahedronGeometry(0.1, 0), G, -0.3 + i * 0.3, 0.38, 0.42);
  for (const sx of [-1, 1]) b.cyl(0.12, 0.1, 0.42, M, sx * 0.16, 0.86, 0, 0, 0, 0, { seg: 8 }).sph(0.12, G, sx * 0.16, 0.71, 0.06, 0.9, 0.5, 1.4, { seg: 7 });
  b.cyl(0.25, 0.36, 0.46, M, 0, 1.16, 0, 0, 0, 0, { seg: 12, grad: 0.88 }); for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35; b.at(0, 1.13, 0, a, () => b.box(0.05, 0.4, 0.04, D, 0, 0, 0.31, -0.23, 0, 0)); }
  b.cyl(0.26, 0.26, 0.1, G, 0, 1.42, 0, 0, 0, 0, { seg: 12 }).sph(0.31, M, 0, 1.64, 0, 1.12, 0.9, 0.86, { seg: 11 }).box(0.6, 1.1, 0.08, GRK.blue, 0, 1.3, -0.32, 0.16, 0, 0);
  b.sph(0.26, M, 0, 2.08, 0.02, 1, 1.02, 1, { seg: 12 }).sph(0.27, 0xe8d8b0, 0, 2.15, -0.04, 1, 0.9, 0.98, { seg: 10 });
  for (let i = 0; i < 9; i++) { const a = -1.7 + i * 0.425; b.sph(0.07, G, Math.sin(a) * 0.27, 2.22, Math.cos(a) * 0.25, 0.9, 1.2, 0.6, { seg: 5 }); }
  for (const sx of [-1, 1]) b.sph(0.036, 0x2a3040, sx * 0.09, 2.09, 0.255, 1, 1.35, 0.5, { seg: 6 }).sph(0.04, 0xffb8a0, sx * 0.16, 2.01, 0.215, 1, 0.7, 0.4, { seg: 5 });
  b.tor(0.06, 0.016, 0x2a3040, 0, 2.02, 0.265, 0, 0, PI, { arc: PI, seg: 7, tseg: 3 });
  b.cap(0.085, 0.42, M, 0.44, 1.98, 0, 0, 0, -0.45, { seg: 7 }).cone(0.12, 0.34, G, 0.58, 2.42, 0.02, PI, 0, 0, { seg: 8 }).sph(0.13, 0xffa030, 0.58, 2.64, 0.02, 1, 1.5, 1, { seg: 7, glow: true, grad: 0.8 }).sph(0.075, 0xffe680, 0.58, 2.62, 0.08, 1, 1.4, 1, { seg: 6, glow: true, grad: 1 });
  b.cap(0.085, 0.3, M, -0.42, 1.52, 0.08, 0.3, 0, -0.4, { seg: 7 }).cyl(0.34, 0.34, 0.07, G, -0.46, 1.28, 0.28, PI / 2, 0, 0, { seg: 14 }).cyl(0.29, 0.29, 0.09, GRK.blue, -0.46, 1.28, 0.285, PI / 2, 0, 0, { seg: 13 }).cyl(0.1, 0.1, 0.12, 0xffffff, -0.46, 1.28, 0.285, PI / 2, 0, 0, { seg: 8 });
});
def('templeFront', 'tall', 1.6, 2.8, 1.0, (b) => {
  // a little temple, with a jar of something precious inside
  b.box(1.6, 0.12, 0.9, GRK.marbleD, 0, 0.06, 0).box(1.4, 0.12, 0.75, GRK.marble, 0, 0.18, 0);
  for (const sx of [-1, 1]) greekColInto(b, sx * 0.55, 0.24, 0, 0.14, 1.8, { flutes: 8, seg: 8 });
  b.box(1.5, 0.22, 0.5, GRK.marble, 0, 2.15, 0);
  for (let i = 0; i < 6; i++) b.box(0.1, 0.16, 0.02, GRK.blue, -0.6 + i * 0.24, 2.15, 0.26);
  b.prism(1.6, 0.45, 0.5, GRK.marble, 0, 2.26, 0, 0).cyl(0.11, 0.11, 0.03, GRK.gold, 0, 2.42, 0.26, PI / 2, 0, 0, { seg: 9 });
  for (const sx of [-1, 0, 1]) b.sph(0.07, GRK.gold, sx * 0.78, sx ? 2.33 : 2.76, 0, 1, 1.3, 1, { seg: 5 });
  b.box(0.5, 0.3, 0.4, GRK.marbleD, 0, 0.39, 0); amphoraInto(b, 0, 0.54, 0, 1.15, GRK.terra, GRK.black);
});
def('oliveTree', 'tall', 1.6, 2.9, 1.6, (b) => {
  // an old olive tree in a ring of white stones
  oliveInto(b, 0, 0, 0, 0.95, 0.4);
  for (let i = 0; i < 7; i++) b.sph(0.12, i % 2 ? GRK.marble : GRK.marbleD, Math.cos(i * 0.9) * 0.55, 0.06, Math.sin(i * 0.9) * 0.55, 1, 0.7, 1, { seg: 5 });
});
def('greekVase', 'tall', 1.6, 2.85, 1.3, (b) => {
  // an enormous vase on a stand, painted all round with a wave, a key pattern and leaping dolphins
  const C = 0xe8853c, K = 0x2a3350, W = 0xfff3d6;
  b.box(1.1, 0.2, 1.0, GRK.marbleD, 0, 0.1, 0).box(0.9, 0.16, 0.84, GRK.marble, 0, 0.28, 0).cyl(0.3, 0.42, 0.16, K, 0, 0.43, 0, 0, 0, 0, { seg: 12 });
  b.cyl(0.7, 0.3, 0.72, C, 0, 0.86, 0, 0, 0, 0, { seg: 16, grad: 0.8 }).cyl(0.74, 0.7, 0.5, W, 0, 1.46, 0, 0, 0, 0, { seg: 16 }).cyl(0.42, 0.74, 0.42, C, 0, 1.92, 0, 0, 0, 0, { seg: 16 }).cyl(0.3, 0.38, 0.36, K, 0, 2.3, 0, 0, 0, 0, { seg: 12 }).cyl(0.46, 0.32, 0.16, C, 0, 2.54, 0, 0, 0, 0, { seg: 14 }).cyl(0.47, 0.47, 0.07, K, 0, 2.63, 0, 0, 0, 0, { seg: 14 });
  for (const y of [1.2, 1.72]) b.cyl(0.76, 0.755, 0.07, K, 0, y, 0, 0, 0, 0, { seg: 16 });
  for (const sx of [-1, 1]) b.tor(0.3, 0.06, K, sx * 0.5, 2.2, 0, 0, 0, 0, { seg: 12, tseg: 5 });
  // three dolphins round the front, and rays at the foot
  for (const a of [-0.95, 0, 0.95]) b.at(Math.sin(a) * 0.735, 1.46, Math.cos(a) * 0.735, a, () => { b.sph(0.12, 0x2f7fd8, 0, 0.02, 0, 1.5, 0.75, 0.3, { seg: 8 }).cone(0.07, 0.12, 0x2f7fd8, -0.21, -0.03, 0.0, 0, 0, 1.2, { seg: 4 }).cone(0.05, 0.11, 0x2f7fd8, 0.01, 0.12, 0.0, 0, 0, 0.4, { seg: 4 }).sph(0.018, 0xffffff, 0.12, 0.05, 0.03, 1, 1, 0.5, { seg: 4 }); });
  for (let i = 0; i < 11; i++) { const a = i * 0.571; b.at(0, 0.84, 0, a, () => b.box(0.14, 0.44, 0.03, i % 2 ? K : W, 0, 0, 0.49, 0.5, 0, 0)); }
  for (let i = 0; i < 6; i++) b.sph(0.13, [0xff8fb0, 0xffffff, 0xffd23f][i % 3], Math.cos(i * 1.05) * 0.24, 2.72, Math.sin(i * 1.05) * 0.24, 1, 0.8, 1, { seg: 6 });
});
// For the great race: a hurdle, the tortoise (he runs away from us, looking back over his shell), the hare having forty winks and the finish.
def('raceHurdle', 'low', 1.9, 0.82, 0.6, (b) => {
  for (const sx of [-1, 1]) b.box(0.13, 0.7, 0.13, 0xffffff, sx * 0.8, 0.37, 0).box(0.18, 0.09, 0.6, GRK.blue, sx * 0.8, 0.05, 0.06).sph(0.09, GRK.gold, sx * 0.8, 0.78, 0, 1, 1, 1, { seg: 7 });
  for (let i = 0; i < 6; i++) b.box(0.28, 0.24, 0.1, i % 2 ? 0xffffff : GRK.blue, -0.7 + i * 0.28, 0.6, 0);
  b.sph(0.1, 0x86c860, 0, 0.5, 0.06, 2.2, 0.5, 0.6, { seg: 6 });
});
def('raceTortoise', 'tall', 1.9, 2.7, 3.2, (b) => {
  const S = 0x5f9a44, L = 0x8fc45a, K = 0xb8d880, D = 0x3f7434;
  b.sph(0.9, S, 0, 1.04, 0, 1, 0.92, 1.35, { seg: 14, grad: 0.75 }).cyl(0.98, 0.92, 0.2, 0xe8c060, 0, 0.8, 0, 0, 0, 0, { seg: 14 });
  b.add(new THREE.CylinderGeometry(0.93, 0.98, 0.2, 14), 0xe8c060, 0, 0.8, 0, 0, 0, 0, 1, 1, 1.36);
  // the plates of the shell
  for (const [th, ph, r] of [[0, 0, 0.36], [0, 0.75, 0.32], [PI, 0.75, 0.32], [1.2, 0.72, 0.3], [-1.2, 0.72, 0.3], [2.0, 0.78, 0.3], [-2.0, 0.78, 0.3], [0.62, 1.2, 0.26], [-0.62, 1.2, 0.26]]) { const x = Math.sin(ph) * Math.sin(th), y = Math.cos(ph), z = Math.sin(ph) * Math.cos(th); b.sph(r, L, x * 0.8, 1.04 + y * 0.74, z * 1.08, 1, 0.45 + (1 - y) * 0.45, 1, { seg: 7 }).sph(r * 0.62, D, x * 0.87, 1.04 + y * 0.83, z * 1.17, 1, 0.4 + (1 - y) * 0.5, 1, { seg: 6 }); }
  // his number, on the back
  b.box(0.76, 0.56, 0.07, 0xffffff, 0, 1.22, 1.26, -0.5, 0, 0).box(0.1, 0.36, 0.04, 0xe5383b, 0.02, 1.24, 1.31, -0.5, 0, 0).box(0.26, 0.08, 0.04, 0xe5383b, 0.02, 1.1, 1.38, -0.5, 0, 0).box(0.1, 0.08, 0.04, 0xe5383b, -0.05, 1.36, 1.24, -0.5, 0, 0.5);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.24, 0.28, 0.6, K, sx * 0.62, 0.42, sz * 0.72, sz * 0.2 * sx, 0, 0, { seg: 9 }).sph(0.3, 0xffffff, sx * 0.62, 0.15, sz * 0.72 + sx * sz * -0.06, 1, 0.5, 1.15, { seg: 8 }).sph(0.29, 0xe5383b, sx * 0.62, 0.22, sz * 0.72 + sx * sz * -0.06, 0.95, 0.45, 1.05, { seg: 8 });
  b.cone(0.12, 0.36, K, 0, 0.72, 1.36, 1.9, 0, 0, { seg: 6 });
  // the neck comes up at the front, and he is looking back with a big smile and a headband on
  b.cyl(0.2, 0.28, 1.1, K, 0, 1.6, -1.2, -0.22, 0, 0, { seg: 9 });
  b.at(0.0, 2.14, -1.28, 0.35, () => {
    b.sph(0.4, K, 0, 0.08, 0.04, 1, 0.92, 1.05, { seg: 12 }).sph(0.26, 0xcfe89a, 0, -0.03, 0.27, 1.1, 0.72, 0.8, { seg: 9 }).cyl(0.405, 0.4, 0.11, 0xe5383b, 0, 0.26, 0.02, -0.06, 0, 0, { seg: 13 }).cyl(0.409, 0.404, 0.035, 0xffffff, 0, 0.26, 0.02, -0.06, 0, 0, { seg: 13 });
    for (const sx of [-1, 1]) b.sph(0.1, 0xffffff, sx * 0.17, 0.12, 0.35, 1, 1.15, 0.6, { seg: 8 }).sph(0.055, 0x1b1f24, sx * 0.16, 0.12, 0.41, 1, 1.2, 0.5, { seg: 6 }).sph(0.07, 0xffa8a0, sx * 0.29, -0.03, 0.29, 1, 0.7, 0.5, { seg: 5 });
    b.tor(0.13, 0.024, D, 0, -0.02, 0.475, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
  });
});
def('raceHare', 'low', 1.7, 0.95, 1.2, (b) => {
  const F = 0xc89058, L = 0xf6e0c0;
  // flat out on a stripy cushion, so sure of winning
  b.sph(0.6, 0xff8fb0, 0, 0.12, 0, 1.3, 0.3, 0.85, { seg: 12 }); for (const x of [-0.45, 0, 0.45]) b.sph(0.6, 0xffffff, x, 0.125, 0, 0.12, 0.305, 0.85, { seg: 8 });
  b.sph(0.32, F, 0.12, 0.44, 0, 1.5, 0.85, 1, { seg: 11 }).sph(0.27, L, 0.12, 0.5, 0.07, 1.35, 0.85, 0.95, { seg: 10 }).box(0.34, 0.26, 0.05, 0xffffff, 0.16, 0.62, 0.24, -0.6, 0, 0).box(0.05, 0.16, 0.03, GRK.blue, 0.1, 0.63, 0.275, -0.6, 0, 0.3).box(0.05, 0.16, 0.03, GRK.blue, 0.2, 0.63, 0.275, -0.6, 0, -0.3);
  b.sph(0.25, F, -0.46, 0.56, 0.02, 1, 0.95, 0.95, { seg: 11 }).sph(0.14, L, -0.5, 0.52, 0.2, 1.1, 0.8, 0.7, { seg: 8 }).sph(0.04, 0xff8fa0, -0.5, 0.57, 0.3, 1.2, 0.9, 0.7, { seg: 5 });
  for (const s of [-1, 1]) { b.tor(0.05, 0.013, 0x4a2c1c, -0.47 + s * 0.11, 0.65, 0.225, 0, 0, PI, { arc: PI, seg: 6, tseg: 3 }); b.sph(0.1, F, -0.66 - (s > 0 ? 0.04 : 0), 0.76 + s * 0.05, -0.02 + s * 0.05, 2.3, 0.75, 0.55, { seg: 8 }).sph(0.07, 0xffb8c0, -0.67 - (s > 0 ? 0.04 : 0), 0.77 + s * 0.05, 0.02 + s * 0.05, 2.1, 0.6, 0.4, { seg: 6 }); b.cap(0.065, 0.34, F, 0.62, 0.42 + (s > 0 ? 0.14 : 0), s * 0.13, 0, 0, PI / 2 + (s > 0 ? -0.5 : 0.1), { seg: 6 }).sph(0.1, L, 0.82, 0.42 + (s > 0 ? 0.26 : 0), s * 0.13, 0.8, 1.3, 0.8, { seg: 6 }); }
});
def('finishArch', 'deco', 9, 8, 1, (b) => {
  // two columns wound with ribbon, and a chequered banner with golden leaves over it
  for (const sx of [-1, 1]) {
    greekColInto(b, sx * 3.95, 0, 0, 0.26, 6.0, { flutes: 8, seg: 10 }); for (let i = 0; i < 9; i++) b.cyl(0.29, 0.29, 0.2, i % 2 ? 0xffffff : GRK.blue, sx * 3.95, 0.7 + i * 0.55, 0, 0.22, 0, 0.22, { seg: 10 });
    b.sph(0.36, GRK.gold, sx * 3.95, 6.3, 0, 1, 1, 1, { seg: 9 });
  }
  for (let i = 0; i < 16; i++) for (let k = 0; k < 2; k++) b.box(0.5, 0.45, 0.12, (i + k) % 2 ? GRK.blueD : 0xffffff, -3.75 + i * 0.5, 5.4 + k * 0.45, 0);
  b.box(8.2, 0.14, 0.2, GRK.gold, 0, 5.12, 0).box(8.2, 0.14, 0.2, GRK.gold, 0, 6.13, 0);
  for (let i = 0; i < 14; i++) { const a = PI * 0.12 + i * PI * 0.76 / 13; b.sph(0.22, i % 2 ? 0x8fc06a : 0x6a9a4a, Math.cos(a) * 1.3, 6.2 + Math.sin(a) * 1.15, 0.05, 0.6, 1.2, 0.5, { seg: 6 }); }
  b.add(new THREE.OctahedronGeometry(0.42, 0), GRK.gold, 0, 6.85, 0.05, 0, 0, 0, 1, 1.1, 0.6);
});
def('finishTape', 'deco', 4, 1, 0.2, (b) => {
  // half of the ribbon across the finish: it hangs from the post at the origin out along +x
  for (let i = 0; i < 6; i++) b.box(0.66, 0.2, 0.03, i % 2 ? 0xffffff : 0xe5383b, 0.33 + i * 0.65, 0, 0);
});
def('rollDrum', 'low', 1.2, 1.0, 1.0, (b) => {
  // a piece of marble column rolling down the lane
  b.cyl(0.5, 0.5, 1.0, GRK.marble, 0, 0, 0, 0, 0, PI / 2, { seg: 14, grad: 0.95 });
  for (const x of [-0.46, 0.46]) b.tor(0.5, 0.03, GRK.marbleD, x, 0, 0, 0, PI / 2, 0, { seg: 14, tseg: 3 });
  for (let i = 0; i < 10; i++) { const a = i * 0.628; b.box(0.86, 0.04, 0.05, GRK.marbleD, 0, Math.cos(a) * 0.49, Math.sin(a) * 0.49, a, 0, 0); }
  for (const sx of [-1, 1]) b.cyl(0.2, 0.2, 0.02, GRK.blue, sx * 0.505, 0, 0, 0, 0, PI / 2, { seg: 8 });
}, { center: true });
def('goldApple', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the flying horse drops: a golden apple, rolling
  b.sph(0.44, GRK.gold, 0, 0, 0, 1, 0.94, 1, { seg: 12 }).sph(0.13, 0xffe680, 0.16, 0.18, 0.33, 1, 1, 0.4, { seg: 6 });
  b.cyl(0.03, 0.03, 0.18, GRK.woodD, 0, 0.46, 0, 0, 0, 0.3, { seg: 5 }).sph(0.14, 0x6fae3c, 0.14, 0.5, 0, 1.5, 0.3, 0.8, { seg: 6 });
}, { center: true });
// A wooden horse on wheels, facing +x: about 1.1 high and 1.3 long.
export function woodHorseInto(b) {
  const W = GRK.wood, D = GRK.woodD;
  b.box(1.1, 0.07, 0.5, D, 0, 0.17, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.13, 0.13, 0.06, D, sx * 0.4, 0.13, sz * 0.28, PI / 2, 0, 0, { seg: 10 }).cyl(0.04, 0.04, 0.07, GRK.gold, sx * 0.4, 0.13, sz * 0.28, PI / 2, 0, 0, { seg: 6 }).box(0.1, 0.3, 0.1, W, sx * 0.3, 0.35, sz * 0.13);
  b.box(0.78, 0.3, 0.36, W, -0.02, 0.62, 0, 0, 0, 0, { grad: 0.9 }).box(0.2, 0.42, 0.26, W, 0.36, 0.84, 0, 0, 0, -0.5).box(0.34, 0.18, 0.24, W, 0.56, 0.93, 0, 0, 0, -0.15);
  for (let i = 0; i < 4; i++) b.box(0.06, 0.12, 0.05, D, 0.22 + i * 0.07, 0.84 + i * 0.07, 0, 0, 0, -0.5);
  for (const sz of [-1, 1]) b.sph(0.03, 0x1b1f24, 0.58, 0.97, sz * 0.125, 1, 1, 0.5, { seg: 5 }).cone(0.04, 0.1, W, 0.44, 1.07, sz * 0.08, 0, 0, 0, { seg: 4 }).box(0.16, 0.16, 0.01, D, -0.05, 0.62, sz * 0.185);
  b.box(0.06, 0.3, 0.06, D, -0.44, 0.6, 0, 0, 0, 0.5);
  for (let i = 0; i < 5; i++) b.box(0.01, 0.3, 0.37, D, -0.34 + i * 0.17, 0.62, 0);
}
def('woodHorse', 'low', 1.3, 0.95, 0.9, (b) => {
  // a wooden horse on wheels, trundling across; it faces +x
  b.at(0, 0, 0, 0, () => woodHorseInto(b), 0.86);
});
def('pegasus', 'deco', 2.2, 1.2, 1.5, (b) => {
  // a little white horse with wings, carrying a golden apple
  const W = 0xffffff;
  b.sph(0.34, W, 0, 0, -0.05, 0.9, 0.85, 1.4, { seg: 10 }).cap(0.15, 0.3, W, 0, 0.26, 0.4, 0.7, 0, 0, { seg: 7 }).sph(0.2, W, 0, 0.46, 0.6, 0.9, 0.95, 1, { seg: 9 }).sph(0.13, 0xfff0f4, 0, 0.4, 0.78, 0.9, 0.8, 1, { seg: 7 });
  for (const sx of [-1, 1]) b.sph(0.045, 0x1b1f24, sx * 0.13, 0.5, 0.72, 0.6, 1.2, 1, { seg: 5 }).cone(0.05, 0.13, W, sx * 0.1, 0.68, 0.56, 0, 0, sx * -0.2, { seg: 4 }).sph(0.04, 0xffa8c0, sx * 0.14, 0.4, 0.74, 0.6, 0.7, 1, { seg: 4 }).sph(0.02, 0x3a4252, sx * 0.05, 0.38, 0.9, 1, 1, 0.5, { seg: 4 });
  for (let i = 0; i < 5; i++) b.sph(0.09, GRK.gold, 0, 0.62 - i * 0.09, 0.5 - i * 0.1, 0.7, 1, 1, { seg: 5 });
  for (let i = 0; i < 4; i++) b.sph(0.1 - i * 0.012, GRK.gold, 0, 0.02 - i * 0.07, -0.52 - i * 0.1, 0.8, 1, 1, { seg: 5 });
  for (const sx of [-1, 1]) for (const z of [0.26, -0.3]) b.cap(0.06, 0.2, W, sx * 0.16, -0.3, z, z > 0 ? -0.5 : 0.5, 0, 0, { seg: 5 }).sph(0.065, GRK.gold, sx * 0.16, -0.44, z + (z > 0 ? 0.09 : -0.09), 1, 0.8, 1, { seg: 5 });
  b.sph(0.17, GRK.gold, 0, -0.56, 0, 1, 0.94, 1, { seg: 8 }).cyl(0.01, 0.01, 0.2, GRK.woodD, 0, -0.36, 0, 0, 0, 0, { seg: 3 });
}, {
  wings: (b, sx) => { for (let i = 0; i < 4; i++) b.sph(0.3 - i * 0.03, i % 2 ? 0xeaf6ff : 0xffffff, sx * (0.22 + i * 0.2), 0.02 - i * 0.01, -0.02 - i * 0.07, 1.1, 0.1, 0.62, { seg: 7 }); }, wingAt: [0.18, 0.16, -0.05],
});

// ---------- Ancient Time (dinosaurs and cave people) ----------
export const DINO = { green: 0x6fbf5a, greenD: 0x4f9a48, teal: 0x4fb8a8, orange: 0xff9a4a, purple: 0x9a7ad8, yellow: 0xffd23f, belly: 0xfff0c8, rock: 0x9a8f88, rockD: 0x7a706a, bone: 0xfff3d6, fern: 0x3f9a4a, fernD: 0x2f7a3a, bark: 0x7a5a3c, lava: 0xff7a2a, skin: 0xf0c098, fur: 0xc8823a, eye: 0x1b1f24, cheek: 0xff9ab0 };
// A fern: a ring of fronds about s long.
export function fernInto(b, x, y, z, s = 1, n = 7) {
  for (let i = 0; i < n; i++) { const a = i * 6.283 / n + x; b.cone(0.15 * s, 0.95 * s, i % 2 ? DINO.fern : DINO.fernD, x + Math.cos(a) * 0.3 * s, y + 0.3 * s, z + Math.sin(a) * 0.3 * s, Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0, { seg: 4 }); }
}
// A cycad: a fat ringed trunk with a crown of long fronds and an orange cone in the middle, about 2.6 s high.
export function cycadInto(b, x, y, z, s = 1) {
  b.at(x, y, z, 0, () => {
    b.cyl(0.22, 0.3, 1.4, DINO.bark, 0, 0.7, 0, 0, 0, 0, { seg: 8 });
    for (let i = 0; i < 4; i++) b.tor(0.27 - i * 0.015, 0.035, 0x5a4230, 0, 0.2 + i * 0.34, 0, PI / 2, 0, 0, { seg: 8, tseg: 3 });
    for (let i = 0; i < 12; i++) { const a = i * 0.524, lean = i % 3 ? 1.15 : 0.5, l = i % 3 ? 1.5 : 1.2; b.cone(0.17, l, i % 2 ? DINO.fern : DINO.fernD, Math.cos(a) * Math.sin(lean) * l * 0.5, 1.4 + Math.cos(lean) * l * 0.5, Math.sin(a) * Math.sin(lean) * l * 0.5, Math.sin(a) * lean, 0, -Math.cos(a) * lean, { seg: 4 }); }
    b.cone(0.16, 0.4, DINO.orange, 0, 1.6, 0, 0, 0, 0, { seg: 6 });
  }, s);
}
// A smooth tapering tube through points [x, y, z, radius]: for necks and tails.
export function taperInto(b, pts, c, n = 10, seg = 9, o) {
  const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))), geo = new THREE.TubeGeometry(cv, n, 1, seg), P = geo.attributes.position, m = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const u = i / n, f = u * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), r = pts[k][3] + (pts[k + 1][3] - pts[k][3]) * (f - k); cv.getPointAt(u, m);
    for (let j = 0; j <= seg; j++) { const q = i * (seg + 1) + j; P.setXYZ(q, m.x + (P.getX(q) - m.x) * r, m.y + (P.getY(q) - m.y) * r, m.z + (P.getZ(q) - m.z) * r); }
  }
  geo.computeVertexNormals(); b.add(geo, c, 0, 0, 0, 0, 0, 0, 1, 1, 1, o);
}
// The neck and head of a long-necked dinosaur, drawn from its shoulder at (0, 0, 0) and reaching up towards +x.
export function dinoNeckInto(b, col = DINO.green) {
  taperInto(b, [[-0.16, -0.3, 0, 0.34], [0.12, 0.3, 0, 0.27], [0.42, 1.0, 0, 0.21], [0.74, 1.62, 0, 0.18], [1.08, 1.98, 0, 0.18]], col, 9, 9, { grad: 0.85 });
  for (let i = 0; i < 5; i++) b.sph(0.09 - i * 0.008, DINO.yellow, -0.1 + i * 0.17, 0.42 + i * 0.32, 0, 0.8, 1.1, 0.5, { seg: 5 });
  b.sph(0.26, col, 1.1, 2.0, 0, 1.4, 0.95, 1, { seg: 9 }).sph(0.18, col, 1.36, 1.95, 0, 1.2, 0.8, 0.95, { seg: 7 });
  for (const sz of [-1, 1]) b.sph(0.075, 0xffffff, 1.18, 2.1, sz * 0.2, 1, 1.1, 0.6, { seg: 6 }).sph(0.04, DINO.eye, 1.21, 2.1, sz * 0.24, 1, 1.1, 0.5, { seg: 5 }).sph(0.05, DINO.cheek, 1.28, 1.93, sz * 0.165, 1, 0.7, 0.4, { seg: 5 }).sph(0.018, DINO.eye, 1.52, 2.0, sz * 0.07, 1, 1, 1, { seg: 4 });
}
// A long-necked dinosaur facing +x, about 3.5 s to the top of its head. neck: false leaves the neck and head off (they join at
// (0.85, 1.35, 0) s).
export function longNeckInto(b, x, y, z, s = 1, o = {}) {
  const col = o.col ?? DINO.green, spot = o.spot ?? DINO.greenD;
  b.at(x, y, z, o.ry || 0, () => {
    b.sph(0.6, col, 0, 1.0, 0, 1.5, 0.95, 1.0, { seg: 10 }).sph(0.5, DINO.belly, 0, 0.82, 0, 1.4, 0.7, 0.9, { seg: 8 });
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.32, 0.32]) b.cyl(0.17, 0.2, 0.75, col, sx, 0.38, sz, 0, 0, 0, { seg: 7 }).sph(0.2, spot, sx + 0.04, 0.06, sz, 1, 0.4, 1, { seg: 6 });
    taperInto(b, [[-0.5, 1.02, 0, 0.42], [-1.1, 0.82, 0, 0.3], [-1.8, 0.5, 0.06, 0.17], [-2.5, 0.42, 0.22, 0.06]], col, 8, 8, { grad: 0.85 });
    for (const [px, pz] of [[-0.3, 0.2], [0.2, -0.25], [0.45, 0.15], [-0.6, -0.1], [0, 0]]) b.sph(0.13, spot, px, 1.5 - Math.abs(px) * 0.12, pz, 1, 0.5, 1, { seg: 5 });
    if (o.neck !== false) b.at(0.85, 1.35, 0, 0, () => dinoNeckInto(b, col));
  }, s);
}
// A three-horned dinosaur facing +x: about 2.4 s long and 1.5 s high.
export function trikeInto(b, x, y, z, s = 1, col = DINO.teal, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.sph(0.55, col, 0, 0.75, 0, 1.4, 0.95, 1.0, { seg: 10 }).sph(0.45, DINO.belly, 0, 0.6, 0, 1.3, 0.7, 0.9, { seg: 8 });
    for (const sx of [-0.45, 0.45]) for (const sz of [-0.3, 0.3]) b.cyl(0.15, 0.18, 0.5, col, sx, 0.25, sz, 0, 0, 0, { seg: 7 });
    taperInto(b, [[-0.5, 0.75, 0, 0.38], [-1.0, 0.55, 0, 0.22], [-1.6, 0.4, 0.05, 0.06]], col, 6, 8, { grad: 0.85 });
    for (const [px, py, pz] of [[-0.25, 1.22, 0.16], [0.12, 1.26, -0.14], [-0.5, 1.06, -0.2], [0.02, 1.02, 0.46], [-0.4, 0.92, 0.44]]) b.sph(0.12, DINO.yellow, px, py, pz, 1, 0.5, 1, { seg: 5 });
    b.sph(0.5, DINO.orange, 0.66, 1.06, 0, 0.3, 1.0, 1.15, { seg: 9 }).sph(0.36, col, 0.95, 0.85, 0, 1.2, 1, 0.95, { seg: 9 }).sph(0.15, 0xffd890, 1.36, 0.76, 0, 1, 0.8, 0.8, { seg: 6 });
    for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.433; b.sph(0.07, DINO.yellow, 0.64, 1.06 + Math.cos(a) * 0.5, Math.sin(a) * 0.57, 1, 1, 1, { seg: 5 }); }
    b.cone(0.06, 0.24, DINO.bone, 1.3, 1.02, 0, 0, 0, -0.5, { seg: 5 });
    for (const sz of [-1, 1]) b.cone(0.065, 0.42, DINO.bone, 1.08, 1.26, sz * 0.17, 0, 0, -0.7, { seg: 5 }).sph(0.075, 0xffffff, 1.14, 0.95, sz * 0.29, 1, 1.1, 0.6, { seg: 6 }).sph(0.04, DINO.eye, 1.17, 0.95, sz * 0.33, 1, 1.1, 0.5, { seg: 5 }).sph(0.05, DINO.cheek, 1.2, 0.76, sz * 0.27, 1, 0.7, 0.4, { seg: 5 });
  }, s);
}
// A friendly tyrannosaur standing up and facing +z, with a big smile and very small arms: about 2.4 s high.
export function rexInto(b, x, y, z, s = 1, col = DINO.orange, ry = 0) {
  b.at(x, y, z, ry, () => {
    for (const sx of [-1, 1]) {
      b.cyl(0.2, 0.24, 0.7, col, sx * 0.3, 0.35, 0, 0, 0, 0, { seg: 7 }).sph(0.24, col, sx * 0.3, 0.1, 0.15, 1, 0.5, 1.4, { seg: 6 });
      for (let i = 0; i < 3; i++) b.sph(0.05, 0xffffff, sx * 0.3 + (i - 1) * 0.12, 0.07, 0.48, 1, 1, 1, { seg: 4 });
      b.cap(0.055, 0.2, col, sx * 0.44, sx > 0 ? 1.34 : 1.2, 0.42, sx > 0 ? -0.6 : -1.1, 0, sx * -0.5, { seg: 5 });
      b.sph(0.11, 0xffffff, sx * 0.24, 2.08, 0.5, 1, 1.1, 0.7, { seg: 7 }).sph(0.06, DINO.eye, sx * 0.25, 2.09, 0.58, 1, 1.1, 0.6, { seg: 5 }).sph(0.08, DINO.cheek, sx * 0.34, 1.82, 0.6, 1, 0.7, 0.5, { seg: 5 }).sph(0.025, DINO.eye, sx * 0.1, 1.92, 0.87, 1, 1, 1, { seg: 4 });
    }
    b.sph(0.6, col, 0, 1.0, -0.05, 1, 1.15, 1.0, { seg: 10 }).sph(0.46, DINO.belly, 0, 0.95, 0.2, 1, 1.15, 0.8, { seg: 8 });
    for (let i = 0; i < 5; i++) b.sph(0.36 - i * 0.06, col, 0, 0.75 - i * 0.1, -0.55 - i * 0.32, 1, 1, 1.2, { seg: 6 });
    b.sph(0.48, col, 0, 1.85, 0.15, 1, 0.9, 1.15, { seg: 10 }).sph(0.36, col, 0, 1.76, 0.55, 1, 0.75, 1, { seg: 9 });
    b.tor(0.22, 0.022, DINO.eye, 0, 1.72, 0.84, 0.3, 0, PI, { arc: PI, seg: 8, tseg: 3 });
    for (let i = 0; i < 4; i++) b.sph(0.035, 0xffffff, -0.15 + i * 0.1, 1.56 + Math.abs(i - 1.5) * 0.05, 0.86 - Math.abs(i - 1.5) * 0.03, 1, 1, 1, { seg: 4 });
    for (let i = 0; i < 6; i++) b.cone(0.07, 0.18, DINO.yellow, 0, i < 2 ? 2.34 - i * 0.14 : 1.75 - (i - 2) * 0.3, i < 2 ? 0.0 - i * 0.3 : -0.5 - (i - 2) * 0.2, i < 2 ? -0.4 : -1.0, 0, 0, { seg: 4 });
  }, s);
}
// A cave child about s high, facing +z, in a spotted fur tunic with a bone in their hair. wave lifts an arm.
export function caveKidInto(b, x, y, z, s = 1, o = {}) {
  const hair = o.hair ?? 0x5a3a24, fur = o.fur ?? DINO.fur;
  b.at(x, y, z, o.ry || 0, () => {
    for (const sx of [-1, 1]) b.cyl(0.055, 0.055, 0.26, DINO.skin, sx * 0.09, 0.14, 0, 0, 0, 0, { seg: 5 }).sph(0.07, DINO.skin, sx * 0.09, 0.03, 0.03, 1, 0.5, 1.4, { seg: 5 });
    b.cyl(0.15, 0.24, 0.42, fur, 0, 0.44, 0, 0, 0, 0, { seg: 9 }).box(0.09, 0.22, 0.3, fur, -0.1, 0.66, 0, 0, 0, 0.5);
    for (let i = 0; i < 8; i++) b.cone(0.07, 0.12, fur, Math.cos(i * 0.785) * 0.2, 0.2, Math.sin(i * 0.785) * 0.2, PI, 0, 0, { seg: 4 });
    for (const [px, py, pz] of [[0.1, 0.5, 0.17], [-0.08, 0.36, 0.2], [0.02, 0.56, -0.16], [-0.16, 0.44, -0.1]]) b.sph(0.035, 0x7a4a24, px, py, pz, 1, 1, 0.6, { seg: 4 });
    b.cap(0.045, 0.18, DINO.skin, -0.24, 0.5, 0, 0, 0, -0.4, { seg: 5 });
    if (o.wave) b.cap(0.045, 0.2, DINO.skin, 0.27, 0.74, 0, 0, 0, -0.7, { seg: 5 }); else b.cap(0.045, 0.18, DINO.skin, 0.24, 0.5, 0, 0, 0, 0.4, { seg: 5 });
    b.sph(0.2, DINO.skin, 0, 0.84, 0, 1, 1, 1, { seg: 10 }).sph(0.21, hair, 0, 0.9, -0.04, 1.02, 0.8, 1, { seg: 8 });
    for (let i = 0; i < 5; i++) b.cone(0.06, 0.14, hair, -0.14 + i * 0.07, 1.06, -0.02 + (i % 2) * 0.05, 0, 0, (2 - i) * 0.25, { seg: 4 });
    b.cyl(0.018, 0.018, 0.22, DINO.bone, 0.02, 1.08, -0.1, 0, 0, PI / 2 - 0.3, { seg: 4 });
    for (const sx of [-1, 1]) b.sph(0.032, DINO.bone, 0.02 + sx * 0.11, 1.08 + sx * 0.035, -0.1, 1, 1, 1, { seg: 4 }).sph(0.028, DINO.eye, sx * 0.075, 0.86, 0.18, 1, 1.2, 0.5, { seg: 5 }).sph(0.035, DINO.cheek, sx * 0.13, 0.79, 0.15, 1, 0.7, 0.4, { seg: 4 });
    b.tor(0.04, 0.01, DINO.eye, 0, 0.79, 0.19, 0, 0, PI, { arc: PI, seg: 6, tseg: 3 });
  }, s);
}
// A big speckled egg standing on end, about 2.6 r high.
function spotEggInto(b, x, y, z, r, col = 0xfff3d6, spot = DINO.teal) {
  b.sph(r, col, x, y + r * 1.25, z, 1, 1.3, 1, { seg: 9 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + x * 5, h = (i % 3 - 1) * 0.6; b.sph(r * 0.2, spot, x + Math.cos(a) * r * 0.92 * Math.sqrt(1 - h * h * 0.5), y + r * 1.25 + h * r, z + Math.sin(a) * r * 0.92 * Math.sqrt(1 - h * h * 0.5), 1, 1, 1, { seg: 4 }); }
}
def('eggNest', 'low', 1.4, 0.95, 1.2, (b) => {
  // a nest of speckled eggs, and somebody small looking out of one of them
  b.tor(0.5, 0.14, DINO.bark, 0, 0.14, 0, PI / 2, 0, 0, { seg: 10, tseg: 5 }).cyl(0.5, 0.5, 0.1, 0x9a7a4a, 0, 0.08, 0, 0, 0, 0, { seg: 10 });
  for (let i = 0; i < 9; i++) b.cyl(0.02, 0.02, 0.5, i % 2 ? 0x9a7a4a : 0x5a4230, Math.cos(i * 0.7) * 0.52, 0.22, Math.sin(i * 0.7) * 0.52, 0.4, i * 0.7, 1.2, { seg: 3 });
  spotEggInto(b, -0.24, 0.1, -0.05, 0.2); spotEggInto(b, 0.26, 0.1, -0.1, 0.18, 0xfff3d6, DINO.purple);
  b.sph(0.2, 0xfff3d6, 0.02, 0.3, 0.22, 1, 1, 1, { seg: 8 }).sph(0.16, DINO.green, 0.02, 0.52, 0.22, 1, 0.95, 1, { seg: 8 }).sph(0.1, DINO.green, 0.02, 0.48, 0.34, 1, 0.75, 1, { seg: 6 });
  for (const sx of [-1, 1]) b.sph(0.045, 0xffffff, 0.02 + sx * 0.07, 0.58, 0.33, 1, 1.1, 0.6, { seg: 5 }).sph(0.024, DINO.eye, 0.02 + sx * 0.07, 0.58, 0.36, 1, 1.1, 0.5, { seg: 4 }).cone(0.07, 0.1, 0xfff3d6, 0.02 + sx * 0.12, 0.42, 0.26, 0, 0, sx * -0.5, { seg: 3 });
  b.sph(0.1, 0xfff3d6, 0.02, 0.7, 0.16, 1, 0.5, 1, { seg: 5 });
});
def('babyTrike', 'low', 1.5, 0.95, 1.0, (b) => {
  // a baby three-horn having a rest
  trikeInto(b, -0.1, -0.08, 0, 0.62, DINO.teal, -0.5);
  fernInto(b, 0.55, 0, -0.3, 0.4, 5);
});
def('boneXylo', 'low', 1.5, 0.92, 1.1, (b) => {
  // the band: a xylophone of big bones on two logs, one bar a colour each, and a drum with a hide top
  for (const sz of [-1, 1]) b.cyl(0.1, 0.1, 1.16, DINO.bark, -0.12, 0.34, sz * 0.24, 0, 0, PI / 2, { seg: 8 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.08, 0.1, 0.36, 0x9a7650, -0.12 + sx * 0.5, 0.17, sz * 0.26, 0, 0, sx * 0.1, { seg: 7 });
  const C = [0xff8f7a, 0xffc060, 0xfff3d6, 0x8fd8a0, 0x80c8e8];
  for (let i = 0; i < 5; i++) { const l = 0.8 - i * 0.07, x = -0.54 + i * 0.21; b.cyl(0.072, 0.072, l, C[i], x, 0.5, 0, PI / 2, 0, 0, { seg: 8 }); for (const sz of [-1, 1]) for (const d of [-1, 1]) b.sph(0.078, C[i], x + d * 0.045, 0.5, sz * l / 2, 1, 1, 1, { seg: 6 }); }
  for (const sx of [-1, 1]) b.cyl(0.03, 0.03, 0.56, DINO.bark, -0.12 + sx * 0.26, 0.72, 0.18, 0.95, 0, sx * 0.3, { seg: 5 }).sph(0.1, 0xe5583a, -0.12 + sx * 0.17, 0.57, -0.06, 1, 1, 1, { seg: 7 });
  b.cyl(0.24, 0.2, 0.5, 0xc8823a, 0.62, 0.25, 0.22, 0, 0, 0, { seg: 11, grad: 0.85 }).cyl(0.25, 0.25, 0.06, DINO.bone, 0.62, 0.52, 0.22, 0, 0, 0, { seg: 11 });
  for (let i = 0; i < 6; i++) b.cone(0.07, 0.16, DINO.bone, 0.62 + Math.cos(i * 1.047) * 0.235, 0.42, 0.22 + Math.sin(i * 1.047) * 0.235, PI, 0, 0, { seg: 4 });
});
def('stewPot', 'low', 1.3, 0.95, 1.2, (b) => {
  // supper: a stone pot of soup on warm embers, with steam coming off it
  for (let i = 0; i < 8; i++) b.sph(0.13, i % 2 ? DINO.rock : DINO.rockD, Math.cos(i * 0.785) * 0.5, 0.08, Math.sin(i * 0.785) * 0.5, 1, 0.8, 1, { seg: 5 });
  for (let i = 0; i < 3; i++) b.cyl(0.06, 0.06, 0.7, DINO.bark, 0, 0.1, 0, PI / 2, i * 1.05, 0, { seg: 5 });
  for (let i = 0; i < 5; i++) b.sph(0.07, DINO.lava, Math.cos(i * 1.257) * 0.22, 0.14, Math.sin(i * 1.257) * 0.22, 1, 0.7, 1, { seg: 4, glow: true, grad: 1 });
  b.sph(0.38, DINO.rockD, 0, 0.5, 0, 1, 0.8, 1, { seg: 10 }).cyl(0.34, 0.36, 0.08, DINO.rock, 0, 0.74, 0, 0, 0, 0, { seg: 10 }).cyl(0.3, 0.3, 0.03, 0x8fd058, 0, 0.78, 0, 0, 0, 0, { seg: 10 });
  for (let i = 0; i < 3; i++) b.sph(0.05, 0xb8e878, -0.1 + i * 0.1, 0.8, (i % 2) * 0.12 - 0.06, 1, 0.6, 1, { seg: 5 });
  b.cyl(0.02, 0.02, 0.5, DINO.bone, 0.16, 0.9, 0, 0, 0, -0.4, { seg: 4 });
});
def('shellFossils', 'low', 1.6, 0.95, 1.1, (b) => {
  // one big curly stone shell with a smaller one beside it, still shining a bit inside, and a snail admiring them
  const curl = (x, y, z, s, a, c, d) => b.at(x, y, z, a, () => { for (let i = 0; i < 22; i++) { const th = i * 0.5 - 0.5, r = 0.37 * Math.pow(0.935, i), rr = 0.15 * Math.pow(0.935, i); b.sph(rr, i % 2 ? c : d, Math.cos(th) * r, Math.sin(th) * r, i * 0.004, 1.0, 1.0, 1.2, { seg: i < 6 ? 7 : 5 }); } }, s);
  b.add(new THREE.DodecahedronGeometry(0.4), DINO.rockD, -0.34, 0.12, -0.12, 0.3, 0, 0, 1.4, 0.6, 1).add(new THREE.DodecahedronGeometry(0.3), DINO.rock, 0.44, 0.1, 0, 0, 0.5, 0, 1.2, 0.6, 1);
  b.cyl(0.3, 0.3, 0.1, 0xffd8a8, -0.24, 0.46, 0.03, PI / 2, 0.1, 0, { seg: 12 }).cyl(0.19, 0.19, 0.08, 0x6fb0a8, 0.46, 0.31, 0.14, PI / 2, -0.25, 0, { seg: 10 });
  curl(-0.24, 0.46, 0.06, 0.98, 0.1, 0xfff3d6, 0xe8b88a); curl(0.46, 0.31, 0.16, 0.62, -0.25, 0xd8f0e8, 0x8fc8c0);
  fernInto(b, 0.12, 0.05, -0.34, 0.55, 6);
  b.at(0.36, 0, 0.52, 0, () => { b.cap(0.06, 0.24, 0xf0d890, 0, 0.06, 0, 0, 0, PI / 2, { seg: 6 }).sph(0.13, DINO.orange, -0.04, 0.17, 0, 1, 1, 0.7, { seg: 8 }).sph(0.07, 0xfff3d6, -0.04, 0.17, 0.07, 1, 1, 0.5, { seg: 6 }); for (const s of [-1, 1]) b.cyl(0.012, 0.012, 0.13, 0xf0d890, 0.16, 0.16, s * 0.04, 0, 0, -0.3, { seg: 3 }).sph(0.026, DINO.eye, 0.18, 0.23, s * 0.04, 1, 1, 1, { seg: 4 }); });
});
def('paintRock', 'tall', 1.6, 2.85, 1.2, (b) => {
  // a standing stone with a mammoth, a sun and handprints painted on it in big bright colours, and the artist with her pot
  const L = 0xf0dcb8, R = 0xd8482e, O = 0xf0a030, K = 0x5a3a28, B = 0x3f8fb8, z = 0.21;
  b.box(1.42, 2.5, 0.5, 0xb09a80, 0, 1.25, -0.06, 0, 0, 0.02, { grad: 0.82 }).box(1.2, 2.2, 0.5, L, 0, 1.3, -0.04, 0, 0, 0.02).add(new THREE.DodecahedronGeometry(0.7), 0xb09a80, 0.02, 2.44, -0.06, 0, 0.3, 0, 1, 0.5, 0.4); for (const sx of [-1, 1]) b.add(new THREE.DodecahedronGeometry(0.3), DINO.rock, sx * 0.62, 0.12, 0.12, sx, 0, 0, 1, 0.7, 1);
  b.sph(0.32, R, -0.12, 1.86, z, 1.2, 0.8, 0.12, { seg: 10 }).sph(0.18, R, 0.26, 1.98, z, 1, 1.1, 0.14, { seg: 8 }).sph(0.12, R, -0.16, 2.1, z, 1.6, 0.8, 0.12, { seg: 7 });
  for (const x of [-0.36, -0.2, 0.04, 0.18]) b.box(0.09, 0.3, 0.04, R, x, 1.58, z);
  taperInto(b, [[0.4, 1.96, z, 0.055], [0.48, 1.72, z, 0.045], [0.4, 1.56, z, 0.035]], R, 5, 5); b.tor(0.13, 0.026, 0xffffff, 0.42, 1.92, z + 0.02, 0, 0, PI, { arc: PI, seg: 7, tseg: 3 }).sph(0.026, 0xffffff, 0.27, 2.03, z + 0.03, 1, 1, 0.5, { seg: 5 });
  b.cyl(0.14, 0.14, 0.04, O, -0.38, 2.36, z, PI / 2, 0, 0, { seg: 10 }); for (let i = 0; i < 8; i++) b.box(0.04, 0.11, 0.03, O, -0.38 + Math.cos(i * 0.785) * 0.22, 2.36 + Math.sin(i * 0.785) * 0.22, z, 0, 0, i * 0.785 - PI / 2);
  for (const [x, y, c] of [[-0.42, 1.18, B], [-0.12, 1.06, O], [0.3, 2.38, B]]) { b.sph(0.09, c, x, y, z, 1, 1.1, 0.16, { seg: 6 }); for (let f = 0; f < 4; f++) b.box(0.035, 0.13, 0.03, c, x - 0.075 + f * 0.05, y + 0.14, z, 0, 0, (1.5 - f) * 0.17); b.box(0.035, 0.1, 0.03, c, x + 0.11, y + 0.02, z, 0, 0, -1); }
  caveKidInto(b, 0.3, 0, 0.46, 1.2, { wave: true, ry: -0.2 }); void K;
  b.cyl(0.16, 0.12, 0.16, DINO.rock, -0.36, 0.08, 0.5, 0, 0, 0, { seg: 8 }).cyl(0.13, 0.13, 0.03, R, -0.36, 0.16, 0.5, 0, 0, 0, { seg: 8 }).cyl(0.02, 0.02, 0.32, DINO.bark, -0.3, 0.28, 0.48, 0, 0, -0.4, { seg: 4 });
});
def('longNeckCalf', 'tall', 1.6, 2.8, 1.6, (b) => {
  // a young long-neck, already taller than you
  longNeckInto(b, 0.1, 0, -0.3, 0.76, { ry: -PI / 2 + 0.35 });
  fernInto(b, -0.5, 0, 0.5, 0.5, 6);
});
def('stoneTotem', 'tall', 1.6, 2.85, 1.1, (b) => {
  // three carved and painted heads one on top of another: a rex, an owl-eyed one and a small one with a leafy hat, all pleased to see you
  const C = [[0x5fb8a8, 0xfff0c8, 1.2, 0.86], [0xf0985a, 0xfff0c8, 1.06, 0.8], [0xa98ae0, 0xffe0f0, 0.9, 0.7]]; let y = 0.12;
  b.cyl(0.68, 0.74, 0.14, DINO.rock, 0, 0.07, 0, 0, 0, 0, { seg: 10 });
  C.forEach(([c, m, w, h], i) => {
    const cy = y + h / 2, z = w * 0.4;
    b.box(w, h, w * 0.8, c, 0, cy, 0, 0, (i - 1) * 0.06, 0, { grad: 0.85 }).box(w * 1.06, 0.1, w * 0.86, DINO.bark, 0, y + h, 0);
    for (const sx of [-1, 1]) b.cyl(0.15, 0.15, 0.06, 0xffffff, sx * w * 0.24, cy + h * 0.16, z + 0.02, PI / 2, 0, 0, { seg: 10 }).cyl(0.075, 0.075, 0.08, DINO.eye, sx * w * 0.22, cy + h * 0.15, z + 0.025, PI / 2, 0, 0, { seg: 8 }).cyl(0.075, 0.075, 0.05, DINO.cheek, sx * w * 0.38, cy - h * 0.12, z + 0.01, PI / 2, 0, 0, { seg: 7 }).sph(0.13, c, sx * w * 0.55, cy + 0.02, 0, 0.8, 1.2, 1, { seg: 6 });
    b.box(w * 0.5, h * 0.24, 0.1, m, 0, cy - h * 0.25, z + 0.01); for (let q = 0; q < 4; q++) b.cone(0.05, 0.1, 0xffffff, (q - 1.5) * w * 0.115, cy - h * 0.18, z + 0.07, PI, 0, 0, { seg: 4 });
    b.cone(0.09, 0.16, m, 0, cy + 0.0, z + 0.08, PI / 2, 0, 0, { seg: 5 });
    y += h + 0.05;
  });
  for (let i = 0; i < 7; i++) b.cone(0.11, 0.5, i % 2 ? DINO.fern : 0x8fd058, (i - 3) * 0.09, 2.7 - Math.abs(i - 3) * 0.05, 0, 0, 0, (3 - i) * 0.3, { seg: 4 });
});
def('cycadTree', 'tall', 1.6, 2.95, 1.6, (b) => {
  // a fat pineapple of a tree with a crown of fronds, two orange cones, and a baby long-neck hugging the trunk
  b.sph(0.5, DINO.bark, 0, 0.55, 0, 0.92, 1.25, 0.92, { seg: 10, grad: 0.75 }).cyl(0.26, 0.4, 0.8, DINO.bark, 0, 1.32, 0, 0, 0, 0, { seg: 9 });
  for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) { const a = (i + (r % 2) * 0.5) * 0.898, R = [0.45, 0.47, 0.43, 0.36, 0.31][r]; b.cone(0.13, 0.2, r % 2 ? 0x9a7650 : 0x6a4a30, Math.sin(a) * R, 0.3 + r * 0.29, Math.cos(a) * R, 0, a, 0, { seg: 4 }); }
  for (let i = 0; i < 14; i++) { const a = i * 0.449, lean = i % 2 ? 1.25 : 0.62, l = i % 2 ? 1.05 : 1.1; b.at(0, 1.62, 0, a, () => b.sph(0.5, i % 4 ? (i % 2 ? DINO.fern : 0x5fb850) : 0x8fd058, 0, Math.cos(lean) * l * 0.5, Math.sin(lean) * l * 0.55, 0.34, 0.12, l * 1.02, { seg: 6 })); }
  for (let i = 0; i < 9; i++) { const a = i * 0.698; b.cone(0.13, 1.25, i % 2 ? DINO.fern : 0x5fb850, Math.cos(a) * 0.3, 2.16, Math.sin(a) * 0.3, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45, { seg: 4 }); }
  for (const sx of [-1, 1]) b.cone(0.13, 0.36, DINO.orange, sx * 0.17, 1.9, 0.2, 0.3, 0, sx * -0.3, { seg: 7 });
  b.at(0.2, 0.1, 0.5, 0, () => { b.sph(0.2, DINO.teal, 0, 0.24, 0, 1, 1.15, 1, { seg: 8 }).sph(0.14, DINO.belly, 0, 0.22, 0.09, 1, 1.1, 0.9, { seg: 7 }); taperInto(b, [[0, 0.36, 0, 0.13], [0.04, 0.6, 0.03, 0.1], [0, 0.82, 0.06, 0.1]], DINO.teal, 5, 7); b.sph(0.17, DINO.teal, 0, 0.88, 0.1, 1, 0.9, 1.25, { seg: 9 }); for (const s of [-1, 1]) b.sph(0.05, 0xffffff, s * 0.09, 0.95, 0.21, 1, 1.1, 0.6, { seg: 6 }).sph(0.028, DINO.eye, s * 0.09, 0.95, 0.245, 1, 1.1, 0.5, { seg: 5 }).sph(0.035, DINO.cheek, s * 0.12, 0.85, 0.22, 1, 0.7, 0.5, { seg: 4 }).sph(0.075, DINO.teal, s * 0.14, 0.05, 0.08, 1, 0.7, 1.3, { seg: 5 }); });
});
// For the set piece: very long long-necks having a lie-down. The tail is a ramp up (5 long), each stretch of back is 4 long and flat along
// the top at 1.5, and the front goes on the end: a neck that curls up and out to +x, and a face looking back to see who it is.
[['A', DINO.teal, 0x2f9a8c, DINO.yellow], ['B', 0xff9a5a, 0xe0703a, 0xfff0a0], ['C', 0xa98ae0, 0x7f60c0, 0xffb8d8]].forEach(([n, c, d, p]) => {
  const back = (b, L) => { b.add(new THREE.CylinderGeometry(1.0, 1.0, L, 14), c, 0, 0.62, -L / 2, PI / 2, 0, 0, 1.0, 1, 0.88, { grad: 0.8 }); b.box(1.16, 0.06, L, p, 0, 1.475, -L / 2); for (const sx of [-1, 1]) b.box(0.1, 0.09, L, d, sx * 0.6, 1.45, -L / 2); };
  def('rideTail' + n, 'deco', 2, 1.6, 5, (b) => {
    taperInto(b, [[0.5, 0.07, 1.0, 0.05], [0.12, 0.08, 0.2, 0.09], [0, 0.08, -1.2, 0.24], [0, 0.32, -3.2, 0.58], [0, 0.56, -5, 0.92]], c, 10, 12, { grad: 0.85 });
    for (const sx of [-1, 1]) b.flat([[[sx * 0.5, 0, 0], [sx * 0.5, 0, -5], [sx * 0.5, 1.5, -5]], [[sx * 0.5, 0, 0], [sx * 0.5, 1.5, -5], [sx * 0.5, 0, -5]]], c);
    b.box(0.96, 0.07, 5.1, p, 0, 0.76, -2.5, Math.atan2(1.5, 5), 0, 0); for (const sx of [-1, 1]) b.box(0.1, 0.1, 5.1, d, sx * 0.5, 0.75, -2.5, Math.atan2(1.5, 5), 0, 0);
    for (let i = 0; i < 4; i++) b.box(0.9, 0.05, 0.16, d, 0, 0.34 + i * 0.33, -1.0 - i * 1.1, Math.atan2(1.5, 5), 0, 0);
  });
  def('rideBack' + n, 'deco', 2, 1.6, 4, (b) => {
    back(b, 4);
    for (const sx of [-1, 1]) { b.sph(0.52, c, sx * 0.82, 0.42, -2.6, 0.62, 0.85, 1.2, { seg: 9 }).sph(0.27, d, sx * 1.0, 0.16, -3.2, 1, 0.62, 1.5, { seg: 8 }); for (let i = 0; i < 3; i++) b.sph(0.07, 0xffffff, sx * 1.0 + (i - 1) * 0.13, 0.12, -3.58, 1, 1, 1, { seg: 5 }); for (const [y, z, r] of [[1.06, -0.8, 0.22], [0.62, -1.2, 0.17], [1.1, -2.0, 0.15], [1.02, -3.5, 0.2]]) b.sph(r, d, sx * Math.sqrt(Math.max(0, 1 - ((y - 0.62) / 0.88) ** 2)) * 0.93, y, z, 0.5, 1, 1, { seg: 7 }); }
    for (let i = 0; i < 4; i++) b.at(0, 1.51, -0.5 - i, PI / 4, () => b.box(0.34, 0.03, 0.34, i % 2 ? 0xffffff : d, 0, 0, 0));
  });
  def('rideFront' + n, 'deco', 6, 6.5, 3, (b) => {
    b.sph(1.0, c, 0, 0.62, 0, 1.0, 0.88, 1.1, { seg: 13, grad: 0.8 });
    for (const sx of [-1, 1]) { b.sph(0.4, c, sx * 0.8, 0.3, -0.7, 0.8, 0.7, 1.3, { seg: 8 }).sph(0.27, d, sx * 0.85, 0.16, -1.3, 1, 0.62, 1.4, { seg: 8 }); for (let i = 0; i < 3; i++) b.sph(0.07, 0xffffff, sx * 0.85 + (i - 1) * 0.13, 0.12, -1.68, 1, 1, 1, { seg: 5 }); }
    taperInto(b, [[0.1, 0.8, -0.35, 0.72], [1.4, 1.35, -0.9, 0.56], [2.9, 2.6, -1.0, 0.42], [3.7, 4.1, -0.8, 0.35], [3.8, 5.3, -0.4, 0.33]], c, 14, 11, { grad: 0.9 });
    for (let i = 0; i < 5; i++) { const q = [[1.0, 1.7], [1.9, 2.25], [2.7, 3.0], [3.25, 3.9], [3.42, 4.8]][i]; b.sph(0.17, d, q[0] + 0.1, q[1], -0.75, 0.8, 0.8, 0.6, { seg: 6 }); }
    b.at(3.8, 5.6, -0.1, -0.35, () => {
      b.sph(0.6, c, 0, 0.1, 0, 1.0, 0.9, 1.1, { seg: 13 }).sph(0.46, c, 0, -0.08, 0.5, 1.1, 0.78, 1, { seg: 11 }).sph(0.4, DINO.belly, 0, -0.2, 0.52, 1.1, 0.6, 1, { seg: 9 });
      for (const sx of [-1, 1]) b.sph(0.2, 0xffffff, sx * 0.34, 0.32, 0.4, 0.9, 1.15, 0.7, { seg: 9 }).sph(0.11, DINO.eye, sx * 0.33, 0.33, 0.53, 0.9, 1.2, 0.5, { seg: 7 }).sph(0.035, 0xffffff, sx * 0.33 + 0.04, 0.39, 0.59, 1, 1, 0.5, { seg: 4 }).sph(0.13, DINO.cheek, sx * 0.46, -0.02, 0.62, 0.8, 0.7, 0.6, { seg: 6 }).sph(0.045, d, sx * 0.14, 0.12, 0.95, 1, 1, 0.6, { seg: 5 }).cone(0.1, 0.3, p, sx * 0.2, 0.68, -0.1, 0, 0, sx * -0.3, { seg: 6 });
      b.tor(0.24, 0.035, DINO.eye, 0, -0.06, 0.93, 0.15, 0, PI, { arc: PI, seg: 9, tseg: 4 });
    });
  });
});
def('rexHello', 'tall', 1.6, 2.8, 1.4, (b) => {
  // a young tyrannosaur waving both of its very small arms
  rexInto(b, 0, 0, 0.1, 1.12);
});
def('stoneWheel', 'low', 1.2, 1.0, 1.0, (b) => {
  // the very first wheel, rolling down the lane on its log axle
  b.cyl(0.5, 0.5, 0.34, DINO.rock, 0, 0, 0, 0, 0, PI / 2, { seg: 14, grad: 0.95 }).cyl(0.09, 0.09, 1.15, DINO.bark, 0, 0, 0, 0, 0, PI / 2, { seg: 6 });
  for (const sx of [-1, 1]) { b.tor(0.44, 0.03, DINO.rockD, sx * 0.175, 0, 0, 0, PI / 2, 0, { seg: 14, tseg: 3 }).cyl(0.18, 0.18, 0.02, DINO.rockD, sx * 0.18, 0, 0, 0, 0, PI / 2, { seg: 8 }); for (let i = 0; i < 3; i++) b.sph(0.05, 0xc8503a, sx * 0.18, Math.cos(i * 2.09) * 0.32, Math.sin(i * 2.09) * 0.32, 0.4, 1, 1, { seg: 5 }); }
}, { center: true });
def('rollEgg', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the pterosaur drops: a big speckled egg, rolling
  b.sph(0.4, 0xfff3d6, 0, 0, 0, 1.2, 1, 1, { seg: 12 });
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, ph = Math.acos(1 - 2 * u), th = i * 2.4; b.sph(0.085, i % 2 ? DINO.teal : DINO.purple, Math.cos(ph) * 0.47, Math.sin(ph) * Math.cos(th) * 0.39, Math.sin(ph) * Math.sin(th) * 0.39, 1, 1, 1, { seg: 5 }); }
}, { center: true });
def('compy', 'low', 1.3, 0.95, 0.9, (b) => {
  // a very small dinosaur running across with a leaf it has found; it faces +x
  const c = DINO.yellow;
  b.sph(0.26, c, -0.02, 0.5, 0, 1.4, 0.9, 0.9, { seg: 9 }).sph(0.2, DINO.belly, 0.02, 0.44, 0, 1.3, 0.7, 0.8, { seg: 7 });
  for (let i = 0; i < 5; i++) b.sph(0.14 - i * 0.022, c, -0.38 - i * 0.15, 0.52 + i * 0.03, 0, 1.3, 1, 1, { seg: 5 });
  for (let i = 0; i < 3; i++) b.sph(0.13 - i * 0.01, c, 0.3 + i * 0.07, 0.6 + i * 0.1, 0, 1, 1.1, 1, { seg: 6 });
  b.sph(0.17, c, 0.5, 0.86, 0, 1.25, 0.9, 0.95, { seg: 8 }).sph(0.1, c, 0.68, 0.82, 0, 1.2, 0.7, 0.9, { seg: 6 });
  for (const sz of [-1, 1]) {
    b.sph(0.06, 0xffffff, 0.54, 0.92, sz * 0.14, 1, 1.1, 0.6, { seg: 6 }).sph(0.034, DINO.eye, 0.56, 0.92, sz * 0.17, 1, 1.1, 0.5, { seg: 5 }).sph(0.035, DINO.cheek, 0.6, 0.8, sz * 0.13, 1, 0.7, 0.4, { seg: 4 });
    b.cyl(0.045, 0.045, 0.34, c, sz * 0.12 * 0 + (sz > 0 ? 0.08 : -0.12), 0.22, sz * 0.13, 0, 0, sz * 0.5, { seg: 5 }).sph(0.07, DINO.orange, (sz > 0 ? 0.2 : -0.22), 0.04, sz * 0.13, 1.6, 0.5, 1, { seg: 5 }).cap(0.03, 0.1, c, 0.26, 0.5, sz * 0.2, 0, 0, -1.0, { seg: 4 });
  }
  for (let i = 0; i < 4; i++) b.sph(0.05, DINO.orange, -0.2 + i * 0.13, 0.73, 0, 1.4, 0.6, 1, { seg: 4 });
  b.sph(0.16, DINO.fern, 0.86, 0.8, 0, 1.4, 0.2, 0.8, { seg: 6 }).cyl(0.012, 0.012, 0.12, DINO.fernD, 0.76, 0.8, 0, 0, 0, PI / 2, { seg: 3 });
});
def('ptero', 'deco', 2.4, 1.1, 1.4, (b) => {
  // a pterosaur with a long beak and a crest, carrying an egg
  const c = DINO.orange;
  b.sph(0.28, c, 0, 0, -0.05, 0.9, 0.8, 1.3, { seg: 9 }).sph(0.22, DINO.belly, 0, -0.08, 0, 0.8, 0.6, 1.1, { seg: 7 }).cap(0.1, 0.2, c, 0, 0.14, 0.34, 0.9, 0, 0, { seg: 6 });
  b.sph(0.2, c, 0, 0.3, 0.52, 0.9, 0.9, 1.1, { seg: 8 }).cone(0.1, 0.6, DINO.yellow, 0, 0.24, 0.98, PI / 2, 0, 0, { seg: 5 }).cone(0.09, 0.46, DINO.purple, 0, 0.5, 0.24, -1.1, 0, 0, { seg: 4 });
  for (const sx of [-1, 1]) b.sph(0.07, 0xffffff, sx * 0.14, 0.36, 0.62, 0.6, 1.1, 1, { seg: 6 }).sph(0.04, DINO.eye, sx * 0.17, 0.36, 0.65, 0.6, 1.1, 1, { seg: 5 }).sph(0.04, DINO.cheek, sx * 0.15, 0.24, 0.66, 0.6, 0.7, 1, { seg: 4 }).cyl(0.02, 0.02, 0.26, c, sx * 0.1, -0.3, 0, 0, 0, sx * 0.25, { seg: 4 });
  b.cone(0.07, 0.36, c, 0, -0.02, -0.56, -PI / 2, 0, 0, { seg: 4 });
  b.sph(0.17, 0xfff3d6, 0, -0.56, 0, 1, 1.25, 1, { seg: 8 }); for (let i = 0; i < 4; i++) b.sph(0.04, DINO.teal, Math.cos(i * 1.6) * 0.15, -0.56 + (i % 2) * 0.12 - 0.06, Math.sin(i * 1.6) * 0.15, 1, 1, 1, { seg: 4 });
}, {
  wings: (b, sx) => { b.sph(0.5, DINO.orange, sx * 0.48, 0, 0, 1.2, 0.07, 0.72, { seg: 7 }).sph(0.3, 0xffb878, sx * 0.86, 0, -0.14, 1.2, 0.07, 0.6, { seg: 6 }).cyl(0.03, 0.03, 1.2, 0xe07a2a, sx * 0.6, 0.03, 0.3, 0, 0, PI / 2, { seg: 4 }); }, wingAt: [0.14, 0.05, 0],
});

// ---------- Ancient Egypt ----------
export const EGY = { sand: 0xe8c88a, sandD: 0xd0a868, stone: 0xe6cfa0, stoneD: 0xc8a870, gold: 0xf2c230, blue: 0x2f5fd0, teal: 0x2fb8a8, red: 0xd8503a, black: 0x2a2630, palm: 0x4f9a48, palmD: 0x3a7a3a, bark: 0x9a7a4a, white: 0xfff8e8, camel: 0xd8a860, camelD: 0xb88848, eye: 0x1b1f24, cheek: 0xff9ab0 };
// A pyramid with a golden tip: its base is 2 r square at (x, y, z) and it is h high.
export function pyramidInto(b, x, y, z, r, h, c = EGY.stone) {
  b.cone(r * 1.414, h, c, x, y + h / 2, z, 0, PI / 4, 0, { seg: 4, grad: 0.8 }).cone(r * 1.414 * 0.16, h * 0.16, EGY.gold, x, y + h * 0.923, z, 0, PI / 4, 0, { seg: 4 });
}
// A date palm about 3.6 s high, leaning a little, with bunches of dates.
export function datePalmInto(b, x, y, z, s = 1, a0 = 0) {
  b.at(x, y, z, a0, () => {
    taperInto(b, [[0, 0, 0, 0.21], [0.05, 0.9, 0, 0.15], [0.2, 1.9, 0, 0.13], [0.42, 2.78, 0, 0.14]], EGY.bark, 7, 7, { grad: 0.85 });
    for (let i = 0; i < 6; i++) b.cyl(0.18 - i * 0.006, 0.145 - i * 0.004, 0.13, i % 2 ? 0xb8905a : 0x86663c, [0.01, 0.04, 0.09, 0.17, 0.26, 0.36][i], 0.32 + i * 0.44, 0, 0, 0, -0.06 - i * 0.05, { seg: 7 });
    // fronds that go up, out and over, in two greens
    const tx = 0.42, ty = 2.8;
    for (let i = 0; i < 9; i++) { const c = i % 2 ? EGY.palm : 0x6fbc58; b.at(tx, ty, 0, i * 0.698, () => b.add(new THREE.IcosahedronGeometry(1, 0), c, 0.42, 0.2, 0, 0, 0, 0.32, 0.52, 0.09, 0.22).add(new THREE.IcosahedronGeometry(1, 0), i % 2 ? EGY.palmD : EGY.palm, 1.05, 0.05, 0, 0, 0, -0.7, 0.56, 0.08, 0.17)); }
    b.cone(0.13, 0.5, 0x8fd068, tx, ty + 0.3, 0, 0, 0, 0, { seg: 5 });
    for (const sz of [-1, 1]) for (let q = 0; q < 5; q++) b.add(new THREE.IcosahedronGeometry(0.09, 0), 0xe0843a, tx + (q % 2) * 0.1 - 0.05, ty - 0.12 - q * 0.075, sz * 0.2 + (q % 3) * 0.04);
  }, s);
}
// A cat sitting up very straight, like a statue, facing +z: about 1.15 s high, with a golden collar and an earring.
export function sitCatInto(b, x, y, z, s = 1, col = EGY.black, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.sph(0.3, col, 0, 0.36, -0.04, 0.85, 1.2, 1, { seg: 9 }).sph(0.2, col, 0, 0.56, 0.1, 0.9, 1.3, 0.8, { seg: 8 }).sph(0.2, col, 0, 0.9, 0.08, 1, 0.9, 0.9, { seg: 9 });
    for (const sx of [-1, 1]) {
      b.cyl(0.055, 0.06, 0.44, col, sx * 0.1, 0.22, 0.22, 0, 0, 0, { seg: 6 }).sph(0.07, col, sx * 0.1, 0.04, 0.26, 1, 0.6, 1.3, { seg: 5 }).cone(0.07, 0.2, col, sx * 0.11, 1.12, 0.06, 0, 0, sx * -0.15, { seg: 4 });
      b.sph(0.04, EGY.gold, sx * 0.08, 0.93, 0.25, 1, 1.2, 0.5, { seg: 5 }).sph(0.018, EGY.eye, sx * 0.08, 0.93, 0.27, 0.6, 1.3, 0.5, { seg: 4 });
    }
    b.sph(0.03, EGY.cheek, 0, 0.86, 0.26, 1, 0.7, 0.6, { seg: 4 }).tor(0.165, 0.035, EGY.gold, 0, 0.72, 0.08, PI / 2, 0, 0, { seg: 9, tseg: 4 }).sph(0.04, EGY.teal, 0, 0.7, 0.25, 1, 1, 0.6, { seg: 5 }).tor(0.035, 0.01, EGY.gold, 0.18, 1.04, 0.06, 0, 0, 0, { seg: 6, tseg: 3 });
    b.tor(0.24, 0.045, col, 0.02, 0.06, 0.02, PI / 2, 0, 0.3, { arc: PI * 1.1, seg: 8, tseg: 4 });
  }, s);
}
// A camel with one hump and a striped saddle blanket, facing +x: about 2.3 s high.
export function camelInto(b, x, y, z, s = 1, ry = 0) {
  const c = EGY.camel, d = EGY.camelD;
  b.at(x, y, z, ry, () => {
    b.sph(0.5, c, 0, 1.3, 0, 1.5, 0.85, 0.9, { seg: 10 }).sph(0.36, c, -0.05, 1.72, 0, 1.1, 0.9, 0.85, { seg: 8 });
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.22, 0.22]) b.cyl(0.11, 0.1, 0.95, c, sx, 0.52, sz, 0, 0, 0, { seg: 6 }).sph(0.13, d, sx + 0.02, 0.05, sz, 1.2, 0.5, 1, { seg: 5 });
    taperInto(b, [[0.5, 1.4, 0, 0.27], [0.86, 1.32, 0, 0.19], [1.06, 1.7, 0, 0.14], [1.16, 2.12, 0, 0.14]], c, 7, 8, { grad: 0.9 });
    b.sph(0.2, c, 1.22, 2.18, 0, 1.25, 0.9, 0.9, { seg: 9 }).sph(0.1, d, 1.14, 2.34, 0, 1.3, 0.8, 1.1, { seg: 6 }).sph(0.12, c, 1.44, 2.1, 0, 1.2, 0.8, 0.9, { seg: 6 }).cyl(0.02, 0.03, 0.5, d, -0.8, 1.15, 0, 0, 0, -0.3, { seg: 4 }).sph(0.05, d, -0.88, 0.9, 0, 1, 1.4, 1, { seg: 4 });
    for (const sz of [-1, 1]) b.sph(0.065, 0xffffff, 1.32, 2.24, sz * 0.145, 1, 1.1, 0.6, { seg: 7 }).sph(0.038, EGY.eye, 1.35, 2.235, sz * 0.175, 1, 1.1, 0.6, { seg: 5 }).sph(0.04, EGY.cheek, 1.4, 2.1, sz * 0.1, 1, 0.7, 0.5, { seg: 4 }).sph(0.06, c, 1.14, 2.3, sz * 0.12, 0.6, 1.2, 0.5, { seg: 4 });
    b.tor(0.2, 0.035, EGY.teal, 0.98, 1.5, 0, 0, PI / 2, 0, { seg: 9, tseg: 4 }).tor(0.045, 0.012, EGY.eye, 1.53, 2.08, 0, 0, PI / 2, PI, { arc: PI, seg: 6, tseg: 3 });
    b.sph(0.4, EGY.red, -0.05, 1.72, 0, 1.04, 0.92, 0.9, { seg: 9 }).sph(0.41, EGY.gold, -0.05, 1.72, 0, 0.26, 0.92, 0.9, { seg: 9 });
    for (const sz of [-1, 1]) for (let i = 0; i < 3; i++) b.sph(0.05, i % 2 ? EGY.gold : EGY.teal, -0.25 + i * 0.2, 1.5, sz * 0.36, 1, 1.5, 1, { seg: 4 });
  }, s);
}
// An obelisk h high with a golden tip and a few painted signs down the front (+z).
export function obeliskInto(b, x, y, z, h, w = 0.36) {
  b.cyl(w * 0.78, w * 1.1, h * 0.86, 0xf4e2b8, x, y + h * 0.43, z, 0, PI / 4, 0, { seg: 4, grad: 0.82 }).cone(w * 0.84, h * 0.14, EGY.gold, x, y + h * 0.93, z, 0, PI / 4, 0, { seg: 4 }).box(w * 1.66, h * 0.05, w * 1.66, EGY.blue, x, y + h * 0.03, z);
  // a sun, an eye, a wave, a bird and a leaf, one above another in a blue frame
  const at = (u) => [y + h * u, z + w * (0.79 - u * 0.24)], cols = [EGY.blue, EGY.red, EGY.teal, 0xe08a2a], k = w;
  let [yy, zz] = at(0.76); b.cyl(k * 0.24, k * 0.24, 0.05, EGY.red, x, yy, zz, PI / 2, 0, 0, { seg: 10 });
  [yy, zz] = at(0.62); b.sph(k * 0.26, 0xffffff, x, yy, zz, 1.3, 0.75, 0.14, { seg: 8 }).sph(k * 0.13, EGY.blue, x, yy, zz + 0.02, 1, 1, 0.2, { seg: 6 }).box(k * 0.76, k * 0.12, 0.04, EGY.black, x, yy + k * 0.26, zz);
  [yy, zz] = at(0.48); for (let i = 0; i < 4; i++) b.box(k * 0.26, k * 0.11, 0.05, EGY.teal, x + (i - 1.5) * k * 0.2, yy, zz, 0, 0, i % 2 ? 0.7 : -0.7);
  [yy, zz] = at(0.35); b.sph(k * 0.26, cols[3], x, yy, zz, 1.2, 0.7, 0.16, { seg: 7 }).sph(k * 0.14, cols[3], x + k * 0.26, yy + k * 0.22, zz, 1, 1, 0.2, { seg: 6 }).cone(k * 0.08, k * 0.2, EGY.red, x + k * 0.46, yy + k * 0.22, zz, 0, 0, -PI / 2, { seg: 3 });
  [yy, zz] = at(0.21); for (const sx of [-1, 1]) b.sph(k * 0.2, EGY.palm, x + sx * k * 0.18, yy, zz, 0.6, 1.5, 0.16, { seg: 6 });
}
def('miniPyramid', 'low', 1.6, 1.0, 1.35, (b) => {
  // a little step pyramid with a golden top, a painted stair up the front, a door with a light in it, and a beetle on his way up
  const C = [0xf6e4b8, 0xe8c888, 0xf6e4b8];
  for (let i = 0; i < 3; i++) { const w = 1.46 - i * 0.42, d = 1.2 - i * 0.34; b.box(w, 0.25, d, C[i], 0, 0.13 + i * 0.27, 0, 0, 0, 0, { grad: 0.88 }).box(w + 0.05, 0.05, d + 0.05, i % 2 ? EGY.red : EGY.teal, 0, 0.26 + i * 0.27, 0); }
  b.cone(0.26, 0.24, EGY.gold, 0, 0.92, 0, 0, PI / 4, 0, { seg: 4 });
  for (let i = 0; i < 3; i++) b.box(0.32, 0.09, 0.22, EGY.blue, 0.26, 0.05 + i * 0.27, 0.68 - i * 0.17).box(0.32, 0.1, 0.12, EGY.white, 0.26, 0.14 + i * 0.27, 0.64 - i * 0.17);
  b.box(0.3, 0.24, 0.06, EGY.blue, -0.3, 0.13, 0.61).box(0.2, 0.19, 0.08, 0xffc060, -0.3, 0.11, 0.61, 0, 0, 0, { glow: true, grad: 0.8 });
  b.sph(0.13, EGY.teal, -0.36, 0.4, 0.5, 1, 0.75, 1.3, { seg: 8 }).sph(0.075, EGY.blue, -0.36, 0.4, 0.66, 1, 0.8, 0.9, { seg: 6 }); for (const sx of [-1, 1]) b.sph(0.024, 0xffffff, -0.36 + sx * 0.035, 0.44, 0.715, 1, 1, 0.6, { seg: 4 }).sph(0.04, EGY.gold, -0.36 + sx * 0.055, 0.485, 0.48, 1, 0.5, 1.4, { seg: 5 });
});
def('catStatue', 'low', 1.4, 0.98, 1.0, (b) => {
  // a black cat who sits so still she might be a statue, between two pots of lotus flowers
  b.box(0.6, 0.08, 0.6, EGY.stone, 0, 0.04, 0);
  sitCatInto(b, 0, 0.08, -0.02, 0.76);
  for (const sx of [-1, 1]) {
    b.cyl(0.16, 0.11, 0.26, EGY.blue, sx * 0.5, 0.13, 0.1, 0, 0, 0, { seg: 8 }).tor(0.16, 0.02, EGY.gold, sx * 0.5, 0.26, 0.1, PI / 2, 0, 0, { seg: 8, tseg: 3 }).cyl(0.012, 0.012, 0.26, EGY.palmD, sx * 0.5, 0.39, 0.1, 0, 0, 0, { seg: 3 });
    for (let i = 0; i < 5; i++) b.cone(0.045, 0.16, i % 2 ? 0xffc0d8 : 0xffffff, sx * 0.5 + Math.cos(i * 1.257) * 0.05, 0.58, 0.1 + Math.sin(i * 1.257) * 0.05, Math.sin(i * 1.257) * 0.5, 0, -Math.cos(i * 1.257) * 0.5, { seg: 4 });
  }
});
def('scarabChest', 'low', 1.4, 0.9, 1.0, (b) => {
  // a chest of treasure with its lid up
  b.box(1.0, 0.5, 0.66, EGY.blue, 0, 0.25, 0, 0, 0, 0, { grad: 0.85 });
  for (const x of [-0.5, -0.17, 0.17, 0.5]) b.box(0.06, 0.52, 0.68, EGY.gold, x, 0.25, 0);
  b.box(1.0, 0.07, 0.66, EGY.blue, 0, 0.72, -0.4, -1.1, 0, 0).box(1.04, 0.08, 0.08, EGY.gold, 0, 0.5, -0.33);
  for (let i = 0; i < 12; i++) b.cyl(0.085, 0.085, 0.025, EGY.gold, -0.36 + (i % 5) * 0.18, 0.52 + (i % 3) * 0.03, -0.18 + Math.floor(i / 5) * 0.16, 0.3 * (i % 3), i, 0.2, { seg: 7 });
  b.sph(0.1, EGY.teal, 0.05, 0.63, 0.05, 1, 0.6, 1.3, { seg: 6 }).sph(0.05, EGY.gold, 0.05, 0.63, 0.17, 1, 0.7, 1, { seg: 5 }).tor(0.13, 0.025, EGY.red, -0.3, 0.6, 0.02, PI / 2 - 0.3, 0, 0, { seg: 9, tseg: 3 }).sph(0.07, EGY.red, 0.34, 0.6, 0.1, 1, 1, 1, { seg: 5 });
  b.cyl(0.09, 0.09, 0.025, EGY.gold, 0.6, 0.02, 0.36, 0, 0, 0, { seg: 7 }).cyl(0.09, 0.09, 0.025, EGY.gold, -0.62, 0.02, 0.3, 0, 0, 0, { seg: 7 });
});
def('lotusPond', 'low', 1.4, 0.8, 1.2, (b) => {
  // a stone pool of lotus flowers, with a frog on a lily pad
  b.cyl(0.62, 0.66, 0.34, EGY.stone, 0, 0.17, 0, 0, 0, 0, { seg: 12, grad: 0.9 }).cyl(0.54, 0.54, 0.02, 0x5ab8e0, 0, 0.34, 0, 0, 0, 0, { seg: 12 }).tor(0.6, 0.05, EGY.stoneD, 0, 0.34, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 });
  for (let i = 0; i < 6; i++) b.box(0.1, 0.1, 0.02, [EGY.blue, EGY.red, EGY.teal][i % 3], Math.cos(i * 1.047 + 0.5) * 0.65, 0.17, Math.sin(i * 1.047 + 0.5) * 0.65, 0, -(i * 1.047 + 0.5) + PI / 2, 0);
  for (const [x, z, h] of [[-0.24, -0.1, 0.34], [0.26, -0.18, 0.24], [0.1, 0.24, 0.0]]) {
    b.cyl(0.16, 0.16, 0.015, EGY.palm, x + 0.14, 0.36, z + 0.1, 0, 0, 0, { seg: 7 });
    if (h) { b.cyl(0.012, 0.012, h, EGY.palmD, x, 0.35 + h / 2, z, 0, 0, 0, { seg: 3 }); for (let i = 0; i < 6; i++) b.cone(0.05, 0.18, i % 2 ? 0xffc0d8 : 0xffffff, x + Math.cos(i * 1.047) * 0.06, 0.4 + h, z + Math.sin(i * 1.047) * 0.06, Math.sin(i * 1.047) * 0.55, 0, -Math.cos(i * 1.047) * 0.55, { seg: 4 }); b.sph(0.04, EGY.gold, x, 0.38 + h, z, 1, 1, 1, { seg: 4 }); }
  }
  b.sph(0.09, 0x6fbf5a, 0.24, 0.44, 0.34, 1.1, 0.8, 1.2, { seg: 7 });
  for (const sx of [-1, 1]) b.sph(0.04, 0x6fbf5a, 0.24 + sx * 0.06, 0.52, 0.4, 1, 1, 1, { seg: 5 }).sph(0.02, EGY.eye, 0.24 + sx * 0.06, 0.53, 0.435, 1, 1, 0.5, { seg: 4 });
});
def('scribeDesk', 'low', 1.5, 0.98, 1.0, (b) => {
  // a big tablet of picture writing on a stand, with a pot of brushes, three paints and a mouse who has just signed it
  b.box(1.1, 0.12, 0.6, EGY.bark, -0.1, 0.06, -0.04).box(1.04, 0.84, 0.13, EGY.blue, -0.1, 0.52, -0.1, -0.16, 0, 0).box(0.92, 0.72, 0.13, 0xfaebc8, -0.1, 0.52, -0.075, -0.16, 0, 0);
  b.at(-0.1, 0.52, -0.005, 0, () => {
    b.sph(0.13, 0xffffff, -0.2, 0.18, 0.0, 1.5, 0.8, 0.16, { seg: 8 }).sph(0.07, EGY.blue, -0.2, 0.18, 0.02, 1, 1, 0.24, { seg: 6 }).box(0.42, 0.045, 0.03, EGY.black, -0.2, 0.3, -0.02);
    b.cyl(0.11, 0.11, 0.04, 0xf08a2a, 0.24, 0.2, -0.02, PI / 2, 0, 0, { seg: 10 }); for (let i = 0; i < 5; i++) b.box(0.13, 0.055, 0.03, EGY.teal, -0.32 + i * 0.105, -0.04, 0.02, 0, 0, i % 2 ? 0.7 : -0.7);
    b.sph(0.09, EGY.red, 0.28, -0.05, 0.02, 1.2, 0.8, 0.16, { seg: 6 }).cone(0.05, 0.1, EGY.red, 0.4, 0.0, 0.02, 0, 0, -PI / 2, { seg: 3 }); for (let i = 0; i < 4; i++) b.box(0.13, 0.13, 0.03, [EGY.red, EGY.blue, EGY.gold, EGY.teal][i], -0.3 + i * 0.2, -0.22, 0.05, 0, 0, i % 2 ? PI / 4 : 0);
  });
  b.cyl(0.13, 0.1, 0.24, EGY.red, 0.6, 0.12, 0.08, 0, 0, 0, { seg: 9 }).tor(0.13, 0.022, EGY.gold, 0.6, 0.24, 0.08, PI / 2, 0, 0, { seg: 9, tseg: 4 }); for (let i = 0; i < 3; i++) b.cyl(0.02, 0.02, 0.42, EGY.bark, 0.6 + (i - 1) * 0.06, 0.38, 0.08, 0, 0, (1 - i) * 0.22, { seg: 4 }).sph(0.04, [EGY.blue, EGY.red, EGY.teal][i], 0.6 + (i - 1) * 0.105, 0.6, 0.08, 1, 1.6, 1, { seg: 5 });
  for (let i = 0; i < 3; i++) b.cyl(0.09, 0.075, 0.1, EGY.white, -0.42 + i * 0.22, 0.05, 0.4, 0, 0, 0, { seg: 8 }).cyl(0.075, 0.075, 0.03, [EGY.blue, EGY.red, EGY.gold][i], -0.42 + i * 0.22, 0.1, 0.4, 0, 0, 0, { seg: 8 });
  b.sph(0.11, 0xb8a898, 0.34, 0.1, 0.42, 1, 0.95, 1.1, { seg: 7 }).sph(0.08, 0xb8a898, 0.34, 0.2, 0.48, 1, 0.9, 1.1, { seg: 7 }); for (const sx of [-1, 1]) b.sph(0.05, EGY.cheek, 0.34 + sx * 0.07, 0.27, 0.45, 1, 1, 0.4, { seg: 6 }).sph(0.016, EGY.eye, 0.34 + sx * 0.032, 0.22, 0.555, 1, 1, 0.6, { seg: 4 });
});
def('obelisk', 'tall', 1.6, 2.9, 1.1, (b) => {
  // a pointed stone covered in bright signs, with a golden tip, and a ginger cat and her kitten keeping it company
  b.box(1.16, 0.16, 1.0, EGY.stoneD, 0, 0.08, -0.05).box(0.94, 0.14, 0.84, EGY.teal, 0, 0.23, -0.05);
  obeliskInto(b, 0, 0.3, -0.05, 2.58, 0.44);
  sitCatInto(b, 0.54, 0, 0.36, 0.64, 0xe8a040, -0.3); sitCatInto(b, -0.52, 0, 0.4, 0.42, EGY.black, 0.3);
});
def('camelCalf', 'tall', 1.6, 2.7, 1.6, (b) => {
  // a young camel in her best blanket
  camelInto(b, -0.05, 0, -0.25, 1.12, -PI / 2 + 0.4);
});
def('potPalm', 'tall', 1.6, 2.95, 1.6, (b) => {
  // a date palm in a big painted pot, with a small monkey after the dates
  b.cyl(0.5, 0.34, 0.6, EGY.blue, 0, 0.3, 0, 0, 0, 0, { seg: 12, grad: 0.85 }).tor(0.5, 0.055, EGY.gold, 0, 0.6, 0, PI / 2, 0, 0, { seg: 12, tseg: 5 }).cyl(0.44, 0.44, 0.04, 0x8a5a34, 0, 0.58, 0, 0, 0, 0, { seg: 11 });
  for (let i = 0; i < 8; i++) b.at(0, 0.32, 0, i * 0.785, () => b.box(0.19, 0.19, 0.05, i % 2 ? EGY.red : EGY.gold, 0, 0, 0.42, 0.26, 0, PI / 4));
  datePalmInto(b, -0.12, 0.45, 0, 0.73, 0.4);
  b.at(0.02, 1.36, 0.2, 0.1, () => { const M = 0xa8703c, L = 0xf6d8b0; b.sph(0.16, M, 0, 0, 0, 1, 1.2, 0.9, { seg: 8 }).sph(0.15, M, 0, 0.26, 0.05, 1, 0.95, 0.95, { seg: 9 }).sph(0.11, L, 0, 0.24, 0.13, 1.05, 0.85, 0.7, { seg: 8 }); for (const s of [-1, 1]) b.sph(0.06, L, s * 0.16, 0.28, 0.03, 0.6, 1, 0.8, { seg: 6 }).sph(0.024, EGY.eye, s * 0.05, 0.29, 0.195, 1, 1.2, 0.6, { seg: 5 }).cap(0.04, 0.2, M, s * 0.15, s > 0 ? 0.2 : -0.02, 0.0, 0.2, 0, s > 0 ? -0.5 : 1.0, { seg: 5 }).cap(0.045, 0.14, M, s * 0.13, -0.18, 0.02, 0.5, 0, s * 0.7, { seg: 5 }); b.tor(0.035, 0.01, EGY.eye, 0, 0.21, 0.2, 0, 0, PI, { arc: PI, seg: 6, tseg: 3 }); taperInto(b, [[0, -0.12, -0.1, 0.03], [0.14, -0.34, -0.12, 0.028], [0.3, -0.24, -0.08, 0.026], [0.26, -0.1, -0.06, 0.024]], M, 6, 5); });
});
def('falconStatue', 'tall', 1.6, 2.9, 1.1, (b) => {
  // a plump golden falcon with folded wings of blue and red and a tall double crown, on a painted stand
  const G = EGY.gold;
  b.box(1.16, 0.14, 0.94, EGY.stoneD, 0, 0.07, 0).box(1.0, 0.66, 0.8, 0xf6e4b8, 0, 0.47, 0, 0, 0, 0, { grad: 0.86 }).box(1.12, 0.12, 0.92, EGY.teal, 0, 0.84, 0);
  for (let i = 0; i < 5; i++) b.box(0.13, 0.44, 0.04, [EGY.blue, EGY.red, G, EGY.red, EGY.blue][i], -0.36 + i * 0.18, 0.46, 0.41);
  b.sph(0.46, G, 0, 1.36, -0.02, 1, 1.12, 0.92, { seg: 12 }).sph(0.35, EGY.white, 0, 1.3, 0.2, 0.95, 1.08, 0.66, { seg: 10 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r % 2); i++) b.sph(0.055, 0xe8a040, (i - (2 - (r % 2)) / 2) * 0.17, 1.14 + r * 0.15, 0.405 - Math.abs(r - 1) * 0.02, 1, 0.7, 0.5, { seg: 5 });
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) b.sph(0.26 - i * 0.03, [EGY.blue, EGY.teal, EGY.red][i], sx * (0.43 + i * 0.02), 1.5 - i * 0.2, -0.04 - i * 0.1, 0.42, 1.25, 1.0, { seg: 8 });
    b.sph(0.13, 0xf09030, sx * 0.17, 0.94, 0.3, 1, 0.5, 1.5, { seg: 7 });
    b.sph(0.1, 0xffffff, sx * 0.14, 1.98, 0.27, 1, 1.05, 0.6, { seg: 8 }).sph(0.055, EGY.eye, sx * 0.135, 1.975, 0.33, 1, 1.15, 0.5, { seg: 6 }).box(0.24, 0.045, 0.05, EGY.blue, sx * 0.17, 2.1, 0.28, 0, 0, sx * -0.12).sph(0.06, EGY.cheek, sx * 0.24, 1.86, 0.25, 1, 0.7, 0.5, { seg: 5 });
  }
  b.sph(0.34, G, 0, 1.94, 0.02, 1, 0.92, 0.95, { seg: 11 }).cone(0.1, 0.22, 0xf09030, 0, 1.86, 0.4, PI * 0.62, 0, 0, { seg: 6 });
  b.cyl(0.27, 0.32, 0.28, EGY.red, 0, 2.3, -0.02, 0, 0, 0, { seg: 11 }).cyl(0.29, 0.29, 0.06, G, 0, 2.2, -0.02, 0, 0, 0, { seg: 11 }).cyl(0.13, 0.23, 0.34, 0xffffff, 0, 2.58, -0.04, 0, 0, 0, { seg: 10 }).sph(0.13, 0xffffff, 0, 2.77, -0.04, 1, 0.9, 1, { seg: 8 }).tor(0.09, 0.028, G, 0, 2.42, 0.26, 0, 0, 0, { seg: 8, tseg: 4 });
});
// For the mummies' maze: painted walls to run between, a case with its lid and the friendly mummy who lives in it.
[['A', EGY.blue], ['B', EGY.red]].forEach(([n, c]) => def('mazeWall' + n, 'tall', 2.0, 2.3, 4.0, (b) => {
  const St = 0xf6e4b8, D = 0xe0c080;
  b.box(1.9, 2.0, 3.98, St, 0, 1.02, 0, 0, 0, 0, { grad: 0.84 }).box(1.98, 0.22, 4.0, c, 0, 0.13, 0).box(2.0, 0.16, 4.0, EGY.teal, 0, 1.96, 0).box(2.06, 0.14, 4.0, EGY.gold, 0, 2.1, 0);
  for (let i = 0; i < 5; i++) b.box(1.7, 0.16, 0.5, i % 2 ? St : D, 0, 2.23, -1.6 + i * 0.8);
  // the pictures along both sides, and a big one on the end
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -1.6 + i * 0.8, k = i % 3; b.box(0.03, 0.05, 0.66, c, sx * 0.96, 0.44, z); if (k === 0) b.cyl(0.24, 0.24, 0.04, 0xf08a2a, sx * 0.96, 1.2, z, 0, 0, PI / 2, { seg: 10 }); else if (k === 1) b.sph(0.27, 0xffffff, sx * 0.96, 1.25, z, 0.08, 0.7, 1.1, { seg: 8 }).sph(0.13, EGY.blue, sx * 0.97, 1.25, z, 0.14, 1, 1, { seg: 6 }).box(0.04, 0.07, 0.6, EGY.black, sx * 0.96, 1.5, z); else for (let q = 0; q < 3; q++) b.box(0.04, 0.08, 0.3, EGY.teal, sx * 0.96, 1.0 + q * 0.22, z, 0.5, 0, 0); }
  b.box(1.5, 1.2, 0.05, 0xfff4d8, 0, 1.12, 2.0).box(1.6, 0.07, 0.07, c, 0, 1.74, 2.0).box(1.6, 0.07, 0.07, c, 0, 0.5, 2.0);
  if (n === 'A') b.sph(0.48, 0xffffff, 0, 1.12, 2.02, 1.25, 0.62, 0.07, { seg: 12 }).sph(0.24, EGY.blue, 0, 1.12, 2.04, 1, 1, 0.12, { seg: 10 }).sph(0.1, EGY.eye, 0, 1.12, 2.07, 1, 1, 0.12, { seg: 7 }).box(1.24, 0.09, 0.05, EGY.black, 0, 1.52, 2.03).box(0.09, 0.32, 0.05, EGY.black, 0.3, 0.76, 2.03, 0, 0, 0.3);
  else { b.sph(0.27, EGY.black, 0, 0.88, 2.03, 1, 1.2, 0.1, { seg: 9 }).sph(0.23, EGY.black, 0, 1.32, 2.04, 1.1, 0.9, 0.12, { seg: 9 }); for (const s of [-1, 1]) b.cone(0.09, 0.2, EGY.black, s * 0.15, 1.56, 2.03, 0, 0, s * -0.15, { seg: 3 }).sph(0.05, EGY.gold, s * 0.09, 1.34, 2.07, 1, 1.1, 0.3, { seg: 5 }); b.box(0.4, 0.07, 0.05, EGY.gold, 0, 1.12, 2.06).cyl(0.13, 0.13, 0.04, 0xf08a2a, 0.52, 1.42, 2.03, PI / 2, 0, 0, { seg: 9 }).cyl(0.13, 0.13, 0.04, 0xf08a2a, -0.52, 1.42, 2.03, PI / 2, 0, 0, { seg: 9 }); }
}));
def('pharaohCase', 'tall', 1.8, 2.9, 1.0, (b) => {
  // the case, open at the front: gold outside and midnight blue with stars inside
  b.box(1.7, 0.2, 1.0, EGY.stoneD, 0, 0.1, 0).box(1.5, 2.3, 0.16, EGY.gold, 0, 1.4, -0.4).box(1.3, 2.1, 0.05, 0x24348a, 0, 1.36, -0.3).cyl(0.75, 0.75, 0.16, EGY.gold, 0, 2.3, -0.4, PI / 2, 0, 0, { seg: 14 }).cyl(0.62, 0.62, 0.05, 0x24348a, 0, 2.28, -0.3, PI / 2, 0, 0, { seg: 13 });
  for (const sx of [-1, 1]) { b.box(0.14, 2.2, 0.76, EGY.gold, sx * 0.74, 1.3, -0.08); for (let i = 0; i < 5; i++) b.box(0.17, 0.16, 0.78, [EGY.blue, EGY.red, EGY.teal][i % 3], sx * 0.74, 0.5 + i * 0.42, -0.08); }
  for (let i = 0; i < 7; i++) b.add(new THREE.OctahedronGeometry(0.06, 0), 0xffe680, Math.cos(i * 2.4) * 0.48, 1.0 + i * 0.24, -0.26);
});
def('caseLid', 'deco', 1.6, 2.6, 0.3, (b) => {
  // its hinge is at the origin and it reaches to +x; the face on it is having a snooze
  const x = 0.76;
  b.box(1.44, 1.7, 0.16, EGY.gold, x, 1.05, 0).cyl(0.72, 0.72, 0.16, EGY.gold, x, 1.9, 0, PI / 2, 0, 0, { seg: 14 });
  for (let i = 0; i < 4; i++) b.box(1.3 - i * 0.06, 0.16, 0.2, [EGY.blue, EGY.red, EGY.teal, EGY.blue][i], x, 0.4 + i * 0.28, 0);
  b.sph(0.52, EGY.blue, x, 1.86, 0.06, 1.1, 1.05, 0.3, { seg: 12 }).sph(0.36, 0xf2c98a, x, 1.8, 0.14, 1, 1.05, 0.4, { seg: 11 }); for (const s of [-1, 1]) { b.tor(0.075, 0.02, EGY.eye, x + s * 0.14, 1.86, 0.28, 0, 0, PI, { arc: PI, seg: 7, tseg: 3 }).sph(0.05, EGY.cheek, x + s * 0.22, 1.72, 0.25, 1, 0.7, 0.4, { seg: 5 }); for (let i = 0; i < 3; i++) b.box(0.17, 0.08, 0.1, EGY.gold, x + s * 0.47, 1.6 + i * 0.2, 0.17); }
  b.tor(0.09, 0.02, 0x8a3a2a, x, 1.7, 0.28, 0, 0, PI, { arc: PI, seg: 7, tseg: 3 });
});
def('mummyPal', 'deco', 1.2, 2.2, 0.8, (b) => {
  // a round, cheerful mummy in untidy bandages, waving with both hands
  const M = 0xfff6e4, D = 0xe6d6b4;
  b.sph(0.42, M, 0, 0.86, 0, 1, 1.25, 0.8, { seg: 11 }).sph(0.4, M, 0, 1.6, 0.02, 1.02, 0.95, 0.9, { seg: 12 });
  for (let i = 0; i < 7; i++) { const y = 0.46 + i * 0.22, r = i < 4 ? 0.42 * Math.sqrt(Math.max(0.2, 1 - ((y - 0.86) / 0.56) ** 2)) : 0.42 * Math.sqrt(Math.max(0.2, 1 - ((y - 1.6) / 0.42) ** 2)); if (i === 5) continue; b.tor(r * (i === 6 ? 0.9 : 1), 0.035, D, 0, y, 0, PI / 2 + (i % 2 ? 0.1 : -0.1), 0, 0, { seg: 13, tseg: 4 }); }
  b.sph(0.34, 0x5a4a6a, 0, 1.63, 0.13, 1, 0.42, 0.72, { seg: 10 }); for (const s of [-1, 1]) b.sph(0.12, 0xffffff, s * 0.145, 1.64, 0.32, 1, 1.1, 0.6, { seg: 8 }).sph(0.062, EGY.eye, s * 0.135, 1.64, 0.385, 1, 1.15, 0.5, { seg: 6 }).sph(0.06, EGY.cheek, s * 0.25, 1.44, 0.29, 1, 0.7, 0.4, { seg: 5 }).cap(0.1, 0.36, M, s * 0.56, 1.32, 0.06, 0, 0, s * -0.75, { seg: 7 }).sph(0.13, M, s * 0.75, 1.56, 0.08, 1, 1, 1, { seg: 7 }).cyl(0.14, 0.13, 0.4, M, s * 0.18, 0.24, 0, 0, 0, 0, { seg: 8 }).sph(0.16, M, s * 0.18, 0.08, 0.08, 1, 0.6, 1.3, { seg: 7 }).box(0.09, 0.34, 0.025, D, s * 0.8, 1.32, 0.08, 0, 0, s * 0.2);
  b.tor(0.1, 0.022, 0x7a4a5a, 0, 1.45, 0.36, 0.1, 0, PI, { arc: PI, seg: 8, tseg: 3 }).sph(0.08, EGY.red, 0.0, 1.16, 0.36, 1, 1, 0.6, { seg: 6 }); for (const s of [-1, 1]) b.cone(0.1, 0.2, EGY.red, s * 0.14, 1.16, 0.34, 0, 0, s * PI / 2, { seg: 5 });
});
def('lotusColumn', 'tall', 1.4, 2.8, 1.0, (b) => {
  // a painted pillar that opens at the top like a flower
  b.cyl(0.42, 0.46, 0.16, EGY.stoneD, 0, 0.08, 0, 0, 0, 0, { seg: 12 }).cyl(0.3, 0.34, 2.0, EGY.stone, 0, 1.16, 0, 0, 0, 0, { seg: 12, grad: 0.9 });
  [[0.4, EGY.red], [0.56, EGY.gold], [0.72, EGY.blue], [1.3, EGY.teal], [1.46, EGY.gold], [1.9, EGY.red], [2.04, EGY.blue]].forEach(([y, c]) => b.cyl(0.345 - y * 0.02, 0.345 - y * 0.02, 0.12, c, 0, y, 0, 0, 0, 0, { seg: 12 }));
  b.cyl(0.58, 0.3, 0.42, EGY.teal, 0, 2.37, 0, 0, 0, 0, { seg: 12 }).box(1.0, 0.16, 1.0, EGY.stoneD, 0, 2.66, 0);
  for (let i = 0; i < 8; i++) b.cone(0.1, 0.4, i % 2 ? EGY.gold : EGY.red, Math.cos(i * 0.785) * 0.47, 2.36, Math.sin(i * 0.785) * 0.47, Math.sin(i * 0.785) * 0.6, 0, -Math.cos(i * 0.785) * 0.6, { seg: 4 });
  b.sph(0.1, EGY.blue, 0, 1.02, 0.33, 1.5, 0.9, 0.3, { seg: 6 }).sph(0.05, EGY.black, 0, 1.02, 0.35, 1, 1, 0.3, { seg: 5 });
});
def('scarabBall', 'low', 1.1, 1.0, 1.0, (b) => {
  // a beetle's great big ball rolling down the lane, with the beetle still holding on
  b.sph(0.5, EGY.sandD, 0, 0, 0, 1, 1, 1, { seg: 12 });
  for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, ph = Math.acos(1 - 2 * u), th = i * 2.4; b.sph(0.1, EGY.sand, Math.sin(ph) * Math.cos(th) * 0.46, Math.cos(ph) * 0.46, Math.sin(ph) * Math.sin(th) * 0.46, 1, 1, 1, { seg: 4 }); }
  b.sph(0.17, EGY.teal, 0, 0.5, 0.1, 1, 0.6, 1.3, { seg: 7 }).sph(0.09, EGY.gold, 0, 0.47, 0.32, 1, 0.7, 1, { seg: 5 }).box(0.01, 0.06, 0.4, EGY.gold, 0, 0.6, 0.08);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) b.cyl(0.015, 0.015, 0.2, EGY.black, sx * 0.2, 0.44, -0.06 + i * 0.14, 0, 0, sx * 1.0, { seg: 3 });
}, { center: true });
def('sunBall', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the falcon drops: a little golden sun, rolling
  b.sph(0.38, EGY.gold, 0, 0, 0, 1, 1, 1, { seg: 12, glow: true, grad: 0.85 });
  for (let i = 0; i < 10; i++) { const a = i * 0.628; b.sph(0.1, 0xffb347, 0, Math.cos(a) * 0.43, Math.sin(a) * 0.43, 1, 1, 1, { seg: 5 }); }
  for (const sx of [-1, 1]) b.sph(0.1, 0xffb347, sx * 0.4, 0, 0, 1, 1, 1, { seg: 5 });
}, { center: true });
def('babyCamel', 'low', 1.3, 0.98, 0.9, (b) => {
  // a baby camel trotting across in a tiny blanket; it faces +x
  camelInto(b, -0.12, 0, 0, 0.42);
});
def('falcon', 'deco', 2.2, 1.1, 1.4, (b) => {
  // a falcon in a striped headcloth, carrying a little sun
  const c = 0xc89850;
  b.sph(0.3, c, 0, 0, -0.05, 0.95, 0.85, 1.3, { seg: 9 }).sph(0.24, EGY.white, 0, -0.08, 0.06, 0.85, 0.7, 1.1, { seg: 7 }).sph(0.21, c, 0, 0.2, 0.4, 1, 0.95, 1, { seg: 8 });
  b.sph(0.225, EGY.blue, 0, 0.26, 0.34, 1.05, 0.9, 0.95, { seg: 8 });
  for (let i = 0; i < 3; i++) b.tor(0.2 - i * 0.02, 0.022, EGY.gold, 0, 0.22 + i * 0.09, 0.34, PI / 2, 0, 0, { seg: 8, tseg: 3 });
  for (const sx of [-1, 1]) b.sph(0.06, 0xffffff, sx * 0.1, 0.22, 0.56, 1, 1, 0.6, { seg: 5 }).sph(0.034, EGY.eye, sx * 0.1, 0.22, 0.59, 1, 1, 0.6, { seg: 4 }).box(0.09, 0.3, 0.05, EGY.blue, sx * 0.2, 0.06, 0.36).cyl(0.018, 0.018, 0.24, 0xffb347, sx * 0.1, -0.32, 0, 0, 0, sx * 0.25, { seg: 4 });
  b.cone(0.055, 0.15, 0xffb347, 0, 0.14, 0.62, PI * 0.65, 0, 0, { seg: 5 });
  for (let i = 0; i < 3; i++) b.box(0.12, 0.03, 0.34, i % 2 ? EGY.blue : c, (i - 1) * 0.12, -0.04, -0.52, 0.1, (i - 1) * -0.25, 0);
  b.sph(0.16, EGY.gold, 0, -0.56, 0, 1, 1, 1, { seg: 8, glow: true, grad: 0.85 });
}, {
  wings: (b, sx) => { for (let i = 0; i < 4; i++) b.sph(0.3 - i * 0.03, [0xc89850, EGY.blue, 0xc89850, EGY.gold][i], sx * (0.24 + i * 0.2), 0.02 - i * 0.01, -0.02 - i * 0.07, 1.1, 0.1, 0.62, { seg: 7 }); }, wingAt: [0.18, 0.08, -0.05],
});

// ---------- Ancient Rome ----------
export const ROM = { brick: 0xc8643a, brickD: 0xa84f30, roof: 0xd8703a, roofD: 0xb85a30, stucco: 0xf2d8a8, stuccoD: 0xe0b878, red: 0xc8282a, redD: 0x9a1f24, gold: 0xf2c230, purple: 0x7a3a9a, stone: 0xe0d6c0, stoneD: 0xb8ac98, pine: 0x3a7a4a, pineD: 0x2a5f3a, bark: 0x8a5a3a, bronze: 0xc88a3a, grape: 0x7a3a9a, leaf: 0x5fa84a, beak: 0xffa030, eye: 0x1b1f24, cheek: 0xff9ab0, water: 0x6fc8e8 };
// A goose, the proudest citizen of Rome, facing +z and about 1 s high. Options: ry, col, helmet (a soldier's, with a red crest), wreath, sash (a purple one), wave (one wing up).
export function gooseInto(b, x, y, z, s = 1, o = {}) {
  b.at(x, y, z, o.ry || 0, () => {
    const W = o.col || 0xffffff, BK = o.col ? ROM.gold : ROM.beak;
    b.sph(0.26, W, 0, 0.36, -0.04, 0.95, 0.9, 1.25, { seg: 9 }).cone(0.14, 0.3, W, 0, 0.46, -0.4, -1.1, 0, 0, { seg: 5 });
    for (let i = 0; i < 4; i++) b.sph(0.1 - i * 0.004, W, 0, 0.5 + i * 0.09, 0.14 + Math.sin(i * 0.5) * 0.03, 1, 1, 1, { seg: 6 });
    b.sph(0.13, W, 0, 0.86, 0.18, 1, 0.95, 1.05, { seg: 8 }).cone(0.06, 0.18, BK, 0, 0.83, 0.37, PI / 2, 0, 0, { seg: 5 });
    for (const sx of [-1, 1]) {
      b.sph(0.028, ROM.eye, sx * 0.085, 0.87, 0.28, 0.6, 1.2, 0.6, { seg: 4 }).sph(0.03, o.col ? W : ROM.cheek, sx * 0.105, 0.81, 0.25, 0.6, 0.7, 1, { seg: 4 });
      b.cyl(0.022, 0.022, 0.16, BK, sx * 0.1, 0.09, 0, 0, 0, 0, { seg: 4 }).sph(0.07, BK, sx * 0.1, 0.02, 0.05, 1, 0.3, 1.5, { seg: 5 });
      if (o.wave && sx > 0) b.sph(0.17, W, 0.32, 0.62, 0, 0.35, 1.3, 0.8, { seg: 6 });
      else b.sph(0.17, W, sx * 0.24, 0.38, -0.06, 0.35, 0.9, 1.3, { seg: 6 });
    }
    if (o.helmet) b.sph(0.14, ROM.bronze, 0, 0.97, 0.16, 1, 0.6, 1.05, { seg: 8 }).sph(0.16, ROM.red, 0, 1.06, 0.13, 0.25, 0.62, 1.1, { seg: 7 }).box(0.3, 0.025, 0.05, ROM.gold, 0, 0.93, 0.29);
    if (o.wreath) b.tor(0.115, 0.028, o.col ? ROM.gold : ROM.leaf, 0, 0.96, 0.16, PI / 2 - 0.25, 0, 0, { seg: 8, tseg: 4 });
    if (o.sash) b.tor(0.262, 0.035, ROM.purple, 0, 0.38, -0.02, 0, 0, 0.75, { seg: 10, tseg: 4 });
  }, s);
}
// An umbrella pine: a tall bare trunk and a wide flat top. About 3.6 s high.
export function stonePineInto(b, x, y, z, s = 1, a0 = 0) {
  b.at(x, y, z, a0, () => {
    b.cyl(0.1, 0.17, 2.8, ROM.bark, 0.08, 1.4, 0, 0, 0, -0.06, { seg: 6 });
    for (const [bx, bz, l] of [[0.5, 0.1, 0.9], [-0.4, -0.2, 0.8], [0.1, 0.5, 0.7]]) b.cyl(0.04, 0.06, l, ROM.bark, 0.16 + bx * 0.5, 2.9, bz * 0.5, bz * 1.1, 0, -bx * 1.4, { seg: 4 });
    b.sph(1.15, ROM.pine, 0.16, 3.15, 0, 1, 0.34, 1, { seg: 9 }).sph(0.8, ROM.pineD, 0.7, 3.3, 0.25, 1, 0.36, 1, { seg: 8 }).sph(0.75, ROM.pineD, -0.45, 3.32, -0.3, 1, 0.36, 1, { seg: 8 }).sph(0.6, ROM.pine, 0.2, 3.45, 0.1, 1, 0.4, 1, { seg: 7 });
  }, s);
}
// A cypress: a tall dark green spire. About 3.4 s high.
export function cypressInto(b, x, y, z, s = 1) {
  b.cyl(0.06 * s, 0.08 * s, 0.4 * s, ROM.bark, x, y + 0.2 * s, z, 0, 0, 0, { seg: 5 }).sph(0.42 * s, ROM.pineD, x, y + 0.8 * s, z, 1, 1.3, 1, { seg: 7 }).cone(0.4 * s, 2.7 * s, ROM.pineD, x, y + 2.05 * s, z, 0, 0, 0, { seg: 7 });
}
// A wall with a round-topped arch through it: w wide, h high and d thick, standing on (x, y, z) and facing +z. Each side of the
// opening is `pier` wide, and the round top springs from `spring` above the ground.
export function archWallInto(b, x, y, z, w, h, d, c, pier, spring, ry = 0, o) {
  const r = w / 2 - pier, s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-r, 0); s.lineTo(-r, spring); s.absarc(0, spring, r, PI, 0, true); s.lineTo(r, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }); g.translate(0, 0, -d / 2);
  b.add(g, c, x, y, z, 0, ry, 0, 1, 1, 1, o);
}
// A soldier's tall red shield with a golden middle and wings, standing up and facing +z.
export function shieldInto(b, x, y, z, rx, ry, s = 1) {
  b.at(x, y, z, ry, () => {
    b.box(0.5, 0.82, 0.06, ROM.red, 0, 0.41 * Math.cos(rx), 0.41 * Math.sin(rx), rx, 0, 0).sph(0.1, ROM.gold, 0, 0.41 * Math.cos(rx) - 0.05 * Math.sin(rx), 0.41 * Math.sin(rx) + 0.05 * Math.cos(rx), 1, 1, 0.6, { seg: 6 });
    for (const sy of [-1, 1]) for (const sx of [-1, 1]) { const u = 0.41 + sy * 0.2; b.box(0.16, 0.05, 0.02, ROM.gold, sx * 0.13, u * Math.cos(rx) - 0.035 * Math.sin(rx), u * Math.sin(rx) + 0.035 * Math.cos(rx), rx, 0, sx * sy * 0.5); }
    for (const sy of [0.03, 0.79]) b.box(0.5, 0.05, 0.07, ROM.gold, 0, sy * Math.cos(rx), sy * Math.sin(rx), rx, 0, 0);
  }, s);
}
// A bunch of grapes hanging down from (x, y, z), with a leaf at the top.
const grapesInto = (b, x, y, z, s = 1, c = ROM.grape) => {
  let n = 0;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) { const a = i * 6.28 / (4 - r) + r; b.sph(0.065 * s, n++ % 3 ? c : 0x9a5ac0, x + Math.cos(a) * (0.11 - r * 0.03) * s, y - (0.05 + r * 0.09) * s, z + Math.sin(a) * (0.11 - r * 0.03) * s, 1, 1, 1, { seg: 5 }); }
  b.sph(0.1 * s, ROM.leaf, x + 0.06 * s, y + 0.02 * s, z, 1.2, 0.25, 1, { seg: 5 });
};
// A round loaf scored into wedges.
const loafInto = (b, x, y, z, r) => { b.sph(r, 0xd8a058, x, y, z, 1, 0.5, 1, { seg: 9 }); for (let i = 0; i < 4; i++) b.box(r * 1.8, 0.012, 0.02, 0xb88040, x, y + r * 0.47, z, 0, i * 0.785, 0); };
def('helmetPair', 'low', 1.4, 0.92, 1.0, (b) => {
  // two soldiers' helmets with red crests, polished and waiting on a bench
  b.box(1.24, 0.08, 0.56, ROM.bark, 0, 0.3, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.08, 0.28, 0.08, 0x7a4f30, sx * 0.52, 0.14, sz * 0.2);
  for (const sx of [-1, 1]) {
    const x = sx * 0.32;
    b.sph(0.23, ROM.bronze, x, 0.56, 0, 1, 0.95, 1.05, { seg: 10 }).cyl(0.245, 0.26, 0.06, ROM.gold, x, 0.45, 0, 0, 0, 0, { seg: 10 }).box(0.34, 0.04, 0.1, ROM.gold, x, 0.47, 0.25);
    for (const s2 of [-1, 1]) b.box(0.03, 0.2, 0.14, ROM.bronze, x + s2 * 0.22, 0.4, 0.1);
    for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; b.box(0.05, 0.18, 0.09, i % 2 ? ROM.red : ROM.redD, x, 0.56 + Math.cos(a) * 0.3, Math.sin(a) * 0.31, a, 0, 0); }
  }
  b.cyl(0.1, 0.1, 0.56, ROM.red, 0, 0.1, 0.4, 0, 0, PI / 2, { seg: 7 }).tor(0.1, 0.02, ROM.gold, 0, 0.1, 0.4, 0, PI / 2, 0, { seg: 7, tseg: 3 });
});
def('mosaicFountain', 'low', 1.5, 1.05, 1.3, (b) => {
  // a little fountain with a mosaic all round the rim, and a goldy-bronze goose having a splash in it
  b.cyl(0.7, 0.74, 0.1, ROM.stoneD, 0, 0.05, 0, 0, 0, 0, { seg: 18 }).cyl(0.64, 0.6, 0.36, 0xf4e8d4, 0, 0.24, 0, 0, 0, 0, { seg: 18, grad: 0.9 }).tor(0.62, 0.065, ROM.stone, 0, 0.42, 0, PI / 2, 0, 0, { seg: 20, tseg: 6 }).cyl(0.58, 0.58, 0.02, 0x58b8dc, 0, 0.43, 0, 0, 0, 0, { seg: 18 }).cyl(0.36, 0.36, 0.02, 0xa8e4f4, 0, 0.437, 0, 0, 0, 0, { seg: 16 });
  for (let i = 0; i < 24; i++) for (let q = 0; q < 2; q++) { const a = (i + q * 0.5) * PI / 12; b.box(0.1, 0.1, 0.02, [ROM.red, ROM.gold, 0x2f6fd8, 0xffffff][(i + q) % 4], Math.cos(a) * 0.635, 0.19 + q * 0.12, Math.sin(a) * 0.635, 0, -a + PI / 2, PI / 4, { sharp: true }); }
  gooseInto(b, 0, 0.34, -0.04, 0.72, { ry: 0.25, wreath: true, wave: true });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; for (let q = 0; q < 4; q++) b.sph(0.05 - q * 0.006, 0xe4faff, Math.cos(a) * (0.26 + q * 0.085), 0.52 + q * 0.13 - q * q * 0.05, Math.sin(a) * (0.26 + q * 0.085), 1, 1.3, 1, { seg: 5, glow: true }); }
});
def('grapeBowl', 'low', 1.4, 0.9, 1.0, (b) => {
  // a feast laid out: a big bronze bowl of grapes and figs, and a jug
  b.cyl(0.6, 0.6, 0.06, ROM.stone, 0, 0.36, 0, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 3; i++) b.cyl(0.04, 0.03, 0.36, ROM.bronze, Math.cos(i * 2.094 + 0.5) * 0.42, 0.17, Math.sin(i * 2.094 + 0.5) * 0.42, 0, 0, 0, { seg: 5 }).sph(0.05, ROM.bronze, Math.cos(i * 2.094 + 0.5) * 0.42, 0.03, Math.sin(i * 2.094 + 0.5) * 0.42, 1.2, 0.6, 1.2, { seg: 5 });
  b.cyl(0.36, 0.16, 0.2, ROM.bronze, -0.1, 0.49, 0, 0, 0, 0, { seg: 10 }).tor(0.36, 0.025, ROM.gold, -0.1, 0.59, 0, PI / 2, 0, 0, { seg: 10, tseg: 3 });
  grapesInto(b, -0.2, 0.76, 0.1, 1.1); grapesInto(b, 0.06, 0.72, -0.08, 1.0, 0x8fc85a); grapesInto(b, -0.3, 0.62, 0.36, 0.9);
  for (let i = 0; i < 3; i++) b.sph(0.08, i % 2 ? 0x6a3a6a : 0x9a4a7a, -0.3 + i * 0.16, 0.66, -0.16, 1, 1.15, 1, { seg: 5 });
  b.sph(0.14, ROM.roof, 0.38, 0.54, 0.06, 1, 1.15, 1, { seg: 8 }).cyl(0.05, 0.07, 0.16, ROM.roof, 0.38, 0.74, 0.06, 0, 0, 0, { seg: 6 }).tor(0.07, 0.016, ROM.roof, 0.47, 0.68, 0.06, 0, 0, 0, { seg: 6, tseg: 3 });
});
def('shieldStack', 'low', 1.6, 1.0, 1.1, (b) => {
  // the famous "tortoise": geese hiding under a roof of shields, sure that nobody can see them
  const sh = (x, y, z, rx, ry, rz) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), p = (dx, dy, dz) => { const v = new THREE.Vector3(dx, dy, dz).applyQuaternion(q); return [x + v.x, y + v.y, z + v.z]; }, part = (w, h, d, c, dx, dy, dz, e = 0) => b.box(w, h, d, c, ...p(dx, dy, dz), rx, ry, rz + e);
    part(0.52, 0.66, 0.07, ROM.red, 0, 0, 0); for (const s of [-1, 1]) { part(0.54, 0.055, 0.085, ROM.gold, 0, s * 0.32, 0); part(0.055, 0.66, 0.085, ROM.gold, s * 0.25, 0, 0); } for (const e of [0.75, -0.75]) part(0.055, 0.5, 0.085, 0xffd860, 0, 0, 0.002, e); b.sph(0.1, ROM.gold, ...p(0, 0, 0.05), 1, 1, 1, { seg: 9 }); };
  for (let i = 0; i < 3; i++) sh((i - 1) * 0.53, 0.36, 0.42, -0.12, 0, 0);
  for (let i = 0; i < 3; i++) for (let q = 0; q < 1; q++) sh((i - 1) * 0.53, 0.8, 0.06, -PI / 2 + 0.28, 0, 0);
  for (const sx of [-1, 1]) sh(sx * 0.8, 0.36, 0, 0, sx * PI / 2, 0);
  b.box(1.4, 0.5, 0.7, ROM.redD, 0, 0.3, 0);
  // eyes and beaks in the gap, and one goose who has popped up for a look
  for (const x of [-0.54, 0.5]) { b.sph(0.13, 0xffffff, x, 0.76, 0.36, 1.1, 0.85, 1, { seg: 9 }).cone(0.055, 0.17, ROM.beak, x, 0.73, 0.52, PI / 2, 0, 0, { seg: 5 }); for (const s of [-1, 1]) b.sph(0.034, ROM.eye, x + s * 0.06, 0.8, 0.46, 0.8, 1.2, 0.5, { seg: 5 }); }
  gooseInto(b, 0.02, 0.24, -0.12, 0.88, { helmet: true, ry: -0.2 });
  for (let i = 0; i < 6; i++) b.sph(0.07, ROM.beak, -0.6 + i * 0.24, 0.03, 0.47, 1, 0.45, 1.5, { seg: 6 });
});
def('gooseGuards', 'low', 1.4, 0.98, 0.9, (b) => {
  // two geese in helmets, standing to attention
  gooseInto(b, -0.32, 0, 0, 0.84, { helmet: true, ry: 0.15 }); gooseInto(b, 0.32, 0, 0, 0.84, { helmet: true, ry: -0.15 });
  b.box(1.2, 0.03, 0.5, ROM.red, 0, 0.015, 0.02).box(1.2, 0.035, 0.06, ROM.gold, 0, 0.018, 0.26);
});
def('breadTray', 'low', 1.4, 0.85, 1.0, (b) => {
  // a baker's table: round loaves, a wheel of cheese and a jar of oil
  b.box(1.2, 0.08, 0.7, ROM.bark, 0, 0.4, 0).box(1.24, 0.03, 0.74, ROM.red, 0, 0.455, 0);
  for (const sx of [-1, 1]) b.box(0.1, 0.4, 0.6, 0x7a4f30, sx * 0.5, 0.2, 0);
  loafInto(b, -0.34, 0.54, 0.12, 0.2); loafInto(b, 0.02, 0.54, 0.14, 0.2); loafInto(b, -0.16, 0.68, 0.1, 0.18); loafInto(b, -0.3, 0.53, -0.2, 0.16);
  b.cyl(0.18, 0.18, 0.12, 0xf2d060, 0.36, 0.53, 0.16, 0, 0, 0, { seg: 10 }).cyl(0.12, 0.08, 0.26, ROM.roof, 0.34, 0.6, -0.18, 0, 0, 0, { seg: 7 }).cyl(0.06, 0.08, 0.08, ROM.roof, 0.34, 0.77, -0.18, 0, 0, 0, { seg: 6 });
});
def('eagleStandard', 'tall', 1.3, 2.9, 1.0, (b) => {
  // the army's golden eagle on a pole, with a red banner, and a goose to look after it
  b.cyl(0.26, 0.3, 0.16, ROM.stoneD, -0.12, 0.08, 0, 0, 0, 0, { seg: 8 }).cyl(0.035, 0.035, 2.3, ROM.bark, -0.12, 1.3, 0, 0, 0, 0, { seg: 5 });
  for (let i = 0; i < 3; i++) b.cyl(0.12, 0.12, 0.04, ROM.gold, -0.12, 1.0 + i * 0.22, 0.04, PI / 2, 0, 0, { seg: 9 });
  b.box(0.6, 0.5, 0.04, ROM.red, -0.12, 1.92, 0.04).box(0.64, 0.05, 0.05, ROM.gold, -0.12, 2.18, 0.04).tor(0.14, 0.03, ROM.gold, -0.12, 1.94, 0.07, 0, 0, 0, { seg: 9, tseg: 3 });
  for (let i = 0; i < 5; i++) b.cone(0.05, 0.12, ROM.gold, -0.36 + i * 0.12, 1.62, 0.04, PI, 0, 0, { seg: 3 });
  b.sph(0.15, ROM.gold, -0.12, 2.56, 0, 0.9, 1.1, 0.9, { seg: 8, grad: 0.85 }).sph(0.1, ROM.gold, -0.12, 2.76, 0.05, 1, 1, 1, { seg: 7 }).cone(0.035, 0.1, ROM.bronze, -0.12, 2.74, 0.16, PI * 0.6, 0, 0, { seg: 4 });
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) b.sph(0.16, i % 2 ? ROM.bronze : ROM.gold, -0.12 + sx * (0.2 + i * 0.13), 2.62 + i * 0.07, -0.02, 1, 0.9 - i * 0.2, 0.25, { seg: 6 });
  gooseInto(b, 0.34, 0, 0.1, 0.9, { helmet: true, ry: -0.2 });
});
def('victoryColumn', 'tall', 1.4, 2.95, 1.1, (b) => {
  // a fluted column with a red ribbon and a garland wound up it, and a fine golden goose on the top
  b.box(1.04, 0.2, 1.04, ROM.stoneD, 0, 0.1, 0).box(0.9, 0.34, 0.9, 0xf4e8d4, 0, 0.36, 0, 0, 0, 0, { grad: 0.9 }).tor(0.36, 0.08, ROM.stone, 0, 0.58, 0, PI / 2, 0, 0, { seg: 16, tseg: 6 });
  for (const sz of [-1, 1]) b.tor(0.11, 0.03, ROM.gold, 0, 0.36, sz * 0.46, 0, 0, 0, { seg: 12, tseg: 4 });
  b.cyl(0.27, 0.31, 1.3, 0xe8dcc6, 0, 1.24, 0, 0, 0, 0, { seg: 12 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.cyl(0.045, 0.052, 1.3, 0xfdf6e8, Math.cos(a) * 0.285, 1.24, Math.sin(a) * 0.285, 0, 0, 0, { seg: 5 }); }
  for (let i = 0; i < 34; i++) { const a = i * 0.42, y = 0.68 + i * 0.034; b.sph(0.062, i % 5 === 2 ? 0xff6f8f : i % 5 === 4 ? 0xffffff : i % 2 ? 0x5fa84a : 0x7fc060, Math.cos(a) * 0.36, y, Math.sin(a) * 0.36, 1.2, 0.8, 1.2, { seg: 5 }); }
  b.tor(0.32, 0.055, ROM.gold, 0, 1.9, 0, PI / 2, 0, 0, { seg: 16, tseg: 5 }).cyl(0.46, 0.3, 0.16, 0xf4e8d4, 0, 2.0, 0, 0, 0, 0, { seg: 14 }).box(0.92, 0.1, 0.92, ROM.stone, 0, 2.12, 0);
  for (const sx of [-1, 1]) b.tor(0.1, 0.045, 0xf4e8d4, sx * 0.4, 1.98, 0.36, 0, 0, 0, { seg: 10, tseg: 5 });
  gooseInto(b, 0, 2.15, -0.02, 0.86, { col: ROM.gold, wreath: true, wave: true });
});
def('togaStatue', 'tall', 1.4, 2.8, 1.0, (b) => {
  // a marble goose in a purple sash and a wreath, making a speech
  b.box(0.95, 0.9, 0.85, ROM.stoneD, 0, 0.45, 0, 0, 0, 0, { grad: 0.88 }).box(1.06, 0.1, 0.96, ROM.stone, 0, 0.95, 0).box(1.06, 0.1, 0.96, ROM.stone, 0, 0.05, 0);
  b.tor(0.2, 0.04, ROM.gold, 0, 0.5, 0.44, 0, 0, 0, { seg: 10, tseg: 4 });
  for (let i = 0; i < 6; i++) b.sph(0.05, ROM.leaf, Math.cos(i * 1.047) * 0.2, 0.5 + Math.sin(i * 1.047) * 0.2, 0.46, 1.3, 0.7, 0.5, { seg: 4 });
  gooseInto(b, 0, 1.0, 0, 1.7, { col: ROM.stone, wreath: true, sash: true, wave: true });
});
def('pinePlanter', 'tall', 1.6, 3.0, 1.6, (b) => {
  // an umbrella pine in a carved stone tub with a mosaic band, flowers round its foot, and a gosling on the rim
  b.cyl(0.62, 0.66, 0.1, ROM.stoneD, 0, 0.05, 0, 0, 0, 0, { seg: 16 }).cyl(0.6, 0.46, 0.5, 0xf4e8d4, 0, 0.35, 0, 0, 0, 0, { seg: 16, grad: 0.88 }).tor(0.6, 0.065, ROM.stone, 0, 0.6, 0, PI / 2, 0, 0, { seg: 18, tseg: 6 }).cyl(0.56, 0.56, 0.03, 0x6a4a30, 0, 0.6, 0, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 14; i++) { const a = i * PI / 7; b.box(0.13, 0.13, 0.03, [ROM.red, ROM.gold, 0x2f6fd8][i % 3], Math.cos(a) * 0.55, 0.37, Math.sin(a) * 0.55, 0, -a + PI / 2, PI / 4, { sharp: true }); }
  for (let i = 0; i < 12; i++) { const a = i * 0.524; b.sph(0.11, i % 2 ? 0x5fa04a : [0xff7aa0, 0xffffff, 0xffb040][(i >> 1) % 3], Math.cos(a) * 0.42, 0.68 + (i % 2 ? 0 : 0.07), Math.sin(a) * 0.42, 1, 0.8, 1, { seg: 6 }); }
  b.cyl(0.09, 0.15, 1.7, 0xa86a44, 0.03, 1.42, 0, 0, 0, -0.04, { seg: 8 }); for (const [x, z, r] of [[0.32, 0.1, -0.8], [-0.3, -0.1, 0.8], [0.05, 0.3, -0.1]]) b.cyl(0.045, 0.07, 0.6, 0xa86a44, x * 0.7, 2.28, z * 0.7, z * 1.6, 0, r, { seg: 5 });
  for (const [x, y, z, r, c] of [[0, 2.55, 0, 0.6, 0x3f7f4c], [0.42, 2.52, 0.15, 0.42, 0x4f9458], [-0.42, 2.54, -0.05, 0.44, 0x4f9458], [0.05, 2.5, 0.42, 0.4, 0x3f7f4c], [-0.05, 2.52, -0.4, 0.4, 0x3f7f4c], [0.1, 2.74, 0.05, 0.46, 0x6aac66], [-0.25, 2.7, 0.2, 0.3, 0x6aac66]]) b.sph(r, c, x, y, z, 1, 0.48, 1, { seg: 10, grad: 0.72 });
  for (let i = 0; i < 4; i++) b.sph(0.07, 0xa86a34, Math.cos(i * 1.7 + 0.8) * 0.5, 2.38, Math.sin(i * 1.7 + 0.8) * 0.45, 0.8, 1.2, 0.8, { seg: 6 });
  b.sph(0.13, 0xffdf70, 0.3, 0.8, 0.5, 1, 0.9, 1.1, { seg: 9 }).sph(0.095, 0xffdf70, 0.3, 0.97, 0.55, 1, 1, 1, { seg: 9 }).cone(0.035, 0.09, ROM.beak, 0.3, 0.96, 0.67, PI / 2, 0, 0, { seg: 5 }); for (const s of [-1, 1]) b.sph(0.018, ROM.eye, 0.3 + s * 0.045, 0.99, 0.635, 1, 1.2, 0.6, { seg: 4 });
});
def('archDoor', 'tall', 1.7, 2.9, 0.9, (b) => {
  // the baker's front door: a brick arch with a tiled porch, a lantern each side, a basket of loaves, and a goose at the half-door
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) b.box(0.34, 0.24, 0.56, i % 2 ? ROM.brick : 0xe08a5c, sx * 0.64, 0.13 + i * 0.25, 0);
  b.box(1.0, 1.7, 0.2, 0x4a3228, 0, 0.95, -0.12).cyl(0.5, 0.5, 0.2, 0x4a3228, 0, 1.75, -0.12, PI / 2, 0, 0, { seg: 14 });
  for (let i = 0; i < 9; i++) { const a = i * PI / 8; b.box(0.3, 0.22, 0.56, i % 2 ? ROM.brick : i === 4 ? ROM.stone : 0xe08a5c, Math.cos(a) * 0.64, 1.78 + Math.sin(a) * 0.62, 0, 0, 0, a); }
  b.box(1.06, 0.85, 0.12, 0x3f9a6a, 0, 0.44, 0.12).box(1.14, 0.1, 0.26, 0xf4e8d4, 0, 0.9, 0.14); for (const sx of [-1, 1]) b.box(0.4, 0.6, 0.03, 0x56b884, sx * 0.24, 0.44, 0.185);
  b.tor(0.13, 0.035, ROM.gold, 0, 0.5, 0.22, 0, 0, 0, { seg: 12, tseg: 5 });
  gooseInto(b, 0, 0.72, -0.1, 1.05, { wreath: true, ry: 0.1 });
  for (let i = 0; i < 4; i++) loafInto(b, -0.36 + i * 0.24, 1.02, 0.2, 0.12);
  // the porch: rows of round tiles
  b.box(1.74, 0.1, 0.86, ROM.stone, 0, 2.46, 0.06); for (let i = 0; i < 7; i++) for (const sz of [-1, 1]) b.cyl(0.13, 0.13, 0.56, i % 2 ? ROM.roof : 0xe88a54, -0.75 + i * 0.25, 2.66, 0.06 + sz * 0.21, PI / 2 + sz * 0.55, 0, 0, { seg: 8 }); b.cyl(0.1, 0.1, 1.74, ROM.roofD, 0, 2.8, 0.06, 0, 0, PI / 2, { seg: 8 });
  for (const sx of [-1, 1]) b.cyl(0.02, 0.02, 0.24, ROM.eye, sx * 0.7, 2.3, 0.4, 0, 0, 0, { seg: 4 }).sph(0.1, 0xffd070, sx * 0.7, 2.1, 0.4, 1, 1.2, 1, { seg: 8, glow: true }).cone(0.12, 0.1, ROM.bronze, sx * 0.7, 2.24, 0.4, 0, 0, 0, { seg: 8 });
});
def('chariotWheel', 'low', 1.2, 1.0, 1.0, (b) => {
  // a pair of chariot wheels that got away, rolling down the lane on their axle
  b.cyl(0.05, 0.05, 1.1, ROM.bark, 0, 0, 0, 0, 0, PI / 2, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.tor(0.44, 0.06, ROM.red, sx * 0.4, 0, 0, 0, PI / 2, 0, { seg: 14, tseg: 5 }).tor(0.49, 0.025, ROM.gold, sx * 0.4, 0, 0, 0, PI / 2, 0, { seg: 14, tseg: 3 }).cyl(0.11, 0.11, 0.16, ROM.gold, sx * 0.4, 0, 0, 0, 0, PI / 2, { seg: 8 }).sph(0.07, ROM.gold, sx * 0.56, 0, 0, 1, 1, 1, { seg: 5 });
    for (let i = 0; i < 4; i++) b.box(0.05, 0.84, 0.05, i % 2 ? ROM.gold : ROM.bronze, sx * 0.4, 0, 0, i * 0.785, 0, 0);
  }
}, { center: true });
def('bigGrape', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the eagle drops: one enormous grape, rolling
  b.sph(0.4, ROM.grape, 0, 0, 0, 1, 1, 1, { seg: 12, grad: 0.85 }).sph(0.1, 0xb07ad0, 0.18, 0.24, 0.2, 1, 1, 1, { seg: 5 }).cyl(0.03, 0.03, 0.16, ROM.bark, 0, 0.44, 0, 0, 0, 0, { seg: 4 }).sph(0.16, ROM.leaf, 0.1, 0.46, 0, 1.3, 0.2, 0.9, { seg: 5 });
}, { center: true });
def('gooseChariot', 'low', 1.3, 0.98, 0.9, (b) => {
  // a goose out for a drive in a little red chariot pulled by two goslings; it faces +x
  b.box(0.5, 0.06, 0.52, ROM.bark, -0.22, 0.24, 0).box(0.06, 0.36, 0.56, ROM.red, 0.04, 0.44, 0).box(0.06, 0.06, 0.6, ROM.gold, 0.04, 0.64, 0).cyl(0.02, 0.02, 0.5, ROM.bark, 0.3, 0.22, 0, 0, 0, PI / 2 + 0.1, { seg: 4 });
  for (const sz of [-1, 1]) {
    b.box(0.5, 0.3, 0.05, ROM.red, -0.2, 0.42, sz * 0.27).box(0.5, 0.05, 0.06, ROM.gold, -0.2, 0.58, sz * 0.27);
    b.tor(0.2, 0.035, ROM.gold, -0.24, 0.22, sz * 0.34, 0, 0, 0, { seg: 10, tseg: 4 }).sph(0.05, ROM.gold, -0.24, 0.22, sz * 0.36, 1, 1, 1, { seg: 5 });
    for (let i = 0; i < 3; i++) b.box(0.03, 0.38, 0.02, ROM.bronze, -0.24, 0.22, sz * 0.34, 0, 0, i * 1.047);
    b.sph(0.1, 0xffe27a, 0.5, 0.14, sz * 0.14, 1.2, 1, 1, { seg: 6 }).sph(0.075, 0xffe27a, 0.58, 0.27, sz * 0.14, 1, 1, 1, { seg: 6 }).cone(0.03, 0.08, ROM.beak, 0.67, 0.26, sz * 0.14, 0, 0, -PI / 2, { seg: 4 }).sph(0.016, ROM.eye, 0.62, 0.3, sz * 0.14 + 0.055, 1, 1, 1, { seg: 4 }).sph(0.016, ROM.eye, 0.62, 0.3, sz * 0.14 - 0.055, 1, 1, 1, { seg: 4 });
  }
  gooseInto(b, -0.24, 0.27, 0, 0.58, { helmet: true, ry: PI / 2 });
});
def('aquila', 'deco', 2.2, 1.1, 1.4, (b) => {
  // a golden eagle in a laurel wreath, carrying an enormous grape
  const G = 0xd8a030, GL = 0xf2c860;
  b.sph(0.3, G, 0, 0, -0.05, 0.95, 0.85, 1.3, { seg: 9 }).sph(0.24, GL, 0, -0.08, 0.08, 0.85, 0.7, 1.1, { seg: 7 }).sph(0.21, GL, 0, 0.2, 0.4, 1, 0.95, 1, { seg: 8 });
  b.tor(0.17, 0.035, ROM.leaf, 0, 0.3, 0.38, PI / 2 - 0.3, 0, 0, { seg: 9, tseg: 4 }).cone(0.06, 0.16, ROM.beak, 0, 0.14, 0.62, PI * 0.65, 0, 0, { seg: 5 });
  for (const sx of [-1, 1]) b.sph(0.06, 0xffffff, sx * 0.1, 0.22, 0.56, 1, 1, 0.6, { seg: 5 }).sph(0.034, ROM.eye, sx * 0.1, 0.22, 0.59, 1, 1, 0.6, { seg: 4 }).sph(0.04, ROM.cheek, sx * 0.15, 0.14, 0.55, 0.7, 0.7, 0.6, { seg: 4 }).cyl(0.018, 0.018, 0.24, ROM.beak, sx * 0.1, -0.32, 0, 0, 0, sx * 0.25, { seg: 4 });
  for (let i = 0; i < 3; i++) b.box(0.12, 0.03, 0.34, i % 2 ? ROM.red : G, (i - 1) * 0.12, -0.04, -0.52, 0.1, (i - 1) * -0.25, 0);
  b.sph(0.17, ROM.grape, 0, -0.58, 0, 1, 1, 1, { seg: 8, grad: 0.85 }).sph(0.07, ROM.leaf, 0.05, -0.42, 0, 1.3, 0.25, 0.9, { seg: 5 });
}, {
  wings: (b, sx) => { for (let i = 0; i < 4; i++) b.sph(0.3 - i * 0.03, [0xd8a030, 0xf2c860, 0xd8a030, ROM.red][i], sx * (0.24 + i * 0.2), 0.02 - i * 0.01, -0.02 - i * 0.07, 1.1, 0.1, 0.62, { seg: 7 }); }, wingAt: [0.18, 0.08, -0.05],
});

// ----- the set piece "Chariot race!" -----
// Racing chariots seen from behind, one for each of the four teams of old Rome (red, blue, green and white): two geese pull and one drives, with a cloak streaming.
['Red', 'Blue', 'Green', 'White'].forEach((n, i) => def('raceCar' + n, 'tall', 1.9, 2.3, 2.6, (b) => {
  const T = [0xe03a34, 0x2f78e0, 0x3fa85a, 0xf8f4ec][i], D = [0xa82428, 0x1f54a8, 0x2a7a40, 0xd0c4b4][i], z0 = 0.55;
  b.box(1.3, 0.1, 1.0, ROM.bark, 0, 0.5, z0).cyl(0.7, 0.62, 0.8, T, 0, 0.95, z0 - 0.42, 0, 0, 0, { seg: 16, open: true }).box(1.4, 0.12, 0.12, ROM.gold, 0, 1.36, z0 - 0.62);
  for (const sx of [-1, 1]) {
    b.box(0.1, 0.72, 0.9, T, sx * 0.64, 0.9, z0 + 0.05).box(0.14, 0.1, 0.96, ROM.gold, sx * 0.64, 1.28, z0 + 0.05).sph(0.13, ROM.gold, sx * 0.7, 0.92, z0 + 0.1, 0.4, 1, 1, { seg: 8 });
    b.tor(0.46, 0.075, D, sx * 0.84, 0.5, z0 + 0.1, 0, PI / 2, 0, { seg: 18, tseg: 5 }).tor(0.5, 0.035, ROM.gold, sx * 0.84, 0.5, z0 + 0.1, 0, PI / 2, 0, { seg: 18, tseg: 4 }).cyl(0.12, 0.12, 0.2, ROM.gold, sx * 0.86, 0.5, z0 + 0.1, 0, 0, PI / 2, { seg: 9 }); for (let q = 0; q < 4; q++) b.box(0.05, 0.88, 0.06, ROM.gold, sx * 0.84, 0.5, z0 + 0.1, q * PI / 4, 0, 0);
    gooseInto(b, sx * 0.42, 0, -0.95, 1.15, { ry: PI }); b.box(0.05, 0.05, 1.0, D, sx * 0.4, 0.98, -0.42, -0.25).tor(0.18, 0.035, T, sx * 0.42, 0.6, -1.12, PI / 2, 0, 0, { seg: 10, tseg: 4 });
  }
  gooseInto(b, 0, 0.55, z0 - 0.05, 1.35, { ry: PI, helmet: true });
  b.sph(0.2, T, 0, 2.02, z0 - 0.2, 0.32, 0.72, 1.25, { seg: 9 });      // a crest in the team's own colour
  for (let q = 0; q < 4; q++) b.box(0.6 + q * 0.11, 0.36, 0.06, q % 2 ? D : T, 0, 1.5 - q * 0.17, z0 + 0.38 + q * 0.18, -0.85 - q * 0.05, 0, 0);      // the cloak
}));
// a hurdle on the race track: a striped pole on two little columns, hung with laurel
def('chariotHurdle', 'low', 2.1, 0.8, 0.5, (b) => {
  for (const sx of [-1, 1]) b.box(0.34, 0.1, 0.44, ROM.stoneD, sx * 0.88, 0.05, 0).cyl(0.1, 0.12, 0.6, 0xf4e8d4, sx * 0.88, 0.38, 0, 0, 0, 0, { seg: 10 }).box(0.3, 0.08, 0.34, ROM.stone, sx * 0.88, 0.7, 0).sph(0.1, ROM.gold, sx * 0.88, 0.8, 0, 1, 1, 1, { seg: 8 });
  hmPole(b, 0.075, 1.7, [ROM.red, 0xffffff], 7, 8, 0, 0.62, 0, 0, 0, PI / 2);
  for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1; b.sph(0.085, i % 7 === 3 ? 0xffd23f : i % 2 ? 0x5fa84a : 0x86c460, u * 0.72, 0.34 + u * u * 0.22, 0.09, 1.3, 0.8, 0.8, { seg: 6 }); }
});
// the finish: a banner between two tall poles, well clear of everybody's head
def('raceFinish', 'deco', 9.6, 6.8, 0.6, (b) => {
  for (const sx of [-1, 1]) { b.box(0.7, 0.4, 0.7, ROM.stone, sx * 4.35, 0.2, 0).cyl(0.13, 0.16, 6.5, 0xf4e8d4, sx * 4.35, 3.4, 0, 0, 0, 0, { seg: 10 }).sph(0.3, ROM.gold, sx * 4.35, 6.8, 0, 1, 1, 1, { seg: 10 }); for (let i = 0; i < 12; i++) b.sph(0.13, i % 2 ? 0x5fa84a : 0x86c460, sx * 4.35 + Math.cos(i * 1.1) * 0.2, 0.7 + i * 0.44, Math.sin(i * 1.1) * 0.2, 1.2, 0.8, 1.2, { seg: 5 }); }
  for (let i = 0; i < 16; i++) for (let r = 0; r < 2; r++) b.box(0.54, 0.5, 0.06, (i + r) % 2 ? ROM.red : 0xfff6e4, -4.05 + i * 0.54, 5.65 + r * 0.5, 0, 0, 0, 0, { sharp: true });
  b.box(8.7, 0.1, 0.12, ROM.gold, 0, 6.42, 0).box(8.7, 0.1, 0.12, ROM.gold, 0, 5.38, 0); b.tor(0.55, 0.12, 0x5fa84a, 0, 5.9, 0.08, 0, 0, 0, { seg: 16, tseg: 5 }).cyl(0.48, 0.48, 0.1, ROM.gold, 0, 5.9, 0.04, PI / 2, 0, 0, { seg: 16 }).sph(0.13, 0xffffff, 0, 5.8, 0.12, 1.4, 1, 0.5, { seg: 8 }).sph(0.09, 0xffffff, 0.12, 6.02, 0.12, 1, 1, 0.5, { seg: 7 }).cone(0.04, 0.12, ROM.beak, 0.25, 6.0, 0.13, 0, 0, -PI / 2, { seg: 4 });
});
// ---------- Izzi World ----------
// Izzi the border collie's own world: a sunny dog park with kennels, giant bones, tennis balls and a flock of sheep to round up.
export const IZ = { grass: 0x7cc850, grassL: 0x98d868, grassD: 0x5fae48, red: 0xe0483a, redD: 0xb8342c, blue: 0x3f7fd8, blueD: 0x2f5fa8, bone: 0xfff1d8, boneD: 0xe8d6b4, ball: 0xd8f03a, ballD: 0xb8d02a,
  fur: 0x2a2a33, furL: 0x41414f, white: 0xf7f5ef, eye: 0x1b1f24, iris: 0xa9652b, tongue: 0xf27c92, nose: 0x17171c, gold: 0xf2c230, wood: 0xc8964a, woodD: 0x9a6a3a, pink: 0xff8fb8, purple: 0x9a6fe0, acorn: 0xb8783a, cap: 0x7a4f2e };
// A cartoon bone: a shaft with two round knobs at each end, lying along x and `len` long.
export function boneInto(b, x, y, z, len, r, c = IZ.bone, ry = 0, rz = 0) {
  const cz = Math.cos(rz), sz = Math.sin(rz);
  b.at(x, y, z, ry, () => {
    b.cyl(r, r, len, c, 0, 0, 0, 0, 0, PI / 2 + rz, { seg: 10 });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const u = sx * len / 2, v = sy * r * 0.95; b.sph(r * 1.45, c, u * cz - v * sz, u * sz + v * cz, 0, 1, 1, 1, { seg: 10 }); }
  });
}
// A tennis ball: fuzzy yellow-green with its white seam.
// (lo: a plainer one for far away, with fewer triangles)
export function tennisBallInto(b, x, y, z, r, ry = 0, lo = false) {
  b.sph(r, IZ.ball, x, y, z, 1, 1, 1, { seg: lo ? 7 : 12, grad: 0.85 });
  b.tor(r * 1.005, r * 0.05, 0xffffff, x, y, z, 0.5, ry, 0.9, { seg: lo ? 9 : 18, tseg: lo ? 2 : 3 });
  if (!lo) b.tor(r * 1.005, r * 0.05, 0xffffff, x, y, z, -0.5, ry + PI / 2, -0.9, { arc: PI * 1.1, seg: 12, tseg: 3 });
}
// A dog bowl of colour c, r across at the top, filled with kibble (or water, if o.water).
export function bowlInto(b, x, y, z, r, c, o = {}) {
  b.cyl(r, r * 1.15, r * 0.5, c, x, y + r * 0.25, z, 0, 0, 0, { seg: 14, grad: 0.85 }).tor(r, r * 0.08, c, x, y + r * 0.5, z, PI / 2, 0, 0, { seg: 14, tseg: 4 });
  if (o.water) b.cyl(r * 0.92, r * 0.92, 0.02, 0x8fd8f8, x, y + r * 0.44, z, 0, 0, 0, { seg: 14, glow: true, grad: 1 });
  else for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 9) * r * 0.75; b.sph(r * 0.2, i % 2 ? 0xa86a3a : 0x8a5a30, x + Math.cos(a) * q, y + r * 0.5, z + Math.sin(a) * q, 1, 0.6, 1, { seg: 5 }); }
}
// A dog kennel facing +z, about 1.6 s high: walls of colour c, a blue roof, a round-topped doorway and a bone over the door.
export function kennelInto(b, x, y, z, s = 1, c = IZ.red, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.box(1.4, 1.0, 1.4, c, 0, 0.5, 0, 0, 0, 0, { grad: 0.85 }).box(1.5, 0.08, 1.5, IZ.woodD, 0, 0.04, 0);
    for (let i = 0; i < 4; i++) b.box(1.42, 0.02, 1.42, new THREE.Color(c).multiplyScalar(0.78).getHex(), 0, 0.22 + i * 0.22, 0);
    b.prism(1.7, 0.75, 1.65, IZ.blue, 0, 1.0, 0, 0).box(0.1, 0.1, 1.7, IZ.blueD, 0, 1.74, 0);
    b.box(0.6, 0.6, 0.04, 0x2a1d24, 0, 0.3, 0.7).cyl(0.3, 0.3, 0.04, 0x2a1d24, 0, 0.6, 0.7, PI / 2, 0, 0, { seg: 12 });
    boneInto(b, 0, 1.22, 0.8, 0.46, 0.06);
  }, s);
}
// Izzi herself, sitting up nicely and facing +z, about 1 s high: black and white, a white blaze, brown eyes, a red collar with a gold tag,
// and her tongue out. (She is built from simple shapes here so that she can be copied all over her world cheaply; the Izzi who runs
// with Robyn is in pets.js.)
const shadeOf = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
export function izziInto(b, x, y, z, s = 1, o = {}) {
  const K = o.fur || IZ.fur, W = o.white || IZ.white, E = o.fur ? shadeOf(o.fur, 0.75) : IZ.furL;
  b.at(x, y, z, o.ry || 0, () => {
    // body, sitting: haunches, a fluffy white chest and front legs with white socks
    b.sph(0.26, K, 0, 0.26, -0.08, 1.05, 0.95, 1.15, { seg: 10 }).sph(0.2, K, 0, 0.5, 0.0, 0.95, 1.2, 0.9, { seg: 10 }).sph(0.17, W, 0, 0.46, 0.12, 0.85, 1.2, 0.6, { seg: 9 });
    for (const sx of [-1, 1]) {
      b.sph(0.14, K, sx * 0.17, 0.16, -0.06, 0.8, 0.9, 1.3, { seg: 7 }).cyl(0.055, 0.06, 0.34, K, sx * 0.09, 0.2, 0.13, 0, 0, 0, { seg: 6 }).sph(0.065, W, sx * 0.09, 0.04, 0.17, 1, 0.65, 1.3, { seg: 6 });
    }
    // the plume of a tail, curled round her feet, with a white tip
    b.sph(0.1, K, 0.2, 0.06, 0.12, 1.4, 0.6, 0.8, { seg: 6 }).sph(0.07, W, 0.32, 0.05, 0.22, 1, 0.8, 1, { seg: 6 });
    // collar and tag
    b.tor(0.13, 0.025, C.red, 0, 0.66, 0.03, PI / 2 - 0.3, 0, 0, { seg: 12, tseg: 4 }).sph(0.035, IZ.gold, 0, 0.6, 0.16, 1, 1, 0.5, { seg: 6 });
    // head: black, with a white muzzle and blaze, and soft ears that stand up and flop over at the tips
    b.sph(0.17, K, 0, 0.84, 0.04, 1.08, 0.97, 1.0, { seg: 12 }).sph(0.1, W, 0, 0.78, 0.17, 1.05, 0.85, 1.1, { seg: 9 }).sph(0.04, W, 0, 0.92, 0.17, 0.7, 1.6, 0.6, { seg: 6 });
    b.sph(0.035, IZ.nose, 0, 0.81, 0.27, 1.25, 0.9, 0.9, { seg: 7 }).sph(0.04, IZ.tongue, 0, 0.71, 0.21, 0.9, 1.3, 0.5, { seg: 6 });
    for (const sx of [-1, 1]) {
      b.sph(0.038, 0xffffff, sx * 0.07, 0.87, 0.16, 1, 1.05, 0.6, { seg: 7 }).sph(0.026, o.eyes || IZ.iris, sx * 0.07, 0.87, 0.18, 1, 1.05, 0.5, { seg: 6, glow: !!o.eyes }).sph(0.012, 0xffffff, sx * 0.07 + 0.01, 0.885, 0.195, 1, 1, 0.5, { seg: 4 });
      b.sph(0.075, K, sx * 0.13, 0.98, 0.01, 0.75, 1.3, 0.5, { seg: 7 }).sph(0.06, E, sx * 0.165, 1.03, 0.055, 0.8, 0.75, 1.0, { seg: 6 });
    }
  }, s);
}
// A collie pup at full gallop, facing +z: front legs stretched out, ears and tongue flying, about 0.75 s high and 1.2 s long.
export function pupRunInto(b, x, y, z, s = 1, ry = 0, o = {}) {
  const K = IZ.fur, W = IZ.white;
  b.at(x, y, z, ry, () => {
    b.sph(0.2, K, 0, 0.42, -0.18, 0.95, 0.95, 1.35, { seg: 9 }).sph(0.19, W, 0, 0.42, 0.14, 0.98, 1.05, 0.9, { seg: 9 }).sph(0.16, K, 0, 0.48, 0.06, 1.05, 0.8, 1.3, { seg: 8 });
    for (const sx of [-1, 1]) {
      b.cap(0.05, 0.22, K, sx * 0.1, 0.26, 0.34, -1.0, 0, 0, { seg: 6 }).sph(0.065, W, sx * 0.1, 0.17, 0.5, 1, 0.8, 1.3, { seg: 6 });
      b.cap(0.055, 0.22, K, sx * 0.11, 0.26, -0.42, 1.0, 0, 0, { seg: 6 }).sph(0.065, W, sx * 0.11, 0.17, -0.57, 1, 0.8, 1.3, { seg: 6 });
      b.sph(0.08, K, sx * 0.14, 0.86, 0.22, 1.2, 0.8, 0.9, { seg: 6 }).sph(0.035, 0xffffff, sx * 0.07, 0.76, 0.42, 1, 1.1, 0.6, { seg: 6 }).sph(0.022, IZ.eye, sx * 0.07, 0.76, 0.44, 1, 1.1, 0.6, { seg: 5 });
    }
    b.sph(0.17, K, 0, 0.72, 0.28, 1.08, 0.97, 1, { seg: 10 }).sph(0.1, W, 0, 0.66, 0.42, 1, 0.85, 1.1, { seg: 8 }).sph(0.035, IZ.nose, 0, 0.7, 0.53, 1.2, 0.9, 0.9, { seg: 6 }).sph(0.04, IZ.tongue, 0.05, 0.59, 0.47, 0.8, 1.5, 0.6, { seg: 6 });
    b.tor(0.13, 0.03, C.red, 0, 0.58, 0.18, PI / 2 - 0.7, 0, 0, { seg: 10, tseg: 4 });
    if (o.scarf) b.cone(0.1, 0.34, o.scarf, 0, 0.62, -0.06, -PI / 2 + 0.3, 0, 0, { seg: 5 });
    for (let i = 0; i < 4; i++) b.sph(0.1 - Math.abs(i - 1.5) * 0.015, i === 3 ? W : K, 0, 0.5 + i * 0.07, -0.46 - i * 0.09, 0.9, 1, 1.1, { seg: 6 });
  }, s);
}
// A paw print on the ground, s across: a pad and four toes.
export function pawPrintInto(b, x, y, z, s, c, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.cyl(0.32, 0.32, 0.02, c, 0, 0, 0.05, 0, 0, 0, { seg: 10 });
    for (let i = 0; i < 4; i++) { const a = -0.95 + i * 0.63; b.cyl(0.13, 0.13, 0.02, c, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.45, 0, 0, 0, { seg: 8 }); }
  }, s);
}
// A tree clipped into a round ball, with tennis balls caught in it, about 3 s high.
export function ballTreeInto(b, x, y, z, s = 1, lo = false) {
  b.at(x, y, z, 0, () => {
    b.cyl(0.09, 0.15, 1.6, IZ.woodD, 0, 0.8, 0, 0, 0, 0, { seg: 7 });
    for (const sx of [-1, 1]) b.cyl(0.04, 0.06, 0.6, IZ.woodD, sx * 0.2, 1.4, 0, 0, 0, -sx * 0.7, { seg: 4 });
    [[0, 2.15, 0, 0.8], [0.55, 1.95, 0.25, 0.52], [-0.55, 2.0, 0.1, 0.55], [0.05, 1.9, -0.5, 0.55], [0.1, 2.0, 0.58, 0.48], [-0.25, 2.62, 0.05, 0.55], [0.35, 2.55, -0.05, 0.5]].forEach(([dx, dy, dz, r], i) => b.sph(r, i > 4 ? 0x86b862 : i % 2 ? 0x5f9a4c : 0x6fa856, dx, dy, dz, 1, 0.92, 1, { seg: lo ? 7 : 10, grad: 0.7 }));
    for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, ph = Math.acos(0.75 - 1.3 * u), th = i * 2.4; tennisBallInto(b, Math.sin(ph) * Math.cos(th) * 0.95, 2.2 + Math.cos(ph) * 0.88, Math.sin(ph) * Math.sin(th) * 0.95, 0.15, th, lo); }
  }, s);
}

def('bigBone', 'low', 1.4, 0.72, 0.8, (b) => {
  // a giant bone that somebody left right across the lane
  boneInto(b, 0, 0.32, 0, 0.9, 0.17);
  b.sph(0.05, IZ.boneD, 0.1, 0.48, 0.1, 1.5, 0.3, 1, { seg: 5 }).sph(0.04, IZ.boneD, -0.2, 0.47, 0.06, 1.5, 0.3, 1, { seg: 5 });
});
def('dogBowls', 'low', 1.4, 0.8, 1.1, (b) => {
  // Izzi's dinner: one enormous red bowl heaped with biscuits, a bone stuck in the top, and paw prints round the side
  b.cyl(0.52, 0.68, 0.42, IZ.red, 0, 0.21, 0, 0, 0, 0, { seg: 20, grad: 0.85 }).tor(0.54, 0.07, 0xff6a55, 0, 0.43, 0, PI / 2, 0, 0, { seg: 20, tseg: 6 }).tor(0.67, 0.045, IZ.redD, 0, 0.05, 0, PI / 2, 0, 0, { seg: 20, tseg: 4 });
  b.sph(0.5, 0x8a5a30, 0, 0.4, 0, 1, 0.42, 1, { seg: 12 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 26) * 0.46, c = [0xc8884a, 0xa86a3a, 0xe0a860][i % 3], y = 0.42 + 0.21 * Math.sqrt(Math.max(0, 1 - (q / 0.5) ** 2)); if (i % 4) b.sph(0.085, c, Math.cos(a) * q, y, Math.sin(a) * q, 1.1, 0.75, 1.1, { seg: 6 }); else boneInto(b, Math.cos(a) * q, y + 0.02, Math.sin(a) * q, 0.12, 0.035, c, a); }
  boneInto(b, 0.12, 0.74, 0.05, 0.36, 0.075, IZ.bone, 0.3, 0.5);
  for (let i = 0; i < 7; i++) { const a = PI / 2 + (i - 3) * 0.62; b.at(Math.cos(a) * 0.612, 0.23, Math.sin(a) * 0.612, PI / 2 - a, () => { b.sph(0.075, 0xffffff, 0, -0.03, 0, 1.1, 0.85, 0.25, { seg: 7 }); for (const q of [-1, 0, 1]) b.sph(0.032, 0xffffff, q * 0.075, 0.07 - Math.abs(q) * 0.02, -0.02, 1, 1.2, 0.3, { seg: 5 }); }); }
  b.sph(0.09, 0xc8884a, 0.6, 0.06, 0.42, 1.1, 0.75, 1.1, { seg: 6 }).sph(0.08, 0xa86a3a, -0.62, 0.06, 0.38, 1.1, 0.75, 1.1, { seg: 6 });
});
def('ballBasket', 'low', 1.3, 0.95, 1.0, (b) => {
  // a wicker basket so full of tennis balls that they are spilling out
  b.cyl(0.5, 0.42, 0.55, IZ.wood, 0, 0.275, 0, 0, 0, 0, { seg: 14, grad: 0.85 });
  for (let i = 0; i < 3; i++) b.tor(0.47 - i * 0.03, 0.03, IZ.woodD, 0, 0.12 + i * 0.18, 0, PI / 2, 0, 0, { seg: 14, tseg: 3 });
  for (let i = 0; i < 8; i++) { const a = i * 2.4, q = i ? 0.3 : 0; tennisBallInto(b, Math.cos(a) * q, 0.6 + (i % 3) * 0.06 + (i ? 0 : 0.14), Math.sin(a) * q, 0.14, a); }
  tennisBallInto(b, 0.48, 0.14, 0.36, 0.14, 1); tennisBallInto(b, -0.5, 0.14, 0.3, 0.14, 2);
});
def('squeakyPile', 'low', 1.4, 0.95, 1.0, (b) => {
  // the toy box: a blue box with a bone on the front, and a squeaky duck, a rope, a ball and a teddy all climbing out of it
  b.box(1.24, 0.5, 0.8, IZ.blue, 0, 0.27, 0, 0, 0, 0, { grad: 0.85 }).box(1.32, 0.09, 0.88, 0xffffff, 0, 0.5, 0).box(1.32, 0.08, 0.88, 0xffffff, 0, 0.04, 0).box(1.12, 0.03, 0.7, 0x24406a, 0, 0.55, 0);
  boneInto(b, 0, 0.27, 0.42, 0.5, 0.085);
  b.sph(0.22, 0xffd23f, -0.3, 0.62, 0.05, 1.15, 0.9, 1, { seg: 10 }).sph(0.165, 0xffd23f, -0.28, 0.86, 0.14, 1, 1, 1, { seg: 10 }).cone(0.075, 0.15, 0xff8a1a, -0.28, 0.84, 0.32, PI / 2, 0, 0, { seg: 7 });
  for (const sx of [-1, 1]) b.sph(0.034, IZ.eye, -0.28 + sx * 0.075, 0.91, 0.27, 1, 1.1, 0.6, { seg: 6 });
  tennisBallInto(b, 0.16, 0.68, 0.16, 0.17, 0.6);
  // a teddy who has been loved a great deal
  b.sph(0.17, 0xd09058, 0.42, 0.62, -0.08, 1, 1, 0.9, { seg: 9 }).sph(0.15, 0xd09058, 0.43, 0.85, -0.04, 1.05, 0.95, 0.95, { seg: 9 }).sph(0.07, 0xf2d8b0, 0.43, 0.82, 0.09, 1.1, 0.8, 0.7, { seg: 7 }).sph(0.025, IZ.nose, 0.43, 0.85, 0.15, 1.2, 0.8, 0.7, { seg: 5 });
  for (const sx of [-1, 1]) b.sph(0.055, 0xb87840, 0.43 + sx * 0.12, 0.97, -0.05, 1, 1, 0.6, { seg: 6 }).sph(0.022, IZ.eye, 0.43 + sx * 0.06, 0.89, 0.09, 1, 1.1, 0.6, { seg: 5 });
  for (let i = 0; i < 7; i++) b.sph(0.065, i % 2 ? IZ.red : 0xffffff, -0.02 - i * 0.1, 0.6 - Math.max(0, i - 4.5) * 0.12 + Math.sin(i * 0.9) * 0.05, -0.28 - (i > 4 ? 0 : 0), 1.3, 1, 1, { seg: 6 });
});
def('dogBed', 'low', 1.4, 0.85, 1.1, (b) => {
  // a squashy basket with a collie pup curled up in it, fast asleep, her nose on the edge
  b.tor(0.5, 0.2, IZ.purple, 0, 0.2, 0, PI / 2, 0, 0, { seg: 20, tseg: 8 }).cyl(0.52, 0.52, 0.2, 0xe0d0ff, 0, 0.12, 0, 0, 0, 0, { seg: 16 });
  for (let i = 0; i < 10; i++) { const a = i * 0.628; b.sph(0.045, 0xffe27a, Math.cos(a) * 0.62, 0.32, Math.sin(a) * 0.62, 1, 0.6, 1, { seg: 5 }); }
  const K = IZ.fur, W = IZ.white;
  b.sph(0.33, K, -0.05, 0.42, -0.1, 1.2, 0.78, 1, { seg: 12 }).sph(0.2, K, -0.34, 0.4, 0.05, 1, 0.8, 1.1, { seg: 9 }).sph(0.2, W, 0.16, 0.4, 0.12, 1.2, 0.8, 0.9, { seg: 9 });
  for (let i = 0; i < 5; i++) b.sph(0.1, i > 2 ? W : K, -0.36 + i * 0.1, 0.36 - i * 0.012, 0.28 + Math.sin(i * 0.8) * 0.07, 1.1, 0.85, 1, { seg: 7 });      // her tail, wrapped round
  b.at(0.26, 0.5, 0.3, 0.35, () => {
    b.sph(0.19, K, 0, 0, 0, 1.08, 0.92, 1, { seg: 11 }).sph(0.11, W, 0, -0.06, 0.15, 1.05, 0.8, 1.1, { seg: 9 }).sph(0.045, W, 0, 0.09, 0.14, 0.7, 1.5, 0.7, { seg: 6 }).sph(0.04, IZ.nose, 0, -0.02, 0.27, 1.25, 0.9, 0.9, { seg: 7 });
    for (const sx of [-1, 1]) b.sph(0.085, IZ.furL, sx * 0.18, 0.06, 0.0, 0.7, 1.2, 0.9, { seg: 7 }).tor(0.04, 0.012, 0xffffff, sx * 0.08, 0.03, 0.175, -0.2, 0, PI, { arc: PI, seg: 6, tseg: 3 });
  });
});
def('hurdleBar', 'low', 1.4, 0.95, 0.5, (b) => {
  // a jump from the agility course: two stripy posts and a bar
  for (const sx of [-1, 1]) {
    b.box(0.3, 0.06, 0.4, 0xffffff, sx * 0.6, 0.03, 0).cyl(0.04, 0.04, 0.9, 0xffffff, sx * 0.6, 0.48, 0, 0, 0, 0, { seg: 6 });
    for (let i = 0; i < 4; i++) b.cyl(0.042, 0.042, 0.1, i % 2 ? IZ.blue : IZ.red, sx * 0.6, 0.15 + i * 0.22, 0, 0, 0, 0, { seg: 6 });
    b.sph(0.06, IZ.gold, sx * 0.6, 0.95, 0, 1, 1, 1, { seg: 6 });
  }
  b.cyl(0.035, 0.035, 1.16, 0xffffff, 0, 0.62, 0, 0, 0, PI / 2, { seg: 6 });
  for (let i = 0; i < 6; i++) b.cyl(0.037, 0.037, 0.1, i % 2 ? IZ.red : IZ.blue, -0.5 + i * 0.2, 0.62, 0, 0, 0, PI / 2, { seg: 6 });
});
def('kennelTall', 'tall', 1.6, 2.9, 1.4, (b) => {
  // a tall kennel with planked walls, a shingled roof, a flower box and a proud collie in the doorway
  const W = 1.36, D = 1.1;
  b.box(1.52, 0.14, 1.3, IZ.woodD, 0, 0.07, 0).box(W, 1.35, D, IZ.redD, 0, 0.8, 0);
  for (let i = 0; i < 6; i++) { const y = 0.24 + i * 0.22; for (const sx of [-1, 1]) b.box(0.4, 0.2, 0.05, i % 2 ? IZ.red : 0xea5a48, sx * 0.49, y, D / 2 + 0.01).box(0.05, 0.2, D, i % 2 ? 0xea5a48 : IZ.red, sx * (W / 2 + 0.01), y, 0); }
  b.box(W, 0.2, 0.06, IZ.red, 0, 1.4, D / 2 + 0.01).prism(1.5, 0.95, D - 0.02, IZ.red, 0, 1.46, 0, 0);
  for (const sx of [-1, 1]) {
    b.box(0.13, 1.4, 0.13, 0xffffff, sx * W / 2, 0.82, D / 2).box(0.1, 1.15, 0.14, 0xffffff, sx * 0.4, 1.92, D / 2 + 0.06, 0, 0, sx * 0.93);
    for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4; b.box(0.32, 0.07, 1.36, i % 2 ? IZ.blue : 0x5a96ea, sx * (0.12 + t * 0.78), 2.4 - t * 1.02, 0, 0, 0, -sx * 0.86); }
  }
  b.box(0.16, 0.12, 1.42, IZ.blueD, 0, 2.5, 0);
  b.box(0.62, 0.75, 0.05, 0x2a1d24, 0, 0.5, D / 2 + 0.03).cyl(0.31, 0.31, 0.05, 0x2a1d24, 0, 0.87, D / 2 + 0.03, PI / 2, 0, 0, { seg: 14 }).tor(0.35, 0.05, 0xffffff, 0, 0.87, D / 2 + 0.05, 0, 0, 0, { arc: PI, seg: 12, tseg: 4 });
  boneInto(b, 0, 1.68, D / 2 + 0.1, 0.5, 0.085);
  b.cyl(0.03, 0.03, 0.45, IZ.gold, 0, 2.7, 0.2, 0, 0, 0, { seg: 5 }); tennisBallInto(b, 0, 2.86, 0.2, 0.12);
  izziInto(b, 0, 0.1, 0.62, 0.78);
});
def('izziStatue', 'tall', 1.4, 2.95, 1.1, (b) => {
  // Izzi on the top step of the podium: a golden cup beside her and a rosette for Best in Show
  b.box(1.2, 0.12, 1.02, IZ.gold, 0, 0.06, 0).box(1.06, 0.86, 0.9, IZ.blue, 0, 0.5, 0, 0, 0, 0, { grad: 0.86 }).box(1.2, 0.12, 1.02, 0xffffff, 0, 0.97, 0);
  for (let i = 0; i < 14; i++) { const a = i * PI / 7; b.sph(0.085, i % 2 ? IZ.red : 0xffffff, Math.cos(a) * 0.27, 0.56 + Math.sin(a) * 0.27, 0.47, 1, 1, 0.4, { seg: 6 }); }
  b.cyl(0.22, 0.22, 0.05, IZ.gold, 0, 0.56, 0.48, PI / 2, 0, 0, { seg: 14 }); boneInto(b, 0, 0.56, 0.52, 0.17, 0.04);
  for (const sx of [-1, 1]) b.box(0.12, 0.34, 0.03, IZ.red, sx * 0.11, 0.24, 0.47, 0, 0, sx * 0.25);
  izziInto(b, -0.06, 1.03, -0.06, 1.7);
  b.at(0.44, 1.03, 0.3, 0, () => { b.cyl(0.1, 0.13, 0.06, IZ.gold, 0, 0.03, 0, 0, 0, 0, { seg: 9 }).cyl(0.03, 0.03, 0.12, IZ.gold, 0, 0.12, 0, 0, 0, 0, { seg: 6 }).cyl(0.14, 0.06, 0.2, IZ.gold, 0, 0.27, 0, 0, 0, 0, { seg: 10 }); for (const sx of [-1, 1]) b.tor(0.07, 0.018, IZ.gold, sx * 0.14, 0.29, 0, 0, 0, 0, { seg: 8, tseg: 4 }); });
});
def('ballTree', 'tall', 1.5, 3.0, 1.5, (b) => {
  // a round little tree in a tub, full of lost tennis balls
  b.cyl(0.46, 0.38, 0.5, IZ.red, 0, 0.25, 0, 0, 0, 0, { seg: 12, grad: 0.88 }).tor(0.46, 0.05, IZ.redD, 0, 0.5, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 }).cyl(0.42, 0.42, 0.03, 0x6a4a30, 0, 0.5, 0, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 6; i++) pawPrintInto(b, Math.cos(i * 1.047) * 0.43, 0.27, Math.sin(i * 1.047) * 0.43, 0.1, 0xffffff, -(i * 1.047) + PI / 2);
  ballTreeInto(b, 0, 0.3, 0, 0.88);
});
def('boneTower', 'tall', 1.3, 2.9, 1.0, (b) => {
  // a giant bone standing on end in a stand, with a ribbon round it
  b.cyl(0.5, 0.56, 0.3, IZ.blue, 0, 0.15, 0, 0, 0, 0, { seg: 12, grad: 0.9 }).tor(0.5, 0.05, IZ.gold, 0, 0.3, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 });
  b.cyl(0.17, 0.17, 2.0, IZ.bone, 0, 1.4, 0, 0, 0, 0, { seg: 10 });
  for (const sx of [-1, 1]) for (const y of [0.42, 2.38]) b.sph(0.26, IZ.bone, sx * 0.17, y, 0, 1, 1, 1, { seg: 10 });
  b.cyl(0.19, 0.19, 0.16, IZ.red, 0, 1.4, 0, 0, 0, 0, { seg: 10 });
  for (const sx of [-1, 1]) b.box(0.1, 0.4, 0.03, IZ.red, sx * 0.1, 1.2, 0.2, 0, 0, sx * 0.3);
});
def('treatJar', 'tall', 1.3, 2.8, 1.3, (b) => {
  // a giant glass jar crammed with bone biscuits, a check cloth tied over the lid
  b.cyl(0.52, 0.52, 1.72, 0xb8743a, 0, 1.0, 0, 0, 0, 0, { seg: 18, grad: 0.8 });
  for (let r = 0; r < 7; r++) for (let i = 0; i < 8; i++) { const a = (i + (r % 2) * 0.5) * PI / 4; b.at(Math.sin(a) * 0.5, 0.3 + r * 0.235, Math.cos(a) * 0.5, a, () => boneInto(b, 0, 0, 0, 0.17, 0.052, [0xe8b070, 0xd89450, 0xf2c890, 0xb87038][(i + r * 3) % 4], 0, ((i * 5 + r * 3) % 5 - 2) * 0.5)); }
  b.cyl(0.64, 0.64, 0.14, 0xdff4ff, 0, 0.07, 0, 0, 0, 0, { seg: 18 }).cyl(0.62, 0.62, 0.1, 0xdff4ff, 0, 1.96, 0, 0, 0, 0, { seg: 18 });
  for (const a of [-0.75, 0.95]) b.box(0.07, 1.5, 0.03, 0xffffff, Math.sin(a) * 0.61, 1.05, Math.cos(a) * 0.61, 0, a, 0);      // the shine on the glass
  b.cyl(0.6, 0.72, 0.22, IZ.red, 0, 2.12, 0, 0, 0, 0, { seg: 16 }).cyl(0.56, 0.6, 0.14, 0xff6a55, 0, 2.28, 0, 0, 0, 0, { seg: 16 }).tor(0.6, 0.04, 0xffffff, 0, 2.2, 0, PI / 2, 0, 0, { seg: 16, tseg: 4 });
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.sph(0.06, 0xffffff, Math.cos(a) * 0.7, 2.04, Math.sin(a) * 0.7, 1, 1, 1, { seg: 5 }); }
  boneInto(b, 0, 2.52, 0, 0.56, 0.11, IZ.bone, 0.3);
  b.cyl(0.36, 0.36, 0.06, 0xffffff, 0, 1.12, 0.61, PI / 2, 0, 0, { seg: 16 }).cyl(0.31, 0.31, 0.07, IZ.blue, 0, 1.12, 0.62, PI / 2, 0, 0, { seg: 16 });
  b.sph(0.11, 0xffffff, 0, 1.06, 0.66, 1.1, 0.9, 0.25, { seg: 8 }); for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6; b.sph(0.05, 0xffffff, Math.sin(a) * 0.18, 1.08 + Math.cos(a) * 0.17, 0.66, 1, 1.2, 0.3, { seg: 6 }); }
});
// ----- Izzi's agility course (the set piece in src/levels/homes.js) -----
def('weavePoles', 'tall', 1.5, 2.6, 1.3, (b) => {
  // three tall stripy poles to weave round, with a pennant on each, on a blue base with a paw on it
  b.box(1.4, 0.12, 0.7, IZ.blue, 0, 0.06, 0).box(1.5, 0.05, 0.8, 0xffffff, 0, 0.025, 0);
  [[-0.52, 0], [0, 0.16], [0.52, 0]].forEach(([x, z], i) => {
    hmPole(b, 0.085, 2.3, [IZ.red, 0xffffff], 4, 7, x, 1.25, z, 0, 0, 0, { grad: 0.95 });
    b.cyl(0.14, 0.18, 0.16, IZ.gold, x, 0.16, z, 0, 0, 0, { seg: 9 }); tennisBallInto(b, x, 2.45, z, 0.13, i);
    b.flat([[[0, 2.28, 0.02], [0, 1.86, 0.02], [0.42, 2.07, 0.02]], [[0, 2.28, 0], [0.42, 2.07, 0], [0, 1.86, 0]]], [0xffd23f, IZ.blue, 0xff8fb8][i], x, 0, z);
  });
});
def('courseJump', 'low', 2.1, 0.8, 0.5, (b) => {
  // one bar of a jump right across the course: stripy wings with a paw on them, two bright poles and a bone on top
  for (const sx of [-1, 1]) { b.box(0.16, 0.94, 0.42, 0xffffff, sx * 0.97, 0.47, 0).box(0.18, 0.12, 0.46, IZ.blue, sx * 0.97, 0.06, 0).box(0.18, 0.12, 0.46, IZ.red, sx * 0.97, 0.5, 0).sph(0.11, IZ.gold, sx * 0.97, 1.0, 0, 1, 1, 1, { seg: 7 }); }
  for (const [y, c] of [[0.3, IZ.red], [0.58, IZ.blue]]) { b.cyl(0.055, 0.055, 1.8, 0xffffff, 0, y, 0, 0, 0, PI / 2, { seg: 8 }); for (let i = 0; i < 4; i++) b.cyl(0.062, 0.062, 0.22, c, -0.66 + i * 0.44, y, 0, 0, 0, PI / 2, { seg: 8 }); }
  boneInto(b, 0, 0.72, 0, 0.7, 0.06, IZ.bone);
});
def('courseTyre', 'low', 1.5, 0.9, 0.7, (b) => {
  // half a tractor tyre stood in the ground, painted, to jump over
  b.tor(0.6, 0.2, 0x34343e, 0, 0.08, 0, 0, 0, 0, { arc: PI, seg: 16, tseg: 8 }).tor(0.6, 0.12, IZ.gold, 0, 0.08, 0.12, 0, 0, 0, { arc: PI, seg: 16, tseg: 6 });
  for (let i = 0; i < 9; i++) { const a = PI * (i + 0.5) / 9; b.box(0.1, 0.08, 0.42, 0x4a4a56, Math.cos(a) * 0.79, 0.08 + Math.sin(a) * 0.79, 0, 0, 0, a - PI / 2); }
  for (let i = 0; i < 5; i++) b.sph(0.13, i % 2 ? 0x6fa856 : 0x86b862, -0.32 + i * 0.16, 0.1, 0.05, 1, 0.9, 1, { seg: 6 });
});
def('leadPup', 'deco', 0.8, 0.8, 1.2, (b) => { pupRunInto(b, 0, 0, 0, 1.05, PI, { scarf: 0xffd23f }); });
def('rollTennis', 'low', 1.0, 1.0, 1.0, (b) => {
  // an enormous tennis ball bowling down the lane
  tennisBallInto(b, 0, 0, 0, 0.45);
}, { center: true });
def('sheepTrot', 'low', 1.2, 0.98, 0.9, (b) => {
  // a sheep that has wandered off, hurrying back across to the flock; it faces +x
  sheepInto(b, 0, 0, 0, 1.0);
  b.tor(0.09, 0.025, C.red, 0.38, 0.52, 0, 0, PI / 2, 0, { seg: 8, tseg: 3 }).sph(0.05, IZ.gold, 0.44, 0.44, 0, 1, 1, 1, { seg: 5 });
});
def('bigAcorn', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the squirrel drops: an acorn the size of a football, rolling
  b.sph(0.36, IZ.acorn, 0, -0.05, 0, 1, 1.1, 1, { seg: 12, grad: 0.85 }).sph(0.38, IZ.cap, 0, 0.17, 0, 1, 0.55, 1, { seg: 10 }).cyl(0.04, 0.05, 0.16, IZ.cap, 0, 0.42, 0, 0, 0, 0.3, { seg: 5 });
  for (let i = 0; i < 8; i++) b.sph(0.06, 0x5a3a20, Math.cos(i * 0.785) * 0.3, 0.22, Math.sin(i * 0.785) * 0.3, 1, 0.6, 1, { seg: 4 });
}, { center: true });
def('flySquirrel', 'deco', 2.2, 1.1, 1.4, (b) => {
  // a cheeky flying squirrel in goggles, carrying an acorn to drop
  const F = 0xc8783a, FL = 0xf0c890;
  b.sph(0.28, F, 0, 0, -0.05, 0.95, 0.75, 1.3, { seg: 9 }).sph(0.22, FL, 0, -0.1, 0.06, 0.8, 0.55, 1.1, { seg: 7 }).sph(0.21, F, 0, 0.14, 0.4, 1.05, 0.95, 1, { seg: 9 });
  b.sph(0.12, FL, 0, 0.08, 0.56, 1.1, 0.8, 0.8, { seg: 7 }).sph(0.035, 0x2a1d14, 0, 0.12, 0.65, 1.2, 1, 1, { seg: 5 }).box(0.07, 0.06, 0.02, 0xffffff, 0, 0.0, 0.62);
  for (const sx of [-1, 1]) {
    b.cone(0.07, 0.16, F, sx * 0.13, 0.34, 0.36, 0, 0, -sx * 0.3, { seg: 5 }).sph(0.04, FL, sx * 0.13, 0.33, 0.39, 1, 1.3, 0.5, { seg: 4 });
    b.tor(0.055, 0.016, 0x3a3a44, sx * 0.08, 0.22, 0.58, 0, 0, 0, { seg: 8, tseg: 3 }).cyl(0.05, 0.05, 0.02, 0x8fe0ff, sx * 0.08, 0.22, 0.585, PI / 2, 0, 0, { seg: 8, glow: true });
    b.sph(0.035, IZ.pink, sx * 0.14, 0.06, 0.55, 1, 0.7, 0.5, { seg: 4 });
  }
  b.box(0.26, 0.03, 0.03, 0x3a3a44, 0, 0.22, 0.5);
  // the big bushy tail, curling up behind
  for (let i = 0; i < 5; i++) b.sph(0.17 - i * 0.012, i % 2 ? F : 0xd8884a, 0, 0.05 + i * 0.12, -0.42 - Math.sin(i * 0.6) * 0.18, 1, 1, 1.1, { seg: 7 });
  bigAcornMini(b);
}, {
  wings: (b, sx) => { b.sph(0.36, 0xc8783a, sx * 0.34, 0, 0, 1.2, 0.07, 0.75, { seg: 9 }); b.sph(0.3, 0xf0c890, sx * 0.34, -0.012, 0, 1.05, 0.06, 0.62, { seg: 8 }); b.sph(0.06, 0xf0c890, sx * 0.72, -0.01, 0.2, 1, 0.6, 1, { seg: 5 }); }, wingAt: [0.18, 0.04, 0],
});
function bigAcornMini(b) { b.sph(0.13, IZ.acorn, 0, -0.33, 0.2, 1, 1.1, 1, { seg: 8 }).sph(0.14, IZ.cap, 0, -0.25, 0.2, 1, 0.55, 1, { seg: 7 }); }

// ---------- Pixel World ----------
// Pixel the cat's own world: a cosy cottage garden at golden hour, with cushions, cardboard boxes, balls of wool, goldfish
// ponds and a great many cats having a lovely time doing nothing at all.
export const PXW = { grass: 0x86c25a, grassL: 0xa0d478, grassD: 0x6aa848, fur: 0x2a2a33, furL: 0x41414f, white: 0xf7f5ef, green: 0x8fdc50, eyeK: 0x0b0b0f, pink: 0xf59aa8,
  teal: 0x2fb8b0, tealD: 0x1f8a86, gold: 0xf2c230, ginger: 0xf0954a, gingerD: 0xc8702e, grey: 0x9aa0ac, greyD: 0x6f7480, cream: 0xf6e6c8,
  box: 0xd2a46a, boxD: 0xa87a44, wool: [0xff6fa8, 0x6fb8ff, 0xffd23f, 0x9a6fe0, 0x6fd88a], cushion: 0x9a6fe0, cushionL: 0xc8a8f0, rope: 0xd8b880, ropeD: 0xb08e58,
  fish: 0xff8a2a, fishL: 0xffb35a, water: 0x8fd8f8, milk: 0xfffdf6, brick: 0xc8785a, brickD: 0xa85a40, wood: 0xc8964a, woodD: 0x9a6a3a, blossom: 0xffb8d8, lav: 0xb89ae8 };
// A cat sitting up nicely and facing +z, about 1 s high (to the tips of its ears). o.coat: 'pixel' (black with a white bib,
// socks and blaze, green eyes, a teal collar with a bell, like Pixel), 'ginger', 'grey' or 'cream'. o.asleep curls it up
// into a sleeping loaf with its eyes shut. (Simple shapes, so that it can be copied all over the world cheaply; the Pixel
// who runs with Robyn is in pets.js.)
export function catInto(b, x, y, z, s = 1, o = {}) {
  const coat = o.coat || 'pixel', px = coat === 'pixel';
  const K = px ? PXW.fur : coat === 'ginger' ? PXW.ginger : coat === 'grey' ? PXW.grey : PXW.cream;
  const W = px ? PXW.white : coat === 'ginger' ? 0xfff0dc : coat === 'grey' ? 0xe8eaf0 : 0xffffff;
  const S = px ? PXW.furL : coat === 'ginger' ? PXW.gingerD : coat === 'grey' ? PXW.greyD : 0xe8d4b0;   // stripes and shading
  b.at(x, y, z, o.ry || 0, () => {
    if (o.asleep) {
      // curled up: a round loaf of a body, the tail wrapped round the front, head tucked down, eyes shut
      b.sph(0.32, K, 0, 0.2, 0, 1.15, 0.65, 1, { seg: 10 }).sph(0.2, W, 0, 0.14, 0.18, 1.1, 0.6, 0.7, { seg: 8 });
      b.tor(0.3, 0.055, K, 0, 0.07, 0.02, PI / 2, 0, 0, { arc: PI * 1.3, seg: 12, tseg: 4 }).sph(0.06, W, -0.29, 0.07, 0.1, 1, 1, 1, { seg: 5 });
      b.sph(0.16, K, 0.12, 0.32, 0.2, 1.1, 0.92, 1, { seg: 10 }).sph(0.07, W, 0.12, 0.28, 0.33, 1.2, 0.8, 0.6, { seg: 7 });
      for (const sx of [-1, 1]) {
        b.cone(0.055, 0.12, K, 0.12 + sx * 0.09, 0.46, 0.18, -0.2, 0, -sx * 0.3, { seg: 5 });
        b.tor(0.028, 0.008, PXW.eyeK, 0.12 + sx * 0.055, 0.34, 0.345, 0, 0, PI, { arc: PI, seg: 5 });
      }
      if (o.zzz) for (let i = 0; i < 3; i++) b.box(0.08 + i * 0.03, 0.02, 0.02, 0xffffff, 0.3 + i * 0.12, 0.55 + i * 0.16, 0.2, 0, 0, 0, { glow: true });
      return;
    }
    // body, sitting: haunches, a tummy, and front legs with paws
    b.sph(0.24, K, 0, 0.24, -0.06, 1.05, 0.95, 1.1, { seg: 10 }).sph(0.18, K, 0, 0.46, 0.0, 0.95, 1.2, 0.9, { seg: 10 }).sph(0.15, W, 0, 0.42, 0.1, 0.85, 1.2, 0.6, { seg: 9 });
    for (const sx of [-1, 1]) {
      b.sph(0.13, K, sx * 0.16, 0.15, -0.05, 0.8, 0.9, 1.3, { seg: 7 }).cyl(0.045, 0.05, 0.32, K, sx * 0.08, 0.18, 0.12, 0, 0, 0, { seg: 6 }).sph(0.058, W, sx * 0.08, 0.035, 0.16, 1, 0.6, 1.3, { seg: 6 });
    }
    if (!px) for (let i = 0; i < 3; i++) b.tor(0.19 - i * 0.01, 0.018, S, 0, 0.32 + i * 0.12, -0.04, PI / 2 - 0.2, 0, 0, { arc: PI, seg: 8, tseg: 3 });   // tabby stripes
    // a long tail curling up round one side, with a white tip on Pixel
    b.tor(0.2, 0.04, K, 0.12, 0.08, 0.04, PI / 2, 0, 0.3, { arc: PI * 0.9, seg: 10, tseg: 4 }).sph(0.045, px ? W : K, -0.06, 0.08, 0.2, 1, 1, 1, { seg: 5 });
    // collar and bell
    b.tor(0.115, 0.022, px ? PXW.teal : o.collar || 0xe5383b, 0, 0.6, 0.02, PI / 2 - 0.3, 0, 0, { seg: 12, tseg: 4 }).sph(0.03, PXW.gold, 0, 0.55, 0.13, 1, 1, 1, { seg: 6 });
    // head: round, with fluffy cheeks, whisker pads, a pink nose and big eyes
    b.sph(0.16, K, 0, 0.76, 0.03, 1.15, 0.95, 1.0, { seg: 12 });
    for (const sx of [-1, 1]) b.sph(0.07, K, sx * 0.14, 0.72, 0.04, 0.8, 0.8, 0.9, { seg: 6 });
    b.sph(0.05, W, -0.035, 0.705, 0.165, 1, 0.8, 0.8, { seg: 7 }).sph(0.05, W, 0.035, 0.705, 0.165, 1, 0.8, 0.8, { seg: 7 }).sph(0.04, W, 0, 0.67, 0.14, 1, 0.8, 1, { seg: 6 });
    if (px) b.sph(0.03, W, 0, 0.82, 0.17, 0.7, 1.7, 0.5, { seg: 6 });
    b.sph(0.02, PXW.pink, 0, 0.735, 0.2, 1.3, 0.8, 0.8, { seg: 5 });
    for (const sx of [-1, 1]) {
      b.sph(0.045, o.eyes || PXW.green, sx * 0.065, 0.79, 0.145, 1, 1.15, 0.5, { seg: 7, glow: !!o.eyes }).sph(0.02, PXW.eyeK, sx * 0.065, 0.79, 0.165, 0.5, 1.2, 0.5, { seg: 5 }).sph(0.011, 0xffffff, sx * 0.065 + 0.012, 0.81, 0.17, 1, 1, 0.5, { seg: 4 });
      b.cone(0.065, 0.15, K, sx * 0.1, 0.92, 0.0, 0, 0, -sx * 0.25, { seg: 5 }).cone(0.035, 0.09, PXW.pink, sx * 0.1, 0.905, 0.025, 0, 0, -sx * 0.25, { seg: 4 });
      for (const k of [-1, 1]) b.box(0.16, 0.006, 0.006, 0xffffff, sx * 0.13, 0.7 + k * 0.012, 0.15, 0, 0, sx * k * 0.15);
    }
  }, s);
}
// A ball of wool r across, wound in colour c, with a loose strand trailing off it.
export function yarnBallInto(b, x, y, z, r, c, o = {}) {
  b.sph(r, c, x, y, z, 1, 1, 1, { seg: o.lo ? 8 : 12, grad: 0.85 });
  const d = new THREE.Color(c).multiplyScalar(0.78).getHex();
  const n = o.lo ? 3 : 5;
  for (let i = 0; i < n; i++) b.tor(r * 1.01, r * 0.045, d, x, y, z, i * 0.7, i * 1.3, 0.4 + i * 0.5, { seg: o.lo ? 10 : 16, tseg: 3 });
  if (o.strand !== false) b.tor(r * 0.8, r * 0.05, c, x + r * 0.7, y - r * 0.85, z + r * 0.2, PI / 2, 0, 0, { arc: PI * 1.2, seg: 8, tseg: 3 });
}
// A goldfish facing +x, about 0.5 s long.
export function goldfishInto(b, x, y, z, s = 1, c = PXW.fish) {
  b.at(x, y, z, 0, () => {
    b.sph(0.16, c, 0, 0, 0, 1.4, 1, 0.7, { seg: 9 }).cone(0.14, 0.2, PXW.fishL, -0.27, 0, 0, 0, 0, PI / 2, { seg: 6 });
    b.sph(0.04, 0xffffff, 0.14, 0.04, 0.07, 1, 1, 0.6, { seg: 5 }).sph(0.022, PXW.eyeK, 0.155, 0.04, 0.09, 1, 1, 0.6, { seg: 4 });
    b.cone(0.06, 0.1, PXW.fishL, 0, 0.14, 0, 0, 0, -0.4, { seg: 4 });
  }, s);
}
// A cardboard box, w x h x d, with its flaps open.
export function cardBoxInto(b, x, y, z, w, h, d, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.box(w, h, d, PXW.box, 0, h / 2, 0, 0, 0, 0, { grad: 0.8 }).box(w * 0.94, 0.02, d * 0.94, PXW.boxD, 0, h - 0.01, 0);
    b.box(w * 0.3, 0.03, 0.02, 0xc8a070, 0, h * 0.6, d / 2 + 0.005);
    for (const sz of [-1, 1]) b.box(w, 0.02, d * 0.42, PXW.box, 0, h + d * 0.14, sz * (d / 2 + d * 0.14), sz * 0.9, 0, 0);
    for (const sx of [-1, 1]) b.box(w * 0.4, 0.02, d, PXW.boxD, sx * (w / 2 + w * 0.12), h + w * 0.1, 0, 0, 0, -sx * 0.8);
  });
}
// A squashy square cushion, w across, with a button in the middle and tassels at the corners.
export function cushionInto(b, x, y, z, w, c, ry = 0, o = {}) {
  b.at(x, y, z, ry, () => {
    b.sph(w / 2, c, 0, w * 0.13, 0, 1, 0.26, 1, { seg: 12, grad: 0.85 }).box(w * 0.86, w * 0.14, w * 0.86, c, 0, w * 0.12, 0, 0, 0, 0, { grad: 0.85 });
    b.sph(w * 0.05, o.button || PXW.gold, 0, w * 0.26, 0, 1, 0.5, 1, { seg: 6 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cone(w * 0.04, w * 0.12, o.button || PXW.gold, sx * w * 0.46, w * 0.08, sz * w * 0.46, PI, 0, 0, { seg: 4 });
  });
}
// A pot of catnip: a terracotta pot with a bushy green plant and little lilac flowers. About 1 s high.
export function catnipInto(b, x, y, z, s = 1) {
  b.at(x, y, z, 0, () => {
    b.cyl(0.26, 0.2, 0.36, PXW.brick, 0, 0.18, 0, 0, 0, 0, { seg: 10, grad: 0.85 }).cyl(0.29, 0.29, 0.08, PXW.brickD, 0, 0.36, 0, 0, 0, 0, { seg: 10 }).cyl(0.25, 0.25, 0.02, 0x6a4a30, 0, 0.4, 0, 0, 0, 0, { seg: 10 });
    // soft heart-shaped leaves in pairs up short stems, and spikes of little lilac flowers poking out of the top
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26, q = i ? 0.13 : 0, sx = Math.cos(a) * q, sz = Math.sin(a) * q, h = 0.32 + (i % 2) * 0.08;
      b.cyl(0.012, 0.016, h, PXW.grassD, sx, 0.4 + h / 2, sz, 0, 0, Math.cos(a) * 0.2, { seg: 4 });
      for (let k = 0; k < 3; k++) for (const side of [-1, 1]) { const la = a + side * 1.4 + k * 0.6; b.sph(0.1 - k * 0.015, k % 2 ? PXW.grass : PXW.grassL, sx + Math.cos(la) * 0.09, 0.46 + k * 0.1, sz + Math.sin(la) * 0.09, 1, 0.35, 0.7, { seg: 5 }); }
      if (i % 2 === 0) for (let k = 0; k < 5; k++) b.sph(0.03 - k * 0.003, k % 2 ? PXW.lav : 0xd8c0f8, sx, 0.4 + h + 0.02 + k * 0.045, sz, 1, 0.8, 1, { seg: 4 });
    }
  }, s);
}

def('yarnBasket', 'low', 1.4, 0.92, 1.0, (b) => {
  // a knitting basket full of balls of wool, two needles stuck in the top one
  b.cyl(0.55, 0.46, 0.45, PXW.wood, 0, 0.225, 0, 0, 0, 0, { seg: 14, grad: 0.85 });
  for (let i = 0; i < 3; i++) b.tor(0.52 - i * 0.03, 0.03, PXW.woodD, 0, 0.08 + i * 0.16, 0, PI / 2, 0, 0, { seg: 14, tseg: 3 });
  yarnBallInto(b, -0.2, 0.52, 0, 0.22, PXW.wool[0], { strand: false }); yarnBallInto(b, 0.22, 0.5, 0.06, 0.2, PXW.wool[1], { strand: false });
  yarnBallInto(b, 0.02, 0.68, -0.08, 0.2, PXW.wool[2], { strand: false });
  for (const sx of [-1, 1]) b.cyl(0.015, 0.015, 0.5, 0xd8d8e0, sx * 0.06, 0.82, -0.08, 0, 0, sx * 0.4, { seg: 4 }).sph(0.03, PXW.teal, sx * 0.16, 1.03, -0.08, 1, 1, 1, { seg: 5 });
  b.tor(0.3, 0.03, PXW.wool[0], 0.45, 0.04, 0.3, PI / 2, 0, 0, { arc: PI, seg: 8, tseg: 3 });
});
def('fishBowl', 'low', 1.3, 1.05, 1.0, (b) => {
  // a round goldfish bowl on a teal stand: one goldfish swims by the glass, and one is having a jump for joy
  b.cyl(0.34, 0.42, 0.12, PXW.teal, 0, 0.06, 0, 0, 0, 0, { seg: 14 }).tor(0.36, 0.035, PXW.gold, 0, 0.12, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 });
  b.sph(0.46, 0x6fc4ec, 0, 0.46, 0, 1.12, 0.84, 0.95, { seg: 16, grad: 0.8 }).cyl(0.36, 0.36, 0.05, 0xc4efff, 0, 0.79, 0, 0, 0, 0, { seg: 16 }).tor(0.38, 0.04, 0xf4fcff, 0, 0.82, 0, PI / 2, 0, 0, { seg: 18, tseg: 5 });
  b.sph(0.1, 0xffffff, -0.3, 0.62, 0.3, 0.55, 1.2, 0.4, { seg: 6 });      // the shine on the glass
  for (let i = 0; i < 9; i++) { const a = i * 0.35 - 1.4; b.sph(0.065, [0xffd23f, 0xff6fa8, 0xffffff][i % 3], Math.sin(a) * 0.42, 0.22 + (i % 2) * 0.03, Math.cos(a) * 0.36, 1, 0.8, 1, { seg: 5 }); }
  b.box(0.05, 0.3, 0.03, 0x4fae5a, 0.36, 0.42, 0.27, 0, 0, -0.15).box(0.05, 0.22, 0.03, 0x4fae5a, 0.29, 0.38, 0.32, 0, 0, 0.2);
  goldfishInto(b, -0.02, 0.5, 0.42, 0.95);
  b.at(0.1, 0.98, 0, 0, () => { b.sph(0.15, PXW.fish, 0, 0, 0, 0.8, 1.35, 0.75, { seg: 10 }).cone(0.13, 0.16, PXW.fishL, -0.05, -0.2, 0, 0, 0, -0.3, { seg: 6 }); for (const sz of [-1, 1]) b.sph(0.045, 0xffffff, 0.05, 0.08, sz * 0.085, 1, 1, 0.6, { seg: 6 }).sph(0.024, PXW.eyeK, 0.06, 0.08, sz * 0.11, 1, 1, 0.6, { seg: 5 }).cone(0.05, 0.13, PXW.fishL, -0.1, 0, sz * 0.12, sz * 0.9, 0, 0.8, { seg: 4 }); });
  for (let i = 0; i < 6; i++) b.sph(0.035, 0xe8faff, 0.1 + Math.cos(i) * 0.26, 0.9 + (i % 3) * 0.06, Math.sin(i) * 0.24, 1, 1.4, 1, { seg: 5 });
});
def('catBox', 'low', 1.4, 1.05, 1.0, (b) => {
  // a cardboard box with a cat in it, of course: sitting up very pleased with herself, with her paws over the edge
  const w = 1.3, h = 0.5, d = 0.86;
  b.box(w, h, d, PXW.box, 0, h / 2, 0, 0, 0, 0, { grad: 0.85 }).box(w * 0.92, 0.04, d * 0.9, 0x7a5430, 0, h, 0);
  for (const sx of [-1, 1]) b.box(0.4, 0.03, d, 0xe0b880, sx * (w / 2 + 0.16), h - 0.1, 0, 0, 0, -sx * 0.6);
  b.box(w, 0.34, 0.03, 0xe0b880, 0, h - 0.1, d / 2 + 0.09, -0.55, 0, 0).box(w, 0.32, 0.03, 0xc8985e, 0, h + 0.12, -d / 2 - 0.05, -0.3, 0, 0);
  b.box(0.16, h + 0.01, d + 0.01, 0xecc894, -0.42, h / 2, 0).box(0.34, 0.2, 0.02, 0xffffff, 0.34, 0.16, d / 2 + 0.01);
  b.sph(0.045, PXW.teal, 0.34, 0.14, d / 2 + 0.025, 1.3, 1, 0.3, { seg: 6 }); for (let i = 0; i < 3; i++) b.sph(0.02, PXW.teal, 0.29 + i * 0.05, 0.21, d / 2 + 0.025, 1, 1, 0.3, { seg: 4 });
  catInto(b, 0.02, 0.06, -0.02, 1.0, { ry: 0.05 });
  for (const sx of [-1, 1]) b.sph(0.085, PXW.white, sx * 0.2 + 0.02, h + 0.04, d / 2 - 0.02, 1, 0.75, 1.3, { seg: 7 }).cap(0.06, 0.16, PXW.fur, sx * 0.17 + 0.02, h + 0.07, d / 2 - 0.2, PI / 2 - 0.2, 0, 0, { seg: 6 });
});
def('cushionPile', 'low', 1.4, 0.8, 1.1, (b) => {
  // a stack of squashy cushions with a cat asleep on the top one
  cushionInto(b, 0, 0, 0, 1.25, PXW.cushion, 0.1); cushionInto(b, 0.04, 0.22, 0.02, 1.05, PXW.teal, -0.3, { button: 0xffffff });
  catInto(b, 0.02, 0.42, 0, 0.62, { asleep: true, coat: 'ginger', ry: 0.4 });
});
def('milkSaucer', 'low', 1.5, 1.0, 1.0, (b) => {
  // a tall bottle of milk with a cow-spotted label, a big saucer, and a kitten with a milky chin
  b.cyl(0.5, 0.3, 0.16, 0x6fb8ff, -0.2, 0.08, 0.06, 0, 0, 0, { seg: 18, grad: 0.9 }).tor(0.5, 0.045, 0xffffff, -0.2, 0.17, 0.06, PI / 2, 0, 0, { seg: 20, tseg: 5 }).cyl(0.45, 0.45, 0.03, PXW.milk, -0.2, 0.16, 0.06, 0, 0, 0, { seg: 18 });
  b.cyl(0.22, 0.22, 0.56, 0xfafdff, 0.46, 0.28, -0.08, 0, 0, 0, { seg: 14, grad: 0.92 }).sph(0.22, 0xfafdff, 0.46, 0.56, -0.08, 1, 0.7, 1, { seg: 14 }).cyl(0.1, 0.13, 0.26, 0xfafdff, 0.46, 0.76, -0.08, 0, 0, 0, { seg: 12 }).cyl(0.125, 0.125, 0.09, 0xe5484a, 0.46, 0.92, -0.08, 0, 0, 0, { seg: 12 });
  b.cyl(0.228, 0.228, 0.3, PXW.teal, 0.46, 0.3, -0.08, 0, 0, 0, { seg: 14 });
  b.sph(0.1, 0xffffff, 0.44, 0.3, 0.14, 1, 1, 0.25, { seg: 9 }); for (const sx of [-1, 1]) b.cone(0.045, 0.09, 0xffffff, 0.44 + sx * 0.06, 0.4, 0.13, 0, 0, -sx * 0.3, { seg: 4 }).sph(0.016, PXW.eyeK, 0.44 + sx * 0.035, 0.32, 0.17, 1, 1, 0.4, { seg: 4 });
  // the kitten, leaning in for a lap
  b.at(-0.34, 0, -0.36, 0.25, () => { b.sph(0.2, PXW.ginger, 0, 0.3, 0, 1, 1, 1.15, { seg: 10 }).sph(0.19, PXW.ginger, 0, 0.56, 0.18, 1.12, 0.94, 0.95, { seg: 11 }).sph(0.08, 0xffffff, 0, 0.49, 0.33, 1.3, 0.8, 0.7, { seg: 7 }).sph(0.026, PXW.pink, 0, 0.54, 0.39, 1.3, 0.8, 0.8, { seg: 5 });
    for (const sx of [-1, 1]) b.cone(0.085, 0.18, PXW.ginger, sx * 0.12, 0.76, 0.15, 0, 0, -sx * 0.28, { seg: 5 }).cone(0.045, 0.1, PXW.pink, sx * 0.12, 0.745, 0.185, 0, 0, -sx * 0.28, { seg: 4 }).sph(0.045, PXW.eyeK, sx * 0.085, 0.6, 0.345, 0.9, 1.2, 0.5, { seg: 6 }).sph(0.015, 0xffffff, sx * 0.085 + 0.012, 0.62, 0.37, 1, 1, 0.5, { seg: 4 }).cyl(0.05, 0.05, 0.3, PXW.ginger, sx * 0.1, 0.15, 0.16, 0, 0, 0, { seg: 6 }).box(0.03, 0.09, 0.03, PXW.gingerD, sx * 0.05, 0.73, 0.23, -0.4);
    b.tor(0.2, 0.045, PXW.ginger, 0.24, 0.34, -0.1, 0, 0.5, -0.6, { arc: PI * 1.1, seg: 10, tseg: 5 }); });
});
def('toyMice', 'low', 1.4, 0.7, 0.9, (b) => {
  // two giant clockwork toy mice with keys in their backs
  for (const sx of [-1, 1]) b.at(sx * 0.35, 0, 0, sx * 0.3, () => {
    b.sph(0.26, sx > 0 ? PXW.grey : 0xffb0c8, 0, 0.22, 0, 0.85, 0.8, 1.3, { seg: 10 }).sph(0.04, PXW.pink, 0, 0.2, 0.34, 1, 1, 1, { seg: 5 });
    for (const ex of [-1, 1]) b.cyl(0.1, 0.1, 0.02, PXW.pink, ex * 0.13, 0.4, 0.12, PI / 2, 0, 0, { seg: 8 }).sph(0.025, PXW.eyeK, ex * 0.07, 0.3, 0.27, 1, 1, 0.6, { seg: 4 });
    b.cyl(0.02, 0.02, 0.18, PXW.gold, 0, 0.45, -0.12, 0, 0, 0, { seg: 4 }).tor(0.07, 0.02, PXW.gold, 0, 0.58, -0.12, 0, 0, 0, { seg: 8, tseg: 3 });
    b.tor(0.18, 0.015, PXW.pink, 0, 0.05, -0.4, PI / 2, 0, 0, { arc: PI, seg: 8, tseg: 3 });
  });
});
def('scratchPost', 'tall', 1.6, 2.9, 1.4, (b) => {
  // a cat tree: a fat rope post with a hidey-hole house at the foot, a cushioned shelf half-way up, a dangling ball of wool, and Pixel on top
  b.cyl(0.74, 0.78, 0.14, PXW.cushion, 0, 0.07, 0, 0, 0, 0, { seg: 18 });
  b.box(1.0, 0.72, 0.86, 0xe4d2fa, 0, 0.5, 0.06, 0, 0, 0, 0, { grad: 0.85 }).box(1.1, 0.1, 0.96, PXW.cushion, 0, 0.9, 0.06);
  b.cyl(0.27, 0.27, 0.03, 0x3a2a4a, 0, 0.46, 0.495, PI / 2, 0, 0, { seg: 16 }).tor(0.28, 0.045, PXW.teal, 0, 0.46, 0.5, 0, 0, 0, { seg: 18, tseg: 5 });
  b.sph(0.17, PXW.grey, 0, 0.42, 0.47, 1.1, 0.95, 0.7, { seg: 10 }).sph(0.055, 0xffffff, 0, 0.375, 0.58, 1.4, 0.8, 0.6, { seg: 6 }).sph(0.02, PXW.pink, 0, 0.4, 0.62, 1.3, 0.8, 0.7, { seg: 4 });
  for (const sx of [-1, 1]) b.cone(0.06, 0.13, PXW.grey, sx * 0.1, 0.6, 0.47, 0, 0, -sx * 0.3, { seg: 5 }).sph(0.04, 0xffd23f, sx * 0.07, 0.46, 0.58, 1, 1.15, 0.5, { seg: 6 }).sph(0.018, PXW.eyeK, sx * 0.07, 0.46, 0.6, 0.6, 1.3, 0.5, { seg: 4 });
  b.cyl(0.22, 0.22, 1.1, 0xe8cc98, 0, 1.45, 0, 0, 0, 0, { seg: 12 }); for (let i = 0; i < 8; i++) b.tor(0.225, 0.045, i % 2 ? PXW.rope : 0xf4dfb4, 0, 1.0 + i * 0.13, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 });
  b.cyl(0.4, 0.36, 0.1, PXW.cushion, 0.42, 1.42, 0.1, 0, 0, 0, { seg: 14 }).tor(0.38, 0.06, 0xffffff, 0.42, 1.48, 0.1, PI / 2, 0, 0, { seg: 14, tseg: 5 });
  b.sph(0.2, PXW.cream, 0.46, 1.58, 0.12, 1.2, 0.7, 1, { seg: 9 }).sph(0.12, PXW.cream, 0.56, 1.68, 0.26, 1.1, 0.95, 1, { seg: 9 }); for (const sx of [-1, 1]) b.cone(0.045, 0.1, PXW.cream, 0.56 + sx * 0.07, 1.8, 0.24, 0, 0, -sx * 0.3, { seg: 4 });
  b.cyl(0.66, 0.6, 0.12, PXW.cushion, 0, 2.02, 0, 0, 0, 0, { seg: 18 }).tor(0.62, 0.075, 0xffffff, 0, 2.08, 0, PI / 2, 0, 0, { seg: 18, tseg: 5 });
  b.cyl(0.012, 0.012, 0.36, 0xffffff, -0.5, 1.82, 0.3, 0, 0, 0, { seg: 4 }); yarnBallInto(b, -0.5, 1.54, 0.3, 0.14, PXW.wool[0], { lo: true, strand: false });
  catInto(b, 0, 2.06, 0.02, 0.92);
});
def('pixelStatue', 'tall', 1.4, 2.9, 1.0, (b) => {
  // a statue of Pixel on a plinth, with a golden fish trophy
  b.box(1.0, 1.0, 0.9, PXW.teal, 0, 0.5, 0, 0, 0, 0, { grad: 0.88 }).box(1.12, 0.1, 1.0, 0xffffff, 0, 1.05, 0).box(1.12, 0.1, 1.0, 0xffffff, 0, 0.05, 0);
  goldfishInto(b, 0, 0.6, 0.47, 0.9, PXW.gold);
  catInto(b, 0, 1.1, 0, 1.75);
});
def('catnipTall', 'tall', 1.4, 2.8, 1.4, (b) => {
  // a giant pot of catnip in flower
  catnipInto(b, 0, 0, 0, 2.6);
  b.sph(0.12, 0xffd23f, 0.3, 2.5, 0.45, 1.4, 0.3, 1, { seg: 6 }).sph(0.05, 0x2a2a33, 0.3, 2.52, 0.45, 2, 0.6, 0.6, { seg: 4 });   // a butterfly having a rest
});
def('boxTower', 'tall', 1.5, 2.9, 1.2, (b) => {
  // a wobbly tower of parcels, tied up with ribbon, with a cat at every hole and one on top wearing a box for a hat
  const face = (x, y, z, s, k, w, e) => b.at(x, y, z, 0, () => { b.sph(0.2, k, 0, 0, 0, 1.15, 0.95, 0.7, { seg: 10 }).sph(0.065, w, 0, -0.06, 0.13, 1.5, 0.8, 0.6, { seg: 6 }).sph(0.024, PXW.pink, 0, -0.03, 0.175, 1.3, 0.8, 0.7, { seg: 4 }); for (const sx of [-1, 1]) b.cone(0.075, 0.16, k, sx * 0.13, 0.2, 0, 0, 0, -sx * 0.3, { seg: 5 }).sph(0.05, e, sx * 0.085, 0.03, 0.125, 1, 1.15, 0.5, { seg: 7 }).sph(0.024, PXW.eyeK, sx * 0.085, 0.03, 0.15, 0.6, 1.3, 0.5, { seg: 5 }); }, s);
  const par = (y, w, h, d, c, ry, rib) => b.at(0, y, 0, ry, () => { b.box(w, h, d, c, 0, h / 2, 0, 0, 0, 0, { grad: 0.86 }).box(w + 0.02, h * 0.13, d + 0.02, rib, 0, h * 0.86, 0).box(0.02, h * 0.3, 0.02, 0xffffff, w * 0.36, h * 0.25, d / 2 + 0.01); });
  par(0, 1.36, 0.92, 1.0, PXW.box, 0.05, PXW.teal); par(0.94, 1.16, 0.78, 0.9, 0xe0b880, -0.1, 0xff6fa8); par(1.74, 0.94, 0.62, 0.8, PXW.box, 0.08, 0xffd23f);
  for (const [x, y, z, r] of [[-0.2, 0.42, 0.515, 0.29], [0.16, 1.3, 0.47, 0.25]]) b.cyl(r, r, 0.03, 0x4a3020, x, y, z, PI / 2, 0, 0, { seg: 14 });
  face(-0.2, 0.38, 0.52, 1.12, PXW.ginger, 0xfff0dc, PXW.green); face(0.16, 1.27, 0.48, 1.0, PXW.grey, 0xffffff, 0xffd23f);
  b.sph(0.08, 0xffffff, 0.26, 0.2, 0.52, 1, 0.8, 1.1, { seg: 6 });
  b.sph(0.24, PXW.fur, 0, 2.42, 0, 1.3, 0.55, 1, { seg: 10 }); face(0, 2.6, 0.14, 1.05, PXW.fur, 0xffffff, PXW.green);
  b.tor(0.26, 0.05, PXW.fur, 0.36, 2.55, -0.1, 0, 0, -0.9, { arc: PI, seg: 10, tseg: 5 }).sph(0.06, 0xffffff, 0.53, 2.76, -0.1, 1, 1, 1, { seg: 5 });
});
def('fishTins', 'tall', 1.3, 2.8, 1.2, (b) => {
  // a pyramid of tins of fish, each with a smiling fish on the label
  const tin = (x, y, z) => { b.cyl(0.3, 0.3, 0.5, 0xd8dce4, x, y + 0.25, z, 0, 0, 0, { seg: 12 }).cyl(0.305, 0.305, 0.34, PXW.teal, x, y + 0.25, z, 0, 0, 0, { seg: 12 }); goldfishInto(b, x, y + 0.25, z + 0.3, 0.5); };
  for (let row = 0; row < 4; row++) for (let i = 0; i <= 3 - row; i++) tin((i - (3 - row) / 2) * 0.62, row * 0.52, 0);
  b.cyl(0.32, 0.32, 0.04, PXW.gold, 0, 2.1, 0, 0, 0, 0, { seg: 12 }).cyl(0.03, 0.03, 0.3, PXW.gold, 0, 2.27, 0, 0, 0, 0, { seg: 4 });
  goldfishInto(b, 0, 2.5, 0, 0.9, PXW.gold);
});
def('rollYarn', 'low', 1.0, 1.0, 1.0, (b) => {
  // an enormous ball of wool rolling down the lane, trailing its loose end
  yarnBallInto(b, 0, 0, 0, 0.45, PXW.wool[0], { strand: false });
}, { center: true });
def('mouseRun', 'low', 1.3, 0.8, 0.9, (b) => {
  // a clockwork toy mouse scurrying across, its key going round; it faces +x
  b.sph(0.34, PXW.grey, 0, 0.3, 0, 1.3, 0.85, 0.85, { seg: 12 }).sph(0.05, PXW.pink, 0.45, 0.28, 0, 1, 1, 1, { seg: 6 });
  for (const sz of [-1, 1]) b.cyl(0.14, 0.14, 0.02, PXW.pink, 0.2, 0.55, sz * 0.16, 0, 0, PI / 2 - 0.3, { seg: 10 }).sph(0.035, PXW.eyeK, 0.35, 0.38, sz * 0.1, 1, 1, 0.6, { seg: 5 });
  b.cyl(0.025, 0.025, 0.2, PXW.gold, -0.1, 0.62, 0, 0, 0, 0, { seg: 4 }).tor(0.09, 0.025, PXW.gold, -0.1, 0.78, 0, 0, PI / 2, 0, { seg: 8, tseg: 3 });
  b.tor(0.25, 0.02, PXW.pink, -0.55, 0.1, 0, PI / 2, 0, 0, { arc: PI, seg: 8, tseg: 3 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.sph(0.06, 0x3a3a44, sx * 0.22, 0.05, sz * 0.18, 1, 1, 0.5, { seg: 6 });
});
def('cheeseWheel', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the mouse drops: a round of cheese full of holes, bowling along
  b.cyl(0.44, 0.44, 0.4, 0xffd23f, 0, 0, 0, 0, 0, PI / 2, { seg: 16, grad: 0.88 });
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) b.cyl(0.07 - i * 0.008, 0.07 - i * 0.008, 0.02, 0xe0a020, sx * 0.205, Math.sin(i * 1.7) * 0.25, Math.cos(i * 1.7) * 0.25, 0, 0, PI / 2, { seg: 8 });
}, { center: true });
def('planeMouse', 'deco', 2.2, 1.1, 1.4, (b) => {
  // a cheeky mouse flying a paper aeroplane, with a round of cheese to drop
  b.box(0.3, 0.06, 1.0, 0xffffff, 0, -0.08, 0.05).prism(0.3, 0.2, 1.0, 0xf0f4fa, 0, -0.3, 0.05, 0);
  b.sph(0.2, PXW.grey, 0, 0.12, 0.05, 0.9, 0.95, 1.1, { seg: 9 }).sph(0.04, PXW.pink, 0, 0.12, 0.3, 1, 1, 1, { seg: 5 });
  for (const sx of [-1, 1]) {
    b.cyl(0.11, 0.11, 0.02, PXW.pink, sx * 0.14, 0.3, 0.02, PI / 2, 0, 0, { seg: 8 });
    b.tor(0.05, 0.015, 0x3a3a44, sx * 0.07, 0.2, 0.22, 0, 0, 0, { seg: 8, tseg: 3 }).cyl(0.045, 0.045, 0.02, 0x8fe0ff, sx * 0.07, 0.2, 0.225, PI / 2, 0, 0, { seg: 8, glow: true });
  }
  b.box(0.2, 0.03, 0.03, 0x3a3a44, 0, 0.2, 0.18).cone(0.05, 0.4, 0xe5383b, 0, 0.12, -0.25, -PI / 2 - 0.4, 0, 0, { seg: 5 });   // goggles and a red scarf streaming back
  b.cyl(0.13, 0.13, 0.1, 0xffd23f, 0, -0.33, 0.25, 0, 0, PI / 2, { seg: 10 });
}, {
  wings: (b, sx) => { b.box(0.8, 0.025, 0.55, 0xffffff, sx * 0.4, 0, -0.05, 0, sx * 0.35, 0).box(0.5, 0.03, 0.04, 0xd8e0ea, sx * 0.3, 0.01, 0.05, 0, sx * 0.35, 0); }, wingAt: [0.12, -0.06, 0],
});

// ----- the set piece "Mind the paws!": Big Pixel's paws and tail, reaching over from the garden -----
// A giant black front leg in a white sock. The paw stands on the lane it is put in and the leg goes off along +x, over the garden wall.
def('giantPaw', 'tall', 2.0, 2.4, 1.9, (b) => {
  b.sph(1.0, PXW.white, 0.12, 0.92, 0, 1.1, 0.95, 0.98, { seg: 18, grad: 0.85 });
  for (let i = 0; i < 5; i++) { const a = PI / 2 + (i + 0.5) / 5 * PI; b.sph(0.4, PXW.white, 0.05 + Math.cos(a) * 0.74, 0.38, Math.sin(a) * 0.74, 1, 0.95, 1, { seg: 10, grad: 0.85 }); }
  for (let i = 1; i < 5; i++) { const a = PI / 2 + i / 5 * PI; b.box(0.05, 0.42, 0.05, 0xd8d0cc, 0.05 + Math.cos(a) * 0.98, 0.46, Math.sin(a) * 0.98, 0, -a, 0.2); }
  b.cyl(0.95, 0.86, 1.2, PXW.white, 0.95, 1.22, 0, 0, 0, -PI / 2 + 0.22, { seg: 18 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; b.sph(0.36, PXW.white, 1.66, 1.38 + Math.cos(a) * 0.74, Math.sin(a) * 0.74, 1.15, 1, 1, { seg: 7 }); }      // the fluffy top of the sock
  b.cyl(1.08, 0.9, 9, PXW.fur, 5.9, 2.3, 0, 0, 0, -PI / 2 + 0.22, { seg: 18 }).sph(1.08, PXW.fur, 10.2, 3.25, 0, 1, 1, 1, { seg: 12 });
  for (let i = 0; i < 6; i++) for (const sz of [-1, 1]) b.cone(0.2, 0.55, PXW.furL, 3.3 + i * 1.2, 2.25 + (i % 2) * 0.5 + i * 0.2, sz * (0.86 + i * 0.02), 0, 0, 1.9, { seg: 4 });
});
// what goes round the leg where it crosses a lane: a teal ribbon with a gold bell
def('pawRibbon', 'tall', 1.7, 2.5, 1.9, (b) => {
  b.cyl(1.05, 1.04, 0.5, PXW.teal, 0, 1.52, 0, 0, 0, -PI / 2 + 0.22, { seg: 20 });
  for (const sx of [-1, 1]) b.cyl(1.08, 1.08, 0.08, PXW.gold, sx * 0.28, 1.52 + sx * 0.062, 0, 0, 0, -PI / 2 + 0.22, { seg: 20 });
  for (const sz of [-1, 1]) { b.sph(0.36, PXW.gold, 0, 0.72, sz * 0.95, 1, 1, 1, { seg: 12, grad: 0.85 }).tor(0.36, 0.035, 0xc8941c, 0, 0.72, sz * 0.95, PI / 2, 0, 0, { seg: 14, tseg: 4 }).box(0.26, 0.05, 0.05, 0x5a3a10, 0, 0.56, sz * 1.27).sph(0.08, 0x5a3a10, 0, 0.6, sz * 1.27, 1, 1, 0.5, { seg: 6 }); }
});
// her tail, lying right across the boards: a plain piece, a piece that goes off over the wall (+x), and the curly white tip (it curls up at +x)
const tailInto = (b, pts, r, white = 9) => {      // white: the point where the white tip begins
  const V = pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), n = pts.length, tube = (a, z, c) => { if (z > a) b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V.slice(a, z + 1)), (z - a) * 3, r, 11, false), c, 0, 0, 0); };
  const w = Math.min(white, n - 1); tube(0, w, PXW.fur); if (w < n - 1) tube(w, n - 1, PXW.white);
  b.sph(r, PXW.fur, ...pts[0], 0, 1, 1, 1, { seg: 11 }).sph(r, w < n - 1 ? PXW.white : PXW.fur, ...pts[n - 1], 0, 1, 1, 1, { seg: 11 });
  if (w < n - 1) for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.cone(r * 0.4, r * 1.1, PXW.white, pts[w][0] - 0.12, pts[w][1] + Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, 0, 0, PI / 2 + 0.1, { seg: 4 }); }
  for (let i = 0; i < n * 2; i++) { const p = V[(i * 5) % n], a = i * 2.3, c = (i * 5) % n > w ? 0xe4dedc : PXW.furL; b.cone(r * 0.26, r * 0.8, c, p.x + 0.15, p.y + Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, 0, 0, 1.25, { seg: 4 }); }
};
def('giantTail', 'low', 2.2, 0.8, 0.8, (b) => { tailInto(b, [[-1.2, 0.38], [-0.4, 0.38], [0.4, 0.38], [1.2, 0.38]], 0.38); });
def('giantTailEnd', 'low', 2.2, 0.8, 0.8, (b) => { tailInto(b, [[-1.2, 0.38], [-0.4, 0.38], [0.4, 0.38], [1.1, 0.42], [1.8, 0.7], [2.5, 1.15], [3.2, 1.35], [4.2, 1.3], [5.4, 1.1], [6.6, 0.8]], 0.38); });
def('giantTailTip', 'low', 2.2, 0.8, 0.8, (b) => { tailInto(b, [[-1.2, 0.38], [-0.5, 0.38], [0.2, 0.38], [0.8, 0.4], [1.35, 0.55], [1.7, 0.95], [1.7, 1.45], [1.35, 1.75]], 0.38, 4); });
// ---------- Blackpool ----------
export const BPL = { sand: 0xf0d6a0, sandD: 0xd8ba80, wet: 0xc8a878, red: 0xd8323a, redD: 0xa82430, brick: 0xb8543a, brickD: 0x8f3f2c, cream: 0xfff2d8, creamD: 0xe8d8b8, green: 0x2f8a5a, greenD: 0x1f6a44,
  rock: 0xff8ab8, rockD: 0xe8508f, donkey: 0x8f7f70, donkeyL: 0xc8bcae, donkeyD: 0x5a4c40, eye: 0x1b1f24, cheek: 0xff9ab0, gold: 0xf2c230, blue: 0x2f6fd8, navy: 0x22365c, straw: 0xf0d070, strawD: 0xc8a850,
  wood: 0xa8784a, woodD: 0x7a5434, iron: 0xb0303a, ironD: 0x7a2026, glass: 0xbfe6ff, bulbs: [0xffe27a, 0xff6fae, 0x6ff0ff, 0x9dff6a, 0xffffff, 0xffb347] };
// A seaside donkey with a saddle cloth and long soft ears, facing +x and about 1.7 s high (ears and all).
// Options: ry, saddle (colour, or false), hat (a straw hat with holes for the ears), asleep (lying down with its eyes shut).
export function donkeyInto(b, x, y, z, s = 1, o = {}) {
  const c = o.col || BPL.donkey, l = BPL.donkeyL, d = BPL.donkeyD, low = o.asleep ? -0.5 : 0;
  b.at(x, y, z, o.ry || 0, () => {
    b.sph(0.42, c, 0, 0.78 + low, 0, 1.35, 0.8, 0.82, { seg: 10 }).sph(0.3, l, 0.02, 0.64 + low, 0, 1.2, 0.5, 0.8, { seg: 8 });
    if (o.asleep) { for (const sx of [-0.36, 0.36]) for (const sz of [-1, 1]) b.cap(0.075, 0.36, c, sx + 0.18, 0.08, sz * 0.24, 0, 0, PI / 2, { seg: 6 }).sph(0.085, d, sx + 0.42, 0.08, sz * 0.24, 0.7, 1, 1, { seg: 5 }); }
    else for (const sx of [-0.36, 0.36]) for (const sz of [-0.17, 0.17]) b.cyl(0.075, 0.065, 0.56, c, sx, 0.3, sz, 0, 0, 0, { seg: 6 }).sph(0.085, d, sx + 0.01, 0.04, sz, 1.1, 0.6, 1, { seg: 5 });
    const hy = o.asleep ? 0.62 : 1.28, hx = o.asleep ? 0.78 : 0.72;
    b.cyl(0.13, 0.18, 0.5, c, 0.5, (o.asleep ? 0.5 : 1.05), 0, 0, 0, o.asleep ? -1.1 : -0.6, { seg: 7 });
    b.sph(0.2, c, hx, hy, 0, 1.25, 0.9, 0.85, { seg: 8 }).sph(0.14, l, hx + 0.2, hy - 0.08, 0, 1.1, 0.85, 0.95, { seg: 7 });
    for (const sz of [-1, 1]) {
      if (o.asleep) b.tor(0.04, 0.012, BPL.eye, hx + 0.09, hy + 0.08, sz * 0.15, 0, sz * 0.4, PI, { arc: PI, seg: 6, tseg: 3 });
      else b.sph(0.048, 0xffffff, hx + 0.08, hy + 0.08, sz * 0.13, 1, 1, 0.6, { seg: 5 }).sph(0.027, BPL.eye, hx + 0.1, hy + 0.08, sz * 0.152, 1, 1, 0.6, { seg: 4 });
      b.sph(0.035, BPL.cheek, hx + 0.14, hy - 0.03, sz * 0.13, 0.7, 0.6, 0.5, { seg: 4 }).sph(0.016, d, hx + 0.32, hy - 0.06, sz * 0.05, 1, 1, 1, { seg: 4 });
      const ea = o.asleep ? 0.9 : 0.25;
      b.cone(0.075, 0.42, c, hx - 0.08, hy + 0.34 - (o.asleep ? 0.1 : 0), sz * (0.1 + (o.asleep ? 0.12 : 0)), sz * ea, 0, 0.25, { seg: 5 }).cone(0.038, 0.28, BPL.cheek, hx - 0.06, hy + 0.32 - (o.asleep ? 0.1 : 0), sz * (0.11 + (o.asleep ? 0.12 : 0)), sz * ea, 0, 0.25, { seg: 4 });
    }
    b.tor(0.13, 0.018, BPL.red, hx + 0.2, hy - 0.06, 0, 0, PI / 2, 0, { seg: 9, tseg: 3 });
    if (!o.asleep) for (let i = 0; i < 5; i++) b.box(0.05, 0.14, 0.06, d, 0.36 + i * 0.07, 0.98 + i * 0.07, 0, 0, 0, -0.6);
    b.cyl(0.025, 0.02, 0.45, c, -0.6, 0.62 + low * 0.9, 0, 0, 0, -0.35, { seg: 4 }).sph(0.06, d, -0.68, 0.42 + low * 0.9, 0, 1, 1.6, 1, { seg: 5 });
    if (o.saddle !== false) {
      const sc = o.saddle || BPL.red;
      b.sph(0.43, sc, -0.02, 0.83 + low, 0, 0.62, 0.86, 0.87, { seg: 9 }).box(0.06, 0.06, 0.78, BPL.gold, -0.02, 1.05 + low, 0);
      for (const sz of [-1, 1]) b.sph(0.05, BPL.gold, -0.02, 0.66 + low, sz * 0.37, 1, 1, 0.5, { seg: 5 });
    }
    if (o.hat) b.cyl(0.26, 0.26, 0.03, BPL.straw, hx - 0.04, hy + 0.2, 0, 0, 0, 0, { seg: 12 }).dome(0.14, BPL.straw, hx - 0.04, hy + 0.21, 0, 0, 0, 0, 1, 0.9, 1, { seg: 10 }).cyl(0.145, 0.145, 0.04, o.hat === true ? BPL.blue : o.hat, hx - 0.04, hy + 0.24, 0, 0, 0, 0, { seg: 10 });
  }, s);
}
// A stick of seaside rock standing on end, h high and r round: pink outside with a white swirl, white inside with pink letters
// through it (just a ring of them here), and a paper label round the middle if wrapped.
// A round pole along y with stripes winding up it: n stripes, turning by `twist` radians from foot to top. Its middle is at (x, y, z).
export function hmPole(b, r, h, cols, n, twist, x, y, z, rx = 0, ry = 0, rz = 0, o = {}) {
  const seg = n * 3, geo = new THREE.CylinderGeometry(o.rt ?? r, r, h, seg, Math.max(3, Math.round(Math.abs(twist) * 2)));
  const [g, fn] = painted(geo, (px, py, pz) => cols[Math.floor(((Math.atan2(px, pz) / (PI * 2) + 1) % 1) * n + 1e-3) % cols.length]);
  const p = g.attributes.position, q = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const a = (p.getY(i) / h) * twist, c = Math.cos(a), s = Math.sin(a), X = p.getX(i), Z = p.getZ(i), NX = q.getX(i), NZ = q.getZ(i); p.setX(i, X * c + Z * s); p.setZ(i, Z * c - X * s); q.setX(i, NX * c + NZ * s); q.setZ(i, NZ * c - NX * s); }
  b.add(g, fn, x, y, z, rx, ry, rz, 1, 1, 1, { grad: 0.92, ...o });
}
export function rockStickInto(b, x, y, z, h, r, o = {}) {
  if (o.swirl) hmPole(b, r, h, [BPL.rockD, 0xffffff, BPL.rock, 0xffffff], 8, 3.4, x, y + h / 2, z);
  else {
    b.cyl(r, r, h, BPL.rock, x, y + h / 2, z, 0, 0, 0, { seg: 12, grad: 0.9 });
    const n = Math.max(3, Math.round(h / (r * 1.4)));
    for (let i = 0; i < n; i++) b.tor(r * 1.005, r * 0.12, 0xffffff, x, y + (i + 0.5) * h / n, z, PI / 2 + 0.35, 0, 0, { seg: 12, tseg: 3 });
  }
  b.cyl(r * 0.8, r * 0.8, 0.01, 0xffffff, x, y + h + 0.005, z, 0, 0, 0, { seg: 12 }).tor(r * 0.45, r * 0.08, BPL.rockD, x, y + h + 0.01, z, PI / 2, 0, 0, { seg: 10, tseg: 3 });
  if (o.wrapped) b.cyl(r * 1.04, r * 1.04, h * 0.2, 0xffffff, x, y + h * 0.55, z, 0, 0, 0, { seg: 12, grad: 1 }).cyl(r * 1.06, r * 1.06, h * 0.05, BPL.blue, x, y + h * 0.55, z, 0, 0, 0, { seg: 12, grad: 1 });
}
// A herring gull standing up and facing +z, about 0.95 s high. Options: ry, chip (a stolen chip in its beak), hat (a colour: a little fez-shaped sun hat).
export function hmGull(b, x, y, z, s = 1, o = {}) {
  const G = 0xaab6c4, K = 0x2a2e36, BK = 0xffb020;
  b.at(x, y, z, o.ry || 0, () => {
    b.sph(0.25, 0xffffff, 0, 0.42, -0.02, 0.95, 0.95, 1.25, { seg: 11 }).sph(0.19, 0xffffff, 0, 0.6, 0.14, 0.9, 1.1, 0.9, { seg: 9 }).sph(0.175, 0xffffff, 0, 0.79, 0.18, 1.05, 0.98, 1.02, { seg: 11 });
    b.cone(0.055, 0.22, BK, 0, 0.77, 0.43, PI / 2, 0, 0, { seg: 6 }).sph(0.028, C.red, 0, 0.735, 0.44, 1, 1, 1, { seg: 5 });
    for (const sx of [-1, 1]) {
      b.sph(0.2, G, sx * 0.19, 0.45, -0.06, 0.45, 0.8, 1.35, { seg: 8 }).cone(0.09, 0.3, K, sx * 0.15, 0.4, -0.38, -PI / 2 - 0.25, 0, 0, { seg: 5 });
      b.sph(0.045, 0xffffff, sx * 0.085, 0.84, 0.31, 1, 1.15, 0.6, { seg: 6 }).sph(0.026, BPL.eye, sx * 0.08, 0.84, 0.34, 1, 1.15, 0.6, { seg: 5 }).box(0.09, 0.022, 0.03, K, sx * 0.085, 0.9, 0.325, 0, 0, sx * -0.35);
      b.cyl(0.02, 0.02, 0.24, BK, sx * 0.09, 0.12, 0.02, 0, 0, 0, { seg: 5 }).sph(0.075, BK, sx * 0.09, 0.02, 0.07, 1, 0.3, 1.4, { seg: 6 });
    }
    if (o.chip) b.box(0.42, 0.07, 0.07, 0xf5cf6a, 0.02, 0.765, 0.52, 0, 0.12, 0.12);
    if (o.hat) b.cyl(0.19, 0.2, 0.03, o.hat, 0, 0.93, 0.17, -0.12, 0, 0, { seg: 10 }).dome(0.13, o.hat, 0, 0.94, 0.17, -0.12, 0, 0, 1, 0.9, 1, { seg: 9 }).cyl(0.134, 0.134, 0.035, 0xffffff, 0, 0.965, 0.17, -0.12, 0, 0, { seg: 10 });
  }, s);
}
// A string of eight-sided bulbs along a line of points [x, y, z], about `gap` apart; cols are used in turn.
export function hmBulbs(b, pts, gap, r, cols, k0 = 0) {
  let k = k0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = Math.max(1, Math.round(L / gap));
    for (let j = 0; j < n; j++) { const t = j / n; b.add(new THREE.OctahedronGeometry(r), cols[k++ % cols.length], p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 }); }
  }
  return k;
}
// A big friendly face on the front (+z) of something at (x, y, z): two eyes, rosy cheeks and a smile, about s across.
export function bpFaceInto(b, x, y, z, s) {
  for (const sx of [-1, 1]) b.sph(0.13 * s, 0xffffff, x + sx * 0.23 * s, y + 0.12 * s, z, 1, 1.25, 0.4, { seg: 9 }).sph(0.075 * s, BPL.eye, x + sx * 0.21 * s, y + 0.1 * s, z + 0.045 * s, 1, 1.25, 0.4, { seg: 7 }).sph(0.025 * s, 0xffffff, x + sx * 0.21 * s + 0.03 * s, y + 0.15 * s, z + 0.075 * s, 1, 1, 0.4, { seg: 4 }).sph(0.08 * s, BPL.cheek, x + sx * 0.38 * s, y - 0.07 * s, z, 1, 0.7, 0.3, { seg: 6 });
  b.tor(0.16 * s, 0.03 * s, BPL.eye, x, y - 0.03 * s, z + 0.01 * s, 0, 0, PI, { arc: PI, seg: 8, tseg: 4 });
}
// A strut, a thin box from point p to point q (for towers and frames).
const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _sq = new THREE.Quaternion(), _se = new THREE.Euler();
export function strutInto(b, p, q, t, c, o) {
  _d.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const L = _d.length(); _d.normalize();
  _sq.setFromUnitVectors(_up, _d); _se.setFromQuaternion(_sq);
  b.box(t, L, t, c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, _se.x, _se.y, _se.z, o);
}
// The great tower: a red iron lattice that tapers up from a brick building with a ballroom in it, and a lookout and a flag at the top.
// It stands on (x, y, z) with its front to +z; the iron part is H high above the building. With bulbs on: lit up for the evening.
export function bigTowerInto(b, x, y, z, H = 40, o = {}) {
  b.at(x, y, z, o.ry || 0, () => {
    const BH = 7, W = 15, D = 13;
    // the building
    b.box(W, BH, D, BPL.brick, 0, BH / 2, 0, 0, 0, 0, { grad: 0.85 }).box(W + 0.3, 0.4, D + 0.3, BPL.cream, 0, BH + 0.2, 0).box(W + 0.2, 0.3, D + 0.2, BPL.cream, 0, 3.4, 0);
    for (let i = 0; i < 6; i++) {
      const wx = -6 + i * 2.4;
      b.box(1.2, 2.0, 0.1, 0xfff0c0, wx, 4.8, D / 2 + 0.02, 0, 0, 0, { glow: true }).cyl(0.6, 0.6, 0.1, 0xfff0c0, wx, 5.8, D / 2 + 0.02, PI / 2, 0, 0, { seg: 10, glow: true });
      b.box(1.5, 0.2, 0.2, BPL.cream, wx, 3.75, D / 2 + 0.08).box(1.0, 2.2, 0.12, BPL.glass, wx, 1.6, D / 2 + 0.03);
    }
    for (const sx of [-1, 1]) b.cyl(1.0, 1.0, BH + 1.6, BPL.cream, sx * (W / 2), (BH + 1.6) / 2, D / 2, 0, 0, 0, { seg: 10 }).sph(1.1, BPL.green, sx * (W / 2), BH + 1.8, D / 2, 1, 1.3, 1, { seg: 10 }).cone(0.12, 1.0, BPL.gold, sx * (W / 2), BH + 3.3, D / 2, 0, 0, 0, { seg: 6 });
    b.box(4.4, 3.2, 0.3, BPL.navy, 0, 1.6, D / 2 + 0.05).box(4.8, 0.3, 1.4, BPL.red, 0, 3.3, D / 2 + 0.6);
    // the iron lattice: four legs leaning in, with rings and crosses every storey
    const N = 9, w0 = 4.6, w1 = 1.3, top = BH + H * 0.84, iron = BPL.iron;
    const hw = (k) => w0 + (w1 - w0) * Math.pow(k / N, 0.8), hy = (k) => BH + (top - BH) * k / N;
    const corner = (k, i) => { const a = hw(k), sx = i === 0 || i === 3 ? -1 : 1, sz = i < 2 ? -1 : 1; return [sx * a, hy(k), sz * a]; };
    for (let k = 0; k < N; k++) for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, t = 0.34 - k * 0.022;
      strutInto(b, corner(k, i), corner(k + 1, i), t + 0.1, iron);
      strutInto(b, corner(k + 1, i), corner(k + 1, j), t, iron);
      strutInto(b, corner(k, i), corner(k + 1, j), t * 0.55, BPL.ironD); strutInto(b, corner(k, j), corner(k + 1, i), t * 0.55, BPL.ironD);
    }
    for (let i = 0; i < 4; i++) strutInto(b, corner(0, i), corner(0, (i + 1) % 4), 0.4, iron);
    // the lookout, the crow's nest and the flag
    b.box(w1 * 2 + 1.6, 1.8, w1 * 2 + 1.6, BPL.cream, 0, top + 0.9, 0).box(w1 * 2 + 1.7, 1.0, w1 * 2 + 1.7, 0x8fd0ff, 0, top + 1.0, 0, 0, 0, 0, { glow: true }).box(w1 * 2 + 2.2, 0.25, w1 * 2 + 2.2, iron, 0, top + 1.9, 0);
    b.cyl(w1 * 0.8, w1 * 1.2, H * 0.1, iron, 0, top + 1.9 + H * 0.05, 0, 0, PI / 4, 0, { seg: 4 }).cyl(0.9, 0.9, 0.7, BPL.cream, 0, top + 2.2 + H * 0.1, 0, 0, 0, 0, { seg: 10 }).cone(0.95, 2.2, iron, 0, top + 3.6 + H * 0.1, 0, 0, 0, 0, { seg: 8 });
    const fy = top + 4.7 + H * 0.1;
    b.cyl(0.07, 0.07, 3.2, 0xffffff, 0, fy + 1.4, 0, 0, 0, 0, { seg: 5 }).box(0.04, 1.0, 1.7, BPL.red, 0, fy + 2.4, 0.86).sph(0.16, BPL.gold, 0, fy + 3.05, 0, 1, 1, 1, { seg: 6 });
    if (o.bulbs !== false) {
      // the lights: bulbs up all four legs and round the lookout
      for (let i = 0; i < 4; i++) for (let k = 0; k <= N * 2; k++) { const c = corner(k / 2, i); b.sph(0.22, BPL.bulbs[(k + i) % 3], c[0] * 1.07, c[1], c[2] * 1.07, 1, 1, 1, { seg: 4, glow: true }); }
      for (let i = 0; i < 16; i++) { const a = i * PI / 8, r = w1 * 1.6 + 1.1; b.sph(0.2, BPL.bulbs[i % 2 ? 0 : 1], Math.cos(a) * r, top + 2.0, Math.sin(a) * r, 1, 1, 1, { seg: 4, glow: true }); }
    }
  });
}
// A double-decker tram, cream with a green skirt, h about 4.4 and 8 long, running along z with its lights on.
export function tramInto(b, x, y, z, col = BPL.green) {
  b.at(x, y, z, 0, () => {
    const L = 8, W = 2.3;
    b.box(W - 0.3, 0.45, L - 1.2, 0x34343c, 0, 0.42, 0);
    for (const sz of [-1, 1]) for (const sx of [-1, 1]) b.cyl(0.34, 0.34, 0.12, 0x24242a, sx * 0.86, 0.36, sz * 2.6, 0, 0, PI / 2, { seg: 10 });
    b.box(W, 1.1, L, col, 0, 1.2, 0, 0, 0, 0, { grad: 0.85 }).box(W + 0.02, 0.85, L - 0.6, 0xf2d090, 0, 2.15, 0, 0, 0, 0, { glow: true });
    b.box(W, 0.32, L, BPL.cream, 0, 2.74, 0).box(W + 0.02, 0.8, L - 0.8, 0xf2d090, 0, 3.3, 0, 0, 0, 0, { glow: true }).box(W, 0.36, L - 0.4, BPL.cream, 0, 3.88, 0);
    for (let i = 0; i < 7; i++) for (const yy of [2.15, 3.3]) b.box(W + 0.05, yy > 3 ? 0.8 : 0.85, 0.1, BPL.cream, 0, yy, -L / 2 + 0.7 + i * (L - 1.4) / 6);
    for (const sz of [-1, 1]) {
      b.add(new THREE.CylinderGeometry(W / 2, W / 2, 1.1, 14, 1, false, 0, PI), col, 0, 1.2, sz * L / 2, 0, sz > 0 ? -PI / 2 : PI / 2, 0, 0.45, 1, 1);
      b.add(new THREE.CylinderGeometry(W / 2, W / 2, 2.0, 14, 1, false, 0, PI), BPL.cream, 0, 2.75, sz * L / 2, 0, sz > 0 ? -PI / 2 : PI / 2, 0, 0.45, 1, 1);
      b.add(new THREE.CylinderGeometry(W / 2 + 0.02, W / 2 + 0.02, 0.7, 14, 1, true, PI * 0.15, PI * 0.7), 0xf2d090, 0, 2.2, sz * L / 2, 0, sz > 0 ? -PI / 2 : PI / 2, 0, 0.47, 1, 1, { glow: true });
      b.box(1.0, 0.3, 0.06, 0x2a2a30, 0, 3.7, sz * (L / 2 + 0.47)).box(0.8, 0.18, 0.02, 0xffd23f, 0, 3.7, sz * (L / 2 + 0.5), 0, 0, 0, { glow: true });
      b.sph(0.14, 0xfff8d0, 0, 0.9, sz * (L / 2 + 0.46), 1, 1, 0.5, { seg: 6, glow: true });
    }
    b.dome(W / 2, BPL.cream, 0, 4.05, 0, 0, 0, 0, 1, 0.18, L / W * 0.9, { seg: 14 });
    b.cyl(0.04, 0.04, 2.4, 0x3a3a44, 0, 4.95, -0.6, -0.9, 0, 0, { seg: 4 }).box(0.6, 0.08, 0.08, 0x3a3a44, 0, 5.7, -1.52);
    for (let i = 0; i < 12; i++) b.sph(0.08, BPL.bulbs[i % 4], W / 2 + 0.04, 4.02, -L / 2 + 0.4 + i * (L - 0.8) / 11, 1, 1, 1, { seg: 4, glow: true }).sph(0.08, BPL.bulbs[(i + 2) % 4], -W / 2 - 0.04, 4.02, -L / 2 + 0.4 + i * (L - 0.8) / 11, 1, 1, 1, { seg: 4, glow: true });
  });
}
// An ice cream in a cone, standing up: a wafer cone h high with two scoops and a chocolate flake.
export function iceConeInto(b, x, y, z, h, cols = [0xfff4dc, 0xff9ac0]) {
  const r = h * 0.3;
  b.cone(r, h, 0xe0a858, x, y + h / 2, z, PI, 0, 0, { seg: 10, grad: 0.85 });
  for (let i = 0; i < 4; i++) b.tor(r * (0.35 + i * 0.17), r * 0.04, 0xc08848, x, y + h * (0.35 + i * 0.17), z, PI / 2, 0, 0, { seg: 10, tseg: 3 });
  b.sph(r * 1.08, cols[0], x, y + h + r * 0.35, z, 1, 0.85, 1, { seg: 10 }).sph(r * 0.9, cols[1], x + r * 0.1, y + h + r * 1.2, z, 1, 0.9, 1, { seg: 10 });
  b.box(r * 0.22, r * 1.1, r * 0.22, 0x7a4526, x - r * 0.35, y + h + r * 1.5, z + r * 0.2, 0.2, 0, 0.4);
}
def('rockCrate', 'low', 1.4, 0.95, 1.0, (b) => {
  // a slatted crate heaped with fat sticks of rock poking out at all angles, a red ribbon round it
  b.box(1.22, 0.42, 0.78, 0x5a3a24, 0, 0.23, 0);
  for (let i = 0; i < 3; i++) { const y = 0.1 + i * 0.17, c = i % 2 ? 0xb8824e : 0xa8703c; for (const sz of [-1, 1]) b.box(1.34, 0.14, 0.06, c, 0, y, sz * 0.42); for (const sx of [-1, 1]) b.box(0.06, 0.14, 0.86, c, sx * 0.65, y, 0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.1, 0.58, 0.1, BPL.woodD, sx * 0.63, 0.29, sz * 0.4);
  b.box(0.2, 0.52, 0.9, BPL.red, -0.3, 0.26, 0);
  const st = [[-0.42, -0.2, 0.3, 0.2], [-0.12, -0.24, 0.05, -0.15], [0.2, -0.2, -0.15, 0.1], [0.46, -0.16, -0.35, -0.1], [-0.3, 0.14, 0.25, -0.25], [0.04, 0.18, -0.05, 0.2], [0.36, 0.16, -0.3, 0.15]];
  st.forEach(([x, z, rz, rx], i) => {
    const h = 0.62, r = 0.105, cy = 0.62 + (i % 3) * 0.03, c = [BPL.rock, 0x7fd8ff, 0xffe27a, BPL.rock, 0x9fe88a, BPL.rockD, 0x7fd8ff][i], ux = -Math.sin(rz), uy = Math.cos(rz) * Math.cos(rx), uz = Math.cos(rz) * Math.sin(rx);
    b.cyl(r, r, h, c, x, cy, z, rx, 0, rz, { seg: 10 });
    for (const t of [-0.05, 0.14]) b.cyl(r * 1.05, r * 1.05, 0.07, 0xffffff, x + ux * t, cy + uy * t, z + uz * t, rx, 0, rz, { seg: 10 });
    b.cyl(r * 0.7, r * 0.7, 0.012, 0xffffff, x + ux * (h / 2 + 0.006), cy + uy * (h / 2 + 0.006), z + uz * (h / 2 + 0.006), rx, 0, rz, { seg: 8 });
  });
  for (const sx of [-1, 1]) b.sph(0.12, BPL.red, -0.3 + sx * 0.12, 0.4, 0.5, 1.2, 0.8, 0.5, { seg: 7 });
  b.sph(0.07, BPL.redD, -0.3, 0.4, 0.53, 1, 1, 0.7, { seg: 6 });
});
def('bucketSpade', 'low', 1.4, 0.95, 1.0, (b) => {
  // a giant red bucket, a sandcastle made with it, and a spade stuck in the sand
  b.cyl(0.9, 0.9, 0.06, BPL.sand, 0, 0.03, 0, 0, 0, 0, { seg: 12 });
  b.cyl(0.34, 0.26, 0.6, BPL.red, -0.32, 0.36, 0.05, 0, 0, 0.12, { seg: 12, open: true }).tor(0.34, 0.03, BPL.redD, -0.36, 0.66, 0.05, PI / 2, 0, 0.12, { seg: 12, tseg: 3 }).tor(0.32, 0.02, BPL.gold, -0.36, 0.66, 0.05, 0.3, 0, 0, { arc: PI, seg: 10, tseg: 3 });
  b.cyl(0.26, 0.34, 0.5, BPL.sandD, 0.3, 0.3, -0.05, 0, 0, 0, { seg: 10 });
  for (let i = 0; i < 6; i++) b.box(0.1, 0.1, 0.1, BPL.sandD, 0.3 + Math.cos(i * 1.047) * 0.22, 0.6, -0.05 + Math.sin(i * 1.047) * 0.22);
  b.cyl(0.01, 0.01, 0.3, 0xffffff, 0.3, 0.8, -0.05, 0, 0, 0, { seg: 3 }).prism(0.02, 0.12, 0.2, BPL.blue, 0.3, 0.85, 0.05, PI / 2);
  b.cyl(0.03, 0.03, 0.7, BPL.woodD, 0.55, 0.45, 0.32, -0.3, 0, -0.2, { seg: 5 }).box(0.24, 0.3, 0.03, BPL.blue, 0.5, 0.12, 0.22, -0.3, 0, -0.2).box(0.18, 0.05, 0.05, BPL.wood, 0.62, 0.8, 0.43, -0.3, 0, -0.2);
});
def('chipCone', 'low', 1.4, 0.98, 1.0, (b) => {
  // a great carton of chips, blue and white, with a wooden fork in it, and a gull making off with the biggest one
  b.add(new THREE.CylinderGeometry(0.58, 0.4, 0.52, 4, 1, false, PI / 4).toNonIndexed(), BPL.blue, -0.24, 0.27, 0, 0, 0, 0, 1, 1, 0.8, { grad: 0.9 });
  for (let i = 0; i < 3; i++) for (const sz of [-1, 1]) b.box(0.115, 0.54, 0.03, 0xffffff, -0.24 + (i - 1) * 0.245, 0.27, sz * 0.28, sz * 0.195, 0, (1 - i) * 0.17, { grad: 1 });
  b.box(0.7, 0.05, 0.56, 0xe0a848, -0.24, 0.52, 0);
  for (let i = 0; i < 20; i++) { const u = (i % 5) / 4 - 0.5, w = Math.floor(i / 5) / 3 - 0.5; b.box(0.105, 0.4, 0.105, [0xf7d472, 0xf0c050, 0xffe08a][i % 3], -0.24 + u * 0.62, 0.62 + (0.25 - u * u) * 0.5 + (i % 4) * 0.035, w * 0.44, w * 0.7 + ((i * 7) % 5 - 2) * 0.09, i, -u * 0.8 + ((i * 3) % 5 - 2) * 0.08); }
  b.box(0.07, 0.4, 0.03, 0xe8c890, -0.42, 0.88, 0.16, 0.25, 0, 0.35).box(0.12, 0.1, 0.03, 0xe8c890, -0.48, 1.03, 0.2, 0.25, 0, 0.35);
  hmGull(b, 0.42, 0, 0.12, 0.92, { chip: true, ry: 0.35 });
});
def('donkeyNap', 'low', 1.5, 0.95, 1.0, (b) => {
  // a donkey having a lie down in the sun, in its straw hat
  donkeyInto(b, -0.25, 0, 0, 0.88, { asleep: true, hat: BPL.red, saddle: BPL.blue });
  b.box(1.5, 0.03, 0.9, 0xd8423a, 0, 0.015, 0, 0, 0, 0, { grad: 1 });
  for (let i = 0; i < 6; i++) b.box(0.08, 0.032, 0.9, 0xffffff, -0.6 + i * 0.24, 0.016, 0);
});
def('promChairs', 'low', 1.5, 0.98, 1.0, (b) => {
  // two striped deckchairs side by side, one with a sun hat left on it, and a teapot between them
  [[BPL.rockD, 0xffffff], [BPL.blue, 0xfff0a8]].forEach(([c1, c2], q) => b.at(q ? 0.37 : -0.37, 0, 0, q ? -0.08 : 0.08, () => {
    for (const sx of [-1, 1]) b.box(0.055, 1.12, 0.055, 0xd8a868, sx * 0.3, 0.5, -0.12, -0.5, 0, 0).box(0.055, 0.86, 0.055, 0xc08c4c, sx * 0.25, 0.32, 0.04, 0.95, 0, 0);
    b.box(0.68, 0.06, 0.06, 0xd8a868, 0, 0.98, -0.38).box(0.6, 0.06, 0.06, 0xd8a868, 0, 0.2, 0.4);
    // the canvas sags from the top bar to the front one
    const P = [[0.96, -0.36], [0.62, -0.22], [0.34, 0.0], [0.24, 0.2], [0.22, 0.4]];
    for (let i = 0; i < 4; i++) { const [y0, z0] = P[i], [y1, z1] = P[i + 1], L = Math.hypot(y1 - y0, z1 - z0) + 0.02, a = Math.atan2(y0 - y1, z1 - z0); for (let k = 0; k < 5; k++) b.box(0.102, 0.03, L, k % 2 ? c2 : c1, -0.204 + k * 0.102, (y0 + y1) / 2, (z0 + z1) / 2, a, 0, 0, { sharp: true, grad: 1 }); }
  }));
  b.cyl(0.24, 0.26, 0.035, BPL.straw, -0.37, 0.4, 0.06, 0.35, 0, 0, { seg: 12 }).dome(0.14, BPL.straw, -0.37, 0.42, 0.06, 0.35, 0, 0, 1, 0.9, 1, { seg: 10 }).cyl(0.145, 0.145, 0.04, BPL.red, -0.37, 0.44, 0.065, 0.35, 0, 0, { seg: 10 });
});
def('rockGiant', 'tall', 1.2, 2.9, 1.0, (b) => {
  // a giant stick of rock, taller than Robyn, stripes winding up it, with a smiling label on it and bulbs round its stand
  b.cyl(0.56, 0.64, 0.26, BPL.navy, 0, 0.13, 0, 0, 0, 0, { seg: 14 }).tor(0.58, 0.05, BPL.gold, 0, 0.26, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 });
  for (let i = 0; i < 10; i++) b.sph(0.055, BPL.bulbs[i % 4], Math.cos(i * 0.628) * 0.6, 0.13, Math.sin(i * 0.628) * 0.6, 1, 1, 1, { seg: 5, glow: true });
  rockStickInto(b, 0, 0.26, 0, 2.5, 0.44, { swirl: true });
  b.cyl(0.47, 0.47, 0.86, 0xffffff, 0, 1.55, 0, 0, 0, 0, { seg: 18 }).cyl(0.48, 0.48, 0.07, BPL.blue, 0, 1.94, 0, 0, 0, 0, { seg: 18 }).cyl(0.48, 0.48, 0.07, BPL.blue, 0, 1.16, 0, 0, 0, 0, { seg: 18 });
  bpFaceInto(b, 0, 1.55, 0.46, 0.8);
});
def('puppetBooth', 'tall', 1.5, 2.9, 1.0, (b) => {
  // a puppet theatre on the prom: a red and white striped booth with a crocodile and his string of sausages on the stage
  for (let i = 0; i < 7; i++) b.box(0.2, 1.45, 0.86 + (i % 2 ? 0 : 0.02), i % 2 ? 0xffffff : BPL.red, -0.6 + i * 0.2, 0.74, 0, 0, 0, 0, { sharp: true, grad: 0.88 });
  b.box(1.44, 2.3, 0.1, 0x3a1f4a, 0, 1.25, -0.4).box(1.5, 0.1, 0.96, BPL.gold, 0, 1.5, 0.02).box(1.5, 0.1, 0.92, BPL.redD, 0, 0.05, 0);
  for (const sx of [-1, 1]) {
    b.box(0.1, 0.95, 0.86, BPL.red, sx * 0.67, 1.95, 0, 0, 0, 0, { sharp: true }).box(0.1, 0.95, 0.84, 0xffffff, sx * 0.57, 1.95, 0, 0, 0, 0, { sharp: true });
    for (let i = 0; i < 3; i++) b.sph(0.13, 0x2f8f8a, sx * (0.5 - i * 0.05), 2.28 - i * 0.26, 0.3, 0.8, 1.3, 0.6, { seg: 7 });      // the curtains, tied back
    b.cone(0.09, 0.4, BPL.gold, sx * 0.68, 2.72, 0.1, 0, 0, 0, { seg: 6 }).sph(0.08, BPL.red, sx * 0.68, 2.92, 0.1, 1, 1, 1, { seg: 6 });
  }
  b.box(1.5, 0.26, 0.9, BPL.red, 0, 2.48, 0.02).prism(1.3, 0.38, 0.5, BPL.red, 0, 2.6, 0.1, 0);
  for (let i = 0; i < 7; i++) b.cyl(0.11, 0.11, 0.04, i % 2 ? 0xffffff : BPL.gold, -0.63 + i * 0.21, 2.36, 0.46, PI / 2, 0, 0, { seg: 10 });
  for (let i = 0; i < 9; i++) b.sph(0.045, BPL.bulbs[i % 4], -0.6 + i * 0.15, 2.52, 0.49, 1, 1, 1, { seg: 5, glow: true });
  starInto(b, 0, 2.76, 0.38, 0.32, BPL.gold);
  // the crocodile, who has got hold of the sausages
  const K = 0x4fae4a;
  b.cyl(0.14, 0.17, 0.42, K, -0.22, 1.72, 0.14, 0, 0, 0, { seg: 8 }).sph(0.2, K, -0.22, 1.98, 0.18, 1, 0.85, 1, { seg: 9 }).box(0.24, 0.1, 0.36, K, -0.18, 1.96, 0.42, -0.12, 0.2, 0).box(0.22, 0.07, 0.3, 0x3a8a3a, -0.18, 1.83, 0.4, 0.25, 0.2, 0);
  for (const sx of [-1, 1]) b.sph(0.075, 0xffffff, -0.22 + sx * 0.09, 2.13, 0.26, 1, 1.1, 0.8, { seg: 7 }).sph(0.04, BPL.eye, -0.21 + sx * 0.09, 2.14, 0.32, 1, 1.1, 0.6, { seg: 5 });
  for (let i = 0; i < 4; i++) b.cone(0.022, 0.05, 0xffffff, -0.24 + i * 0.045, 1.89, 0.55 - i * 0.01, PI, 0, 0, { seg: 4 });
  for (let i = 0; i < 6; i++) b.cap(0.055, 0.12, 0xd8623a, 0.0 + i * 0.1, 1.78 - Math.sin(i * 0.6) * 0.18 + (i > 3 ? 0.06 : 0), 0.46, 0, 0, PI / 2 + (i - 2.5) * 0.3, { seg: 6 });
});
def('tramShelter', 'tall', 1.5, 2.8, 1.0, (b) => {
  // a little green and cream tram shelter with a bench, a timetable and a lamp on top
  b.box(1.5, 0.08, 0.9, 0xd8d0c0, 0, 0.04, 0);
  for (const sx of [-1, 1]) b.box(0.08, 2.2, 0.08, BPL.green, sx * 0.68, 1.14, -0.36).box(0.08, 2.2, 0.08, BPL.green, sx * 0.68, 1.14, 0.36).box(0.04, 1.4, 0.7, BPL.glass, sx * 0.7, 1.3, 0, 0, 0, 0, { grad: 1 });
  b.box(1.4, 1.5, 0.05, BPL.glass, 0, 1.25, -0.38, 0, 0, 0, { grad: 1 }).box(1.6, 0.14, 1.0, BPL.cream, 0, 2.3, 0).prism(1.6, 0.36, 1.0, BPL.green, 0, 2.37, 0, PI / 2);
  b.box(1.2, 0.06, 0.32, BPL.wood, 0, 0.5, -0.2).box(1.2, 0.3, 0.05, BPL.wood, 0, 0.72, -0.34);
  b.box(0.4, 0.5, 0.03, 0xffffff, 0.4, 1.4, -0.35).box(0.3, 0.05, 0.035, BPL.navy, 0.4, 1.55, -0.34);
  b.cyl(0.04, 0.04, 0.3, BPL.green, 0, 2.7, 0, 0, 0, 0, { seg: 5 }).sph(0.14, 0xfff1c2, 0, 2.86, 0, 1, 1, 1, { seg: 8, glow: true });
});
def('iceCone', 'tall', 1.3, 2.9, 1.1, (b) => {
  // a whipped ice cream as tall as a doorway, with a flake, raspberry sauce and a very pleased face, in a striped stand
  hmPole(b, 0.58, 0.6, [BPL.blue, 0xffffff], 12, 0, 0, 0.3, 0, 0, 0, 0, { rt: 0.44 });
  b.tor(0.46, 0.06, BPL.gold, 0, 0.6, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 });
  b.cyl(0.52, 0.27, 0.95, 0xe8b060, 0, 0.98, 0, 0, 0, 0, { seg: 14, grad: 0.85 }).cyl(0.58, 0.55, 0.2, 0xd89a48, 0, 1.44, 0, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 12; i++) for (const q of [-1, 1]) { const a = i * PI / 6; b.box(0.022, 0.78, 0.03, 0xb87a34, Math.cos(a) * 0.41, 1.0, Math.sin(a) * 0.41, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3 + q * 0.0, { sharp: true }); }
  [[0.55, 1.68, 0.2], [0.46, 1.97, 0.18], [0.33, 2.22, 0.16], [0.18, 2.44, 0.14]].forEach(([r, y, t], i) => b.sph(r, i % 2 ? 0xffe9f2 : 0xfffaf0, 0.03 * i, y, 0, 1, (t + 0.06) / r, 1, { seg: 14 }).tor(r * 0.9, t * 0.72, i % 2 ? 0xffe0ee : 0xfff6e8, 0.03 * i, y - 0.02, 0, PI / 2 + 0.12, 0, 0, { seg: 16, tseg: 6 }));
  b.cone(0.12, 0.3, 0xfffaf0, 0.12, 2.68, 0, 0, 0, -0.35, { seg: 8 });
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.5; b.sph(0.085, 0xe0305a, Math.cos(a) * 0.44, 1.9 + (i % 3) * 0.05, Math.sin(a) * 0.44, 0.8, 1.7, 0.8, { seg: 6 }); }
  b.box(0.15, 0.75, 0.15, 0x7a4526, -0.32, 2.4, 0.0, 0, 0.4, 0.4);
  bpFaceInto(b, 0, 1.66, 0.58, 0.72);
});
def('towerModel', 'tall', 1.3, 2.9, 1.0, (b) => {
  // a souvenir model of the big tower on a plinth, all lit up
  b.box(1.1, 0.5, 0.9, BPL.navy, 0, 0.25, 0, 0, 0, 0, { grad: 0.9 }).box(1.16, 0.06, 0.96, BPL.gold, 0, 0.5, 0);
  b.at(0, 0.5, 0, 0, () => bigTowerInto(b, 0, 0, 0, 40), 0.045);
});
def('lightPost', 'tall', 1.2, 2.9, 1.0, (b) => {
  // an illuminations post: a green pole with a smiling star in bulbs on top
  b.cyl(0.3, 0.36, 0.3, BPL.green, 0, 0.15, 0, 0, 0, 0, { seg: 10 }).cyl(0.08, 0.1, 1.9, BPL.green, 0, 1.2, 0, 0, 0, 0, { seg: 8 }).cyl(0.14, 0.14, 0.08, BPL.gold, 0, 0.6, 0, 0, 0, 0, { seg: 8 });
  for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.26 : 0.6; b.sph(0.075, BPL.bulbs[i % 2 ? 1 : 0], Math.cos(a) * r, 2.35 + Math.sin(a) * r, 0.05, 1, 1, 1, { seg: 5, glow: true }); }
  starInto(b, 0, 2.35, 0, 0.9, 0xffd23f, { glow: true, grad: 0.9 });
  b.sph(0.03, BPL.eye, -0.09, 2.42, 0.16, 1, 1, 0.5, { seg: 4 }).sph(0.03, BPL.eye, 0.09, 2.42, 0.16, 1, 1, 0.5, { seg: 4 }).tor(0.07, 0.015, BPL.eye, 0, 2.32, 0.15, 0, 0, PI, { arc: PI, seg: 6, tseg: 3 });
});
def('rockRoll', 'low', 1.2, 1.0, 1.0, (b) => {
  // a giant stick of rock lying on its side, rolling down the lane, its stripes winding round and round
  hmPole(b, 0.42, 1.14, [BPL.rockD, 0xffffff, BPL.rock, 0xffffff], 8, 2.4, 0, 0, 0, 0, 0, PI / 2, { grad: 1 });
  for (const sx of [-1, 1]) b.cyl(0.36, 0.36, 0.02, 0xffffff, sx * 0.575, 0, 0, 0, 0, PI / 2, { seg: 16 }).tor(0.2, 0.05, BPL.rockD, sx * 0.585, 0, 0, 0, PI / 2, 0, { seg: 12, tseg: 4 }).sph(0.07, BPL.rockD, sx * 0.585, 0, 0, 0.3, 1, 1, { seg: 6 });
}, { center: true });
def('humbug', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the gull drops: a giant striped mint, rolling
  b.sph(0.4, 0xffffff, 0, 0, 0, 1, 1, 1, { seg: 12, grad: 0.9 });
  for (let i = 0; i < 4; i++) b.tor(0.4, 0.06, BPL.rockD, 0, 0, 0, 0, i * PI / 4, 0, { seg: 14, tseg: 3 });
}, { center: true });
def('donkeyTrot', 'low', 1.3, 0.98, 0.9, (b) => {
  // a donkey in a sun hat trotting across to the beach; it faces +x
  donkeyInto(b, -0.08, 0, 0, 0.56, { hat: true, saddle: BPL.red });
});
// ----- the Illuminations parade (the set piece in src/levels/homes.js): floats covered in lights, all facing Robyn -----
def('paradeTram', 'tall', 1.7, 3.2, 5.4, (b) => {
  // a double-decker tram dressed up for the parade, with a happy face
  b.at(0, 0, -0.1, 0, () => tramInto(b, 0, 0, 0, BPL.green), 0.62);
  bpFaceInto(b, 0, 0.86, 2.72, 0.95);
  b.box(1.5, 0.12, 5.0, BPL.navy, 0, 0.12, -0.1);
  for (const sx of [-1, 1]) hmBulbs(b, [[sx * 0.78, 0.2, 2.3], [sx * 0.78, 0.2, -2.5]], 0.3, 0.075, BPL.bulbs);
  for (let i = 0; i < 9; i++) { const a = PI * i / 8; b.sph(0.085, BPL.bulbs[i % 4], Math.cos(a) * 0.86, 2.35 + Math.sin(a) * 0.75, 2.55, 1, 1, 1, { seg: 6, glow: true }); }
  starInto(b, 0, 3.05, 2.5, 0.6, 0xffe27a, { glow: true, grad: 1 });
});
def('paradeShip', 'tall', 1.7, 3.2, 5.0, (b) => {
  // a paddle steamer on wheels, drawn in lights: a blue hull, white decks, two red funnels puffing cotton-wool smoke
  const H = (z) => 0.8 * Math.min(1, (2.75 - Math.abs(z + 0.1)) * 0.75);
  const hull = new THREE.CylinderGeometry(0.84, 0.6, 1.0, 12, 1); b.add(hull, 0x2f6fd8, 0, 0.72, 0, 0, 0, 0, 1, 1, 2.9, { grad: 0.85 });
  b.cyl(0.87, 0.85, 0.12, 0xffffff, 0, 1.22, 0, 0, 0, 0, { seg: 12 }); b.box(1.2, 0.5, 2.9, 0xffffff, 0, 1.5, -0.2).box(1.32, 0.08, 3.1, BPL.red, 0, 1.78, -0.2).box(0.9, 0.4, 1.5, 0xfff2d8, 0, 2.0, 0.2);
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) b.box(0.03, 0.24, 0.3, 0xfff0b0, sx * 0.61, 1.52, -1.3 + i * 0.55, 0, 0, 0, { glow: true });
  for (const z of [-0.9, 0.1]) b.cyl(0.24, 0.26, 0.95, BPL.red, 0, 2.5, z, 0, 0, 0, { seg: 12 }).cyl(0.265, 0.265, 0.16, 0xffffff, 0, 2.72, z, 0, 0, 0, { seg: 12 }).sph(0.24, 0xffffff, 0, 3.02, z - 0.1, 1, 0.7, 1.1, { seg: 8 });
  for (const sx of [-1, 1]) {
    b.cyl(0.62, 0.62, 0.12, BPL.gold, sx * 0.82, 0.78, -0.2, 0, 0, PI / 2, { seg: 14 });
    for (let i = 0; i < 4; i++) b.box(0.14, 1.12, 0.09, BPL.red, sx * 0.84, 0.78, -0.2, i * PI / 4, 0, 0);
    for (let i = 0; i < 14; i++) { const t = i / 13, a = -PI / 2 + PI * t; b.sph(0.07, BPL.bulbs[i % 4], sx * Math.cos(a) * 0.88, 1.24, Math.sin(a) * 2.52, 1, 1, 1, { seg: 5, glow: true }); }
  }
  bpFaceInto(b, 0, 0.82, 2.3, 0.9);
  b.cyl(0.04, 0.04, 1.6, 0xffffff, 0, 2.1, 1.6, 0, 0, 0, { seg: 5 }); starInto(b, 0, 2.9, 1.62, 0.5, 0xff6fae, { glow: true, grad: 1 });
  for (const s of [-1, 1]) hmBulbs(b, [[0, 2.8, 1.6], [0, s > 0 ? 1.3 : 2.95, s > 0 ? 2.5 : -0.8]], 0.24, 0.06, BPL.bulbs);
});
def('paradeDonkey', 'low', 1.3, 1.0, 1.2, (b) => {
  // a donkey marching at the front with a big drum and a feather, bulbs on her saddle cloth
  donkeyInto(b, 0, 0, -0.12, 0.6, { ry: -PI / 2, saddle: BPL.navy });
  b.box(0.5, 0.05, 0.08, BPL.gold, 0, 0.5, 0.18).cyl(0.03, 0.05, 0.3, BPL.rockD, 0, 0.98, 0.18, -0.3, 0, 0, { seg: 5 }).sph(0.09, BPL.rock, 0, 1.12, 0.12, 0.6, 1.3, 0.8, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.cyl(0.22, 0.22, 0.2, BPL.red, sx * 0.42, 0.52, -0.1, 0, 0, PI / 2, { seg: 14 }).cyl(0.2, 0.2, 0.23, 0xfff6e6, sx * 0.42, 0.52, -0.1, 0, 0, PI / 2, { seg: 14 });
    for (let i = 0; i < 7; i++) { const a = i * 0.9; b.sph(0.035, BPL.bulbs[i % 4], sx * 0.5, 0.52 + Math.sin(a) * 0.22, -0.1 + Math.cos(a) * 0.22, 1, 1, 1, { seg: 4, glow: true }); }
  }
});
def('hankyGull', 'deco', 2.8, 1.0, 1.7, (b) => {
  // a cheeky gull on its holidays, in a knotted hanky, with a stolen mint in its feet
  b.sph(0.38, 0xffffff, 0, 0, 0, 0.95, 0.85, 1.5, { seg: 14 }).sph(0.36, 0xc8d0d8, 0, 0.1, -0.1, 0.9, 0.7, 1.3, { seg: 12 });
  b.sph(0.27, 0xffffff, 0, 0.22, 0.5, 1, 1, 1, { seg: 12 });
  b.cone(0.09, 0.36, 0xf5a623, 0, 0.16, 0.86, PI / 2, 0, 0, { seg: 8 }).sph(0.04, 0xd8362b, 0, 0.11, 0.93, 1, 1, 1, { seg: 5 });
  b.dome(0.25, 0xffffff, 0, 0.36, 0.48, 0, 0, 0, 1.08, 0.7, 1.08, { seg: 10 });
  for (let i = 0; i < 4; i++) b.sph(0.06, 0xffffff, Math.cos(i * PI / 2 + PI / 4) * 0.25, 0.4, 0.48 + Math.sin(i * PI / 2 + PI / 4) * 0.25, 1, 0.8, 1, { seg: 5 });
  for (let i = 0; i < 4; i++) b.box(0.42, 0.012, 0.02, BPL.red, 0, 0.47, 0.36 + i * 0.08, 0, 0, 0);
  for (const sx of [-1, 1]) {
    b.sph(0.07, 0xffffff, sx * 0.12, 0.3, 0.72, 1, 1, 0.5, { seg: 6 }).sph(0.038, BPL.eye, sx * 0.12, 0.3, 0.76, 1, 1, 0.5, { seg: 5 });
    b.sph(0.04, BPL.cheek, sx * 0.17, 0.18, 0.7, 0.7, 0.6, 0.5, { seg: 4 });
    b.cap(0.028, 0.12, 0xf5a623, sx * 0.1, -0.33, 0.12, 0.6, 0, 0).sph(0.07, 0xf5a623, sx * 0.1, -0.4, 0.2, 1, 0.4, 1.3, { seg: 6 });
  }
  b.sph(0.16, 0xffffff, 0, -0.52, 0.15, 1, 1, 1, { seg: 8 }); for (let i = 0; i < 3; i++) b.tor(0.16, 0.03, BPL.rockD, 0, -0.52, 0.15, 0, i * PI / 3, 0, { seg: 10, tseg: 3 });
  for (let i = 0; i < 3; i++) b.box(0.14, 0.03, 0.32, i % 2 ? 0x2a2e36 : 0xffffff, (i - 1) * 0.12, 0, -0.62, 0.1, (i - 1) * -0.25, 0);
}, {
  wings: (b, sx) => { for (let i = 0; i < 4; i++) b.sph(0.32 - i * 0.03, i === 3 ? 0x2a2e36 : i % 2 ? 0xc8d0d8 : 0xffffff, sx * (0.26 + i * 0.22), 0.02 - i * 0.01, -0.02 - i * 0.07, 1.1, 0.1, 0.62, { seg: 7 }); }, wingAt: [0.2, 0.08, -0.05],
});

// ---------- movers ----------
def('crab', 'low', 1.5, 0.95, 1.0, (b) => {
  // a giant crab that scuttles from side to side; it faces the player
  const R = 0xe8492f, D = 0xb9331f;
  b.sph(0.5, R, 0, 0.5, 0, 1.2, 0.6, 0.92, { seg: 14 }).sph(0.42, 0xf5b49a, 0, 0.4, 0.06, 1.15, 0.42, 0.9, { seg: 10 });
  for (let i = 0; i < 5; i++) b.sph(0.06, D, -0.3 + i * 0.15, 0.76 - Math.abs(i - 2) * 0.03, -0.1 + (i % 2) * 0.16, 1, 0.4, 1, { seg: 6 });
  b.tor(0.12, 0.016, 0x7a1f14, 0, 0.46, 0.43, 0.1, 0, PI, { arc: PI, seg: 8 });
  for (const sx of [-1, 1]) {
    b.cyl(0.028, 0.028, 0.2, D, sx * 0.16, 0.84, 0.3).sph(0.075, 0xffffff, sx * 0.16, 0.96, 0.3, 1, 1, 1, { grad: 1 }).sph(0.04, 0x1b1f24, sx * 0.16, 0.965, 0.36, 1, 1, 0.5, { grad: 1 });
    b.cap(0.06, 0.2, R, sx * 0.55, 0.64, 0.3, 0, 0, sx * -0.7);                       // claw arm
    b.sph(0.17, R, sx * 0.62, 0.9, 0.34, 1, 1.25, 0.8, { seg: 10 });                   // claw
    b.cone(0.07, 0.24, D, sx * 0.57, 1.08, 0.34, 0, 0, sx * 0.25, { seg: 6 }).cone(0.055, 0.2, D, sx * 0.7, 1.04, 0.34, 0, 0, sx * -0.45, { seg: 6 });
    for (let i = 0; i < 3; i++) { const z = -0.3 + i * 0.2; b.cap(0.04, 0.2, D, sx * 0.56, 0.36, z, 0, 0, sx * -1.05).cap(0.03, 0.2, D, sx * 0.7, 0.16, z, 0, 0, sx * 0.3); }
  }
}, { zap: true });
def('penguin', 'low', 1.15, 0.98, 1.0, (b) => {
  // waddles across the lanes; built facing +x
  const K = 0x1f2933, W = 0xf6f8fb;
  b.sph(0.34, K, 0, 0.44, 0, 0.92, 1.25, 0.95, { seg: 14 }).sph(0.27, W, 0.15, 0.4, 0, 0.85, 1.18, 0.9, { seg: 12 });
  b.sph(0.22, K, 0.03, 0.9, 0, 1, 1, 1, { seg: 12 }).sph(0.14, W, 0.17, 0.86, 0, 0.65, 0.8, 1.15, { seg: 10 });
  b.cone(0.06, 0.2, C.orange, 0.3, 0.87, 0, 0, 0, -PI / 2, { seg: 6 });
  for (const sz of [-1, 1]) {
    b.sph(0.05, W, 0.13, 0.96, sz * 0.18, 1, 1, 0.5, { seg: 7, grad: 1 }).sph(0.024, K, 0.14, 0.96, sz * 0.2, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.sph(0.2, K, -0.02, 0.5, sz * 0.33, 0.35, 1.2, 0.3, { seg: 8 });                 // flippers
    b.sph(0.11, C.orange, 0.1, 0.04, sz * 0.14, 1.5, 0.4, 0.9, { seg: 8 });           // feet
  }
  b.tor(0.2, 0.05, C.red, 0.03, 0.74, 0, PI / 2, 0, 0, { seg: 12 }).box(0.08, 0.26, 0.05, C.red, 0.06, 0.6, 0.2, 0.2, 0, 0);
});
def('beachball', 'low', 1.1, 1.0, 1.0, (b) => {
  const cols = [C.red, C.yellow, C.blue, C.white, C.green, C.orange];
  b.add(new THREE.SphereGeometry(0.5, 18, 12), (x, y, z) => (Math.abs(x) > 0.44 ? C.white : cols[Math.floor(((Math.atan2(z, y) + PI) / (PI * 2)) * 6) % 6]), 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 1 });
}, { center: true });
def('snowball', 'low', 1.15, 1.0, 1.0, (b) => {
  b.sph(0.5, 0xf4f8ff, 0, 0, 0, 1, 1, 1, { seg: 12, grad: 0.9 });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, c = Math.cos(i * 1.7); b.sph(0.1, i % 2 ? 0xdbe6f4 : 0xffffff, Math.sin(i * 1.7) * 0.43, Math.cos(a) * 0.43 * Math.abs(c), Math.sin(a) * 0.43 * Math.abs(c), 1, 1, 1, { seg: 6, grad: 1 }); }
}, { center: true });
def('barrel', 'low', 1.45, 1.0, 1.0, (b) => {
  // lies across the lane, centred on its axle so it can spin
  b.cyl(0.5, 0.42, 0.68, C.wood, 0.34, 0, 0, 0, 0, PI / 2, { seg: 16, grad: 1 }).cyl(0.42, 0.5, 0.68, C.wood, -0.34, 0, 0, 0, 0, PI / 2, { seg: 16, grad: 1 });
  for (const x of [-0.56, -0.2, 0.2, 0.56]) { const r = 0.5 - Math.abs(x) * 0.118 + 0.012; b.cyl(r, r, 0.07, C.iron, x, 0, 0, 0, 0, PI / 2, { seg: 16, grad: 1 }); }
  for (const sx of [-1, 1]) {
    b.cyl(0.38, 0.38, 0.03, C.woodDark, sx * 0.67, 0, 0, 0, 0, PI / 2, { seg: 16, grad: 1 });
    b.box(0.02, 0.7, 0.05, C.woodDeep, sx * 0.69, 0, 0, 0, 0, 0, { grad: 1 }).box(0.02, 0.05, 0.7, C.woodDeep, sx * 0.69, 0, 0, 0, 0, 0, { grad: 1 });
  }
  for (let a = 0; a < 8; a++) b.box(1.3, 0.012, 0.02, C.woodDark, 0, Math.sin(a * PI / 4) * 0.478, Math.cos(a * PI / 4) * 0.478, a * -PI / 4, 0, 0, { grad: 1 });
}, { center: true });
def('trolley', 'low', 1.5, 0.98, 1.15, (b) => {
  b.box(1.4, 0.07, 1.0, C.steel, 0, 0.3, 0).box(1.44, 0.05, 0.06, C.red, 0, 0.32, 0.5).box(1.44, 0.05, 0.06, C.red, 0, 0.32, -0.5);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.cyl(0.13, 0.13, 0.07, C.rubber, sx * 0.55, 0.13, sz * 0.38, PI / 2, 0, 0, { seg: 10 }); b.box(0.05, 0.14, 0.05, C.iron, sx * 0.55, 0.22, sz * 0.38); }
  for (const sz of [-1, 1]) b.cyl(0.025, 0.025, 0.72, C.red, -0.68, 0.66, sz * 0.4);
  b.cyl(0.03, 0.03, 0.86, C.red, -0.68, 1.0, 0, PI / 2, 0, 0);
  b.at(0.2, 0.34, 0.12, 0.1, () => { b.box(0.8, 0.32, 0.5, 0x8a5a3c, 0, 0.16, 0); b.box(0.82, 0.04, 0.52, C.woodDeep, 0, 0.16, 0); b.box(0.16, 0.05, 0.03, C.gold, 0, 0.2, 0.26); });
  b.at(0.25, 0.67, 0.05, -0.2, () => { b.box(0.6, 0.24, 0.4, C.teal, 0, 0.12, 0); b.box(0.62, 0.03, 0.42, C.navy, 0, 0.12, 0); });
  b.at(-0.3, 0.34, -0.2, 0, () => barrelInto(b, 0.17, 0.42, C.yellow, C.iron));
});

// ---------- the sewers: giant rats, pipes and slime ----------
const RAT = 0xa89a8c, RAT_D = 0x7d6e60, RAT_P = 0xff9fb0, RAT_W = 0xf2e8da;
// A giant cartoon rat, built facing +z (toward the player). sit: up on its haunches, otherwise on all fours.
export function ratInto(b, sit, s = 1, x = 0, y = 0, z = 0, ry = 0) {
  b.at(x, y, z, ry, () => {
    const head = (hy, hz) => {
      b.sph(0.32, RAT, 0, hy, hz, 1, 0.95, 1.02, { seg: 12 });
      b.cone(0.21, 0.4, RAT, 0, hy - 0.07, hz + 0.36, PI / 2, 0, 0, { seg: 10 });                         // snout
      b.sph(0.075, RAT_P, 0, hy - 0.07, hz + 0.56, 1, 0.9, 0.9, { seg: 8 });                               // nose
      b.box(0.1, 0.11, 0.03, 0xffffff, 0, hy - 0.2, hz + 0.44, 0.2, 0, 0).box(0.012, 0.11, 0.035, 0xc9c9c9, 0, hy - 0.2, hz + 0.445, 0.2, 0, 0);   // buck teeth
      for (const sx of [-1, 1]) {
        b.cyl(0.2, 0.2, 0.05, RAT_D, sx * 0.27, hy + 0.3, hz - 0.06, PI / 2, sx * 0.25, 0, { seg: 12 });    // big round ears
        b.cyl(0.14, 0.14, 0.055, RAT_P, sx * 0.265, hy + 0.3, hz - 0.045, PI / 2, sx * 0.25, 0, { seg: 12 });
        b.sph(0.1, 0xffffff, sx * 0.13, hy + 0.11, hz + 0.24, 1, 1.15, 0.7, { seg: 9, grad: 1 });            // cheeky eyes
        b.sph(0.055, 0x1b1f24, sx * 0.12, hy + 0.1, hz + 0.3, 1, 1.1, 0.6, { seg: 7, grad: 1 }).sph(0.018, 0xffffff, sx * 0.12 + 0.02, hy + 0.13, hz + 0.335, 1, 1, 0.5, { seg: 5, grad: 1 });
        b.box(0.13, 0.03, 0.03, RAT_D, sx * 0.14, hy + 0.255, hz + 0.24, 0.3, 0, sx * -0.3).sph(0.07, RAT_P, sx * 0.24, hy - 0.05, hz + 0.24, 1, 0.7, 0.5, { seg: 7 });      // brows and cheeks
        b.box(0.34, 0.012, 0.012, 0xf2f2f2, sx * 0.24, hy - 0.06, hz + 0.47, 0, sx * -0.35, sx * 0.1);     // whiskers
        b.box(0.32, 0.012, 0.012, 0xf2f2f2, sx * 0.23, hy - 0.11, hz + 0.47, 0, sx * -0.35, sx * -0.18);
      }
    };
    if (sit) {
      b.sph(0.46, RAT, 0, 0.6, -0.05, 1.0, 1.28, 0.95, { seg: 12 });
      b.sph(0.36, RAT_W, 0, 0.6, 0.24, 0.9, 1.2, 0.62, { seg: 12 });                                      // pale tummy
      head(1.4, 0.06);
      for (const sx of [-1, 1]) {
        b.cap(0.075, 0.2, RAT, sx * 0.36, 0.95, 0.22, 1.0, 0, sx * -0.3).sph(0.085, RAT_P, sx * 0.33, 0.86, 0.42, 1, 0.8, 1, { seg: 7 });   // arms and paws
        b.sph(0.13, RAT_P, sx * 0.27, 0.07, 0.3, 0.9, 0.5, 1.7, { seg: 8 });                                // feet
        b.sph(0.2, RAT, sx * 0.3, 0.26, 0.05, 1, 1.1, 1.3, { seg: 8 });                                     // haunches
      }
      b.tor(0.46, 0.05, RAT_P, 0.2, 0.06, -0.42, PI / 2, 0, 0.6, { arc: PI * 1.25, seg: 14 });             // tail curled on the floor
    } else {
      b.sph(0.4, RAT, 0, 0.45, -0.28, 1.0, 0.95, 1.45, { seg: 12 });
      b.sph(0.3, RAT_W, 0, 0.33, -0.2, 0.9, 0.6, 1.5, { seg: 9 });
      head(0.52, 0.36);
      for (const sx of [-1, 1]) for (const fz of [0.12, -0.6]) b.sph(0.11, RAT_P, sx * 0.3, 0.06, fz, 0.9, 0.5, 1.6, { seg: 7 }).sph(0.15, RAT, sx * 0.3, 0.22, fz - 0.06, 0.9, 1.1, 1.0, { seg: 7 });
      b.tor(0.34, 0.045, RAT_P, 0.25, 0.3, -0.86, 0, -0.5, 0, { arc: PI * 1.1, seg: 12 });                 // tail curling up behind
    }
  }, s);
}
def('ratBig', 'tall', 1.5, 2.75, 1.4, (b) => { b.detail = 1;
  // the head rat of the sewers, in a flat cap and a red neckerchief, holding on to his cheese
  ratInto(b, true, 1.44, 0, 0, -0.1);
  b.sph(0.4, 0x4f7a5a, 0, 2.36, -0.06, 1.05, 0.42, 1.1, { seg: 14 }).sph(0.3, 0x3d6248, 0, 2.3, 0.28, 1.05, 0.2, 0.8, { seg: 10 }).sph(0.06, 0x3d6248, 0, 2.53, -0.06, 1, 0.6, 1, { seg: 7 });
  b.tor(0.4, 0.08, 0xd8342f, 0, 1.62, -0.04, PI / 2, 0, 0, { seg: 16 }).cone(0.2, 0.34, 0xd8342f, 0, 1.46, 0.36, PI + 0.3, 0, 0, { seg: 4 });
  b.at(0, 1.02, 0.56, 0, () => { b.add(prismWedge(0.62, 0.34, 0.34), 0xff9d3a, 0, 0, 0); for (const [x, y, r] of [[-0.12, 0.12, 0.05], [0.08, 0.1, 0.065], [0.0, 0.22, 0.035]]) b.sph(r, 0xd97a1e, x, y, 0.17, 1, 1, 0.3, { seg: 7 }); });
}, { rat: true });
// a wedge of cheese: a slab standing on its long side, w wide, h high at the thick end and d deep
function prismWedge(w, h, d) {
  const g = new THREE.Shape(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w / 2, h); g.lineTo(-w / 2, h * 0.35); g.closePath();
  return new THREE.ExtrudeGeometry(g, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}
def('manRat', 'low', 1.5, 0.98, 1.4, (b) => { b.detail = 1;
  // a rat popping up out of a manhole with the lid on his head
  b.cyl(0.72, 0.74, 0.12, 0x6d7a86, 0, 0.06, 0, 0, 0, 0, { seg: 20 }).cyl(0.56, 0.56, 0.13, 0x101416, 0, 0.066, 0, 0, 0, 0, { seg: 18 }); for (let i = 0; i < 12; i++) b.box(0.12, 0.05, 0.06, 0x95a3b0, Math.cos(i * 0.524) * 0.64, 0.13, Math.sin(i * 0.524) * 0.64, 0, -i * 0.524, 0);
  b.sph(0.4, RAT, 0, 0.42, -0.04, 1, 1, 0.95, { seg: 14 }).cone(0.23, 0.4, RAT, 0, 0.36, 0.42, PI / 2, 0, 0, { seg: 11 }).sph(0.09, RAT_P, 0, 0.36, 0.62, 1, 0.9, 0.9, { seg: 8 }).box(0.13, 0.12, 0.03, 0xffffff, 0, 0.2, 0.5, 0.2, 0, 0);
  palFaceInto(b, 0, 0.55, 0.32, 1.35, 0.13, { smile: false });
  for (const sx of [-1, 1]) b.cyl(0.2, 0.2, 0.05, RAT_D, sx * 0.44, 0.56, -0.05, PI / 2, sx * 0.3, 0, { seg: 12 }).cyl(0.14, 0.14, 0.06, RAT_P, sx * 0.44, 0.56, -0.035, PI / 2, sx * 0.3, 0, { seg: 12 }).sph(0.12, RAT_P, sx * 0.42, 0.18, 0.36, 1.1, 0.6, 1.2, { seg: 8 }).box(0.34, 0.013, 0.013, 0xf2f2f2, sx * 0.28, 0.36, 0.52, 0, sx * -0.35, sx * 0.12);
  b.at(0.04, 0.8, -0.05, 0.4, () => { b.cyl(0.55, 0.55, 0.1, 0x5b6874, 0, 0.05, 0, 0, 0, -0.12, { seg: 20 }).tor(0.42, 0.025, 0x95a3b0, 0, 0.11, 0, PI / 2, 0.12, 0, { seg: 18 }); for (const z of [-0.2, 0, 0.2]) b.box(0.6, 0.035, 0.07, 0x95a3b0, 0, 0.11, z, 0, 0, -0.12); });
}, { rat: true });
def('cheeseLow', 'low', 1.6, 0.95, 1.1, (b) => {
  // half a giant Red Leicester on a board, with one bite gone and a small rat asleep on top
  b.box(1.6, 0.1, 1.0, 0x7a5236, 0, 0.05, 0).cyl(0.06, 0.06, 0.24, 0x7a5236, 0.86, 0.05, 0, 0, 0, PI / 2, { seg: 8 });
  b.box(1.44, 0.5, 0.05, 0xffb35c, 0, 0.35, 0.4);
  b.box(1.42, 0.48, 0.8, 0xff8f33, 0, 0.35, -0.02);
  b.box(1.5, 0.07, 0.86, 0xc8342c, 0, 0.62, 0);
  for (const [x, y, r] of [[-0.45, 0.3, 0.1], [-0.12, 0.46, 0.06], [0.2, 0.28, 0.12], [0.52, 0.44, 0.075], [-0.2, 0.2, 0.05]]) b.cyl(r, r, 0.03, 0xd96f17, x, y, 0.42, PI / 2, 0, 0, { seg: 12 });
  b.sph(0.19, RAT, -0.1, 0.76, 0.05, 1.5, 0.8, 1, { seg: 12 }).sph(0.14, RAT, -0.4, 0.78, 0.14, 1.1, 0.95, 1, { seg: 10 }).sph(0.04, RAT_P, -0.53, 0.75, 0.2, 1, 1, 1, { seg: 6 }).tor(0.03, 0.01, 0x2a2018, -0.42, 0.8, 0.275, 0, -0.4, PI, { arc: PI, seg: 6 }).tor(0.2, 0.024, RAT_P, 0.28, 0.67, 0.12, PI / 2, 0, 0, { arc: PI, seg: 10 });
  b.cyl(0.09, 0.09, 0.03, RAT_P, -0.36, 0.91, 0.08, PI / 2 - 0.3, 0, 0, { seg: 9 });
});
def('rat', 'low', 1.3, 0.92, 1.3, (b) => ratInto(b, false, 0.92, 0, 0, -0.1), { rat: true });
// a rat that scurries across the lanes; built facing +x like the other movers
def('ratRun', 'low', 1.5, 0.92, 1.0, (b) => ratInto(b, false, 0.9, -0.1, 0, 0, PI / 2), { rat: true });
// a rat that charges straight down its lane at Robyn
def('ratCharge', 'low', 1.0, 0.92, 1.5, (b) => ratInto(b, false, 0.9, 0, 0, 0.1, 0), { rat: true });
const PIPE = 0x9c9e96, PIPE_D = 0x777a72, RUST = 0x9a5a36, SLIME = 0x8dff5a;
def('pipeStack', 'tall', 1.7, 2.75, 1.5, (b) => { b.detail = 1;
  // concrete pipe sections stacked in a pyramid, with a small rat keeping watch on top
  const ring = (x, y) => {
    b.cyl(0.5, 0.5, 1.4, PIPE, x, y, 0, PI / 2, 0, 0, { seg: 14 }).cyl(0.4, 0.4, 1.42, 0x1f2326, x, y, 0, PI / 2, 0, 0, { seg: 12, grad: 1 });
    b.tor(0.5, 0.045, PIPE_D, x, y, 0.66, 0, 0, 0, { seg: 14 }).tor(0.5, 0.045, PIPE_D, x, y, -0.66, 0, 0, 0, { seg: 14 });
  };
  ring(-0.42, 0.5); ring(0.42, 0.5); ring(0, 1.37);
  for (const sx of [-1, 1]) b.box(0.16, 0.14, 1.3, C.woodDark, sx * 0.86, 0.07, 0);                        // chocks
  b.sph(0.1, SLIME, 0.42, 0.14, 0.72, 1.4, 0.5, 1, { glow: true, seg: 7, grad: 0.8 });                     // a drip of slime
  ratInto(b, true, 0.5, 0.05, 1.86, 0.1, 0.3);
});
def('valve', 'tall', 1.7, 2.85, 1.3, (b) => { b.detail = 1;
  // Old Bertha, the boiler: her gauges are her eyes and her fire door is her mouth, and she would like a rest
  const G = 0x3f8f86, G2 = 0x2c6b66, CU = 0xd9803f;
  for (const sx of [-1, 1]) for (const z of [-0.3, 0.3]) b.cyl(0.08, 0.1, 0.24, C.iron, sx * 0.42, 0.12, z, 0, 0, 0, { seg: 8 });
  b.cyl(0.62, 0.62, 1.7, G, 0, 1.06, 0, 0, 0, 0, { seg: 20 }).dome(0.62, G, 0, 1.91, 0, 0, 0, 0, 1, 0.55, 1, { seg: 20 });
  for (const y of [0.28, 0.98, 1.84]) b.cyl(0.65, 0.65, 0.09, CU, 0, y, 0, 0, 0, 0, { seg: 20 });
  for (let i = 0; i < 14; i++) for (const y of [0.28, 1.84]) b.sph(0.03, 0xffd0a0, Math.sin(i * 0.449) * 0.655, y, Math.cos(i * 0.449) * 0.655, 1, 1, 1, { seg: 5 });
  for (const sx of [-1, 1]) {      // the gauges
    b.cyl(0.21, 0.21, 0.12, CU, sx * 0.25, 1.46, 0.58, PI / 2, 0, 0, { seg: 16 }).cyl(0.165, 0.165, 0.13, 0xfffaf0, sx * 0.25, 1.46, 0.585, PI / 2, 0, 0, { seg: 16 }).sph(0.075, 0x1b1f24, sx * 0.22, 1.43, 0.655, 1, 1.1, 0.3, { seg: 9, grad: 1 }).sph(0.025, 0xffffff, sx * 0.22 + 0.025, 1.47, 0.68, 1, 1, 0.4, { seg: 5, grad: 1 });
    b.box(0.34, 0.07, 0.16, G2, sx * 0.25, 1.67, 0.62, 0.15, 0, sx * -0.16);
    b.cyl(0.13, 0.13, 0.5, CU, sx * 0.72, 1.34, 0, 0, 0, 0, { seg: 12 }).sph(0.15, CU, sx * 0.72, 1.62, 0, 1, 1, 1, { seg: 10 }).sph(0.15, CU, sx * 0.72, 1.06, 0, 1, 1, 1, { seg: 10 }).cyl(0.17, 0.17, 0.08, G2, sx * 0.72, 1.34, 0, 0, 0, 0, { seg: 12 });
  }
  b.sph(0.1, CU, 0, 1.3, 0.66, 1, 0.9, 0.8, { seg: 9 });
  b.box(0.7, 0.36, 0.1, C.iron, 0, 0.66, 0.6).box(0.56, 0.22, 0.12, 0xff9a3c, 0, 0.66, 0.6, 0, 0, 0, { glow: true, grad: 0.55 }); for (let i = 0; i < 4; i++) b.box(0.04, 0.24, 0.13, C.iron, -0.21 + i * 0.14, 0.66, 0.605);
  b.cyl(0.17, 0.2, 0.5, G2, 0.1, 2.38, 0, 0, 0, 0, { seg: 12 }).cyl(0.25, 0.25, 0.1, CU, 0.1, 2.62, 0, 0, 0, 0, { seg: 12 });
  for (const [x, y, r] of [[0.14, 2.72, 0.12], [0.26, 2.82, 0.1]]) b.sph(r, 0xe8f0ee, x, y, 0, 1, 0.8, 1, { seg: 8 });
  b.tor(0.2, 0.04, C.red, -0.34, 2.3, 0.12, 0.7, 0, 0, { seg: 14 }).cyl(0.03, 0.03, 0.2, C.iron, -0.34, 2.22, 0.06, 0.7, 0, 0); for (let i = 0; i < 3; i++) b.box(0.36, 0.035, 0.035, C.red, -0.34, 2.3, 0.12, 0.7, 0, i * 1.047);
});
def('slimeTank', 'tall', 1.5, 2.75, 1.5, (b) => {
  b.cyl(0.74, 0.8, 0.22, C.iron, 0, 0.11, 0, 0, 0, 0, { seg: 14 }).cyl(0.66, 0.66, 0.5, 0x5b6770, 0, 0.47, 0, 0, 0, 0, { seg: 14 });
  b.cyl(0.62, 0.62, 1.1, SLIME, 0, 1.27, 0, 0, 0, 0, { seg: 14, glow: true, grad: 0.55 });               // the glowing slime behind glass
  for (const y of [0.74, 1.82]) b.cyl(0.67, 0.67, 0.09, C.iron, 0, y, 0, 0, 0, 0, { seg: 14 });
  for (let a = 0; a < 6; a++) b.box(0.07, 1.1, 0.07, C.iron, Math.sin(a * 1.047) * 0.65, 1.27, Math.cos(a * 1.047) * 0.65, 0, a * 1.047, 0);
  b.cyl(0.66, 0.66, 0.4, 0x5b6770, 0, 2.06, 0, 0, 0, 0, { seg: 14 }).dome(0.66, 0x6c7983, 0, 2.26, 0, 0, 0, 0, 1, 0.55, 1, { seg: 14 });
  b.add(new THREE.CylinderGeometry(0.672, 0.672, 0.16, 16, 1, true), (x, y, z) => (Math.floor((Math.atan2(z, x) + PI) * 3.2) % 2 ? C.yellow : 0x1b1f24), 0, 2.02, 0, 0, 0, 0, 1, 1, 1, { grad: 1 });
  b.cyl(0.09, 0.09, 0.3, C.iron, 0, 2.7, 0, 0, 0, 0, { seg: 8 });
  for (let i = 0; i < 5; i++) b.sph(0.07 + (i % 3) * 0.03, 0xc8ff9a, Math.sin(i * 2.2) * 0.4, 1.0 + i * 0.16, Math.cos(i * 2.2) * 0.45, 1, 1, 1, { glow: true, seg: 6, grad: 1 });   // bubbles
  b.sph(0.22, SLIME, 0.5, 0.04, 0.7, 1.5, 0.3, 1, { glow: true, seg: 8, grad: 0.8 });
});
def('pipeLow', 'low', 1.8, 0.95, 1.0, (b) => {
  // a burst copper pipe across the lane, patched with sticking plaster, with a drip of slime
  const CU = 0xd2743a, CU2 = 0xa85526;
  b.cyl(0.35, 0.35, 1.6, CU, 0, 0.42, 0, 0, 0, PI / 2, { seg: 18 });
  for (const x of [-0.8, -0.3, 0.8]) b.cyl(0.43, 0.43, 0.12, x === -0.3 ? CU2 : 0x7f8c98, x, 0.42, 0, 0, 0, PI / 2, { seg: 18 });
  for (const sx of [-1, 1]) { b.cyl(0.27, 0.27, 0.03, 0x15191c, sx * 0.866, 0.42, 0, 0, 0, PI / 2, { seg: 14 }); for (let a = 0; a < 7; a++) b.sph(0.035, 0xdfe6ec, sx * 0.74, 0.42 + Math.sin(a * 0.9) * 0.415, Math.cos(a * 0.9) * 0.415, 1, 1, 1, { seg: 5 }); b.box(0.22, 0.14, 0.76, 0x4a5560, sx * 0.55, 0.07, 0); }
  for (const s of [-1, 1]) b.box(0.52, 0.17, 0.03, 0xf6c9a0, 0.26, 0.5, 0.345, -0.2, 0, s * 0.7); b.box(0.17, 0.17, 0.04, 0xfbe6d0, 0.26, 0.5, 0.35, -0.2, 0, 0.7);
  b.cyl(0.05, 0.05, 0.16, CU2, 0.3, 0.8, -0.05, 0, 0, 0, { seg: 8 }).tor(0.16, 0.036, 0xd8342f, 0.3, 0.9, -0.05, PI / 2, 0, 0, { seg: 14 }); for (const r of [0, PI / 2]) b.box(0.3, 0.03, 0.04, 0xd8342f, 0.3, 0.9, -0.05, 0, r, 0);
  b.sph(0.24, SLIME, -0.5, 0.03, 0.42, 1.5, 0.22, 0.9, { glow: true, seg: 9, grad: 0.7 }).sph(0.07, SLIME, -0.5, 0.36, 0.36, 1, 1.9, 0.8, { glow: true, seg: 7, grad: 0.7 }).sph(0.09, SLIME, -0.62, 0.52, 0.34, 1.2, 1, 0.6, { glow: true, seg: 7, grad: 0.8 });
});
def('manhole', 'deco', 1.9, 0.2, 1.9, (b) => {
  // for the set piece: a drain in the boards, with a ring of hazard paint round it
  b.add(new THREE.CylinderGeometry(0.98, 1.0, 0.05, 24), (x, y, z, i) => 0x39444e, 0, 0.025, 0);
  for (let i = 0; i < 16; i++) b.box(0.24, 0.02, 0.15, i % 2 ? 0xffffff : 0xe0483a, Math.cos(i * PI / 8) * 0.88, 0.055, Math.sin(i * PI / 8) * 0.88, 0, PI / 2 - i * PI / 8, 0, { grad: 1 });
  b.cyl(0.74, 0.74, 0.08, 0x8593a0, 0, 0.04, 0, 0, 0, 0, { seg: 20 }).cyl(0.64, 0.64, 0.085, 0x9dff6a, 0, 0.045, 0, 0, 0, 0, { seg: 20, glow: true, grad: 1 }); for (let i = 0; i < 5; i++) b.box(1.3 - Math.abs(i - 2) * 0.2, 0.05, 0.08, 0x39444e, 0, 0.085, -0.44 + i * 0.22);
});
def('geyser', 'tall', 1.5, 3.0, 1.5, (b) => { b.detail = 1;
  // for the set piece: a fountain of slime, with a very startled rubber duck riding on top
  const S2 = 0xd6ffb0, S3 = 0x5fd838;
  b.cyl(0.34, 0.5, 2.1, 0x6fdc3c, 0, 1.0, 0, 0, 0, 0, { seg: 12, grad: 0.7 });
  for (let i = 0; i < 6; i++) b.cyl(0.05, 0.07, 1.7 - (i % 3) * 0.3, i % 2 ? S2 : S3, Math.cos(i * 1.05) * 0.38, 0.95, Math.sin(i * 1.05) * 0.38, 0, 0, 0, { seg: 5, glow: true, grad: 0.8 });
  for (let i = 0; i < 8; i++) { const a = i * 0.785; b.sph(0.27, i % 2 ? SLIME : S2, Math.cos(a) * 0.46, 2.0 - (i % 2) * 0.14, Math.sin(a) * 0.46, 1.1, 0.8, 1.1, { seg: 7, grad: 0.8 }).sph(0.09, S2, Math.cos(a) * 0.72, 1.5 - (i % 3) * 0.24, Math.sin(a) * 0.72, 1, 1.5, 1, { seg: 5, glow: true, grad: 0.8 }).sph(0.24, i % 2 ? S3 : SLIME, Math.cos(a) * 0.5, 0.1, Math.sin(a) * 0.5, 1.2, 0.7, 1.2, { seg: 6, grad: 0.8 }); }
  b.sph(0.42, 0xffc83a, 0, 2.32, 0, 1, 0.75, 1.1, { seg: 12 }).sph(0.29, 0xffc83a, 0, 2.74, 0.12, 1, 1, 1, { seg: 12 }).sph(0.13, 0xff7a2a, 0, 2.68, 0.42, 1.2, 0.45, 1.1, { seg: 8 }).sph(0.1, 0xb5401a, 0, 2.63, 0.4, 1, 0.5, 1, { seg: 7 }); palFaceInto(b, 0, 2.84, 0.36, 0.9, 0.13, { smile: false });
  for (const sx of [-1, 1]) b.sph(0.22, 0xffb52a, sx * 0.42, 2.46, -0.02, 0.35, 0.9, 0.9, { seg: 8 });
});

// ---------- space pier: asteroids, a toy rocket, a radar dish, aliens and UFOs ----------
const ROCK_S = [0x7c7896, 0x8f8aa8, 0x6a6684], ALIEN = 0x7be07a, ALIEN_D = 0x4fb85a;
const crater = (b, x, y, z, r, rx, rz) => b.cyl(r, r * 0.8, 0.06, 0x56526e, x, y, z, rx, 0, rz, { seg: 8 }).tor(r, r * 0.16, 0xa7a2c0, x, y, z, PI / 2 + rx, 0, rz, { seg: 10 });
export function alienInto(b, x, y, z, ry, s = 1, wave = true) {
  b.at(x, y, z, ry, () => {
    b.sph(0.26, 0x7a4fd0, 0, 0.42, 0, 1, 1.15, 0.9, { seg: 10 });                                           // purple space suit
    b.sph(0.3, ALIEN, 0, 0.98, 0, 1.15, 0.95, 1, { seg: 12 });                                              // big head
    for (const sx of [-1, 1]) {
      b.sph(0.1, 0x15151f, sx * 0.13, 1.0, 0.22, 0.9, 1.25, 0.6, { seg: 8, grad: 1 }).sph(0.03, 0xffffff, sx * 0.15, 1.05, 0.28, 1, 1, 0.6, { seg: 5, grad: 1 });   // huge dark eyes
      b.cyl(0.015, 0.015, 0.26, ALIEN_D, sx * 0.14, 1.36, 0, 0, 0, sx * -0.3, { seg: 5 }).sph(0.05, 0xffe27a, sx * 0.18, 1.5, 0, 1, 1, 1, { glow: true, seg: 6, grad: 1 });   // antennae
      b.sph(0.1, 0x5a3aa8, sx * 0.13, 0.07, 0.04, 1, 0.6, 1.4, { seg: 7 });                                  // boots
      if (wave && sx > 0) b.cap(0.05, 0.22, ALIEN, 0.36, 0.72, 0, 0, 0, -0.9).sph(0.07, ALIEN, 0.5, 0.86, 0, 1, 1, 1, { seg: 6 });
      else b.cap(0.05, 0.2, ALIEN, sx * 0.3, 0.42, 0.02, 0, 0, sx * 0.35);
    }
    b.tor(0.07, 0.014, 0x2a6b3a, 0, 0.84, 0.25, 0.2, 0, PI, { arc: PI, seg: 8 });                           // smile
    b.tor(0.2, 0.04, 0xffc928, 0, 0.68, 0, PI / 2, 0, 0, { seg: 12 });
  }, s);
}
def('asteroid', 'tall', 1.8, 2.8, 1.7, (b) => { b.detail = 1;
  // a sleepy little moon with craters for freckles, wearing a ring of tiny stars
  const M = 0xb9b0dc, MD = 0x8d83b8;
  b.sph(0.86, M, 0, 1.92, 0, 1, 1, 1, { seg: 22 });
  for (const [x, y, z, q, c] of [[0, 0.35, 0, 0.62, MD], [0.16, 0.78, -0.05, 0.42, 0x9d93c8], [-0.2, 0.7, 0.12, 0.36, MD]]) b.add(new THREE.DodecahedronGeometry(1), c, x, y, z, x * 5, y, 0, q, q * 0.75, q * 0.95);
  const pit = (u, v, r) => { const x = Math.sin(u) * Math.cos(v), y = Math.sin(v), z = Math.cos(u) * Math.cos(v); b.at(x * 0.84, 1.92 + y * 0.84, z * 0.84, u, () => b.sph(r, MD, 0, 0, -0.02, 1, 1.05, 0.35, { seg: 10 }).tor(r, r * 0.2, 0xd6cff0, 0, 0, 0.01, -v * 0.8, 0, 0, { seg: 12, tseg: 5 })); };
  pit(0.62, 0.5, 0.2); pit(-0.7, 0.62, 0.15); pit(-0.62, -0.42, 0.2); pit(0.75, -0.35, 0.13); pit(0.12, 0.85, 0.12); pit(1.4, 0.1, 0.22); pit(-1.5, 0.2, 0.2);
  for (const sx of [-1, 1]) b.tor(0.11, 0.026, 0x3a2f5a, sx * 0.27, 1.98, 0.815, 0, sx * 0.25, PI, { arc: PI, seg: 10 }).sph(0.1, 0xff9ed8, sx * 0.44, 1.8, 0.72, 1, 0.65, 0.4, { seg: 8, grad: 1 });
  b.sph(0.075, 0x3a2f5a, 0.02, 1.76, 0.835, 0.9, 1.1, 0.3, { seg: 8 });
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3, big = i % 3 === 0; b.add(new THREE.OctahedronGeometry(big ? 0.13 : 0.075), [0xffe27a, 0x58e6ff, 0xff7ad9][i % 3], Math.sin(a) * 0.9, 1.34 + Math.sin(a) * 0.2, Math.cos(a) * 0.82, 0, a, 0, 1, 1.3, 0.6, { glow: true, grad: 0.7 }); }
  for (const [x, z, r] of [[-0.6, 0.4, 0.26], [0.62, 0.42, 0.22], [0.1, 0.62, 0.16], [0.5, -0.4, 0.3]]) b.add(new THREE.DodecahedronGeometry(1), MD, x, r * 0.6, z, x * 3, z * 4, 0, r, r * 0.8, r);
});
def('rocketOb', 'tall', 1.7, 3.15, 1.6, (b) => { b.detail = 1;
  // a tubby toy rocket on three fat fins, with a tin-toy face in the porthole
  const W = 0xf6f3ff, R = 0xff4f6a, V = 0x5a4fd8;
  const prof = [[0.34, 0.5], [0.52, 0.8], [0.6, 1.25], [0.56, 1.75], [0.42, 2.25], [0.22, 2.7], [0.02, 3.0]].map((p) => new THREE.Vector2(p[0], p[1]));
  b.add(new THREE.LatheGeometry(prof, 20), (x, y) => (y > 2.2 ? R : y > 2.1 ? V : y < 0.86 ? V : W), 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 0.88 });
  b.sph(0.08, 0xffd24a, 0, 3.05, 0, 1, 1, 1, { seg: 8, glow: true });
  for (let a = 0; a < 3; a++) b.at(0, 0, 0, a * 2.094 + PI / 3, () => { const s = new THREE.Shape(); s.moveTo(0.4, 1.35); s.quadraticCurveTo(0.86, 1.1, 0.88, 0.1); s.lineTo(0.7, 0.0); s.quadraticCurveTo(0.6, 0.5, 0.36, 0.6); s.closePath(); b.add(new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.065), R, 0, 0, 0, 0, -PI / 2, 0).sph(0.12, V, 0, 0.09, 0.78, 1, 0.8, 1, { seg: 8 }); });
  b.tor(0.29, 0.06, 0xffd24a, 0, 1.55, 0.54, 0, 0, 0, { seg: 20, tseg: 8 }).sph(0.28, 0x2fb8d8, 0, 1.55, 0.5, 1, 1, 0.3, { seg: 14, glow: true, grad: 0.7 });
  b.sph(0.19, 0x7be07a, 0, 1.5, 0.52, 1.1, 0.9, 0.5, { seg: 12 }); palFaceInto(b, 0, 1.55, 0.61, 0.62, 0.13);
  for (let i = 0; i < 9; i++) b.sph(0.03, 0xffd24a, Math.sin(i * 0.698) * 0.6, 1.08, Math.cos(i * 0.698) * 0.6, 1, 1, 1, { seg: 5 });
  b.cyl(0.24, 0.32, 0.22, 0x3a3f52, 0, 0.42, 0, 0, 0, 0, { seg: 14 }).cone(0.24, 0.42, 0xffa62b, 0, 0.2, 0, PI, 0, 0, { seg: 9, glow: true, grad: 0.6 }).cone(0.13, 0.28, 0xfff3b0, 0, 0.22, 0.02, PI, 0, 0, { seg: 8, glow: true });
});
def('satDish', 'tall', 1.75, 2.85, 1.5, (b) => {
  // a listening dish on a control box, tipped up at the stars, with a little alien at the dials
  b.box(1.1, 0.72, 0.8, 0x6a5fc0, 0, 0.38, -0.1).box(1.18, 0.1, 0.88, 0x4a3f9a, 0, 0.05, -0.1).box(1.18, 0.09, 0.88, 0xd9dcf4, 0, 0.77, -0.1);
  b.box(0.8, 0.4, 0.04, 0x201a4a, 0, 0.42, 0.31); for (let i = 0; i < 6; i++) b.box(0.07, 0.08 + ((i * 7) % 5) * 0.045, 0.03, [0x58e6ff, 0x7dff8a, 0xffe27a][i % 3], -0.29 + i * 0.115, 0.32 + ((i * 7) % 5) * 0.022, 0.335, 0, 0, 0, { glow: true, grad: 1 });
  b.cyl(0.13, 0.18, 0.72, 0xd9dcf4, 0, 1.12, -0.12, 0, 0, 0, { seg: 12 }).sph(0.19, 0x4a3f9a, 0, 1.5, -0.12, 1, 1, 1, { seg: 12 });
  // the dish: a real bowl, white inside with rings, lilac outside, facing forward and up
  const prof = [[0.0, 0], [0.28, 0.03], [0.55, 0.12], [0.76, 0.26], [0.86, 0.38]].map((p) => new THREE.Vector2(p[0], p[1])), back = prof.map((p) => new THREE.Vector2(p.x + 0.015, p.y - 0.05));
  const T = 0.95, dy = 1.9, dz = 0.02;
  b.add(new THREE.LatheGeometry(prof.slice().reverse(), 24), (x, y, z, i) => 0xffffff, 0, dy, dz, T, 0, 0, 1, 1, 1, { grad: 0.8 }).add(new THREE.LatheGeometry(back, 24), 0x9a8ff0, 0, dy, dz, T, 0, 0);
  const up = [Math.cos(T), Math.sin(T)], at = (h) => [0, dy + up[0] * h, dz + up[1] * h];
  b.tor(0.87, 0.045, 0x7a6fe0, ...at(0.37), T + PI / 2, 0, 0, { seg: 26 }).tor(0.52, 0.018, 0xb9b0f4, ...at(0.13), T + PI / 2, 0, 0, { seg: 22 });
  b.cyl(0.03, 0.03, 0.62, 0x6a5fc0, ...at(0.3), T, 0, 0, { seg: 6 }).sph(0.12, 0xff5a8a, ...at(0.64), 1, 1, 1, { seg: 9, glow: true, grad: 0.8 });
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; b.cyl(0.02, 0.02, 0.72, 0x6a5fc0, Math.sin(a) * 0.36, at(0.42)[1] - Math.cos(a) * 0.36 * up[1], at(0.42)[2] + Math.cos(a) * 0.36 * up[0], T + Math.cos(a) * 0.85, 0, -Math.sin(a) * 0.85, { seg: 5 }); }
});
def('alienPod', 'tall', 1.5, 2.6, 1.5, (b) => {
  // a friendly alien waving from the top of a landing pod
  b.cyl(0.62, 0.72, 0.9, 0xd9dee8, 0, 0.6, 0, 0, 0, 0, { seg: 12 }).cyl(0.74, 0.74, 0.1, 0x7a4fd0, 0, 0.2, 0, 0, 0, 0, { seg: 12 }).cyl(0.64, 0.64, 0.08, 0x7a4fd0, 0, 1.06, 0, 0, 0, 0, { seg: 12 });
  for (let a = 0; a < 3; a++) b.cyl(0.04, 0.04, 0.5, C.iron, Math.sin(a * 2.094) * 0.7, 0.2, Math.cos(a * 2.094) * 0.7, Math.cos(a * 2.094) * 0.6, 0, -Math.sin(a * 2.094) * 0.6, { seg: 5 }).sph(0.09, C.iron, Math.sin(a * 2.094) * 0.84, 0.05, Math.cos(a * 2.094) * 0.84, 1, 0.5, 1, { seg: 6 });
  for (let a = 0; a < 4; a++) b.cyl(0.13, 0.13, 0.04, 0x8ff0ff, Math.sin(a * 1.571) * 0.67, 0.62, Math.cos(a * 1.571) * 0.67, PI / 2, 0, a * -1.571, { seg: 10, glow: true, grad: 0.8 });
  alienInto(b, 0, 1.1, 0, 0, 1.0);
});
def('moonRock', 'low', 1.6, 0.95, 1.1, (b) => { b.detail = 1;
  // a lump of moon that turns out to be cheese after all, with two moon-mice moving in
  const M = 0xc8bfe8, MD = 0x8d83b8;
  b.sph(0.56, M, -0.12, 0.3, 0, 1.2, 0.86, 0.9, { seg: 16 }).sph(0.3, 0xb0a6d6, 0.56, 0.2, 0.14, 1, 0.9, 1, { seg: 12 }).sph(0.2, 0xb0a6d6, -0.68, 0.12, 0.3, 1, 0.8, 1, { seg: 10 });
  for (const [x, y, z, r, ry, rx] of [[-0.38, 0.4, 0.42, 0.13, -0.5, -0.2], [0.14, 0.26, 0.5, 0.17, 0.3, 0.05], [-0.1, 0.62, 0.32, 0.09, 0, -0.8], [0.62, 0.24, 0.42, 0.09, 0.3, 0]]) b.at(x, y, z, ry, () => b.sph(r, MD, 0, 0, -0.01, 1, 1, 0.3, { seg: 10 }).tor(r, r * 0.2, 0xe4def8, 0, 0, 0.005, rx, 0, 0, { seg: 12, tseg: 5 }));
  const mouse = (x, y, z, s) => { b.sph(0.13 * s, 0xf4f0ff, x, y, z, 1, 1, 1, { seg: 10 }).sph(0.03 * s, 0xff7ab0, x, y - 0.02 * s, z + 0.13 * s, 1, 1, 1, { seg: 6 }); for (const sx of [-1, 1]) b.sph(0.08 * s, 0xf4f0ff, x + sx * 0.11 * s, y + 0.12 * s, z, 1, 1, 0.45, { seg: 8 }).sph(0.05 * s, 0xff9ec8, x + sx * 0.11 * s, y + 0.12 * s, z + 0.025 * s, 1, 1, 0.45, { seg: 7 }).sph(0.026 * s, 0x1b1f24, x + sx * 0.05 * s, y + 0.035 * s, z + 0.11 * s, 1, 1.2, 0.6, { seg: 5, grad: 1 }); };
  mouse(0.14, 0.27, 0.5, 1.0); mouse(0.2, 0.82, 0.02, 1.05);
  b.cyl(0.018, 0.018, 0.4, 0xffffff, -0.3, 0.86, -0.1, 0, 0, 0.1).box(0.3, 0.18, 0.02, 0xff5a8a, -0.47, 0.98, -0.1, 0, 0, 0.1);
});
def('blobPet', 'low', 1.5, 0.98, 1.2, (b) => { b.detail = 1;
  // a wobbly space pet with three eyes, sitting in its food bowl
  const P = 0x9a5ff0, PL = 0xc09aff;
  b.cyl(0.7, 0.56, 0.3, 0xe6ebff, 0, 0.15, 0, 0, 0, 0, { seg: 20 }).tor(0.69, 0.05, 0x58e6ff, 0, 0.3, 0, PI / 2, 0, 0, { seg: 22, glow: true });
  b.sph(0.52, P, 0, 0.44, 0, 1.08, 0.86, 0.95, { seg: 18 }).sph(0.34, PL, 0, 0.36, 0.26, 1.1, 0.66, 0.65, { seg: 12 });
  for (const [x, y] of [[-0.24, 0.62], [0.24, 0.62], [0, 0.74]]) b.sph(0.115, 0xffffff, x, y, 0.37 - (y - 0.62) * 0.6, 1, 1.1, 0.6, { seg: 10, grad: 1 }).sph(0.062, 0x1b1f24, x * 0.94, y, 0.43 - (y - 0.62) * 0.6, 1, 1.1, 0.5, { seg: 8, grad: 1 }).sph(0.02, 0xffffff, x + 0.025, y + 0.035, 0.465 - (y - 0.62) * 0.6, 1, 1, 0.5, { seg: 5, grad: 1 });
  b.sph(0.12, 0x5a2a9a, 0, 0.42, 0.47, 1.3, 0.75, 0.35, { seg: 10 }).sph(0.07, 0xff7ab0, 0.02, 0.385, 0.5, 1.2, 0.6, 0.4, { seg: 7 });
  for (const sx of [-1, 1]) b.cyl(0.02, 0.03, 0.2, P, sx * 0.3, 0.86, -0.02, 0, 0, sx * -0.5, { seg: 6 }).sph(0.07, 0x7dff8a, sx * 0.36, 0.94, -0.02, 1, 1, 1, { seg: 8, glow: true });
  for (let i = 0; i < 4; i++) b.sph(0.05, PL, -0.4 + i * 0.27, 0.6 + (i % 2) * 0.1, -0.2, 1, 0.5, 1, { seg: 6 });
});
def('astroBot', 'tall', 1.6, 2.75, 1.2, (b) => { b.detail = 1;
  // a boxy helper robot with a screen for a face, stopping to wave
  const W = 0xe9ecff, V = 0x6a5fe0, Y = 0xffb02e;
  for (const sx of [-1, 1]) b.cyl(0.24, 0.28, 0.3, V, sx * 0.3, 0.15, 0.04, 0, 0, 0, { seg: 12 }).cyl(0.11, 0.11, 0.3, 0x8a96a3, sx * 0.3, 0.42, 0, 0, 0, 0, { seg: 9 });
  b.box(1.02, 0.92, 0.72, W, 0, 1.0, 0).box(1.06, 0.12, 0.76, V, 0, 0.62, 0).box(0.62, 0.38, 0.05, 0x3a3f8a, 0, 1.06, 0.37);
  for (let i = 0; i < 3; i++) b.sph(0.07, [0xff5a8a, 0x7dff8a, 0x58e6ff][i], -0.18 + i * 0.18, 1.12, 0.4, 1, 1, 0.5, { seg: 8, glow: true }); b.box(0.44, 0.06, 0.03, 0xffe27a, 0, 0.96, 0.4, 0, 0, 0, { glow: true, grad: 1 });
  b.cyl(0.14, 0.14, 0.16, 0x8a96a3, 0, 1.52, 0, 0, 0, 0, { seg: 10 }).box(1.12, 0.82, 0.74, W, 0, 1.98, 0).box(0.92, 0.6, 0.05, 0x1c1a48, 0, 1.98, 0.37);
  for (const sx of [-1, 1]) b.sph(0.11, 0x6ff6ff, sx * 0.2, 2.04, 0.4, 0.9, 1.25, 0.25, { seg: 10, glow: true }).sph(0.07, 0xff7ad9, sx * 0.34, 1.84, 0.4, 1.2, 0.6, 0.25, { seg: 7, glow: true }).cyl(0.17, 0.17, 0.12, V, sx * 0.62, 1.98, 0, 0, 0, PI / 2, { seg: 14 }).sph(0.13, V, sx * 0.58, 1.3, 0, 1, 1, 1, { seg: 9 });
  b.tor(0.1, 0.022, 0x6ff6ff, 0, 1.86, 0.4, 0, 0, PI, { arc: PI, seg: 10, glow: true });
  b.cyl(0.03, 0.03, 0.26, 0x8a96a3, 0, 2.5, 0).sph(0.1, Y, 0, 2.68, 0, 1, 1, 1, { seg: 9, glow: true });
  b.cap(0.08, 0.4, 0x8a96a3, 0.74, 1.6, 0.06, 0, 0, -0.35).sph(0.15, Y, 0.82, 1.92, 0.08, 1, 1, 0.8, { seg: 9 }).cap(0.08, 0.36, 0x8a96a3, -0.68, 1.02, 0.08, 0.2, 0, -0.25).sph(0.15, Y, -0.74, 0.76, 0.14, 1, 1, 0.8, { seg: 9 });
});
def('starCrate', 'low', 1.3, 0.9, 1.1, (b) => {
  b.box(1.2, 0.84, 1.0, 0x5b6770, 0, 0.42, 0, 0, 0.1, 0);
  b.at(0, 0, 0, 0.1, () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.1, 0.88, 0.1, 0x3d4650, sx * 0.57, 0.44, sz * 0.47);
    for (const y of [0.04, 0.82]) b.box(1.24, 0.07, 1.04, 0x3d4650, 0, y, 0);
    b.box(0.8, 0.07, 0.02, 0x58e6ff, 0, 0.6, 0.51, 0, 0, 0, { glow: true, grad: 1 }).box(0.8, 0.07, 0.02, 0x58e6ff, 0, 0.26, 0.51, 0, 0, 0, { glow: true, grad: 1 });
    b.add(new THREE.OctahedronGeometry(0.13), 0xffe27a, 0, 0.43, 0.52, 0, 0, 0, 1, 1, 0.3, { glow: true, grad: 1 });
  });
});
def('rover', 'low', 1.5, 0.95, 1.1, (b) => {
  // a little moon rover that trundles across the lanes; built facing +x
  b.box(1.1, 0.26, 0.7, 0xe9eef5, 0, 0.42, 0).box(0.5, 0.2, 0.5, 0xffc928, -0.15, 0.64, 0);
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) b.cyl(0.17, 0.17, 0.12, 0x2c3640, sx * 0.42, 0.17, sz * 0.44, PI / 2, 0, 0, { seg: 10 }).cyl(0.07, 0.07, 0.13, C.steel, sx * 0.42, 0.17, sz * 0.44, PI / 2, 0, 0, { seg: 6 });
  b.cyl(0.03, 0.03, 0.32, C.steel, 0.38, 0.7, 0).box(0.2, 0.14, 0.26, 0x5b6770, 0.42, 0.9, 0).cyl(0.06, 0.06, 0.03, 0x58e6ff, 0.53, 0.9, 0, 0, 0, PI / 2, { seg: 8, glow: true, grad: 1 });
  b.cyl(0.012, 0.012, 0.4, C.steel, -0.4, 0.84, 0.2).sph(0.04, 0xff5a5a, -0.4, 1.05, 0.2, 1, 1, 1, { glow: true, seg: 5, grad: 1 });
  b.box(0.5, 0.02, 0.6, 0x2f4fa8, -0.15, 0.76, 0, 0, 0, 0.15);                                             // solar panel
}, { zap: true });
def('plasma', 'low', 1.1, 1.0, 1.0, (b) => {
  // a UFO's shot: a crackling ball that skims along the lane
  b.sph(0.46, 0xff5ae0, 0, 0, 0, 1, 1, 1, { seg: 12, glow: true, grad: 0.6 }).sph(0.3, 0xffffff, 0, 0.05, 0, 1, 1, 1, { seg: 8, glow: true, grad: 0.9 });
  b.tor(0.56, 0.04, 0x8ff0ff, 0, 0, 0, PI / 2, 0, 0.4, { seg: 16, glow: true, grad: 1 }).tor(0.56, 0.04, 0xffe27a, 0, 0, 0, 0.3, 0, 0, { seg: 16, glow: true, grad: 1 });
}, { center: true });
def('craterField', 'low', 1.9, 0.6, 1.9, (b) => {
  // for the set piece: a glowing crater to sail over on a moon hop, with a small alien looking up out of it
  b.sph(0.94, 0xb0a6d6, 0, 0, 0, 1, 0.3, 1, { seg: 20 }).tor(0.66, 0.17, 0xc8bfe8, 0, 0.24, 0, PI / 2, 0, 0, { seg: 22, tseg: 8 }).cyl(0.6, 0.6, 0.05, 0x58e6ff, 0, 0.29, 0, 0, 0, 0, { seg: 20, glow: true, grad: 1 });
  b.sph(0.26, ALIEN, 0, 0.38, 0, 1.15, 0.9, 1, { seg: 12 }); palFaceInto(b, 0, 0.44, 0.22, 0.95, 0.12, { smile: false });
  for (const sx of [-1, 1]) b.sph(0.08, ALIEN, sx * 0.34, 0.36, 0.2, 1, 0.8, 1, { seg: 7 });
});
def('ufo', 'deco', 2.4, 1.3, 2.4, (b) => {
  b.sph(1.15, 0xc9d2e0, 0, 0, 0, 1, 0.2, 1, { seg: 18 }).cyl(0.7, 1.0, 0.2, 0x8f9bb0, 0, -0.2, 0, 0, 0, 0, { seg: 16 });
  b.tor(1.12, 0.07, 0x7a4fd0, 0, 0, 0, PI / 2, 0, 0, { seg: 22 });
  for (let i = 0; i < 10; i++) b.sph(0.085, [0xffe27a, 0xff7ad9, 0x8ff0ff][i % 3], Math.cos(i * 0.628) * 0.92, 0.1, Math.sin(i * 0.628) * 0.92, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
  b.cyl(0.5, 0.56, 0.16, 0x7a4fd0, 0, 0.22, 0, 0, 0, 0, { seg: 14 });                                      // cockpit rim
  b.dome(0.48, 0x9fe8ff, 0, 0.28, 0, 0, 0, 0, 1, 1.05, 1, { seg: 14, t0: 0, tl: PI * 0.32 });              // the top of the glass canopy
  // the pilot peeking out of the cockpit
  b.sph(0.27, ALIEN, 0, 0.5, 0.06, 1.15, 0.95, 1, { seg: 10 });
  for (const sx of [-1, 1]) b.sph(0.09, 0x15151f, sx * 0.12, 0.52, 0.27, 0.9, 1.2, 0.6, { seg: 7, grad: 1 }).cyl(0.012, 0.012, 0.2, ALIEN_D, sx * 0.12, 0.82, 0.05, 0, 0, sx * -0.3, { seg: 5 }).sph(0.04, 0xffe27a, sx * 0.15, 0.93, 0.05, 1, 1, 1, { glow: true, seg: 5, grad: 1 });
  b.cyl(0.38, 0.5, 0.1, 0x58e6ff, 0, -0.33, 0, 0, 0, 0, { seg: 14, glow: true, grad: 0.7 });              // the glow underneath
  b.cyl(0.1, 0.16, 0.34, C.iron, 0, -0.36, 0.5, -0.9, 0, 0, { seg: 8 }).sph(0.1, 0xff5ae0, 0, -0.47, 0.64, 1, 1, 1, { glow: true, seg: 6, grad: 1 });   // its blaster
});


// ---------- flying attackers and what they drop ----------
// Each one hovers over a lane and lobs a shot that rolls along it. The laser zaps them in a harmless puff.
// "wings" builds one wing (side -1 or 1) as its own mesh so that it can flap.
const GULL_W = 0xf7f7f2, GULL_G = 0x9aa4b0, GULL_O = 0xf5a623, LEATHER = 0x6b4a2b;
def('gull', 'deco', 2.8, 1.0, 1.7, (b) => {
  // a bomber gull in flying goggles
  b.sph(0.38, GULL_W, 0, 0, 0, 0.95, 0.85, 1.5, { seg: 14 }).sph(0.36, GULL_G, 0, 0.1, -0.1, 0.9, 0.7, 1.3, { seg: 12 });
  b.sph(0.27, GULL_W, 0, 0.22, 0.5, 1, 1, 1, { seg: 12 });
  b.cone(0.09, 0.36, GULL_O, 0, 0.16, 0.86, PI / 2, 0, 0, { seg: 8 }).sph(0.04, 0xd8362b, 0, 0.11, 0.93, 1, 1, 1, { seg: 5 });
  b.tor(0.275, 0.028, LEATHER, 0, 0.3, 0.5, PI / 2 - 0.25, 0, 0, { seg: 14 });                            // goggle strap
  b.sph(0.2, LEATHER, 0, 0.36, 0.44, 1.1, 0.7, 1.1, { seg: 8 });                                          // flying cap
  for (const sx of [-1, 1]) {
    b.tor(0.1, 0.03, LEATHER, sx * 0.125, 0.3, 0.72, 0, 0, 0, { seg: 10 });
    b.sph(0.085, 0x8fd8ff, sx * 0.125, 0.3, 0.725, 1, 1, 0.4, { seg: 8, grad: 1 }).sph(0.04, 0x1b1f24, sx * 0.125, 0.29, 0.76, 1, 1, 0.4, { seg: 6, grad: 1 });
    b.box(0.17, 0.04, 0.03, 0x1b1f24, sx * 0.125, 0.425, 0.74, 0, 0, sx * -0.45);                         // cross brows
    b.cap(0.028, 0.12, GULL_O, sx * 0.1, -0.33, 0.12, 0.6, 0, 0).sph(0.07, GULL_O, sx * 0.1, -0.4, 0.2, 1, 0.4, 1.3, { seg: 6 });
  }
  for (const k of [-1, 0, 1]) b.sph(0.22, k ? GULL_G : GULL_W, k * 0.13, 0.02, -0.66 + Math.abs(k) * 0.05, 0.5, 0.12, 1.1, { seg: 8 });
}, {
  wings: (b, sx) => {
    b.sph(0.5, GULL_G, sx * 0.62, 0, 0, 1.25, 0.09, 0.62, { seg: 12 }).sph(0.36, GULL_W, sx * 0.42, -0.02, 0.08, 1, 0.08, 0.6, { seg: 8 });
    b.sph(0.3, 0x2a2f36, sx * 1.18, 0.005, -0.05, 1, 0.1, 0.72, { seg: 8 });
  }, wingAt: [0.2, 0.12, 0.02],
});
def('egg', 'low', 1.0, 1.0, 1.0, (b) => {
  // what the gulls drop: a big speckled egg that rolls down the lane
  b.sph(0.47, 0xfff3d6, 0, 0, 0, 0.9, 1, 1.05, { seg: 14, grad: 0.9 });
  for (let i = 0; i < 12; i++) { const a = i * 2.4, c = Math.cos(i * 1.7); b.sph(0.05 + (i % 3) * 0.015, i % 2 ? 0xc99a5b : 0x9b7440, Math.sin(i * 1.7) * 0.4, Math.cos(a) * 0.44 * Math.abs(c), Math.sin(a) * 0.46 * Math.abs(c), 1, 1, 1, { seg: 5, grad: 1 }); }
}, { center: true });
const BAT = 0x5a4686, BAT_D = 0x34284f;
def('bat', 'deco', 2.6, 1.0, 1.2, (b) => {
  // a round, grumpy slime bat with glowing eyes
  b.sph(0.38, BAT, 0, 0, 0, 1, 1.05, 0.95, { seg: 12 }).sph(0.27, 0x7d68ad, 0, -0.1, 0.14, 0.9, 0.8, 0.8, { seg: 10 });
  for (const sx of [-1, 1]) {
    b.cone(0.14, 0.4, BAT_D, sx * 0.22, 0.44, 0, 0, 0, sx * -0.3, { seg: 6 }).cone(0.075, 0.24, 0xf5a9b0, sx * 0.22, 0.42, 0.05, 0, 0, sx * -0.3, { seg: 5 });
    b.sph(0.09, 0xffe27a, sx * 0.14, 0.1, 0.32, 1, 1, 0.5, { seg: 7, glow: true, grad: 1 }).sph(0.038, 0x15151f, sx * 0.14, 0.09, 0.36, 1, 1, 0.5, { seg: 5, grad: 1 });
    b.box(0.17, 0.04, 0.03, 0x15151f, sx * 0.14, 0.22, 0.34, 0, 0, sx * -0.4);
    b.cone(0.032, 0.1, 0xffffff, sx * 0.06, -0.14, 0.34, PI, 0, 0, { seg: 4 });
    b.cap(0.025, 0.1, BAT_D, sx * 0.1, -0.42, 0.04);
  }
  b.sph(0.05, 0x15151f, 0, -0.01, 0.38, 1, 0.7, 0.5, { seg: 5 }).tor(0.1, 0.016, 0x15151f, 0, -0.06, 0.345, 0, 0, PI, { arc: PI, seg: 8 });
}, {
  wings: (b, sx) => {
    b.sph(0.5, BAT_D, sx * 0.56, 0, 0, 1.2, 0.05, 0.78, { seg: 10 }).sph(0.32, BAT_D, sx * 1.0, 0, -0.12, 1.1, 0.05, 0.85, { seg: 8 });
    for (let i = 0; i < 3; i++) b.cyl(0.022, 0.012, 1.0, BAT, sx * 0.56, 0.035, -0.02, 0, sx * (i - 1) * 0.42, PI / 2, { seg: 5 });
    b.cone(0.04, 0.14, 0xe9e2f5, sx * 1.12, 0.03, 0.26, PI / 2, 0, 0, { seg: 4 });                         // thumb claw
  }, wingAt: [0.26, 0.08, 0],
});
def('slime', 'low', 1.05, 1.0, 1.0, (b) => {
  // a wobbling ball of glowing slime
  b.sph(0.46, 0x8dff5a, 0, 0, 0, 1, 0.95, 1, { seg: 12, glow: true, grad: 0.55 }).sph(0.2, 0xe9ffd6, -0.12, 0.16, 0.2, 1, 1, 1, { seg: 7, glow: true, grad: 1 });
  for (let i = 0; i < 7; i++) { const a = i * 0.9; b.sph(0.13, 0x6fe03a, Math.cos(a) * 0.4, Math.sin(i * 2.1) * 0.3, Math.sin(a) * 0.4, 1, 1, 1, { seg: 6, glow: true, grad: 0.7 }); }
}, { center: true });
function cloudDef(name, col, dark, under) {
  def(name, 'deco', 2.7, 1.4, 1.6, (b) => {
    // a cross little cloud
    for (const [x, y, z, r] of [[0, 0, 0, 0.62], [-0.62, -0.08, 0, 0.46], [0.62, -0.08, 0, 0.46], [-0.3, 0.3, -0.05, 0.44], [0.34, 0.32, -0.05, 0.4], [0, -0.1, -0.35, 0.5], [-0.98, -0.2, 0, 0.28], [0.98, -0.2, 0, 0.28]]) b.sph(r, col, x, y, z, 1, 0.9, 0.9, { seg: 10 });
    b.sph(1.0, dark, 0, -0.36, 0, 1.08, 0.2, 0.62, { seg: 10 });
    for (const sx of [-1, 1]) {
      b.sph(0.13, 0xffffff, sx * 0.23, 0.06, 0.55, 1, 1.15, 0.5, { seg: 8, grad: 1 }).sph(0.06, 0x15151f, sx * 0.21, 0.03, 0.61, 1, 1, 0.5, { seg: 6, grad: 1 });
      b.box(0.27, 0.055, 0.04, 0x15151f, sx * 0.23, 0.25, 0.6, 0, 0, sx * -0.45);
      b.sph(0.1, 0xf5a9b0, sx * 0.42, -0.1, 0.5, 1, 0.7, 0.4, { seg: 6, grad: 1 });                         // puffed cheeks
    }
    b.tor(0.12, 0.024, 0x15151f, 0, -0.26, 0.58, 0, 0, 0, { arc: PI, seg: 8 });
    under(b);
  });
}
cloudDef('stormcloud', 0x6f7890, 0x4a5268, (b) => {
  // a lightning bolt underneath
  b.box(0.12, 0.34, 0.06, 0xffe27a, 0.06, -0.62, 0.15, 0, 0, 0.5, { glow: true, grad: 1 }).box(0.12, 0.34, 0.06, 0xffe27a, -0.03, -0.86, 0.15, 0, 0, -0.5, { glow: true, grad: 1 });
  b.cone(0.07, 0.22, 0xffe27a, 0.05, -1.08, 0.15, PI, 0, 0.35, { seg: 4, glow: true, grad: 1 });
});
cloudDef('snowcloud', 0xe6eef8, 0xb9c8dc, (b) => {
  // icicles and a few snowflakes underneath
  for (let i = 0; i < 5; i++) b.cone(0.06, 0.2 + (i % 2) * 0.14, 0xcfeaff, -0.6 + i * 0.3, -0.56 - (i % 2) * 0.07, 0.05, PI, 0, 0, { seg: 5 });
  for (let i = 0; i < 4; i++) b.sph(0.05, 0xffffff, -0.5 + i * 0.34, -0.9 - (i % 2) * 0.16, 0.2, 1, 1, 1, { seg: 5, glow: true, grad: 1 });
});
def('spark', 'low', 1.05, 1.0, 1.0, (b) => {
  // ball lightning from a storm cloud
  b.sph(0.42, 0xffe27a, 0, 0, 0, 1, 1, 1, { seg: 12, glow: true, grad: 0.6 }).sph(0.26, 0xffffff, 0, 0, 0, 1, 1, 1, { seg: 8, glow: true, grad: 0.9 });
  for (let i = 0; i < 8; i++) { const a = i * 0.785, t = i % 2 ? 0.5 : -0.4; b.cone(0.07, 0.3, i % 2 ? 0x8ff0ff : 0xfff6c2, Math.cos(a) * 0.5, Math.sin(a) * 0.5 * Math.cos(t), Math.sin(t) * 0.4, t, 0, a - PI / 2, { seg: 4, glow: true, grad: 1 }); }
}, { center: true });

// ---------- alien invaders ----------
// Tide Rush's own little invaders: three kinds, one for each row of the formation. Each rides a glowing hover-jet.
// They are lit partly by their own colours so that they stand out against a night sky.
const INV_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
INV_MAT.onBeforeCompile = (sh) => { addTwist(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * 0.6;'); };
INV_MAT.customProgramCacheKey = () => 'invader';
function hoverJet(b, col = 0x58e6ff) { b.cyl(0.24, 0.13, 0.09, col, 0, -0.52, 0, 0, 0, 0, { seg: 10, glow: true, grad: 0.7 }).cone(0.1, 0.22, 0xffffff, 0, -0.66, 0, PI, 0, 0, { seg: 6, glow: true, grad: 1 }); }
def('invTop', 'deco', 1.2, 1.1, 0.9, (b) => {
  // Peeper: a one-eyed purple ball with golden horns and a toothy grin
  const P = 0xa56bff, D = 0x7443d6;
  b.sph(0.44, P, 0, 0, 0, 1, 0.95, 0.9, { seg: 14 }).sph(0.3, 0xc7a3ff, 0, -0.16, 0.12, 1, 0.7, 0.8, { seg: 10 });
  b.sph(0.23, 0xffffff, 0, 0.1, 0.29, 1, 1, 0.6, { seg: 10, grad: 1 }).sph(0.125, 0x22c7d6, 0, 0.1, 0.41, 1, 1, 0.5, { seg: 8, grad: 1 }).sph(0.06, 0x15151f, 0, 0.1, 0.46, 1, 1, 0.5, { seg: 6, grad: 1 });
  b.tor(0.14, 0.022, 0x15151f, 0, -0.17, 0.35, 0, 0, PI, { arc: PI, seg: 8 });
  for (const sx of [-1, 1]) {
    b.cone(0.09, 0.36, 0xffe27a, sx * 0.3, 0.47, 0, 0, 0, sx * -0.6, { seg: 6 });
    b.box(0.055, 0.06, 0.03, 0xffffff, sx * 0.05, -0.215, 0.375);
    b.cap(0.055, 0.16, D, sx * 0.52, -0.02, 0.05, 0, 0, sx * 0.9).sph(0.085, 0xffe27a, sx * 0.66, 0.08, 0.05, 1, 1, 1, { seg: 6 });
  }
  hoverJet(b);
}, { mat: INV_MAT });
def('invMid', 'deco', 1.2, 1.1, 0.9, (b) => {
  // Boxbot: a teal box-headed robot with eyes on stalks and a spring aerial
  const T = 0x2fc7b0, D = 0x1d8f80;
  b.box(0.74, 0.62, 0.6, T, 0, 0, 0).box(0.78, 0.1, 0.64, D, 0, -0.28, 0).box(0.5, 0.2, 0.05, 0x15323a, 0, -0.08, 0.3);
  for (let i = 0; i < 4; i++) b.box(0.07, 0.12, 0.03, i % 2 ? 0xffe27a : 0xff7ad9, -0.165 + i * 0.11, -0.08, 0.33, 0, 0, 0, { glow: true, grad: 1 });      // a row of lights for a mouth
  for (const sx of [-1, 1]) {
    b.cyl(0.03, 0.03, 0.22, D, sx * 0.2, 0.41, 0.1).sph(0.12, 0xffffff, sx * 0.2, 0.56, 0.12, 1, 1, 1, { seg: 8, grad: 1 }).sph(0.055, 0x15151f, sx * 0.2, 0.56, 0.22, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.cap(0.05, 0.18, D, sx * 0.5, -0.08, 0.05, 0, 0, sx * 1.2).tor(0.09, 0.03, 0xffb347, sx * 0.66, -0.16, 0.05, 0, 0, sx * 0.6, { arc: PI * 1.3, seg: 8 });   // clamp hands
  }
  for (let i = 0; i < 3; i++) b.tor(0.05, 0.014, 0xc9d2e0, 0, 0.36 + i * 0.07, -0.12, PI / 2, 0, 0, { seg: 8 });
  b.sph(0.07, 0xff5a5a, 0, 0.6, -0.12, 1, 1, 1, { seg: 6, glow: true, grad: 1 });
  hoverJet(b, 0xffb347);
}, { mat: INV_MAT });
def('invLow', 'deco', 1.2, 1.1, 0.9, (b) => {
  // Blobby: an orange gumdrop with three eyes, a wide smile and little boots
  const O = 0xff8a3c, D = 0xd9601c;
  b.sph(0.46, O, 0, -0.06, 0, 1, 0.8, 0.9, { seg: 14 }).sph(0.34, O, 0, 0.2, 0, 1, 1, 0.9, { seg: 12 }).sph(0.3, 0xffc48a, 0, -0.14, 0.14, 1, 0.6, 0.8, { seg: 10 });
  for (const [x, y, r] of [[-0.2, 0.2, 0.1], [0, 0.32, 0.12], [0.2, 0.2, 0.1]]) b.sph(r, 0xffffff, x, y, 0.27, 1, 1, 0.6, { seg: 8, grad: 1 }).sph(r * 0.48, 0x15151f, x, y, 0.33, 1, 1, 0.5, { seg: 6, grad: 1 });
  b.tor(0.2, 0.024, 0x15151f, 0, 0.02, 0.36, 0.15, 0, PI, { arc: PI, seg: 10 });
  for (const sx of [-1, 1]) {
    b.sph(0.07, 0xf5a9b0, sx * 0.3, 0.0, 0.34, 1, 0.7, 0.4, { seg: 6, grad: 1 });
    b.cap(0.05, 0.14, D, sx * 0.5, 0.0, 0.05, 0, 0, sx * -0.8).sph(0.075, D, sx * 0.6, 0.13, 0.05, 1, 1, 1, { seg: 6 });
    b.sph(0.13, 0x3f7fe0, sx * 0.2, -0.44, 0.06, 1, 0.7, 1.3, { seg: 8 });
  }
  b.cyl(0.012, 0.012, 0.22, D, 0, 0.6, 0).sph(0.06, 0x8dff5a, 0, 0.73, 0, 1, 1, 1, { seg: 6, glow: true, grad: 1 });
  hoverJet(b, 0x8dff5a);
}, { mat: INV_MAT });

// ---------- the pier tram ----------
// Long, smooth, brightly painted tram cars that fill a lane. The single-deck cars are platforms: a clean ramp leads up onto their roofs,
// where a row of coins runs along them. The double-deckers are tall obstacles to run beside. Every level has its own two colours (TRAMS).
const CAR = 6;      // the length of a car
function tramCar(name, c, square, look, i) {
  def(name, 'plat', 2.1, PLAT_H, CAR, (b) => {
    if (look && look.car) return look.car(b, c, i);
    wheels(b);
    hull(b, 2.08, PLAT_H - 0.22, 0.22, CAR - 0.12, c, 0.22, 0, { grad: 0.72 });
    for (const s of [-1, 1]) { b.box(0.05, 0.42, CAR - 1, 0x22305a, s * 1.035, 0.93, 0); for (let i = 0; i < 4; i++) b.box(0.06, 0.36, 1.02, 0x8fdcf4, s * 1.045, 0.93, -1.8 + i * 1.2, 0, 0, 0, { grad: 0.85 }); b.box(0.06, 0.1, CAR - 0.5, C.cream, s * 1.04, 0.58, 0); }
    // the roof: smooth, with two low hatches and a paler line down each side to run between
    for (const z of [-1.5, 1.5]) b.box(0.86, 0.05, 1.3, darker(c, 0.84), 0, PLAT_H - 0.005, z).box(0.66, 0.05, 0.1, darker(c, 0.66), 0, PLAT_H + 0.012, z - 0.45);
    for (const s of [-1, 1]) b.box(0.07, 0.03, CAR - 0.7, C.cream, s * 0.72, PLAT_H, 0);
    tramFace(b, c, 0.42, CAR / 2 - 0.05);
  }, { square });
}
function doubleDecker(name, c, square, look, i) {
  def(name, 'tall', 2.0, 3.1, CAR, (b) => {
    if (look && look.decker) return look.decker(b, c, i);
    wheels(b);
    hull(b, 2.0, 1.42, 0.1, CAR - 0.1, c, 0.22, 0, { grad: 0.75 }); hull(b, 2.0, 1.5, 0.34, CAR - 0.3, C.cream, 1.6, 0, { grad: 0.85 }); hull(b, 1.9, 0.22, 0.12, CAR - 0.6, c, 2.96);
    for (const s of [-1, 1]) for (const y of [1.08, 2.25]) { b.box(0.05, 0.62, CAR - 0.9, 0x22305a, s * 0.995, y, 0); for (let i = 0; i < 4; i++) b.box(0.06, 0.54, 1.08, 0x8fdcf4, s * 1.005, y, -1.86 + i * 1.24, 0, 0, 0, { grad: 0.85 }); }
    for (const s of [-1, 1]) b.box(0.07, 0.12, CAR - 0.4, 0xffc928, s * 0.99, 1.62, 0);
    tramFace(b, c, 0.42, CAR / 2 - 0.03);
    b.box(1.5, 0.62, 0.06, 0x22305a, 0, 2.3, CAR / 2 - 0.14); for (const s of [-1, 1]) b.box(0.66, 0.48, 0.05, 0x8fdcf4, s * 0.36, 2.3, CAR / 2 - 0.11, 0, 0, 0, { grad: 0.8 });
    b.box(1.1, 0.24, 0.07, 0xffe9a8, 0, 2.78, CAR / 2 - 0.13, 0, 0, 0, { glow: true, grad: 1 });
    for (const z of [-1.4, 1.4]) b.box(0.9, 0.06, 1.2, darker(c, 0.8), 0, 3.19, z);
  }, { square });
}
for (const [z, cols] of Object.entries(TRAMS)) cols.forEach((c, i) => { tramCar(`tram${z}-${i}`, c, z === '21', TRAM_LOOKS[z], i); doubleDecker(`decker${z}-${i}`, c, z === '21', TRAM_LOOKS[z], i); });
export const TRAM_LEN = CAR;

// ---------- platform pieces ----------
function platBlockDef(name, col, dark) {
  def(name, 'plat', 2.1, PLAT_H, 3.0, (b) => {
    const w = 2.08, h = PLAT_H - 0.06, d = 2.98, t = 0.11;
    b.box(w, h, d, col, 0, h / 2, 0);
    for (const sx of [-1, 1]) for (const z of [-1.44, -0.48, 0.48, 1.44]) b.box(t, h, t, dark, sx * (w / 2 - 0.02), h / 2, z);
    for (const y of [t / 2, h - t / 2]) for (const sx of [-1, 1]) b.box(t, t, d, dark, sx * (w / 2 - 0.02), y, 0);
    for (const sz of [-1, 1]) { b.box(w, t, t, dark, 0, t / 2, sz * (d / 2 - 0.02)); b.box(w, t, t, dark, 0, h - t / 2, sz * (d / 2 - 0.02)); }
    for (const sx of [-1, 1]) for (const z of [-0.96, 0.96]) b.box(0.03, 0.09, 1.3, dark, sx * (w / 2 + 0.01), h / 2, z, sx * (z > 0 ? 0.74 : -0.74), 0, 0);
    // plank top, slightly lighter so the walkable surface reads clearly
    for (let i = 0; i < 6; i++) b.box(w + 0.06, 0.06, 0.47, i % 2 ? C.woodLight : 0xdcb986, 0, PLAT_H - 0.03, -1.25 + i * 0.5, 0, 0, 0, { grad: 1 });
    b.box(0.5, 0.3, 0.02, C.cream, 0.5, 0.95, d / 2 + 0.005).box(0.34, 0.05, 0.025, C.navy, 0.5, 1.0, d / 2 + 0.008).box(0.2, 0.05, 0.025, C.navy, 0.43, 0.9, d / 2 + 0.008);
  });
}
platBlockDef('platA', C.wood, C.woodDark); platBlockDef('platB', 0x9c7a55, C.woodDeep);
// a smooth ramp with bright chevrons that point the way up
def('ramp', 'plat', 2.1, PLAT_H, 3.2, (b) => {
  const L = 3.2, a = Math.atan2(PLAT_H, L), hyp = Math.hypot(PLAT_H, L), x = 1.02, h = PLAT_H - 0.05, z0 = L / 2, z1 = -L / 2;
  b.flat([...quad([-x, 0, z0], [x, 0, z0], [x, h, z1], [-x, h, z1]), [[x, 0, z0], [x, 0, z1], [x, h, z1]], [[-x, 0, z0], [-x, h, z1], [-x, 0, z1]]], 0x3a4a78, 0, 0, 0, 0, 0, 0, { grad: 0.8 });
  for (const s of [-1, 1]) b.box(0.13, 0.12, hyp, 0xffc928, s * 0.96, PLAT_H / 2, 0, a, 0, 0, { grad: 1 });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const t = (i + 0.6) / 4.4; b.box(0.72, 0.03, 0.17, i % 2 ? 0xffffff : 0xffc928, s * 0.31, PLAT_H * t + 0.03, L / 2 - L * t, a, s * -0.55, 0, { grad: 1, sharp: true }); }
});

// Broken plank ends and a painted warning line at the near edge of a gap (the gap lies toward -z).
def('holeTrim', 'deco', 2.2, 0.2, 0.6, (b) => {
  const stripe = (x) => (Math.floor((x + 20) / 0.28) % 2 ? 0xffc928 : 0x2b2b2b);
  b.add(new THREE.BoxGeometry(2.16, 0.012, 0.3, 16, 1, 1), stripe, 0, 0.008, 0.3, 0, 0, 0, 1, 1, 1, { grad: 1 });
  const L = [0.5, 0.18, 0.62, 0.3, 0.1, 0.44, 0.22, 0.55];
  for (let i = 0; i < 8; i++) {
    const x = -0.96 + i * 0.274;
    b.box(0.25, 0.07, L[i], i % 2 ? C.wood : C.woodLight, x, -0.05 - (i % 3) * 0.03, -L[i] / 2 + 0.02, (i % 3) * 0.12, (i % 2 ? 1 : -1) * 0.05, 0);
  }
  b.box(2.2, 0.26, 0.12, C.woodDeep, 0, -0.16, 0.05);
});

// A bounce pad: step on it and Robyn is launched high into the air.
def('pad', 'deco', 1.7, 0.34, 1.7, (b) => {
  b.cyl(0.8, 0.86, 0.1, C.navy, 0, 0.05, 0, 0, 0, 0, { seg: 18 });
  for (let i = 0; i < 3; i++) b.tor(0.56, 0.035, C.steel, 0, 0.13 + i * 0.055, 0, PI / 2, 0, 0, { seg: 18 });
  b.cyl(0.8, 0.8, 0.07, 0xff4fa3, 0, 0.3, 0, 0, 0, 0, { seg: 18 });
  b.cyl(0.66, 0.66, 0.075, 0xffe27a, 0, 0.302, 0, 0, 0, 0, { seg: 18, glow: true, grad: 1 });
  b.cyl(0.54, 0.54, 0.08, 0xff4fa3, 0, 0.304, 0, 0, 0, 0, { seg: 18, grad: 1 });
  for (const z of [0.16, -0.14]) for (const sx of [-1, 1]) b.box(0.34, 0.012, 0.1, 0xffffff, sx * 0.11, 0.35, z, 0, sx * -0.7, 0, { glow: true, grad: 1 });   // chevrons pointing ahead
});

// ---------- pickups ----------
const coinMat = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0xffe9a0, shininess: 40, emissive: 0xff9a00, emissiveIntensity: 0.28 });
// A chunky gold coin with a raised rim and a scallop shell stamped on both faces (still called a shell everywhere in the game).
function buildShell() {
  const b = new Builder(1), R = 0.4;
  b.cyl(R, R, 0.13, 0xf09a08, 0, 0, 0, PI / 2, 0, 0, { seg: 22 });
  for (const s of [-1, 1]) {
    b.tor(R - 0.045, 0.05, 0xffd23a, 0, 0, s * 0.06, 0, 0, 0, { seg: 22 }).cyl(R - 0.07, R - 0.07, 0.02, 0xffb61a, 0, 0, s * 0.065, PI / 2, 0, 0, { seg: 20 });
    for (let i = -2; i <= 2; i++) { const a = i * 0.42; b.cap(0.036, 0.2, 0xfff0a0, Math.sin(a) * 0.13, -0.1 + Math.cos(a) * 0.15, s * 0.08, 0, 0, -a, { seg: 6 }); }
    b.box(0.2, 0.07, 0.05, 0xfff0a0, 0, -0.17, s * 0.08);
  }
  return b.build({ material: coinMat, receive: false });
}
const gemMat = (col, em) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.1, emissive: em ?? col, emissiveIntensity: 0.45 });
function buildPower(type) {
  const b = new Builder(1), g = new THREE.Group();
  let ring = 0xffffff;
  if (type === 'magnet') {
    ring = 0xff5a5a;
    b.tor(0.2, 0.075, C.red, 0, 0.06, 0, 0, 0, 0, { arc: PI, seg: 12, tseg: 8 });
    for (const sx of [-1, 1]) { b.cyl(0.075, 0.075, 0.2, C.red, sx * 0.2, -0.04, 0, 0, 0, 0, { seg: 8 }); b.cyl(0.078, 0.078, 0.12, 0xe8eef2, sx * 0.2, -0.2, 0, 0, 0, 0, { seg: 8 }); }
    g.add(b.build({ material: gemMat(0xffffff, 0xaa2020), receive: false }));
  } else if (type === 'shield') {
    ring = 0x58e6ff;
    b.sph(0.3, 0x8ff0ff, 0, 0, 0, 1, 1, 1, { seg: 16 });
    b.sph(0.12, 0xffffff, -0.1, 0.12, 0.2, 1, 1, 0.5);
    g.add(b.build({ material: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, transparent: true, opacity: 0.8, emissive: 0x2ab5d6, emissiveIntensity: 0.6 }), receive: false }));
  } else if (type === 'boots') {
    ring = 0x6dff7f;
    b.cyl(0.11, 0.1, 0.3, 0x35c95f, 0, 0.1, 0.03).sph(0.11, 0x35c95f, 0, -0.06, -0.07, 0.95, 0.75, 1.7).box(0.2, 0.04, 0.38, C.cream, 0, -0.13, -0.06);
    for (let i = 0; i < 3; i++) b.tor(0.08, 0.018, 0xe8eef2, 0, -0.18 - i * 0.05, -0.05, PI / 2, 0, 0, { seg: 10 });
    b.box(0.2, 0.03, 0.34, 0x35c95f, 0, -0.33, -0.05);
    g.add(b.build({ material: gemMat(0xffffff, 0x1c8a3c), receive: false }));
  } else if (type === 'board') {
    ring = 0x3fe8dc;
    b.add(new THREE.SphereGeometry(1, 14, 8), (x, y, z) => (Math.abs(x) < 0.07 ? 0xfff1cf : y > 0.45 ? 0xff7a66 : y < -0.5 ? 0xffc928 : 0x18a7a0), 0, 0, 0, 0, 0, 0, 0.16, 0.42, 0.04);
    b.box(0.02, 0.1, 0.1, C.navy, 0, -0.3, -0.07);
    const m = b.build({ material: gemMat(0xffffff, 0x0d7d78), receive: false }); m.rotation.z = -0.45; m.scale.setScalar(1.15);
    g.add(m);
  } else if (type === 'laser') {
    ring = 0xff6ad8;
    // a chunky toy zapper
    b.sph(0.13, 0x18a7a0, 0, 0.04, 0.02, 0.8, 0.9, 1.7, { seg: 10 }).cyl(0.05, 0.06, 0.26, C.orange, 0, 0.05, -0.3, PI / 2, 0, 0, { seg: 8 });
    b.tor(0.075, 0.02, C.yellow, 0, 0.05, -0.24, 0, 0, 0, { seg: 10 }).tor(0.065, 0.018, C.yellow, 0, 0.05, -0.34, 0, 0, 0, { seg: 10 });
    b.sph(0.055, 0xff6ad8, 0, 0.05, -0.45).box(0.07, 0.2, 0.09, C.navy, 0, -0.13, 0.12, 0.3, 0, 0).box(0.03, 0.09, 0.2, C.orange, 0, 0.17, 0.08, -0.2, 0, 0);
    const m = b.build({ material: gemMat(0xffffff, 0xb0208a), receive: false }); m.rotation.set(0.2, 0.9, 0); m.scale.setScalar(1.3);
    g.add(m);
  } else if (type === 'rocket') {
    ring = 0xff9a3c;
    b.cyl(0.1, 0.1, 0.4, C.red, 0, 0.02, 0, 0, 0, 0, { seg: 10 }).cyl(0.104, 0.104, 0.08, C.cream, 0, 0.06, 0, 0, 0, 0, { seg: 10 });
    b.cone(0.1, 0.2, C.yellow, 0, 0.32, 0, 0, 0, 0, { seg: 10 }).cyl(0.07, 0.09, 0.06, C.iron, 0, -0.2, 0, 0, 0, 0, { seg: 8 });
    for (let a = 0; a < 3; a++) b.box(0.02, 0.16, 0.14, C.navy, Math.sin(a * 2.094) * 0.13, -0.13, Math.cos(a * 2.094) * 0.13, 0, a * 2.094, 0);
    b.cyl(0.012, 0.012, 0.3, C.woodLight, 0.05, -0.36, 0);
    const m = b.build({ material: gemMat(0xffffff, 0xb0401a), receive: false }); m.rotation.z = -0.5; m.scale.setScalar(1.15);
    g.add(m);
  } else {
    ring = 0xffd24a;
    b.add(new THREE.OctahedronGeometry(0.3), 0xc56bff, 0, 0, 0, 0, 0, 0, 0.85, 1.15, 0.85);
    b.add(new THREE.OctahedronGeometry(0.12), 0xffffff, 0, 0.42, 0, 0, 0.6, 0);
    g.add(b.build({ material: gemMat(0xffffff, 0x8a2be2), receive: false }));
  }
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 6, 28), new THREE.MeshBasicMaterial({ color: ring }));
  r.name = 'ring'; g.add(r);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.018, 6, 28), new THREE.MeshBasicMaterial({ color: ring, transparent: true, opacity: 0.55 }));
  r2.name = 'ring2'; g.add(r2);
  g.userData.color = ring;
  return g;
}

function buildPearl() {
  const b = new Builder(1), g = new THREE.Group();
  b.sph(0.27, 0xfff4fa, 0, 0, 0, 1, 1, 1, { seg: 16 }).sph(0.08, 0xffffff, -0.09, 0.1, 0.19, 1, 1, 0.5);
  g.add(b.build({ material: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0.2, emissive: 0xff8fcf, emissiveIntensity: 0.4 }), receive: false }));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 6, 24), new THREE.MeshBasicMaterial({ color: 0xffd0ee })));
  return g;
}
function letterTexture(ch) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  g.font = '104px "Lilita One", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#0e4c58'; g.strokeText(ch, 64, 70);
  g.fillStyle = '#fff6d8'; g.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function buildLetter(ch) {
  const g = new THREE.Group(), b = new Builder(1);
  b.cyl(0.46, 0.46, 0.1, 0x18b5ac, 0, 0, 0, PI / 2, 0, 0, { seg: 22 }).tor(0.47, 0.055, 0xffc928, 0, 0, 0, 0, 0, 0, { seg: 26 });
  g.add(b.build({ material: gemMat(0xffffff, 0x0c6f6a), receive: false }));
  const mat = new THREE.MeshBasicMaterial({ map: letterTexture(ch), transparent: true });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74), mat); f.position.z = 0.056; g.add(f);
  const k = new THREE.Mesh(f.geometry, mat); k.position.z = -0.056; k.rotation.y = PI; g.add(k);
  g.userData.color = 0x7ff3e8;
  return g;
}
// The portal to the Star Tunnel: a glowing ring with a window on to space. The shared material is animated from track.js.
export const portalMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 } },
  vertexShader: `varying vec2 vUv; ${BEND_GLSL} void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * bendWorld(modelMatrix * vec4(position, 1.0)); }`,
  fragmentShader: `varying vec2 vUv; uniform float uT;
    float ph(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){ vec2 p = vUv * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard; float a = atan(p.y, p.x);
      // a window on to space: a little galaxy turning in the dark, with stars drifting round it
      float arm = pow(0.5 + 0.5 * cos(2.0 * a - 7.0 * log(r + 0.06) + uT * 1.6), 2.0);
      vec3 c = vec3(0.03, 0.02, 0.13) + mix(vec3(1.0, 0.92, 0.8), vec3(0.45, 0.4, 1.0), smoothstep(0.0, 0.6, r)) * exp(-r * 2.6) * (0.25 + 1.3 * arm);
      float ca = cos(uT * 0.5), sa = sin(uT * 0.5); vec2 q = mat2(ca, -sa, sa, ca) * p * 7.0, id = floor(q), f = fract(q) - 0.5;
      c += vec3(0.85, 0.95, 1.0) * step(0.72, ph(id)) * smoothstep(0.16, 0.0, length(f - (vec2(ph(id + 3.1), ph(id + 7.7)) - 0.5) * 0.6));
      c += vec3(0.35, 0.85, 1.0) * smoothstep(0.78, 1.0, r) * (0.6 + 0.4 * sin(a * 6.0 - uT * 4.0));
      c += vec3(1.0) * smoothstep(0.2, 0.0, r) * 0.8;
      gl_FragColor = vec4(c, smoothstep(1.0, 0.86, r) * 0.96);
      #include <colorspace_fragment>
    }`,
});
function buildPortal() {
  const g = new THREE.Group(), b = new Builder(0.85), CY = 1.34, R = 1.04;
  for (const sx of [-1, 1]) b.box(0.42, 0.34, 0.5, C.navy, sx * 0.86, 0.17, 0).box(0.46, 0.07, 0.54, C.gold, sx * 0.86, 0.36, 0).box(0.18, 0.5, 0.2, 0x6a2fb0, sx * 0.94, 0.6, 0);
  b.add(new THREE.TorusGeometry(R, 0.1, 8, 36), (x, y) => [0xb46bff, 0x58e6ff, 0xff7ad9][Math.floor(((Math.atan2(y - CY, x) + PI) / (PI * 2)) * 12) % 3], 0, CY, 0, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
  b.tor(R + 0.14, 0.035, 0x6a2fb0, 0, CY, 0, 0, 0, 0, { seg: 36 });
  for (let i = 0; i < 8; i++) b.add(new THREE.OctahedronGeometry(0.09), 0xffffff, Math.cos(i * PI / 4) * (R + 0.14), CY + Math.sin(i * PI / 4) * (R + 0.14), 0, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
  g.add(b.build());
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R - 0.04, 32), portalMat); disc.position.y = CY; disc.renderOrder = 3; g.add(disc);
  const s = signMesh('SPACE', 1.5, 0.38, '#1a1450', '#fff3d6', '#58e6ff'); s.position.set(0, CY + R + 0.42, 0); g.add(s);
  return g;
}

// ---------- registry with pooling ----------
const prefabs = new Map(), pools = new Map();
export function obstacleDef(name) { return DEF[name]; }
export function obtain(name) {
  const pool = pools.get(name);
  if (pool && pool.length) return pool.pop();
  if (!prefabs.has(name)) {
    let obj;
    if (name === 'shell') obj = buildShell();
    else if (name === 'pearl') obj = buildPearl();
    else if (name === 'portal') obj = buildPortal();
    else if (name.startsWith('letter:')) obj = buildLetter(name.slice(7));
    else if (name.startsWith('pw:')) obj = buildPower(name.slice(3));
    else {
      const d = DEF[name], b = new Builder(0.8); b.detail = d.square ? 1 : OB_DETAIL; if (d.square) squareEdges(() => d.fn(b)); else d.fn(b); obj = b.build({ cast: !d.mat, material: d.mat || MAT.sheen });
      // flapping wings are separate meshes hung on the body
      if (d.wings) for (const sx of [-1, 1]) { const wb = new Builder(0.8); d.wings(wb, sx); const w = wb.build({ cast: true }); w.position.set(sx * d.wingAt[0], d.wingAt[1], d.wingAt[2]); w.userData.wing = sx; obj.add(w); }
    }
    prefabs.set(name, obj);
  }
  const o = prefabs.get(name).clone();
  o.userData.pool = name;
  return o;
}
export function release(obj) {
  const name = obj.userData.pool;
  if (obj.parent) obj.parent.remove(obj);
  obj.rotation.set(0, 0, 0); obj.scale.set(1, 1, 1); obj.visible = true;
  if (!pools.has(name)) pools.set(name, []);
  pools.get(name).push(obj);
}
export function prewarm() {
  for (const n of Object.keys(DEF)) release(obtain(n));
  for (const n of ['shell', 'pearl', 'portal']) release(obtain(n));
  for (const t of ['magnet', 'shield', 'boots', 'gem', 'rocket', 'board', 'laser']) release(obtain('pw:' + t));
  for (const ch of 'ROBYN') release(obtain('letter:' + ch));
}

export const LOW_TYPES = ['crate', 'pots', 'bollard', 'deckchair', 'fishbox', 'barrier'];
export const TALL_TYPES = {
  0: ['cart', 'hutA', 'puppets', 'hutB', 'cart', 'stack'], 1: ['photoBoard', 'fortune', 'cart', 'photoBoard', 'fortune', 'hutB'], 2: ['potStack', 'boat', 'containerA', 'containerB', 'containerC', 'anchorOb', 'stack'],
  3: ['popcorn', 'hutC', 'gallopA', 'fortune', 'gallopB', 'popcorn'], 4: ['puffinRock', 'buoyBig', 'puffinRock', 'stack', 'boat', 'buoyBig'],
  5: ['castleOb', 'surfRack', 'cart', 'hutA', 'surfRack', 'castleOb'], 6: ['crystal', 'treasure', 'rock', 'crystal', 'stack', 'treasure'], 7: ['snowman', 'firPot', 'hutA', 'snowman', 'stack', 'firPot'],
  8: ['ratBig', 'pipeStack', 'ratBig', 'valve', 'slimeTank', 'ratBig'], 9: ['asteroid', 'rocketOb', 'satDish', 'alienPod', 'astroBot', 'rocketOb'],
  10: ['giftStack', 'nutcracker', 'candyCanes', 'snowGlobe', 'teddyGift', 'nutcracker', 'snowman'],
  11: ['mallowTower', 'lollyBig', 'cupcakeOb', 'jellyOb', 'gummyBear', 'sundae'],
  12: ['hypnoWheel', 'twistPole', 'jackBox', 'rdWhippy', 'miniHelter', 'rdCurl', 'shellTower'],
  13: ['pineOb', 'rdYeti', 'cairn', 'rdCuckoo', 'fingerpost', 'woodShed'],
  14: ['striker', 'balloonCart', 'ticketBooth', 'carStack', 'rdCups', 'rdBigDuck'],
  15: ['rdCoral', 'divingSuit', 'miniSub', 'rdJelly', 'fishTank', 'rdAnchor', 'rdJellyPink'],
  16: ['rdFountain', 'chocBunny', 'rdEgg', 'rdBiscuits', 'cakeSlice', 'rdEgg'],
  17: ['rdMilky', 'rdHayNap', 'rdScareCow', 'milkFloat', 'rdShake', 'rdHayNap'],
  18: ['standMirror', 'mirrorPillar', 'wonkyMirror', 'prismTower', 'vanity', 'standMirror'],
  19: ['statueBust', 'bigVase', 'armour', 'easel', 'mummyCase', 'bigVase'],
  20: ['dreamClock', 'pillowTower', 'bigTeddy', 'moonLamp', 'wardrobe', 'pillowTower'],
  21: ['arcade', 'pxTree', 'blockTower', 'boxRobot', 'heartSign', 'blockTower'],
  22: ['speakerStack', 'lavaLamp', 'jukebox', 'grooveBev', 'ballStand', 'neonNote', 'grooveRon'],
  23: ['upTree', 'upLamp', 'upHut', 'headTeddy', 'upBrolly', 'upTree'],
  24: ['youngGiraffe', 'acaciaTree', 'tallDoor', 'topiary', 'heightChart', 'youngGiraffe'],
  25: ['stepLadder', 'sapling', 'beeHives', 'scareFriend', 'juiceBarrels', 'sapling'],
  26: ['tallGhost', 'ghostStack', 'ghostClock', 'ghostLamp', 'sheetLine', 'ghostStack'],
  27: ['owlColumn', 'heroStatue', 'templeFront', 'oliveTree', 'greekVase', 'owlColumn'],
  28: ['paintRock', 'longNeckCalf', 'stoneTotem', 'cycadTree', 'rexHello', 'stoneTotem'],
  29: ['obelisk', 'camelCalf', 'potPalm', 'falconStatue', 'lotusColumn', 'obelisk'],
  30: ['eagleStandard', 'victoryColumn', 'togaStatue', 'pinePlanter', 'archDoor', 'eagleStandard'],
  31: ['kennelTall', 'izziStatue', 'ballTree', 'boneTower', 'treatJar', 'weavePoles'],
  32: ['scratchPost', 'pixelStatue', 'catnipTall', 'boxTower', 'fishTins', 'boxTower'],
  33: ['rockGiant', 'puppetBooth', 'iceCone', 'towerModel', 'lightPost', 'tramShelter', 'puppetBooth'],
};
for (const z in TALL_TYPES) TALL_TYPES[z].push(`decker${z}-0`, `decker${z}-1`, `decker${z}-0`);
// the sewers and space have their own low obstacles in place of the seaside ones
export const LOW_BY_ZONE = {
  0: ['chips', 'coneSplat', 'deckchair', 'crate', 'chips', 'barrier'],
  1: ['bassDrum', 'deckchair', 'chips', 'crate', 'bassDrum', 'barrier'],
  2: ['pots', 'fishbox', 'bollard', 'pots', 'fishbox', 'crate'],
  3: ['teacup', 'rockHorse', 'teacup', 'rockHorse', 'crate', 'barrier'],
  4: ['sandbags', 'pots', 'sandbags', 'crate', 'bollard', 'barrier'],
  5: ['bucketPies', 'duckRing', 'deckchair', 'bucketPies', 'duckRing', 'barrier'],
  6: ['kegs', 'chestLow', 'ropeAnchor', 'kegs', 'chestLow', 'ropeAnchor'],
  7: ['iceBlock', 'sealNap', 'snowFort', 'iceBlock', 'sealNap', 'snowFort'],
  8: ['rat', 'pipeLow', 'manRat', 'rat', 'cheeseLow', 'pipeLow'],
  9: ['moonRock', 'starCrate', 'blobPet', 'moonRock', 'starCrate', 'blobPet'],
  10: ['gift', 'pudding', 'sledge', 'cracker', 'pudding', 'cracker'],
  11: ['mallow', 'donut', 'jellyLow', 'toffees', 'allsorts', 'battenberg'],
  12: ['snail', 'springLow', 'rdSwirlShell', 'whelk', 'snail', 'rdSwirlShell'],
  13: ['log', 'boulder', 'cheese', 'rdSledge', 'hay', 'boulder'],
  14: ['coasterCar', 'turnstile', 'duckTub', 'coasterCar', 'rdPopTub', 'rdPopTub'],
  15: ['rdClam', 'rdHermit', 'rdStarfish'],
  16: ['rdChocBar', 'truffleBox', 'cocoaMug', 'cookies', 'rdChocBar', 'cocoaMug'],
  17: ['churns', 'rdHayHop', 'milkCrate', 'rdCowBath', 'cheese', 'rdCowBath'],
  18: ['handMirror', 'gemPile', 'glassBricks', 'miniBall', 'gemPile', 'handMirror'],
  19: ['ropeBarrier', 'displayCase', 'dinoEggs', 'noTouch', 'artCrate', 'ropeBarrier'],
  20: ['pillowPile', 'sleepyTeddy', 'slippers', 'nightLight', 'toyBlocks', 'pillowPile'],
  21: ['pxCrate', 'cubeJelly', 'retroTV', 'joystick', 'pxBush', 'cubeJelly'],
  22: ['recordStack', 'boomBox', 'platformShoes', 'floorLights', 'cassette', 'boomBox'],
  23: ['upCone', 'upBoat', 'upTable', 'upBucket', 'upHat', 'upCone'],
  24: ['calfNap', 'leafBasket', 'hoofBoots', 'scarfPile', 'antHill', 'calfNap'],
  25: ['fruitCrate', 'fruitBaskets', 'wheelbarrow', 'wormApple', 'wateringCan', 'fruitCrate'],
  26: ['ghostNap', 'pumpkinPals', 'ghostTea', 'sheetBasket', 'booBooks', 'pumpkinPals'],
  27: ['amphorae', 'laurelPrize', 'lyreScrolls', 'oliveBaskets', 'colDrums', 'amphorae'],
  28: ['eggNest', 'babyTrike', 'boneXylo', 'stewPot', 'shellFossils', 'eggNest'],
  29: ['miniPyramid', 'catStatue', 'scarabChest', 'lotusPond', 'scribeDesk', 'miniPyramid'],
  30: ['helmetPair', 'mosaicFountain', 'grapeBowl', 'shieldStack', 'gooseGuards', 'breadTray'],
  31: ['bigBone', 'dogBowls', 'ballBasket', 'squeakyPile', 'dogBed', 'hurdleBar'],
  32: ['yarnBasket', 'fishBowl', 'catBox', 'cushionPile', 'milkSaucer', 'toyMice'],
  33: ['rockCrate', 'bucketSpade', 'chipCone', 'promChairs', 'donkeyNap', 'chipCone'],
};
