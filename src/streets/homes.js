// Streets and trams for zones 30 to 33 (see index.js for what goes in a row).
import * as THREE from 'three';
import { C } from '../kit.js';
import { S, CHARS, DOG, CAT, BEAR, COW, GIRAFFE, ball, eyes, smile, hatOn, dim, hull, tramFace, wheels } from './tools.js';

export const HOMES_STREET = {
  30: S([0xf0a878, 0xf8d8a8, 0xd8805a, 0xf4c898], [0xc8502f, 0xb8402a], 0xfff4e0, 'gable', 'arch', [['gull', { hat: 'helmet', c: C.red }], ['animal', { ...BEAR, c: 0xc89060, hat: 'laurel' }]]),
  31: S([0x6fc8f0, 0xffb86a, 0xff8f8f, 0xa8dc6a], [0xe0483a, 0x3f6fc0], 0xffffff, 'gable', 'arch', [['animal', DOG], ['animal', { ...DOG, c: 0xc88a4a, m: 0xffffff, hat: 'party', hc: 0xffc928 }]]),
  32: S([0x9fd0c0, 0xffc8a0, 0xc0a8e8, 0xf8a8b8], [0x2fa8a0, 0xd8586a], 0xffffff, 'gable', 'arch', [['animal', CAT], ['animal', { ...CAT, c: 0xf0954a, m: 0xfff0dc, hat: 'party', hc: 0x2fb8b0 }]]),
  33: S([0xc85a9a, 0x5a6fd0, 0xf0905a, 0x8a5ac8], [0x3a2f78, 0xa82f5a], 0xffe0c0, 'dome', 'arch', [['cone', {}], ['gull', { hat: 'top', c: 0xd8304a }], ['animal', { c: 0xa88a78, ears: 'point', m: 0xf0e0d0, hat: 'sailor' }]], { night: 1 }),
};

// the two colours of each level's trams
export const HOMES_TRAMS = {
  30: [0xb8283a, 0x3f7fb0],
  31: [0xe8483a, 0x2f8fe0],
  32: [0x1fa8a0, 0xe8688a],
  33: [0xf0385a, 0x2fa8d8],
};

// levels whose trams have a shape of their own
export const HOMES_LOOKS = {
};
