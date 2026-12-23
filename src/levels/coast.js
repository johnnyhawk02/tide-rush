// Set pieces and board colours for levels 6 to 11: Smugglers' Cove, Frosty Pier, the Sewers, Space Pier, Christmas Pier, Marshmallow Shore (see index.js for how a set piece works).
import * as THREE from 'three';
import { LANE_W, laneX, clamp, smooth } from '../config.js';

const other = (rng, l) => (l === 0 ? (rng() < 0.5 ? -1 : 1) : 0);
// Shells that slide from one lane to the next between two rows, so the way over is drawn on the boards.
const drift = (track, from, to, s0, s1, n) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; track.addCoin(laneX(from) + (laneX(to) - laneX(from)) * smooth(clamp(t * 1.6 - 0.3, 0, 1)), 0.95, s0 + (s1 - s0) * t); } };

export const COAST = {};

// The colours of the boards (DECKS in index.js). Taking the brown out of the planks leaves them rather dark, so the pale ones are lifted above their own brightness.
const lift = (hex, k) => new THREE.Color(hex).multiplyScalar(k);
export const COAST_DECK = {
  6: { grey: 0.8, tint: lift(0xf0b4a0, 1.25), seam: 0xe0803c },   // old ship's timbers, reddish in the lantern light, with copper strips
  7: { grey: 1, tint: lift(0xe0eeff, 1.45), seam: 0x3f7fe0 },     // boards white with frost, blue strips
  8: { grey: 1, tint: lift(0xb8c4d8, 1.3), seam: 0xe8622a },      // wet slate-grey duckboards, orange strips
  9: { grey: 1, tint: lift(0xb0a8f0, 1.15), seam: 0x3fe0ff },     // lilac deck plates, glowing blue strips
  10: { grey: 0.8, tint: lift(0xd8a294, 1.1), seam: 0xe0342f },   // plum-pudding timbers, red strips
  11: { grey: 1, tint: lift(0xb4f4d4, 1.6), seam: 0xff6fa8 },     // mint icing, pink strips
};
