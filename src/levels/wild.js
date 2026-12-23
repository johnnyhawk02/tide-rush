// Set pieces and board colours for levels 24 to 29: Giraffe World, Orchard Land, the Friendly Ghost World, Ancient Greece, Ancient Time, Ancient Egypt (see index.js for how a set piece works).
import { Color } from 'three';
import { LANE_W, laneX, CHUNK, JUMP_H, clamp } from '../config.js';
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

export const WILD = {
  24: { name: 'Under the giraffes', make: underGiraffes, secs: 5 },
};

// The colours of the boards (DECKS in index.js). (A Color can be brighter than white, which takes the boards paler than the picture of them.)
const pale = (r, g, b) => new Color(r, g, b);
export const WILD_DECK = {
  24: { tint: pale(1.12, 0.82, 0.8), grey: 0.62, seam: 0xfff0d0 },
  25: { tint: pale(1.7, 1.66, 1.5), grey: 0.75, seam: 0x5fae3c },
  26: { tint: pale(0.8, 0.72, 1.35), grey: 0.9, seam: 0x8ff0d8 },
  27: { tint: pale(1.0, 1.3, 1.62), grey: 0.9, seam: 0xffffff },
  28: { tint: 0x9a7460, grey: 0.3, seam: 0xfff0d0 },
  29: { tint: pale(1.75, 1.45, 1.2), grey: 0.6, seam: 0x1fa8a8 },
};
