// Set pieces and board colours for levels 12 to 17: Spiral Bay, Sky-High Mountain, Rollercoaster World, the Glass Tunnel, Chocolate Coast, Moo Town (see index.js for how a set piece works).
import * as THREE from 'three';
import { LANE_W, laneX, lerp, smooth, clamp } from '../config.js';

const LANES = [-1, 0, 1];
const others = (lane) => LANES.filter((l) => l !== lane);
// A sight that is part of the show but can never be bumped into: its place for collisions is off the boards, and it is drawn where its mover puts it.
function showpiece(track, name, x, y, s, update) {
  const o = track.spawnObstacle(name, 0, s, { mover: { type: 'custom', update } });
  o.x = 99; o.mesh.rotation.y = 0; o.mesh.position.set(x, y, -o.s);
  return o;
}
// A zigzag of safe lanes, n rows long, that starts beside (or in) the lane she arrives in and always moves.
function zigzag(safe, n, rng) {
  const out = [safe]; let dir = rng() < 0.5 ? 1 : -1;
  while (out.length < n) { const l = out[out.length - 1]; if (l + dir > 1 || l + dir < -1) dir = -dir; out.push(l + dir); }
  return out;
}

// ---------- the Glass Tunnel ----------
// A sea turtle glides up the tunnel just ahead of Robyn, trailing shells, and picks the way between the jellyfish; at the end she loops up to the roof and lets Robyn by.
const followTurtle = {
  name: 'Follow the turtle', secs: 5,
  make(track, { s, safe, rng, v }) {
    const gap = Math.max(11.5, v * 0.82), path = zigzag(safe, 5, rng), rows = path.map((l, i) => ({ s: s + i * gap, safe: l, needJump: false }));
    const xAt = (q) => { let x = laneX(path[0]); for (let i = 1; i < rows.length; i++) x = lerp(x, laneX(path[i]), smooth(clamp((q - rows[i - 1].s - gap * 0.12) / (gap * 0.42), 0, 1))); return x; };
    const jellies = rows.flatMap((r, i) => others(r.safe).map((l, k) => track.spawnObstacle((i + k) % 2 ? 'rdJellyPink' : 'rdJelly', l, r.s)));
    const end = rows[4].s;
    for (let q = s - gap * 0.5; q < end + 5; q += 1.9) track.addCoin(xAt(q), 0.95, q);
    let up = 0;
    showpiece(track, 'rdTurtle', laneX(safe), 1.5, s - 4, (o, dt, t, dist) => {
      const lead = 8.5 + v * 0.16, m = o.mesh; let q = Math.max(o.s, dist + lead);
      if (q > end + 2) { up = Math.min(1, up + dt * 1.5); q = Math.max(o.s, Math.min(q, end + 9)); if (dist > end + 9) q = o.s; }
      const x = xAt(q), dx = xAt(q + 1.2) - x; o.s = q;
      m.position.set(x, lerp(1.35, 4.7, smooth(up)) + Math.sin(t * 3) * 0.12, -q);
      m.rotation.set(0.22 + (up > 0 && up < 1 ? smooth(up) * PI2 : 0), -dx * 0.5, -dx * 0.55);
      for (const j of jellies) if (!j.flung && !j.zap) j.mesh.position.y = (Math.sin(t * 2.1 + j.s) * 0.5 + 0.5) * 0.5;
      for (const w of m.children) if (w.userData.wing) w.rotation.z = w.userData.wing * (Math.sin(t * 5.5) * 0.5 + 0.05);
    });
    return { rows, extra: 4 };
  },
};
const PI2 = Math.PI * 2;

// ---------- Chocolate Coast ----------
// The chocolate works: stamping presses thump down in two lanes out of three, and between one bank of presses and the next there is a bar of chocolate to hop.
const chocWorks = {
  name: 'Chocolate works', secs: 5,
  make(track, { s, safe, rng, v, jumpLen }) {
    const gap = Math.max(11, v * 0.8), z = zigzag(safe, 3, rng), rows = [], heads = [];
    for (let i = 0; i < 5; i++) {
      const at = s + i * gap, lane = z[i >> 1], jump = i % 2 === 1;
      rows.push({ s: at, safe: lane, needJump: jump });
      if (jump) { for (const l of LANES) track.spawnObstacle('rdChocBlock', l, at).mesh.rotation.y = 0; track.coinsArc(lane, at + 0.35, jumpLen * 0.9); }
      else {
        others(lane).forEach((l, k) => { const o = track.spawnObstacle('rdPress', l, at); o.mesh.rotation.y = 0; heads.push({ o, l, p: i * 0.35 + k * 0.5 }); });
        track.coinsLine(lane, at - 3.4, at + 3.4);
      }
    }
    // the stamping heads: up slowly, a wait, and thump
    for (const h of heads) h.m = showpiece(track, 'rdStamp', laneX(h.l), 1.6, h.o.s - 0.45, (o, dt, t) => {
      const u = (t * 0.95 + h.p) % 1, y = u < 0.12 ? 1 - (u / 0.12) ** 2 : u < 0.3 ? 0 : u < 0.75 ? smooth((u - 0.3) / 0.45) : 1;
      o.mesh.position.set(laneX(h.l), 0.42 + y * 1.25, -h.o.s); o.mesh.scale.set(1 + (1 - y) * 0.05, 1 - (u > 0.1 && u < 0.2 ? 0.14 : 0), 1 + (1 - y) * 0.05);
      o.mesh.visible = h.o.mesh.visible && !h.o.flung && !h.o.zap;
    });
    return { rows, extra: 2 };
  },
};

// ---------- Moo Town ----------
// The town parade marches down both outside lanes, band and all; Robyn runs up the middle of it, hopping the bales of hay.
const mooParade = {
  name: 'Moo Town parade', secs: 5,
  make(track, { s, v, jumpLen }) {
    const gap = Math.max(17.5, v * 0.92), rows = [0, 1, 2, 3].map((i) => ({ s: s + i * gap, safe: 0, needJump: i > 0 }));
    track.coinsLine(0, s - 3, s + gap - jumpLen * 0.5 - 2, 0.95, 2);
    for (const r of rows.slice(1)) { track.spawnObstacle('rdHayHop', 0, r.s).mesh.rotation.y = 0; track.coinsArc(0, r.s + 0.45, jumpLen * 0.9); }
    const from = s + 7 + v * 0.35, to = rows[3].s + 9, n = clamp(Math.round((to - from) / 6), 5, 7), step = (to - from) / (n - 1);
    for (const l of [-1, 1]) for (let i = 0; i < n; i++) {
      const o = track.spawnObstacle('rdMarch' + (i === 0 ? 0 : 1 + ((i + (l > 0 ? 1 : 0)) % 3)), l, from + i * step, { mover: { type: 'custom', update: (q, dt, t, dist) => {
        if (q.s - dist < 34) q.s -= 3.4 * dt;
        const u = t * 8.4;      // (everybody in step)
        q.mesh.position.set(q.x, Math.abs(Math.sin(u)) * 0.16, -q.s); q.mesh.rotation.set(0, 0, Math.sin(u) * 0.09);
      } } });
      o.x = laneX(l) * 1.04;
    }
    rows.push({ s: to - 1, safe: 0, needJump: false });      // stay in the middle until the last of the band has gone by
    return { rows, extra: 3 };
  },
};

// ---------- Spiral Bay ----------
// The shells wind along the pier like a corkscrew: low by one rail, up and over the middle in a jump, and low by the other rail, between giant lollipops that all spin the same way.
const corkscrew = {
  name: 'Corkscrew!', secs: 5,
  make(track, { s, safe, rng, v, jumpLen }) {
    const gap = Math.max(11.5, v * 0.84), path = zigzag(safe, 5, rng), rows = path.map((l, i) => ({ s: s + i * gap, safe: l, needJump: l === 0 && i > 0 })), tops = [];
    rows.forEach((r, i) => {
      for (const l of others(r.safe)) { const o = track.spawnObstacle('rdLolly', l, r.s); o.mesh.rotation.y = 0; tops.push({ o, l, k: (i + (l > 0 ? 1 : 0)) % 2 }); }
      if (r.needJump) { track.spawnObstacle(rng() < 0.5 ? 'springLow' : 'rdSwirlShell', 0, r.s).mesh.rotation.y = 0; track.coinsArc(0, r.s + 0.4, jumpLen * 0.9); }
    });
    // the shells between the jumps slide from lane to lane
    const xAt = (q) => { let x = laneX(path[0]); for (let i = 1; i < rows.length; i++) x = lerp(x, laneX(path[i]), smooth(clamp((q - rows[i - 1].s - gap * 0.1) / (gap * 0.45), 0, 1))); return x; };
    for (let q = s - gap * 0.4; q < rows[4].s + 4; q += 1.9) if (!rows.some((r) => r.needJump && Math.abs(q - r.s - 0.4) < jumpLen * 0.5 + 0.7)) track.addCoin(xAt(q), 0.95, q);
    for (const h of tops) showpiece(track, h.k ? 'rdLollyTopB' : 'rdLollyTopA', laneX(h.l), 2.3, h.o.s, (o, dt, t) => {
      const m = h.o.mesh; o.mesh.visible = m.visible && !h.o.flung && !h.o.zap; o.mesh.position.set(m.position.x, 2.3, -h.o.s + 0.04); o.mesh.rotation.set(0, 0, t * 2.6 + h.o.s * 0.2);
    });
    return { rows, extra: 3 };
  },
};

// ---------- Sky-High Mountain ----------
// The yetis have been at it again: giant snowballs come bowling down the hill two at a time, and the way between them keeps moving. At the end stand the yetis, waving.
const snowballs = {
  name: 'Snowball alley!', secs: 5,
  make(track, { s, safe, rng, v }) {
    const k = 4.5 / v, RANGE = 32, gap = Math.max(15, v * 0.88), path = zigzag(safe, 5, rng), rows = path.map((l, i) => ({ s: s + i * gap, safe: l, needJump: false }));
    rows.forEach((r, i) => {
      for (const l of others(r.safe)) {
        if (i === 4) { track.spawnObstacle('rdYeti', l, r.s).mesh.rotation.y = 0; continue; }
        // where it is depends only on how far she has come, so it always meets her at the same place, just before the row, however fast she runs
        const meet = r.s - 1.6 + (l > 0 ? 0.8 : 0), at = (dist) => meet + Math.min(RANGE, meet - dist) * k;
        track.spawnObstacle('rdSnowball', l, at(-1e9), { mover: { type: 'custom', update: (o, dt, t, dist) => {
          if (o.flung || o.zap) return;
          const was = o.s; o.s = at(dist); const m = o.mesh; m.position.set(o.x, o.h / 2 + Math.abs(Math.sin(o.s * 1.3 + l)) * 0.12, -o.s); m.rotation.x += (was - o.s) / 0.93;
        } } });
      }
      track.coinsLine(r.safe, r.s - gap * 0.22, r.s + gap * 0.26, 0.95, 1.9);
    });
    return { rows, extra: 3 };
  },
};

// ---------- Rollercoaster World ----------
// Robyn's own rollercoaster: three springboards in a row throw her over three great humps of shells, one after another, while a train full of people rides the same humps in the next lane.
const bigDipper = {
  name: 'Big Dipper!', secs: 5,
  make(track, { s, safe, rng, v, jt }) {
    const fl = v * jt * 1.55, rest = Math.max(4.5, v * 0.34), peak = 2 * 1.55 * 1.55 * 0.92, pads = [0, 1, 2].map((i) => s + i * (fl + rest)), rows = [];
    const tall = ['rdBigDuck', 'rdCups', 'ticketBooth', 'striker'], side = safe === 0 ? (rng() < 0.5 ? -1 : 1) : 0, k = Math.floor(rng() * 4);
    pads.forEach((q, i) => {
      track.addPad(safe, q);
      track.coinsArc(safe, q - 0.5 + fl / 2, fl * 0.9, 0, peak, 2 * clamp(Math.round(fl / 4.4), 3, 6)); track.addCoin(laneX(safe), 0.95 + peak, q - 0.5 + fl / 2, true);
      const mid = q + fl * 0.5; rows.push({ s: q, safe, needJump: false }, { s: mid, safe, needJump: i === 0 });
      if (i === 0) track.spawnObstacle('coasterCar', safe, mid).mesh.rotation.y = 0;      // the first hump goes over a parked car (a plain jump clears it too)
      others(safe).forEach((l, j) => { if (l === side) track.spawnObstacle('duckTub', l, mid); else track.spawnObstacle(tall[(k + i + j) % 4], l, mid); });
    });
    const end = pads[2] + fl, hump = (q) => { for (const p of pads) if (q > p && q < p + fl) { const u = (q - p) / fl; return 4 * u * (1 - u) * peak; } return 0; };
    ['rdTrainC', 'rdTrainB', 'rdTrainA'].forEach((name, i) => showpiece(track, name, laneX(side), 0, s - 2 + i * 1.75, (o, dt, t, dist) => {
      const q = Math.min(end + 26, Math.max(s - 2, dist + 7 + v * 0.1)) + i * 1.75; if (dist < end + 30) o.s = q;
      const y = hump(o.s), sl = (hump(o.s + 0.6) - hump(o.s - 0.6)) / 1.2;
      o.mesh.position.set(laneX(side), y, -o.s); o.mesh.rotation.set(Math.atan(sl), Math.PI, 0);
    }));
    return { rows, extra: fl * 0.5 + 4 };
  },
};

export const RIDES = {
  14: bigDipper,
  13: snowballs,
  12: corkscrew,
  17: mooParade,
  15: followTurtle,
  16: chocWorks,
};

// The colours of the boards (DECKS in index.js). The picture of the planks is mid-brown, so pale boards need a tint brighter than white.
const glow = (hex, k) => new THREE.Color(hex).multiplyScalar(k);
export const RIDES_DECK = {
  14: { tint: glow(0x8cb8f4, 1.75), grey: 0.9, seam: 0xffffff },
  13: { tint: glow(0xd8c4ae, 1.45), grey: 0.8, seam: 0xe0402f },
  12: { tint: glow(0xcdb6ff, 1.9), grey: 0.9, seam: 0xff4fa8 },
  17: { tint: glow(0xee9c84, 1.4), grey: 0.75, seam: 0xfff3dc },
  15: { tint: glow(0xa8e0ea, 1.7), grey: 0.9, seam: 0xff8a7a },
  16: { tint: glow(0xffbccb, 1.9), grey: 0.9, seam: 0x6a3a2a },
};
