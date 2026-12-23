// Set pieces and board colours for levels 18 to 23: the Land of Mirrors, the Museum, Dream Time, Pixel Land, Disco Land, the Upside-Down World (see index.js for how a set piece works).
import * as THREE from 'three';
import { JUMP_H, laneX } from '../config.js';

const PI = Math.PI, PAD_BOOST = 1.55;      // (how much further a bounce pad throws than a jump: PAD_BOOST in track.js)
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

// ---------- Dream Time: Bedtime Bounce ----------
// Four little beds with a bounce in them. Each one throws Robyn up over the wardrobes and sets her down on the next, which may be one
// lane over: the shells show the way through the air. The sheep bounce along beside her. (Anyone who runs past a bed is quite safe.)
function bedtimeBounce(tr, { s, safe, rng, v, jt }) {
  const fl = v * jt * PAD_BOOST, g = fl + 1.4, peak = JUMP_H * PAD_BOOST * PAD_BOOST * 0.92, n = 4, rows = [];
  let l = safe;
  for (let i = 0; i < n; i++) {
    const q = s + i * g, next = i === n - 1 ? l : l ? (rng() < 0.75 ? 0 : l) : sideOf(rng), arc = Math.max(6, Math.min(9, Math.round(fl / 2.3)));
    rows.push({ s: q, safe: l });
    prop(tr, 'bounceBed', laneX(l), q); tr.addPad(l, q);
    for (const o of [-1, 0, 1]) if (o !== l && (i + o) % 2 === 0) { const a = tr.spawnObstacle('bounceSheep', o, q - 0.5, { mover: { type: 'custom', update: sheepBounce, p: i } }); a.mesh.rotation.y = 0; }
    // the way through the air
    for (let k = 0; k < arc; k++) { const t = (k + 0.5) / arc, e = Math.min(1, Math.max(0, (t - 0.18) / 0.4)); tr.addCoin(laneX(l) + (laneX(next) - laneX(l)) * e * e * (3 - 2 * e), 0.95 + peak * 4 * t * (1 - t), q - 0.5 + fl * (0.05 + 0.9 * t), k === arc >> 1); }
    if (i < n - 1) for (const o of [-1, 0, 1]) if (o !== l && o !== next && (o || l !== next)) tr.spawnObstacle(rng() < 0.5 ? 'wardrobe' : 'moonLamp', o, q + fl * 0.5);
    l = next;
  }
  return { rows, extra: fl + 2 };
}
function sheepBounce(o, dt, t) { const u = Math.abs(Math.sin(t * 5 + o.mover.p)); o.mesh.position.y = u * 0.55; o.mesh.scale.set(1.06 - u * 0.06, 0.92 + u * 0.1, 1); }

// ---------- Pixel Land: Block Drop ----------
// Big smiling blocks hang in the sky, wobble, and drop into the lanes a second before Robyn gets there: thump, thump. A marked square
// on the boards shows where each will land; the lane with the shells in it stays clear. Then three flat ones come down, to jump over.
const DROPS = ['dropRed', 'dropBlue', 'dropGreen', 'dropPink'];
function drop(tr, name, lane, s, v, late) {
  const o = tr.spawnObstacle(name, lane, s, { mover: { type: 'custom', update: fall, near: v * (0.86 + late), far: v * (1.34 + late), p: s } });
  o.mesh.rotation.y = 0; o.mesh.position.y = 8.5; prop(tr, 'dropMark', laneX(lane), o.s);
}
function fall(o, dt, t, dist) {
  const m = o.mover, d = o.s - dist, u = Math.min(1, Math.max(0, (m.far - d) / (m.far - m.near))), q = Math.max(0, m.near - d) / (m.far - m.near), P = o.mesh.position;
  P.y = 8.5 * (1 - u * u) + (u ? 0 : Math.sin(t * 5 + m.p) * 0.12); P.x = o.x + (u ? 0 : Math.sin(t * 23 + m.p) * 0.04);
  const k = q > 0 && q < 0.7 ? Math.sin(q / 0.7 * PI * 2) * (1 - q / 0.7) * 0.22 : 0;      // (a squash as it lands)
  o.mesh.scale.set(1 + k * 0.5, 1 - k, 1 + k * 0.5);
}
function blockDrop(tr, { s, safe, rng, v, jumpLen }) {
  const g = Math.max(9.8, v * 0.82), n = 4, rows = []; let l = safe, c = Math.floor(rng() * 4);
  for (let i = 0; i < n; i++) {
    const q = s + i * g; if (i || !l) l = l ? 0 : i > 1 ? -rows[i - 2].safe || sideOf(rng) : sideOf(rng);
    let k = 0; for (const o of [-1, 0, 1]) if (o !== l) drop(tr, DROPS[c++ % 4], o, q, v, 0.12 * k++);
    rows.push({ s: q + 0.6, safe: l }); tr.coinsLine(l, q - 2, q + 3, 0.95, 1.7);
  }
  const q = s + n * g + v * 0.12;
  for (const o of [-1, 0, 1]) drop(tr, 'dropBrick', o, q, v, 0.1);
  rows.push({ s: q, safe: l, needJump: true }); tr.coinsArc(l, q + 0.5, jumpLen * 0.9);
  return { rows, extra: 3 };
}

// ---------- Disco Land: Dance-Off ----------
// The boards turn into a dance floor and two lines of dancers strut their stuff with a lane left clear between them. Hop, hop on the beat,
// slide across when the line changes sides, and hop, hop again.
const DANCERS = ['grooveRon', 'grooveBev', 'grooveSid', 'grooveDot'];
const BEAT = PI * 2 * 0.9;
function groove(o, dt, t) {
  const a = t * BEAT + o.mover.p, m = o.mesh;
  m.position.y = Math.abs(Math.sin(a)) * 0.16; m.rotation.z = Math.sin(a) * 0.09; m.rotation.y = Math.sin(a * 0.5) * 0.55;
}
function tiles(o, dt, t) { o.mesh.visible = (Math.floor(t * 1.2) % 2 === 0) === (o.mover.p === 0); }
function danceOff(tr, { s, safe, rng, v, jumpLen }) {
  const g = Math.max(11, v * 0.84), e = safe ? 0 : sideOf(rng), L = [safe, safe, e, e, e], hop = [1, 1, 0, 1, 1], rows = [], low = rng() < 0.5 ? ['cassette', 'boomBox'] : ['boomBox', 'cassette'];
  let c = Math.floor(rng() * 4);
  for (let q = s; q < s + g * 4 + 8; q += 12) for (const p of [0, 1]) prop(tr, 'danceTiles' + p, 0, q, 0, { mover: { type: 'custom', update: tiles, p } }).s = q + 6;
  L.forEach((l, i) => {
    const q = s + i * g;
    for (const o of [-1, 0, 1]) if (o !== l) tr.spawnObstacle(DANCERS[c++ % 4], o, q, { mover: { type: 'custom', update: groove, p: 0 } });
    if (hop[i]) { tr.spawnObstacle(low[i % 2], l, q).mesh.rotation.y = 0; tr.coinsArc(l, q, jumpLen * 0.85); } else tr.coinsLine(l, q - 2, q + 2, 0.95, 2);
    rows.push({ s: q, safe: l, needJump: !!hop[i] });
  });
  return { rows, extra: 3 };
}

// ---------- the Upside-Down World: Up, Up and Away ----------
// Things stand right across all three lanes, but one of them is tied to a bunch of balloons. Run straight at that one: just in time it
// waves goodbye and falls up into the sky, and there are shells where it was. (It is only for show, and can never be run into.)
const AWAY = ['awayCow', 'awayTeddy', 'awayHut'], HEAVY = ['upTree', 'headTeddy', 'upHut', 'upLamp'];
function falls(o, dt, t, dist) {
  const m = o.mover, d = o.s - dist, P = o.mesh.position, u = (m.go - d) / m.v;      // (seconds since it let go)
  if (u < 0) { const w = Math.max(0, 1 + u * 1.5); P.y = w * (0.1 + Math.abs(Math.sin(t * 7)) * 0.16); o.mesh.rotation.z = Math.sin(t * 7) * 0.05 * w; return; }
  P.y = 0.15 + 2.2 * u + 7.5 * u * u; o.mesh.rotation.y = m.r + u * 1.2; o.mesh.rotation.z = Math.sin(u * 4) * 0.12;
}
function upAndAway(tr, { s, safe, rng, v }) {
  const g = Math.max(10.5, v * 0.86), n = 5, rows = []; let l = safe, dir = safe ? -safe : sideOf(rng), c = Math.floor(rng() * 12);
  for (let i = 0; i < n; i++) {
    const q = s + i * g; if (i) { if (Math.abs(l + dir) > 1) dir = -dir; l += dir; }
    for (const o of [-1, 0, 1]) if (o !== l) tr.spawnObstacle(HEAVY[c++ % 4], o, q);
    const a = prop(tr, AWAY[i % 3], laneX(l), q, 0, { mover: { type: 'custom', update: falls, go: v * 1.75, v, r: 0 } }); a.mesh.rotation.y = 0;
    tr.coinsLine(l, q - 2, q + 3, 0.95, 1.7); rows.push({ s: q, safe: l });
  }
  return { rows, extra: 3 };
}

export const WONDERS = {
  23: { name: 'Up, Up and Away', make: upAndAway, secs: 5 },
  22: { name: 'Dance-Off', make: danceOff, secs: 5 },
  21: { name: 'Block Drop', make: blockDrop, secs: 5 },
  20: { name: 'Bedtime Bounce', make: bedtimeBounce, secs: 5 },
  19: { name: 'Dino Dash', make: dinoDash, secs: 5 },
  18: { name: 'Bouncing Rainbow', make: bouncingRainbow, secs: 5 },
};

// The colours of the boards (DECKS in index.js).
const bright = (r, g, b) => new THREE.Color(r, g, b);      // (a tint may be brighter than white: the greyed planks are dark)
export const WONDERS_DECK = {
  23: { tint: bright(0.5, 1.35, 1.35), grey: 0.9, seam: 0xff7048 },
  22: { tint: bright(0.42, 0.34, 0.8), grey: 0.9, seam: 0xff3fa4 },
  21: { tint: bright(1.75, 1.8, 2.0), grey: 0.9, seam: 0x4fc85a },
  20: { tint: bright(1.05, 0.95, 1.85), grey: 1, seam: 0xffb0dc },
  19: { tint: bright(1.2, 0.17, 0.25), grey: 1, seam: 0xe8b040 },      // (a red carpet)
  18: { tint: bright(1.75, 1.75, 2.15), grey: 1, seam: 0xd85fa8 },
};
