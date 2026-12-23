// Set pieces and board colours for levels 18 to 23: the Land of Mirrors, the Museum, Dream Time, Pixel Land, Disco Land, the Upside-Down World (see index.js for how a set piece works).
import * as THREE from 'three';
import { laneX } from '../config.js';

const PI = Math.PI;
// Something that is only there to be looked at (its def is a few centimetres high, so it can never be run into): placed at x, s and turned by ry.
function prop(tr, name, x, s, ry = 0, extra) {
  const o = tr.spawnObstacle(name, 0, s, extra);
  o.x = x; o.s = s; o.mesh.position.set(x, o.y, -s); o.mesh.rotation.y = ry;
  return o;
}
const sideOf = (rng) => (rng() < 0.5 ? -1 : 1);

// ---------- the Land of Mirrors: Bouncing Rainbow ----------
// A ray of light bounces from looking-glass to looking-glass, wall to wall across the pier, and Robyn runs along it. Both sides of
// every row are the same, as they should be here. At the end a prism splits the light in two, and either half is a good way to go.
function ray(tr, x0, s0, x1, s1) {
  const L = Math.hypot(x1 - x0, s1 - s0), o = prop(tr, 'lightRay', x0, s0, Math.atan2(x0 - x1, s1 - s0));
  o.mesh.position.y = 0.035; o.mesh.scale.z = L; o.s = Math.max(s0, s1);      // (kept until its far end has gone by)
}
function bouncingRainbow(tr, { s, safe, rng, v }) {
  const e = safe || sideOf(rng), g = Math.max(9.5, v * 0.82), W = 3.75, lanes = [e, 0, -e, 0], S = lanes.map((_, i) => s + i * g);
  const rows = lanes.map((l, i) => ({ s: S[i], safe: l }));
  const tall = rng() < 0.5 ? ['prismTower', 'mirrorPillar'] : ['mirrorPillar', 'prismTower'];
  ray(tr, laneX(safe) * 0.5, s - g * 0.55, e * W, S[0]); ray(tr, e * W, S[0], -e * W, S[2]);
  const sp = S[3] + g, end = sp + Math.max(11, v * 0.6);
  ray(tr, -e * W, S[2], 0, S[3] - g * 0.02); ray(tr, 0, S[3] - g * 0.02, 0, sp);
  for (const i of [0, 2]) prop(tr, 'rayMirror', lanes[i] * W, S[i], lanes[i] > 0 ? PI : 0);
  lanes.forEach((l, i) => {
    for (const q of [-1, 0, 1]) if (q !== l) tr.spawnObstacle(tall[l ? 0 : 1], q, S[i]);
    tr.coinsLine(l, S[i] - 1.8, S[i] + 2, 0.95, 1.9);
  });
  // the prism, and the two halves of the light
  tr.spawnObstacle('prismBlock', 0, sp).mesh.rotation.y = 0;
  for (const q of [-1, 1]) { ray(tr, q * 0.5, sp + 0.7, laneX(q), sp + 3.4); ray(tr, laneX(q), sp + 3.4, laneX(q), end); tr.coinsLine(q, sp - 2, end - 2, 0.95, 1.9); tr.addCoin(laneX(q), 1.05, end, true); }
  rows.push({ s: sp, safe: sideOf(rng) });
  return { rows, extra: end - sp };
}

// ---------- the Museum: Dino Dash ----------
// The skeleton of a very big, very friendly dinosaur lies along the pier. Robyn hops over its bottom teeth, in at the mouth, and
// runs right through it with the ribs going by overhead, jumping the old bones on the floor in an even rhythm.
function dinoDash(tr, { s, safe, rng, v, jt, jumpLen }) {
  const g = v * (jt + 0.42), n = 4, rows = [], low = (name, q) => { for (const l of [-1, 0, 1]) tr.spawnObstacle(name, l, q).mesh.rotation.y = 0; };
  prop(tr, 'dinoHead', 0, s + 0.4).s = s + 6;
  low('dinoTeeth', s);
  rows.push({ s, safe, needJump: true }); tr.coinsArc(safe, s + 0.4, jumpLen * 0.9);
  for (let i = 1; i < n; i++) {
    const q = s + i * g, prize = safe === 0 ? sideOf(rng) : 0;
    low('dinoBone', q); rows.push({ s: q, safe, needJump: true });
    tr.coinsArc(safe, q + 0.35, jumpLen * 0.9); tr.addCoin(laneX(prize), 2.7, q + 0.35, true);
  }
  // the ribs, evenly spaced from its shoulders to its tail, all threaded on one backbone
  const m = 9, s0 = s + g * 0.42, s1 = s + (n - 1) * g + g * 0.6, d = (s1 - s0) / (m - 1);
  for (let i = 0; i < m; i++) {
    const k = 1 - 0.16 * Math.max(0, i / (m - 1) - 0.4) / 0.6; prop(tr, 'dinoRib', 0, s0 + i * d).mesh.scale.y = k;
    const bone = prop(tr, 'dinoSpine', 0, s0 + (i - 1) * d); bone.mesh.scale.z = d; bone.mesh.scale.y = k; bone.s += d;
  }
  return { rows, extra: g * 0.5 };
}

export const WONDERS = {
  19: { name: 'Dino Dash', make: dinoDash, secs: 5 },
  18: { name: 'Bouncing Rainbow', make: bouncingRainbow, secs: 5 },
};

// The colours of the boards (DECKS in index.js).
const bright = (r, g, b) => new THREE.Color(r, g, b);      // (a tint may be brighter than white: the greyed planks are dark)
export const WONDERS_DECK = {
  19: { tint: bright(1.2, 0.17, 0.25), grey: 1, seam: 0xe8b040 },      // (a red carpet)
  18: { tint: bright(1.75, 1.75, 2.15), grey: 1, seam: 0xd85fa8 },
};
