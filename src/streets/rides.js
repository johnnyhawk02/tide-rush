// Streets and trams for zones 12 to 17 (see index.js for what goes in a row).
import * as THREE from 'three';
import { C } from '../kit.js';
import { S, CHARS, DOG, CAT, BEAR, COW, GIRAFFE, ball, eyes, smile, hatOn, dim, hull, tramFace, wheels } from './tools.js';

export const RIDES_STREET = {
  12: S([0xff8fd0, 0x4fd8d0, 0xffd060, 0x8f7ff0], [0x5a3fc0, 0xff5fa8], 0xffffff, 'spire', 'round', [['fruit', { c: 0xffa03a }], ['whale', { c: 0x8f6fe0 }], ['cone', {}]]),
  13: S([0xd89a5a, 0xb8683a, 0xe8b87a, 0x8f5a4a], [0xffffff, 0xd8405a], 0xfff4e0, 'gable', 'sq', [['animal', { c: 0xf4f4f8, ears: 'flop', horns: 0xb8a078 }], ['animal', { ...BEAR, hat: 'woolly', hc: 0x3f8fe0 }]]),
  14: S([0xff6f5a, 0x3fb0e8, 0xffc94a, 0xf27fc0], [0x2f5fb0, 0xd8304a], 0xffffff, 'dome', 'arch', [['animal', { ...BEAR, hat: 'party', hc: 0xff4f8a }], ['cone', {}], ['robot', { c: 0xff8a4a }]]),
  16: S([0xd88a4a, 0xf8c8a0, 0xa8603a, 0xff9fb0], [0x5a2f1c, 0x7a3f28], 0xfff0d8, 'gable', 'round', [['animal', { ...BEAR, c: 0x8a4f2c, m: 0xf0c898 }], ['cone', { c: 0x7a4428 }]], { icing: 0xfff4e4 }),
  17: S([0xe0483a, 0x6fc0f0, 0xffe08a, 0xffffff], [0x7a4a3a, 0x3f7fb8], 0xffffff, 'gable', 'sq', [['animal', COW], ['animal', { ...COW, hat: 'party', hc: 0x3f8fe0 }]]),
};

// the two colours of each level's trams
export const RIDES_TRAMS = {
  12: [0x5a4fe0, 0xff8a3a],
  13: [0xe5383b, 0x2f7fc8],
  14: [0xffb020, 0xe8344e],
  15: [0xff7a4a, 0xffc030],
  16: [0xe8508a, 0x2fb0b8],
  17: [0x2f8fe0, 0xe0483a],
};

// levels whose trams have a shape of their own
export const RIDES_LOOKS = {
};
