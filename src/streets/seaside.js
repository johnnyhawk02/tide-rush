// Streets and trams for zones 0 to 5 (see index.js for what goes in a row).
import * as THREE from 'three';
import { C } from '../kit.js';
import { S, CHARS, DOG, CAT, BEAR, COW, GIRAFFE, ball, eyes, smile, hatOn, dim, hull, tramFace, wheels } from './tools.js';

export const SEASIDE_STREET = {
  0: S([0xffa07a, 0x6fd0d8, 0xffd36a, 0xf27fa8], [0xd8405a, 0x2f7fb0], 0xfffaf0, 'gable', 'sq', [['gull', {}], ['cone', {}], ['crab', {}], ['whale', {}]]),
  1: S([0x5cc8d8, 0xffc05a, 0xff8f7a, 0xb09af0], [0x2f5fa8, 0xd8405a], 0xffffff, 'dome', 'arch', [['gull', { c: C.red, hat: 'top' }], ['cone', { c: 0x9fe6c8 }], ['crab', {}]]),
  2: S([0xd8604a, 0xe89a4a, 0x7a8fc0, 0xb8586a], [0x3a3f68, 0x5a2f48], 0xffe0b0, 'gable', 'sq', [['crab', { c: 0xe84a3a }], ['whale', {}], ['gull', {}]]),
  3: S([0x6a3fb8, 0xb83a8a, 0x2f5fc0, 0x8a4fd8], [0xff4f8a, 0x3a2070], 0xffc928, 'dome', 'arch', [['animal', { ...BEAR, hat: 'top', hc: C.red }], ['cone', {}], ['robot', {}]], { night: 1 }),
  4: S([0x5f7f9a, 0x7a6a9a, 0x4f8a94], [0x2f3f5a, 0x6a3a4a], 0xe8eef4, 'gable', 'sq', [['whale', { c: 0x4f7fb0 }], ['gull', {}]], { right: 0, night: 1 }),
  5: S([0xffd98a, 0xff9f7a, 0x7fdcd0, 0xffb8c8], [0xff7a5a, 0x2fa8b8], 0xffffff, 'gable', 'round', [['crab', {}], ['cone', { c: 0x9fe0ff }], ['whale', {}]]),
};

// the two colours of each level's trams
export const SEASIDE_TRAMS = {
  0: [0xe8344e, 0x1fb5c4],
  1: [0x2f7fe0, 0xff7a3a],
  2: [0x1f9a94, 0xe85a3a],
  3: [0x8a3fe0, 0xff3f8f],
  4: [0xf0a020, 0x2f8fc0],
  5: [0xff6a4a, 0x1fb8b0],
};

// levels whose trams have a shape of their own
export const SEASIDE_LOOKS = {
};
