// Set pieces and board colours for levels 30 to 33: Ancient Rome, Izzi World, Pixel World, Blackpool (see index.js for how a set piece works).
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

export const HOMES = {
  33: parade,
};

// The colours of the boards (DECKS in index.js).
export const HOMES_DECK = {
  30: { grey: 0.8, tint: 0xf4e6cc, seam: 0xb03a2a },
  33: { grey: 0.85, tint: 0xccccff, seam: 0xf0508f },     // slate blue boards in the evening light, with rock-pink strips
};
