// Streets and trams for zones 24 to 29 (see index.js for what goes in a row).
import * as THREE from 'three';
import { C } from '../kit.js';
import { S, CHARS, DOG, CAT, BEAR, COW, GIRAFFE, ball, eyes, smile, hatOn, dim, hull, tramFace, wheels } from './tools.js';

export const WILD_STREET = {
  24: S([0xe8a85a, 0xf0c87a, 0xd8784a, 0x8fb85a], [0xb8603a, 0x7a4a2a], 0xfff0d0, 'gable', 'arch', [['animal', GIRAFFE], ['animal', { ...GIRAFFE, hat: 'party', hc: 0xff4f8a, knobs: 0 }]]),
  25: S([0xff8f7a, 0xa8d86a, 0xffd87a, 0xf8b8c8], [0xc8383a, 0x5a8a3a], 0xffffff, 'gable', 'arch', [['fruit', {}], ['fruit', { c: 0x9fd84a }], ['fruit', { c: 0xffa03a }]]),
  26: S([0x5f7fc8, 0x7a5fb8, 0x4fa8b0, 0x9a7fd0], [0x3a2f70, 0x2f6f80], 0xe0fff4, 'spire', 'arch', [['ghost', {}], ['ghost', { c: 0xd8f0ff, hat: 'party' }]], { night: 1 }),
  27: S([0xffffff, 0xf8ecd8, 0xe8f2ff], [0x2f6fe0, 0x3f8ff0], 0xffd98a, 'dome', 'arch', [['animal', { c: 0xb88a5a, m: 0xe8d0a8, ears: 'round', hat: 'laurel' }], ['gull', { hat: 'laurel' }]]),
  28: S([0xd8a06a, 0x8fb86a, 0xe88a5a, 0xe0c488], [0x5a9a48, 0x7ab85a], 0xfff0d0, 'step', 'round', [['dino', {}], ['dino', { c: 0xf08a4a, m: 0x7a3f9a }], ['dino', { c: 0x5fb0e0 }]]),
  29: S([0xf4cf86, 0x4fb8c8, 0xe87a5a, 0xf8e0b0], [0x2f8fb8, 0xc8583a], 0x2f7fb0, 'step', 'arch', [['animal', { ...CAT, hat: 'crown' }], ['animal', { c: 0xd89a5a, ears: 'flop', m: 0xf4dcb4 }]]),
};

// the two colours of each level's trams
export const WILD_TRAMS = {
  24: [0x2f9f8a, 0xe8584a],
  25: [0xd8304a, 0x4fae4a],
  26: [0x8a5fe0, 0x2fb8a8],
  27: [0x2f6fe0, 0xf08a3a],
  28: [0xe8703a, 0x5a9f48],
  29: [0x1f8fb8, 0xd8503a],
};

// levels whose trams have a shape of their own
export const WILD_LOOKS = {
};
