// What closes in on the boards in each level, and what runs along them (Version 47). One file per group of zones, like src/levels/.
//
// STREET[zone], made with S(walls, roofs, trim, roof, win, who, options) from tools.js:
//   walls: what the buildings are painted (4 or more, taken in turn); roofs: two roof colours; trim: edges and window frames;
//   roof: 'flat', 'gable', 'dome', 'spire' or 'step'; win: 'sq', 'arch' or 'round';
//   who: the giant characters that stand on every other building, as [name in CHARS, options] or as a function (b, side) of the level's own;
//   left, right: how often there is a building on that side (0 to 1); night: 1 if the windows are lit; icing: a colour that drips under the
//   roofs; flags: the colours of the flags across the track, or null for none; square: 1 for square edges (Pixel Land).
//   own: a list of functions (b, side) that draw whole buildings of the level's own. They take turns with the plain ones (own first).
//     A building faces +z, stands on y = 0 with the middle of its front at the origin, is up to 8.6 wide (x) and 5 deep (z from 0 to -5),
//     and 6 to 16 tall. Robyn sees its end wall first, the one at x = side * 4.1, and then its front at a slant: put the interest there.
//     Characters should be turned by ry = side * 0.95 or so, to face her as she comes. Nothing may reach further than 1.6 in front (z).
//     Keep a building under about 1500 triangles. Parts added with { glow: true, grad: 1 } are lit from inside.
//   ownOnly: true to use only the level's own buildings.
//   dress(group, index, put, rng): a level with no room for buildings (a tunnel, a cave) can place things itself instead: put(object, x, z, ry, y).
// TRAMS[zone]: the two colours of the trams. TRAM_LOOKS[zone]: { car(b, colour, i), decker(b, colour, i) } draws them in the level's own
//   shape. A car fills x -1.04 to 1.04 and z -3 to 3 and its walkable roof is flat at y = PLAT_H (1.5), clear of anything over 5 cm; the
//   front faces +z. A decker fills the same floor and is 2.9 to 3.3 tall. Both must read at once as something solid that fills the lane.
import { SEASIDE_STREET, SEASIDE_TRAMS, SEASIDE_LOOKS } from './seaside.js';
import { COAST_STREET, COAST_TRAMS, COAST_LOOKS } from './coast.js';
import { RIDES_STREET, RIDES_TRAMS, RIDES_LOOKS } from './rides.js';
import { WONDERS_STREET, WONDERS_TRAMS, WONDERS_LOOKS } from './wonders.js';
import { WILD_STREET, WILD_TRAMS, WILD_LOOKS } from './wild.js';
import { HOMES_STREET, HOMES_TRAMS, HOMES_LOOKS } from './homes.js';

export const STREET = { ...SEASIDE_STREET, ...COAST_STREET, ...RIDES_STREET, ...WONDERS_STREET, ...WILD_STREET, ...HOMES_STREET };
export const TRAMS = { ...SEASIDE_TRAMS, ...COAST_TRAMS, ...RIDES_TRAMS, ...WONDERS_TRAMS, ...WILD_TRAMS, ...HOMES_TRAMS };
export const TRAM_LOOKS = { ...SEASIDE_LOOKS, ...COAST_LOOKS, ...RIDES_LOOKS, ...WONDERS_LOOKS, ...WILD_LOOKS, ...HOMES_LOOKS };
