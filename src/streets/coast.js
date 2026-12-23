// Streets and trams for zones 6 to 11 (see index.js for what goes in a row).
import * as THREE from 'three';
import { C } from '../kit.js';
import { S, CHARS, DOG, CAT, BEAR, COW, GIRAFFE, ball, eyes, smile, hatOn, dim, hull, tramFace, wheels } from './tools.js';

export const COAST_STREET = {
  7: S([0x8fc4f0, 0xb8a8f0, 0x6fa0e0, 0xf0a8c0], [0xffffff, 0xf4fbff], 0xffffff, 'gable', 'arch', [['snowman', { c: 0x3f8fe0 }], ['animal', { ...BEAR, c: 0xffffff, hat: 'woolly', hc: 0xe5383b }]], { night: 1 }),
  9: S([0x4a3fb0, 0x7a4fd0, 0x2f5fa8, 0x9a3fa8], [0x2fe0d0, 0xff5fb0], 0xb8c8ff, 'dome', 'round', [['alien', {}], ['robot', {}], ['alien', { c: 0xff8fd0 }]], { night: 1 }),
  10: S([0xc8383a, 0x2f8a5a, 0xe8a04a, 0x5a6fc8], [0xffffff, 0xf4fbff], 0xffffff, 'gable', 'arch', [['snowman', { hat: 'top' }], ['animal', { ...BEAR, hat: 'woolly', hc: C.red }]], { night: 1, flags: [C.red, 0x3fae5a, 0xffffff, 0xffc928] }),
  11: S([0xffb0d0, 0xb8e8f8, 0xffe49a, 0xd0b8f8], [0xff6fa8, 0x8f6fe0], 0xffffff, 'dome', 'round', [['cone', {}], ['animal', { c: 0xff8fc0, m: 0xffe0ee, ears: 'round' }], ['cone', { c: 0xa8f0d8 }]], { icing: 0xffffff }),
};

// the two colours of each level's trams
export const COAST_TRAMS = {
  6: [0x7a4fe0, 0xf0a030],
  7: [0xe5384a, 0x3f7fe0],
  8: [0xff8a2a, 0x8a4fd8],
  9: [0xff4fa0, 0x2fd0d8],
  10: [0xd8283a, 0x1f9a5a],
  11: [0xf0508f, 0x5fb8f0],
};

// levels whose trams have a shape of their own
export const COAST_LOOKS = {
};
