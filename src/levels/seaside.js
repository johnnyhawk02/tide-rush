// Set pieces and board colours for levels 0 to 5: Promenade, Grand Pier, Old Harbour, Midnight Funfair, Storm Point, Sandcastle Bay (see index.js for how a set piece works).
import { laneX, smooth, lerp } from '../config.js';

const LANES = [-1, 0, 1];
const others = (l) => LANES.filter((k) => k !== l);
// A trail of shells along the boards from one row to the next, swinging over to the next safe lane in good time.
function trail(track, rows, v, from = 0) {
  const step = Math.max(1.9, v * 0.125);
  for (let i = from; i < rows.length - 1; i++) {
    const a = rows[i], b = rows[i + 1], s0 = a.s + (a.needJump ? 0.36 * v : 1.2), s1 = b.s - (b.needJump ? 0.36 * v : 1.0);
    for (let s = s0; s < s1; s += step) track.addCoin(lerp(laneX(a.safe), laneX(b.safe), smooth((s - s0) / Math.max(1, s1 - s0) * 1.6 - 0.2)), 0.95, s);
  }
}

// The Promenade: giant cornets stand like slalom poles and a ribbon of shells winds between them, with one dropped cone to hop at the end.
function iceCreamDash(track, { s, safe, rng, v, jumpLen }) {
  const D = Math.max(11, v * 1.02), dir = safe || (rng() < 0.5 ? 1 : -1), path = safe ? [safe, 0, -dir, 0] : [0, dir, 0, -dir];
  const rows = path.map((l, i) => ({ s: s + i * D, safe: l })), cones = ['bigConeA', 'bigConeB', 'bigConeC'];
  let c = Math.floor(rng() * 3);
  rows.forEach((r, i) => { for (const l of others(r.safe)) if (i % 2 === 0 ? true : l === rows[i - 1].safe) track.spawnObstacle(cones[c++ % 3], l, r.s); });
  const end = { s: s + 4 * D, safe: path[3], needJump: true }; rows.push(end);
  const o = track.spawnObstacle('coneSplat', end.safe, end.s); track.coinsArc(end.safe, o.s, jumpLen * 0.9);
  trail(track, rows, v);
  return { rows, extra: 2 };
}

// The Grand Pier: the pier band comes marching the other way in two files, and Robyn runs down the middle, over their drums.
function pierParade(track, { s, rng, v, jumpLen }) {
  const st = { on: false }, side = rng() < 0.5 ? -1 : 1, rows = [{ s, safe: 0 }, { s: s + v * 1.3, safe: 0, needJump: true }, { s: s + v * 2.5, safe: 0, needJump: true }, { s: s + v * 3.55, safe: side }];
  const kinds = ['bandTrumpet', 'bandTuba', 'bandCymbal'], n = 5, a = s + 5, b = s + v * 2.6;
  for (let i = 0; i < n; i++) for (const l of [-1, 1]) {
    const beat = i * 0.9 + (l > 0 ? Math.PI / 2 : 0);
    const o = track.spawnObstacle(kinds[i % 3], l, a + (b - a) * (i / (n - 1)), { mover: { type: 'custom', update(q, dt, t, dist) {
      if (!st.on && q.s - dist < 48) st.on = true;
      if (st.on) { q.s -= 2 * dt; q.mesh.position.z = -q.s; }
      q.mesh.position.y = Math.abs(Math.sin(t * 6 + beat)) * 0.14; q.mesh.rotation.z = Math.sin(t * 6 + beat) * 0.07;
    } } });
    o.mesh.rotation.y = 0;
  }
  for (const r of rows.slice(1, 3)) { const o = track.spawnObstacle('bassDrum', 0, r.s); track.coinsArc(0, o.s, jumpLen * 0.9); }
  track.spawnObstacle('photoBoard', 0, rows[3].s); track.coinsLine(side, rows[3].s - 2, rows[3].s + 6);
  trail(track, rows, v);
  return { rows, extra: 5 };
}

// The Old Harbour: a canyon of containers, then a stack down the middle that splits the way in two: an easy lane of shells,
// or a lane with lobster pots to hop and a pearl over each.
function containerCanyon(track, { s, rng, v, jumpLen }) {
  const K = ['containerA', 'containerB', 'containerC'], pitch = Math.max(5.3, v * 0.44), easy = rng() < 0.5 ? -1 : 1;
  let c = Math.floor(rng() * 3);
  for (let i = 0; i < 3; i++) for (const l of [-1, 1]) track.spawnObstacle(K[c++ % 3], l, s + 1 + i * pitch);
  const out = s + 1 + 2 * pitch + 5, mid = s + Math.max(9, v * 0.8), split = out + v * 0.85;
  const o = track.spawnObstacle('fishbox', 0, mid); track.coinsArc(0, o.s, jumpLen * 0.9);
  for (let i = 0; i < 3; i++) track.spawnObstacle(K[c++ % 3], 0, split + i * pitch);
  const end = split + 2 * pitch + 5, rows = [{ s, safe: 0 }, { s: mid, safe: 0, needJump: true }, { s: out, safe: 0 }, { s: split, safe: easy }, { s: end, safe: easy }];
  trail(track, rows, v);
  const hops = v > 20 ? 1 : 2;
  for (let i = 0; i < hops; i++) { const p = track.spawnObstacle('pots', -easy, split + (end - split) * (hops === 1 ? 0.5 : 0.25 + i * 0.5)); track.addCoin(laneX(-easy), 2.7, p.s, true); }
  track.addCoin(laneX(-easy), 0.95, split - 3); track.addCoin(laneX(-easy), 0.95, split - 5);
  return { rows, extra: 3 };
}

// The Midnight Funfair: three bounce pads in a chain, up and over teacups and rocking horses, with the big gallopers prancing alongside.
function carouselBounce(track, { s, safe, rng, v, jt }) {
  const fl = v * jt * 1.55, D = fl + Math.max(12.6, v * 0.55), dir = safe || (rng() < 0.5 ? 1 : -1), path = [safe, safe ? 0 : dir, safe ? -dir : 0], rows = [], G = ['gallopA', 'gallopB', 'gallopC'];
  path.forEach((l, i) => {
    const p = s + i * D, peak = 2.0 * 1.55 * 1.55 * 0.92, top = p - 0.5 + fl / 2;
    track.addPad(l, p); track.coinsArc(l, top, fl * 0.86, 0, peak, 8); track.addCoin(laneX(l), 0.95 + peak, top, true);
    rows.push({ s: p, safe: l }, { s: top, safe: l, needJump: true });
    LANES.forEach((k, j) => track.spawnObstacle((i + j) % 2 ? 'teacup' : 'rockHorse', k, top - 0.7));
    const far = others(l).filter((k) => i === 2 || k !== path[i + 1]);
    far.forEach((k) => track.spawnObstacle(G[(i + k + 3) % 3], k, p + 0.5, { mover: { type: 'custom', update(q, dt, t) { q.mesh.rotation.y = 0; q.mesh.position.y = 0; q.mesh.rotation.x = Math.sin(t * 5 + i + k) * 0.05; } } }));
  });
  for (let i = 0; i < 2; i++) for (let q = 0; q < 3; q++) track.addCoin(lerp(laneX(path[i]), laneX(path[i + 1]), smooth(q / 2)), 0.95, s + i * D + fl + v * 0.1 + q * v * 0.14);
  return { rows, extra: fl * 0.5 + 4 };
}

// Storm Point: breakers that have come over the rail roll up the boards one after another, right across. Hop each one, and dodge the rocks between.
function waveHop(track, { s, safe, rng, v, jumpLen }) {
  const D = Math.max(12, v * 0.92), U = 3.2, R = 34, shift = (R * U) / (v + U), dir = safe || (rng() < 0.5 ? 1 : -1), b = safe ? 0 : dir, c = safe ? -dir : 0;
  const rows = [{ s, safe, needJump: true }, { s: s + D, safe: b }, { s: s + 2 * D, safe: b, needJump: true }, { s: s + 3 * D, safe: c }, { s: s + 4 * D, safe: c, needJump: true }];
  rows.forEach((r, i) => {
    if (r.needJump) {
      const at = r.s + shift - 0.75;      // (it starts a little further on, and meets her here)
      for (const l of LANES) { const o = track.spawnObstacle('breaker', l, at, { mover: { type: 'roll', v: U, on: false, range: R, run: true } }); o.mesh.rotation.y = 0; }
      track.coinsArc(r.safe, r.s, jumpLen * 0.9);
    } else for (const l of others(r.safe)) track.spawnObstacle((i + l) % 2 ? 'puffinRock' : 'buoyBig', l, r.s);
  });
  trail(track, rows, v);
  return { rows, extra: 3 };
}

// Sandcastle Bay: a sandcastle big enough to run through. In at the gate, over the wall, round the keep, between the towers and out over the far wall.
function stormTheCastle(track, { s, rng, v, jumpLen }) {
  const D = Math.max(10.5, v * 0.88), side = rng() < 0.5 ? -1 : 1, rows = [{ s, safe: 0 }, { s: s + D, safe: 0, needJump: true }, { s: s + 2 * D, safe: side }, { s: s + 3 * D, safe: 0 }, { s: s + 4 * D, safe: 0, needJump: true }];
  const gate = (at) => { for (const l of [-1, 1]) track.spawnObstacle('sandGate', l, at); };
  const wall = (r) => { for (const l of LANES) track.spawnObstacle('sandWall', l, r.s).mesh.rotation.y = 0; track.coinsArc(r.safe, r.s + 0.45, jumpLen * 0.9); };
  gate(s); wall(rows[1]); track.spawnObstacle('castleOb', 0, rows[2].s); track.spawnObstacle('castleOb', -side, rows[2].s + 1.5); gate(rows[3].s); wall(rows[4]);
  track.addCoin(0, 3.0, rows[4].s + 0.45, true);
  trail(track, rows, v);
  return { rows, extra: 3 };
}

export const SEASIDE = {
  0: { name: 'Ice-cream dash', make: iceCreamDash, secs: 4.7, after: 110 },
  1: { name: 'Pier parade', make: pierParade, secs: 4.4 },
  2: { name: 'Container canyon', make: containerCanyon, secs: 4.6 },
  3: { name: 'Carousel bounce', make: carouselBounce, secs: 5.3 },
  4: { name: 'Wave hop', make: waveHop, secs: 4.6 },
  5: { name: 'Storm the sandcastle', make: stormTheCastle, secs: 4.4 },
};

// The colours of the boards (DECKS in index.js).
export const SEASIDE_DECK = {
  1: { tint: 0xb4dcf4, grey: 0.9, seam: 0xe0303c },      // sea-washed pale blue boards, red lines
  2: { tint: 0xb8c4d8, grey: 0.92, seam: 0xf2703a },      // old blue-grey timber, rust-orange lines
  3: { tint: 0xc8b4f0, grey: 0.9, seam: 0xff4fa0 },      // violet boards, hot pink lines
  4: { tint: 0x9fbccc, grey: 0.9, seam: 0xffb02a },       // wet slate-grey boards, amber lines
  5: { tint: 0xfff0dc, grey: 0.45, seam: 0x12a8b8 },      // bleached driftwood, lagoon-blue lines
};
