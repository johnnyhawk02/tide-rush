// Set pieces and board colours for levels 6 to 11: Smugglers' Cove, Frosty Pier, the Sewers, Space Pier, Christmas Pier, Marshmallow Shore (see index.js for how a set piece works).
import * as THREE from 'three';
import { laneX, clamp, smooth, JUMP_H } from '../config.js';
import { obtain } from '../obstacles.js';

const PI2 = Math.PI * 2, PAD_BOOST = 1.55;      // (PAD_BOOST as in track.js, which cannot be imported from here: it imports this file)

const other = (rng, l) => (l === 0 ? (rng() < 0.5 ? -1 : 1) : 0);
// Shells that slide from one lane to the next between two rows, so the way over is drawn on the boards.
const drift = (track, from, to, s0, s1, n) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; track.addCoin(laneX(from) + (laneX(to) - laneX(from)) * smooth(clamp(t * 1.6 - 0.3, 0, 1)), 0.95, s0 + (s1 - s0) * t); } };

// How long before Robyn gets to a thing, in seconds. The movers below are worked out from this alone, so they are always in place in time, at any speed.
const eta = (o, dist, v) => (o.s - dist) / v;
const step1 = (rng, l) => (l === 0 ? other(rng, 0) : 0);      // the next lane over

export const COAST = {
  // Smugglers' Cove: a ridge of treasure splits the pier in two. One side is a calm line of shells; the other has chests to hop, and pearls.
  6: { name: "Smugglers' hoard", secs: 4.2, make(track, { s, safe, rng, v, jumpLen }) {
    const calm = safe || other(rng, 0), rich = -calm, w0 = s + v * 0.5, n = Math.max(3, Math.round(v * 1.9 / 7.2)), w1 = w0 + n * 7.2;
    for (let i = 0; i < n; i++) track.spawnObstacle('goldWall', 0, w0 + i * 7.2);
    track.coinsLine(calm, s, w1 + 2, 0.95, Math.max(2, v * 0.09));
    const k = 3, gap = (w1 - w0) / k;
    for (let i = 0; i < k; i++) {
      const o = track.spawnObstacle(i === 1 ? 'kegs' : 'chestLow', rich, w0 + gap * (i + 0.35));
      track.coinsArc(rich, o.s, jumpLen * 0.9); track.addCoin(laneX(rich), 3.35, o.s, true);
    }
    return { rows: [{ s, safe: calm }, { s: w1 + 2, safe: calm }], extra: v * 0.1 };
  } },

  // Frosty Pier: penguins on long sledges slide to and fro across the whole pier: hop, hop, hop, to a steady beat.
  7: { name: 'Penguin slide', secs: 4.8, make(track, { s, safe, rng, v, jumpLen }) {
    const rows = [], beat = v * 1.02; let l = safe;
    for (let i = 0; i < 5; i++) {
      const at = s + i * beat, ph = i * PI2 / 2 + rng() * 0.6;
      if (i && i % 2 === 0) l = step1(rng, l);
      const o = track.spawnObstacle('penguinSled', 0, at, { mover: { type: 'custom', update(o, dt, t) {
        const a = t * 1.9 + ph; o.x = Math.sin(a) * 0.6; o.mesh.position.x = o.x; o.mesh.rotation.y = 0; o.mesh.rotation.z = Math.cos(a) * -0.012;
      } } });
      track.coinsArc(l, o.s, jumpLen * 0.9); if (i === 4) track.addCoin(laneX(l), 3.35, o.s, true);
      rows.push({ s: at, safe: l, needJump: true });
    }
    return { rows, extra: v * 0.1 };
  } },

  // The Sewers: ducks on fountains of slime pop up out of the manholes. The shells run past the ones that stay shut.
  8: { name: 'Geyser dash', secs: 4.6, make(track, { s, safe, rng, v }) {
    const rows = [], beat = v * 0.92; let l = safe, from = safe;
    for (let i = 0; i < 5; i++) {
      const at = s + i * beat;
      if (i) { from = l; l = step1(rng, l); }
      const blocked = [-1, 0, 1].filter((x) => x !== l), only = i % 2 && l !== from ? from : null;      // every other time only the lane she has just left
      for (const x of blocked) {
        if (only !== null && x !== only) continue;
        const lid = obtain('manhole'); lid.position.set(laneX(x), 0, -(at - 0.65)); track.group.add(lid); track.decos.push({ s: at - 0.65, mesh: lid });
        const o = track.spawnObstacle('geyser', x, at - 1.4, { mover: { type: 'custom', update(o, dt, t, dist) {
          const k = smooth(clamp((1.25 - eta(o, dist, v)) / 0.55, 0, 1)), m = o.mesh;
          m.visible = k > 0.01; m.rotation.y = 0; m.position.y = -3.0 * (1 - k) + (k > 0.98 ? Math.sin(t * 7 + at) * 0.05 - 0.05 : 0); m.scale.set(1 + Math.sin(t * 9 + at) * 0.03, 1, 1 + Math.cos(t * 9 + at) * 0.03);
        } } });
        o.mesh.visible = false;
      }
      if (i) drift(track, from, l, at - beat + v * 0.14, at + v * 0.1, 6); else track.coinsLine(l, at - v * 0.25, at + v * 0.08, 0.95, v * 0.11);
      rows.push({ s: at, safe: l });
    }
    return { rows, extra: v * 0.1 };
  } },

  // Space Pier: three great moon hops from pad to pad, swinging across to the next lane in mid-air. Short and calm, so it may run under the aliens.
  9: { name: 'Moon hop', secs: 3.7, withShow: true, make(track, { s, safe, rng, v, jt }) {
    const fl = v * jt * PAD_BOOST, peak = JUMP_H * PAD_BOOST * PAD_BOOST * 0.92, hop = fl + v * 0.12, rows = []; let l = safe;
    for (let i = 0; i < 3; i++) {
      const at = s + i * hop, to = i < 2 ? step1(rng, l) : l, n = 8;
      track.addPad(l, at); rows.push({ s: at, safe: l });
      for (const x of [-1, 0, 1]) if (x !== l && (i || x !== safe)) track.spawnObstacle('craterField', x, at - 0.95);
      for (let k = 0; k < n; k++) { const t = 0.06 + 0.88 * (k + 0.5) / n; track.addCoin(laneX(k ? to : l), 0.95 + peak * 4 * t * (1 - t), at - 0.5 + fl * t); }
      track.addCoin(laneX(to), 0.95 + peak + 0.7, at - 0.5 + fl / 2, true);
      l = to;
    }
    return { rows, extra: fl + 3 };
  } },

  // Christmas Pier: the toy soldiers march past on both sides, rocking along to their drums, and Robyn runs down the middle of the parade.
  10: { name: 'Toy soldier parade', secs: 4.4, withShow: true, make(track, { s, rng, v, jumpLen }) {
    const rows = [{ s, safe: 0 }], pace = v * 0.09, ways = 5;
    for (let i = 0; i < ways; i++) for (const x of [-1, 1]) track.spawnObstacle('toyMarcher', x, s + v * (0.5 + i * 0.62), { mover: { type: 'custom', update(o, dt, t, dist) {
      if (eta(o, dist, v) < 1.4) { o.s -= pace * dt; o.mesh.position.z = -o.s; }
      const a = t * 8 + i * 0.4; o.mesh.rotation.y = 0; o.mesh.rotation.z = Math.sin(a) * 0.07; o.mesh.position.y = Math.abs(Math.cos(a)) * 0.12;
    } } });
    track.coinsLine(0, s, s + v * 0.45, 0.95, v * 0.09);
    for (let i = 0; i < 3; i++) {
      const at = s + v * (0.95 + i * 1.02), o = track.spawnObstacle(i === 1 ? 'cracker' : 'gift', 0, at); track.coinsArc(0, o.s, jumpLen * 0.9);
      if (i === 2) track.addCoin(0, 3.35, o.s, true);
      rows.push({ s: at, safe: 0, needJump: true });
    }
    return { rows, extra: v * 0.2 };
  } },

  // Marshmallow Shore: giant ring doughnuts bounce over the railings and roll across the pier, then settle in a lane, wobbling like a coin.
  11: { name: 'Runaway doughnuts', secs: 4.8, make(track, { s, safe, rng, v }) {
    const rows = [], beat = v * 0.95; let l = safe, from = safe;
    for (let i = 0; i < 5; i++) {
      const at = s + i * beat; if (i) { from = l; l = i % 2 || rng() < 0.5 ? step1(rng, l) : l; }
      const free = [-1, 0, 1].filter((x) => x !== l), lanes = i % 2 ? free : [free[(rng() * 2) | 0]];
      for (const x of lanes) {
        const sd = lanes.length > 1 ? (x === lanes[0] ? -1 : 1) : x > 0 ? -1 : x < 0 ? 1 : other(rng, 0), x0 = sd * 7.5, x1 = laneX(x);
        const o = track.spawnObstacle('donutWheel', x, at - 0.9, { mover: { type: 'custom', update(o, dt, t, dist) {
          const e = eta(o, dist, v), q = clamp((1.75 - e) / 1.2, 0, 1), k = 1 - (1 - q) * (1 - q), m = o.mesh;      // rolling to a stop, 0.55 s before she gets there
          o.x = x0 + (x1 - x0) * k; m.position.x = o.x; m.visible = q > 0; const w = clamp((e < 0.55 ? 0.55 - e : 0) * 2, 0, 1);
          m.position.y = o.y + (q < 0.3 ? Math.sin((0.3 - q) / 0.3 * PI2 / 4) * 2.4 : Math.abs(Math.sin((q - 0.3) * 9)) * 0.45 * (1 - q)); m.rotation.y = q < 1 ? 0 : Math.sin(t * 6) * 0.12 * (1 - w); m.rotation.z = (x1 - o.x) / 1.3;
        } } });
        o.mesh.visible = false; o.x = o.mesh.position.x = x0;
      }
      if (i) drift(track, from, l, at - beat + v * 0.14, at + v * 0.1, 6); else track.coinsLine(l, at - v * 0.25, at + v * 0.08, 0.95, v * 0.11);
      rows.push({ s: at, safe: l });
    }
    return { rows, extra: v * 0.1 };
  } },
};

// The colours of the boards (DECKS in index.js). Taking the brown out of the planks leaves them rather dark, so the pale ones are lifted above their own brightness.
const lift = (hex, k) => new THREE.Color(hex).multiplyScalar(k);
export const COAST_DECK = {
  6: { grey: 0.75, tint: lift(0xf0b8a0, 1.4), seam: 0x2fc8b8 },   // old ship's timbers, warm in the lantern light, with sea-green strips, so the gold coins stand out
  7: { grey: 1, tint: lift(0xe0eeff, 1.45), seam: 0x3f7fe0 },     // boards white with frost, blue strips
  8: { grey: 1, tint: lift(0xb8c4d8, 1.3), seam: 0xe8622a },      // wet slate-grey duckboards, orange strips
  9: { grey: 1, tint: lift(0xb0a8f0, 1.15), seam: 0x3fe0ff },     // lilac deck plates, glowing blue strips
  10: { grey: 1, tint: lift(0xb4bce8, 1.25), seam: 0xe0342f },    // boards in blue moonlight, so the red and green trams stand out, with red strips
  11: { grey: 1, tint: lift(0xb4f4d4, 1.6), seam: 0xff6fa8 },     // mint icing, pink strips
};
