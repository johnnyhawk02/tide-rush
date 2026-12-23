// Set pieces and board colours for levels 24 to 29: Giraffe World, Orchard Land, the Friendly Ghost World, Ancient Greece, Ancient Time, Ancient Egypt (see index.js for how a set piece works).
import { Color } from 'three';
import { LANE_W, laneX, CHUNK, JUMP_H, PLAT_H, clamp } from '../config.js';
import { obtain } from '../obstacles.js';

const PI = Math.PI, LANES = [-1, 0, 1];
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const pickOne = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];
const step = (rng, l) => (l ? 0 : rng() < 0.5 ? -1 : 1);      // the next lane along from l
// An obstacle standing square on: its middle is at sm, and it keeps the way it faces.
const put = (track, name, lane, sm, extra) => { const o = track.spawnObstacle(name, lane, sm, extra); o.s = sm; o.mesh.position.z = -sm; o.mesh.rotation.y = 0; return o; };
// Something only to look at: it is cleared away with the rest but nobody can bump into it.
const show = (track, name, x, y, s, ry = 0, k = 1) => { const m = obtain(name); m.position.set(x, y, -s); m.rotation.y = ry; m.scale.setScalar(k); track.group.add(m); track.decos.push({ s, mesh: m }); return m; };
// Moves things that are only to look at: fn(t, dt, dist) runs every frame until it is well behind.
const direct = (track, s, fn) => { const o = put(track, 'stageHand', 0, s, { mover: { type: 'custom', update: (q, dt, t, dist) => fn(t, dt, dist) } }); o.x = 99; o.mesh.visible = false; return o; };
// Tells the high camera view about something big over the boards from s0 to s1, between the heights lo and hi (the scenery's own survey
// only knows about scenery). Called again and again until the stretch of scenery there has been built.
const noteOverhead = (track, s0, s1, lo, hi) => {
  let all = true;
  for (let m = Math.floor(s0); m <= s1; m++) {
    const c = track.chunks.get(Math.floor(m / CHUNK)); if (!c) { all = false; continue; }
    const rows = c.over.rows, k = m - Math.floor(m / CHUNK) * CHUNK - c.over.from, r = rows[k];
    if (k < 0 || k >= rows.length || (r && r.noted)) continue;
    const n = r ? [Math.min(lo, r[0]), Math.max(hi, r[r.length - 1])] : [lo, hi]; n.noted = true; rows[k] = n;
  }
  return all;
};

// ---------- 24 Giraffe World: run between the legs of three enormous giraffes in wellies, each one over the next lane along ----------
const underGiraffes = (track, { s, safe, rng, v }) => {
  const rows = [], L = 5.6; let p = safe, at = s;
  for (let g = 0; g < 3; g++) {
    if (g) { p = step(rng, p); at += L + Math.max(9, v * 0.95); }
    const leg = ['giantLegA', 'giantLegB', 'giantLegC'][(g + (s | 0)) % 3], cx = laneX(p), z0 = at, zc = at + L / 2;
    for (const z of [z0, z0 + L]) for (const sd of [-1, 1]) {
      if (Math.abs(p + sd) <= 1) put(track, leg, p + sd, z);
      else show(track, leg, cx + sd * 3.9, -1.2, z);      // this one stands in the water, the other side of the rail
    }
    // (she stands with her feet a lane apart, so she is wide across the hips)
    show(track, 'giantGiraffe', cx, -0.6, zc);
    const neck = show(track, 'giantNeck', cx, 10.4, zc - 3.4), side = p || (g % 2 ? 1 : -1); neck.scale.x = -side;
    let noted = false;
    direct(track, zc, (t) => { neck.rotation.z = Math.sin(t * 1.3 + g) * 0.06; neck.rotation.x = Math.sin(t * 0.9 + g * 2) * 0.05; if (!noted) noted = noteOverhead(track, zc - 9, zc + 6, 7, 18); });
    track.coinsLine(p, at - 3, at + L + 1.5, 0.95, 1.7);
    rows.push({ s: z0, safe: p }, { s: z0 + L, safe: p });
  }
  // and a calf having a nap to hop over on the way out
  const e = at + L + Math.max(8, v * 0.85); put(track, 'calfNap', p, e); track.coinsArc(p, e, v * 0.5); rows.push({ s: e, safe: p, needJump: true });
  return { rows, extra: 2 };
};

// ---------- 25 Orchard Land: scrumping. Bounce from pad to pad up among the boughs, while a tipped-up cart sends apples down the far lane ----------
const scrumping = (track, { s, safe, rng, v, jt, zone }) => {
  const rows = [], fl = v * jt * 1.55, peak = JUMP_H * 1.55 * 1.55 * 0.92, gap = fl + v * 0.24;
  const a = safe, q = safe || (rng() < 0.5 ? -1 : 1), far = -q;      // she goes to and fro between the middle lane and lane q; the apples have the lane on the other side
  let p = a, at = s;
  for (let k = 0; k < 3; k++) {
    track.addPad(p, at);
    const next = p === 0 ? q : 0, mid = at - 0.5 + fl / 2;
    // up in one lane and down in the next: the shells lean across at the top
    const n = 2 * clamp(Math.round(fl / 4.4), 3, 6);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; track.addCoin(laneX(p) + (laneX(next) - laneX(p)) * smooth((t - 0.3) / 0.35), 0.95 + peak * 4 * t * (1 - t), at - 0.5 + fl * (0.05 + 0.9 * t)); }
    if (k < 2) track.addCoin((laneX(p) + laneX(next)) / 2, 0.95 + peak + 0.1, mid + v * 0.02, true);
    const side = k % 2 ? -1 : 1, tree = show(track, 'orchBough', side * 7.6, 0, mid, side > 0 ? PI : 0); void tree;
    let noted = false; direct(track, mid, () => { if (!noted) noted = noteOverhead(track, mid - 2, mid + 2, 7.4, 11.5); });
    rows.push({ s: at, safe: p });
    // where she took off from is full by the time she lands
    if (k < 2) put(track, k ? 'fruitCrate' : 'wheelbarrow', p, at + gap);
    p = next; at += gap;
  }
  rows.push({ s: at, safe: p });
  track.coinsLine(p, at - 1, at + v * 0.4, 0.95, 1.8);
  // the apples: a stream of them down the far lane, and the cart they came from
  for (let k = 0; k < 6; k++) put(track, 'rollApple', far, s + v * 0.5 + (at - s) * k / 6, { mover: { type: 'roll', v: 4.5, on: false, range: 46 } });
  // (her lane stays the safe one until the cart is behind her, so whatever comes next can't send her into the side of it)
  const cart = at + v * 0.25; put(track, 'appleCart', far, cart); rows.push({ s: cart + 2.6, safe: p });
  return { rows, extra: v * 0.1 };
};

// ---------- 26 Friendly Ghost World: peekaboo. Three big ghosts stand shoulder to shoulder; one can't keep it up, and floats away over her head ----------
const peekaboo = (track, { s, safe, rng, v }) => {
  const rows = [], names = ['peekGhostA', 'peekGhostB', 'peekGhostC'], gap = Math.max(16, v * 1.15); let p = safe;
  for (let k = 0; k < 4; k++) {
    if (k) p = step(rng, p);
    const at = s + k * gap; let up = null;
    LANES.forEach((l, i) => { const o = put(track, names[(i + k) % 3], l, at); if (l === p) { up = o; o.x = 99; } });
    // it starts to rise when she is about two seconds away and is out of the way with a second to spare
    const m = up.mesh, x = laneX(p), far = Math.max(v * 2.15, 34), near = Math.max(v * 1.0, 16); let noted = false;
    direct(track, at, (t, dt, dist) => {
      const u = smooth((far - (at - dist)) / (far - near));
      m.position.set(x, 5.3 * u + (u > 0.9 ? Math.sin(t * 3) * 0.12 : 0), -at); m.rotation.set(0.35 * u, Math.sin(u * PI) * 0.6, Math.sin(t * 2.4) * 0.08 * u);
      if (!noted) noted = noteOverhead(track, at - 2, at + 2, 5, 9.4);
    });
    track.coinsLine(p, at - v * 0.22 - 1.8, at + v * 0.22 + 1.8, 0.95, 1.8);
    rows.push({ s: at, safe: p });
  }
  return { rows, extra: 2 };
};

// ---------- 27 Ancient Greece: the tortoise and the hare. Hurdle after hurdle to jump in time, past a tortoise who is really trying, to the finish ----------
const greatRace = (track, { s, safe, rng, v, jumpLen }) => {
  const rows = [], gap = Math.max(20, jumpLen * 1.5, v * 0.95), K = v > 20 ? 5 : 4;
  const slow = safe === 0 ? (rng() < 0.5 ? -1 : 1) : -safe, last = LANES.find((l) => l !== safe && l !== slow);      // the tortoise's lane, and the hare's
  let at = s;
  for (let k = 0; k < K; k++) {
    at = s + k * gap;
    for (const l of LANES) if (l !== slow || k < K - 2) put(track, 'raceHurdle', l, at);
    track.coinsArc(safe, at, jumpLen * 0.9);
    rows.push({ s: at, safe, needJump: true });
  }
  // he sets off when she comes up behind him, rocking from foot to foot
  const s0 = s + gap * (K - 2.45); let on = 0;
  put(track, 'raceTortoise', slow, s0, { mover: { type: 'custom', update: (o, dt, t, dist) => {
    if (dist > s0 - 48 && o.s < at - 2) { o.s += dt * 2.2; on += dt; o.mesh.position.z = -o.s; }
    o.mesh.rotation.z = Math.sin(on * 7) * 0.05; o.mesh.rotation.y = Math.sin(on * 3.5) * 0.05; o.mesh.position.y = Math.abs(Math.sin(on * 7)) * 0.06;
  } } });
  put(track, 'raceHare', last, at + gap * 0.45);
  // the finish, with a ribbon that parts as she runs through
  // (kept clear of the gateways, which stand in the middle of every second stretch, so that the high camera has room between them)
  let f = at + Math.max(gap * 0.8, 11); while (Math.floor(f / CHUNK) % 2 && Math.abs(f % CHUNK - CHUNK / 2) < 13) f++;
  const L = show(track, 'finishTape', -3.95, 1.15, f), R = show(track, 'finishTape', 3.95, 1.15, f, PI); show(track, 'finishArch', 0, 0, f);
  let open = 0, noted = false;
  direct(track, f, (t, dt, dist) => { if (dist > f - 1.2) open = Math.min(1, open + dt * 3); L.rotation.y = -open * 1.45; R.rotation.y = PI + open * 1.45; L.position.y = R.position.y = 1.15 + Math.sin(open * PI) * 0.4 - open * 0.3; if (!noted) noted = noteOverhead(track, f - 1, f + 1, 5, 8); });
  track.coinsLine(safe, at + jumpLen * 0.7, f + 1, 0.95, 1.7); track.addCoin(laneX(safe), 1.1, f + 2.8, true);
  return { rows, extra: f - at + 2 };
};

// ---------- 28 Ancient Time: the dinosaur ride. Up a tail, along a very long back, and across to the next one while it lasts ----------
const dinoRide = (track, { s, safe, rng, v }) => {
  const rows = [{ s, safe }], RAMP = 5, SEG = 4, side = v * 0.78, kinds = ['A', 'B', 'C'], k0 = Math.floor(rng() * 3), used = [];
  let p = safe, s1 = s + RAMP, end = s1;
  for (let k = 0; k < 3; k++) {
    const n = kinds[(k0 + k) % 3], count = Math.ceil(((k ? side + 2 : 0) + Math.max(v * 0.45, 7) + (k < 2 ? side + 2 : 0)) / SEG), s2 = s1 + count * SEG, x = laneX(p), s0 = s1 - RAMP;
    const plat = { lane: p, x, s0, s1, s2, h: PLAT_H, meshes: [] };
    const add = (name, at) => { const m = obtain(name + n); m.position.set(x, 0, -at); m.rotation.y = 0; track.group.add(m); plat.meshes.push(m); return m; };
    add('rideTail', s0); for (let i = 0; i < count; i++) add('rideBack', s1 + i * SEG);
    // the neck goes out over the rail, or for the one in the middle away from where she is going next
    const next = k < 2 ? step(rng, p) : p, out = p || (k < 2 ? -next : rng() < 0.5 ? -1 : 1), neck = add('rideFront', s2 - 0.1); neck.scale.x = out;
    let noted = false; direct(track, s2, (t) => { neck.rotation.z = Math.sin(t * 1.4 + k * 2) * 0.02 * out; neck.rotation.y = Math.sin(t * 0.9 + k) * 0.04; if (!noted) noted = noteOverhead(track, s2 - 1, s2 + 2, 4.5, 6.8); });
    track.platforms.push(plat); used.push([p, s0, s2]);
    if (!k) track.coinsLine(p, s - 3, s - 0.6, 0.95, 1.8);
    track.coinsLine(p, s1 + (k ? side * 0.8 : 1), s2 - (k < 2 ? side + 2 : 1), PLAT_H + 0.95, 1.9);
    end = s2;
    if (k < 2) {
      // the next one begins alongside, with time to hop across before this one runs out
      const j = s2 - side - 2; rows.push({ s: j + 1, safe: p }, { s: j + 1 + side, safe: next });
      track.addCoin((x + laneX(next)) / 2, PLAT_H + 1.5, j + 1 + side * 0.45, true);
      s1 = j; p = next;
    }
  }
  rows.push({ s: end, safe: p });
  track.coinsLine(p, end + v * 0.3, end + v * 0.3 + 5, 0.95, 1.7);
  // somebody small in each lane that has no dinosaur in it just there
  [['babyTrike', 0.3], ['eggNest', 0.55], ['babyTrike', 0.8]].forEach(([n, f]) => { const at = s + (end - s) * f, l = LANES.find((q) => !used.some(([a, a0, a1]) => a === q && at > a0 - 5 && at < a1 + 5)); if (l != null) put(track, n, l, at); });
  return { rows, extra: v * 0.35 };
};

// ---------- 29 Ancient Egypt: the mummies' maze. Zigzag between painted walls, while the cases at the corners open and somebody waves ----------
const mummyMaze = (track, { s, safe, rng, v }) => {
  const rows = [], n = Math.max(1, Math.round(v * 0.3 / 4)), L = n * 4, turn = Math.max(v * 0.86, 12); let p = safe, at = s;
  for (let k = 0; k < 4; k++) {
    if (k) p = step(rng, p);
    const walls = LANES.filter((l) => l !== p), home = walls[k % 2];
    walls.forEach((l, i) => {
      for (let q = 0; q < n; q++) put(track, (i + k) % 2 ? 'mazeWallA' : 'mazeWallB', l, at + 2 + q * 4);
    });
    // the case stands at the corner of one wall. The lid is hinged on the side away from the way through
    const c = at - 0.55, x = laneX(home), hs = p > home ? -1 : 1, front = -(c - 0.36); put(track, 'pharaohCase', home, c);
    const lid = show(track, 'caseLid', x + hs * 0.76, 0.2, c - 0.36, 0), pal = show(track, 'mummyPal', x, 0.2, c); lid.scale.x = -hs;
    const far = Math.max(v * 1.7, 26), near = Math.max(v * 0.9, 13);
    direct(track, c, (t, dt, dist) => {
      const u = smooth((far - (c - dist)) / (far - near));
      lid.rotation.y = hs * u * 1.9; pal.position.set(x, 0.2 + Math.abs(Math.sin(t * 6)) * 0.1 * u, -c + u * 0.22); pal.rotation.z = Math.sin(t * 6) * 0.1 * u; void front;
    });
    track.coinsLine(p, at - 1.5, at + L + 1, 0.95, 1.8);
    if (k < 3) { rows.push({ s: at - 0.8, safe: p }, { s: at + L, safe: p }); at += L + turn; } else rows.push({ s: at - 0.8, safe: p }, { s: at + L, safe: p });
  }
  track.addCoin(laneX(p), 1.2, at + L + 3, true);
  return { rows, extra: 2 };
};
export const WILD = {
  24: { name: 'Under the giraffes', make: underGiraffes, secs: 5 },
  25: { name: 'Scrumping', make: scrumping, secs: 5.5 },
  26: { name: 'Peekaboo', make: peekaboo, secs: 5 },
  27: { name: 'The tortoise and the hare', make: greatRace, secs: 5.2 },
  28: { name: 'Dinosaur ride', make: dinoRide, secs: 5.2 },
  29: { name: "The mummies' maze", make: mummyMaze, secs: 5.2 },
};

// The colours of the boards (DECKS in index.js). (A Color can be brighter than white, which takes the boards paler than the picture of them.)
const pale = (r, g, b) => new Color(r, g, b);
export const WILD_DECK = {
  24: { tint: pale(0.92, 1.36, 1.12), grey: 0.92, seam: 0xfff0d0 },
  25: { tint: pale(1.7, 1.66, 1.5), grey: 0.75, seam: 0x5a8a50 },
  26: { tint: pale(0.8, 0.72, 1.35), grey: 0.9, seam: 0x8ff0d8 },
  27: { tint: pale(0.98, 1.36, 1.8), grey: 0.9, seam: 0xffffff },
  28: { tint: pale(1.02, 0.96, 1.26), grey: 0.92, seam: 0xfff0d0 },
  29: { tint: pale(1.6, 1.16, 1.3), grey: 0.92, seam: 0xffffff },
};
