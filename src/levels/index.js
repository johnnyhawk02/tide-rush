// Each level's own set pieces: a short stretch of play that only happens in that level (Version 46).
// The track generator (genRow in src/track.js) lays each level's set piece once per visit. Running clean through it earns a bonus and shows its name.
// The set pieces live in one file per group of levels, so that each group can be worked on separately:
//   seaside.js  levels 0 to 5        coast.js   levels 6 to 11       rides.js  levels 12 to 17
//   wonders.js  levels 18 to 23      wild.js    levels 24 to 29      homes.js  levels 30 to 33
//
// A set piece is { name, make, secs, after, withShow }:
//   make(track, ctx) lays obstacles, shells and pads, and returns { rows, extra }.
//     ctx: { s, safe, rng, v, diff, run, jt, jumpLen, spacing, zone }. s is where the set piece starts, safe is the safe lane
//     arriving at it (-1, 0 or 1), v the running speed (m/s), jumpLen how far one jump carries Robyn, spacing the usual gap between rows.
//     rows: [{ s, safe, needJump }, ...] in order, the first at ctx.s. Each is a moment where the safe lane is known: the auto-player
//     and the fairness rules follow them. From one row to the next the safe lane moves at most one lane, and rows where it moves
//     must be at least 0.75 * v apart. In a row the safe lane holds nothing, or one low thing to jump (then needJump is true);
//     between rows the safe lane stays empty. Tall things go only in the other lanes.
//     extra: metres to leave clear after the last row before the generator carries on (it adds the usual spacing itself).
//   name: a few words, shown with the bonus ("Donkey derby! +250").
//   secs: how many seconds of running it takes at most (default 5); it is only laid where that much clear deck is left in the level.
//   after: metres into a run before it can appear (default 200). withShow: true if it may run while visitors are overhead.
//
// Tools on the track: spawnObstacle(name, lane, s, { mover }), addCoin(x, y, s, pearl), coinsLine(lane, s0, s1, y, step),
// coinsArc(lane, sMid, len), addPad(lane, s), addPower(type, x, y, s), and laneX(lane) from config.js.
// Movers: { type: 'roll', v, on: false } rolls down its lane toward Robyn once she is within `range` (30 m);
// { type: 'cross', amp: LANE_W, w, phase } sways across all three lanes (and must be low, so it can be jumped);
// { type: 'custom', update(o, dt, t, dist, track) } moves itself (set o.x / o.s and o.mesh.position; keep it out of the safe lane);
// any mover may also have anim(o, t, dt) for wobbles, bobs and spins.
import { SEASIDE, SEASIDE_DECK } from './seaside.js';
import { COAST, COAST_DECK } from './coast.js';
import { RIDES, RIDES_DECK } from './rides.js';
import { WONDERS, WONDERS_DECK } from './wonders.js';
import { WILD, WILD_DECK } from './wild.js';
import { HOMES, HOMES_DECK } from './homes.js';

export const SETPIECES = { ...SEASIDE, ...COAST, ...RIDES, ...WONDERS, ...WILD, ...HOMES };

// The boards in each level: { tint, grey, seam }. The one picture of planks is greyed by `grey` (0 keeps the warm wood, 1 takes all
// its colour out), then multiplied by `tint` (a colour; brighter than white is not possible), and the strips between the lanes are painted `seam`.
// A level left out has plain warm boards with pier-green strips. Keep the strips easy to see against the boards: they show the lanes.
export const DECKS = { ...SEASIDE_DECK, ...COAST_DECK, ...RIDES_DECK, ...WONDERS_DECK, ...WILD_DECK, ...HOMES_DECK };
