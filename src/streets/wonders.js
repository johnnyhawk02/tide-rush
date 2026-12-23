// Streets and trams for zones 18 to 23 (see index.js for what goes in a row).
import * as THREE from 'three';
import { C } from '../kit.js';
import { S, CHARS, DOG, CAT, BEAR, COW, GIRAFFE, ball, eyes, smile, hatOn, dim, hull, tramFace, wheels } from './tools.js';

export const WONDERS_STREET = {
  18: S([0xb8d0f8, 0xe0c8f8, 0xa8e8f0, 0xf8d0e0], [0x7f9fe0, 0xb08fe0], 0xffffff, 'spire', 'arch', [['animal', { ...CAT, c: 0xe8eefc, m: 0xffffff }], ['gull', { hat: 'crown' }]]),
  20: S([0x8f7fe0, 0xc89af0, 0x6f8fe8, 0xf0a8d8], [0x5a3fa8, 0xffd36a], 0xfff4ff, 'dome', 'round', [['animal', { ...BEAR, c: 0xd8a068, hat: 'party', hc: 0x5a4fd0 }], ['animal', { c: 0xffffff, m: 0x4a3f5a, ears: 'flop' }]], { night: 1 }),
  21: S([0x5ac85a, 0xff7a4a, 0x4fa0f0, 0xffd04a], [0xe5383b, 0x2f5fc0], 0xffffff, 'step', 'sq', [['robot', { c: 0xffc928 }], ['robot', { c: 0x6fe07a }], ['robot', { c: 0xff7fb0 }]], { square: 1 }),
  22: S([0x5a2fa8, 0xb02f98, 0x2f3fa8, 0x8a2fc8], [0xff4fb8, 0x2fe0e8], 0xff9fe8, 'flat', 'sq', [['animal', { ...DOG, hat: 'party', hc: 0x2fe0e8 }], ['robot', { c: 0xff4fb8 }], ['animal', { ...CAT, c: 0x8a5af0 }]], { night: 1 }),
};

// the two colours of each level's trams
export const WONDERS_TRAMS = {
  18: [0x7a6ff0, 0xf06fb0],
  19: [0xc8303f, 0x2f7fa8],
  20: [0x5a5fe0, 0xf088c8],
  21: [0xe5383b, 0x3f7ff0],
  22: [0xff2fa0, 0x1fc8e0],
  23: [0xf06a3a, 0x7a5fe0],
};

// levels whose trams have a shape of their own
export const WONDERS_LOOKS = {
};
