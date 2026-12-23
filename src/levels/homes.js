// Set pieces and board colours for levels 30 to 33: Ancient Rome, Izzi World, Pixel World, Blackpool (see index.js for how a set piece works).
import * as THREE from 'three';
import { laneX } from '../config.js';

const LOW = { needJump: true };
// A mover that comes towards Robyn at `f` times her own speed and is level with her exactly when she has run to `at`, whatever speed she runs at.
// Things that share one `f` keep their order, so a whole procession can be laid out by where Robyn meets each part of it.
const meet = (at, f, anim) => ({ type: 'custom', update(o, dt, t, dist) { o.s = at + (at - dist) * f; o.mesh.position.z = -o.s; if (anim) anim(o, t, dt, dist); } });
const put = (track, name, lane, at, f, anim, ry = 0) => { const o = track.spawnObstacle(name, lane, at, { mover: meet(at, f, anim) }); o.s = at + 40 * f; o.mesh.position.z = -o.s; o.mesh.rotation.y = ry; return o; };

// ---------- Blackpool: the Illuminations parade ----------
// Trams and paddle steamers covered in bulbs come up the boards with marching donkeys between them; each float switches its lights on as it comes.
// Robyn runs up the middle between two floats, hops over the donkeys, goes round a float in the middle, and up between two more.
const lightsOn = (o, t, dt, dist) => {
  const near = o.s - dist < 62, m = o.mesh;
  if (m.children[1]) m.children[1].visible = near || Math.sin(t * 23) > 0.7;
  m.position.y = Math.abs(Math.sin(t * 5 + o.lane)) * 0.05; m.rotation.z = Math.sin(t * 2.6 + o.lane * 2) * 0.018;
};
const march = (o, t) => { o.mesh.position.y = Math.abs(Math.sin(t * 9)) * 0.13; o.mesh.rotation.z = Math.sin(t * 9) * 0.07; };
const parade = {
  name: 'Parade of lights', secs: 5.2, after: 200,
  make(track, { s, rng, v, jumpLen }) {
    const U = Math.max(v * 0.9, 13), F = 0.3, side = rng() < 0.5 ? -1 : 1, rows = [], back = 3.1;
    // up the middle between two trams
    for (const l of [-1, 1]) put(track, l === side ? 'paradeTram' : 'paradeShip', l, s - back, F, lightsOn);
    rows.push({ s, safe: 0 }); track.coinsLine(0, s - 7, s + 1);
    // the donkey band, three abreast: hop over
    for (const l of [-1, 0, 1]) put(track, 'paradeDonkey', l, s + U, F, march);
    rows.push({ s: s + U, safe: 0, ...LOW }); track.coinsArc(0, s + U, jumpLen * 0.9);
    // one float in the middle: either side is clear (shells one side, a pearl the other)
    put(track, 'paradeShip', 0, s + U * 2 - back, F, lightsOn);
    rows.push({ s: s + U * 2, safe: side }); track.coinsLine(side, s + U * 2 - 7, s + U * 2 + 1); track.addCoin(laneX(-side), 0.95, s + U * 2 - 3, true);
    // up the middle again, and the last of the band
    for (const l of [-1, 1]) put(track, l === side ? 'paradeShip' : 'paradeTram', l, s + U * 3 - back, F, lightsOn);
    rows.push({ s: s + U * 3, safe: 0 }); track.coinsLine(0, s + U * 3 - 7, s + U * 3 + 1);
    for (const l of [-1, 0, 1]) put(track, 'paradeDonkey', l, s + U * 4, F, march);
    rows.push({ s: s + U * 4, safe: 0, ...LOW }); track.coinsArc(0, s + U * 4, jumpLen * 0.9); track.addCoin(0, 2.9, s + U * 4, true);
    return { rows, extra: 2 };
  },
};

// ---------- Izzi World: the agility course ----------
// A collie pup shows the way round: over a jump right across the boards, in and out of the weaving poles, over the tyre and the last jump, with a
// winding line of shells behind her. She keeps nine or so metres in front of Robyn, and at the end she hops over the fence.
const smooth01 = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const agility = {
  name: 'Agility star', secs: 5.6, after: 200, withShow: true,
  make(track, { s, safe, rng, v, jumpLen }) {
    const U = Math.max(v * 0.84, 11.5), rows = [], a = safe === 0 ? (rng() < 0.5 ? -1 : 1) : safe, plan = [safe, a, 0, -a, -a, 0], hops = [];
    const bar = (k) => { for (const l of [-1, 0, 1]) track.spawnObstacle('courseJump', l, s + U * k).mesh.rotation.y = 0; hops.push(s + U * k); track.coinsArc(plan[k], s + U * k, jumpLen * 0.9); };
    plan.forEach((l, k) => rows.push({ s: s + U * k, safe: l, needJump: k === 0 || k === 4 || k === 5 }));
    bar(0);
    for (const k of [1, 2, 3]) for (const l of [-1, 0, 1]) if (l !== plan[k]) track.spawnObstacle('weavePoles', l, s + U * k).mesh.rotation.y = 0;
    track.spawnObstacle('courseTyre', plan[4], s + U * 4).mesh.rotation.y = 0; hops.push(s + U * 4); track.coinsArc(plan[4], s + U * 4, jumpLen * 0.9);
    for (const l of [-1, 0, 1]) if (l !== plan[4]) track.spawnObstacle(l ? 'ballBasket' : 'weavePoles', l, s + U * 4);
    bar(5); track.addCoin(laneX(plan[5]), 2.9, s + U * 5 + 0.3, true);
    // the way through, as a smooth line from row to row (the crossing is done in the middle of each gap)
    const wayX = (d) => { const q = (d - s) / U, k = Math.max(0, Math.min(4, Math.floor(q))), u = q - k; return laneX(plan[k] + (plan[k + 1] - plan[k]) * smooth01((u - 0.12) / 0.62)); };
    for (let d = s + U * 0.3; d < s + U * 3.62; d += 1.9) track.addCoin(wayX(d), 0.95, d);
    // the pup
    const end = s + U * 5 + 3, out = a;
    track.spawnObstacle('leadPup', plan[0], s + 6, { mover: { type: 'custom', update(o, dt, t, dist) {
      const lead = 8 + v * 0.16; let d = Math.max(o.d0 ?? (o.d0 = Math.max(s - 22, dist + lead)), dist + lead), x = wayX(d), y = 0;
      if (dist + lead < o.d0) { d = o.d0; }
      for (const h of hops) { const u = (d - h) / (jumpLen * 0.42); if (Math.abs(u) < 1) y = Math.max(y, 1.35 * (1 - u * u)); }
      if (d > end) { const u = Math.min(1, (d - end) / 12); x += out * u * 7.2; y = Math.max(y, Math.sin(Math.min(1, u * 1.25) * Math.PI) * 1.7); }
      const w = t * (9 + v * 0.35); o.x = x; o.s = d; o.mesh.position.set(x, y + (y > 0.05 ? 0 : Math.abs(Math.sin(w)) * 0.16), -d);
      o.mesh.rotation.set(Math.sin(w * 2) * 0.12, -(wayX(d + 1.5) - wayX(d)) * 0.5 - (d > end ? out * 0.6 : 0), 0);
    } } });
    return { rows, extra: 2 };
  },
};

// ---------- Pixel World: mind the paws! ----------
// Big Pixel is playing. Her giant paws reach over the garden wall and pat down on the boards, one side and then the other, and her tail lies right across
// them to be hopped over. Every paw is down well over a second before Robyn gets there, and a line of shells shows the lane it has left free.
const reach = (at, v, x, sd) => ({ type: 'custom', update(o, dt, t, dist) {
  const u = (at - dist) / v, p = smooth01((2.45 - u) / 0.65), pat = u < 1.8 && u > 1.2 ? Math.abs(Math.sin((1.8 - u) / 0.6 * Math.PI * 2)) * 0.22 : 0;
  o.x = x + sd * (1 - p) * 11; o.mesh.position.set(o.x, Math.sin(p * Math.PI) * 1.5 + (p >= 1 ? pat : 0), -o.s); o.mesh.visible = p > 0.01 && dist < at + 2.6;      // (gone once she is past, so that it never blocks the view from behind)
} });
const paws = {
  name: 'Mind the paws!', secs: 4.4, after: 200, withShow: true,
  make(track, { s, safe, rng, v, jumpLen }) {
    const U = Math.max(v * 0.92, 13), a = safe === 0 ? (rng() < 0.5 ? -1 : 1) : safe, rows = [], at = (k) => s + U * k, by = 1.3;      // (by: a paw is nearly two metres deep, so stay in the lane until it is passed)
    const put = (name, l, k, sd) => { const o = track.spawnObstacle(name, l, at(k), { mover: reach(at(k), v, laneX(l), sd) }); o.x = laneX(l) + sd * 11; o.mesh.position.x = o.x; o.mesh.visible = false; o.mesh.rotation.y = sd > 0 ? 0 : Math.PI; };
    const long = (sd, k) => { put('giantPaw', 0, k, sd); put('pawRibbon', sd, k, sd); };      // a paw on the middle lane, its leg across the side one
    const tail = (sd, k) => { for (const l of [-1, 0, 1]) { const o = track.spawnObstacle(l === 0 ? 'giantTail' : l === sd ? 'giantTailEnd' : 'giantTailTip', l, at(k), { mover: { type: 'custom', update(o, dt, t) { o.mesh.position.y = Math.max(0, Math.sin(t * 2.6)) * 0.05; } } }); o.mesh.rotation.y = l < 0 ? Math.PI : 0; } };
    long(-a, 0); rows.push({ s: at(0) + by, safe: a });
    put('giantPaw', -1, 1, -1); put('giantPaw', 1, 1, 1); rows.push({ s: at(1) + by, safe: 0 });
    tail(a, 2); rows.push({ s: at(2), safe: 0, needJump: true });
    long(a, 3); rows.push({ s: at(3) + by, safe: -a });
    tail(-a, 4); rows.push({ s: at(4), safe: -a, needJump: true });
    track.coinsLine(a, at(0) - 8, at(0) + 1); track.coinsLine(0, at(1) - 6, at(1) + 1); track.coinsArc(0, at(2), jumpLen * 0.9); track.coinsLine(-a, at(3) - 6, at(3) + 1); track.coinsArc(-a, at(4), jumpLen * 0.9); track.addCoin(laneX(-a), 2.9, at(4) + 0.3, true);
    return { rows, extra: 2 };
  },
};

// ---------- Ancient Rome: the chariot race ----------
// Geese in chariots of the four teams (red, blue, green, white) wait in front of Robyn, set off when she comes near and trundle along at about a third
// of her speed, so she overtakes them all: weaving past two abreast, hopping the hurdles, and over the line first.
const race = {
  name: 'Chariot race!', secs: 5.5, after: 200,
  make(track, { s, safe, rng, v, jumpLen }) {
    const U = Math.max(v * 0.96, 13), G = 0.34, a = safe === 0 ? (rng() < 0.5 ? -1 : 1) : safe, rows = [], at = (k) => s + U * k + [0, 3, 3, 6.5, 9.5][k], T = ['Red', 'Blue', 'Green', 'White'], by = 4.8; let n = rng() * 4 | 0;
    const car = (l, k, from) => { const p = rng() * 6, o = track.spawnObstacle('raceCar' + T[n++ % 4], l, at(k), { mover: { type: 'custom', update(o, dt, t, dist) {
      const d = at(k) - (at(k) - dist) * G, go = d > from; o.s = go ? d + 1.3 : from + 1.3;
      o.mesh.position.set(o.x, go ? Math.abs(Math.sin(t * 13 + p)) * 0.07 : Math.abs(Math.sin(t * 4 + p)) * 0.03, -o.s); o.mesh.rotation.set(go ? Math.sin(t * 13 + p) * 0.03 : 0, 0, go ? Math.sin(t * 9 + p) * 0.03 : 0); } } }); o.s = from + 1.3; o.mesh.position.z = -o.s; o.mesh.rotation.y = 0; };
    const bars = (k, l) => { for (const q of [-1, 0, 1]) track.spawnObstacle('chariotHurdle', q, at(k)).mesh.rotation.y = 0; rows.push({ s: at(k), safe: l, needJump: true }); track.coinsArc(l, at(k), jumpLen * 0.9); };
    for (const l of [-1, 0, 1]) if (l !== a) car(l, 0, s - 3);
    rows.push({ s: at(0) + by, safe: a }); track.coinsLine(a, at(0) - 7, at(0) + 2);
    bars(1, a);
    for (const l of [-1, 1]) car(l, 2, at(1) + 3);
    rows.push({ s: at(2) + by, safe: 0 }); track.coinsLine(0, at(2) - 5, at(2) + 2);
    for (const l of [0, a]) car(l, 3, at(2) + 4.5);
    rows.push({ s: at(3) + by, safe: -a }); track.coinsLine(-a, at(3) - 5, at(3) + 2);
    bars(4, -a); track.addCoin(laneX(-a), 2.9, at(4) + 0.3, true); const f = track.spawnObstacle('raceFinish', 0, at(4) + 3); f.mesh.rotation.y = 0; f.x = 60;      // (nothing to bump into: it only spans the boards)
    return { rows, extra: 4 };
  },
};

export const HOMES = {
  30: race,
  31: agility,
  32: paws,
  33: parade,
};

// The colours of the boards (DECKS in index.js).
export const HOMES_DECK = {
  30: { grey: 0.9, tint: new THREE.Color(0.8, 1.12, 0.98), seam: 0xc84a34 },     // cool green marble with strips of red
  31: { grey: 0.9, tint: new THREE.Color(0.88, 1.2, 1.66), seam: 0xe8503c },     // painted seaside blue, with collar-red strips
  32: { grey: 0.9, tint: new THREE.Color(1.3, 1.08, 1.75), seam: 0x1fa098 },     // soft lilac boards with teal strips, like Pixel's cushion and collar
  33: { grey: 0.85, tint: 0xccccff, seam: 0xf0508f },     // slate blue boards in the evening light, with rock-pink strips
};
