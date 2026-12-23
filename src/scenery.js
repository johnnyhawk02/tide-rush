// Scenery prefabs and the levels: the Promenade, the Grand Pier, the Old Harbour, the Midnight Funfair, Storm Point,
// Sandcastle Bay, Smugglers' Cove, Frosty Pier, the Sewers, Space Pier, Christmas Pier, Marshmallow Shore, Spiral Bay, Sky-High Mountain, Rollercoaster World, the Glass Tunnel and Chocolate Coast (in zone-id order; config.js sets the order they are played in).
// Chunk-local coordinates: x across, z from 0 (near end) to -CHUNK (far end).
import * as THREE from 'three';
import { Builder, C, MAT, makeRng, pick, signMesh, puffTexture, brickTexture, hillHeight, BEND_GLSL, squareEdges } from './kit.js';
import { dressStreet } from './street.js';
import { CHUNK, DECK_HALF, WATER_Y, ZONE_CHUNKS, ZONE_LEN, HILLS, lerp } from './config.js';
import { crateInto, chestInto, crystalInto, ratInto, alienInto, giftInto, caneInto, mallowInto, donutInto, lollyInto, cupcakeInto, painted, helix, swirlDisc, swirlWheelInto, coilInto, turretInto, goatInto, pineInto, boulderInto, balloonsInto, SAND, SAND_D, dippedInto, sandwichInto, MILK, MILK_L, DARKC, WHITEC, FOIL, CARAMEL, BISC, cowInto, churnInto, bottleInto, baleInto, COW_W, COW_B, HOOF, HORN, STRAW, STRAW_D, glassCol, glassInto, ovalGlassInto, mirrorBallInto, gemInto, sparkleInto, MGOLD, MGOLD_D, MSILV, PEARL, GEMS, stanchionInto, ropeInto, plinthInto, columnInto, bustInto, vaseInto, armourInto, mummyInto, pictureInto, MARBLE, MARBLE_D, VELVET, BONE, BONE_D, DREAM, pillowInto, starInto, moonInto, zedInto, nightcapInto, teddyInto, sheepInto, PXART, pixelArtInto, cubeTreeInto, NEON, NEONS, discoBallInto, speakerInto, recordInto, noteInto, dancerInto, UPS, roundTreeInto, cottageInto, GIR, giraffeHeadInto, giraffeNeckInto, giraffeBodyInto, giraffeInto, acaciaInto, ORCH, fruitInto, fruitCrateInto, orchTreeInto, BOO, ghostInto, pumpkinInto, GRK, greekColInto, amphoraInto, oliveInto, owlInto, woodHorseInto, DINO, fernInto, cycadInto, dinoNeckInto, longNeckInto, trikeInto, rexInto, caveKidInto, EGY, pyramidInto, datePalmInto, sitCatInto, camelInto, obeliskInto, ROM, gooseInto, stonePineInto, cypressInto, archWallInto, shieldInto, IZ, boneInto, tennisBallInto, bowlInto, kennelInto, izziInto, pawPrintInto, ballTreeInto, PXW, catInto, yarnBallInto, goldfishInto, cardBoxInto, cushionInto, catnipInto, BPL, donkeyInto, rockStickInto, bigTowerInto, tramInto, seagullInto, puffinInto, scallopsInto, canopyInto, hullInto, barInto, starPt, starfishInto, turretSandInto, galloperInto, gemPrismInto, palFaceInto, parrotInto, goldHeapInto, seaChestInto, swirlLollyInto, taperInto, savTuftInto } from './obstacles.js';

const PI = Math.PI;
const cache = new Map();
function prefab(name, make) {
  if (!cache.has(name)) cache.set(name, make());
  return cache.get(name).clone();
}
function place(parent, obj, x, y, z, ry = 0, s = 1) {
  obj.position.set(x, y, z); obj.rotation.y = ry; if (s !== 1) obj.scale.setScalar(s);
  parent.add(obj);
  return obj;
}
const PIER_GREEN = 0x1f5a55;
const shadeHex = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();

// The same, with square edges: for the seaside levels' big, busy pieces, whose edges are too far off for a chamfer to show.
const lite = (name, make) => prefab(name, () => squareEdges(make));

// ---------- shared furniture ----------
const pierLamp = () => lite('lamp', () => {
  const b = new Builder(0.8), G = PIER_GREEN, GL = 0x2f7f76; b.detail = 0.6;
  b.cyl(0.2, 0.25, 0.12, G, 0, 0.06, 0, 0, 0, 0, { seg: 10 }).cyl(0.17, 0.2, 0.3, GL, 0, 0.26, 0, 0, 0, 0, { seg: 8 }).cyl(0.18, 0.18, 0.05, C.gold, 0, 0.43, 0).cyl(0.09, 0.15, 0.4, G, 0, 0.64, 0).sph(0.12, C.gold, 0, 0.86, 0, 1, 0.6, 1, { seg: 10 });
  b.cyl(0.055, 0.08, 3.1, G, 0, 2.4, 0, 0, 0, 0, { seg: 8 }).cyl(0.085, 0.085, 0.07, C.gold, 0, 2.05, 0).sph(0.1, C.gold, 0, 4.0, 0, 1, 0.8, 1, { seg: 10 });
  b.box(1.36, 0.06, 0.06, G, 0, 3.92, 0).cone(0.07, 0.3, G, 0, 4.2, 0).sph(0.05, C.gold, 0, 4.36, 0, 1, 1, 1, { seg: 7 });
  for (const sx of [-1, 1]) {
    b.tor(0.19, 0.024, G, sx * 0.3, 3.72, 0, 0, 0, 0, { arc: PI * 1.5, seg: 7, tseg: 3 }).sph(0.07, C.gold, sx * 0.3, 3.72, 0, 1, 1, 0.5, { seg: 5 });
    b.cyl(0.015, 0.015, 0.14, G, sx * 0.6, 3.84, 0);
    b.cone(0.2, 0.15, G, sx * 0.6, 3.75, 0, 0, 0, 0, { seg: 6 }).cyl(0.215, 0.215, 0.03, C.gold, sx * 0.6, 3.68, 0, 0, 0, 0, { seg: 6 }).cyl(0.16, 0.1, 0.32, 0xfff1c2, sx * 0.6, 3.52, 0, 0, 0, 0, { glow: true, grad: 0.85, seg: 6 });
    for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; b.box(0.018, 0.33, 0.018, G, sx * 0.6 + Math.sin(a) * 0.135, 3.52, Math.cos(a) * 0.135, Math.cos(a) * 0.18, 0, Math.sin(a) * -0.18, { sharp: true }); }
    b.cyl(0.11, 0.06, 0.07, G, sx * 0.6, 3.33, 0, 0, 0, 0, { seg: 6 });
  }
  // a full hanging basket, trailing over its rim
  b.dome(0.27, 0x7a5434, 0, 2.52, 0.34, PI, 0, 0, 1, 0.85, 1, { seg: 7 }).cyl(0.012, 0.012, 0.42, C.iron, 0, 2.78, 0.34).box(0.03, 0.03, 0.36, G, 0, 3.0, 0.17);
  for (let i = 0; i < 4; i++) b.sph(0.13, i % 2 ? C.leaf : 0x5cb85a, Math.cos(i * 1.571) * 0.2, 2.5, 0.34 + Math.sin(i * 1.571) * 0.2, 1, 1.2 + (i % 3) * 0.4, 1, { seg: 5 });
  for (let i = 0; i < 7; i++) b.sph(0.14, [C.pink, 0xff4f7a, C.yellow, 0xffffff, 0xc77dff][i % 5], Math.cos(i * 2.4) * 0.1 * Math.sqrt(i), 2.76 - i * 0.012, 0.34 + Math.sin(i * 2.4) * 0.1 * Math.sqrt(i), 1, 0.8, 1, { seg: 5 });
  return b.build({ cast: true });
});

const rail40 = () => prefab('rail40', () => {
  const b = new Builder(0.86);
  for (let i = 0; i < CHUNK / 2; i++) {
    const z = -1 - i * 2, big = i % 5 === 0;
    b.box(big ? 0.14 : 0.09, big ? 1.22 : 1.08, big ? 0.14 : 0.09, C.white, 0, big ? 0.61 : 0.54, z);
    if (big) b.sph(0.1, PIER_GREEN, 0, 1.3, z, 1, 1, 1, { seg: 8 });
    else for (const dz of [-0.5, 0.5]) b.box(0.035, 0.66, 0.035, C.white, 0, 0.6, z + dz * 1.0);
  }
  b.box(0.16, 0.07, CHUNK, 0x2a7a72, 0, 1.1, -CHUNK / 2).box(0.05, 0.05, CHUNK, C.white, 0, 0.93, -CHUNK / 2).box(0.05, 0.05, CHUNK, C.white, 0, 0.27, -CHUNK / 2);
  b.box(0.06, 0.14, CHUNK, C.white, 0, 0.09, -CHUNK / 2);
  return b.build({ cast: true });
});

const under40 = () => prefab('under40', () => {
  const b = new Builder(0.6);
  for (const sx of [-1, 1]) b.box(0.3, 0.45, CHUNK, C.woodDeep, sx * (DECK_HALF - 0.4), -0.5, -CHUNK / 2);
  b.box(0.25, 0.4, CHUNK, C.woodDeep, 0, -0.48, -CHUNK / 2);
  for (let i = 0; i < 8; i++) b.box(DECK_HALF * 2, 0.3, 0.22, C.woodDark, 0, -0.42, -2.5 - i * 5);
  for (let i = 0; i < 4; i++) {
    const z = -5 - i * 10;
    for (const sx of [-1, 1]) {
      b.cyl(0.22, 0.25, 4.6, 0x5a4634, sx * (DECK_HALF - 0.5), -2.9, z, 0, 0, 0, { seg: 8 });
      b.cyl(0.27, 0.27, 0.5, 0x3d4a3f, sx * (DECK_HALF - 0.5), WATER_Y + 0.15, z, 0, 0, 0, { seg: 8 });   // weed line
    }
    b.box(DECK_HALF * 2 - 1, 0.25, 0.25, C.woodDeep, 0, -0.85, z);
    b.box(8.4, 0.14, 0.14, C.woodDark, 0, -1.7, z + 0.1, 0, 0, 0.2).box(8.4, 0.14, 0.14, C.woodDark, 0, -1.7, z - 0.1, 0, 0, -0.2);
  }
  return b.build({ receive: false });
});

const bunting20 = () => prefab('bunting20', () => {
  const b = new Builder(1);
  const cols = [0xf0444a, 0xffd23f, 0x22b5ad, 0xff8fbf, 0xfffaf0, 0x3f86e8, 0xff9a3c];
  const N = 18, y = (t) => -4 * 0.5 * t * (1 - t);
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, tm = (t0 + t1) / 2, z0 = -t0 * 20, z1 = -t1 * 20, c = cols[i % cols.length], zm = (z0 + z1) / 2;
    b.box(0.02, 0.02, Math.hypot(20 / N, y(t1) - y(t0)), 0xfff6e0, 0, (y(t0) + y(t1)) / 2, zm, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0, { sharp: true });
    // each flag has a pale hem along its top and a darker fold, so it is not one flat triangle
    const A = [0, y(t0) - 0.1, z0 - 0.17], B = [0, y(t1) - 0.1, z1 + 0.17], T = [(i % 2 ? 0.05 : -0.05), y(tm) - 0.58, zm], M = [(i % 2 ? -0.04 : 0.04), (A[1] + B[1]) / 2, zm];
    b.flat([[A, M, T]], c, 0, 0, 0).flat([[M, B, T]], shadeHex(c, 0.82), 0, 0, 0);
    b.flat([[[0, y(t0), z0 - 0.12], [0, y(t1), z1 + 0.12], B], [[0, y(t0), z0 - 0.12], B, A]], c === 0xfffaf0 ? 0xf0444a : 0xfffaf0, 0, 0, 0);
  }
  return b.build({ material: MAT.double, receive: false });
});

const bench = () => lite('bench', () => {
  const b = new Builder(0.85), G = PIER_GREEN;
  for (let i = 0; i < 4; i++) b.box(0.11, 0.045, 1.76, i % 2 ? 0xd9a868 : 0xe6ba7e, -0.2 + i * 0.13, 0.46, 0);
  for (let i = 0; i < 3; i++) b.box(0.045, 0.115, 1.76, i % 2 ? 0xd9a868 : 0xe6ba7e, -0.28 - i * 0.035, 0.62 + i * 0.145, 0, 0, 0, 0.2);
  for (const sz of [-1, 1]) {
    b.box(0.54, 0.06, 0.07, G, -0.05, 0.41, sz * 0.75).box(0.06, 0.42, 0.07, G, 0.17, 0.21, sz * 0.75).box(0.06, 0.98, 0.07, G, -0.3, 0.49, sz * 0.75, 0, 0, 0.12).sph(0.055, C.gold, -0.37, 1.0, sz * 0.75, 1, 1, 1, { seg: 7 });
    b.tor(0.15, 0.03, G, -0.03, 0.56, sz * 0.75, 0, 0, 0, { arc: PI * 1.25, seg: 9 }).box(0.14, 0.05, 0.12, G, 0.18, 0.025, sz * 0.75).box(0.14, 0.05, 0.12, G, -0.24, 0.025, sz * 0.75);
  }
  b.box(0.02, 0.09, 0.3, C.gold, -0.27, 0.77, 0, 0, 0, 0.2);      // a little brass plate: in memory of somebody who loved this view
  return b.build({ cast: true });
});

const lifeRing = () => prefab('lifering', () => {
  const b = new Builder(0.9);
  b.box(0.12, 1.7, 0.12, C.white, 0, 0.85, 0).box(0.7, 0.8, 0.06, C.red, 0, 1.35, 0.08).box(0.74, 0.06, 0.1, C.white, 0, 1.78, 0.08);
  b.tor(0.26, 0.075, C.white, 0, 1.35, 0.15, 0, 0, 0, { seg: 16 });
  for (let a = 0; a < 4; a++) b.tor(0.26, 0.078, C.orange, 0, 1.35, 0.15, 0, 0, a * PI / 2 + 0.4, { arc: 0.75, seg: 5 });
  return b.build({ cast: true });
});

const telescope = () => prefab('telescope', () => {
  const b = new Builder(0.85);
  b.cyl(0.2, 0.24, 0.1, C.iron, 0, 0.05, 0).cyl(0.07, 0.09, 1.2, C.steel, 0, 0.7, 0).box(0.26, 0.26, 0.2, C.blue, 0, 1.4, 0);
  b.cyl(0.085, 0.1, 0.5, C.blue, 0, 1.46, 0.3, PI / 2 - 0.15, 0, 0).cyl(0.105, 0.105, 0.05, C.gold, 0, 1.5, 0.55, PI / 2 - 0.15, 0, 0).box(0.1, 0.06, 0.04, C.gold, 0, 1.25, 0.11);
  return b.build({ cast: true });
});

const planter = () => prefab('planter', () => {
  const b = new Builder(0.85);
  b.box(1.5, 0.5, 0.7, C.woodDark, 0, 0.25, 0).box(1.56, 0.07, 0.76, C.wood, 0, 0.5, 0).box(1.4, 0.05, 0.6, 0x4a3a2c, 0, 0.52, 0);
  for (let i = 0; i < 9; i++) b.sph(0.17, C.leaf, -0.56 + i * 0.14, 0.62 + (i % 2) * 0.05, (i % 3 - 1) * 0.16, 1, 0.8, 1, { seg: 6 });
  for (let i = 0; i < 12; i++) b.sph(0.065, [C.pink, C.yellow, C.red, C.white][i % 4], -0.6 + i * 0.11, 0.78 + (i % 3) * 0.03, ((i * 7) % 5 - 2) * 0.1, 1, 1, 1, { seg: 5, grad: 1 });
  return b.build({ cast: true });
});

const kiosk = (col, text) => prefab('kiosk' + col + text, () => {
  const b = new Builder(0.85);
  const stripe = (x) => (Math.floor((x + 20) / 0.3) % 2 ? col : C.white);
  b.cyl(1.5, 1.5, 0.2, C.woodDark, 0, 0.1, 0, 0, 0, 0, { seg: 8 }).cyl(1.3, 1.3, 2.4, C.cream, 0, 1.4, 0, 0, 0, 0, { seg: 8 });
  b.cyl(1.36, 1.36, 0.9, col, 0, 0.65, 0, 0, 0, 0, { seg: 8 }).cyl(1.42, 1.42, 0.08, C.white, 0, 1.12, 0, 0, 0, 0, { seg: 8 });
  b.box(1.0, 0.9, 0.1, C.glassDark, 0, 1.7, 1.2).box(1.3, 0.08, 0.5, C.white, 0, 1.2, 1.35);
  const roof = new THREE.ConeGeometry(1.9, 1.1, 8, 1, true).toNonIndexed();
  b.add(roof, (x, y, z, i) => (Math.floor(i / 6) % 2 ? col : C.white), 0, 3.15, 0, 0, PI / 8, 0);
  b.cyl(1.9, 1.9, 0.1, col, 0, 2.6, 0, 0, PI / 8, 0, { seg: 8 }).sph(0.16, C.gold, 0, 3.78, 0).cyl(0.02, 0.02, 0.6, C.gold, 0, 4.1, 0);
  b.flat([[[0, 4.4, 0], [0, 4.1, 0], [0.5, 4.25, 0]]], C.red);
  b.add(new THREE.BoxGeometry(1.6, 0.4, 0.06, 6, 1, 1), stripe, 0, 2.38, 1.3, 0.2, 0, 0);
  const g = new THREE.Group(); const m = b.build({ cast: true, material: MAT.double }); g.add(m);
  const s = signMesh(text, 1.5, 0.38, '#fff3d6', '#1c3b5a', '#e5383b'); s.position.set(0, 2.82, 1.62); s.rotation.x = -0.25; g.add(s);
  return g;
});

// ---------- promenade ----------
function windowInto(b, x, y, w, h, lit, rng) {
  b.box(w, h, 0.08, lit ? 0xffe9a8 : (rng() < 0.5 ? C.glassDark : 0x4a7088), x, y, 0.02, 0, 0, 0, lit ? { glow: true, grad: 0.9 } : { grad: 0.8 });
  b.box(w + 0.18, 0.09, 0.14, C.white, x, y + h / 2 + 0.04, 0.03).box(w + 0.26, 0.08, 0.2, C.white, x, y - h / 2 - 0.04, 0.05);
  for (const sx of [-1, 1]) b.box(0.09, h, 0.14, C.white, x + sx * (w / 2 + 0.04), y, 0.03);
  b.box(0.04, h, 0.1, C.white, x, y, 0.04).box(w, 0.04, 0.1, C.white, x, y + h * 0.12, 0.04);
}
const SHOPS = [
  { w: 8, floors: 2, wall: 0xfff0c9, awn: C.navy, sign: 'FISH & CHIPS', roof: 'gable', rc: C.slate },
  { w: 8, floors: 3, wall: 0xffc7d9, awn: C.rose, sign: 'ICES', roof: 'flat', rc: C.slate, top: 'cone' },
  { w: 8, floors: 2, wall: 0xb8ead8, awn: C.teal, sign: 'ROCK SHOP', roof: 'gable', rc: C.brick },
  { w: 10, floors: 3, wall: 0xffe08a, awn: C.red, sign: 'PENNY ARCADE', roof: 'flat', rc: C.slate, top: 'bulbs' },
  { w: 10, floors: 2, wall: 0xd9cdf2, awn: 0x7e62c4, sign: 'TEA ROOMS', roof: 'gable', rc: C.slate },
  { w: 10, floors: 3, wall: 0xa9dcf2, awn: C.blue, sign: 'BUCKETS & SPADES', roof: 'gable', rc: C.brick },
  { w: 12, floors: 4, wall: 0xfdf6ea, awn: 0x2a7a72, sign: 'SEA VIEW HOTEL', roof: 'flat', rc: C.slate, top: 'hotel', balcony: true },
  { w: 12, floors: 3, wall: 0xffb59e, awn: C.navy, sign: 'THE WHELK & ANCHOR', roof: 'gable', rc: C.slate },
  { w: 12, floors: 2, wall: 0xc9e6b0, awn: C.leaf, sign: 'SURF & KITES', roof: 'gable', rc: C.brick },
];
// The picture that hangs out over each shop's door, so the street can be read from down the boards. Built about the origin, facing +x.
const SHOP_ICONS = {
  fish: (b) => { b.sph(0.34, 0x3f9ae8, 0, 0, 0.04, 0.4, 0.75, 1.35, { seg: 10 }).prism(0.5, 0.36, 0.12, 0x2f7fd0, 0, -0.18, -0.5, PI / 2); for (const s of [-1, 1]) b.sph(0.07, 0xffffff, s * 0.12, 0.08, 0.28, 0.5, 1, 1, { seg: 7, grad: 1 }).sph(0.035, 0x1b1f24, s * 0.15, 0.08, 0.3, 0.5, 1, 1, { seg: 5, grad: 1 }); },
  cone: (b) => { b.cone(0.24, 0.62, 0xe0a050, 0, -0.26, 0, PI, 0, 0, { seg: 10 }).sph(0.28, C.pink, 0, 0.16, 0, 1, 0.9, 1, { seg: 10 }).sph(0.2, C.cream, 0, 0.42, 0, 1, 0.9, 1, { seg: 9 }).sph(0.07, C.red, 0, 0.62, 0, 1, 1, 1, { seg: 6 }); },
  rock: (b) => { for (let i = 0; i < 5; i++) b.cyl(0.15, 0.15, 0.24, i % 2 ? 0xffffff : 0xff5fa2, 0, -0.48 + i * 0.24, 0, 0, 0, 0, { seg: 12 }); },
  penny: (b) => { b.cyl(0.44, 0.44, 0.14, C.gold, 0, 0, 0, 0, 0, PI / 2, { seg: 18 }); for (const s of [-1, 1]) b.cyl(0.34, 0.34, 0.03, 0xffdf6a, s * 0.07, 0, 0, 0, 0, PI / 2, { seg: 16 }).box(0.04, 0.4, 0.09, 0xc98a1c, s * 0.085, 0, 0); },
  tea: (b) => { b.sph(0.32, 0xffffff, 0, -0.05, 0, 0.9, 0.85, 1, { seg: 12 }).cyl(0.14, 0.18, 0.08, 0xb48af0, 0, 0.24, 0).sph(0.06, C.gold, 0, 0.32, 0, 1, 1, 1, { seg: 6 }).tor(0.15, 0.04, 0xb48af0, 0, -0.02, -0.38, 0, PI / 2, 0, { seg: 10 }).cyl(0.04, 0.08, 0.36, 0xffffff, 0, 0.06, 0.42, 0.8, 0, 0, { seg: 7 }); for (const s of [-1, 1]) b.sph(0.1, 0xff8fb8, s * 0.27, -0.05, 0, 0.3, 1, 1, { seg: 7 }); },
  bucket: (b) => { b.cyl(0.32, 0.24, 0.5, C.red, 0, -0.1, 0, 0, 0, 0, { seg: 12 }).cyl(0.34, 0.34, 0.06, C.yellow, 0, 0.14, 0, 0, 0, 0, { seg: 12 }).tor(0.3, 0.025, C.yellow, 0, 0.16, 0, 0, PI / 2, 0, { arc: PI, seg: 10 }); },
  sun: (b) => { b.cyl(0.3, 0.3, 0.12, C.yellow, 0, 0, 0, 0, 0, PI / 2, { seg: 14 }); for (let i = 0; i < 10; i++) { const a = i * PI / 5; b.box(0.08, 0.16, 0.08, C.orange, 0, Math.cos(a) * 0.42, Math.sin(a) * 0.42, a, 0, 0); } },
  anchor: (b) => { b.box(0.1, 0.8, 0.11, C.gold, 0, 0, 0).box(0.1, 0.1, 0.46, C.gold, 0, 0.24, 0).tor(0.09, 0.035, C.gold, 0, 0.47, 0, 0, PI / 2, 0, { seg: 9 }).tor(0.32, 0.055, C.gold, 0, -0.1, 0, 0, PI / 2, PI, { arc: PI, seg: 12 }); },
  kite: (b) => { b.flat([[[0.03, 0.55, 0], [0.03, 0.1, 0.36], [0.03, -0.5, 0]], [[0.03, 0.55, 0], [0.03, -0.5, 0], [0.03, 0.1, -0.36]]], C.coral).flat([[[-0.03, 0.55, 0], [-0.03, -0.5, 0], [-0.03, 0.1, 0.36]], [[-0.03, 0.55, 0], [-0.03, 0.1, -0.36], [-0.03, -0.5, 0]]], C.teal).box(0.08, 1.02, 0.04, C.white, 0, 0.02, 0).box(0.08, 0.04, 0.7, C.white, 0, 0.1, 0); for (let i = 0; i < 3; i++) b.box(0.05, 0.08, 0.2, [C.yellow, C.pink, C.aqua][i], 0, -0.62 - i * 0.16, (i % 2) * 0.1); },
};
const SHOP_ICON = ['fish', 'cone', 'rock', 'penny', 'tea', 'bucket', 'sun', 'anchor', 'kite'];
function shop(i) {
  return lite('shop' + i, () => {
    const o = SHOPS[i], rng = makeRng(100 + i * 31), b = new Builder(0.86), S = { sharp: true };
    const w = o.w - 0.25, d = 9, gh = 3.2, fh = 2.7, h = gh + (o.floors - 1) * fh, lt = new THREE.Color(o.wall).lerp(new THREE.Color(0xffffff), 0.45).getHex(), dk = shadeHex(o.wall, 0.84);
    b.box(w, h, d, o.wall, 0, h / 2, -d / 2).box(w + 0.12, 0.45, d + 0.12, C.stoneDark, 0, 0.225, -d / 2);
    // corner stones, and boards or brick bands across the upper storeys
    for (const sx of [-1, 1]) for (let k = 0; k < Math.floor((h - gh) / 0.6); k++) b.box(k % 2 ? 0.5 : 0.34, 0.5, 0.1, lt, sx * (w / 2 - (k % 2 ? 0.21 : 0.13)), gh + 0.9 + k * 0.6, 0.04);
    for (let k = 0; k < Math.floor((h - gh - 0.6) / 0.45); k++) b.box(w - 0.7, 0.05, 0.05, dk, 0, gh + 0.95 + k * 0.45, 0.01, 0, 0, 0, S);
    // shopfront: pillars, a panelled door with a brass handle, and a lit window full of things to buy
    const dx = -w / 2 + 1.05, wx0 = dx + 0.95, wx1 = w / 2 - 0.4, ww = wx1 - wx0, wc = (wx0 + wx1) / 2;
    for (const x of [-w / 2 + 0.22, w / 2 - 0.18, dx + 0.7]) b.box(0.26, 2.6, 0.26, o.awn, x, 1.5, 0.08).box(0.34, 0.16, 0.34, C.white, x, 2.72, 0.09).box(0.34, 0.3, 0.34, C.white, x, 0.3, 0.09);
    b.box(1.0, 2.3, 0.1, C.white, dx, 1.35, 0.03).box(0.82, 2.1, 0.12, o.awn, dx, 1.3, 0.05).box(0.6, 0.95, 0.06, 0xffe2a0, dx, 1.75, 0.1, 0, 0, 0, { grad: 1 }).box(0.58, 0.5, 0.05, shadeHex(o.awn, 1.25), dx, 0.75, 0.1).sph(0.07, C.gold, dx + 0.3, 1.2, 0.15, 1, 1, 1, { seg: 7 }).box(1.1, 0.12, 0.5, C.stone, dx, 0.06, 0.2);
    b.box(ww, 1.75, 0.08, 0xffdf9e, wc, 1.62, 0.0, 0, 0, 0, { grad: 0.72 }).box(ww + 0.1, 0.62, 0.2, o.awn, wc, 0.44, 0.06).box(ww + 0.24, 0.12, 0.34, C.white, wc, 0.78, 0.12).box(ww + 0.2, 0.1, 0.16, C.white, wc, 2.5, 0.06);
    const nm = Math.max(2, Math.round(ww / 1.5)), G = [0xff6a8a, 0xffc928, 0x35c0b5, 0xff8a4a, 0x5a9af0, 0xa678f0];
    for (let k = 0; k <= nm; k++) b.box(0.08, 1.75, 0.16, C.white, wx0 + (ww * k) / nm, 1.62, 0.06);
    b.box(ww, 0.05, 0.1, C.white, wc, 2.1, 0.06, 0, 0, 0, S);
    for (let k = 0; k < nm; k++) { const x = wx0 + (ww * (k + 0.5)) / nm, c = G[(k + i) % 6], c2 = G[(k + i + 2) % 6]; b.cyl(0.2, 0.15, 0.32, c, x - 0.24, 1.02, 0.1, 0, 0, 0, { seg: 8 }).sph(0.18, c2, x - 0.24, 1.22, 0.1, 1, 0.8, 1, { seg: 7 }).box(0.32, 0.42, 0.14, c2, x + 0.24, 1.06, 0.1, 0, 0.2, 0).sph(0.12, c, x + 0.24, 1.4, 0.1, 1, 1, 1, { seg: 7 }); }
    // a deep striped blind with a scalloped edge
    const n0 = Math.round((w - 0.5) / 0.42), sw = (w - 0.5) / n0;
    for (let k = 0; k < n0; k++) { const x = -w / 2 + 0.25 + sw * (k + 0.5), c = k % 2 ? o.awn : 0xfffaf0; b.box(sw, 0.06, 1.8, c, x, 2.78, 0.86, 0.34, 0, 0, { sharp: true, grad: 1 }).cyl(sw / 2, sw / 2, 0.05, c, x, 2.42, 1.71, PI / 2, 0, 0, { seg: 8, grad: 1 }).box(sw, 0.16, 0.05, c, x, 2.48, 1.71, 0, 0, 0, { sharp: true, grad: 1 }); }
    b.box(w - 0.2, 0.8, 0.16, o.awn, 0, gh + 0.2, 0.06).box(w - 0.1, 0.1, 0.3, C.white, 0, gh + 0.64, 0.1).box(w - 0.1, 0.08, 0.22, C.gold, 0, gh - 0.22, 0.08);
    // upper floors: sash windows with curtains and flower boxes, and a bay in the middle
    const n = Math.max(2, Math.floor(w / 2.3));
    for (let f = 1; f < o.floors; f++) {
      const y = gh + (f - 1) * fh + 1.6;
      for (let k = 0; k < n; k++) {
        const x = -w / 2 + (w * (k + 0.5)) / n, bay = !o.balcony && (k + f + i) % 2 === 0, z = bay ? 0.5 : 0;
        if (bay) b.box(1.5, 1.85, 0.62, lt, x, y - 0.02, 0.24).box(1.66, 0.12, 0.76, C.white, x, y + 0.94, 0.28).box(1.66, 0.12, 0.76, C.white, x, y - 0.95, 0.28).prism(1.6, 0.32, 0.66, o.rc, x, y + 1.0, 0.28).box(0.1, 1.2, 0.36, 0x4a7088, x + 0.72, y + 0.1, 0.26).box(0.1, 1.2, 0.36, 0x4a7088, x - 0.72, y + 0.1, 0.26);
        windowInto(b, x, y + 0.05, 1.0, 1.35, rng() < 0.3, rng);
        if (bay) { b.box(1.05, 1.35, 0.06, rng() < 0.4 ? 0xffe2a0 : 0x5f93b4, x, y + 0.05, 0.56, 0, 0, 0, { grad: 0.8 }).box(0.05, 1.35, 0.06, C.white, x, y + 0.05, 0.6, 0, 0, 0, S).box(1.05, 0.05, 0.06, C.white, x, y + 0.15, 0.6, 0, 0, 0, S); }
        for (const sx of [-1, 1]) b.box(0.2, 1.0, 0.04, [0xffd0dc, 0xfff2c8, 0xcdeee6][(k + i) % 3], x + sx * 0.4, y + 0.18, z + 0.1, 0, 0, 0, S);
        if (o.balcony) {
          b.box(1.9, 0.12, 0.85, C.white, x, y - 0.85, 0.42).box(1.9, 0.07, 0.07, o.awn, x, y - 0.2, 0.8);
          for (let q = -4; q <= 4; q++) b.box(0.045, 0.62, 0.045, C.white, x + q * 0.22, y - 0.5, 0.8, 0, 0, 0, S);
          b.box(1.5, 0.05, 0.75, f % 2 ? o.awn : 0xffffff, x, y + 0.92, 0.4, 0.4, 0, 0);
        } else if (!bay) { b.box(1.2, 0.2, 0.26, 0xa87444, x, y - 0.86, 0.2); for (let q = 0; q < 5; q++) b.sph(0.12, q % 2 ? G[(q + k) % 6] : C.leaf, x - 0.46 + q * 0.23, y - 0.7, 0.22, 1, 0.9, 1, { seg: 6 }); }
      }
      b.box(w + 0.14, 0.14, 0.2, C.white, 0, gh + (f - 1) * fh + 0.62 + (f > 1 ? 0 : 0.12), 0.05);
    }
    b.box(w + 0.35, 0.22, d + 0.35, C.white, 0, h + 0.05, -d / 2); for (let k = 0; k < Math.round(w / 0.6); k++) b.box(0.22, 0.2, 0.2, C.white, -w / 2 + 0.3 + k * 0.6, h - 0.14, 0.1, 0, 0, 0, S);
    if (o.roof === 'gable') {
      b.prism(d + 0.5, 2.3, w + 0.3, o.rc, 0, h + 0.16, -d / 2, PI / 2);
      for (let r = 0; r < 5; r++) b.box(w + 0.36, 0.1, 1.08, r % 2 ? shadeHex(o.rc, 1.18) : shadeHex(o.rc, 0.88), 0, h + 0.44 + r * 0.46, -0.2 - r * 0.95, 0.45, 0, 0, S);
      b.cyl(0.13, 0.13, w + 0.4, shadeHex(o.rc, 0.7), 0, h + 2.5, -d / 2, 0, 0, PI / 2, { seg: 8 });
      for (const sx of [-1, 1]) { b.box(0.8, 2.0, 0.8, 0xc87455, sx * (w / 2 - 1.0), h + 2.0, -d / 2 - 0.6).box(0.96, 0.2, 0.96, C.white, sx * (w / 2 - 1.0), h + 3.05, -d / 2 - 0.6); for (const q of [-0.2, 0.2]) b.cyl(0.13, 0.17, 0.5, 0xe89a68, sx * (w / 2 - 1.0) + q, h + 3.4, -d / 2 - 0.6, 0, 0, 0, { seg: 8 }); }
      // dormers
      for (const x of w > 9 ? [-w / 4, w / 4] : [0]) b.box(1.4, 1.2, 1.6, lt, x, h + 1.0, -1.5).prism(1.75, 0.75, 1.9, o.awn, x, h + 1.6, -1.5).box(0.95, 0.85, 0.06, 0x5f93b4, x, h + 1.0, -0.68).box(0.06, 0.85, 0.08, C.white, x, h + 1.0, -0.67).box(1.1, 0.1, 0.2, C.white, x, h + 0.54, -0.64).sph(0.1, C.gold, x, h + 2.4, -0.6, 1, 1, 1, { seg: 7 });
    } else {
      b.box(w, 0.6, 0.25, o.wall, 0, h + 0.4, -0.12).box(w + 0.2, 0.14, 0.4, C.white, 0, h + 0.76, -0.12); for (const sx of [-1, 1]) b.box(0.5, 1.0, 0.5, lt, sx * (w / 2 - 0.25), h + 0.6, -0.15).sph(0.24, C.gold, sx * (w / 2 - 0.25), h + 1.28, -0.15, 1, 1, 1, { seg: 9 });
      b.box(1.4, 1.2, 1.4, C.stone, w / 2 - 1.8, h + 0.6, -d / 2).box(0.5, 1.6, 0.5, C.brick, -w / 2 + 1.2, h + 0.8, -d + 1.2);
    }
    if (o.top === 'cone') {
      b.add(new THREE.ConeGeometry(0.85, 2.2, 14, 4), (x, y, z) => ((Math.floor(Math.atan2(z + 1.3, x) * 2.23 + y * 2 + 40) + Math.floor(Math.atan2(z + 1.3, x) * 2.23 - y * 2 + 40)) % 2 ? 0xe8b068 : 0xcf8f48), 0, h + 1.85, -1.3, PI, 0, 0).tor(0.82, 0.1, 0xe0a050, 0, h + 2.9, -1.3, PI / 2, 0, 0, { seg: 16 });
      b.sph(0.92, 0xff8fbf, 0, h + 3.35, -1.3, 1, 0.85, 1, { seg: 16 }); for (let k = 0; k < 9; k++) b.sph(0.24, 0xff8fbf, Math.cos(k * 0.698) * 0.75, h + 3.02, -1.3 + Math.sin(k * 0.698) * 0.75, 1, 1 + (k % 2) * 0.4, 1, { seg: 7 });
      b.sph(0.7, 0xfff6e0, 0, h + 4.05, -1.3, 1, 0.85, 1, { seg: 14 }).dome(0.5, 0x7a4526, 0, h + 4.3, -1.3, 0, 0, 0, 1.12, 0.8, 1.12, { seg: 12 }).sph(0.2, C.red, 0, h + 4.82, -1.3, 1, 1, 1, { seg: 9 });
      b.cyl(0.08, 0.08, 1.3, C.woodDark, 0.5, h + 4.6, -1.3, 0, 0, -0.4);
    }
    if (o.top === 'bulbs') {
      for (let k = 0; k < 13; k++) b.sph(0.15, k % 2 ? 0xffe27a : 0xff7a7a, -w / 2 + 0.8 + (k * (w - 1.6)) / 12, h + 0.98, 0.02, 1, 1, 1, { glow: true, grad: 1, seg: 6 });
      b.box(4.0, 1.8, 0.4, C.red, 0, h + 1.7, -0.6).cyl(1.25, 1.25, 0.42, C.yellow, 0, h + 2.7, -0.6, PI / 2, 0, 0, { seg: 20 }).cyl(0.98, 0.98, 0.46, C.red, 0, h + 2.7, -0.6, PI / 2, 0, 0, { seg: 20 }); starPt(b, 0, h + 2.7, -0.34, 0.8, 0xffe27a);
      for (let k = 0; k < 12; k++) b.sph(0.1, k % 2 ? 0xffffff : 0xffe27a, Math.cos(k * PI / 6) * 1.12, h + 2.7 + Math.sin(k * PI / 6) * 1.12, -0.36, 1, 1, 1, { glow: true, grad: 1, seg: 5 });
      for (const sx of [-1, 1]) b.cyl(0.3, 0.3, 1.3, C.yellow, sx * 1.75, h + 1.7, -0.5, 0, 0, 0, { seg: 10 }).sph(0.34, C.gold, sx * 1.75, h + 2.5, -0.5, 1, 1, 1, { seg: 9 });
    }
    if (o.top === 'hotel') {
      b.cyl(0.05, 0.05, 2.8, C.white, 0, h + 2.3, -1.0).flat([[[0, h + 3.7, -1.0], [0, h + 2.9, -1.0], [1.4, h + 3.3, -1.0]]], C.red);
      for (const sx of [-1, 1]) b.cyl(1.2, 1.2, 1.4, lt, sx * (w / 2 - 1.3), h + 0.7, -1.3, 0, 0, 0, { seg: 12 }).cone(1.45, 1.9, o.awn, sx * (w / 2 - 1.3), h + 2.35, -1.3, 0, 0, 0, { seg: 12 }).sph(0.16, C.gold, sx * (w / 2 - 1.3), h + 3.35, -1.3, 1, 1, 1, { seg: 8 });
    }
    // the hanging sign on its iron bracket
    b.box(0.07, 0.07, 1.5, C.iron, w / 2 - 0.7, gh + 1.75, 0.75).tor(0.3, 0.03, C.iron, w / 2 - 0.7, gh + 1.75, 0.3, 0, PI / 2, PI, { arc: PI / 2, seg: 6 });
    b.at(w / 2 - 0.7, gh + 1.0, 1.05, 0, () => SHOP_ICONS[SHOP_ICON[i]](b), 1.15);
    const g = new THREE.Group(); g.add(b.build({ material: MAT.double }));
    const s = signMesh(o.sign, Math.min(w - 0.8, 6.5), 0.62, '#fff3d6', '#22365c', '#ffc928'); s.position.set(0, gh + 0.2, 0.15); g.add(s);
    return g;
  });
}
const promGround = () => lite('promGround', () => {
  const b = new Builder(0.75);
  b.box(46, 3.6, CHUNK, 0x8f918d, DECK_HALF + 23, -1.8 - 0.02, -CHUNK / 2);
  // the pavement: pink and cream paving stones laid like a chessboard, a brick edge, and a row of blue wave tiles down the middle
  const T = [[], [], [], []], x0 = DECK_HALF + 0.42, W = 2.5, y = 0.045, q = (k, x, z, w, d) => T[k].push([[x, y, z], [x + w, y, z], [x + w, y, z - d]], [[x, y, z], [x + w, y, z - d], [x, y, z - d]]);
  b.box(2.9, 0.06, CHUNK, 0xb9ab98, DECK_HALF + 1.45, 0.005, -CHUNK / 2, 0, 0, 0, { grad: 1 });
  for (let r = 0; r < 40; r++) for (let c = 0; c < 3; c++) q((r + c) % 2, x0 + c * W / 3 + 0.02, -r - 0.02, W / 3 - 0.04, 0.96);
  b.flat(T[0], 0xf0dcc0, 0, 0, 0, 0, 0, 0, { grad: 1 }).flat(T[1], 0xe2b8a4, 0, 0, 0, 0, 0, 0, { grad: 1 });
  b.box(0.36, 0.16, CHUNK, 0xd87a5a, DECK_HALF + 0.18, 0.03, -CHUNK / 2); for (let i = 0; i < 40; i++) b.box(0.37, 0.02, 0.05, 0xf2dcc4, DECK_HALF + 0.18, 0.105, -i - 0.5, 0, 0, 0, { grad: 1, sharp: true });
  // big stone blocks on the sea wall face
  for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) b.box(0.05, 0.9, 3.85, k % 2 ? 0x84867f : 0x9b9d97, DECK_HALF - 0.01, -0.6 - k * 0.95, -2 - i * 4 + (k % 2) * 2 - 1, 0, 0, 0, { grad: 0.9 });
  return b.build();
});
const backRow = (v) => prefab('backrow' + v, () => {
  const rng = makeRng(900 + v), b = new Builder(0.8);
  b.box(30, 6, CHUNK, 0x7ea36a, 34, 1.2, -CHUNK / 2, 0, 0, 0.3);   // hillside
  const cols = [0xf3e6cf, 0xe9c9b0, 0xcfe0e6, 0xf2d9a0, 0xd9c3dc, 0xc9d9b8];
  let z = -2;
  while (z > -CHUNK + 4) {
    const w = 5 + rng() * 4, h = 9 + rng() * 6, x = 21.5 + rng() * 3;
    b.box(7, h, w, pick(rng, cols), x, h / 2, z - w / 2);
    b.prism(7.4, 2.2, w + 0.3, rng() < 0.5 ? C.slate : C.brick, x, h, z - w / 2);
    for (let f = 0; f < Math.floor(h / 3) - 1; f++) for (let k = 0; k < 2; k++) b.box(0.1, 1.2, 0.9, C.glassDark, x - 3.52, 5 + f * 2.8, z - w * (0.3 + k * 0.4));
    z -= w + 0.3;
  }
  if (v === 0) { b.box(4, 16, 4, 0xd8d2c4, 30, 12, -20).cone(3.2, 7, C.slate, 30, 23.5, -20, 0, PI / 4, 0, { seg: 4 }).cyl(0.9, 0.9, 0.2, C.white, 27.95, 16, -20, 0, 0, PI / 2); }
  for (let i = 0; i < 7; i++) { const x = 28 + rng() * 10, zz = -rng() * CHUNK, y = 5.5 + (x - 28) * 0.3; b.cyl(0.25, 0.3, 2, C.woodDark, x, y + 1, zz).sph(1.8 + rng(), i % 2 ? C.leaf : C.green, x, y + 3.4, zz, 1, 1.1, 1, { seg: 7 }); }
  return b.build({ receive: false });
});
// a flower bed set in the pavement: a clipped green dolphin leaping out of a bank of flowers
const topiary = () => lite('topiary', () => {
  const b = new Builder(0.85), L = 0x4fa85a, D = 0x3d8b4f;
  b.cyl(0.92, 1.0, 0.34, 0xf2ead8, 0, 0.17, 0, 0, 0, 0, { seg: 16 }).cyl(0.8, 0.8, 0.05, 0x5a4030, 0, 0.34, 0, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt(i); b.sph(0.15, i % 3 === 0 ? D : [0xff5a8a, 0xffd23f, 0xffffff, 0xc77dff][i % 4], Math.cos(a) * r, 0.42 + (0.8 - r) * 0.2, Math.sin(a) * r, 1, 0.9, 1, { seg: 6 }); }
  for (let i = 0; i < 7; i++) { const t = i / 6, a = -0.6 + t * 2.3; b.sph(0.3 - Math.abs(t - 0.6) * 0.3, i % 2 ? L : 0x5cb866, Math.cos(a) * -0.62, 0.72 + Math.sin(a) * 0.72, 0, 1, 1, 0.9, { seg: 8 }); }
  b.cone(0.13, 0.36, L, 0.5, 1.28, 0, 0, 0, -2.0, { seg: 7 }).cone(0.16, 0.42, D, -0.16, 1.68, 0, 0, 0, 0.5, { seg: 5 }).sph(0.14, L, -0.62, 0.34, 0.14, 1.4, 0.4, 1, { seg: 6 });
  for (const s of [-1, 1]) b.sph(0.055, 0xffffff, 0.3, 1.42, s * 0.2, 1, 1, 0.6, { seg: 6, grad: 1 }).sph(0.028, 0x1b1f24, 0.32, 1.42, s * 0.235, 1, 1, 0.6, { seg: 5, grad: 1 });
  return b.build({ cast: true });
});
// the bandstand: it stands on its own iron legs out over the water, with the band in
const bandstand = () => lite('bandstand', () => {
  const b = new Builder(0.84), W = 0xfffaf0, G = 0x2a8f86, R = 3.6; b.detail = 0.75;
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; b.cyl(0.2, 0.24, 4.2, 0x3f5f60, Math.cos(a) * 3.1, -2.2, Math.sin(a) * 3.1, 0, 0, 0, { seg: 7 }); }
  b.cyl(R, R, 0.3, 0xe6c08c, 0, 0.0, 0, 0, PI / 8, 0, { seg: 8 }).cyl(R + 0.12, R - 0.2, 0.36, G, 0, -0.26, 0, 0, PI / 8, 0, { seg: 8 }).cyl(R - 0.5, R - 0.4, 0.34, 0xc9603c, 0, 0.3, 0, 0, PI / 8, 0, { seg: 8 });
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4 + PI / 8, a2 = a + PI / 4, x = Math.cos(a) * 3.2, z = Math.sin(a) * 3.2, mx = (x + Math.cos(a2) * 3.2) / 2, mz = (z + Math.sin(a2) * 3.2) / 2, len = 2.45, ry = -Math.atan2(Math.sin(a2) - Math.sin(a), Math.cos(a2) - Math.cos(a));
    b.cyl(0.09, 0.11, 3.2, W, x, 1.75, z, 0, 0, 0, { seg: 8 }).sph(0.14, C.gold, x, 3.3, z, 1, 0.7, 1, { seg: 8 }).cyl(0.17, 0.19, 0.4, G, x, 0.35, z, 0, 0, 0, { seg: 8 });
    b.box(len, 0.09, 0.12, G, mx, 1.12, mz, 0, ry, 0).box(len, 0.06, 0.06, W, mx, 0.4, mz, 0, ry, 0); for (let k = -3; k <= 3; k++) b.box(0.05, 0.7, 0.05, W, mx + Math.cos(-ry) * k * 0.32, 0.75, mz + Math.sin(-ry) * k * 0.32, 0, ry, 0, { sharp: true });
    b.box(len, 0.3, 0.12, W, mx, 3.42, mz, 0, ry, 0); b.at(mx, 3.3, mz, ry, () => scallopsInto(b, -len / 2, len / 2, 6, -0.04, 0, C.gold, W, 0.2, 0.08));
  }
  const roof = new THREE.CylinderGeometry(1.1, 4.1, 1.5, 8, 1, true).toNonIndexed(); b.add(roof, (x, y, z, i) => (Math.floor(i / 6) % 2 ? G : W), 0, 4.3, 0, 0, PI / 8, 0);
  b.cyl(1.0, 1.0, 0.7, W, 0, 5.3, 0, 0, PI / 8, 0, { seg: 8 }).add(new THREE.SphereGeometry(1.3, 16, 8, 0, PI * 2, 0, PI / 2), G, 0, 5.6, 0, 0, 0, 0, 1, 1.05, 1).sph(0.2, C.gold, 0, 7.05, 0, 1, 1, 1, { seg: 9 }).cone(0.07, 0.8, C.gold, 0, 7.5, 0);
  for (let i = 0; i < 8; i++) b.sph(0.13, 0xfff1c2, Math.cos(i * PI / 4) * 3.85, 3.62, Math.sin(i * PI / 4) * 3.85, 1, 1, 1, { seg: 6, glow: true, grad: 1 });
  for (const [x, z, s] of [[0.5, 0, 1.5], [-0.7, 1.2, 1.35], [-0.7, -1.2, 1.35], [-1.6, 0.1, 1.35]]) seagullInto(b, x, 0.48, z, s, PI / 2, { hat: 'cap' });
  return b.build({ material: MAT.double, receive: false });
});
const cafeSet = () => prefab('cafe', () => {
  const b = new Builder(0.85);
  b.cyl(0.5, 0.5, 0.05, C.white, 0, 0.75, 0).cyl(0.04, 0.04, 0.75, C.steel, 0, 0.375, 0).cyl(0.25, 0.28, 0.04, C.steel, 0, 0.02, 0);
  b.cyl(0.03, 0.03, 1.7, C.white, 0, 1.6, 0);
  const par = new THREE.ConeGeometry(1.25, 0.5, 8, 1, true).toNonIndexed();
  b.add(par, (x, y, z, i) => (Math.floor(i / 6) % 2 ? C.coral : C.cream), 0, 2.55, 0);
  for (const sx of [-1, 1]) b.at(sx * 0.85, 0, 0, sx > 0 ? -PI / 2 : PI / 2, () => {
    b.box(0.42, 0.04, 0.42, C.aqua, 0, 0.45, 0).box(0.42, 0.5, 0.04, C.aqua, 0, 0.72, -0.2);
    for (const a of [-1, 1]) for (const c of [-1, 1]) b.box(0.035, 0.45, 0.035, C.steel, a * 0.18, 0.225, c * 0.18);
  });
  b.cyl(0.06, 0.05, 0.12, C.red, 0.15, 0.84, 0.1).cyl(0.06, 0.05, 0.12, C.yellow, -0.18, 0.84, -0.05);
  return b.build({ cast: true, material: MAT.double });
});
const pillarBox = () => prefab('pillarbox', () => {
  const b = new Builder(0.85);
  b.cyl(0.3, 0.32, 0.12, C.black, 0, 0.06, 0).cyl(0.27, 0.27, 1.25, C.red, 0, 0.74, 0).cyl(0.31, 0.31, 0.08, C.red, 0, 1.38, 0).dome(0.3, C.red, 0, 1.42, 0, 0, 0, 0, 1, 0.45, 1);
  b.box(0.3, 0.05, 0.03, C.black, 0, 1.1, 0.265).box(0.22, 0.26, 0.02, C.white, 0, 0.82, 0.27);
  return b.build({ cast: true });
});
const groyne = () => prefab('groyne', () => {
  const b = new Builder(0.7);
  for (let i = 0; i < 14; i++) { const h = 2.6 - i * 0.12; b.cyl(0.2, 0.22, h + 2, 0x5c4a38, -i * 1.25, WATER_Y + h / 2 - 1, (i % 2) * 0.12, 0, 0, 0, { seg: 7 }); }
  b.box(17, 0.5, 0.14, 0x6b563f, -8, WATER_Y + 0.9, 0.2, 0, 0, -0.05);
  b.cyl(0.07, 0.07, 2.6, C.woodDark, -16.5, WATER_Y + 2, 0).box(0.5, 0.5, 0.06, C.red, -16.5, WATER_Y + 3.2, 0, 0, 0, PI / 4);
  return b.build({ receive: false });
});
const rowBoat = (col) => prefab('rowboat' + col, () => {
  const b = new Builder(0.8);
  b.dome(1, (x, y) => (y > -0.12 ? col : C.white), 0, 0.35, 0, 0, 0, 0, 0.75, 0.6, 2.0, { t0: PI / 2, tl: PI / 2, seg: 12 });
  b.add(new THREE.TorusGeometry(1, 0.06, 5, 16), C.woodDark, 0, 0.35, 0, PI / 2, 0, 0, 0.75, 2.0, 1);
  b.add(new THREE.CylinderGeometry(1, 1, 0.04, 14), 0x8a6a48, 0, 0.12, 0, 0, 0, 0, 0.6, 1, 1.8);
  for (const z of [-0.8, 0.1, 0.9]) b.box(1.3, 0.06, 0.26, C.woodLight, 0, 0.3, z);
  for (const sx of [-1, 1]) b.box(0.06, 0.04, 2.4, C.woodLight, sx * 0.9, 0.48, 0.2, 0.08, sx * 0.25, 0);
  return b.build({ receive: false });
});
const buoy = (col) => prefab('buoy' + col, () => {
  const b = new Builder(0.8);
  b.cyl(0.55, 0.7, 0.5, col, 0, 0.15, 0).cone(0.55, 1.1, col, 0, 0.95, 0).cyl(0.05, 0.05, 0.6, C.iron, 0, 1.7, 0).sph(0.12, 0xfff3a0, 0, 2.05, 0, 1, 1, 1, { glow: true, grad: 1 });
  b.cyl(0.72, 0.72, 0.1, C.white, 0, 0.42, 0);
  return b.build({ receive: false });
});
const dinghy = (col) => prefab('dinghy' + col, () => {
  const b = new Builder(0.85);
  b.dome(1, C.white, 0, 0.45, 0, 0, 0, 0, 0.8, 0.7, 2.3, { t0: PI / 2, tl: PI / 2, seg: 12 });
  b.add(new THREE.CylinderGeometry(1, 1, 0.05, 14), C.woodLight, 0, 0.4, 0, 0, 0, 0, 0.76, 1, 2.25);
  b.cyl(0.05, 0.05, 5.4, C.woodLight, 0, 3.1, -0.3).box(0.06, 0.06, 2.6, C.woodLight, 0, 1.0, 1.0);
  b.flat([[[0, 5.6, -0.25], [0, 1.1, -0.25], [0, 1.1, 2.3]], [[0, 4.8, -0.36], [0, 1.0, -2.1], [0, 1.0, -0.36]]], col);
  return b.build({ material: MAT.double, receive: false });
});
const rocks = () => prefab('rocks', () => {
  const b = new Builder(0.7), rng = makeRng(5);
  for (let i = 0; i < 7; i++) b.add(new THREE.DodecahedronGeometry(0.9 + rng() * 1.3), i % 2 ? 0x6f7477 : 0x858a8c, (rng() - 0.5) * 6, WATER_Y + rng() * 0.6, (rng() - 0.5) * 5, rng() * 3, rng() * 3, 0, 1, 0.7, 1);
  return b.build({ receive: false });
});

// ---------- pier ----------
const sidePlatform = () => prefab('sideplat', () => {
  // a 13 x 16 deck that juts out from the pier (built for the right-hand side; mirror for the left)
  const b = new Builder(0.8), W = 13, D = 16, x0 = DECK_HALF;
  b.box(W, 0.3, D, 0xa9855a, x0 + W / 2, -0.16, 0);
  for (let i = 0; i < 16; i++) b.box(W, 0.012, 0.05, 0x7a5d3e, x0 + W / 2, 0.0, -D / 2 + 0.5 + i, 0, 0, 0, { grad: 1 });
  for (const ix of [2, 11]) for (const iz of [-6, 0, 6]) b.cyl(0.25, 0.28, 4.4, 0x5a4634, x0 + ix, -2.5, iz, 0, 0, 0, { seg: 8 });
  // railings on three sides
  const post = (x, z) => b.box(0.1, 1.1, 0.1, C.white, x, 0.55, z);
  for (let i = 0; i <= 6; i++) { post(x0 + 1 + i * 2, -D / 2 + 0.1); post(x0 + 1 + i * 2, D / 2 - 0.1); }
  for (let i = 0; i <= 8; i++) post(x0 + W - 0.1, -D / 2 + i * 2);
  for (const z of [-D / 2 + 0.1, D / 2 - 0.1]) b.box(W - 0.5, 0.07, 0.14, 0x2a7a72, x0 + W / 2 + 0.2, 1.1, z).box(W - 0.5, 0.05, 0.05, C.white, x0 + W / 2 + 0.2, 0.6, z);
  b.box(0.14, 0.07, D, 0x2a7a72, x0 + W - 0.1, 1.1, 0).box(0.05, 0.05, D, C.white, x0 + W - 0.1, 0.6, 0);
  return b.build({ cast: false });
});
function ferris() {
  const key = 'ferris';
  if (!cache.has(key)) {
    const g = new THREE.Group(), R = 8.5, HUB = 10.5;
    const b = new Builder(0.85);
    for (const sz of [-1, 1]) for (const sx of [-1, 1]) b.box(0.4, 11.6, 0.4, C.white, sx * 2.6, HUB / 2, sz * 1.5, 0, 0, sx * 0.245);
    for (const sz of [-1, 1]) b.box(5.6, 0.3, 0.3, C.white, 0, 3.4, sz * 1.5).box(8.4, 0.4, 0.6, C.navy, 0, 0.2, sz * 1.5);
    b.cyl(0.5, 0.5, 3.6, C.red, 0, HUB, 0, PI / 2, 0, 0).box(3, 2.2, 2.4, C.coral, -3.6, 1.1, 0).prism(3.4, 0.9, 2.8, C.white, -3.6, 2.2, 0, PI / 2);
    g.add(b.build({ material: MAT.double }));
    const wheel = new THREE.Group(); wheel.position.y = HUB; wheel.name = 'wheel';
    const wb = new Builder(1);
    for (const sz of [-1, 1]) {
      wb.tor(R, 0.14, C.white, 0, 0, sz * 0.9, 0, 0, 0, { seg: 36 }).tor(R * 0.55, 0.08, C.white, 0, 0, sz * 0.9, 0, 0, 0, { seg: 28 });
      for (let i = 0; i < 12; i++) wb.box(0.1, R, 0.1, i % 2 ? C.red : C.white, Math.sin(i * PI / 6) * R / 2, Math.cos(i * PI / 6) * R / 2, sz * 0.9, 0, 0, -i * PI / 6);
    }
    for (let i = 0; i < 12; i++) {
      wb.cyl(0.07, 0.07, 1.9, C.steel, Math.sin(i * PI / 6) * R, Math.cos(i * PI / 6) * R, 0, PI / 2, 0, 0, { seg: 6 });
      wb.sph(0.2, i % 2 ? 0xffe27a : 0xff8a8a, Math.sin((i + 0.5) * PI / 6) * R, Math.cos((i + 0.5) * PI / 6) * R, 1.0, 1, 1, 1, { glow: true, seg: 6 });
    }
    wheel.add(wb.build());
    const cols = [C.red, C.yellow, C.teal, C.pink, C.blue, C.orange];
    for (let i = 0; i < 12; i++) {
      const gb = new Builder(0.85), col = cols[i % 6];
      gb.cyl(0.03, 0.03, 0.7, C.steel, 0, -0.35, 0).cyl(0.75, 0.6, 0.8, col, 0, -1.3, 0, 0, 0, 0, { seg: 10 }).cone(0.95, 0.45, C.white, 0, -0.55, 0, 0, 0, 0, { seg: 10 });
      gb.cyl(0.78, 0.78, 0.08, C.white, 0, -0.92, 0, 0, 0, 0, { seg: 10 });
      const gm = gb.build(); gm.position.set(Math.sin(i * PI / 6) * R, Math.cos(i * PI / 6) * R, 0); gm.name = 'gondola';
      wheel.add(gm);
    }
    g.add(wheel);
    cache.set(key, g);
  }
  return cache.get(key).clone();
}
const helter = () => prefab('helter', () => {
  const b = new Builder(0.85), H = 11;
  const stripe = (x, y, z) => (Math.floor(((Math.atan2(z, x) + PI) / (PI * 2)) * 8 + y * 0.5) % 2 ? C.red : C.cream);
  b.add(new THREE.CylinderGeometry(1.7, 2.6, H, 24, 12), stripe, 0, H / 2, 0, 0, 0, 0, 1, 1, 1, { grad: 0.9 });
  b.cyl(2.1, 1.8, 0.4, C.navy, 0, H + 0.2, 0, 0, 0, 0, { seg: 16 }).cyl(1.5, 1.5, 1.4, C.cream, 0, H + 1.1, 0, 0, 0, 0, { seg: 12 });
  b.cone(2.2, 2.2, C.navy, 0, H + 2.9, 0, 0, 0, 0, { seg: 12 }).sph(0.25, C.gold, 0, H + 4.1, 0).cyl(0.03, 0.03, 1.4, C.gold, 0, H + 4.8, 0);
  b.flat([[[0, H + 5.5, 0], [0, H + 5.0, 0], [0.9, H + 5.25, 0]]], C.yellow);
  // spiral slide
  const N = 44;
  for (let i = 0; i < N; i++) {
    const t = i / N, a = t * PI * 5, y = H - 0.5 - t * (H - 1.2), r = 1.7 + (0.9 * t) + 0.75;
    b.box(1.2, 0.1, 1.15, C.yellow, Math.cos(a) * r, y, Math.sin(a) * r, 0, -a, 0, { grad: 1 });
    b.box(0.08, 0.5, 1.15, C.teal, Math.cos(a) * (r + 0.6), y + 0.25, Math.sin(a) * (r + 0.6), 0, -a, 0, { grad: 1 });
  }
  b.box(1.2, 2.0, 0.2, C.navy, 0, 1.0, 2.55).box(1.5, 0.3, 0.3, C.gold, 0, 2.2, 2.55);
  return b.build({ material: MAT.double });
});
function carousel() {
  const key = 'carousel';
  if (!cache.has(key)) {
    const g = new THREE.Group(), b = new Builder(0.85);
    b.cyl(4.2, 4.4, 0.4, C.red, 0, 0.2, 0, 0, 0, 0, { seg: 20 }).cyl(0.5, 0.5, 4.2, C.cream, 0, 2.4, 0);
    const roof = new THREE.ConeGeometry(4.8, 2.2, 16, 1, true).toNonIndexed();
    b.add(roof, (x, y, z, i) => (Math.floor(i / 6) % 2 ? C.red : C.cream), 0, 5.6, 0);
    b.cyl(4.8, 4.8, 0.45, C.gold, 0, 4.4, 0, 0, 0, 0, { seg: 16, open: true }).sph(0.35, C.gold, 0, 6.9, 0);
    for (let i = 0; i < 16; i++) b.sph(0.14, 0xfff0a0, Math.cos(i * PI / 8) * 4.82, 4.4, Math.sin(i * PI / 8) * 4.82, 1, 1, 1, { glow: true, seg: 6 });
    g.add(b.build({ material: MAT.double }));
    const spin = new THREE.Group(); spin.name = 'spin';
    const sb = new Builder(0.85), cols = [C.white, C.pink, C.aqua, C.yellow];
    for (let i = 0; i < 8; i++) sb.at(Math.cos(i * PI / 4) * 3.2, 0.4 + (i % 2) * 0.5, Math.sin(i * PI / 4) * 3.2, -i * PI / 4, () => {
      sb.cyl(0.04, 0.04, 4, C.gold, 0, 2 - (i % 2) * 0.5, 0, 0, 0, 0, { seg: 6 });
      sb.cap(0.3, 0.8, cols[i % 4], 0, 1.1, 0, PI / 2, 0, 0).cap(0.16, 0.5, cols[i % 4], 0, 1.55, -0.62, -0.6, 0, 0).cap(0.14, 0.3, cols[i % 4], 0, 1.85, -0.92, PI / 2 - 0.3, 0, 0);
      for (const sx of [-1, 1]) for (const z of [-0.4, 0.4]) sb.cyl(0.07, 0.05, 0.7, cols[i % 4], sx * 0.15, 0.55, z, z < 0 ? -0.4 : 0.4, 0, 0, { seg: 6 });
      sb.box(0.5, 0.08, 0.5, C.red, 0, 1.42, 0.1).cap(0.06, 0.4, C.gold, 0, 1.2, 0.72, 0.9, 0, 0);
    });
    spin.add(sb.build());
    g.add(spin);
    cache.set(key, g);
  }
  return cache.get(key).clone();
}
const pavilion = () => prefab('pavilion', () => {
  const b = new Builder(0.85);
  b.box(10, 5, 11, 0xfdf3df, 0, 2.5, 0).box(10.4, 0.4, 11.4, C.white, 0, 5.2, 0).box(10.3, 0.5, 11.3, 0x2a7a72, 0, 0.25, 0);
  for (let i = 0; i < 4; i++) {
    const z = -4.1 + i * 2.75;
    b.box(0.12, 3.0, 1.7, C.glassDark, -5.02, 2.3, z).cyl(0.85, 0.85, 0.12, C.glassDark, -5.02, 3.8, z, 0, 0, PI / 2, { seg: 12 }).box(0.2, 4.4, 0.3, C.white, -5.05, 2.4, z + 1.37);
  }
  b.box(0.2, 4.4, 0.3, C.white, -5.05, 2.4, -5.47);
  for (const sz of [-1, 1]) {
    b.cyl(1.5, 1.5, 1.6, 0xfdf3df, -3.4, 6.2, sz * 3.9, 0, 0, 0, { seg: 10 }).sph(1.6, 0x2a7a72, -3.4, 7.3, sz * 3.9, 1, 1.25, 1, { seg: 12 }).cone(0.25, 1.6, C.gold, -3.4, 9.8, sz * 3.9);
  }
  b.sph(2.6, 0x2a7a72, 0.5, 5.6, 0, 1, 0.9, 1, { seg: 14 }).cyl(0.3, 0.3, 1.0, C.gold, 0.5, 8.3, 0).sph(0.4, C.gold, 0.5, 9.0, 0);
  const g = new THREE.Group(); g.add(b.build());
  const s = signMesh('PAVILION', 5.5, 0.9, '#22365c', '#fff3d6', '#ffc928'); s.position.set(-5.13, 4.7, 0); s.rotation.y = -PI / 2; g.add(s);
  return g;
});

// the Grand Pier's own side deck: painted boards in two blues, a white star let into the middle, and a frilly white rail
const pierDeck = (fun) => lite('pierDeck' + (fun ? 1 : 0), () => {
  const b = new Builder(0.8), W = 13, D = 16, x0 = DECK_HALF, c1 = fun ? 0x5a4a9a : 0xe8d6b4, c2 = fun ? 0x4a3a86 : 0xd6bf98, ac = fun ? 0xff5fae : 0xe5483a, rail = fun ? 0xffd86a : 0xfffaf0;
  b.box(W, 0.3, D, shadeHex(c2, 0.6), x0 + W / 2, -0.18, 0);
  for (let i = 0; i < 20; i++) b.box(W, 0.06, 0.74, i % 2 ? c1 : c2, x0 + W / 2, -0.01, -D / 2 + 0.4 + i * 0.8, 0, 0, 0, { grad: 1, sharp: true });
  b.add(new THREE.RingGeometry(4.6, 5.0, 40), ac, x0 + 6.5, 0.035, 0, -PI / 2, 0, 0).add(new THREE.RingGeometry(5.2, 5.35, 40), rail, x0 + 6.5, 0.035, 0, -PI / 2, 0, 0);
  for (const ix of [1.5, 6.5, 11.5]) for (const iz of [-6.5, 0, 6.5]) b.cyl(0.24, 0.28, 4.4, 0x4a5a5a, x0 + ix, -2.5, iz, 0, 0, 0, { seg: 8 });
  for (const iz of [-6.5, 6.5]) for (const [a, c] of [[1.5, 6.5], [6.5, 11.5]]) barInto(b, [x0 + a, -0.5, iz], [x0 + c, -2.6, iz], 0.12, 0x4a5a5a);
  const seg = (xa, za, xb, zb) => { const L = Math.hypot(xb - xa, zb - za), n = Math.round(L / 1.6), ry = -Math.atan2(zb - za, xb - xa); b.box(L, 0.1, 0.16, ac, (xa + xb) / 2, 1.12, (za + zb) / 2, 0, ry, 0).box(L, 0.06, 0.06, rail, (xa + xb) / 2, 0.2, (za + zb) / 2, 0, ry, 0).box(L, 0.05, 0.05, rail, (xa + xb) / 2, 0.86, (za + zb) / 2, 0, ry, 0);
    for (let i = 0; i <= n; i++) { const t = i / n, x = xa + (xb - xa) * t, z = za + (zb - za) * t; b.box(0.12, 1.2, 0.12, rail, x, 0.6, z).box(0.2, 0.14, 0.2, C.gold, x, 1.25, z); if (i < n) b.at(xa + (xb - xa) * (t + 0.5 / n), 0.5, za + (zb - za) * (t + 0.5 / n), ry, () => { b.tor(0.32, 0.03, rail, 0, 0.04, 0, 0, 0, 0, { seg: 8, tseg: 3 }).box(1.4, 0.03, 0.03, rail, 0, 0.04, 0, 0, 0, 0.42, { sharp: true }).box(1.4, 0.03, 0.03, rail, 0, 0.04, 0, 0, 0, -0.42, { sharp: true }); }); } };
  seg(x0 + 0.6, -D / 2 + 0.1, x0 + W - 0.1, -D / 2 + 0.1); seg(x0 + 0.6, D / 2 - 0.1, x0 + W - 0.1, D / 2 - 0.1); seg(x0 + W - 0.1, -D / 2 + 0.1, x0 + W - 0.1, D / 2 - 0.1);
  return b.build({ cast: false, material: MAT.double });
});
// the helter-skelter: a lighthouse-tall striped tower with a proper chute winding down it, windows, and somebody on a mat
const helter2 = () => lite('helter2', () => {
  const b = new Builder(0.86), H = 12.5, R = (y) => 2.5 - (y / H) * 1.0, cols = [0xf0404a, 0xfff6e4, 0xffc93a, 0xfff6e4];
  b.add(new THREE.CylinderGeometry(1.5, 2.5, H, 24, 12), (x, y, z) => cols[Math.floor((((Math.atan2(z, x) + PI) / (PI * 2)) * 8 + y * 0.32) % 4)], 0, H / 2, 0, 0, 0, 0, 1, 1, 1, { grad: 0.9 });
  b.cyl(2.9, 3.1, 0.4, 0x2f6fd8, 0, 0.2, 0, 0, 0, 0, { seg: 20 }).cyl(2.2, 1.7, 0.5, 0x2f6fd8, 0, H + 0.1, 0, 0, 0, 0, { seg: 18 }).cyl(1.35, 1.35, 1.6, 0xfff6e4, 0, H + 1.1, 0, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.cyl(0.08, 0.08, 1.7, C.gold, Math.cos(a) * 1.95, H + 1.15, Math.sin(a) * 1.95, 0, 0, 0, { seg: 6 }).box(0.5, 0.9, 0.12, i % 2 ? 0x2f6fd8 : 0x86d3ea, Math.cos(a + 0.39) * 1.33, H + 1.15, Math.sin(a + 0.39) * 1.33, 0, PI / 2 - a - 0.39, 0); }
  b.tor(1.95, 0.07, C.gold, 0, H + 0.75, 0, PI / 2, 0, 0, { seg: 20 }); canopyInto(b, 2.4, 2.4, 0, H + 1.95, 0, 0xf0404a, 0xfff6e4, 12, 0.3);
  b.sph(0.26, C.gold, 0, H + 4.4, 0, 1, 1, 1, { seg: 10 }).cyl(0.04, 0.04, 1.5, C.gold, 0, H + 5.1, 0).flat([[[0, H + 5.85, 0], [0, H + 5.15, 0], [1.2, H + 5.5, 0]]], 0x2f6fd8);
  const N = 72, T = [[], [], []];      // the chute: a floor and two sides
  const P = (t, k, yy) => { const a = t * PI * 5.4 + 0.6, y = H - 0.4 - t * (H - 0.9), r = R(y) + 0.1 + k; return [Math.cos(a) * r, y + yy, Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; const q = (k, a, c, d, e) => T[k].push([a, c, d], [a, d, e]); q(0, P(t0, 0, 0), P(t0, 1.15, 0), P(t1, 1.15, 0), P(t1, 0, 0)); q(1, P(t0, 1.15, -0.12), P(t0, 1.22, 0.5), P(t1, 1.22, 0.5), P(t1, 1.15, -0.12)); q(2, P(t0, 0, -0.14), P(t0, 1.15, -0.14), P(t1, 1.15, -0.14), P(t1, 0, -0.14)); }
  b.flat(T[0], 0xffd84a, 0, 0, 0, 0, 0, 0, { grad: 1 }).flat(T[1], 0x35b8ae, 0, 0, 0, 0, 0, 0, { grad: 1 }).flat(T[2], 0xd89a2a, 0, 0, 0, 0, 0, 0, { grad: 1 });
  for (const t of [0.2, 0.52]) { const a = t * PI * 5.4 + 0.6, p = P(t, 0.6, 0.1); b.at(p[0], p[1], p[2], PI - a, () => { b.box(0.7, 0.08, 0.9, 0x8a5fd8, 0, 0, 0); seagullInto(b, 0, 0.02, 0, 0.95, 0); }); }
  b.box(1.3, 2.2, 0.3, 0x2f6fd8, 0, 1.3, 2.4).cyl(0.65, 0.65, 0.3, 0x2f6fd8, 0, 2.4, 2.4, PI / 2, 0, 0, { seg: 16 }).box(0.9, 1.7, 0.1, 0x2a1a44, 0, 1.2, 2.55).cyl(0.45, 0.45, 0.1, 0x2a1a44, 0, 2.05, 2.55, PI / 2, 0, 0, { seg: 14 });
  return b.build({ material: MAT.double });
});
// The gallopers: a roundabout of prancing horses on brass poles, with a painted top, mirrors and bulbs.
function gallopers(fun) {
  const key = 'gallopers' + (fun ? 1 : 0);
  if (!cache.has(key)) {
    const g = new THREE.Group(), b = new Builder(0.86), A = fun ? 0x7a3ad0 : 0xf0404a, B2 = 0xfff6e4;
    b.cyl(4.5, 4.8, 0.45, A, 0, 0.22, 0, 0, 0, 0, { seg: 24 }).tor(4.55, 0.07, C.gold, 0, 0.45, 0, PI / 2, 0, 0, { seg: 28 }).cyl(4.3, 4.3, 0.05, 0xe6c08c, 0, 0.46, 0, 0, 0, 0, { seg: 24 });
    canopyInto(b, 5.0, 2.0, 0, 4.75, 0, A, B2, 16, 0.0);
    b.sph(0.4, C.gold, 0, 6.8, 0, 1, 1, 1, { seg: 10 }).cyl(0.05, 0.05, 1.3, C.gold, 0, 7.5, 0).flat([[[0, 8.15, 0], [0, 7.55, 0], [1.1, 7.85, 0]]], A);
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) * PI / 8; b.at(Math.sin(a) * 4.92, 4.55, Math.cos(a) * 4.92, a, () => { b.box(1.94, 0.62, 0.12, i % 2 ? B2 : 0x2fa89e, 0, 0, 0).cyl(0.36, 0.36, 0.13, C.gold, 0, 0.24, 0, PI / 2, 0, 0, { seg: 12 }).cyl(0.25, 0.25, 0.15, i % 2 ? 0x7fd0f0 : 0xffb0cc, 0, 0.24, 0, PI / 2, 0, 0, { seg: 12, grad: 1 }).cyl(0.3, 0.3, 0.06, i % 2 ? A : C.gold, -0.48, -0.3, 0, PI / 2, 0, 0, { seg: 10 }).cyl(0.3, 0.3, 0.06, i % 2 ? A : C.gold, 0.48, -0.3, 0, PI / 2, 0, 0, { seg: 10 }); for (const x of [-0.75, 0.75, 0]) b.sph(0.09, fun ? BULBS[(i + (x > 0 ? 1 : 0)) % 4] : 0xfff0a0, x, x ? 0.1 : -0.2, 0.1, 1, 1, 1, { glow: true, seg: 5, grad: 1 }); }); }
    g.add(b.build({ material: MAT.double }));
    const spin = new THREE.Group(); spin.name = 'spin';
    const sb = new Builder(0.86), COATS = [[0xfffaf2, 0xe8308a], [0xf2d2a0, 0x2fa89e], [0xbfe0ff, 0x5a3ad0], [0xffd0e0, 0xe5483a]];
    sb.detail = 0.55; sb.cyl(1.2, 1.3, 4.1, 0xfff0c8, 0, 2.4, 0, 0, 0, 0, { seg: 8 }); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4; sb.box(0.7, 2.6, 0.08, i % 2 ? 0x9fe0f0 : 0xd8f4ff, Math.sin(a) * 1.16, 2.5, Math.cos(a) * 1.16, 0, a, 0).cyl(0.07, 0.07, 4.1, C.gold, Math.sin(a - 0.39) * 1.28, 2.4, Math.cos(a - 0.39) * 1.28, 0, 0, 0, { seg: 6 }); }
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, c = COATS[i % 4]; galloperInto(sb, Math.cos(a) * 3.3, 0.55 + (i % 2) * 0.55, Math.sin(a) * 3.3, 1.12, -a, c[0], c[1], 3.4 - (i % 2) * 0.5, true); }
    spin.add(sb.build()); g.add(spin);
    cache.set(key, g);
  }
  return cache.get(key).clone();
}
// the pavilion theatre: a white wedding cake of a building with onion domes, arched windows and a glass porch. Its front faces -x.
const pavilion2 = () => lite('pavilion2', () => {
  const b = new Builder(0.86), W = 0xfffaf0, G = 0x2fa296, P = 0xffd6c4;
  b.box(9, 4.6, 11, P, 0.4, 2.5, 0).box(9.4, 0.5, 11.4, G, 0.4, 0.25, 0).box(9.5, 0.4, 11.5, W, 0.4, 4.95, 0).box(9.2, 0.7, 11.2, W, 0.4, 5.45, 0);
  for (let i = 0; i < 12; i++) b.box(0.3, 0.5, 0.5, G, -4.28, 5.45, -5 + i * 0.91, 0, 0, 0, { sharp: true }).cyl(0.2, 0.2, 0.3, W, -4.3, 5.95, -5 + i * 0.91, 0, 0, PI / 2, { seg: 8 });
  for (let i = 0; i < 6; i++) { const z = -4.5 + i * 1.8; b.cyl(0.17, 0.2, 4.2, W, -4.35, 2.6, z + 0.9 - 1.8 * (i === 0 ? 0 : 0), 0, 0, 0, { seg: 9 }).sph(0.26, C.gold, -4.35, 4.7, z + 0.9, 1, 0.6, 1, { seg: 8 }); if (Math.abs(z) > 1.5) b.box(0.12, 2.0, 1.05, 0x4f8fb0, -4.12, 2.0, z, 0, 0, 0, { grad: 0.8 }).cyl(0.52, 0.52, 0.12, 0xffe2a0, -4.12, 3.0, z, 0, 0, PI / 2, { seg: 14 }).box(0.16, 2.0, 0.07, W, -4.14, 2.0, z).box(0.16, 0.07, 1.05, W, -4.14, 2.95, z).box(0.3, 0.14, 1.3, W, -4.2, 0.95, z); }
  // the porch
  b.box(1.4, 0.3, 4.2, W, -4.9, 3.2, 0).box(1.2, 3.0, 0.2, W, -4.9, 1.6, -1.9).box(1.2, 3.0, 0.2, W, -4.9, 1.6, 1.9); for (const z of [-0.65, 0.65]) b.box(0.12, 2.5, 1.15, G, -4.35, 1.55, z).box(0.14, 1.2, 0.8, 0xffe2a0, -4.37, 1.9, z).sph(0.08, C.gold, -4.45, 1.3, z * 0.35, 1, 1, 1, { seg: 7 });
  b.at(-5.62, 3.35, 0, -PI / 2, () => { scallopsInto(b, -2.1, 2.1, 10, -0.1, 0, G, C.gold, 0.21, 0.08); for (let i = 0; i < 9; i++) b.sph(0.1, i % 2 ? 0xffffff : 0xffe27a, -2.0 + i * 0.5, 0.2, 0.05, 1, 1, 1, { glow: true, seg: 6, grad: 1 }); });
  // domes: two on the front corners, one great one
  const dome = (x, y, z, r, h) => { b.cyl(r, r, h, W, x, y + h / 2, z, 0, 0, 0, { seg: 12 }).cyl(r * 1.14, r * 1.05, 0.2, C.gold, x, y + h, z, 0, 0, 0, { seg: 12 }); const p = [[1.0, 0], [1.16, 0.3], [1.12, 0.62], [0.86, 0.98], [0.45, 1.3], [0.16, 1.62], [0.0, 1.95]].map(([q, k]) => new THREE.Vector2(q * r, k * r)); b.add(new THREE.LatheGeometry(p, 14), (px, py, pz) => (Math.floor(((Math.atan2(pz - z, px - x) + PI) / (PI * 2)) * 14 + 0.001) % 2 ? G : 0x49bdb0), x, y + h + 0.08, z); b.sph(r * 0.13, C.gold, x, y + h + r * 2.0, z, 1, 1, 1, { seg: 8 }).cone(r * 0.06, r * 0.7, C.gold, x, y + h + r * 2.35, z); for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.box(r * 0.3, h * 0.62, 0.08, 0x4f8fb0, x + Math.cos(a) * r, y + h * 0.5, z + Math.sin(a) * r, 0, PI / 2 - a, 0); } };
  dome(-3.2, 5.8, -4.3, 1.15, 1.5); dome(-3.2, 5.8, 4.3, 1.15, 1.5); dome(0.6, 5.8, 0, 2.5, 1.5);
  const g = new THREE.Group(); g.add(b.build({ material: MAT.double }));
  const s = signMesh('PAVILION', 3.9, 0.8, '#22365c', '#fff3d6', '#ffc928'); s.position.set(-5.63, 3.85, 0); s.rotation.y = -PI / 2; g.add(s);
  return g;
});
// a paddle steamer on a day trip: her nose is toward +z
const steamer = () => lite('steamer', () => {
  const b = new Builder(0.84), W = 0xfffaf0, R = 0xe5483a; b.detail = 0.8;
  hullInto(b, 0, -0.5, 0, 17, 4.4, 2.0, (k) => [0x2a4a7a, 0x2a4a7a, 0x23406c, 0x23406c, W, 0x23406c][k], 0, 0xd9a868, 0xe2b880);
  b.box(3.4, 1.3, 9.5, W, 0, 1.95, -0.8).box(3.8, 0.14, 10.4, 0xe2b880, 0, 2.65, -0.8).box(2.2, 1.1, 3.2, W, 0, 3.2, 1.2).box(2.6, 0.14, 3.7, R, 0, 3.8, 1.2);
  for (const sx of [-1, 1]) { for (let i = 0; i < 9; i++) b.cyl(0.2, 0.2, 0.08, 0x5f93b4, sx * 1.72, 2.05, -5 + i * 1.05, 0, 0, PI / 2, { seg: 10 }); b.cyl(1.7, 1.7, 0.9, R, sx * 2.35, 1.1, -0.6, 0, 0, PI / 2, { seg: 18 }).cyl(1.45, 1.45, 0.94, W, sx * 2.36, 1.1, -0.6, 0, 0, PI / 2, { seg: 18 }).cyl(0.4, 0.4, 1.0, C.gold, sx * 2.36, 1.1, -0.6, 0, 0, PI / 2, { seg: 12 }); for (let k = 0; k < 7; k++) { const a = k * PI / 6; b.box(0.1, 1.0, 0.14, R, sx * 2.82, 1.1 + Math.sin(a) * 0.85, -0.6 + Math.cos(a) * 0.85, PI / 2 - a, 0, 0, { sharp: true }); } b.box(0.05, 0.08, 10.2, C.white, sx * 1.85, 3.35, -0.8); for (let i = 0; i < 8; i++) b.box(0.05, 0.7, 0.05, W, sx * 1.85, 3.0, -5.8 + i * 1.4, 0, 0, 0, { sharp: true }); }
  for (const z of [-1.6, -3.8]) b.cyl(0.42, 0.46, 2.9, 0xffc93a, 0, 4.0, z, -0.08, 0, 0, { seg: 12 }).cyl(0.45, 0.45, 0.5, 0x23303c, 0, 5.25, z - 0.1, -0.08, 0, 0, { seg: 12 }).cyl(0.47, 0.47, 0.22, R, 0, 4.75, z - 0.06, -0.08, 0, 0, { seg: 12 });
  for (let i = 0; i < 4; i++) b.sph(0.5 + i * 0.22, 0xf4f6f8, 0.1 * i, 6.2 + i * 0.7, -2.2 - i * 0.9, 1, 0.8, 1, { seg: 8 });
  b.cyl(0.06, 0.08, 5, 0xd9a868, 0, 4.2, 5.2).cyl(0.06, 0.08, 4.4, 0xd9a868, 0, 4.4, -6.6); barInto(b, [0, 6.6, 5.2], [0, 5.6, -1.6], 0.03, C.rope); for (let i = 0; i < 6; i++) b.flat([[[0, 6.55 - i * 0.14, 4.8 - i], [0, 6.4 - i * 0.14, 4.1 - i], [0, 5.95 - i * 0.14, 4.4 - i]]], [R, 0xffc93a, 0x35b8ae, 0x5a9af0][i % 4]);
  b.box(1.4, 0.05, 3, 0xffffff, 0, 3.95, -7); seagullInto(b, 0, 3.86, 2.4, 0.9, 0, { hat: 'cap' });
  return b.build({ material: MAT.double, receive: false });
});

// ---------- harbour ----------
const quay = () => lite('quay', () => {
  // cobbles, a granite edge, a pair of rails with a wagon now and then, puddles full of sunset, and proper mooring posts
  const b = new Builder(0.75), rng = makeRng(61);
  b.box(50, 3.8, CHUNK, 0x8a8078, DECK_HALF + 25, -1.92, -CHUNK / 2);
  const T = [[], [], []], q = (k, x, z, w, d, y = 0.015) => T[k].push([[x, y, z], [x + w, y, z], [x + w, y, z - d]], [[x, y, z], [x + w, y, z - d], [x, y, z - d]]);
  for (let r = 0; r < 40; r++) for (let c = 0; c < 9; c++) q(Math.floor(rng() * 3), DECK_HALF + 1.05 + c * 0.92 + (r % 2) * 0.46, -r - 0.04, 0.85, 0.9);
  b.flat(T[0], 0xb7a797, 0, 0, 0, 0, 0, 0, { grad: 1 }).flat(T[1], 0xa8988c, 0, 0, 0, 0, 0, 0, { grad: 1 }).flat(T[2], 0xc4b4a0, 0, 0, 0, 0, 0, 0, { grad: 1 });
  for (let i = 0; i < 20; i++) b.box(0.94, 0.12, 1.92, i % 2 ? 0xd8cbb8 : 0xc8baa8, DECK_HALF + 0.5, 0.0, -1 - i * 2); b.box(0.12, 0.13, CHUNK, 0xf2b23a, DECK_HALF + 0.12, 0.0, -CHUNK / 2, 0, 0, 0, { grad: 1 });
  for (const x of [11.6, 13.2]) b.box(0.12, 0.08, CHUNK, 0x9a8f8a, x, 0.05, -CHUNK / 2); for (let i = 0; i < 20; i++) b.box(2.4, 0.03, 0.34, 0x6a5444, 12.4, 0.02, -1 - i * 2, 0, 0, 0, { sharp: true });
  for (const [x, z, r] of [[6.9, -9, 0.9], [9.3, -26, 1.2], [6.6, -34, 0.6]]) b.cyl(r, r, 0.015, 0xffb48a, x, 0.02, z, 0, 0, 0, { seg: 14, grad: 1 }).cyl(r * 0.7, r * 0.6, 0.015, 0xffd0a8, x + r * 0.15, 0.026, z + 0.1, 0, 0, 0, { seg: 12, grad: 1 });
  for (let i = 0; i < 5; i++) {
    const z = -4 - i * 8;
    b.cyl(0.26, 0.34, 0.16, 0x2c3640, DECK_HALF + 0.55, 0.12, z, 0, 0, 0, { seg: 12 }).cyl(0.2, 0.24, 0.5, 0xd8402f, DECK_HALF + 0.55, 0.42, z, 0, 0, 0, { seg: 12 }).cyl(0.215, 0.225, 0.14, 0xfff6e6, DECK_HALF + 0.55, 0.45, z, 0, 0, 0, { seg: 12 }).sph(0.32, 0x2c3640, DECK_HALF + 0.55, 0.72, z, 1, 0.5, 1, { seg: 12 });
    if (i % 2 === 0) for (let k = 0; k < 3; k++) b.tor(0.27, 0.045, C.rope, DECK_HALF + 0.55, 0.24 + k * 0.08, z, PI / 2, 0, 0, { seg: 12 });
    b.tor(0.5, 0.17, C.rubber, DECK_HALF - 0.12, -1.0, z + 4, 0, PI / 2, 0, { seg: 12 });
  }
  return b.build();
});
const warehouse = (col, text) => lite('warehouse' + col + text, () => {
  // a net loft: brick below, painted boards above, a hoist under the gable, and big doors standing open on the day's catch
  const b = new Builder(0.85), w = 15, d = 13, h = 6.2, X = -d / 2, BR = 0xc0694b, lt = new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.35).getHex();
  b.box(d, h, w, BR, 0, h / 2, 0).box(d + 0.1, 0.5, w + 0.1, 0x8a7a6e, 0, 0.25, 0);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) if ((r * 7 + i * 3) % 4 < 2) b.box(0.05, 0.24, 0.7, r % 2 ? 0xd47a5a : 0xa8573c, X - 0.02, 0.8 + r * 0.42, -w / 2 + 0.8 + i * 1.68 + (r % 2) * 0.5, 0, 0, 0, { sharp: true });
  // two gables facing the water
  for (const sz of [-1, 1]) {
    const z = sz * w / 4; b.box(0.3, h - 3.4, w / 2 - 0.1, col, X - 0.05, 3.4 + (h - 3.4) / 2, z); for (let i = 0; i < 12; i++) b.box(0.08, h - 3.4, 0.09, lt, X - 0.22, 3.4 + (h - 3.4) / 2, z - w / 4 + 0.35 + i * 0.62, 0, 0, 0, { sharp: true });
    b.prism(w / 2, 2.7, d + 0.4, col, -0.1, h, z, PI / 2); for (const s of [-1, 1]) { const a = Math.atan2(2.7, w / 4); b.box(d + 1.0, 0.16, Math.hypot(2.7, w / 4) + 0.35, s > 0 ? 0x5f6f80 : 0x546474, -0.2, h + 1.38, z + s * w / 8, s * a, 0, 0); for (let k = 0; k < 4; k++) b.box(d + 1.02, 0.05, 0.1, 0x73859a, -0.2, h + 0.5 + k * 0.62, z + s * (w / 4 - 0.35 - k * 0.86), s * a, 0, 0, { sharp: true }); b.box(0.2, 0.2, Math.hypot(2.7, w / 4) + 0.3, 0xfff6e6, X - 0.7, h + 1.42, z + s * w / 8, s * a, 0, 0); }
    b.cyl(0.55, 0.55, 0.2, 0xfff6e6, X - 0.3, h + 1.1, z, 0, 0, PI / 2, { seg: 16 }).cyl(0.42, 0.42, 0.24, 0xffd98a, X - 0.3, h + 1.1, z, 0, 0, PI / 2, { seg: 14, grad: 1 }).box(0.26, 0.84, 0.06, 0xfff6e6, X - 0.32, h + 1.1, z).box(0.26, 0.06, 0.84, 0xfff6e6, X - 0.32, h + 1.1, z);
    b.box(1.8, 0.22, 0.22, 0x5a4030, X - 0.9, h + 2.35, z).cyl(0.02, 0.02, 1.4, C.rope, X - 1.6, h + 1.6, z).tor(0.13, 0.04, C.iron, X - 1.6, h + 0.85, z, 0, PI / 2, 0, { seg: 8 });
  }
  // the doors
  b.box(0.12, 3.6, 4.4, 0x3a2a30, X - 0.03, 1.8, 2.6).box(0.24, 0.34, 5.0, 0xfff6e6, X - 0.1, 3.5, 2.6); for (const s of [-1, 1]) { b.box(0.14, 3.3, 2.1, lt, X - 0.22, 1.75, 2.6 + s * 3.2).box(0.16, 0.16, 2.1, 0xfff6e6, X - 0.26, 2.7, 2.6 + s * 3.2).box(0.16, 0.16, 2.1, 0xfff6e6, X - 0.26, 0.8, 2.6 + s * 3.2).box(0.16, 0.16, 2.7, 0xfff6e6, X - 0.25, 1.75, 2.6 + s * 3.2, s * 0.75, 0, 0); }
  for (const [z, y, c] of [[1.3, 0, 0x2f7fe0], [2.6, 0, 0x35b8ae], [3.9, 0, 0xff7a55], [1.9, 0.7, 0xffc93a], [3.3, 0.7, 0x2f7fe0]]) b.box(0.9, 0.6, 1.1, c, X - 0.35, y + 0.35, z).sph(0.4, 0xd8eef8, X - 0.35, y + 0.66, z, 1, 0.35, 1.2, { seg: 8 });
  for (const z of [-2.6, -5.4]) b.box(0.14, 1.4, 1.5, 0xffd98a, X - 0.03, 1.9, z, 0, 0, 0, { grad: 0.8 }).box(0.2, 0.12, 1.8, 0xfff6e6, X - 0.08, 1.15, z).box(0.2, 0.12, 1.8, 0xfff6e6, X - 0.08, 2.62, z).box(0.18, 1.4, 0.08, 0xfff6e6, X - 0.06, 1.9, z).box(0.18, 0.08, 1.5, 0xfff6e6, X - 0.06, 1.9, z);
  const g = new THREE.Group(); g.add(b.build({ material: MAT.double }));
  const s = signMesh(text, 5.4, 0.9, '#fff3d6', '#22365c', '#e5383b'); s.position.set(X - 0.32, 4.3, 2.6); s.rotation.y = -PI / 2; g.add(s);
  return g;
});
// a terrace of fishermen's cottages, each its own colour, washing out and lamps lit; the front faces -x
const cottages = (v) => lite('cottages' + v, () => {
  const b = new Builder(0.85), K = [[0xff9a8a, 0x2f7fb8], [0xffe0a0, 0xd8503c], [0x9fdcd2, 0x7a4fa8], [0xb8ccf4, 0xe07a3a], [0xf8b8d0, 0x2f8f78]], n = 5, cw = 4.4;
  for (let i = 0; i < n; i++) {
    const [c, a] = K[(i + v * 2) % 5], z = (n / 2 - i - 0.5) * cw, h = 4.8 + ((i * 3 + v) % 3) * 0.7, X = -3.4, RC = i % 2 ? 0x6a7484 : 0xa85a44;
    b.box(6.6, h, cw, c, 0, h / 2, z).box(6.8, 0.4, cw + 0.04, 0x8a7a6e, 0, 0.2, z).prism(7.4, 2.4, cw + 0.02, RC, 0, h, z);
    for (let k = 0; k < 4; k++) b.box(1.1, 0.1, cw + 0.06, k % 2 ? shadeHex(RC, 1.15) : shadeHex(RC, 0.88), X - 0.05 + k * 0.92, h + 0.32 + k * 0.6, z, 0, 0, 0.575, { sharp: true });
    b.box(0.9, 2.0, 0.9, 0xc87455, 0.4, h + 2.6, z - cw / 2 + 0.6).box(1.1, 0.18, 1.1, 0xfff6e6, 0.4, h + 3.6, z - cw / 2 + 0.6); for (const s of [-1, 1]) b.cyl(0.14, 0.18, 0.5, 0xe89a68, 0.4 + s * 0.22, h + 3.9, z - cw / 2 + 0.6, 0, 0, 0, { seg: 8 });
    b.box(0.14, 2.1, 1.0, a, X, 1.3, z - 1.1).box(0.18, 2.3, 1.24, 0xfff6e6, X + 0.03, 1.35, z - 1.1).cyl(0.5, 0.5, 0.16, 0xffd98a, X - 0.02, 2.4, z - 1.1, 0, 0, PI / 2, { seg: 12, grad: 1 }).sph(0.07, C.gold, X - 0.12, 1.25, z - 0.75, 1, 1, 1, { seg: 6 }).box(0.6, 0.24, 1.3, 0xb7a797, X - 0.2, 0.12, z - 1.1);
    const win = (y, zz, lit) => { b.box(0.12, 1.15, 1.2, lit ? 0xffd98a : 0x5a7f9a, X - 0.02, y, zz, 0, 0, 0, lit ? { glow: true, grad: 0.85 } : { grad: 0.8 }).box(0.18, 1.15, 0.07, 0xfff6e6, X - 0.05, y, zz).box(0.18, 0.07, 1.2, 0xfff6e6, X - 0.05, y, zz).box(0.24, 0.12, 1.5, 0xfff6e6, X - 0.08, y - 0.62, zz).box(0.2, 0.1, 1.4, 0xfff6e6, X - 0.06, y + 0.62, zz); for (const s of [-1, 1]) b.box(0.1, 1.2, 0.34, a, X - 0.06, y, zz + s * 0.82); };
    win(1.7, z + 0.9, i % 2 === 0); win(3.9, z + 0.95, i % 3 === 1); win(3.9, z - 1.05, i % 3 === 0);
    b.box(0.3, 0.26, 1.3, 0xa87444, X - 0.2, 0.98, z + 0.9); for (let k = 0; k < 5; k++) b.sph(0.14, k % 2 ? 0xff5a7a : [0xffd23f, 0xffffff][i % 2], X - 0.22, 1.18, z + 0.42 + k * 0.24, 1, 1, 1, { seg: 6 });
  }
  barInto(b, [-3.7, 3.2, 8.5], [-5.6, 3.0, 2], 0.03, C.rope); for (let i = 0; i < 5; i++) { const t = (i + 0.7) / 5.6, x = -3.7 - 1.9 * t, z = 8.5 - 6.5 * t; b.box(0.04, 0.8 - (i % 2) * 0.25, 0.75, [0xffffff, 0xff7a6a, 0x5ab4f0, 0xffe08a, 0xffffff][i], x, 2.7 + (i % 2) * 0.12, z, 0, 0.28, 0); } b.cyl(0.06, 0.07, 3.1, 0x8a5a34, -5.6, 1.55, 2);
  return b.build({ receive: false });
});
const crane = () => lite('crane', () => {
  // a dockside crane: a portal on legs, a cab with a big window, and a real lattice jib holding a net of fish well clear of the boards
  const b = new Builder(0.85), Y = 0xffbe2e, D = 0xd8902a, I = 0x4a5560;
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) { barInto(b, [sx * 4.2, 0.6, sz * 4], [sx * 2.4, 11, sz * 2.4], 0.7, Y); b.box(1.6, 0.7, 1.4, I, sx * 4.2, 0.35, sz * 4); for (const k of [-0.45, 0.45]) b.cyl(0.36, 0.36, 0.5, 0x2c3640, sx * 4.2, 0.36, sz * 4 + k, PI / 2, 0, 0, { seg: 10 }); }
  for (const sz of [-1, 1]) { barInto(b, [-3.6, 4, sz * 3.4], [3.6, 4, sz * 3.4], 0.4, D); barInto(b, [-3.6, 4, sz * 3.4], [2.7, 9.5, sz * 2.6], 0.26, D); barInto(b, [3.6, 4, sz * 3.4], [-2.7, 9.5, sz * 2.6], 0.26, D); barInto(b, [sz * 3.6, 4, -3.4], [sz * 3.6, 4, 3.4], 0.4, D); }
  b.box(5.6, 0.7, 5.6, Y, 0, 11.2, 0).cyl(1.7, 1.9, 0.7, I, 0, 11.9, 0, 0, 0, 0, { seg: 14 }).box(5.4, 2.8, 4.2, 0x2fa296, 0.9, 13.6, 0).box(5.7, 0.3, 4.5, 0xfff6e6, 0.9, 15.1, 0).box(2.2, 2.3, 2.4, 0xfff6e6, -2.7, 13.3, 1.5).box(0.12, 1.4, 1.9, 0x86c8e6, -3.83, 13.5, 1.5).box(1.6, 1.4, 0.12, 0x86c8e6, -2.8, 13.5, 2.72).box(2.4, 0.2, 2.6, 0xe5483a, -2.7, 14.55, 1.5).box(2.2, 2.0, 3.6, I, 4.3, 13.2, 0);
  seagullInto(b, -2.7, 14.64, 1.5, 1.1, -0.6, { hat: 'cap' });
  const A = [-1.6, 14.8], B = [-17.4, 20.6], L = 9, pt = (t, u, s) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + u * (1.5 - t * 0.9), s * (0.75 - t * 0.4)];
  for (const s of [-1, 1]) { barInto(b, pt(0, 0, s), pt(1, 0, s), 0.26, Y); barInto(b, pt(0, 1, s), pt(1, 1, s), 0.2, Y); for (let i = 0; i < L; i++) barInto(b, pt(i / L, i % 2, s), pt((i + 1) / L, (i + 1) % 2, s), 0.13, D); }
  for (let i = 0; i <= L; i++) barInto(b, pt(i / L, i % 2, -1), pt(i / L, i % 2, 1), 0.12, D);
  barInto(b, [0.6, 15.2, 0], [1.6, 21, 0], 0.4, Y); barInto(b, [1.6, 21, 0], pt(0.95, 1, 0), 0.09, I); barInto(b, [1.6, 21, 0], [4.6, 14.4, 0], 0.12, I); b.sph(0.2, 0xff5a4a, 1.6, 21.3, 0, 1, 1, 1, { seg: 8, glow: true, grad: 1 });
  const hx = B[0] + 0.1; b.cyl(0.05, 0.05, 6.4, I, hx, 17.5, 0, 0, 0, 0, { seg: 6 }).cyl(0.36, 0.36, 0.3, 0xe5483a, hx, 14.2, 0, PI / 2, 0, 0, { seg: 12 }).tor(0.26, 0.08, I, hx, 13.75, 0, 0, 0, PI, { arc: PI * 1.4, seg: 9 });
  b.sph(1.1, 0x3aa89a, hx, 12.3, 0, 1, 0.92, 1, { seg: 10 }); for (let i = 0; i < 4; i++) b.tor(1.12, 0.05, 0xe8d6b0, hx, 12.3, 0, 0, i * PI / 4, 0, { seg: 14, tseg: 4 }); b.tor(1.12, 0.05, 0xe8d6b0, hx, 12.3, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 }).cone(0.5, 0.6, 0xe8d6b0, hx, 13.4, 0, 0, 0, 0, { seg: 8 }); for (let i = 0; i < 6; i++) b.sph(0.26, i % 2 ? 0xa8c4d8 : 0xffb08a, hx + Math.cos(i * 1.05) * 0.95, 12.2 + Math.sin(i * 2) * 0.4, Math.sin(i * 1.05) * 0.95, 1.4, 0.7, 0.7, { seg: 7 });
  return b.build({ receive: false });
});
const containerPile = (v) => prefab('cpile' + v, () => {
  const b = new Builder(0.8), rng = makeRng(40 + v), cols = [0x2f7fb6, 0xc65a3a, 0x3f9a78, 0xd9a13a, 0x7a4f9a, 0xb9433f, 0x4a6fa8];
  const one = (x, y, z, col, ry) => b.at(x, y, z, ry, () => {
    b.box(2.4, 2.5, 6.0, col, 0, 1.25, 0);
    for (let i = 0; i < 12; i++) for (const sx of [-1, 1]) b.box(0.05, 2.3, 0.2, col, sx * 1.21, 1.25, -2.75 + i * 0.5, 0, 0, 0, { grad: 0.7 });
    b.box(2.44, 0.1, 6.04, col, 0, 2.5, 0, 0, 0, 0, { grad: 0.6 }).box(0.04, 2.2, 0.04, C.iron, 0, 1.25, 3.02);
  });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const hgt = 1 + Math.floor(rng() * 3);
    for (let k = 0; k < hgt; k++) one(c * 2.7, k * 2.52, -r * 6.4, pick(rng, cols), (rng() - 0.5) * 0.04);
  }
  return b.build({ receive: false });
});
function trawler(col) {
  return prefab('trawler' + col, () => {
    const b = new Builder(0.82);
    b.dome(1, (x, y) => (y > 0.7 ? C.white : y > -0.1 ? col : 0x7a2f2a), 0, 1.3, 0, 0, 0, 0, 1.9, 1.7, 6.2, { t0: PI / 2, tl: PI / 2, seg: 16 });
    b.add(new THREE.TorusGeometry(1, 0.05, 5, 20), C.woodDark, 0, 1.3, 0, PI / 2, 0, 0, 1.9, 6.2, 2.4);
    b.add(new THREE.CylinderGeometry(1, 1, 0.08, 18), 0x9a7a54, 0, 1.2, 0, 0, 0, 0, 1.82, 1, 6.1);
    b.box(2.3, 2.2, 3.0, C.white, 0, 2.3, 1.6).box(2.6, 0.14, 3.4, col, 0, 3.45, 1.6).box(2.0, 0.6, 0.06, C.glassDark, 0, 2.8, 0.08);
    for (const sx of [-1, 1]) b.box(0.06, 0.6, 2.2, C.glassDark, sx * 1.16, 2.8, 1.5);
    b.box(1.2, 1.0, 1.2, C.white, 0, 4.0, 2.0).cyl(0.2, 0.25, 1.2, C.red, 0.5, 4.4, 2.9).cyl(0.06, 0.06, 5.5, C.woodLight, 0, 4.2, -1.6).box(0.08, 0.08, 4.4, C.woodLight, 0, 3.6, -3.4, 0.5, 0, 0);
    b.cyl(0.6, 0.6, 1.5, 0x3a8a80, 0, 1.65, -3.4, 0, 0, PI / 2, { seg: 10 });                // net drum
    for (let i = 0; i < 5; i++) b.sph(0.22, i % 2 ? C.orange : C.yellow, -1.2 + i * 0.6, 1.5, -4.6 + (i % 2) * 0.3, 1, 1, 1, { seg: 6 });
    b.at(0.9, 1.25, -1.0, 0.3, () => crateInto(b, 0.9, 0.6, 0.8));
    b.tor(0.3, 0.09, C.orange, -1.2, 2.4, 1.6, 0, PI / 2, 0, { seg: 10 }).sph(0.1, C.red, 0, 7.0, -1.6, 1, 1, 1, { glow: true });
    for (const sx of [-1, 1]) for (const z of [-2, 0.5, 3]) b.sph(0.35, 0x2c2f33, sx * 1.75, 0.9, z, 0.5, 1, 1, { seg: 6 });   // fenders
    return b.build({ receive: false });
  });
}
const lighthouse = () => prefab('lighthouse', () => {
  const b = new Builder(0.85);
  const stripe = (x, y) => (Math.floor((y + 30) / 4) % 2 ? C.red : C.white);
  for (let i = 0; i < 9; i++) b.add(new THREE.DodecahedronGeometry(3 + (i % 3)), i % 2 ? 0x6f7477 : 0x858a8c, Math.cos(i * 0.7) * 5, WATER_Y + 0.3, Math.sin(i * 0.7) * 5, i, i * 2, 0, 1, 0.6, 1);
  b.add(new THREE.CylinderGeometry(2.0, 3.2, 20, 16, 10), stripe, 0, 10.5, 0, 0, 0, 0, 1, 1, 1, { grad: 0.9 });
  b.cyl(3.0, 3.0, 0.4, C.iron, 0, 20.7, 0, 0, 0, 0, { seg: 16 }).cyl(1.6, 1.6, 2.6, 0xfff3b0, 0, 22.2, 0, 0, 0, 0, { glow: true, grad: 0.8, seg: 10 });
  b.cone(2.3, 2.0, C.red, 0, 24.5, 0, 0, 0, 0, { seg: 12 }).sph(0.35, C.gold, 0, 25.7, 0);
  for (let i = 0; i < 12; i++) b.box(0.08, 1.0, 0.08, C.iron, Math.cos(i * PI / 6) * 2.9, 21.4, Math.sin(i * PI / 6) * 2.9);
  b.tor(2.9, 0.06, C.iron, 0, 21.9, 0, PI / 2, 0, 0, { seg: 16 }).box(1.2, 2.2, 0.3, C.navy, 0, 1.6, 3.15);
  return b.build({ receive: false });
});
const netRack = () => prefab('netrack', () => {
  const b = new Builder(0.85);
  for (const sz of [-1, 1]) b.box(0.14, 2.6, 0.14, C.woodDark, 0, 1.3, sz * 2.2);
  b.box(0.12, 0.12, 4.8, C.woodDark, 0, 2.55, 0);
  b.add(new THREE.BoxGeometry(0.06, 2.0, 4.2, 1, 4, 10), (x, y, z, i) => (i % 3 ? 0x2f8f86 : 0x3fb0a4), 0, 1.45, 0, 0, 0, 0.12);
  for (let i = 0; i < 6; i++) b.sph(0.2, i % 2 ? C.orange : C.red, 0.3, 0.2, -2 + i * 0.8, 1, 1, 1, { seg: 6 });
  b.at(1.2, 0, 1.0, 0.4, () => crateInto(b, 1.0, 0.8, 1.0)).at(1.4, 0, -0.6, -0.2, () => crateInto(b, 0.8, 0.6, 0.8));
  return b.build({ cast: true });
});

// ---------- midnight funfair ----------
const BULBS = [0xffe27a, 0xff8ab0, 0x8ff0ff, 0xa6ff9a];
const FUN_PURPLE = 0x6a2fb0;
const bulbArch = () => prefab('bulbarch', () => {
  const b = new Builder(0.85), RX = 4.3, RY = 2.5, Y0 = 5.2;
  for (const sx of [-1, 1]) {
    b.box(0.5, 0.6, 0.5, C.navy, sx * RX, 0.3, 0).cyl(0.12, 0.15, 4.7, FUN_PURPLE, sx * RX, 2.9, 0, 0, 0, 0, { seg: 8 }).sph(0.2, C.gold, sx * RX, 5.3, 0);
    for (let i = 0; i < 6; i++) b.sph(0.085, BULBS[i % 4], sx * RX, 1.0 + i * 0.72, 0.16, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
  }
  b.add(new THREE.TorusGeometry(RX, 0.1, 6, 30, PI), FUN_PURPLE, 0, Y0, 0, 0, 0, 0, 1, RY / RX, 1);
  b.add(new THREE.TorusGeometry(RX - 0.5, 0.05, 6, 30, PI), C.gold, 0, Y0, 0, 0, 0, 0, 1, (RY - 0.4) / (RX - 0.5), 1);
  for (let i = 1; i < 24; i++) { const a = (PI * i) / 24; b.sph(0.1, BULBS[i % 4], Math.cos(a) * RX, Y0 + Math.sin(a) * RY, 0.14, 1, 1, 1, { glow: true, seg: 6, grad: 1 }); }
  // a glowing star at the top
  b.sph(0.26, 0xfff3b0, 0, Y0 + RY + 0.5, 0, 1, 1, 0.5, { glow: true, seg: 8, grad: 1 });
  for (let i = 0; i < 5; i++) { const a = (i * PI * 2) / 5 + PI / 2; b.cone(0.13, 0.5, 0xffe27a, Math.cos(a) * 0.42, Y0 + RY + 0.5 + Math.sin(a) * 0.42, 0, 0, 0, a - PI / 2, { glow: true, seg: 4, grad: 1 }); }
  return b.build({ cast: false });
});
// the big top: a tent with two peaks and swags, all lit up. Its way in faces -x.
const bigTop = () => lite('bigtop', () => {
  const b = new Builder(0.86), R = 5.4, A = 0xf0384a, W = 0xfff4de;
  const stripe = (x, y, z) => (Math.floor(((Math.atan2(z, x) + PI) / (PI * 2)) * 16) % 2 ? A : W);
  b.add(new THREE.CylinderGeometry(R, R + 0.2, 3.4, 32, 1, true), stripe, 0, 1.7, 0, 0, 0, 0, 1, 1, 1, { grad: 0.85 });
  // a roof that sags between its poles, like real canvas
  const n = 16, rings = [[R + 0.8, 3.5], [3.7, 4.7], [2.2, 6.2], [1.1, 7.9], [0.35, 9.4]], T = [[], []];
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n * 2; i++) { const a0 = (i / (n * 2)) * PI * 2, a1 = ((i + 1) / (n * 2)) * PI * 2, sag = (j, kk) => (j % 2 ? -0.16 * (1 - kk / 4) : 0.1), p = (kk, a, j) => [Math.cos(a) * rings[kk][0], rings[kk][1] + sag(j, kk), Math.sin(a) * rings[kk][0]]; const c = Math.floor(i / 2) % 2, q = [p(k, a0, i), p(k + 1, a0, i), p(k + 1, a1, i + 1), p(k, a1, i + 1)]; T[c].push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); }
  b.flat(T[0], W, 0, 0, 0, 0, 0, 0, { grad: 0.92 }).flat(T[1], A, 0, 0, 0, 0, 0, 0, { grad: 0.92 });
  for (let i = 0; i < 32; i++) { const a = (i / 32) * PI * 2; b.at(Math.sin(a) * (R + 0.82), 3.4, Math.cos(a) * (R + 0.82), a, () => b.cyl(0.6, 0.6, 0.07, i % 2 ? 0x6a2fb0 : C.gold, 0, 0, 0, PI / 2, 0, 0, { seg: 9 }).sph(0.12, BULBS[i % 4], 0.6, -0.1, 0.06, 1, 1, 1, { glow: true, seg: 6, grad: 1 })); }
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; for (let k = 1; k < 4; k++) for (let q = 0; q < 3; q++) { const u = q / 3, r = rings[k][0] + (rings[k + 1][0] - rings[k][0]) * u, y = rings[k][1] + (rings[k + 1][1] - rings[k][1]) * u; b.sph(0.09, BULBS[(q + k) % 4], Math.cos(a) * r, y + 0.16, Math.sin(a) * r, 1, 1, 1, { glow: true, seg: 5, grad: 1 }); } }
  b.cyl(0.4, 0.4, 0.3, C.gold, 0, 9.45, 0, 0, 0, 0, { seg: 10 }).cyl(0.08, 0.08, 2.0, C.gold, 0, 10.5, 0).flat([[[0, 11.5, 0], [0, 10.7, 0], [1.5, 11.1, 0]]], C.yellow).sph(0.24, 0xfff1b0, 0, 11.6, 0, 1, 1, 1, { seg: 8, glow: true, grad: 1 });
  // the way in: a laughing clown's... no, a smiling sun, with curtains
  b.box(0.4, 3.0, 3.4, 0x6a2fb0, -R - 0.15, 1.5, 0).box(0.3, 2.5, 2.2, 0xffb84a, -R - 0.24, 1.25, 0, 0, 0, 0, { glow: true, grad: 0.55 }); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) b.cap(0.2, 1.9 - i * 0.5, A, -R - 0.42, 1.35 + i * 0.25, s * (1.05 - i * 0.26)); b.cyl(0.2, 0.24, 3.3, C.gold, -R - 0.35, 1.65, s * 1.6, 0, 0, 0, { seg: 9 }).sph(0.32, 0xff6fb0, -R - 0.35, 3.5, s * 1.6, 1, 1, 1, { seg: 9, glow: true, grad: 0.8 }); }
  b.cyl(1.15, 1.15, 0.24, 0xffcf3a, -R - 0.6, 4.35, 0, 0, 0, PI / 2, { seg: 20 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.cone(0.24, 0.5, i % 2 ? 0xff8a3c : 0xffe27a, -R - 0.58, 4.35 + Math.cos(a) * 1.35, Math.sin(a) * 1.35, a, 0, 0, { seg: 4, glow: true, grad: 1 }); }
  b.at(-R - 0.72, 4.35, 0, -PI / 2, () => { for (const s of [-1, 1]) b.sph(0.2, 0xffffff, s * 0.38, 0.2, 0.02, 1, 1.2, 0.4, { seg: 9, grad: 1 }).sph(0.1, 0x1b1f24, s * 0.36, 0.18, 0.1, 1, 1.1, 0.4, { seg: 7, grad: 1 }).sph(0.18, 0xff8a6a, s * 0.66, -0.16, 0.02, 1, 0.8, 0.4, { seg: 8 }); b.tor(0.42, 0.06, 0x7a2a1a, 0, -0.1, 0.03, 0, 0, PI, { arc: PI, seg: 12 }); });
  const g = new THREE.Group(); g.add(b.build({ material: MAT.double }));
  const s = signMesh('BIG TOP', 3.2, 0.6, '#22365c', '#fff3d6', '#ffc928'); s.position.set(-R - 0.56, 2.85, 0); s.rotation.y = -PI / 2; g.add(s);
  return g;
});
const prizeBear = (b, x, y, z, c) => { b.sph(0.22, c, x, y + 0.2, z, 1, 1, 0.9, { seg: 7 }).sph(0.18, c, x, y + 0.5, z + 0.03, 1.1, 1, 1, { seg: 7 }).sph(0.08, 0xfff0d8, x, y + 0.46, z + 0.19, 1.1, 0.8, 0.8, { seg: 6 }).sph(0.03, 0x1b1f24, x, y + 0.49, z + 0.26, 1, 1, 1, { seg: 5 }); for (const s of [-1, 1]) b.sph(0.075, c, x + s * 0.15, y + 0.65, z, 1, 1, 0.6, { seg: 6 }).sph(0.08, c, x + s * 0.2, y + 0.26, z + 0.12, 1, 1, 1.2, { seg: 6 }).sph(0.09, 0xfff0d8, x + s * 0.12, y + 0.07, z + 0.2, 1, 1, 0.8, { seg: 6 }).sph(0.022, 0x1b1f24, x + s * 0.07, y + 0.55, z + 0.2, 1, 1, 1, { seg: 5 }); };
// a prize stall: ducks going round a trough, teddies on the shelf, and a front framed in bulbs. It faces +z.
const prizeStall = (v) => lite('prizeStall' + v, () => {
  const b = new Builder(0.88), A = [0xff4f8f, 0x2fb8d8, 0x8a4fe0][v], W = 0xfff4de; b.detail = 0.65;
  b.box(4.4, 0.24, 2.6, 0x4a3060, 0, 0.12, 0).box(4.2, 3.2, 0.14, 0x3a2468, 0, 1.8, -1.2); for (const sx of [-1, 1]) { b.box(0.14, 3.2, 2.3, A, sx * 2.05, 1.8, -0.05); for (let i = 0; i < 9; i++) b.cyl(0.12, 0.12, 0.34, i % 2 ? W : A, sx * 2.08, 0.4 + i * 0.34, 1.14, 0, 0, 0, { seg: 8, sharp: true, grad: 1 }); }
  for (let i = 0; i < 11; i++) b.box(0.38, 0.95, 0.14, i % 2 ? W : A, -1.9 + i * 0.38, 0.72, 1.1, 0, 0, 0, { sharp: true }); b.box(4.3, 0.14, 0.7, C.gold, 0, 1.24, 0.98).box(3.7, 0.06, 0.5, 0x6fd8f4, 0, 1.33, 0.94, 0, 0, 0, { glow: true, grad: 0.9 });
  for (let i = 0; i < 5; i++) { const x = -1.5 + i * 0.75; b.sph(0.17, 0xffd83a, x, 1.48, 0.94, 1.2, 0.8, 0.9, { seg: 8 }).sph(0.12, 0xffd83a, x + 0.1, 1.67, 0.96, 1, 1, 1, { seg: 8 }).cone(0.05, 0.12, 0xff8a2a, x + 0.24, 1.65, 0.97, 0, 0, -PI / 2, { seg: 5 }).sph(0.025, 0x1b1f24, x + 0.15, 1.7, 1.06, 1, 1, 1, { seg: 5 }).tor(0.05, 0.014, C.steel, x + 0.08, 1.84, 0.96, 0, 0, 0, { seg: 6 }); }
  for (const y of [1.75, 2.6]) { b.box(3.9, 0.08, 0.5, 0xc98a4a, 0, y, -0.92); for (let i = 0; i < 2; i++) prizeBear(b, -1.3 + i * 1.6 + (y > 2 ? 0.45 : 0), y + 0.04, -0.82, [0xd8a060, 0xff9ac8, 0x8fd0ff, 0xffe08a][(i + (y > 2 ? 2 : 0)) % 4]); }
  b.box(4.5, 0.9, 0.24, A, 0, 3.7, 1.1).cyl(0.85, 0.85, 0.24, A, 0, 3.9, 1.1, PI / 2, 0, 0, { seg: 20 }).box(4.7, 0.14, 0.36, C.gold, 0, 3.24, 1.1).box(4.5, 0.12, 2.7, shadeHex(A, 0.75), 0, 3.5, -0.2, 0.08, 0, 0); scallopsInto(b, -2.2, 2.2, 11, 3.18, 1.24, C.gold, W, 0.2, 0.06);
  starPt(b, 0, 4.36, 1.26, 0.3, 0xffe27a); for (let i = 0; i < 15; i++) b.sph(0.085, BULBS[i % 4], -2.1 + i * 0.3, 3.36, 1.28, 1, 1, 1, { glow: true, seg: 5, grad: 1 });
  const g = new THREE.Group(); g.add(b.build({ material: MAT.double }));
  const s = signMesh(['HOOK A DUCK', 'WIN A TEDDY', 'PRIZE EVERY TIME'][v], 3.6, 0.56, '#fff3d6', '#4a1f86', '#ffc928'); s.position.set(0, 3.75, 1.24); g.add(s);
  return g;
});
// The big wheel after dark: rings and spokes of light, and cabins with their lamps on.
function nightWheel() {
  const key = 'nightWheel';
  if (!cache.has(key)) {
    const g = new THREE.Group(), R = 8.6, HUB = 10.6, b = new Builder(0.86), W = 0xf2eaff;
    for (const sz of [-1, 1]) { for (const sx of [-1, 1]) { barInto(b, [sx * 4.2, 0.2, sz * 1.9], [0, HUB, sz * 1.5], 0.5, W); for (let i = 1; i < 9; i++) { const t = i / 9; b.sph(0.11, BULBS[i % 4], sx * 4.2 * (1 - t), 0.2 + (HUB - 0.2) * t, sz * (1.9 - 0.4 * t) + sz * 0.3, 1, 1, 1, { glow: true, seg: 5, grad: 1 }); } } barInto(b, [-2.7, 4, sz * 1.75], [2.7, 4, sz * 1.75], 0.3, 0x7a3ad0); }
    b.box(9.6, 0.5, 5, 0x7a3ad0, 0, 0.25, 0).box(9.8, 0.12, 5.2, C.gold, 0, 0.52, 0).cyl(0.7, 0.7, 3.8, 0xff4f8f, 0, HUB, 0, PI / 2, 0, 0, { seg: 14 }); starPt(b, 0, HUB, 1.95, 0.8, 0xfff1b0); b.at(0, HUB, -1.95, PI, () => starPt(b, 0, 0, 0, 0.8, 0xfff1b0));
    b.box(2.4, 2.2, 2.2, 0xff4f8f, -3.4, 1.6, 1.2).prism(2.9, 0.9, 2.6, W, -3.4, 2.7, 1.2).box(1.2, 0.9, 0.1, 0xffd98a, -3.4, 1.9, 2.32, 0, 0, 0, { glow: true, grad: 0.9 });
    g.add(b.build({ material: MAT.double }));
    const wheel = new THREE.Group(); wheel.position.y = HUB; wheel.name = 'wheel'; const wb = new Builder(1);
    for (const sz of [-1, 1]) {
      wb.tor(R, 0.15, W, 0, 0, sz * 0.95, 0, 0, 0, { seg: 40, tseg: 5 }).tor(R * 0.72, 0.09, 0xff6fb8, 0, 0, sz * 0.95, 0, 0, 0, { seg: 32, tseg: 5 }).tor(R * 0.32, 0.09, C.gold, 0, 0, sz * 0.95, 0, 0, 0, { seg: 20, tseg: 5 });
      for (let i = 0; i < 12; i++) { const a = i * PI / 6; wb.box(0.12, R, 0.12, i % 2 ? 0x9a6fe8 : W, Math.sin(a) * R / 2, Math.cos(a) * R / 2, sz * 0.95, 0, 0, -a, { sharp: true }); for (let k = 2; k < 7; k += 2) wb.sph(0.12, i % 2 ? 0xff8ab8 : 0x8ff0ff, Math.sin(a) * R * k / 7.4, Math.cos(a) * R * k / 7.4, sz * 1.06, 1, 1, 1, { glow: true, seg: 5 }); }
      for (let i = 0; i < 24; i++) { const a = i * PI / 12; wb.sph(0.17, BULBS[i % 4], Math.sin(a) * R, Math.cos(a) * R, sz * 1.1, 1, 1, 1, { glow: true, seg: 5 }); }
    }
    wheel.add(wb.build());
    const cols = [0xff5a5a, 0xffc93a, 0x35c8b8, 0xff7ab8, 0x5a9af4, 0xff9a3c];
    for (let i = 0; i < 12; i++) { const gb = new Builder(0.86), c = cols[i % 6]; gb.cyl(0.05, 0.05, 1.9, C.steel, 0, 0, 0, PI / 2, 0, 0, { seg: 6 }).cyl(0.03, 0.03, 0.7, C.steel, 0, -0.35, 0).cyl(0.85, 0.55, 0.8, c, 0, -1.5, 0, 0, 0, 0, { seg: 12 }).tor(0.85, 0.06, 0xfff4de, 0, -1.1, 0, PI / 2, 0, 0, { seg: 14 }); for (let k = 0; k < 4; k++) gb.cyl(0.03, 0.03, 0.6, C.gold, Math.cos(k * PI / 2) * 0.7, -0.85, Math.sin(k * PI / 2) * 0.7, 0, 0, 0, { seg: 5 }); gb.cone(1.0, 0.5, c, 0, -0.42, 0, 0, 0, 0, { seg: 12 }).cyl(1.0, 1.0, 0.1, 0xfff4de, 0, -0.66, 0, 0, 0, 0, { seg: 12 }).sph(0.14, 0xfff1b0, 0, -0.85, 0, 1, 1, 1, { seg: 6, grad: 1 }); const gm = gb.build(); gm.position.set(Math.sin(i * PI / 6) * R, Math.cos(i * PI / 6) * R, 0); gm.name = 'gondola'; wheel.add(gm); }
    g.add(wheel); cache.set(key, g);
  }
  return cache.get(key).clone();
}
function swingRide() {
  const key = 'swing';
  if (!cache.has(key)) {
    const g = new THREE.Group(), b = new Builder(0.85);
    b.cyl(3.2, 3.5, 0.4, C.navy, 0, 0.2, 0, 0, 0, 0, { seg: 18 });
    b.add(new THREE.CylinderGeometry(0.5, 0.65, 7, 12, 8), (x, y) => (Math.floor(y / 0.875) % 2 ? C.cream : C.rose), 0, 3.9, 0);
    g.add(b.build());
    const spin = new THREE.Group(); spin.name = 'spin';
    const sb = new Builder(0.88);
    const roof = new THREE.ConeGeometry(4.3, 1.5, 16, 1, true).toNonIndexed();
    sb.add(roof, (x, y, z, i) => (Math.floor(i / 6) % 2 ? C.rose : C.cream), 0, 8.2, 0);
    sb.cyl(4.3, 4.3, 0.45, C.gold, 0, 7.25, 0, 0, 0, 0, { seg: 16, open: true }).sph(0.3, C.gold, 0, 9.1, 0);
    for (let i = 0; i < 16; i++) sb.sph(0.13, BULBS[i % 4], Math.cos(i * PI / 8) * 4.33, 7.25, Math.sin(i * PI / 8) * 4.33, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
    const cols = [C.red, C.yellow, C.teal, C.pink];
    for (let i = 0; i < 8; i++) sb.at(Math.cos(i * PI / 4) * 3.8, 7.0, Math.sin(i * PI / 4) * 3.8, -i * PI / 4, () => {
      sb.cyl(0.025, 0.025, 3.4, C.steel, 0.815, -1.49, 0, 0, 0, 0.5, { seg: 5 });
      sb.box(0.5, 0.08, 0.5, cols[i % 4], 1.63, -3.0, 0, 0, 0, 0.5).box(0.08, 0.5, 0.5, cols[i % 4], 1.9, -2.72, 0, 0, 0, 0.5);
      sb.cap(0.14, 0.26, [C.blue, C.coral, C.mint][i % 3], 1.55, -2.62, 0, 0, 0, 0.5).sph(0.13, C.skin, 1.38, -2.3, 0);
    });
    spin.add(sb.build({ material: MAT.double }));
    g.add(spin);
    cache.set(key, g);
  }
  return cache.get(key).clone();
}
// Roller coaster: one 40 m section that tiles from chunk to chunk. The train is animated in animate().
export const coasterY = (z) => 7.2 + 3.4 * Math.sin((z * PI) / 20) + 1.3 * Math.sin((z * PI) / 10 + 1.0);
function coaster(key = 'coaster') {
  if (!cache.has(key)) {
    const g = new THREE.Group(), b = new Builder(0.85), N = 40, L = CHUNK / N;
    for (let i = 0; i < N; i++) {
      const z0 = -i * L, z1 = z0 - L, y0 = coasterY(z0), y1 = coasterY(z1), dy = y1 - y0, len = Math.hypot(L, dy), th = Math.atan2(dy, L);
      for (const sx of [-1, 1]) b.box(0.12, 0.12, len + 0.02, C.red, sx * 0.55, (y0 + y1) / 2, (z0 + z1) / 2, th, 0, 0);
      b.box(1.4, 0.07, 0.16, C.white, 0, (y0 + y1) / 2 - 0.08, (z0 + z1) / 2, th, 0, 0);
      if (i % 2 === 0) b.sph(0.1, BULBS[(i / 2) % 4], -0.72, y0 + 0.02, z0, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
      if (i % 4 === 2) {
        const h = y0 - WATER_Y + 0.4;
        for (const sx of [-1, 1]) b.box(0.22, h, 0.22, C.white, sx * 0.75, y0 - h / 2, z0, 0, 0, sx * -0.04);
        b.box(1.7, 0.14, 0.14, C.white, 0, y0 - 0.5, z0);
        if (h > 6) b.box(2.4, 0.1, 0.1, C.white, 0, y0 - h * 0.5, z0, 0, 0, 0.9).box(2.4, 0.1, 0.1, C.white, 0, y0 - h * 0.5, z0, 0, 0, -0.9);
      }
    }
    g.add(b.build({ receive: false }));
    const train = new THREE.Group(); train.name = 'train';
    const tb = new Builder(0.85);
    for (let k = 0; k < 3; k++) {
      const col = [C.yellow, C.teal, C.rose][k], z = k * 1.5;
      tb.box(1.0, 0.5, 1.3, col, 0, 0.4, z).box(1.0, 0.3, 0.12, col, 0, 0.75, z - 0.6).box(0.9, 0.5, 0.1, C.navy, 0, 0.8, z + 0.55);
      for (const sx of [-1, 1]) { tb.sph(0.15, C.skin, sx * 0.24, 1.05, z + 0.1, 1, 1, 1, { seg: 6 }).cap(0.13, 0.12, [C.blue, C.coral, C.mint][(k + (sx > 0 ? 1 : 0)) % 3], sx * 0.24, 0.78, z + 0.1); }
    }
    for (const sx of [-1, 1]) tb.sph(0.1, 0xfff3b0, sx * 0.3, 0.45, -0.68, 1, 1, 0.6, { glow: true, seg: 6, grad: 1 });
    train.add(tb.build({ receive: false }));
    g.add(train);
    cache.set(key, g);
  }
  return cache.get(key).clone();
}
const nightCoaster = () => squareEdges(() => coaster('nightcoaster'));      // (the funfair's, with plain edges: it is far off and there are many of them)
// warm pool of light under a lamp (night level)
const poolMat = new THREE.MeshBasicMaterial({ map: puffTexture(), color: 0xffc56e, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const poolGeo = new THREE.PlaneGeometry(7, 7).rotateX(-PI / 2);
const lightPool = () => { const m = new THREE.Mesh(poolGeo, poolMat); m.renderOrder = 1; return m; };

// ---------- storm point ----------
const cliff = (v) => lite('cliff' + v, () => {
  // cliffs in layers, like a cake: ledges of slate and stone stepping up from the sea wall, grass on top, puffins on the steps
  const b = new Builder(0.7), rng = makeRng(90 + v * 17), S = [0x6f8092, 0x8596a6, 0x627284, 0x93a3b0, 0x75869a];
  const step = (x0, y, z, w, h, d, c, ry) => b.add(new THREE.CylinderGeometry(0.5, 0.55, h, 7), c, x0 + w * 0.5, y + h / 2, z, 0, ry, 0, w * 1.12, 1, d * 1.2, { grad: 0.78 });
  for (let k = 0; k < 7; k++) {
    const z = -2.9 - k * 5.75, hh = 5 + ((k * 5 + v * 3) % 4), x0 = 4.0 + ((k * 3 + v) % 3) * 0.5;
    let y = -1.5, x = x0; for (let r = 0; r < hh; r++) { const h = 1.5 + rng() * 0.9; step(x, y, z + (rng() - 0.5) * 0.9, 9, h, 6.4, S[(r * 2 + k) % 5], rng() * 3); if (r % 2 === 1) step(x - 0.15, y + h - 0.06, z, 9, 0.16, 6.5, 0xb8c6d0, rng() * 3); y += h; x += 0.35 + rng() * 0.9; }
    b.sph(1, 0x5f9a5c, x + 4.4, y - 0.1, z, 5.4, 0.8, 4.0, { seg: 9 }).sph(1, 0x74ae68, x + 3.4, y + 0.1, z + 1, 3.4, 0.8, 2.6, { seg: 8 }); for (let g = 0; g < 4; g++) b.cone(0.14, 1.1, 0x8cc070, x + 0.4 + rng() * 2, y + 0.7, z - 2 + rng() * 4, 0.5, 0, -0.3, { seg: 4 });
    for (let p = 0; p < 3; p++) b.sph(0.8 + rng() * 0.5, S[p + 1], x0 - 0.2 + rng() * 0.8, -0.2, z - 2 + p * 2 + rng(), 1, 0.7, 1, { seg: 6 });
  }
  for (let i = 0; i < 8; i++) b.sph(1, i % 2 ? 0x558a54 : 0x4a7d52, 17 + rng() * 14, 10 + rng() * 5, -rng() * CHUNK, 8 + rng() * 4, 5, 7 + rng() * 4, { seg: 8 }).box(12, 16, 9, S[i % 5], 19 + rng() * 6, 3, -2.5 - i * 5);
  if (v === 1) {      // the coastguard's cottage with its lamps lit
    b.cyl(5, 6, 3, S[1], 11, 13.4, -20, 0, 0, 0, { seg: 9 }).sph(1, 0x74ae68, 11, 14.8, -20, 5, 0.6, 5, { seg: 10 });
    b.box(5, 2.8, 5, 0xfff8ea, 11, 16.4, -20).prism(5.8, 1.9, 5.6, 0xc8503c, 11, 17.8, -20).box(0.8, 1.8, 0.8, 0xc87455, 12.2, 19.2, -21.4).box(0.1, 1.6, 0.9, 0x2f86c0, 8.46, 15.9, -20);
    for (const z of [-21.6, -18.4]) b.box(0.1, 1.0, 1.0, 0xffdf8a, 8.46, 16.5, z, 0, 0, 0, { glow: true, grad: 1 }).box(0.14, 0.12, 1.3, 0xffffff, 8.44, 15.9, z).box(0.14, 1.0, 0.08, 0xffffff, 8.42, 16.5, z);
    b.cyl(0.06, 0.06, 5, C.white, 8.6, 17.4, -16).flat([[[8.6, 19.8, -16], [8.6, 18.8, -16], [8.6, 19.3, -14.3]]], C.red);
  } else if (v === 2) {      // the signal mast
    b.cyl(3.5, 4.5, 3, S[0], 10.5, 12.8, -24, 0, 0, 0, { seg: 8 }); for (let i = 0; i < 6; i++) b.cyl(0.3 - i * 0.03, 0.33 - i * 0.03, 2, i % 2 ? 0xfffaf0 : C.red, 10.5, 15 + i * 2, -24, 0, 0, 0, { seg: 8 });
    b.box(0.16, 0.16, 4.6, C.white, 10.5, 24.4, -24).box(0.16, 0.16, 3.2, C.white, 10.5, 22.4, -24); for (const [y, z] of [[27, 0], [24.4, 2.2], [24.4, -2.2]]) b.sph(0.32, 0xff5a4a, 10.5, y, -24 + z, 1, 1, 1, { glow: true, seg: 7, grad: 1 });
  }
  return b.build({ receive: false });
});
const cliffPuffins = (v) => lite('cliffPuffins' + v, () => {
  const b = new Builder(0.85), rng = makeRng(9 + v); b.detail = 0.75; for (let i = 0; i < 9; i++) { const z = -2 - i * 4.3 + rng(); b.add(new THREE.CylinderGeometry(0.5, 0.42, 0.3, 7), 0xb8c6d0, 7.15 + (i % 3) * 0.12, 1.6 + (i % 3) * 1.1 - 0.15, z, 0, i, 0, 1.5, 1, 1.7); puffinInto(b, 6.95 + (i % 3) * 0.12, 1.6 + (i % 3) * 1.1, z, 0.95, -PI / 2 + (i % 2 ? 0.5 : 1.0)); }
  return b.build({ receive: false });
});
const seaWall = () => lite('seawall', () => {
  // a curved storm wall with a striped edge, weed and barnacles, puddles, and storm lanterns along the top
  const b = new Builder(0.7), X = DECK_HALF + 1.6;
  b.box(6, 3.8, CHUNK, 0x7d8a94, DECK_HALF + 3, -1.92, -CHUNK / 2);
  const T = [[], []]; for (let r = 0; r < 20; r++) for (let c = 0; c < 2; c++) { const x = DECK_HALF + 0.06 + c * 0.62, z = -r * 2 - 0.03, y = 0.02; T[(r + c) % 2].push([[x, y, z], [x + 0.58, y, z], [x + 0.58, y, z - 1.94]], [[x, y, z], [x + 0.58, y, z - 1.94], [x, y, z - 1.94]]); }
  b.flat(T[0], 0x9aa8b2, 0, 0, 0, 0, 0, 0, { grad: 1 }).flat(T[1], 0x86949f, 0, 0, 0, 0, 0, 0, { grad: 1 });
  b.box(0.9, 0.35, CHUNK, 0x73818c, X, 0.17, -CHUNK / 2).box(0.62, 0.8, CHUNK, 0x9eacb6, X + 0.05, 0.65, -CHUNK / 2).cyl(0.42, 0.42, CHUNK, 0xb8c4cc, X, 1.05, -CHUNK / 2, PI / 2, 0, 0, { seg: 10 });
  for (let i = 0; i < 20; i++) b.box(0.64, 0.8, 0.07, 0x7d8a94, X + 0.02, 0.62, -1 - i * 2, 0, 0, 0, { sharp: true }).box(0.05, 0.26, 0.98, i % 2 ? 0xffc928 : 0x2a3642, X - 0.28, 0.42, -1.5 - i * 2, 0, 0, 0, { sharp: true }).box(0.05, 0.26, 0.98, i % 2 ? 0x2a3642 : 0xffc928, X - 0.28, 0.42, -0.5 - i * 2, 0, 0, 0, { sharp: true });
  for (let i = 0; i < 14; i++) b.sph(0.14, i % 2 ? 0x5a9a4a : 0x3f7f4a, X - 0.35, 0.84 - (i % 3) * 0.08, -1.4 - i * 2.8, 0.5, 1.6, 2.0, { seg: 6 });
  for (let i = 0; i < 4; i++) { const z = -5 - i * 10; b.cyl(0.06, 0.06, 0.5, C.iron, X, 1.65, z).cyl(0.17, 0.17, 0.32, 0xffd27a, X, 2.02, z, 0, 0, 0, { glow: true, grad: 0.85, seg: 8 }).cone(0.25, 0.2, 0xe5483a, X, 2.28, z, 0, 0, 0, { seg: 8 }).cyl(0.2, 0.22, 0.07, 0xe5483a, X, 1.84, z, 0, 0, 0, { seg: 8 }).tor(0.09, 0.02, C.iron, X, 2.42, z, 0, 0, 0, { seg: 7 }); }
  return b.build();
});
// the lifeboat station: a boathouse on stilts with its doors open, the boat ready on the slip, everything lit. Its front faces +z.
const lifeboatHouse = () => lite('lifeboatHouse', () => {
  const b = new Builder(0.84), W = 0xfffaf0, B = 0x2f6fc8, R = 0xf0483a;
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { b.cyl(0.28, 0.32, 6, 0x5f6f7a, sx * 3.4, -2.4, -1 - i * 3, 0, 0, 0, { seg: 7 }); if (i < 3) barInto(b, [sx * 3.4, 0, -1 - i * 3], [sx * 3.4, -3, -4 - i * 3], 0.16, 0x5f6f7a); }
  b.box(8.2, 0.5, 11.4, 0x8a7a6a, 0, 0.75, -5.6).box(7.4, 4.0, 10.4, W, 0, 3, -5.7); for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) b.box(0.1, 3.9, 0.16, B, sx * 3.73, 3, -1 - i * 1.16, 0, 0, 0, { sharp: true });
  b.prism(8.4, 2.9, 11.2, W, 0, 5, -5.7); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.box(1.36, 0.16, 11.6, k % 2 ? 0xd8432f : R, s * (3.75 - k * 1.02), 5.38 + k * 0.7, -5.7, 0, 0, s * -0.605); b.cyl(0.18, 0.18, 11.7, W, 0, 7.98, -5.7, PI / 2, 0, 0, { seg: 8 });
  b.box(5.4, 3.6, 0.3, 0xffcf7a, 0, 2.8, -0.42, 0, 0, 0, { glow: true, grad: 0.55 }).box(5.9, 0.4, 0.5, B, 0, 4.7, -0.35); for (const s of [-1, 1]) b.box(0.4, 3.8, 0.5, B, s * 2.85, 2.9, -0.35).box(0.14, 3.5, 1.9, B, s * 3.0, 2.8, 0.75, 0, s * 0.25, 0);
  // the slip and the boat
  b.box(3.6, 0.3, 9, 0x9a8a78, 0, -0.55, 4.0, 0.3, 0, 0); for (const s of [-1, 1]) b.box(0.2, 0.2, 9, 0x5f6f7a, s * 1.0, -0.28, 4.0, 0.3, 0, 0);
  const n0 = b.solid.length, g0 = b.glowParts.length; hullInto(b, 0, 0, 0, 7, 2.5, 1.5, (k) => [R, R, B, B, B, 0xff8a2a][k], 0, 0xff8a2a, 0xd8e0e6); b.box(1.5, 1.1, 2.2, 0xff8a2a, 0, 2.0, -0.5).box(1.6, 0.14, 2.4, W, 0, 2.6, -0.5).box(1.2, 0.5, 0.08, 0x35576e, 0, 2.15, 0.63).box(0.08, 0.5, 1.6, 0x35576e, 0.77, 2.15, -0.5).box(0.08, 0.5, 1.6, 0x35576e, -0.77, 2.15, -0.5).cyl(0.04, 0.04, 1.2, C.steel, 0, 3.2, -1).sph(0.13, 0x6fb8ff, 0, 3.85, -1, 1, 1, 1, { seg: 7, glow: true, grad: 1 });
  for (const s of [-1, 1]) b.tor(0.28, 0.09, W, s * 1.0, 1.95, -1.9, 0, PI / 2, 0, { seg: 12 });
  const M = new THREE.Matrix4().makeRotationX(0.3).setPosition(0, 0.15, 2.6); for (let i = n0; i < b.solid.length; i++) b.solid[i].applyMatrix4(M); for (let i = g0; i < b.glowParts.length; i++) b.glowParts[i].applyMatrix4(M);
  b.tor(0.55, 0.16, R, 0, 6.35, 0.0, 0, 0, 0, { seg: 16 }); for (let i = 0; i < 4; i++) b.tor(0.55, 0.165, W, 0, 6.35, 0.0, 0, 0, i * PI / 2 + 0.5, { arc: 0.6, seg: 4 });
  for (let i = 0; i < 10; i++) b.sph(0.13, 0xfff1b0, -4.05 + i * 0.9, 5.2 + (4.05 - Math.abs(-4.05 + i * 0.9)) * 0.69, 0.02, 1, 1, 1, { seg: 5, glow: true, grad: 1 });
  const g = new THREE.Group(); g.add(b.build({ material: MAT.double, receive: false }));
  const s = signMesh('LIFEBOAT', 4.4, 0.75, '#22365c', '#fff3d6', '#ffc928'); s.position.set(0, 5.35, 0.02); g.add(s);
  return g;
});
const seaStack = (v) => prefab('seastack' + v, () => {
  const b = new Builder(0.6), rng = makeRng(300 + v);
  for (let i = 0; i < 5; i++) b.add(new THREE.DodecahedronGeometry(1), i % 2 ? 0x50575d : 0x626a70, (rng() - 0.5) * 3, WATER_Y + 2 + i * 2.6, (rng() - 0.5) * 3, rng() * 3, rng() * 3, 0, 3.6 - i * 0.45, 2.4, 3.6 - i * 0.45);
  for (let i = 0; i < 4; i++) b.add(new THREE.DodecahedronGeometry(1), 0x5d656b, (rng() - 0.5) * 9, WATER_Y + 0.3, (rng() - 0.5) * 9, rng() * 3, rng() * 3, 0, 1.6 + rng(), 1, 1.6 + rng());
  return b.build({ receive: false });
});
const wreck = () => prefab('wreck', () => {
  const b = new Builder(0.72);
  b.dome(1, (x, y) => (y > -0.5 ? 0x5a4634 : 0x3a2f28), 0, 0, 0, 0, 0, 0, 2.4, 2.6, 8, { t0: PI / 2, tl: PI / 2, seg: 14 });
  for (let i = 0; i < 7; i++) b.add(new THREE.TorusGeometry(1, 0.06, 5, 12, PI), 0x2e2520, 0, 0.05, -5.4 + i * 1.8, 0, 0, PI, 2.4 * Math.sqrt(1 - Math.pow((-5.4 + i * 1.8) / 8, 2)), 2.55, 1);
  b.cyl(0.16, 0.22, 7, 0x4d3927, 0, 3.4, 1, 0, 0, 0.12, { seg: 8 }).box(4.2, 0.14, 0.14, 0x4d3927, -0.4, 5.6, 1, 0, 0, 0.12);
  b.flat([[[-2.2, 5.4, 1.05], [1.2, 5.8, 1.05], [-1.6, 3.2, 1.05]], [[1.2, 5.8, 1.05], [0.9, 4.0, 1.05], [-0.4, 4.6, 1.05]]], 0xc9c2ae);
  const m = b.build({ material: MAT.double, receive: false }); m.rotation.set(0.16, 0, 0.5); m.position.y = WATER_Y + 1.1;
  const g = new THREE.Group(); g.add(m);
  return g;
});
const beacon = () => prefab('beacon', () => {
  const b = new Builder(0.8);
  for (let i = 0; i < 4; i++) b.add(new THREE.DodecahedronGeometry(1), i % 2 ? 0x50575d : 0x626a70, Math.cos(i * 1.7) * 1.2, WATER_Y + 0.5, Math.sin(i * 1.7) * 1.2, i, i * 2, 0, 1.6, 1.1, 1.6);
  b.add(new THREE.CylinderGeometry(0.22, 0.3, 5.6, 8, 6), (x, y) => (Math.floor((y + 10) / 0.93) % 2 ? C.red : C.white), 0, WATER_Y + 3.6, 0);
  b.sph(0.34, 0xff4a3a, 0, WATER_Y + 6.7, 0, 1, 1, 1, { glow: true, seg: 8, grad: 1 }).tor(0.4, 0.04, C.iron, 0, WATER_Y + 6.4, 0, PI / 2, 0, 0, { seg: 10 });
  return b.build({ receive: false });
});
const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending });
function stormLighthouse() {
  return prefab('stormlight', () => {
    const g = new THREE.Group(); g.add(lighthouse());
    const spin = new THREE.Group(); spin.name = 'spin'; spin.position.y = 22.2;
    const geo = new THREE.ConeGeometry(7, 90, 12, 1, true); geo.translate(0, -45, 0); geo.rotateZ(-PI / 2);
    const a = new THREE.Mesh(geo, beamMat), c = new THREE.Mesh(geo, beamMat); c.rotation.y = PI;
    spin.add(a, c); g.add(spin);
    return g;
  });
}

// ---------- sandcastle bay ----------
const SAND_L = 0xf6e8bd;
const beachGround = () => lite('beachGround', () => {
  // raked and rippled sand in three colours, a rope along the edge of the boards, footprints, towels, and things to find
  const b = new Builder(0.84), rng = makeRng(77), X = DECK_HALF, L = 0xf8e6b8, M = 0xefd59c, D = 0xdcbc80; b.detail = 0.75;
  b.box(46, 3.6, CHUNK, M, X + 23, -1.82, -CHUNK / 2, 0, 0, 0, { grad: 0.97 });
  // long ripples that wander down the beach
  for (let k = 0; k < 9; k++) { const T = [], xa = X + 1.3 + k * 1.75 + (k % 2) * 0.3, f = (z) => Math.sin((z * PI) / 20 + k * 1.3) * 0.45 + Math.sin((z * PI) / 10 + k) * 0.2, w = 0.34 + (k % 3) * 0.16; for (let i = 0; i < 26; i++) { const z0 = -(i / 26) * CHUNK, z1 = -((i + 1) / 26) * CHUNK, a = xa + f(z0), c = xa + f(z1), y = 0.012; T.push([[a, y, z0], [a + w, y, z0], [c + w, y, z1]], [[a, y, z0], [c + w, y, z1], [c, y, z1]]); } b.flat(T, k % 2 ? L : D, 0, 0, 0, 0, 0, 0, { grad: 1 }); }
  b.box(0.34, 0.2, CHUNK, 0xc49c70, X + 0.17, 0.02, -CHUNK / 2); for (let i = 0; i < 10; i++) { const z = -2 - i * 4; b.cyl(0.11, 0.13, 0.62, i % 2 ? 0xd8b48a : 0xc49c70, X + 0.32, 0.31, z, 0, 0, 0, { seg: 8 }).cyl(0.115, 0.115, 0.1, i % 2 ? 0xff7a6a : 0x35c0b5, X + 0.32, 0.55, z, 0, 0, 0, { seg: 8 }); for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, y = (t) => 0.5 - 0.9 * t * (1 - t); barInto(b, [X + 0.32, y(t0), z - t0 * 4 + (i ? 0 : 0)], [X + 0.32, y(t1), z - t1 * 4], 0.05, C.rope); } }
  for (let i = 0; i < 20; i++) b.box(0.05, 1.0, 1.9, i % 2 ? 0x9a7a52 : 0xa98a60, X - 0.01, -0.55, -1 - i * 2, 0, 0, 0, { grad: 0.9 });
  for (let i = 0; i < 16; i++) b.sph(1, i % 2 ? M : L, X + 3 + rng() * 19, -0.06, -rng() * CHUNK, 1.2 + rng() * 2.4, 0.12 + rng() * 0.2, 0.8 + rng() * 1.6, { seg: 9 });
  for (let i = 0; i < 24; i++) { const t = i / 24, x = X + 2.4 + Math.sin(t * 5) * 1.0 + (i % 2) * 0.32, z = -t * CHUNK - 0.6; b.sph(0.11, 0xc9a468, x, 0.015, z, 0.8, 0.12, 1.5, { seg: 6 }); }
  for (let i = 0; i < 4; i++) {   // beach towels
    const x = X + 3.4 + rng() * 7, z = -4 - i * 9.5 - rng() * 3, ry = rng() * 1.2 - 0.6, c = [0xff7a6a, 0x2fb0a8, 0xffcf4a, 0x5a9af0][i];
    b.at(x, 0.1, z, ry, () => { for (let k = 0; k < 7; k++) b.box(1.15, 0.035, 0.31, k % 2 ? 0xfffaf0 : c, 0, 0, -0.93 + k * 0.31, 0, 0, 0, { grad: 1, sharp: true }); b.box(0.7, 0.14, 0.36, k2(c), 0, 0.09, -0.78); if (i % 2) b.cyl(0.32, 0.36, 0.04, 0xffe6a8, 0.1, 0.06, 0.2, 0, 0, 0, { seg: 12 }).dome(0.2, 0xffe6a8, 0.1, 0.07, 0.2).cyl(0.21, 0.21, 0.05, 0xff5a7a, 0.1, 0.1, 0.2, 0, 0, 0, { seg: 12 }); else b.sph(0.26, 0xff5a4a, 1.0, 0.18, 0.4, 1, 1, 1, { seg: 10 }).sph(0.262, 0xffffff, 1.0, 0.18, 0.4, 0.35, 1, 1, { seg: 10 }); });
  }
  for (let i = 0; i < 14; i++) { const x = X + 1.1 + rng() * 8, z = -rng() * CHUNK; if (i % 3 === 0) starfishInto(b, x, 0.07, z, 0.2, i % 2 ? 0xff8f6b : 0xff6a8a); else b.sph(0.13, i % 3 === 1 ? 0xffffff : 0xffc0cc, x, 0.08, z, 1, 0.55, 0.8, { seg: 7 }).cone(0.06, 0.1, 0xf4a8b8, x, 0.1, z + 0.1, PI / 2, 0, 0, { seg: 5 }); }
  return b.build();
});
const k2 = (c) => shadeHex(c, 0.8);
// the royal sandcastle: a town of turrets with a moat, bridges, flags and shell windows
const sandPalace = () => lite('sandPalace', () => {
  const b = new Builder(0.86), S = [0xff6a5a, 0x2fb0c8, 0xffc93a, 0xa678f0];
  b.cyl(4.3, 4.5, 0.05, 0x4fc4e8, 0, 0.05, 0, 0, 0, 0, { seg: 26, grad: 1 }).tor(4.3, 0.26, 0xe2c68c, 0, 0.02, 0, PI / 2, 0, 0, { seg: 26, tseg: 6 }).cyl(3.4, 3.7, 0.5, SAND_D, 0, 0.22, 0, 0, 0, 0, { seg: 22 });
  const N = 6; for (let i = 0; i < N; i++) { const a = i * PI * 2 / N, a2 = a + PI * 2 / N, r = 2.9, x = Math.cos(a) * r, z = Math.sin(a) * r, mx = (x + Math.cos(a2) * r) / 2, mz = (z + Math.sin(a2) * r) / 2; turretSandInto(b, x, 0.4, z, 0.62, 1.7 + (i % 2) * 0.6, { cone: S[i % 4], m: 7, flag: i % 2 ? 0xffffff : 0 }); b.at(mx, 0.4, mz, -Math.atan2(Math.sin(a2) - Math.sin(a), Math.cos(a2) - Math.cos(a)), () => { b.box(2.0, 1.15, 0.45, SAND, 0, 0.57, 0).box(2.0, 0.12, 0.55, 0xf9ecc4, 0, 1.15, 0); for (let k = 0; k < 4; k++) b.box(0.3, 0.26, 0.45, 0xf9ecc4, -0.72 + k * 0.48, 1.32, 0); for (const k of [-0.5, 0.5]) b.sph(0.13, i % 2 ? 0xffb0c4 : 0xffffff, k, 0.62, -0.24, 1, 1, 0.5, { seg: 7 }).sph(0.13, i % 2 ? 0xffb0c4 : 0xffffff, k, 0.62, 0.24, 1, 1, 0.5, { seg: 7 }); }); }
  turretSandInto(b, 0, 0.4, 0, 1.5, 2.6, { m: 11 }); turretSandInto(b, 0, 3.1, 0, 0.95, 1.5, { m: 9, cone: 0xff6a5a, flag: 0x2f86e0 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.6; turretSandInto(b, Math.cos(a) * 1.35, 2.2, Math.sin(a) * 1.35, 0.36, 1.1 + (i % 2) * 0.4, { m: 6, cone: S[(i + 1) % 4] }); }
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.at(Math.sin(a) * 1.42, 1.7, Math.cos(a) * 1.42, a, () => b.box(0.34, 0.5, 0.1, 0xa8844c, 0, 0, 0).cyl(0.17, 0.17, 0.1, 0xa8844c, 0, 0.25, 0, PI / 2, 0, 0, { seg: 9 })); }
  // bridge and gate on +z
  b.box(1.0, 0.12, 2.0, 0xc49058, 0, 0.42, 3.9, 0.1, 0, 0); for (let k = 0; k < 6; k++) b.box(1.04, 0.05, 0.08, 0x8a5a34, 0, 0.5 - k * 0.03, 3.1 + k * 0.32, 0.1, 0, 0, { sharp: true });
  // the bucket and spade that built it
  b.cyl(0.85, 0.6, 1.3, 0xf0483a, 5.0, 0.62, 2.8, 0, 0, 0.16, { seg: 14 }).cyl(0.92, 0.92, 0.14, 0xffc93a, 4.9, 1.24, 2.8, 0, 0, 0.16, { seg: 14 }).tor(0.85, 0.06, 0xffc93a, 4.88, 1.3, 2.8, 0.9, 0, 0.16, { arc: PI, seg: 12 }); starPt(b, 4.95, 0.7, 3.6, 0.36, 0xffffff, { grad: 1 });
  b.cyl(0.09, 0.09, 1.9, 0xffc93a, 3.6, 1.1, -4.2, 0.3, 0, -0.25, { seg: 8 }).cyl(0.09, 0.09, 0.6, 0xffc93a, 3.84, 2.0, -3.92, 0, 0, PI / 2, { seg: 8 }).box(0.7, 0.9, 0.09, 0x2f86e0, 3.36, 0.2, -4.5, 0.3, 0, -0.25);
  return b.build({ material: MAT.double, cast: true });
});
// a turtle somebody has made out of sand, as big as a car and sound asleep, with a shell of shells
const sandTurtle = () => lite('sandTurtle', () => {
  const b = new Builder(0.84), S = 0xf2dca4, D = 0xdcbc80;
  b.sph(3.3, D, 0, -0.05, 0, 1.1, 0.08, 1.1, { seg: 18 }).sph(2.0, S, 0, 0.25, -0.2, 1.05, 0.62, 1.15, { seg: 18 }).tor(2.0, 0.24, D, 0, 0.35, -0.2, PI / 2, 0, 0, { seg: 22 });
  for (const [x, z, r] of [[0, -0.2, 0.62], [0.95, 0.45, 0.46], [-0.95, 0.45, 0.46], [0.95, -0.95, 0.46], [-0.95, -0.95, 0.46], [0, 1.1, 0.44], [0, -1.45, 0.44]]) { const y = 0.25 + 1.24 * Math.sqrt(Math.max(0.05, 1 - (x / 2.1) ** 2 - ((z + 0.2) / 2.3) ** 2)); b.add(new THREE.CylinderGeometry(r, r * 1.12, 0.16, 6), D, x, y, z, z * 0.32, 0.3, -x * 0.4).sph(r * 0.5, [0xff9ab8, 0xffffff, 0x7ad8e8][Math.round(r * 100) % 3], x * 1.02, y + 0.12, z, 1, 0.4, 1, { seg: 8 }); }
  b.sph(0.72, S, 0, 0.62, 2.5, 1, 0.92, 1.1, { seg: 14 }).cap(0.42, 0.5, S, 0, 0.42, 1.8, PI / 2, 0, 0); for (const s of [-1, 1]) { b.tor(0.16, 0.035, 0x7a5a34, s * 0.32, 0.82, 3.1, 0, s * 0.35, PI, { arc: PI, seg: 8 }).sph(0.13, 0xffb09a, s * 0.48, 0.55, 3.05, 1, 0.8, 0.5, { seg: 7 }).sph(0.9, S, s * 2.1, 0.12, 1.2, 1.1, 0.28, 0.55, { seg: 10 }).sph(0.6, S, s * 1.7, 0.1, -1.9, 1, 0.3, 0.8, { seg: 9 }); }
  b.tor(0.18, 0.035, 0x7a5a34, 0, 0.5, 3.24, 0, 0, PI, { arc: PI, seg: 9 }).cone(0.3, 0.8, S, 0, 0.14, -2.6, -PI / 2, 0, 0, { seg: 7 });
  b.cyl(0.62, 0.7, 0.06, 0xffe6a8, 0, 1.22, 2.4, -0.1, 0, 0, { seg: 14 }).dome(0.4, 0xffe6a8, 0, 1.23, 2.4, -0.1, 0, 0, 1, 0.9, 1, { seg: 12 }).cyl(0.415, 0.42, 0.1, 0xff5a7a, 0, 1.3, 2.4, -0.1, 0, 0, { seg: 14 });
  return b.build({ cast: true });
});
const duneRow = (v) => prefab('dunes' + v, () => {
  const b = new Builder(0.8), rng = makeRng(410 + v);
  for (let i = 0; i < 9; i++) {
    const cx = 27 + rng() * 16, cz = -rng() * CHUNK, sx = 7 + rng() * 5, sy = 2.5 + rng() * 3.5 + (cx - 27) * 0.2, sz = 6 + rng() * 5;
    b.sph(1, i % 2 ? SAND : SAND_D, cx, 0, cz, sx, sy, sz, { seg: 9 });
    for (let t = 0; t < 4; t++) {   // marram grass on top
      const dx = (rng() - 0.5) * sx * 0.9, dz = (rng() - 0.5) * sz * 0.9, y = sy * Math.sqrt(Math.max(0.05, 1 - (dx / sx) ** 2 - (dz / sz) ** 2));
      for (let k = 0; k < 4; k++) b.cone(0.1, 1.2 + rng() * 0.7, k % 2 ? 0x8fae5d : 0x7a9a4e, cx + dx + (k - 1.5) * 0.16, y + 0.45, cz + dz + rng() * 0.3, (rng() - 0.5) * 0.6, 0, (k - 1.5) * 0.25, { seg: 4 });
    }
  }
  // a row of striped beach huts facing the boardwalk
  const cols = [C.red, C.teal, C.yellow, C.blue, C.rose, C.green];
  for (let i = 0; i < 6; i++) {
    const z = -3.4 - i * 6.6, col = cols[(i + v * 2) % 6], x = 20.5;
    b.box(3.2, 0.4, 3.0, 0x8a6d43, x, 0.2, z);
    b.add(new THREE.BoxGeometry(3, 2.5, 2.8, 1, 1, 7), (px, py, pz) => (Math.floor((pz + 1.4) / 0.4) % 2 ? col : C.white), x, 1.65, z);
    b.prism(3.1, 1.15, 3.4, col, x, 2.9, z, PI / 2).box(0.06, 1.75, 0.9, shadeHex(col, 0.7), x - 1.52, 1.3, z).sph(0.06, C.gold, x - 1.57, 1.3, z + 0.3);
    b.box(0.7, 0.2, 2.0, 0x8a6d43, x - 1.9, 0.1, z);
  }
  return b.build({ receive: false });
});
const palm = (v) => prefab('palm' + v, () => {
  const b = new Builder(0.85), h = 5.4 + v * 1.2, bend = v ? -1.0 : 0.85, N = 8;
  for (let i = 0; i < N; i++) { const t = i / N; b.cyl(0.2 - t * 0.07, 0.23 - t * 0.07, h / N + 0.08, i % 2 ? 0x9a7a52 : 0x86683f, bend * t * t, h * (t + 0.5 / N), 0, 0, 0, -bend * t * 0.3, { seg: 8 }); }
  b.sph(0.34, 0x86683f, 0, 0.1, 0, 1.2, 0.6, 1.2, { seg: 7 });
  const tx = bend * 0.86, ty = h + 0.05, tris = [[], []];
  for (let i = 0; i < 9; i++) {
    const a = i * 0.698 + v * 0.3, L = 2.9 + (i % 3) * 0.35, ca = Math.cos(a), sa = Math.sin(a);
    const pt = (s, side) => { const w = 0.52 * Math.sin(Math.min(1, s * 1.15 + 0.12) * PI) * side; return [tx + ca * L * s - sa * w, ty + 1.0 * s - 2.1 * s * s - Math.abs(side) * 0.12, sa * L * s + ca * w]; };
    for (let k = 0; k < 4; k++) {
      const s0 = k / 4, s1 = (k + 1) / 4;
      for (const side of [-1, 1]) tris[(i + (side > 0 ? 1 : 0)) % 2].push([pt(s0, 0), pt(s1, 0), pt(s1, side)], [pt(s0, 0), pt(s1, side), pt(s0, side)]);
    }
  }
  b.flat(tris[0], 0x3f9a4f).flat(tris[1], 0x2f8444);
  for (let i = 0; i < 3; i++) b.sph(0.17, 0x6b4a2c, tx + Math.cos(i * 2.1) * 0.2, ty - 0.18, Math.sin(i * 2.1) * 0.2, 1, 1.1, 1, { seg: 7 });
  return b.build({ material: MAT.double, cast: true, receive: false });
});
const sandcastleBig = () => prefab('sandcastleBig', () => {
  const b = new Builder(0.85);
  const band = (x, y) => (Math.floor((y + 9) / 0.3) % 4 === 0 ? SAND_D : SAND);
  const tower = (x, z, r, h) => {
    b.add(new THREE.CylinderGeometry(r * 0.9, r, h, 12, 4), band, x, h / 2, z);
    b.cyl(r * 1.08, r * 1.0, 0.22, SAND, x, h + 0.05, z, 0, 0, 0, { seg: 12 });
    for (let i = 0; i < 6; i++) b.box(r * 0.45, 0.24, 0.2, SAND, x + Math.cos(i * PI / 3) * r * 0.92, h + 0.27, z + Math.sin(i * PI / 3) * r * 0.92, 0, -i * PI / 3 + PI / 2, 0);
    b.cone(r * 0.72, r * 1.1, SAND_D, x, h + 0.2 + r * 0.55, z, 0, 0, 0, { seg: 10 });
  };
  b.sph(1, SAND_D, 0, 0, 0, 3.6, 0.5, 3.6, { seg: 12 });                                       // mound
  b.tor(3.5, 0.3, 0x5fc3e0, 0, 0.02, 0, PI / 2, 0, 0, { seg: 18, tseg: 5 });                    // moat
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) tower(sx * 1.75, sz * 1.75, 0.62, 1.9);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2; b.box(3.2, 1.2, 0.4, SAND, Math.sin(a) * 1.75, 0.9, Math.cos(a) * 1.75, 0, a, 0); for (let k = -3; k <= 3; k++) b.box(0.26, 0.2, 0.42, SAND, Math.sin(a) * 1.75 + Math.cos(a) * k * 0.42, 1.58, Math.cos(a) * 1.75 - Math.sin(a) * k * 0.42, 0, a, 0); }
  tower(0, 0, 1.05, 3.1);
  b.box(0.7, 0.9, 0.08, 0x8a6d43, -1.98, 0.75, 0).cyl(0.03, 0.03, 0.8, C.woodLight, 0, 4.9, 0).flat([[[0, 5.3, 0], [0, 4.9, 0], [0.7, 5.1, 0]]], C.red);
  for (const [sx, sz, c] of [[-1, -1, C.blue], [1, 1, C.yellow]]) b.cyl(0.02, 0.02, 0.5, C.woodLight, sx * 1.75, 3.25, sz * 1.75).flat([[[sx * 1.75, 3.5, sz * 1.75], [sx * 1.75, 3.24, sz * 1.75], [sx * 1.75 + 0.42, 3.37, sz * 1.75]]], c);
  // a giant bucket and spade left beside it
  b.cyl(0.62, 0.46, 0.95, C.red, 3.4, 0.5, 2.6, 0, 0, 0.12, { seg: 12 }).tor(0.62, 0.05, C.yellow, 3.34, 0.97, 2.6, PI / 2, 0.12, 0, { seg: 12 });
  b.cyl(0.05, 0.05, 1.5, C.yellow, 3.0, 0.75, -2.9, 0.5, 0, 0.3).box(0.42, 0.55, 0.05, C.blue, 2.76, 0.18, -3.25, 0.5, 0, 0.3);
  return b.build({ material: MAT.double, cast: true });
});
const parasolSet = (col) => prefab('parasol' + col, () => {
  const b = new Builder(0.85);
  b.cyl(0.04, 0.04, 2.5, C.white, 0, 1.25, 0, 0, 0, 0.08);
  const roof = new THREE.ConeGeometry(1.75, 0.6, 10, 1, true).toNonIndexed();
  b.add(roof, (x, y, z, i) => (Math.floor(i / 6) % 2 ? col : C.white), 0.1, 2.5, 0, 0, 0, 0.08).sph(0.07, col, 0.12, 2.84, 0);
  for (const sx of [-1, 1]) {   // sun loungers
    b.box(0.62, 0.08, 1.3, C.white, sx * 1.0, 0.34, 0.25).box(0.62, 0.08, 0.75, C.white, sx * 1.0, 0.58, -0.66, 0.75, 0, 0).box(0.56, 0.05, 1.1, col, sx * 1.0, 0.4, 0.3);
    for (const z of [-0.5, 0.75]) b.box(0.6, 0.3, 0.06, C.woodLight, sx * 1.0, 0.16, z);
  }
  b.box(0.42, 0.34, 0.3, C.blue, 0.1, 0.2, 1.1).box(0.44, 0.06, 0.32, C.white, 0.1, 0.4, 1.1);
  return b.build({ material: MAT.double, cast: true });
});
const lifeguardTower = () => prefab('lgtower', () => {
  const b = new Builder(0.85);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.16, 2.6, 0.16, C.white, sx * 1.1, 1.3, sz * 1.1, sz * 0.06, 0, sx * -0.06);
  for (const sz of [-1, 1]) b.box(2.5, 0.1, 0.1, C.white, 0, 1.2, sz * 1.14, 0, 0, 0.5);
  b.box(3.0, 0.16, 3.0, C.woodLight, 0, 2.62, 0);
  b.box(2.0, 1.7, 1.8, C.white, 0, 3.55, -0.4).box(2.02, 0.5, 1.82, C.red, 0, 3.0, -0.4).box(1.2, 0.8, 0.06, C.glassDark, 0, 3.75, 0.52);
  b.box(2.7, 0.12, 2.6, C.red, 0, 4.5, -0.2, 0.12, 0, 0);
  for (const sx of [-1, 1]) b.box(0.06, 0.9, 0.06, C.white, sx * 1.44, 3.15, 1.4).box(0.06, 0.06, 1.3, C.white, sx * 1.44, 3.6, 0.85);
  b.box(2.9, 0.06, 0.06, C.white, 0, 3.6, 1.44);
  b.box(0.9, 0.08, 3.4, C.woodLight, -1.95, 1.3, 0.3, -0.87, 0, 0);                              // ramp
  b.cyl(0.03, 0.03, 2.2, C.white, 1.2, 5.5, -1.1).box(0.9, 0.3, 0.02, C.red, 1.66, 6.42, -1.1).box(0.9, 0.3, 0.02, C.yellow, 1.66, 6.12, -1.1);
  b.tor(0.3, 0.09, C.orange, 0.72, 3.5, 0.53, 0, 0, 0, { seg: 12 });
  const g = new THREE.Group(); g.add(b.build({ material: MAT.double, cast: true }));
  const s = signMesh('LIFEGUARD', 1.9, 0.36, '#fff3d6', '#c4412f', '#ffc928'); s.position.set(0, 3.05, 0.53); g.add(s);
  return g;
});
const windbreak = () => prefab('windbreak', () => {
  const b = new Builder(0.9), cols = [C.red, C.white, C.blue, C.white, C.yellow, C.white];
  b.add(new THREE.BoxGeometry(6, 1.1, 0.04, 12, 1, 1), (x) => cols[Math.floor((x + 3) / 0.5) % 6], 0, 0.7, 0);
  for (let i = 0; i <= 4; i++) b.cyl(0.04, 0.04, 1.6, C.woodLight, -3 + i * 1.5, 0.8, 0.03);
  b.box(0.9, 0.05, 1.5, 0x8ad1e6, -1, 0.08, 1.2, 0, 0.3, 0).sph(0.3, C.red, 1.4, 0.36, 1.0, 1, 1, 1, { seg: 8 });
  return b.build({ material: MAT.double, cast: true });
});
const pedalo = (col) => prefab('pedalo' + col, () => {
  const b = new Builder(0.85);
  for (const sx of [-1, 1]) b.cap(0.32, 2.2, C.white, sx * 0.62, 0.2, 0, PI / 2, 0, 0);
  b.box(1.5, 0.12, 2.0, col, 0, 0.5, 0).box(1.3, 0.5, 0.12, col, 0, 0.8, 0.7, -0.2, 0, 0).box(1.3, 0.1, 0.6, C.white, 0, 0.62, 0.42);
  b.cyl(0.42, 0.42, 0.5, C.yellow, 0, 0.6, -0.9, 0, 0, PI / 2, { seg: 10 });
  for (const sx of [-1, 1]) b.cyl(0.03, 0.03, 1.3, C.white, sx * 0.68, 1.2, 0.2);
  b.box(1.6, 0.06, 1.5, C.white, 0, 1.86, 0.2);
  return b.build({ receive: false });
});

// ---- the lamp-posts and garlands of the seaside levels ----
// the Grand Pier: a red and white twist with three pearl globes and a golden crown
const lampPearl = () => lite('lampPearl', () => {
  const b = new Builder(0.86), NV = 0x23427a, W = 0xfffaf0; b.detail = 0.8;
  b.cyl(0.24, 0.28, 0.14, NV, 0, 0.07, 0, 0, 0, 0, { seg: 12 }).cyl(0.16, 0.22, 0.5, NV, 0, 0.38, 0, 0, 0, 0, { seg: 12 }).cyl(0.19, 0.19, 0.08, C.gold, 0, 0.66, 0, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 16; i++) b.cyl(0.08, 0.083, 0.19, i % 2 ? W : 0xe8323c, 0, 0.8 + i * 0.187, 0, 0, 0, 0.0, { seg: 9, sharp: true, grad: 1 });
  b.sph(0.13, C.gold, 0, 3.8, 0, 1, 0.8, 1, { seg: 10 }).box(1.2, 0.07, 0.07, C.gold, 0, 3.92, 0).cyl(0.05, 0.05, 0.3, C.gold, 0, 4.0, 0, 0, 0, 0, { seg: 8 });
  for (const sx of [-1, 1]) b.tor(0.24, 0.03, C.gold, sx * 0.3, 3.68, 0, 0, 0, sx > 0 ? 0 : PI / 2, { arc: PI / 2, seg: 7 }).cyl(0.11, 0.07, 0.08, C.gold, sx * 0.6, 3.98, 0, 0, 0, 0, { seg: 9 }).sph(0.2, 0xfff4d6, sx * 0.6, 4.18, 0, 1, 1, 1, { seg: 10, glow: true, grad: 0.88 }).sph(0.04, C.gold, sx * 0.6, 4.4, 0, 1, 1, 1, { seg: 6 });
  b.cyl(0.13, 0.08, 0.1, C.gold, 0, 4.18, 0, 0, 0, 0, { seg: 9 }).sph(0.24, 0xfff4d6, 0, 4.42, 0, 1, 1, 1, { seg: 12, glow: true, grad: 0.88 }).cyl(0.1, 0.07, 0.07, C.gold, 0, 4.68, 0, 0, 0, 0, { seg: 8 }).cone(0.04, 0.16, C.gold, 0, 4.78, 0);
  // a painted shield with a blue pennant
  b.box(0.42, 0.62, 0.05, 0x2f86e0, 0, 2.7, 0.14).flat([[[-0.21, 2.39, 0.14], [0, 2.16, 0.14], [0.21, 2.39, 0.14]]], 0x2f86e0).box(0.5, 0.06, 0.08, C.gold, 0, 3.02, 0.14); starPt(b, 0, 2.7, 0.18, 0.17, 0xffffff, { grad: 1 });
  return b.build({ cast: true, material: MAT.double });
});
// striped fan swags, red, white and blue
const swags20 = () => lite('swags20', () => {
  const b = new Builder(1), N = 14, y = (t) => -2 * t * (1 - t), B = [[0, 0.2, 0xf0444a], [0.2, 0.42, 0xfffaf0], [0.42, 0.62, 0x3f7fe0]];
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, z = -((t0 + t1) / 2) * 20, a = Math.atan2(y(t1) - y(t0), 20 / N), ym = (y(t0) + y(t1)) / 2;
    b.box(0.022, 0.022, 20 / N + 0.02, C.gold, 0, ym, z, a, 0, 0, { sharp: true });
    for (const [r0, r1, c] of B) b.add(r0 ? new THREE.RingGeometry(r0, r1, 10, 1, PI, PI) : new THREE.CircleGeometry(r1, 8, PI, PI), c, 0, ym, z, 0, PI / 2, 0);
    b.sph(0.05, C.gold, 0, y(t0), -t0 * 20, 1, 1, 1, { seg: 5 });
  }
  return b.build({ material: MAT.double, receive: false });
});
// the Old Harbour: a mast with a yard, a ship's lantern, floats on a rope, and a gull keeping watch
const lampMast = () => lite('lampMast', () => {
  const b = new Builder(0.82), T = 0x9a6a3c, D = 0x3a3230; b.detail = 0.6;
  b.cyl(0.13, 0.17, 0.9, D, 0, 0.45, 0, 0, 0, 0, { seg: 9 }).cyl(0.075, 0.125, 3.6, T, 0, 2.5, 0, 0, 0, 0, { seg: 9 }).cyl(0.14, 0.14, 0.08, 0xf2ead8, 0, 0.94, 0, 0, 0, 0, { seg: 9 }).cyl(0.13, 0.13, 0.12, 0xe5483a, 0, 1.5, 0, 0, 0, 0, { seg: 9 });
  for (let i = 0; i < 4; i++) b.tor(0.13, 0.03, C.rope, 0, 1.08 + i * 0.06, 0, PI / 2, 0, 0, { seg: 7, tseg: 3 });
  b.cyl(0.05, 0.05, 1.5, T, 0, 3.92, 0, 0, 0, PI / 2, { seg: 8 }).sph(0.07, D, 0.76, 3.92, 0, 1, 1, 1, { seg: 7 }).sph(0.07, D, -0.76, 3.92, 0, 1, 1, 1, { seg: 7 }); for (let i = -1; i <= 1; i++) b.tor(0.1, 0.025, C.rope, i * 0.05, 3.92, 0, 0, PI / 2 + i * 0.3, 0, { seg: 7, tseg: 3 });
  for (const sx of [-1, 1]) { b.cyl(0.012, 0.012, 0.2, C.iron, sx * 0.55, 3.8, 0).tor(0.1, 0.018, 0xc98a3c, sx * 0.55, 3.66, 0, 0, 0, 0, { seg: 7, tseg: 3 }).cone(0.15, 0.1, 0xc98a3c, sx * 0.55, 3.6, 0, 0, 0, 0, { seg: 9 }).cyl(0.13, 0.13, 0.26, 0xffdf9a, sx * 0.55, 3.42, 0, 0, 0, 0, { glow: true, grad: 0.85, seg: 9 }).cyl(0.15, 0.17, 0.08, 0xc98a3c, sx * 0.55, 3.26, 0, 0, 0, 0, { seg: 9 }); for (const y of [3.36, 3.48]) b.tor(0.14, 0.012, 0xc98a3c, sx * 0.55, y, 0, PI / 2, 0, 0, { seg: 7, tseg: 3 }); }
  for (let i = 0; i < 5; i++) b.sph(0.12, [C.orange, 0x3aa89a, C.yellow, 0xf2ead8, 0xe5483a][i], (i % 2 ? 0.13 : -0.1), 2.0 + i * 0.19, 0.15, 1, 1.15, 1, { seg: 8 }); b.cyl(0.015, 0.015, 1.1, C.rope, 0, 2.4, 0.14, 0, 0, 0, { seg: 5 });
  seagullInto(b, 0, 4.26, 0, 0.6, 0.2);
  return b.build({ cast: true });
});
// a dressing line: signal flags and cork floats on a rope
const signals20 = () => lite('signals20', () => {
  const b = new Builder(1), N = 16, y = (t) => -2 * t * (1 - t), R = 0xf0483a, W = 0xfff8ea, B = 0x2f6fd8, Y = 0xffcf3a, K = 0x2a3540;
  const rect = (y0, z0, w, h, c, dx = 0) => { for (const s of dx ? [-1, 1] : [0]) b.flat([[[s * dx, y0, z0], [s * dx, y0 - h, z0], [s * dx, y0 - h, z0 - w]], [[s * dx, y0, z0], [s * dx, y0 - h, z0 - w], [s * dx, y0, z0 - w]]], c, 0, 0, 0); };
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, z = -t0 * 20 - 0.24, Y0 = (y(t0) + y(t1)) / 2 + 0.02, d = 0.012;
    b.box(0.03, 0.03, 20 / N + 0.02, C.rope, 0, (y(t0) + y(t1)) / 2, -((t0 + t1) / 2) * 20, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0, { sharp: true });
    const k = i % 6, w = 0.8, h = 0.62;
    if (k === 0) { rect(Y0, z, w, h, R); rect(Y0 - 0.2, z, w, 0.22, W, d); } else if (k === 1) { rect(Y0, z, w / 2, h, Y); rect(Y0, z - w / 2, w / 2, h, B); } else if (k === 2) { rect(Y0, z, w, h, W); rect(Y0 - 0.17, z - 0.24, 0.32, 0.28, B, d); }
    else if (k === 3) { rect(Y0, z, w, h, B); rect(Y0, z - 0.3, 0.2, h, W, d); rect(Y0 - 0.21, z, w, 0.2, W, d * 1.2); } else if (k === 4) { rect(Y0, z, w / 2, h / 2, R); rect(Y0, z - w / 2, w / 2, h / 2, W); rect(Y0 - h / 2, z, w / 2, h / 2, W); rect(Y0 - h / 2, z - w / 2, w / 2, h / 2, R); } else { rect(Y0, z, w, h, K); rect(Y0 - 0.1, z - 0.14, w - 0.28, h - 0.2, Y, d); }
    if (i % 2) b.sph(0.1, 0xe5703a, 0, y(t0) - 0.02, -t0 * 20, 1, 1, 1, { seg: 5 });
  }
  return b.build({ material: MAT.double, receive: false });
});
// the Midnight Funfair: a purple and gold twist with a hoop of bulbs and a star in it
const lampStar = () => lite('lampStar', () => {
  const b = new Builder(0.88), P = 0x7a3ad0, W = 0xffe9f4; b.detail = 0.8;
  b.cyl(0.24, 0.3, 0.2, P, 0, 0.1, 0, 0, 0, 0, { seg: 10 }).cyl(0.15, 0.22, 0.4, C.gold, 0, 0.38, 0, 0, 0, 0, { seg: 10 }).sph(0.15, 0xff4f9a, 0, 0.64, 0, 1, 0.7, 1, { seg: 10 });
  for (let i = 0; i < 13; i++) b.cyl(0.085, 0.085, 0.19, i % 2 ? W : P, 0, 0.8 + i * 0.187, 0, 0, 0, 0, { seg: 8, sharp: true, grad: 1 });
  b.tor(0.52, 0.055, C.gold, 0, 3.72, 0, 0, 0, 0, { seg: 20, tseg: 4 }).tor(0.4, 0.03, 0xff4f9a, 0, 3.72, 0, 0, 0, 0, { seg: 16, tseg: 3 });
  for (let i = 0; i < 8; i++) b.sph(0.08, BULBS[i % 4], Math.cos(i * PI / 4) * 0.52, 3.72 + Math.sin(i * PI / 4) * 0.52, 0.06, 1, 1, 1, { seg: 5, glow: true, grad: 1 });
  starPt(b, 0, 3.72, 0.04, 0.34, 0xfff1b0); 
  for (const sx of [-1, 1]) b.cyl(0.012, 0.012, 0.16, C.gold, sx * 0.62, 3.58, 0).sph(0.17, sx > 0 ? 0xff8ab8 : 0x7fe6ff, sx * 0.62, 3.36, 0, 1, 1.1, 1, { seg: 9, glow: true, grad: 0.8 }).cyl(0.07, 0.07, 0.05, C.gold, sx * 0.62, 3.53, 0, 0, 0, 0, { seg: 7 }).cone(0.05, 0.14, C.gold, sx * 0.62, 3.14, 0, PI, 0, 0, { seg: 6 });
  b.sph(0.09, C.gold, 0, 4.3, 0, 1, 1, 1, { seg: 8 }).flat([[[0, 4.72, 0], [0, 4.4, 0], [0.46, 4.56, 0]]], 0xff4f9a).cyl(0.018, 0.018, 0.4, C.gold, 0, 4.52, 0, 0, 0, 0, { seg: 5 });
  return b.build({ cast: true, material: MAT.double });
});
// paper lanterns and fat coloured bulbs
const lanterns20 = () => lite('lanterns20', () => {
  const b = new Builder(1), N = 16, y = (t) => -2 * t * (1 - t), L = [0xff7ab0, 0x7fe0ff, 0xffd86a, 0xa8f09a, 0xc79bff];
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, z = -t0 * 20;
    b.box(0.016, 0.016, 20 / N + 0.02, 0x2a1a44, 0, (y(t0) + y(t1)) / 2, z - 10 / N, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0, { sharp: true, glow: true, grad: 1 });
    if (i % 4 === 2) b.sph(0.24, L[(i >> 2) % 5], 0, y(t0) - 0.3, z, 1, 0.92, 1, { seg: 7, glow: true, grad: 0.7 }).cyl(0.1, 0.1, 0.05, 0x2a1a44, 0, y(t0) - 0.07, z, 0, 0, 0, { seg: 5, glow: true, grad: 1 }).cone(0.05, 0.16, C.gold, 0, y(t0) - 0.62, z, PI, 0, 0, { seg: 5, glow: true, grad: 1 });
    else b.sph(0.085, BULBS[i % 4], 0, y(t0) - 0.1, z, 1, 1.25, 1, { seg: 5, glow: true, grad: 1 });
  }
  return b.build({ cast: false, receive: false });
});
// Storm Point: a leaning iron post with a caged lamp, and a windsock that has given up being horizontal
const lampGale = () => lite('lampGale', () => {
  const b = new Builder(0.84), I = 0x4a5f70, Y = 0xffc928;
  b.cyl(0.26, 0.3, 0.3, 0x8a959e, 0, 0.15, 0, 0, 0, 0, { seg: 8 }); for (let i = 0; i < 5; i++) b.cyl(0.12, 0.125, 0.22, i % 2 ? 0x23303c : Y, 0, 0.41 + i * 0.22, 0, 0, 0, 0, { seg: 8, sharp: true, grad: 1 });
  b.cyl(0.075, 0.1, 2.5, I, 0.05, 2.65, 0, 0, 0, -0.04, { seg: 8 }).tor(0.34, 0.06, I, 0.44, 3.86, 0, 0, 0, PI * 0.12, { arc: PI * 0.88, seg: 9 });
  b.cyl(0.19, 0.12, 0.14, I, 0.72, 3.78, 0, 0, 0, 0.1, { seg: 8 }).cyl(0.15, 0.15, 0.32, 0xffd98a, 0.72, 3.56, 0, 0, 0, 0, { glow: true, grad: 0.85, seg: 8 }).cyl(0.16, 0.16, 0.05, I, 0.72, 3.38, 0, 0, 0, 0, { seg: 8 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; b.box(0.025, 0.36, 0.025, I, 0.72 + Math.cos(a) * 0.17, 3.56, Math.sin(a) * 0.17, 0, 0, 0, { sharp: true }); } b.tor(0.17, 0.018, I, 0.72, 3.56, 0, PI / 2, 0, 0, { seg: 9 });
  b.cyl(0.03, 0.03, 0.7, I, 0.02, 4.2, 0, 0, 0, 0, { seg: 6 }).tor(0.17, 0.025, I, 0.02, 4.5, -0.05, 0, 0, 0, { seg: 10 });
  for (let i = 0; i < 5; i++) b.cyl(0.165 - i * 0.022, 0.143 - i * 0.022, 0.24, i % 2 ? 0xfffaf0 : 0xff7a2a, 0.02 + i * 0.02, 4.49 - i * i * 0.017, -0.17 - i * 0.22, -PI / 2 - i * 0.09, 0, 0, { seg: 9, open: true });
  b.box(0.52, 0.46, 0.05, Y, 0.03, 2.2, 0.12, 0, 0, PI / 4).box(0.05, 0.24, 0.03, 0x23303c, 0.03, 2.26, 0.16).box(0.05, 0.05, 0.03, 0x23303c, 0.03, 2.05, 0.16);
  return b.build({ cast: true, material: MAT.double });
});
// Sandcastle Bay: a driftwood pole with toy buckets for lampshades and a big paper windmill
const lampBucket = () => lite('lampBucket', () => {
  const b = new Builder(0.86), W = 0xd8b48a, W2 = 0xc49c70; b.detail = 0.7;
  b.sph(0.36, SAND, 0, 0.03, 0, 1, 0.5, 1, { seg: 10 }).cyl(0.09, 0.13, 2.1, W, 0, 1.05, 0, 0, 0, 0.03, { seg: 8 }).cyl(0.065, 0.09, 2.1, W2, 0, 3.0, 0, 0, 0, -0.03, { seg: 8 }); for (let i = 0; i < 4; i++) b.tor(0.11, 0.028, C.rope, 0, 1.96 + i * 0.055, 0, PI / 2, 0, 0, { seg: 9 });
  b.cyl(0.045, 0.05, 1.45, W, 0, 3.9, 0, 0, 0, PI / 2 - 0.03, { seg: 7 }); for (let i = -1; i <= 1; i++) b.tor(0.085, 0.022, C.rope, i * 0.045, 3.9, 0, 0, PI / 2, 0, { seg: 8 });
  for (const [sx, c, r] of [[-1, 0xff5a4a, 0xffd23f], [1, 0x2f9ae8, 0xffffff]]) b.cyl(0.012, 0.012, 0.18, C.rope, sx * 0.58, 3.8, 0).tor(0.14, 0.015, r, sx * 0.58, 3.66, 0, 0, 0, 0, { arc: PI, seg: 8 }).cyl(0.13, 0.2, 0.32, c, sx * 0.58, 3.54, 0, 0, 0, 0, { seg: 12 }).cyl(0.215, 0.215, 0.05, r, sx * 0.58, 3.4, 0, 0, 0, 0, { seg: 12 }).sph(0.13, 0xfff1c2, sx * 0.58, 3.34, 0, 1, 0.9, 1, { seg: 8, glow: true, grad: 1 });
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, c = [0xff6a8a, 0xffd23f, 0x35c0b5][i % 3]; const p = (k, r, z) => [Math.cos(k) * r, 4.25 + Math.sin(k) * r, z]; b.flat([[p(a, 0, 0.1), p(a, 0.46, 0.1), p(a + 0.75, 0.34, 0.2)]], c, 0, 0, 0).flat([[p(a, 0, 0.1), p(a + 0.75, 0.34, 0.2), p(a + 0.95, 0.12, 0.1)]], shadeHex(c, 0.75), 0, 0, 0); }
  b.sph(0.07, C.gold, 0, 4.25, 0.18, 1, 1, 1, { seg: 7 }); starfishInto(b, 0, 1.45, 0.15, 0.15, 0xff8a5a, false);
  return b.build({ cast: true, material: MAT.double });
});
// shells, starfish and little paper flags on a string
const shells20 = () => lite('shells20', () => {
  const b = new Builder(1), N = 18, y = (t) => -2 * t * (1 - t), F = [0xff7a6a, 0x35c0b5, 0xffd86a, 0xff9ac4, 0x5ab4f0];
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, z = -((t0 + t1) / 2) * 20, ym = (y(t0) + y(t1)) / 2;
    b.box(0.022, 0.022, 20 / N + 0.02, C.rope, 0, ym, z, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0, { sharp: true });
    if (i % 3 === 1) { for (let a = 0; a < 5; a++) b.cone(0.09, 0.3, 0xff9a6a, 0, ym - 0.32 + Math.cos(a * 1.257) * 0.13, z + Math.sin(a * 1.257) * 0.13, a * 1.257, 0, 0, { seg: 5 }); }
    else if (i % 3 === 2) b.add(new THREE.CircleGeometry(0.3, 8, PI, PI), 0xffe6d8, 0, ym - 0.1, z, 0, PI / 2, 0).sph(0.07, 0xffb8a8, 0, ym - 0.1, z, 1, 1, 1, { seg: 6 });
    else b.flat([[[0, ym, z + 0.36], [0, ym, z - 0.36], [0, ym - 0.62, z]]], F[(i / 3) % 5 | 0], 0, 0, 0);
  }
  return b.build({ material: MAT.double, receive: false });
});

// ---------- smugglers' cove ----------
const CAVE = [0x46587a, 0x556a8c, 0x394868, 0x647a98];
const XTAL = [0x4ff2ff, 0xff6fe0, 0x7dffb0, 0xb99bff];
const _xe = new THREE.Euler(), _xv = new THREE.Vector3();
const xtal = (b, x, y, z, s, col, rx, rz) => { _xv.set(0, 1, 0).applyEuler(_xe.set(rx, 0, rz)); gemPrismInto(b, x - _xv.x * s * 1.1, y - _xv.y * s * 1.1, z - _xv.z * s * 1.1, s * 2.4, s * 0.34, col, rx, rz); };
// A string of things hung along z from 0 to -20, dipping in the middle: hang(b, i, y, z) adds number i of n, at the height of the string there.
function strung20(name, n, hang, rope = 0x5c4a3a, xs = [0]) {
  return prefab(name, () => {
    const b = new Builder(0.9), Y = (t) => -2 * t * (1 - t), M = 14;
    for (const x of xs) b.at(x, 0, 0, 0, () => {
    for (let i = 0; i < M; i++) { const t0 = i / M, t1 = (i + 1) / M, dy = Y(t1) - Y(t0); b.box(0.03, 0.03, Math.hypot(20 / M, dy), rope, 0, (Y(t0) + Y(t1)) / 2, -(t0 + t1) * 10, Math.atan2(dy, 20 / M), 0, 0, { sharp: true }); }
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; hang(b, i, Y(t), -20 * t); }
    });
    return b.build({ material: MAT.double, receive: false });
  });
}
// The cove's lamp: a crooked ship's timber bound with rope, two iron lanterns, and crystals growing round its foot.
const lanternInto = (b, x, y, z, s = 1, col = 0xffb84a) => b.at(x, y, z, 0, () => { b.tor(0.09, 0.018, C.iron, 0, 0.36, 0, 0, 0, 0, { seg: 8 }).cone(0.21, 0.17, C.iron, 0, 0.22, 0, 0, 0, 0, { seg: 6 }).cyl(0.15, 0.13, 0.32, col, 0, -0.02, 0, 0, 0, 0, { glow: true, grad: 0.75, seg: 6 }).cyl(0.17, 0.14, 0.06, C.iron, 0, -0.2, 0, 0, 0, 0, { seg: 6 }); for (let i = 0; i < 3; i++) b.box(0.025, 0.34, 0.025, C.iron, Math.cos(i * 2.094) * 0.15, -0.02, Math.sin(i * 2.094) * 0.15); }, s);
const coveLamp = () => prefab('coveLamp', () => {
  const b = new Builder(0.8), W = 0x8a6244, W2 = 0x6e4c34;
  b.cyl(0.16, 0.21, 1.5, W2, 0.03, 0.75, 0, 0, 0, -0.05, { seg: 7 }).cyl(0.12, 0.16, 1.5, W, 0.05, 2.15, 0, 0, 0, 0.05, { seg: 7 }).cyl(0.09, 0.12, 1.5, W2, 0.0, 3.5, 0, 0, 0, 0.02, { seg: 7 });
  for (const y of [1.36, 1.46, 1.56, 2.82, 2.92]) b.tor(0.165 - y * 0.008, 0.035, 0xdcc08a, 0.05, y, 0, PI / 2, 0, 0, { seg: 9, tseg: 5 });
  b.cyl(0.065, 0.085, 1.5, W, 0, 3.86, 0, 0, 0, PI / 2 - 0.08, { seg: 6 }); for (const sx of [-1, 1]) { b.box(0.06, 0.06, 0.5, W2, sx * 0.24, 3.66, 0, 0, 0, 0).cyl(0.015, 0.015, 0.2, C.iron, sx * 0.6, 3.72 + sx * -0.04, 0, 0, 0, 0, { seg: 4 }); lanternInto(b, sx * 0.6, 3.32 - sx * 0.04, 0, 1.15); }
  gemPrismInto(b, 0.2, 0.02, 0.18, 0.75, 0.11, 0x3fe6ff, 0.25, -0.3); gemPrismInto(b, -0.2, 0.02, 0.16, 0.55, 0.09, 0xff6fe0, 0.3, 0.4); gemPrismInto(b, 0.0, 0.02, 0.26, 0.42, 0.08, 0x6dffb4, 0.6, 0);
  return b.build({ cast: true });
});
// ...and the lines of little lanterns and shells strung between them.
const coveString = () => strung20('coveString', 9, (b, i, y, z) => { if (i % 2) lanternInto(b, 0, y - 0.4, z, 0.8, [0xffb84a, 0x3fe6ff, 0xff7fd8][(i >> 1) % 3]); else { b.cyl(0.012, 0.012, 0.2, 0xdcc08a, 0, y - 0.1, z, 0, 0, 0, { seg: 4 }).sph(0.14, 0xe8d8c8, 0, y - 0.3, z, 0.6, 1, 1, { seg: 7 }); for (let k = -1; k < 2; k++) b.box(0.19, 0.2, 0.02, 0xc98f86, 0, y - 0.32, z + k * 0.07, k * 0.35, 0, 0, { sharp: true }); } }, undefined, [-4.05, 4.05]);
// A mole of the smugglers' crew sitting down, facing +z, about 1.3 s high; what is he up to? kind 0 a mug of ginger beer, 1 a map, 2 a concertina.
const crewInto = (b, x, y, z, ry, s, kind) => b.at(x, y, z, ry, () => {
  const F = 0x5a5468, P = 0xffa8b4, J = [0x2f5fa8, 0xc8402f, 0x2f8f6a][kind];
  b.sph(0.36, J, 0, 0.42, 0, 1, 1.1, 0.9, { seg: 10 }).sph(0.3, F, 0, 0.98, 0.03, 1.05, 0.95, 0.95, { seg: 10 }).cone(0.13, 0.26, 0x7a7088, 0, 0.94, 0.34, PI / 2, 0, 0, { seg: 8 }).sph(0.07, P, 0, 0.95, 0.47, 1, 1, 1, { seg: 7 });
  for (const sx of [-1, 1]) b.sph(0.075, 0xffffff, sx * 0.12, 1.07, 0.27, 1, 1.1, 0.5, { seg: 7, grad: 1 }).sph(0.04, 0x1b1f24, sx * 0.11, 1.07, 0.305, 1, 1, 0.5, { seg: 6, grad: 1 }).sph(0.13, F, sx * 0.18, 0.12, 0.34, 0.9, 0.7, 1.6, { seg: 7 }).cap(0.08, 0.24, J, sx * 0.34, 0.5, 0.18, 1.0, 0, sx * -0.4).sph(0.09, P, sx * 0.27, 0.44, 0.38, 1, 1, 1, { seg: 7 });
  if (kind === 1) b.sph(0.29, 0xd8342f, 0, 1.12, -0.02, 1.08, 0.7, 1.02, { seg: 10 }).sph(0.08, 0xd8342f, 0.3, 1.08, -0.1, 1, 1, 1, { seg: 6 }).box(0.62, 0.42, 0.03, 0xf3e2bd, 0, 0.58, 0.5, -0.4, 0, 0).box(0.14, 0.04, 0.035, 0xd8342f, 0.12, 0.6, 0.5, -0.4, 0, 0.7).box(0.14, 0.04, 0.035, 0xd8342f, 0.12, 0.6, 0.5, -0.4, 0, -0.7);
  else { b.cyl(0.34, 0.34, 0.05, 0x3a3248, 0, 1.2, 0, 0, 0, 0, { seg: 10 }).sph(0.22, 0x3a3248, 0, 1.22, 0, 1, 0.8, 1, { seg: 9 }).tor(0.22, 0.025, 0xe0a83a, 0, 1.24, 0, PI / 2, 0, 0, { seg: 10 }); }
  if (kind === 0) b.cyl(0.11, 0.1, 0.24, 0xd9b27a, 0.28, 0.56, 0.44, 0, 0, 0, { seg: 8 }).sph(0.12, 0xfffaf0, 0.28, 0.7, 0.44, 1, 0.5, 1, { seg: 7 });
  if (kind === 2) for (let k = 0; k < 5; k++) b.cyl(0.15, 0.15, 0.06, k % 2 ? 0xe0a83a : 0xc8402f, -0.18 + k * 0.09, 0.5, 0.46, 0, 0, PI / 2, { seg: 6 });
}, s);
// The smugglers' hideaway: a lamplit door in the rock, a plank stage, hammocks slung from driftwood, and the crew round a barrel. It faces -x (the pier).
const smugDen = () => prefab('smugDen', () => {
  const b = new Builder(0.8), W = 0x8a6244, W2 = 0x6e4c34;
  b.at(0, 0, 0, -PI / 2, () => {
    for (let i = 0; i < 9; i++) b.box(0.86, 0.14, 3.6, i % 2 ? W : 0x7c573c, -3.6 + i * 0.9, 0.2, 0.2, 0, 0, 0); b.box(8.2, 0.2, 0.2, W2, 0, 0.12, 1.95);
    // the cave door, glowing from inside, framed in ship's timbers with a bent stove-pipe
    b.add(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 18, 1, false, PI / 2, PI), 0xffb04a, 0, 1.5, -1.5, PI / 2, 0, 0, 1, 1, 1, { glow: true, grad: 0.6 }).box(3.0, 1.5, 0.3, 0xe88a2e, 0, 0.85, -1.5, 0, 0, 0, { glow: true, grad: 0.7 });
    for (const sx of [-1, 1]) b.box(0.32, 1.7, 0.6, W, sx * 1.62, 1.0, -1.35, 0, 0, sx * 0.05); for (let i = 0; i < 7; i++) { const a = (i / 6) * PI; b.box(0.86, 0.32, 0.6, i % 2 ? W : W2, Math.cos(a) * 1.62, 1.55 + Math.sin(a) * 1.62, -1.35, 0, 0, a + PI / 2); }
    b.box(1.1, 1.0, 0.1, 0x3a2418, -0.5, 1.0, -1.28).box(1.2, 0.12, 0.3, W2, -0.5, 1.5, -1.2); for (let i = 0; i < 3; i++) b.cyl(0.1, 0.08, 0.3, [0x4fae8a, 0xc8402f, 0x5a7ac8][i], -0.85 + i * 0.35, 1.7, -1.2, 0, 0, 0, { seg: 7 });
    b.sph(0.34, 0xfffaf0, 0, 3.65, -1.0, 1, 0.95, 0.4, { seg: 10 }).box(0.3, 0.13, 0.12, 0xfffaf0, 0, 3.34, -0.96); for (const sx of [-1, 1]) b.sph(0.09, 0x1b1f24, sx * 0.12, 3.66, -0.87, 1, 1.2, 0.4, { seg: 7 }).cap(0.06, 1.1, 0xfffaf0, 0, 3.4, -1.06, 0, 0, sx * 1.15);      // a jolly skull and crossbones
    b.sph(0.03, 0x1b1f24, 0, 3.55, -0.86); b.tor(0.1, 0.016, 0x1b1f24, 0, 3.5, -0.85, 0, 0, PI, { arc: PI, seg: 7 });
    // the crew
    b.cyl(0.42, 0.36, 0.42, 0xa86640, 0.2, 0.72, 0.8, 0, 0, 0, { seg: 12 }).cyl(0.36, 0.42, 0.42, 0xa86640, 0.2, 0.42, 0.8, 0, 0, 0, { seg: 12 }).cyl(0.44, 0.44, 0.06, C.iron, 0.2, 0.6, 0.8, 0, 0, 0, { seg: 12 }).cyl(0.39, 0.39, 0.03, 0xf3e2bd, 0.2, 0.94, 0.8, 0, 0, 0, { seg: 12 }); lanternInto(b, 0.2, 1.17, 0.8, 0.9);
    crewInto(b, -0.95, 0.27, 0.9, 0.5, 1.15, 0); crewInto(b, 1.35, 0.27, 0.9, -0.5, 1.15, 1); crewInto(b, -3.0, 0.75, 0.4, 0.2, 1.1, 2); b.at(-3.0, 0.27, 0.3, 0.1, () => crateInto(b, 1.0, 0.5, 0.8, 0x9a6a40, 0x5a3c26));
    b.at(3.1, 0.27, -0.2, -0.25, () => { seaChestInto(b, 1.3, 0.6, 0.85, true); goldHeapInto(b, 0, 0.55, 0.02, 0.56, 0.32, 0.36, 18); }); parrotInto(b, 2.35, 1.95, -0.4, 1.0, -0.1); b.cyl(0.05, 0.07, 1.7, W2, 2.35, 1.1, -0.4, 0, 0, 0, { seg: 6 }).cyl(0.04, 0.04, 0.6, W2, 2.35, 1.95, -0.4, 0, 0, PI / 2, { seg: 5 });
  });
  return b.build({ cast: true });
});
const caveWall = (v) => prefab('cave' + v, () => {
  // local x = 0 is roughly the wall's face; the rock runs away to +x (mirror it for the seaward side)
  const b = new Builder(0.6), rng = makeRng(520 + v * 13);
  const rock = (x, z, r, h) => b.add(new THREE.DodecahedronGeometry(1), pick(rng, CAVE), x, -3 + h * 0.4, z, rng() * 3, rng() * 3, rng() * 3, r, h * 0.62, r);
  for (let k = 0; k < 7; k++) rock(3.9 + rng() * 1.1, -2.8 - k * 5.8 + (rng() - 0.5) * 2, 4 + rng() * 1.1, 11 + rng() * 6);
  for (let i = 0; i < 13; i++) { const d = rng(); rock(8.5 + d * 18, -rng() * CHUNK, 5 + rng() * 4, 16 + d * 12 + rng() * 5); }
  for (let i = 0; i < 6; i++) {   // crystals growing out of the rock
    const z = -3 - rng() * 34, y = 1 + rng() * 7.5, col = XTAL[(i + v) % 4];
    xtal(b, 0.5, y, z, 1.0 + rng() * 0.8, col, 0.2, 0.9);
    xtal(b, 0.7, y + 0.5, z + 0.5, 0.6 + rng() * 0.4, col, -0.5, 0.5);
    xtal(b, 0.7, y - 0.3, z - 0.5, 0.5 + rng() * 0.4, XTAL[(i + v + 1) % 4], 0.7, 1.2);
  }
  if (v === 1) {   // a hidden waterfall
    b.box(0.3, 13, 2.2, 0xa9ecf5, 0.1, 4.2, -21, 0, 0, 0.1, { glow: true, grad: 0.5 }).box(0.34, 13, 0.5, 0xe3fbff, 0.02, 4.2, -21.4, 0, 0, 0.1, { glow: true, grad: 0.6 });
    b.sph(1.6, 0xe3fbff, -0.8, WATER_Y + 0.2, -21, 1, 0.4, 1.3, { glow: true, seg: 8, grad: 0.7 });
  }
  return b.build({ receive: false });
});
const caveArch = (v) => prefab('arch' + v, () => {
  const b = new Builder(0.6), rng = makeRng(700 + v * 7);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, x = lerp(-19, 11, t), y = 15 + 2.4 * Math.sin(t * PI) + rng();
    b.add(new THREE.DodecahedronGeometry(1), pick(rng, CAVE), x, y, (rng() - 0.5) * 3, rng() * 3, rng() * 3, rng() * 3, 3.2, 2.2, 3 + rng() * 2);
    if (i % 2 === 0 || rng() < 0.4) {   // stalactites, some tipped with a crystal
      const h = 1.2 + rng() * 2, sx = x + (rng() - 0.5) * 1.5, sz = (rng() - 0.5) * 4;
      b.cone(0.4 + rng() * 0.3, h, CAVE[i % 4], sx, y - 1.9 - h / 2, sz, PI, 0, 0, { seg: 6 });
      if (i % 4 === 0) xtal(b, sx, y - 1.9 - h - 0.3, sz, 0.5, XTAL[(i / 4 + v) % 4], PI, 0);
    }
  }
  for (const x of [-9, 6.5]) {   // lanterns on chains
    b.cyl(0.02, 0.02, 2.6, C.iron, x, 12.2, 0).cyl(0.16, 0.16, 0.34, 0xffd27a, x, 10.75, 0, 0, 0, 0, { glow: true, grad: 0.85, seg: 8 }).cone(0.24, 0.2, C.iron, x, 11.02, 0, 0, 0, 0, { seg: 8 }).cyl(0.18, 0.18, 0.05, C.iron, x, 10.56, 0);
  }
  return b.build({ receive: false });
});
const coveLedge = (v) => prefab('ledge' + v, () => {
  // a shelf of rock beside the pier: a strip of pale sand with footprints, rock pools that glow, and boulders toward the wall
  const b = new Builder(0.75), rng = makeRng(610 + v), X = DECK_HALF;
  b.box(5.2, 3.7, CHUNK, 0x4a5c7c, X + 2.6, -1.9, -CHUNK / 2);
  for (let i = 0; i < 10; i++) b.sph(1, i % 2 ? 0xd9c29a : 0xc7ad84, X + 1.7 + Math.sin(i * 1.3) * 0.35, -0.08, -2 - i * 4, 1.5 + (i % 3) * 0.2, 0.17, 2.7, { seg: 10 });
  for (let i = 0; i < 14; i++) b.sph(0.1, 0xa88c64, X + 1.5 + (i % 2) * 0.3 + Math.sin(i * 0.8) * 0.3, 0.075, -1.5 - i * 2.8, 0.8, 0.25, 1.4, { seg: 5 });
  for (let i = 0; i < 18; i++) { const near = i % 3 === 0; b.add(new THREE.DodecahedronGeometry(1), pick(rng, CAVE), X + (near ? 0.55 : 3.4 + rng() * 1.8), near ? -0.1 : 0.1, -rng() * CHUNK, rng() * 3, rng() * 3, 0, near ? 0.35 : 0.7 + rng() * 0.7, near ? 0.3 : 0.5 + rng() * 0.6, near ? 0.45 : 0.7 + rng() * 0.8); }
  for (let i = 0; i < 3; i++) {   // rock pools
    const z = -6 - i * 13 - rng() * 3, x = X + 2.9, rr = 0.8 + rng() * 0.3; b.cyl(rr, rr, 0.06, 0x2ce0d0, x, 0.1, z, 0, 0, 0, { seg: 12, glow: true, grad: 1 }).cyl(rr * 0.55, rr * 0.55, 0.07, 0x9ffff0, x + 0.15, 0.1, z - 0.1, 0, 0, 0, { seg: 10, glow: true, grad: 1 });
    for (let k = 0; k < 9; k++) b.add(new THREE.DodecahedronGeometry(1), CAVE[(k + i) % 4], x + Math.cos(k * 0.7) * rr * 1.1, 0.08, z + Math.sin(k * 0.7) * rr * 1.1, k, k * 2, 0, 0.28, 0.2, 0.3);
    for (let a = 0; a < 5; a++) b.cap(0.05, 0.2, 0xff8a4a, x - 1.35 + Math.cos(a * 1.257) * 0.15, 0.12, z + 1 + Math.sin(a * 1.257) * 0.15, PI / 2, 0, -a * 1.257 + PI / 2, { seg: 5 });   // a starfish
  }
  for (let i = 0; i < 5; i++) {   // crystals along the back
    const x = X + 3.3 + rng() * 1.2, z = -3 - i * 7.6 - rng() * 3, c = XTAL[(i + v) % 4], k = 1.1 + rng() * 0.6;
    gemPrismInto(b, x, 0, z, 2.1 * k, 0.27 * k, c, 0.05, 0.12); gemPrismInto(b, x - 0.2, 0, z + 0.25, 1.35 * k, 0.2 * k, c, 0.35, 0.4); gemPrismInto(b, x + 0.15, 0, z + 0.3, 1.1 * k, 0.18 * k, XTAL[(i + v + 1) % 4], 0.5, -0.35);
  }
  for (let i = 0; i < 10; i++) b.cyl(0.1, 0.1, 0.03, 0xffd24a, X + 0.9 + rng() * 1.8, 0.12, -rng() * CHUNK, 0.2, 0, 0.1, { glow: true, grad: 0.8, seg: 8 });   // dropped coins
  return b.build();
});
const treasurePile = (v) => prefab('tpile' + v, () => {
  const b = new Builder(0.85);
  goldHeapInto(b, 0, 0, 0, 1.7, 0.95, 1.5, 46);
  b.at(-0.25, 0.75, 0.0, 0.5, () => { seaChestInto(b, 1.25, 0.55, 0.8, true); goldHeapInto(b, 0, 0.5, 0.02, 0.54, 0.26, 0.33, 14); });
  b.at(1.6, 0, -0.5, -0.4, () => seaChestInto(b, 1.15, 0.52, 0.75, v === 0)); if (v === 0) b.at(1.6, 0, -0.5, -0.4, () => goldHeapInto(b, 0, 0.48, 0.02, 0.5, 0.24, 0.3, 12));
  b.at(-1.6, 0, 0.6, 0.3, () => crateInto(b, 0.9, 0.9, 0.9, 0x9a6a40, 0x5a3c26)); parrotInto(b, -1.6, 0.9, 0.6, 0.95, 0.4);
  b.cyl(0.42, 0.36, 0.5, 0xa86640, -1.35, 0.75, -0.9, 0, 0, 0, { seg: 11 }).cyl(0.36, 0.42, 0.5, 0xa86640, -1.35, 0.25, -0.9, 0, 0, 0, { seg: 11 }).cyl(0.43, 0.43, 0.08, C.iron, -1.35, 0.5, -0.9, 0, 0, 0, { seg: 11 });
  gemPrismInto(b, 0.75, 0.6, 0.5, 0.9, 0.15, 0xff6fe0, 0.3, -0.4); gemPrismInto(b, 0.5, 0.7, 0.65, 0.65, 0.12, 0x3fe6ff, 0.5, -0.1);
  b.cyl(0.045, 0.045, 1.6, C.iron, 1.7, 0.8, 0.9); lanternInto(b, 1.7, 1.75, 0.9, 1.2);
  return b.build({ cast: true });
});
const lugger = () => prefab('lugger', () => {
  const b = new Builder(0.8);
  b.dome(1, (x, y) => (y > 1.15 ? 0xd8a03a : y > 0.75 ? 0x2f7f88 : y > 0.35 ? 0xf0e0c0 : 0x7a4a34), 0, 1.5, 0, 0, 0, 0, 2.0, 2.0, 6.5, { t0: PI / 2, tl: PI / 2, seg: 18 });
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) b.cyl(0.16, 0.16, 0.1, 0xffc860, sx * (1.72 - Math.abs(i - 1.5) * 0.1), 0.98, -2.6 + i * 1.7, 0, 0, PI / 2, { seg: 10, glow: true, grad: 0.9 });      // lit portholes
  b.add(new THREE.CylinderGeometry(1, 1, 0.1, 14), 0x6b4f37, 0, 1.4, 0, 0, 0, 0, 1.9, 1, 6.3).add(new THREE.TorusGeometry(1, 0.05, 5, 18), 0xd1a548, 0, 1.52, 0, PI / 2, 0, 0, 2.0, 6.5, 1.6);
  b.box(1.9, 0.9, 2.0, 0x4d3927, 0, 1.9, 4.0).box(2.1, 0.12, 2.2, 0x6b4f37, 0, 2.4, 4.0);
  for (const sx of [-1, 1]) b.box(0.06, 0.4, 0.5, 0xffd27a, sx * 0.96, 1.95, 4.0, 0, 0, 0, { glow: true, grad: 0.9 });
  for (const [z, h] of [[-1.6, 9], [2.0, 7]]) {
    b.cyl(0.11, 0.15, h, 0x4d3927, 0, 1.4 + h / 2, z, 0, 0, 0, { seg: 7 }).box(4.4, 0.12, 0.12, 0x4d3927, 0, h + 0.3, z, 0, 0, 0.08);
    b.flat([[[-2.2, h + 0.1, z + 0.1], [2.2, h + 0.45, z + 0.1], [2.0, 3.0, z + 0.5]], [[-2.2, h + 0.1, z + 0.1], [2.0, 3.0, z + 0.5], [-2.0, 2.8, z + 0.5]]], z < 0 ? 0xc8503a : 0xd8724a); b.box(0.8, 0.8, 0.03, 0xf0d8a8, -0.6, h - 1.6, z + 0.36, -0.06, 0, 0.15).box(0.6, 0.55, 0.03, 0x8fb0c0, 0.7, h - 3.0, z + 0.5, -0.06, 0, -0.2);
  }
  b.cyl(0.06, 0.06, 3.2, 0x4d3927, 0, 2.3, -6.6, -1.0, 0, 0);
  for (const [x, y, z] of [[0, 2.0, -6.0], [0.9, 2.2, 1.0], [-0.9, 2.9, 4.9]]) b.cyl(0.13, 0.13, 0.26, 0xffd27a, x, y, z, 0, 0, 0, { glow: true, grad: 0.85, seg: 8 }).cone(0.19, 0.16, C.iron, x, y + 0.2, z, 0, 0, 0, { seg: 8 });
  b.at(0.3, 1.45, -3.2, 0.3, () => crateInto(b, 0.9, 0.8, 0.9, 0x7b5a3c, 0x4d3927));
  b.flat([[[0, 10.9, -1.6], [0, 10.3, -1.6], [0, 10.6, -0.5]]], 0x1b1b22);
  return b.build({ material: MAT.double, receive: false });
});
const tealPoolMat = new THREE.MeshBasicMaterial({ map: puffTexture(), color: 0x45e8e0, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const tealPool = () => { const m = new THREE.Mesh(poolGeo, tealPoolMat); m.renderOrder = 1; return m; };

// ---------- frosty pier ----------
const SNOW = 0xf2f7ff, SNOW_D = 0xd6e4f5, ICE = 0xbfe6f5;
const FAIRY = [0xffe27a, 0xff6f6f, 0x8ff0ff, 0xa6ff9a];
function penguinInto(b, x, y, z, ry, s = 1) {
  b.at(x, y, z, ry, () => {
    b.sph(0.34, 0x1f2933, 0, 0.44, 0, 0.95, 1.25, 0.92, { seg: 10 }).sph(0.27, 0xf6f8fb, 0, 0.4, 0.15, 0.9, 1.18, 0.85, { seg: 9 });
    b.sph(0.22, 0x1f2933, 0, 0.9, 0.03, 1, 1, 1, { seg: 9 }).cone(0.06, 0.2, C.orange, 0, 0.87, 0.3, PI / 2, 0, 0, { seg: 6 });
    for (const sx of [-1, 1]) b.sph(0.2, 0x1f2933, sx * 0.33, 0.5, -0.02, 0.3, 1.2, 0.35, { seg: 7 }).sph(0.11, C.orange, sx * 0.14, 0.04, 0.1, 0.9, 0.4, 1.5, { seg: 7 }).sph(0.045, C.white, sx * 0.1, 0.96, 0.2, 1, 1, 0.6, { seg: 5 });
  }, s);
}
function firInto(b, x, y, z, h, rng, lights) {
  const r0 = h * 0.26;
  b.cyl(h * 0.035, h * 0.045, h * 0.2, 0x5a4030, x, y + h * 0.1, z, 0, 0, 0, { seg: 6 });
  for (let i = 0; i < 4; i++) {
    const r = r0 * (1 - i * 0.2), ty = y + h * (0.17 + i * 0.2), th = h * 0.36;
    b.cone(r, th, i % 2 ? 0x2f7d4f : 0x286c45, x, ty + th / 2, z, 0, i * 0.6, 0, { seg: 8 });
    b.cone(r * 0.62, th * 0.62, SNOW, x, ty + th * 0.7, z, 0, i * 0.6, 0, { seg: 8 });
    if (lights) for (let k = 0; k < 6; k++) { const a = k * 1.047 + i * 0.5; b.sph(h * 0.022, FAIRY[(k + i) % 4], x + Math.cos(a) * r * 0.74, ty + th * 0.2, z + Math.sin(a) * r * 0.74, 1, 1, 1, { glow: true, seg: 5, grad: 1 }); }
  }
  if (lights) b.add(new THREE.OctahedronGeometry(h * 0.045), 0xffe27a, x, y + h * 1.16, z, 0, 0.6, 0, 1, 1.3, 0.5, { glow: true, grad: 0.8 });
}
// Frosty Pier's lamp: a white post with a snowy cap, frosted lanterns, a snowflake on top, and a scarf somebody has knitted for it.
const frostLamp = () => prefab('frostLamp', () => {
  const b = new Builder(0.85), P = 0x4a86c8, W = 0xf6f9ff;
  b.sph(0.42, W, 0, 0, 0, 1, 0.4, 1, { seg: 9 }).cyl(0.15, 0.21, 0.6, P, 0, 0.3, 0, 0, 0, 0, { seg: 8 }).cyl(0.065, 0.1, 3.3, 0xdce9f8, 0, 2.2, 0, 0, 0, 0, { seg: 8 }).tor(0.13, 0.04, P, 0, 0.66, 0, PI / 2, 0, 0, { seg: 9, tseg: 5 });
  for (let i = 0; i < 4; i++) b.tor(0.13, 0.065, i % 2 ? 0xfff6e6 : 0xe0483a, 0, 2.02 + i * 0.1, 0, PI / 2, 0, 0, { seg: 10, tseg: 5 }); for (let i = 0; i < 4; i++) b.box(0.2, 0.17, 0.06, i % 2 ? 0xe0483a : 0xfff6e6, 0.05 + i * 0.03, 1.9 - i * 0.165, 0.19, 0, 0, 0.16);
  b.box(1.36, 0.08, 0.08, P, 0, 3.84, 0).box(1.4, 0.07, 0.15, W, 0, 3.91, 0);
  for (const sx of [-1, 1]) { b.tor(0.24, 0.028, P, sx * 0.3, 3.62, 0, 0, 0, 0, { arc: PI, seg: 8 }).cyl(0.17, 0.12, 0.36, 0xffe2a0, sx * 0.6, 3.5, 0, 0, 0, 0, { glow: true, grad: 0.85, seg: 6 }).cone(0.24, 0.18, P, sx * 0.6, 3.77, 0, 0, 0, 0, { seg: 6 }).sph(0.2, W, sx * 0.6, 3.83, 0, 1, 0.45, 1, { seg: 7 }).cyl(0.13, 0.08, 0.07, P, sx * 0.6, 3.29, 0, 0, 0, 0, { seg: 6 }); for (let i = 0; i < 3; i++) b.cone(0.03, 0.2 + i * 0.05, 0xc8f0ff, sx * (0.16 + i * 0.12), 3.72, 0.02, PI, 0, 0, { seg: 4 }); }
  for (let i = 0; i < 3; i++) b.box(0.62, 0.06, 0.06, 0xbfefff, 0, 4.28, 0, 0, 0, i * PI / 3, { glow: true, grad: 1 }); for (let i = 0; i < 6; i++) b.add(new THREE.OctahedronGeometry(0.08), 0xe8fbff, Math.cos(i * PI / 3) * 0.32, 4.28 + Math.sin(i * PI / 3) * 0.32, 0, 0, 0, i * PI / 3, 1.2, 1, 0.6, { glow: true });
  return b.build({ cast: true });
});
// A washing line of woollies: mittens, bobble hats and stockings, with fairy lights between.
const woolly20 = () => strung20('woolly20', 17, (b, i, y, z) => {
  const c = [0xe0483a, 0x2fb89a, 0x3f86e0, 0xff9a3a, 0x9a5fd8][(i >> 1) % 5], W = 0xfff6e6;
  if (i % 2 === 0) { b.sph(0.08, FAIRY[(i >> 1) % 4], 0, y - 0.09, z, 1, 1.2, 1, { glow: true, seg: 5, grad: 1 }); return; }
  const k = (i >> 1) % 3;
  if (k === 0) for (const d of [-0.17, 0.17]) b.box(0.07, 0.1, 0.2, W, 0, y - 0.08, z + d).sph(0.15, c, 0, y - 0.28, z + d, 0.4, 1.1, 0.85, { seg: 7 }).sph(0.07, c, 0, y - 0.22, z + d * 1.0 + 0.14, 0.5, 1.2, 0.8, { seg: 5 });
  else if (k === 1) b.sph(0.26, c, 0, y - 0.36, z, 0.5, 1, 1, { seg: 7 }).box(0.3, 0.13, 0.54, W, 0, y - 0.56, z).sph(0.09, W, 0, y - 0.1, z, 1, 1, 1, { seg: 6 });
  else b.box(0.1, 0.12, 0.26, W, 0, y - 0.09, z).box(0.09, 0.4, 0.2, c, 0, y - 0.33, z).sph(0.13, c, 0, y - 0.53, z + 0.08, 0.5, 0.8, 1.5, { seg: 7 }).sph(0.07, W, 0, y - 0.53, z + 0.24, 0.7, 1, 1, { seg: 5 });
}, 0x6b7a90);
const snowGround = () => prefab('snowGround', () => {
  // deep snow beside the pier: soft drifts with blue shadows, a ploughed bank along the edge, and somebody's tracks
  const b = new Builder(0.85), rng = makeRng(88), X = DECK_HALF, SH = 0xb4cdec;
  b.box(46, 3.6, CHUNK, SNOW, X + 23, -1.82, -CHUNK / 2);
  for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) b.box(0.05, 0.9, 3.85, k % 2 ? 0x8b9bb0 : 0xa3b2c6, X - 0.01, -0.6 - k * 0.95, -2 - i * 4 + (k % 2) * 2 - 1, 0, 0, 0, { grad: 0.9 });
  for (let i = 0; i < 20; i++) { const z = -1 - i * 2; b.sph(1, i % 2 ? 0xffffff : SNOW, X + 0.62 + (i % 3) * 0.07, 0.0, z, 0.52 + (i % 4) * 0.05, 0.28 + ((i * 7) % 5) * 0.045, 1.25, { seg: 8 }); }      // the ploughed bank
  for (let i = 0; i < 14; i++) { const x = X + 3.4 + rng() * 18, z = -rng() * CHUNK, w = 1.8 + rng() * 2.6, h = 0.3 + rng() * 0.45, d = 1.2 + rng() * 1.6; b.sph(1, SH, x + 0.35, -0.1, z + 0.45, w, h * 0.72, d, { seg: 9 }).sph(1, i % 3 ? 0xffffff : SNOW, x, -0.06, z - 0.1, w, h, d, { seg: 9 }); }
  for (let i = 0; i < 15; i++) b.sph(0.13, SH, X + 2.0 + (i % 2) * 0.36 + Math.sin(i * 0.5) * 0.4, 0.0, -1.5 - i * 2.6, 0.8, 0.2, 1.4, { seg: 6 });   // footprints
  for (let i = 0; i < 26; i++) b.add(new THREE.OctahedronGeometry(0.05), 0xe8fbff, X + 1.2 + rng() * 9, 0.05, -rng() * CHUNK, 0, rng() * 3, 0, 1, 0.5, 1, { glow: true, grad: 1 });      // glitter
  return b.build();
});
// An ice palace the penguins have built, with lamplit windows and a slide winding down the front for them to toboggan on. It faces -x (the pier).
const icePalace = () => prefab('icePalace', () => {
  const b = new Builder(0.8), A = 0x8fd8f4, B = 0xc4eefc, D = 0x5fb4e0;
  const tower = (x, z, r, h, roof) => {
    const g = new THREE.CylinderGeometry(r, r * 1.08, h, 10, Math.max(2, Math.round(h / 0.7))).toNonIndexed(); b.add(g, (px, py, pz, i) => [A, B, 0xa8e2f8][(Math.floor(i / 6) * 7 + (Math.floor(i / 60) % 2)) % 3], x, h / 2, z, 0, 0, 0, 1, 1, 1, { grad: 0.72 });
    b.cyl(r * 1.16, r * 1.1, 0.34, 0xffffff, x, h, z, 0, 0, 0, { seg: 10 }); if (roof) b.cone(r * 1.2, r * 2.2, D, x, h + r * 1.25, z, 0, 0, 0, { seg: 10 }).cone(r * 0.72, r * 1.3, 0xffffff, x, h + r * 1.75, z, 0, 0, 0, { seg: 10 }).sph(0.14, 0xffe27a, x, h + r * 2.45, z, 1, 1, 1, { glow: true, seg: 6 }); else for (let k = 0; k < 7; k++) b.box(r * 0.5, 0.36, 0.3, 0xffffff, x + Math.sin(k * 0.9) * r, h + 0.32, z + Math.cos(k * 0.9) * r, 0, k * 0.9, 0);
    b.box(0.12, 0.8, 0.5, 0xffd98a, x - r * 1.0, h * 0.66, z, 0, 0, 0, { glow: true, grad: 0.85 }).box(0.18, 0.1, 0.64, 0xffffff, x - r * 1.02, h * 0.66 - 0.46, z);
  };
  b.sph(1, SNOW, 0, 0, 0, 5.4, 0.45, 6.6, { seg: 14 });
  b.box(3.4, 3.4, 6.4, A, 0.9, 1.7, 0, 0, 0, 0, { grad: 0.7 }).box(3.7, 0.3, 6.7, 0xffffff, 0.9, 3.45, 0); for (let i = 0; i < 6; i++) b.box(0.4, 0.4, 0.62, 0xffffff, -0.8, 3.75, -2.8 + i * 1.12);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) b.box(0.08, 0.68, 0.94, (i + r) % 2 ? B : 0x9adcf6, -0.84, 0.55 + r * 0.76, -2.7 + i * 1.04 + (r % 2) * 0.3, 0, 0, 0, { grad: 0.85 });
  tower(-0.3, -3.6, 1.25, 5.2, true); tower(-0.3, 3.6, 1.15, 4.3, false); tower(2.2, 0.4, 1.5, 7.2, true);
  b.add(new THREE.CylinderGeometry(0.85, 0.85, 0.2, 14, 1, false, PI / 2, PI), 0xffc46b, -0.9, 1.3, 1.2, 0, -PI / 2, 0, 1, 1, 1, { glow: true }).box(0.2, 1.2, 1.7, 0xffc46b, -0.92, 0.7, 1.2, 0, 0, 0, { glow: true, grad: 0.7 }).tor(0.98, 0.2, 0xffffff, -0.96, 1.25, 1.2, 0, PI / 2, 0, { arc: PI, seg: 12 });
  // the slide: from the round tower down the front in one long curve
  for (let i = 0; i < 14; i++) { const t = i / 13, x = -1.9 - Math.sin(t * 2.6) * 1.1, z = 3.4 - t * 6.4, y = 3.9 * (1 - t) ** 1.35 + 0.35; b.box(1.1, 0.24, 0.66, B, x, y, z, 0.5 * (1 - t), Math.cos(t * 2.6) * 0.5, 0); for (const sx of [-1, 1]) b.sph(0.22, 0xffffff, x + sx * 0.58, y + 0.16, z, 0.8, 0.9, 1.6, { seg: 6 }); if (i % 4 === 1 && y > 1.2) b.cyl(0.14, 0.18, y, D, x, y / 2, z, 0, 0, 0, { seg: 6 }); }
  penguinInto(b, -2.7, 2.7, 1.9, PI + 0.2, 1.15); penguinInto(b, -3.0, 1.1, -1.0, PI, 1.1); penguinInto(b, -0.3, 4.6, 3.5, -PI / 2, 1.1); penguinInto(b, -3.3, 0.35, -4.3, -PI / 2 - 0.4, 1.3); penguinInto(b, -3.0, 0.35, 4.6, -PI / 2 + 0.3, 1.2);
  b.cyl(0.04, 0.04, 1.5, 0xffffff, -0.3, 5.2, 3.6).box(0.03, 0.5, 0.8, 0xe0483a, -0.3, 5.7, 3.2);
  return b.build({ cast: true });
});
const snowHills = (v) => prefab('snowhills' + v, () => {
  const b = new Builder(0.85), rng = makeRng(830 + v);
  const hills = [];
  for (let i = 0; i < 8; i++) { const hl = { x: 28 + rng() * 15, z: -rng() * CHUNK, sx: 8 + rng() * 6, sy: 4 + rng() * 5, sz: 7 + rng() * 6 }; hl.sy += (hl.x - 28) * 0.3; hills.push(hl); b.sph(1, i % 2 ? SNOW : SNOW_D, hl.x, 0, hl.z, hl.sx, hl.sy, hl.sz, { seg: 9 }); }
  const top = (hl, dx, dz) => hl.sy * Math.sqrt(Math.max(0.05, 1 - (dx / hl.sx) ** 2 - (dz / hl.sz) ** 2)) - 0.3;
  for (const hl of hills) for (let t = 0; t < 2; t++) { const dx = (rng() - 0.6) * hl.sx * 0.9, dz = (rng() - 0.5) * hl.sz * 0.9; firInto(b, hl.x + dx, top(hl, dx, dz), hl.z + dz, 4.5 + rng() * 3, rng, false); }
  for (let i = 0; i < 3; i++) {   // cabins with lit windows
    const hl = hills[i * 2 + v], dx = -hl.sx * 0.45, y = top(hl, dx, 0) - 0.5, x = hl.x + dx, z = hl.z;
    b.box(3.6, 2.6, 4.4, 0x7a5236, x, y + 1.3, z).prism(4.9, 1.7, 4.2, SNOW, x, y + 2.6, z, PI / 2).box(0.6, 1.3, 0.6, 0x6b4a3a, x + 0.8, y + 3.8, z + 1.2).box(0.7, 0.14, 0.7, SNOW, x + 0.8, y + 4.5, z + 1.2);
    for (const wz of [-1.1, 1.1]) b.box(0.08, 0.8, 0.8, 0xffd27a, x - 1.82, y + 1.5, z + wz, 0, 0, 0, { glow: true, grad: 1 });
    b.box(0.08, 1.5, 0.7, 0x4d3927, x - 1.82, y + 0.9, z);
  }
  return b.build({ receive: false });
});
const fir = (v) => prefab('fir' + v, () => {
  const b = new Builder(0.85), rng = makeRng(40 + v);
  firInto(b, 0, 0, 0, 5.2 + v * 1.3, rng, v > 0);
  b.sph(1, SNOW, 0, 0, 0, 1.5, 0.3, 1.5, { seg: 7 });
  return b.build({ cast: true, receive: false });
});
const cabinStall = (col, text) => prefab('stall' + col + text, () => {
  // a log-cabin market stall; the counter faces +z like the kiosk
  const b = new Builder(0.85);
  b.box(3.6, 0.2, 2.8, 0x6b4a3a, 0, 0.1, 0);
  for (let i = 0; i < 6; i++) b.cyl(0.13, 0.13, 3.3, i % 2 ? 0x8a5f3e : 0x7a5236, 0, 0.33 + i * 0.25, -1.2, 0, 0, PI / 2, { seg: 6 });
  for (const sx of [-1, 1]) for (let i = 0; i < 10; i++) b.cyl(0.13, 0.13, 2.5, i % 2 ? 0x8a5f3e : 0x7a5236, sx * 1.6, 0.33 + i * 0.25, 0, PI / 2, 0, 0, { seg: 6 });
  b.box(3.3, 1.0, 0.2, col, 0, 0.7, 1.15).box(3.5, 0.1, 0.6, 0xc9a26a, 0, 1.25, 1.3);
  b.box(3.1, 1.25, 0.08, 0xffd98a, 0, 1.95, -0.6, 0, 0, 0, { glow: true, grad: 0.8 });                // warm light inside
  for (let i = 0; i < 3; i++) b.cyl(0.14, 0.11, 0.22, [C.red, C.white, C.teal][i], -1.2 + i * 0.4, 1.41, 1.3, 0, 0, 0, { seg: 8 }).sph(0.14, 0xfffaf2, -1.2 + i * 0.4, 1.54, 1.3, 1, 0.6, 1, { seg: 7 });
  penguinInto(b, 0.75, 1.02, 0.75, 0, 1.1); b.sph(0.26, col, 0.75, 2.12, 0.78, 1, 0.75, 1, { seg: 9 }).tor(0.24, 0.05, 0xfffaf2, 0.75, 2.05, 0.78, PI / 2, 0, 0, { seg: 10, tseg: 5 }).sph(0.09, 0xfffaf2, 0.75, 2.34, 0.78, 1, 1, 1, { seg: 6 });      // the stallholder
  for (let i = 0; i < 7; i++) b.box(0.44, 0.34, 0.06, i % 2 ? 0xfffaf2 : col, -1.44 + i * 0.48, 2.5, 1.42, -0.25, 0, 0);      // a striped blind
  b.prism(3.3, 1.5, 4.3, 0x6b4a3a, 0, 2.75, 0.1, PI / 2).prism(3.5, 1.6, 4.5, SNOW, 0, 2.83, 0.1, PI / 2);
  for (let i = 0; i < 9; i++) b.cone(0.05, 0.22 + (i % 3) * 0.12, 0xdff2ff, -1.8 + i * 0.45, 2.72 - (i % 3) * 0.06, 1.82, PI, 0, 0, { seg: 5 });   // icicles
  for (let i = 0; i < 10; i++) b.sph(0.065, FAIRY[i % 4], -1.8 + i * 0.4, 2.6 + Math.abs((i % 2) - 0.5) * 0.08, 1.78, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
  const g = new THREE.Group(); g.add(b.build({ cast: true }));
  const s = signMesh(text, 2.6, 0.42, '#fff3d6', '#1c3b5a', '#e5383b'); s.position.set(0, 0.72, 1.26); g.add(s);
  return g;
});
const igloo = () => prefab('igloo', () => {
  const b = new Builder(0.9);
  b.add(new THREE.SphereGeometry(2.3, 14, 7, 0, PI * 2, 0, PI / 2), (x, y, z) => ((Math.floor(y / 0.46) + Math.floor((Math.atan2(z, x) + PI) * 2.6 + (Math.floor(y / 0.46) % 2) * 0.5)) % 2 ? SNOW : SNOW_D), 0, 0, 0);
  b.add(new THREE.CylinderGeometry(0.95, 0.95, 1.6, 10, 1, false, 0, PI), SNOW_D, 0, 0, 2.5, PI / 2, PI / 2, 0).box(1.5, 1.0, 0.06, 0xffc46b, 0, 0.5, 2.0, 0, 0, 0, { glow: true, grad: 0.7 });
  b.sph(1, SNOW, 0, 0, 0, 3.0, 0.25, 3.0, { seg: 8 });
  penguinInto(b, 1.9, 0.1, 2.6, 0.6, 0.9);
  return b.build({ cast: true });
});
const frozenPond = () => prefab('pond', () => {
  const b = new Builder(0.95);
  b.cyl(3.6, 3.6, 0.06, ICE, 0, 0.16, 0, 0, 0, 0, { seg: 14 }).cyl(2.2, 2.2, 0.065, 0xd9f3fb, 0.5, 0.162, -0.3, 0, 0, 0, { seg: 10 });
  b.tor(3.7, 0.35, SNOW, 0, 0.1, 0, PI / 2, 0, 0, { seg: 14, tseg: 5 });
  penguinInto(b, -1.2, 0.2, 0.6, 2.2); penguinInto(b, 1.3, 0.2, -1.0, -0.7, 0.8); penguinInto(b, 0.4, 0.2, 1.6, 3.6, 0.7);
  b.cyl(0.04, 0.04, 1.2, C.woodDark, -3.2, 0.7, 2.4).box(0.9, 0.5, 0.05, C.red, -3.2, 1.3, 2.4);
  return b.build({ cast: true });
});
const iceFloe = (v) => prefab('floe' + v, () => {
  const b = new Builder(0.9), r = 2.2 + v * 0.9;
  b.cyl(r, r * 0.8, 0.7, (x, y) => (y > 0.2 ? SNOW : ICE), 0, 0.05, 0, 0, v, 0, { seg: 6 + v });
  b.sph(1, SNOW, 0.3, 0.4, -0.2, r * 0.5, 0.25, r * 0.4, { seg: 6 });
  penguinInto(b, -0.5, 0.4, 0.5, 1.0 + v * 2); if (v) penguinInto(b, 0.9, 0.4, -0.6, -1.8, 0.8);
  return b.build({ receive: false });
});
const iceberg = (v) => prefab('berg' + v, () => {
  // chiselled blue ice with snow lying on every shelf, and a waterline of foam
  const b = new Builder(0.72), rng = makeRng(950 + v), Y = WATER_Y;
  for (let i = 0; i < 6; i++) { const x = i ? (rng() - 0.5) * 9 : 0, z = i ? (rng() - 0.5) * 8 : 0, h = i ? 3 + rng() * 5 : 11 + v * 2, w = i ? 2.2 + rng() * 2 : 3.4; b.cyl(w * 0.42, w, h, [0x8fd0ee, 0xb4e4f8, 0x74bce4][i % 3], x, Y + h / 2 - 0.4, z, 0, rng() * 3, (rng() - 0.5) * 0.16, { seg: 6, sharp: true }).cone(w * 0.62, h * 0.3, 0xffffff, x, Y + h * 1.04 - 0.4, z, 0, rng() * 3, 0, { seg: 6 }).cyl(w * 0.86, w * 0.94, 0.4, 0xffffff, x + 0.3, Y + h * 0.3, z, 0, rng() * 3, 0, { seg: 6 }); }
  b.cyl(8.0, 8.4, 0.3, 0xe2f8ff, 0, Y + 0.12, 0, 0, 0, 0, { seg: 11 }); penguinInto(b, 6.4, Y + 0.25, 2.2, 1.6, 1.6); penguinInto(b, 6.0, Y + 0.25, 0.8, 1.4, 1.3);
  return b.build({ receive: false });
});
// ---------- Christmas Pier ----------
const XR = 0xd8342f, XG = 0x2f9d5c, XGOLD = 0xffd24a, GINGER = 0xb5713a, ICING = 0xfffaf0;
const GIFTS = [[XR, XGOLD], [XG, 0xffffff], [0x2f6fd0, XGOLD], [0xff7ab8, 0xffffff], [0xf2c23a, XR], [0x8a4fd0, 0x9ff0e0]];
// Christmas Pier's lamp: a candy cane with a lantern hanging from its crook, and a wreath with a bow half way up.
const caneLamp = () => prefab('caneLamp', () => {
  const b = new Builder(0.86), R = 0.32; b.detail = 0.65;
  b.sph(0.44, SNOW, 0, 0, 0, 1, 0.42, 1, { seg: 9 }); for (let i = 0; i < 11; i++) b.cyl(0.115, 0.115, 0.335, i % 2 ? 0xffffff : XR, 0, 0.33 * (i + 0.5), 0, 0, 0, 0, { seg: 9, open: true });
  for (const sx of [-1, 1]) { for (let k = 0; k < 4; k++) b.tor(R, 0.1, k % 2 ? 0xffffff : XR, sx * R, 3.62, 0, 0, sx > 0 ? 0 : PI, PI - (k + 1) * PI / 4, { arc: PI / 4 + 0.03, seg: 4, tseg: 8 }); b.cyl(0.02, 0.02, 0.16, XGOLD, sx * R * 2, 3.52, 0).cone(0.23, 0.18, XG, sx * R * 2, 3.38, 0, 0, 0, 0, { seg: 6 }).sph(0.18, SNOW, sx * R * 2, 3.45, 0, 1, 0.45, 1, { seg: 7 }).cyl(0.16, 0.11, 0.34, 0xffdc90, sx * R * 2, 3.13, 0, 0, 0, 0, { glow: true, grad: 0.85, seg: 6 }).cyl(0.12, 0.07, 0.07, XG, sx * R * 2, 2.94, 0, 0, 0, 0, { seg: 6 }); }
  b.tor(0.3, 0.1, 0x2f8a52, 0, 2.1, 0.12, 0, 0, 0, { seg: 12, tseg: 6 }); for (let i = 0; i < 6; i++) b.sph(0.055, i % 2 ? XR : FAIRY[0], Math.cos(i * 1.05) * 0.3, 2.1 + Math.sin(i * 1.05) * 0.3, 0.22, 1, 1, 1, { seg: 5, glow: !(i % 2) }); for (const sx of [-1, 1]) b.sph(0.13, XR, sx * 0.12, 1.8, 0.24, 1.1, 0.65, 0.5, { seg: 7 }).box(0.08, 0.3, 0.03, XR, sx * 0.08, 1.62, 0.24, 0, 0, sx * 0.3); b.sph(0.06, XGOLD, 0, 1.8, 0.29, 1, 1, 1, { seg: 5 });
  b.add(new THREE.OctahedronGeometry(0.17), 0xfff3b0, 0, 4.24, 0, 0, 0, 0, 1, 1.4, 0.5, { glow: true, grad: 0.85 }).add(new THREE.OctahedronGeometry(0.17), 0xfff3b0, 0, 4.24, 0, 0, 0, PI / 2, 1, 1.4, 0.5, { glow: true, grad: 0.85 });
  return b.build({ cast: true });
});
// A swag of fir with fairy lights in it, and a red bow or a bauble here and there.
const firSwag20 = () => strung20('firSwag20', 22, (b, i, y, z) => {
  b.cone(0.17, 0.95, i % 2 ? 0x2f8a52 : 0x267344, 0, y, z, PI / 2 + (i % 2 ? 0.12 : -0.12), 0, 0, { seg: 5 }); b.sph(0.075, FAIRY[i % 4], i % 2 ? 0.13 : -0.13, y - 0.14, z, 1, 1, 1, { glow: true, seg: 4, grad: 1 });
  if (i % 6 === 2) { for (const d of [-1, 1]) b.sph(0.17, XR, 0, y - 0.1, z + d * 0.16, 0.7, 0.7, 1, { seg: 7 }).box(0.04, 0.34, 0.1, XR, 0, y - 0.32, z + d * 0.1, d * -0.3, 0, 0); b.sph(0.08, XGOLD, 0, y - 0.1, z, 1.6, 1, 1, { seg: 6 }); }
  else if (i % 6 === 5) b.sph(0.18, [XR, 0x3f7fe0, 0x9a5fd8][(i / 6) % 3 | 0], 0, y - 0.36, z, 1, 1, 1, { seg: 9 }).cyl(0.05, 0.05, 0.08, XGOLD, 0, y - 0.16, z, 0, 0, 0, { seg: 6 });
}, 0x2f6a42);
// The bandstand: three snowmen singing carols under a snowy striped roof. The front faces -x (the pier).
const carolStand = () => prefab('carolStand', () => {
  const b = new Builder(0.86);
  b.cyl(3.3, 3.5, 0.7, 0xb8402f, 0, 0.35, 0, 0, 0, 0, { seg: 8 }).cyl(3.4, 3.4, 0.14, ICING, 0, 0.72, 0, 0, 0, 0, { seg: 8 }).sph(1, SNOW, 0, 0, 0, 4.8, 0.3, 4.8, { seg: 12 });
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4, x = Math.sin(a) * 2.95, z = Math.cos(a) * 2.95; for (let k = 0; k < 6; k++) b.cyl(0.11, 0.11, 0.46, k % 2 ? 0xffffff : XR, x, 1.0 + k * 0.455, z, 0, 0, 0, { seg: 7 }); b.sph(0.13, FAIRY[i % 4], x * 1.08, 3.62, z * 1.08, 1, 1, 1, { glow: true, seg: 6 }); for (let k = 1; k < 4; k++) { const a2 = a + k * PI / 16; b.sph(0.09, FAIRY[(i + k) % 4], Math.sin(a2) * 3.05, 3.5 - Math.sin(k * PI / 4) * 0.2, Math.cos(a2) * 3.05, 1, 1, 1, { glow: true, seg: 5 }); } }
  const g = new THREE.ConeGeometry(3.8, 1.9, 16, 1).toNonIndexed(); b.add(g, (x, y, z, i) => (Math.floor(i / 3) % 2 ? XR : 0xfffaf0), 0, 4.65, 0).cone(2.3, 1.2, SNOW, 0, 5.1, 0, 0, 0, 0, { seg: 12 }).sph(0.24, XGOLD, 0, 5.85, 0, 1, 1, 1, { seg: 8, glow: true });
  const singer = (x, z, s, scarf, hat) => b.at(x, 0.76, z, -PI / 2, () => {
    b.sph(0.6, 0xf6f9ff, 0, 0.5, 0, 1, 0.92, 1, { seg: 12 }).sph(0.44, 0xf6f9ff, 0, 1.24, 0, 1, 0.95, 1, { seg: 12 }).sph(0.35, 0xf6f9ff, 0, 1.84, 0, 1, 1, 1, { seg: 12 }).cone(0.07, 0.34, 0xff8a2a, 0, 1.86, 0.48, PI / 2, 0, 0, { seg: 7 }).sph(0.11, 0x7a2a2a, 0, 1.67, 0.29, 0.9, 1.1, 0.5, { seg: 8 }); palFaceInto(b, 0, 1.98, 0.3, 0.8, 0.15, { smile: false, cheek: 0xffa0a8 });
    b.tor(0.33, 0.1, scarf, 0, 1.52, 0, PI / 2, 0, 0, { seg: 13, tseg: 6 }).box(0.18, 0.46, 0.07, scarf, 0.2, 1.28, 0.42, 0, 0, 0.12).box(0.6, 0.42, 0.05, 0xfffaf0, 0, 1.12, 0.58, -0.45, 0, 0).box(0.05, 0.44, 0.06, XR, 0, 1.12, 0.58, -0.45, 0, 0);
    if (hat) b.cyl(0.42, 0.42, 0.05, 0x20252e, 0, 2.14, 0, 0, 0, 0, { seg: 12 }).cyl(0.27, 0.25, 0.36, 0x20252e, 0, 2.32, 0, 0, 0, 0, { seg: 12 }).cyl(0.265, 0.265, 0.08, scarf, 0, 2.2, 0, 0, 0, 0, { seg: 12 }); else b.sph(0.34, scarf, 0, 2.02, -0.02, 1.02, 0.7, 1.02, { seg: 11 }).sph(0.12, 0xfffaf0, 0, 2.3, -0.02, 1, 1, 1, { seg: 7 });
  }, s);
  singer(-0.9, -1.35, 1.0, XG, true); singer(-1.2, 0.15, 0.82, 0x3f7fe0, false); singer(-0.8, 1.45, 0.94, 0x9a5fd8, true);
  return b.build({ cast: true });
});
// A candy-cane arch over the whole pier, hung with fairy lights and a big star.
const candyArch = () => prefab('candyarch', () => {
  const b = new Builder(0.88), RX = 4.5, Y0 = 4.6, N = 18;
  for (const sx of [-1, 1]) {
    b.box(0.7, 0.5, 0.7, ICING, sx * RX, 0.25, 0).sph(0.55, SNOW, sx * RX, 0.5, 0, 1, 0.4, 1, { seg: 8 });
    for (let i = 0; i < 9; i++) b.cyl(0.2, 0.2, 0.47, i % 2 ? 0xffffff : 0xe5383b, sx * RX, 0.6 + 0.455 * (i + 0.5), 0, 0, 0, 0, { seg: 10 });
    // a bow of holly where the arch springs
    for (const s2 of [-1, 1]) b.sph(0.3, XG, sx * RX + s2 * 0.26, Y0 + 0.05, 0.22, 1, 0.5, 0.3, { seg: 7 });
    for (const [x, y] of [[0, 0], [0.09, 0.09], [-0.09, 0.09]]) b.sph(0.08, XR, sx * RX + x, Y0 + y, 0.32, 1, 1, 1, { seg: 6 });
  }
  for (let k = 0; k < N; k++) b.tor(RX, 0.2, k % 2 ? 0xffffff : 0xe5383b, 0, Y0, 0, 0, 0, k * (PI / N), { arc: PI / N + 0.01, seg: 3, tseg: 10 });
  for (let i = 1; i < 26; i++) { const a = (PI * i) / 26, sag = 0.5 + Math.abs(Math.sin(a * 6.5)) * 0.25; b.sph(0.11, FAIRY[i % 4], Math.cos(a) * (RX - sag), Y0 + Math.sin(a) * (RX - sag), 0.1, 1, 1, 1, { glow: true, seg: 6, grad: 1 }); }
  b.cyl(0.02, 0.02, 0.9, XGOLD, 0, Y0 + RX - 0.6, 0);
  b.add(new THREE.OctahedronGeometry(0.42), 0xfff3b0, 0, Y0 + RX - 1.3, 0, 0, 0.6, 0, 1, 1.35, 0.45, { glow: true, grad: 0.85 });
  b.add(new THREE.OctahedronGeometry(0.42), 0xfff3b0, 0, Y0 + RX - 1.3, 0, 0, 0.6, PI / 2, 1, 1.35, 0.45, { glow: true, grad: 0.85 });
  return b.build({ cast: true });
});
// The giant Christmas tree of the pier, with baubles, lights, a star and presents underneath.
const giantTree = () => prefab('gianttree', () => {
  const b = new Builder(0.84), rng = makeRng(1225);
  b.cyl(0.55, 0.7, 2.0, 0x5a4030, 0, 1.0, 0, 0, 0, 0, { seg: 8 }).sph(1, SNOW, 0, 0, 0, 5.2, 0.4, 5.2, { seg: 10 });
  for (let i = 0; i < 6; i++) {
    const r = 4.3 - i * 0.66, y = 1.5 + i * 1.75, h = 3.1;
    b.cone(r, h, i % 2 ? 0x2f7d4f : 0x286c45, 0, y + h / 2, 0, 0, i * 0.5, 0, { seg: 12 }).cone(r * 0.6, h * 0.6, SNOW, 0, y + h * 0.71, 0, 0, i * 0.5, 0, { seg: 12 });
    const n = 10 - i;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * PI * 2 + i * 0.4, rr = r * 0.8;
      if (k % 2) b.sph(0.24, [XR, XGOLD, 0x2f6fd0, 0xff7ab8][(k + i) % 4], Math.cos(a) * rr, y + 0.28, Math.sin(a) * rr, 1, 1, 1, { seg: 8 });
      else b.sph(0.13, FAIRY[(k + i) % 4], Math.cos(a) * rr, y + 0.5, Math.sin(a) * rr, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
    }
  }
  for (const rz of [0, PI / 2]) b.add(new THREE.OctahedronGeometry(0.7), 0xfff3b0, 0, 14.1, 0, 0, 0.5, rz, 1, 1.4, 0.4, { glow: true, grad: 0.85 });
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, d = 2.4 + rng() * 1.6, sz = 0.7 + rng() * 0.8, g = GIFTS[i % 6]; giftInto(b, sz, sz * (0.6 + rng() * 0.5), sz, g[0], g[1], Math.cos(a) * d, 0.25, Math.sin(a) * d, rng() * 3); }
  return b.build({ cast: true, receive: false });
});
// Santa's toy workshop; the front faces +z.
const workshop = () => prefab('workshop', () => {
  const b = new Builder(0.85);
  b.box(7, 3.6, 5, 0xc23b2e, 0, 1.8, 0).box(7.15, 0.3, 5.15, ICING, 0, 0.15, 0).box(7.1, 0.2, 5.1, XG, 0, 3.5, 0);
  for (const sx of [-1, 1]) b.box(0.3, 3.6, 0.3, ICING, sx * 3.45, 1.8, 2.45);
  b.prism(5.8, 2.3, 7.8, 0x6b4a3a, 0, 3.6, 0, PI / 2).prism(6.0, 2.4, 8.0, SNOW, 0, 3.7, 0, PI / 2);
  b.box(1.4, 2.3, 0.12, XG, 0, 1.15, 2.5).box(1.6, 0.14, 0.16, ICING, 0, 2.36, 2.52).sph(0.08, XGOLD, 0.45, 1.1, 2.6, 1, 1, 1, { seg: 6 });
  // the end walls, which are what Robyn sees as she comes: timbers, a big lit window and a sledge leaning up
  for (const sx of [-1, 1]) { for (const z of [-2.4, 0, 2.4]) b.box(0.14, 3.4, 0.26, 0x6b3a2a, sx * 3.54, 1.8, z); for (let i = 0; i < 8; i++) b.box(0.05, 0.03, 4.9, 0x8f2f26, sx * 3.52, 0.6 + i * 0.4, 0); for (const z of [-1.2, 1.2]) { b.box(0.1, 1.2, 1.3, 0xffd98a, sx * 3.54, 1.95, z, 0, 0, 0, { glow: true, grad: 0.8 }); for (const d of [-0.68, 0, 0.68]) b.box(0.16, 1.36, 0.09, ICING, sx * 3.55, 1.95, z + d); for (const y of [1.3, 1.95, 2.62]) b.box(0.18, 0.1, 1.5, ICING, sx * 3.56, y, z); b.box(0.34, 0.16, 1.5, XG, sx * 3.66, 1.12, z).sph(0.7, SNOW, sx * 3.66, 1.22, z, 0.26, 0.16, 1.05, { seg: 8 }); } b.prism(4.6, 1.9, 0.1, 0xa83a2c, sx * 3.5, 3.6, 0, PI / 2).cyl(0.42, 0.42, 0.12, 0xffd98a, sx * 3.58, 4.35, 0, 0, 0, PI / 2, { seg: 12, glow: true }).tor(0.46, 0.08, ICING, sx * 3.6, 4.35, 0, 0, PI / 2, 0, { seg: 14 }); }
  b.tor(0.34, 0.1, 0x286c45, 0, 1.75, 2.6, 0, 0, 0, { seg: 12 }).sph(0.1, XR, 0, 1.42, 2.66, 1.6, 1, 0.6, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.box(1.5, 1.3, 0.08, 0xffd98a, sx * 2.2, 2.0, 2.5, 0, 0, 0, { glow: true, grad: 0.8 });
    b.box(1.7, 0.12, 0.14, ICING, sx * 2.2, 2.7, 2.52).box(1.7, 0.16, 0.26, ICING, sx * 2.2, 1.3, 2.56).box(0.08, 1.3, 0.12, ICING, sx * 2.2, 2.0, 2.53).box(1.5, 0.08, 0.12, ICING, sx * 2.2, 2.0, 2.53);
    caneInto(b, sx * 1.0, 0, 2.75, 1.9, 0.09, -sx);
  }
  for (let i = 0; i < 18; i++) b.sph(0.085, FAIRY[i % 4], -3.4 + i * 0.4, 3.42 + Math.abs((i % 2) - 0.5) * 0.1, 2.62, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
  for (let i = 0; i < 12; i++) b.cone(0.06, 0.25 + (i % 3) * 0.15, 0xdff2ff, -3.3 + i * 0.6, 3.52 - (i % 3) * 0.07, 2.95, PI, 0, 0, { seg: 5 });
  b.box(1.0, 2.2, 1.0, 0x8a4a3a, 2.2, 5.3, -0.9).box(1.2, 0.2, 1.2, SNOW, 2.2, 6.45, -0.9);
  for (let i = 0; i < 4; i++) b.sph(0.4 + i * 0.16, i % 2 ? 0xe6ecf5 : 0xffffff, 2.2 + i * 0.35, 7.1 + i * 0.75, -0.9, 1, 0.9, 1, { seg: 7 });
  // a big cog over the door, because toys are made here
  b.cyl(0.55, 0.55, 0.1, XGOLD, 0, 3.05, 2.56, PI / 2, 0, 0, { seg: 12 }).cyl(0.2, 0.2, 0.14, 0xc23b2e, 0, 3.05, 2.58, PI / 2, 0, 0, { seg: 8 });
  for (let i = 0; i < 8; i++) b.box(0.2, 0.2, 0.1, XGOLD, Math.cos(i * 0.785) * 0.62, 3.05 + Math.sin(i * 0.785) * 0.62, 2.56, 0, 0, i * 0.785);
  giftInto(b, 0.9, 0.7, 0.9, GIFTS[2][0], GIFTS[2][1], -2.9, 0, 3.4, 0.3); giftInto(b, 0.6, 0.5, 0.6, GIFTS[3][0], GIFTS[3][1], -2.1, 0, 3.6, -0.4); giftInto(b, 0.7, 0.9, 0.7, GIFTS[4][0], GIFTS[4][1], 3.0, 0, 3.3, 0.5);
  const g = new THREE.Group(); g.add(b.build({ cast: true }));
  const s = signMesh('TOY WORKSHOP', 3.4, 0.5, '#fff3d6', '#1f6b3e', '#e5383b'); s.position.set(0, 4.35, 2.2); s.rotation.x = -0.25; g.add(s);
  return g;
});
// A gingerbread house iced with sweets; the front faces +z.
const gingerHouse = () => prefab('gingerhouse', () => {
  const b = new Builder(0.86), SW = [XR, 0x8ff0ff, XGOLD, 0xff7ab8, 0xa6ff9a];
  b.box(4.4, 2.7, 3.6, GINGER, 0, 1.35, 0).box(4.6, 0.22, 3.8, ICING, 0, 0.11, 0);
  b.prism(4.4, 2.2, 5.0, 0x9a5a2c, 0, 2.7, 0, PI / 2).prism(4.6, 2.25, 5.2, ICING, 0, 2.82, 0, PI / 2);
  for (let i = 0; i < 11; i++) b.sph(0.26, ICING, -2.5 + i * 0.5, 2.78, 2.28, 1, 1.1 + (i % 2) * 0.5, 0.7, { seg: 7 });      // icing dripping off the eaves
  for (let i = 0; i < 14; i++) { const u = (i % 7) / 6, row = i < 7 ? 0 : 1; b.sph(0.17, SW[i % 5], -2.1 + u * 4.2, 3.35 + row * 0.75, 1.55 - row * 0.85, 1, 0.8, 1, { seg: 7 }); }
  b.cyl(0.6, 0.6, 0.12, 0x7a3f1d, 0, 1.25, 1.8, PI / 2, 0, 0, { seg: 12 }).box(1.2, 1.25, 0.12, 0x7a3f1d, 0, 0.62, 1.8).tor(0.64, 0.07, ICING, 0, 1.25, 1.84, 0, 0, 0, { arc: PI, seg: 10 }).sph(0.07, XGOLD, 0.35, 0.8, 1.9, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.box(0.85, 0.85, 0.08, 0xffd98a, sx * 1.45, 1.55, 1.8, 0, 0, 0, { glow: true, grad: 0.8 });
    b.tor(0.5, 0.07, ICING, sx * 1.45, 1.55, 1.84, 0, 0, PI / 4, { seg: 4 });
    b.cyl(0.36, 0.36, 0.1, ICING, sx * 1.45, 0.55, 1.84, PI / 2, 0, 0, { seg: 12 }).cyl(0.2, 0.2, 0.12, XR, sx * 1.45, 0.55, 1.86, PI / 2, 0, 0, { seg: 8 });     // peppermint swirls
    caneInto(b, sx * 2.3, 0, 1.95, 2.3, 0.1, -sx);
    // lollipop trees in the front garden
    b.cyl(0.05, 0.05, 1.6, ICING, sx * 3.1, 0.8, 2.6).cyl(0.55, 0.55, 0.14, SW[sx > 0 ? 3 : 1], sx * 3.1, 1.9, 2.6, PI / 2, 0, 0, { seg: 14 }).cyl(0.3, 0.3, 0.16, ICING, sx * 3.1, 1.9, 2.6, PI / 2, 0, 0, { seg: 10 }).cyl(0.12, 0.12, 0.18, SW[sx > 0 ? 3 : 1], sx * 3.1, 1.9, 2.6, PI / 2, 0, 0, { seg: 8 });
  }
  b.box(0.6, 1.2, 0.6, GINGER, -1.3, 4.3, -0.5).box(0.75, 0.16, 0.75, ICING, -1.3, 4.95, -0.5);
  b.sph(1, SNOW, 0, 0, 1.2, 3.6, 0.22, 2.6, { seg: 8 });
  return b.build({ cast: true });
});
// One of the reindeer, waiting by the workshop; v 1 has the shiny nose. Faces +z.
const reindeer = (v) => prefab('reindeer' + v, () => {
  const b = new Builder(0.85), BR = 0x8a5a36, BR_D = 0x5f3d24, CR = 0xe9d9bf;
  b.cap(0.33, 0.85, BR, 0, 1.2, 0, PI / 2, 0, 0, { seg: 10 }).sph(0.3, CR, 0, 1.08, 0.42, 0.8, 0.8, 0.7, { seg: 8 }).sph(0.12, CR, 0, 1.38, -0.78, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) for (const z of [-0.42, 0.42]) b.cyl(0.07, 0.055, 0.95, BR, sx * 0.2, 0.52, z, 0, 0, 0, { seg: 6 }).cyl(0.075, 0.085, 0.14, 0x2a1d14, sx * 0.2, 0.07, z, 0, 0, 0, { seg: 6 });
  b.cyl(0.15, 0.2, 0.75, BR, 0, 1.66, 0.62, 0.55, 0, 0, { seg: 8 }).sph(0.22, BR, 0, 2.02, 0.86, 1, 1, 1.25, { seg: 9 }).sph(0.14, CR, 0, 1.96, 1.1, 1, 0.9, 1.1, { seg: 7 });
  if (v) b.sph(0.085, 0xff4a3a, 0, 1.99, 1.25, 1, 1, 1, { glow: true, seg: 7, grad: 0.9 }); else b.sph(0.07, 0x2a1d14, 0, 1.99, 1.24, 1, 1, 1, { seg: 6 });
  b.tor(0.2, 0.05, XR, 0, 1.6, 0.6, 1.0, 0, 0, { seg: 10 }).sph(0.07, XGOLD, 0, 1.44, 0.76, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.sph(0.045, 0x1f2933, sx * 0.15, 2.08, 1.0, 1, 1, 0.6, { seg: 5 }).sph(0.1, BR_D, sx * 0.24, 2.18, 0.78, 0.5, 1, 0.4, { seg: 6 });
    b.cyl(0.03, 0.04, 0.6, CR, sx * 0.2, 2.45, 0.78, 0, 0, sx * -0.45, { seg: 5 }).cyl(0.025, 0.03, 0.3, CR, sx * 0.38, 2.6, 0.78, 0, 0, sx * -1.1, { seg: 5 }).cyl(0.025, 0.03, 0.26, CR, sx * 0.22, 2.72, 0.78, 0, 0, sx * 0.2, { seg: 5 });
  }
  return b.build({ cast: true });
});
// A heap of giant presents.
const presentPile = (v) => prefab('presents' + v, () => {
  const b = new Builder(0.86), rng = makeRng(770 + v);
  b.sph(1, SNOW, 0, 0, 0, 3.0, 0.25, 2.6, { seg: 8 });
  for (let i = 0; i < 6; i++) { const g = GIFTS[(i + v * 2) % 6], sz = 1.5 - i * 0.14, a = i * 1.3 + v; giftInto(b, sz, sz * (0.6 + rng() * 0.5), sz * (0.8 + rng() * 0.4), g[0], g[1], i ? Math.cos(a) * (1.1 + rng() * 0.8) : 0, 0.15, i ? Math.sin(a) * (1.0 + rng() * 0.7) : 0, rng() * 3); }
  { const g = GIFTS[(v + 4) % 6]; giftInto(b, 0.8, 0.7, 0.8, g[0], g[1], 0.1, 1.1, 0, 0.5); }
  return b.build({ cast: true });
});
// A giant bauble bobbing on the sea.
const floatBauble = (col) => prefab('fbauble' + col, () => {
  const b = new Builder(0.8);
  b.add(new THREE.SphereGeometry(1.3, 16, 12), (x, y, z) => (Math.abs(y - 0.35) < 0.14 ? XGOLD : Math.abs(y - 0.35) < 0.3 ? 0xffffff : col), 0, 0.35, 0);
  b.cyl(0.26, 0.3, 0.3, XGOLD, 0, 1.7, 0, 0, 0, 0, { seg: 10 }).tor(0.14, 0.035, XGOLD, 0, 1.92, 0, 0, 0, 0, { seg: 8 });
  return b.build({ receive: false });
});

// ---------- Marshmallow Shore ----------
const CREAM = 0xfff1dc, CREAM_D = 0xffdcc0, MP = 0xffb3d4, MW = 0xfff6ee, MINT = 0xb8f0d0, CHOCO = 0x6b3a22;
const SWEETS = [0xff5a8a, 0x5ac8ff, 0xffe24a, 0x7be07b, 0xb07bff, 0xffb347];
// Marshmallow Shore's lamp: a swirl lolly as tall as a house, with two jelly-bean lamps under its bow.
const lollyLamp = () => prefab('lollyLamp', () => {
  const b = new Builder(0.88), c1 = 0xff4f86; b.detail = 0.65;
  b.sph(0.36, 0xffffff, 0, 0, 0, 1, 0.5, 1, { seg: 10 }); for (let i = 0; i < 6; i++) b.sph(0.1, SWEETS[i], Math.cos(i * 1.047) * 0.34, 0.09, Math.sin(i * 1.047) * 0.34, 1, 1, 1, { seg: 7 }); swirlLollyInto(b, 0, 0, 0, 3.75, 0.66, c1, 0xffffff, 0, 3);
  for (const sx of [-1, 1]) b.sph(0.2, 0x8fe0c4, sx * 0.19, 3.0, 0.03, 1.1, 0.65, 0.5, { seg: 9 }).tor(0.2, 0.03, 0xffffff, sx * 0.3, 2.76, 0, 0, 0, 0, { arc: PI, seg: 8, tseg: 5 }).cap(0.12, 0.16, sx > 0 ? 0xffe27a : 0xffb0e0, sx * 0.5, 2.56, 0, 0, 0, 0, { seg: 8, glow: true, grad: 0.85 }); b.sph(0.09, 0x5fc0a0, 0, 3.0, 0.08, 1, 1, 1, { seg: 7 });
  return b.build({ cast: true });
});
// Sweets in twists of paper, and gummy hearts, on a liquorice lace.
const sweetString20 = () => strung20('sweetString20', 11, (b, i, y, z) => {
  const c = SWEETS[i % 6]; if (i % 2) { b.sph(0.19, c, 0, y - 0.24, z, 0.85, 0.95, 1.15, { seg: 7 }).cyl(0.186, 0.186, 0.1, 0xffffff, 0, y - 0.24, z, PI / 2, 0, 0, { seg: 7, sharp: true }); for (const d of [-1, 1]) b.cone(0.16, 0.2, c, 0, y - 0.24, z + d * 0.29, d * -PI / 2, 0, 0, { seg: 6 }); }
  else { for (const d of [-1, 1]) b.sph(0.13, c, 0, y - 0.2, z + d * 0.1, 0.6, 1, 1, { seg: 7 }); b.cone(0.2, 0.3, c, 0, y - 0.36, z, PI, 0, 0, { seg: 4 }); }
}, 0x4a2a38);
// Ground of smooth icing, scattered with sprinkles, with a wafer kerb along the pier.
const sweetGround = () => prefab('sweetGround', () => {
  // smooth icing poured over the land in thick waves, a wafer kerb with a piped cream edge, and hundreds and thousands
  const b = new Builder(0.86), rng = makeRng(1111), X = DECK_HALF; b.detail = 0.85;
  b.box(46, 3.6, CHUNK, 0xffe6ee, X + 23, -1.82, -CHUNK / 2);
  for (let i = 0; i < 20; i++) b.box(0.44, 0.24, 1.94, i % 2 ? 0xe0a860 : 0xc98d48, X + 0.22, 0.04, -1 - i * 2);      // wafer kerb
  for (let i = 0; i < 28; i++) b.sph(0.36, i % 2 ? 0xffffff : 0xfff0f6, X + 0.82, 0.03, -0.71 - i * 1.4286, 1, 0.9, 2.1, { seg: 6 });   // piped cream
  for (let i = 0; i < 9; i++) { const z = -2 - i * 4.4; b.sph(1, [0xffb8d4, 0xb8f0d8, 0xfff6e6][i % 3], X + 4.6 + (i % 2) * 1.4, -0.12, z, 3.1, 0.34, 1.7, { seg: 12 }); for (let k = 0; k < 3; k++) b.sph(0.13, SWEETS[(i + k * 2) % 6], X + 3.2 + k * 1.3, 0.2, z + (k - 1) * 0.5, 1, 0.8, 1, { seg: 7 }); }
  for (let i = 0; i < 12; i++) b.sph(1, i % 2 ? 0xffd0e0 : 0xffffff, X + 9 + rng() * 13, -0.03, -rng() * CHUNK, 1.6 + rng() * 2.4, 0.16 + rng() * 0.2, 1.0 + rng() * 1.6, { seg: 8 });
  for (let i = 0; i < 64; i++) b.box(0.1, 0.08, 0.36, SWEETS[i % 6], X + 1.4 + rng() * 12, 0.05, -rng() * CHUNK, 0, rng() * 3, 0, { grad: 1, sharp: true });
  return b.build();
});
// A giant bubble-gum machine, with a face, and the gum it has just dropped. It faces -x (the pier).
const gumMachine = () => prefab('gumMachine', () => {
  const b = new Builder(0.86), R = 0xff4f7a, Y = 4.7;
  b.at(0, 0, 0, -PI / 2, () => {
    b.cyl(1.9, 2.2, 0.5, R, 0, 0.25, 0, 0, 0, 0, { seg: 20 }).cyl(1.25, 1.75, 2.1, R, 0, 1.5, 0, 0, 0, 0, { seg: 20 }).cyl(1.75, 1.35, 0.4, 0xffffff, 0, 2.65, 0, 0, 0, 0, { seg: 20 }).tor(1.83, 0.12, 0x8fe0c4, 0, 0.5, 0, PI / 2, 0, 0, { seg: 24, tseg: 6 });
    b.sph(1.9, 0xdff4ff, 0, Y, 0, 1, 1, 1, { seg: 20 });
    for (let i = 0; i < 120; i++) { const u = Math.acos(1 - 2 * (i + 0.5) / 120), a = i * 2.39996, y = Math.cos(u); if (y > 0.72) continue; b.sph(0.32, SWEETS[(i * 7) % 6], Math.cos(a) * Math.sin(u) * 1.74, Y + y * 1.74, Math.sin(a) * Math.sin(u) * 1.74, 1, 1, 1, { seg: 5 }); }
    b.tor(1.45, 0.07, 0xffffff, 0, Y, 1.2, 0, 0, 1.9, { arc: 0.9, seg: 9, tseg: 5 }).tor(1.45, 0.06, 0xffffff, 0, Y, 1.2, 0, 0, 3.0, { arc: 0.25, seg: 5, tseg: 5 });
    b.cyl(0.9, 1.3, 0.5, R, 0, 6.7, 0, 0, 0, 0, { seg: 18 }).sph(0.42, 0xffe27a, 0, 7.15, 0, 1, 1, 1, { seg: 11 });
    palFaceInto(b, 0, 2.0, 1.5, 3.0, 0.16, { cheek: 0xffb0c8 }); b.box(1.0, 0.62, 0.3, 0xffffff, 0, 0.85, 1.72).box(0.78, 0.42, 0.32, 0x5a2a40, 0, 0.85, 1.74).sph(0.24, 0x5ac8ff, 0.1, 0.78, 1.95, 1, 1, 1, { seg: 9 });
    b.sph(0.55, 0xffe24a, 2.4, 0.5, 1.7, 1, 1, 1, { seg: 12 }).sph(0.5, 0x7be07b, -2.2, 0.46, 2.2, 1, 1, 1, { seg: 12 }).sph(0.5, 0xb07bff, -2.9, 0.46, 1.1, 1, 1, 1, { seg: 12 });
  });
  return b.build({ cast: true });
});
// A sweet stall: jars as big as Robyn under a scalloped blind, with a sign. The counter faces +z like the kiosks.
const jarStall = (col, text) => prefab('jarStall' + col + text, () => {
  const b = new Builder(0.86);
  b.box(3.6, 0.24, 2.4, 0xc98d48, 0, 0.12, 0).box(3.3, 0.95, 0.2, 0xffffff, 0, 0.7, 1.0).box(3.6, 0.13, 0.9, 0xe0a860, 0, 1.22, 0.85).box(3.3, 2.7, 0.14, 0xffd0e0, 0, 1.5, -1.05);
  for (let i = 0; i < 4; i++) { const x = -1.26 + i * 0.84; b.cyl(0.3, 0.3, 0.66, 0xe6f8ff, x, 1.62, 0.8, 0, 0, 0, { seg: 12 }).cyl(0.33, 0.33, 0.12, col, x, 1.99, 0.8, 0, 0, 0, { seg: 12 }).sph(0.08, 0xffffff, x, 2.1, 0.8, 1, 1, 1, { seg: 6 }); for (let k = 0; k < 14; k++) b.sph(0.09, SWEETS[(i + (k % 2) * 3) % 6], x + Math.sin(k * 0.95 - 1.4) * 0.27, 1.4 + (k % 4) * 0.14, 0.8 + Math.cos(k * 0.95 - 1.4) * 0.27, 1, 1, 1, { seg: 5 }); }
  for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) b.cyl(0.1, 0.1, 0.46, k % 2 ? 0xffffff : col, sx * 1.68, 0.45 + k * 0.45, 1.05, 0, 0, 0, { seg: 7 }); for (let i = 0; i < 8; i++) b.box(0.48, 0.08, 1.5, i % 2 ? 0xffffff : col, -1.68 + i * 0.48, 3.02, 0.75, 0.34, 0, 0).sph(0.24, i % 2 ? 0xffffff : col, -1.68 + i * 0.48, 2.77, 1.45, 1, 0.9, 0.25, { seg: 7 }); b.box(3.7, 0.12, 1.4, 0xffd0e0, 0, 3.2, -0.5);
  mallowInto(b, 0.34, 0.42, 0xffb3d4, -1.2, 3.26, -0.4); swirlLollyInto(b, 1.3, 3.2, -0.4, 1.1, 0.42, col, 0xffffff, 0, 2);
  const g = new THREE.Group(); g.add(b.build({ cast: true })); const s = signMesh(text, 2.7, 0.5, '#fff6fb', '#b8327e', '#ff8fc0'); s.position.set(0, 0.72, 1.115); g.add(s);
  return g;
});
// Far hills of pink, white and mint marshmallow, each with icing on top and a cherry.
const mallowHills = (v) => prefab('mallowhills' + v, () => {
  const b = new Builder(0.84), rng = makeRng(1120 + v);
  for (let i = 0; i < 8; i++) {
    const cx = 27 + rng() * 16, cz = -rng() * CHUNK, sx = 7 + rng() * 5, sy = 3 + rng() * 4 + (cx - 27) * 0.25, sz = 6 + rng() * 5, col = [MP, MW, MINT][i % 3];
    b.sph(1, col, cx, 0, cz, sx, sy, sz, { seg: 12 }).sph(1, 0xffffff, cx, sy * 0.72, cz, sx * 0.62, sy * 0.32, sz * 0.62, { seg: 9 });
    for (let k = 0; k < 8; k++) { const a = k * 0.785, d = 0.62 + (k % 3) * 0.05; b.sph(1.1, 0xffffff, cx + Math.cos(a) * sx * d, sy * (0.74 - (k % 3) * 0.06), cz + Math.sin(a) * sz * d, 1, 0.8 + (k % 3) * 0.35, 1, { seg: 5 }); }      // icing running down
    for (let k = 0; k < 7; k++) { const a = 2.2 + k * 0.33, u = 0.4 + (k % 3) * 0.12; b.sph(0.34, SWEETS[(k + i) % 6], cx + Math.cos(a) * sx * Math.cos(u), sy * Math.sin(u), cz + Math.sin(a) * sz * Math.cos(u), 1, 1, 1, { seg: 5 }); }
    b.sph(0.7, 0xe5283b, cx, sy * 1.04 + 0.5, cz, 1, 1, 1, { seg: 8 });
  }
  for (let i = 0; i < 3; i++) { const x = 20 + rng() * 6, z = -4 - i * 13 - rng() * 5, h = 1.6 + rng() * 0.5; mallowInto(b, 1.7, h, i % 2 ? MW : MP, x, 0, z); mallowInto(b, 1.5, h, i % 2 ? MP : MW, x + 0.2, h * 0.97, z + 0.1); }
  return b.build({ receive: false });
});
// A pile of giant marshmallows by the pier.
const mallowPile = (v) => prefab('mallowpile' + v, () => {
  const b = new Builder(0.86);
  mallowInto(b, 1.5, 1.5, MP, 0, 0, 0); mallowInto(b, 1.3, 1.4, MW, 2.4, 0, 0.8); mallowInto(b, 1.25, 1.3, v ? MINT : MW, 0.9, 1.45, 0.3); mallowInto(b, 1.0, 1.1, MP, -1.9, 0, 1.4);
  if (v) { mallowInto(b, 0.9, 1.0, MW, 1.0, 2.7, 0.4); b.sph(0.95, CHOCO, 1.0, 3.6, 0.4, 1, 0.25, 1, { seg: 12 }); }
  for (let i = 0; i < 3; i++) b.sph(0.4, SWEETS[i + v], -2.6 + i * 2.6, 0.2, 2.4 - i * 0.5, 1, 0.9, 1, { seg: 9 });      // gumdrops
  return b.build({ cast: true });
});
// Lollipop and candyfloss trees.
const lollyTree = (v) => prefab('lollytree' + v, () => {
  const b = new Builder(0.86);
  b.sph(1, CREAM_D, 0, 0, 0, 1.0, 0.2, 1.0, { seg: 8 });
  if (v < 3) swirlLollyInto(b, 0, 0, 0, 4.6 + v * 0.7, 1.45 - v * 0.15, [0xff4f86, 0x3fb4f0, 0xff9a3a][v], 0xffffff, 0, v === 1 ? 2 : 3);
  else {
    // candyfloss: a paper cone and a big soft puff
    const col = v === 3 ? 0xff9fd0 : 0x9fd8ff;
    b.cone(0.5, 2.6, MW, 0, 1.3, 0, PI, 0, 0, { seg: 8 });
    for (const [x, y, z, r] of [[0, 3.6, 0, 1.5], [-0.9, 3.2, 0.3, 1.0], [0.9, 3.3, -0.2, 1.05], [0.2, 4.5, 0.2, 1.0], [-0.4, 4.2, -0.6, 0.9], [0.5, 3.0, 0.7, 0.85]]) b.sph(r, col, x, y, z, 1, 0.92, 1, { seg: 9 });
  }
  return b.build({ cast: true, receive: false });
});
// A cupcake as big as a house, with a little door and windows; the front faces +z.
const cupcakeHouse = () => prefab('cupcakehouse', () => {
  const b = new Builder(0.86);
  cupcakeInto(b, 0, 0, 0, 3.0, 0xff9fd0, 0xffffff, 0x9fe0ff);
  b.box(1.1, 1.9, 0.2, 0x8a4a2a, 0, 0.95, 2.05, -0.2, 0, 0).tor(0.55, 0.09, MW, 0, 1.9, 1.9, -0.2, 0, 0, { arc: PI, seg: 10 }).sph(0.08, 0xffd24a, 0.32, 0.95, 2.14, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) b.cyl(0.42, 0.42, 0.12, 0xffe9a8, sx * 1.35, 2.1, 1.95, PI / 2 - 0.2, 0, sx * -0.6, { seg: 12, glow: true, grad: 0.85 }).tor(0.44, 0.07, MW, sx * 1.35, 2.1, 2.02, -0.2, sx * 0.6, 0, { seg: 12 });
  lollyInto(b, -3.2, 0, 2.2, 2.2, 0.7, SWEETS[0], 0xffffff, 0.3); lollyInto(b, 3.2, 0, 2.0, 2.6, 0.75, SWEETS[4], 0xffffff, -0.3);
  return b.build({ cast: true });
});
// A wobbly jelly castle on a plate.
const jellyCastle = () => prefab('jellycastle', () => {
  const b = new Builder(0.84);
  b.cyl(4.6, 4.2, 0.25, 0xffffff, 0, 0.12, 0, 0, 0, 0, { seg: 18 });
  const tier = (rb, rt, h, y, c1, c2, x = 0, z = 0) => { const g = new THREE.CylinderGeometry(rt, rb, h, 14, 1).toNonIndexed(); b.add(g, (px, py, pz, i) => (i < 84 ? (Math.floor(i / 6) % 2 ? c1 : c2) : c1), x, y + h / 2, z); b.sph(rt, c1, x, y + h, z, 1, 0.3, 1, { seg: 12 }); };
  tier(3.6, 3.0, 2.0, 0.25, 0xff5a6e, 0xff7d8c); tier(2.4, 1.9, 1.7, 2.25, 0xffa43a, 0xffbb62); tier(1.4, 0.9, 1.4, 3.95, 0x7be07b, 0x97ea97);
  b.sph(0.7, MW, 0, 5.5, 0, 1, 0.6, 1, { seg: 9 }).sph(0.3, 0xe5283b, 0, 5.95, 0, 1, 1, 1, { seg: 8 });
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; tier(0.8, 0.5, 1.5, 0.25, 0xb07bff, 0xc79bff, Math.cos(a) * 3.6, Math.sin(a) * 3.6); }
  return b.build({ cast: true });
});
// Somebody dropped a giant ice cream: the scoop has gone splat and the cone sticks up in the air.
const droppedIce = () => prefab('droppedice', () => {
  const b = new Builder(0.86);
  b.sph(1, 0xfff1dc, 0, 0, 0, 3.4, 0.35, 3.0, { seg: 12 }).sph(2.0, 0xffb3d4, 0, 1.1, 0, 1.1, 0.8, 1.05, { seg: 14 });
  for (let i = 0; i < 6; i++) b.sph(0.5, 0xffb3d4, Math.cos(i * 1.05) * 2.6, 0.2, Math.sin(i * 1.05) * 2.4, 1.3, 0.4, 1.2, { seg: 7 });
  b.cone(1.5, 4.6, 0xe0aa60, 0.6, 4.3, -0.2, 0, 0, -0.28, { seg: 14 });
  for (let i = 0; i < 5; i++) b.tor(1.36 - i * 0.26, 0.05, 0xc48f48, 0.6 + (i * 0.25 + 0.2) * 0.9 * 0.3, 2.6 + i * 0.85, -0.2, PI / 2, -0.28, 0, { seg: 14 });
  b.box(0.5, 2.4, 0.14, CHOCO, -1.5, 2.6, 0.6, 0.2, 0, 0.5);      // the chocolate flake
  for (let i = 0; i < 14; i++) { const a = i * 1.9; b.box(0.09, 0.09, 0.3, SWEETS[i % 6], Math.cos(a) * 1.6, 1.9 + (i % 3) * 0.35, Math.sin(a) * 1.5, 0.5, a, 0); }
  return b.build({ cast: true });
});
// A rainbow of sour-belt sweets over the pier, standing on two marshmallow clouds.
const rainbowArch = () => prefab('rainbowarch', () => {
  const b = new Builder(0.9), cols = [0xff5a6e, 0xffa43a, 0xffe24a, 0x7be07b, 0x5ac8ff, 0xb07bff];
  cols.forEach((c, i) => b.tor(5.55 - i * 0.24, 0.13, c, 0, 2.6, 0, 0, 0, 0, { arc: PI, seg: 28, tseg: 6 }));
  for (const sx of [-1, 1]) for (const [x, y, z, r] of [[0, 2.6, 0, 1.0], [-0.7, 2.3, 0.2, 0.7], [0.7, 2.35, -0.1, 0.72], [0.1, 3.1, 0.1, 0.7], [0, 1.2, 0, 0.5]]) b.sph(r, MW, sx * 4.95 + x * 0.8, y, z, 1, 0.9, 1, { seg: 9 });
  for (const sx of [-1, 1]) b.cyl(0.16, 0.2, 2.2, 0xffb3d4, sx * 4.95, 1.1, 0, 0, 0, 0, { seg: 8 });
  return b.build({ cast: true });
});
// Things bobbing in the milkshake.
const floatSweet = (v) => prefab('floatsweet' + v, () => {
  const b = new Builder(0.86);
  if (v === 0) { mallowInto(b, 1.5, 1.3, MP, 0, -0.3, 0); mallowInto(b, 1.0, 0.9, MW, 2.6, -0.25, 0.8); }
  else if (v === 1) donutInto(b, 1.5, 0.75, 0xff8fc0, 0, 0.2, 0);
  else { donutInto(b, 1.3, 0.65, 0x8fd8ff, 0, 0.15, 0); mallowInto(b, 0.9, 0.8, MW, -2.6, -0.2, 0.5); }
  return b.build({ receive: false });
});

// ---------- Spiral Bay ----------
import { rdYetiInto, rdCuckooInto, rdDot, rdPole, rdFrondInto, rdTube, rdWound, rdFaceInto, rdCoilInto, RDSEA, rdValveInto, rdStarInto, rdCoralInto, RDCHOC, rdCreamInto, rdCowHeadInto, rdBaleInto } from './obstacles.js';
// Give a chunk its own railing in place of the pier's (the ride levels, 12 to 17): make() builds 40 m of it, standing where the pier's stood.
function rdOwnRail(group, make, old = rail40) {
  const geo = old().geometry;
  for (const o of group.children.slice()) if (o.geometry === geo) { const { x, y, z } = o.position; group.remove(o); place(group, make(), x, y, z); }
}
const SP_A = 0xff5fb0, SP_B = 0x35d6c8, SP_C = 0xffd23f, SP_D = 0x7a4fe0, SP_W = 0xfff8ee, SP_DK = 0x3a2a7a;
// A great hoop right round the pier, centred on the line the world twists about, with a spiral medallion at the top:
// one after another they show the corkscrew.
const spiralHoop = (v) => prefab('spiralhoop' + v, () => {
  const b = new Builder(0.92), R = 7.6, cy = 3, c1 = v ? SP_B : SP_A, c2 = SP_W;
  b.add(...painted(new THREE.TorusGeometry(R, 0.3, 7, 56), (x, y) => ((((Math.floor((Math.atan2(y, x) / (PI * 2)) * 28) % 2) + 2) % 2) ? c1 : c2)), 0, cy, 0, 0, 0, 0, 1, 1, 1, { grad: 0.9 });
  swirlWheelInto(b, 1.25, 0, cy + R, 0.1, v ? SP_A : SP_D, SP_W, SP_C, 1, 2.2, 36);
  b.add(...swirlDisc(1.16, v ? SP_A : SP_D, SP_W, 1, 2.2, 36, 8), 0, cy + R, 0.1 - 0.11, 0, PI, 0, 1, 1, 1, { grad: 1 });
  for (let i = 1; i < 8; i++) { const a = PI / 2 + i * PI / 4; b.sph(0.42, [SP_C, SP_B, SP_A, SP_D][i % 4], Math.cos(a) * R, cy + Math.sin(a) * R, 0, 1, 1, 1, { seg: 9, glow: i % 2 === 0, grad: i % 2 ? 0.85 : 1 }); }
  return b.build({ receive: false });
});
// A twisted spire standing in the sea, like a stick of barley sugar: a many-sided cone wound round and round.
const twistSpire = (v) => prefab('twistspire' + v, () => {
  const b = new Builder(0.8), h = 26 + v * 8, cols = v === 1 ? [0x9f7ff0, 0x6a4ac8, 0xd8c8ff] : v === 2 ? [0x3fc8c0, 0x2aa3a8, 0xc8fff4] : [0xf080c0, 0xc050a0, 0xffd8ec];
  b.add(...rdWound(new THREE.CylinderGeometry(0.7, 5.4, h, 12, 26), cols, 6, (y) => (y / h) * 7.5), 0, WATER_Y - 1 + h / 2, 0);
  rdDot(b, 1.3, SP_C, 0, WATER_Y - 1 + h + 0.8, 0, 1, 1, 1, { glow: true, grad: 1 });
  b.sph(6.2, 0xffffff, 0, WATER_Y, 0, 1, 0.06, 1, { seg: 12 });      // foam round the foot
  return b.build({ receive: false });
});
// A whirlpool turning in the sea.
const whirlpool = (v) => prefab('whirlpool' + v, () => {
  const g = new THREE.Group(), b = new Builder(1), R = v ? 5 : 7.5;
  b.add(...swirlDisc(R, 0xffffff, v ? 0x8ff0e6 : 0xb9a8ff, 2, 1.4, 48, 10), 0, 0, 0, -PI / 2, 0, 0, 1, 1, 1, { grad: 1 });
  const m = b.build({ material: MAT.double, receive: false }); m.name = 'spin'; g.add(m);
  return g;
});
// A giant spiral wheel turning on top of a striped tower.
const hypnoTower = () => prefab('hypnotower', () => {
  const g = new THREE.Group(), b = new Builder(0.86);
  b.cyl(2.3, 2.6, 0.5, SP_DK, 0, 0.25, 0, 0, 0, 0, { seg: 16 });
  b.add(...rdPole(new THREE.CylinderGeometry(1.1, 1.7, 7.4, 24, 12), SP_D, SP_W, 6, 0.5), 0, 4.2, 0);
  b.cyl(1.5, 1.2, 0.4, SP_C, 0, 8.0, 0, 0, 0, 0, { seg: 14 }).cyl(0.3, 0.3, 1.2, SP_DK, 0, 8.3, 0.9, PI / 2, 0, 0, { seg: 8 });
  for (let i = 0; i < 16; i++) { const a = i * PI / 8; b.sph(0.16, i % 2 ? SP_C : 0xffffff, Math.cos(a) * 4.25, 8.3 + Math.sin(a) * 4.25, 1.3, 1, 1, 1, { seg: 6, glow: true, grad: 1 }); }
  b.tor(4.25, 0.14, SP_DK, 0, 8.3, 1.3, 0, 0, 0, { seg: 40, tseg: 6 });
  g.add(b.build({ cast: true }));
  const w = new Builder(1);
  swirlWheelInto(w, 4.1, 0, 0, 0, SP_A, SP_W, SP_C, 2, 1.6, 56);
  const wm = w.build({ receive: false }); wm.position.set(0, 8.3, 1.5); wm.name = 'whirl'; g.add(wm);
  return g;
});
// A house made out of an enormous turret shell.
const shellHouse = () => prefab('shellhouse', () => {
  const b = new Builder(0.86);
  b.sph(3.6, SAND, 0, 0, 0, 1, 0.12, 1, { seg: 12 });
  turretInto(b, 0, 0, 0, 12.5, 3.3, 0xffb86b, SP_W, 30);
  b.box(1.3, 2.1, 0.3, 0x7a3f8a, 0, 1.05, 3.1).sph(0.65, 0x7a3f8a, 0, 2.1, 3.1, 1, 1, 0.23, { seg: 10 }).sph(0.09, SP_C, 0.4, 1.05, 3.28, 1, 1, 1, { seg: 6 });
  for (const [x, y, z] of [[-1.5, 3.4, 2.0], [1.3, 5.2, 1.3]]) b.sph(0.5, 0xffe9a8, x, y, z, 1, 1, 0.5, { seg: 9, glow: true, grad: 1 }).tor(0.52, 0.09, 0x7a3f8a, x, y, z + 0.14, 0, 0, 0, { seg: 12 });
  b.cyl(0.05, 0.05, 1.6, SP_DK, 0, 13.2, 0, 0, 0, 0, { seg: 5 }).flat([[[0, 14.0, 0], [0, 13.4, 0], [1.1, 13.7, 0]]], SP_A);
  return b.build({ cast: true, material: MAT.double });
});
// Seaside pinwheels as tall as houses, whirling in the wind.
const pinwheel = (v) => prefab('pinwheel' + v, () => {
  const g = new THREE.Group(), b = new Builder(0.86), h = 6.5 + v * 2.2;
  b.add(...rdPole(new THREE.CylinderGeometry(0.16, 0.2, h, 8, 24), [SP_A, SP_B, SP_D][v % 3], SP_W, 4, 1.2), 0, h / 2, 0);
  g.add(b.build({ cast: true }));
  const w = new Builder(1), cols = [[SP_A, SP_C], [SP_B, SP_W], [SP_D, SP_A]][v % 3], r = 2.3 + v * 0.3;
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a), P = (x, y, z = 0) => [x * c - y * s, x * s + y * c, z];
    w.flat([[P(0, 0), P(r, 0), P(r * 0.5, r * 0.5, 0.45)]], cols[0], 0, 0, 0, 0, 0, 0, { grad: 1 }).flat([[P(0, 0), P(r * 0.5, r * 0.5, 0.45), P(0, r * 0.55, 0.1)]], cols[1], 0, 0, 0, 0, 0, 0, { grad: 1 });
  }
  w.sph(0.28, SP_C, 0, 0, 0.3, 1, 1, 0.7, { seg: 8 });
  const wm = w.build({ material: MAT.double, receive: false }); wm.position.set(0, h, 0.3); wm.name = 'whirl'; g.add(wm);
  return g;
});
// A coiled shell bobbing in the sea.
const floatShell = (v) => prefab('floatshell' + v, () => {
  const b = new Builder(0.88);
  coilInto(b, 0, 0.5, 0, 1.7, v ? SP_B : SP_A, SP_W, 16);
  return b.build({ receive: false });
});

// A great wave rearing up beside the pier and curling over on itself, striped like a stick of rock. The open side of the curl faces +x; it runs along z for 15 m.
const rdBigCurl = (v) => prefab('rdbigcurl' + v, () => {
  const b = new Builder(0.86), N = 34, M = 12, L = 15, cols = v ? [0x2a9fd0, 0x4fc4e8, 0xe8fbff, 0x4fc4e8] : [0x1fa8b8, 0x46d0cc, 0xeafffb, 0x46d0cc];
  const at = (i, k, off = 0) => {      // up the back, over the top, and round into the curl
    const u = i / N, w = k / M, S = Math.cos(w * PI / 2) ** 0.6 * (0.94 + 0.06 * Math.cos(w * 9)), a = PI * 1.02 - Math.max(0, u - 0.34) / 0.66 * PI * 3.1, r = 2.7 * (1 - Math.max(0, u - 0.34) / 0.66 * 0.86) + off;
    const x = u < 0.34 ? -5.2 + 2.5 * Math.sin((u / 0.34) * PI / 2) - off : Math.cos(a) * r, y = u < 0.34 ? (u / 0.34) * 4.6 : 4.6 + Math.sin(a) * r;
    return [x * (0.55 + 0.45 * S), y * S, (0.5 - w) * L + (u - 0.4) * 1.2];
  };
  const P = [], C2 = []; for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const p = at(i, k), q = at(i + 1, k), r = at(i, k + 1), t = at(i + 1, k + 1), c = cols[(i >> 1) % 4]; P.push(...p, ...r, ...q, ...q, ...r, ...t); C2.push(c, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); b.add(g, (x, y, z, i) => C2[(i / 3) | 0], 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 1 });
  const lip = []; for (let i = 0; i <= N; i++) lip.push(at(i, 0)); b.add(...rdTube(lip, (t) => 0.34 - t * 0.16, 7, [0xffffff], 0, 1)).sph(0.5, 0xffffff, ...at(N, 0), 1, 1, 1, { seg: 8 });      // the foaming lip, which draws the spiral
  for (let k = 1; k < M; k++) { const [x, y, z] = at(12 + (k % 3), k, 0.1); rdDot(b, 0.62 - (k % 2) * 0.14, 0xffffff, x, y, z, 1, 0.9, 1.5); const f = at(0, k); rdDot(b, 0.8, 0xffffff, f[0], 0.1, f[2], 1.3, 0.5, 1.5); rdDot(b, 0.7, 0xffffff, -f[0] * 0.3, 0.1, f[2], 1.6, 0.4, 1.5); }
  return b.build({ receive: false, material: MAT.double });
});
// Trees for a twisty place: fronds as tall as houses, wound up at the top.
const rdCurlGrove = (v) => prefab('rdcurlgrove' + v, () => {
  const b = new Builder(0.84), c = [[SP_A, 0xffb0d8], [0x7a4fe0, 0xc8a8ff], [0x1fa898, 0x9ff0e4]];
  for (const [i, x, z] of [[0, 2.2, 6.6], [1, 10.6, 5.8], [2, 9.8, -6.4]]) {
    b.sph(1.2, 0x6fc46a, x, 0, z, 1, 0.24, 0.8, { seg: 10 }); const w = i + v, h = 6.8 - (w % 3) * 0.7;
    rdFrondInto(b, x + 0.1, 0, z, h, 1, ...c[w % 3], 1.15); rdFrondInto(b, x - 0.2, 0, z + 0.2, h * 0.7, -1, ...c[(w + 1) % 3], 1.15); rdFrondInto(b, x + 0.5, 0, z + 0.5, h * 0.42, 1, ...c[(w + 2) % 3], 1.3);
  }
  return b.build({ cast: true });
});
// The timbers under a pier that twists, in short lengths so that they bend with it and never poke up through the boards.
const rdBendUnder = () => prefab('rdbendunder', () => {
  const b = new Builder(0.6), S = { sharp: true }, D = 0x6a4a9a;
  for (let i = 0; i < 20; i++) for (const x of [-DECK_HALF + 0.4, 0, DECK_HALF - 0.4]) b.box(0.3, 0.45, 2, D, x, -0.5, -1 - i * 2, 0, 0, 0, S);
  for (let i = 0; i < 4; i++) { const z = -5 - i * 10; for (const sx of [-1, 1]) b.cyl(0.22, 0.25, 4.6, 0x7a5ab8, sx * (DECK_HALF - 0.5), -2.9, z, 0, 0, 0, { seg: 8, sharp: true }); b.box(DECK_HALF * 2 - 1, 0.25, 0.25, D, 0, -0.85, z, 0, 0, 0, S).box(8.4, 0.14, 0.14, D, 0, -1.7, z + 0.1, 0, 0, 0.2, S).box(8.4, 0.14, 0.14, D, 0, -1.7, z - 0.1, 0, 0, -0.2, S); }
  return b.build({ receive: false });
});
// The side platform for a pier that twists: laid plank by plank so that it bends with the world (one long slab would cut through the boards).
const rdTwistDeck = () => prefab('rdtwistdeck', () => {
  const b = new Builder(0.86), W = 13, x0 = DECK_HALF, S = { sharp: true };
  for (let i = 0; i < 16; i++) b.box(W, 0.3, 0.98, [0xd9b8f0, 0xf4c0dc, 0xc6b0f0][i % 3], x0 + W / 2, -0.16, -7.5 + i, 0, 0, 0, S);
  for (const ix of [2, 11]) for (const iz of [-6, 0, 6]) b.cyl(0.25, 0.28, 4.4, 0x7a5ab8, x0 + ix, -2.5, iz, 0, 0, 0, { seg: 8, sharp: true });
  const post = (x, z, i) => { b.box(0.1, 1.1, 0.1, SP_W, x, 0.55, z, 0, 0, 0, S); rdDot(b, 0.14, [SP_B, SP_D, SP_A][i % 3], x, 1.2, z); };
  for (let i = 0; i <= 6; i++) { post(x0 + 1 + i * 2, -7.9, i); post(x0 + 1 + i * 2, 7.9, i); }
  for (let i = 0; i < 8; i++) { post(x0 + W - 0.1, -7 + i * 2, i); b.box(0.12, 0.09, 2, SP_A, x0 + W - 0.1, 1.05, -7 + i * 2, 0, 0, 0, S); }
  for (const z of [-7.9, 7.9]) b.box(W - 0.5, 0.09, 0.12, SP_A, x0 + W / 2 + 0.2, 1.05, z, 0, 0, 0, S);
  return b.build({ cast: false });
});
// The bay's own railing: a twisted candy handrail on turned posts, with a scroll in every bay.
const rdTwistRail = () => prefab('rdtwistrail', () => {
  const b = new Builder(0.9), S = { sharp: true };
  const g = rdWound(new THREE.CylinderGeometry(0.09, 0.09, CHUNK, 4, 80), [SP_A, SP_W], 2, (y) => y * PI * 0.5); b.add(...g, 0, 1.1, -CHUNK / 2, PI / 2, 0, 0, 1, 1, 1, { grad: 0.92 });
  b.box(0.1, 0.12, CHUNK, SP_W, 0, 0.14, -CHUNK / 2, 0, 0, 0, S);
  for (let i = 0; i < 10; i++) {
    const z = -2 - i * 4, c = [SP_B, SP_D, SP_C][i % 3]; b.cyl(0.09, 0.13, 1.2, SP_W, 0, 0.6, z, 0, 0, 0, { seg: 8, sharp: true }); rdDot(b, 0.2, c, 0, 1.3, z);
    for (const s of [-1, 1]) { const pts = []; for (let k = 0; k < 16; k++) { const t = k / 15, a = -PI / 2 + t * PI * 2.6, r = 0.4 * (1 - t * 0.8); pts.push([0, 0.6 + Math.sin(a) * r, z - 2 + s * (0.95 - Math.cos(a) * r)]); } b.add(...rdTube(pts, () => 0.035, 4, [s > 0 ? 0x5a3ab8 : 0x1f9a90])); }
  }
  return b.build({ cast: true });
});
// The bay's lamp-post: a candy-striped stem that splits into two crooks, each wound round a glowing ball.
const rdCrookLamp = () => prefab('rdcrooklamp', () => {
  const b = new Builder(0.86);
  b.cyl(0.26, 0.36, 0.3, 0x5a3ab8, 0, 0.15, 0, 0, 0, 0, { seg: 12 }).sph(0.2, SP_C, 0, 0.42, 0, 1, 0.7, 1, { seg: 10 }); b.add(...rdPole(new THREE.CylinderGeometry(0.09, 0.12, 2.9, 8, 22), SP_A, SP_W, 4, 3), 0, 1.85, 0);
  b.sph(0.17, SP_C, 0, 3.3, 0, 1, 0.8, 1, { seg: 9 });
  for (const s of [-1, 1]) {
    const pts = [[0, 3.3, 0], [s * 0.03, 3.5, 0], [s * 0.1, 3.7, 0]]; for (let i = 0; i < 24; i++) { const t = i / 23, a = PI * 0.82 - t * PI * 2.7, r = 0.42 * (1 - t * 0.55); pts.push([s * (0.52 + Math.cos(a) * r), 3.62 + Math.sin(a) * r, 0]); }
    b.add(...rdTube(pts, (t) => 0.065 - t * 0.03, 6, [0x5a3ab8], 0, 1)); b.sph(0.16, 0xfff0b8, s * 0.52, 3.62, 0, 1, 1, 1, { seg: 10, glow: true, grad: 1 });
  }
  b.add(...rdPole(new THREE.ConeGeometry(0.13, 0.7, 8, 7), SP_B, SP_W, 4, 7), 0, 4.0, 0); rdDot(b, 0.09, SP_C, 0, 4.4, 0);
  return b.build({ cast: true });
});
// Paper whirls and curly streamers on a string.
const rdWhirlString = () => prefab('rdwhirlstring', () => {
  const b = new Builder(1), N = 14, Y = (t) => -2 * t * (1 - t), cs = [[SP_A, SP_W], [0x7a4fe0, 0xffd23f], [0x1fb8ac, SP_W], [0xff7a3c, SP_W]];
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, m = (t0 + t1) / 2, z = -m * 20, y = Y(m); b.box(0.02, 0.02, 20 / N, 0x4a3a7a, 0, y, z, Math.atan2(Y(t1) - Y(t0), 20 / N), 0, 0, { sharp: true });
    if (i % 3 === 2) { const pts = []; for (let k = 0; k < 13; k++) { const a = k * 0.9; pts.push([Math.cos(a) * 0.09, y - k * 0.06, z + Math.sin(a) * 0.09]); } b.add(...rdTube(pts, () => 0.03, 3, [cs[(i >> 1) % 4][0]])); continue; }
    b.add(...swirlDisc(0.3, ...cs[i % 4], 1, 1, 8), 0, y - 0.32, z, 0, PI / 2, 0, 1, 1, 1, { grad: 1 });
  }
  return b.build({ receive: false, material: MAT.double });
});

// ---------- Sky-High Mountain ----------
// A boardwalk trail over a mountain: a sheer drop to the sea on the left, a meadow and then the mountain wall on the right.
const MT_GRASS = 0x86c45a, MT_GRASS_D = 0x6fae4c, MT_ROCK = 0x8d9399, MT_ROCK_D = 0x6e757c, MT_SNOW = 0xf6f9ff, MT_SNOW_D = 0xdde6f4;
const MT_WALL_X = 19, MT_TOP_X = 66, MT_TOP_Y = 42;
// height of the mountain wall at x (chunk-local), for standing things on it
const wallY = (x) => (x <= MT_WALL_X ? 0 : ((x - MT_WALL_X) / (MT_TOP_X - MT_WALL_X)) * MT_TOP_Y);
const mountGround = (snowy, v) => prefab('mountground' + snowy + v, () => {
  const b = new Builder(0.86), rng = makeRng(1300 + snowy * 7 + v), top = snowy ? MT_SNOW : MT_GRASS, top2 = snowy ? MT_SNOW_D : MT_GRASS_D;
  b.box(MT_WALL_X - DECK_HALF, 6, CHUNK, top, (MT_WALL_X + DECK_HALF) / 2, -3.02, -CHUNK / 2);                   // the meadow
  b.box(2.2, 6, CHUNK, MT_ROCK, -DECK_HALF - 1.1, -3.1, -CHUNK / 2).box(DECK_HALF * 2, 1, CHUNK, 0x3d4248, 0, -5.4, -CHUNK / 2);   // the ledge on the cliff side, and the gully under the planks
  for (let i = 0; i < 20; i++) b.box(0.3, 0.22, 1.94, i % 2 ? MT_ROCK : MT_ROCK_D, DECK_HALF + 0.15, 0.03, -1 - i * 2);   // stone kerb
  // the cliff below the ledge and the mountain wall above the meadow, each in bands so that the rock is not one flat sheet
  const N = 8, dz = CHUNK / N, wob = (i, k) => Math.sin(i * 2.3 + k * 1.7 + v) * 1.6;
  const strip = (pts, cols) => { for (let k = 0; k < pts.length - 1; k++) for (let i = 0; i < N; i++) {
    const z0 = -i * dz, z1 = -(i + 1) * dz, a = [pts[k][0] + (k ? wob(i, k) : 0), pts[k][1], z0], a2 = [pts[k][0] + (k ? wob(i + 1, k) : 0), pts[k][1], z1], c = [pts[k + 1][0] + wob(i, k + 1), pts[k + 1][1], z0], c2 = [pts[k + 1][0] + wob(i + 1, k + 1), pts[k + 1][1], z1];
    b.flat(pts[0][0] < 0 ? [[a, c, c2], [a, c2, a2]] : [[a, c2, c], [a, a2, c2]], typeof cols[k] === 'function' ? cols[k](i) : cols[k], 0, 0, 0, 0, 0, 0, { grad: 1 });
  } };
  strip([[-DECK_HALF - 2.2, -0.1], [-11, -9], [-17, -26], [-27, -44], [-44, -70]], [MT_ROCK, (i) => (i % 2 ? MT_ROCK_D : 0x7b8289), MT_ROCK, MT_ROCK_D]);
  strip([[MT_WALL_X, 0], [27, 7], [37, 15], [50, 27], [MT_TOP_X, MT_TOP_Y], [90, 46]], [top2, (i) => (snowy ? MT_SNOW : i % 2 ? MT_GRASS_D : 0x7ba553), snowy ? MT_SNOW_D : MT_ROCK, snowy ? MT_SNOW : (i) => (i % 2 ? MT_ROCK_D : MT_ROCK), MT_SNOW]);
  for (let i = 0; i < 7; i++) { const x = -8 - rng() * 14; b.add(new THREE.DodecahedronGeometry(1.6 + rng() * 2), i % 2 ? MT_ROCK_D : 0x7b8289, x, (x + 6.7) * 1.9 - 1, -rng() * CHUNK, rng() * 3, rng() * 3, 0); }   // crags on the cliff
  for (let i = 0; i < 9; i++) { const x = 22 + rng() * 36; b.add(new THREE.DodecahedronGeometry(1.4 + rng() * 2.4), snowy ? (i % 2 ? MT_SNOW_D : MT_ROCK) : i % 2 ? MT_ROCK : MT_ROCK_D, x, wallY(x) + 0.4, -rng() * CHUNK, rng() * 3, rng() * 3, 0, 1.3, 0.7, 1.2); }
  for (let i = 0; i < 12; i++) { const x = 21 + rng() * 30; pineInto(b, x, wallY(x) - 0.3, -rng() * CHUNK, 4 + rng() * 3.5, !!snowy); }
  // on the meadow: tussocks, stones, and flowers or drifts
  for (let i = 0; i < 14; i++) b.sph(1, top2, DECK_HALF + 1.6 + rng() * 12, -0.04, -rng() * CHUNK, 1 + rng() * 2, 0.1 + rng() * 0.16, 0.8 + rng() * 1.6, { seg: 7 });
  for (let i = 0; i < 6; i++) b.add(new THREE.DodecahedronGeometry(0.3 + rng() * 0.4), i % 2 ? MT_ROCK : MT_ROCK_D, DECK_HALF + 1 + rng() * 13, 0.1, -rng() * CHUNK, rng() * 3, rng() * 3, 0);
  if (!snowy) for (let i = 0; i < 60; i++) b.box(0.1, 0.16, 0.1, [0xffe24a, 0xffffff, 0xff8fd0, 0x8f7fff, 0xff6a4a][i % 5], DECK_HALF + 0.8 + rng() * 13, 0.07, -rng() * CHUNK, 0, rng() * 3, 0, { grad: 1 });
  return b.build({ material: MAT.double });
});
// The peaks beyond: on the right behind the mountain wall, and far across the water on the left.
const mountPeaks = (v) => prefab('mountpeaks' + v, () => {
  const b = new Builder(0.8), rng = makeRng(1340 + v);
  const peak = (x, z, r, h, y0, c) => {
    b.add(new THREE.ConeGeometry(r, h, 7, 1), c, x, y0 + h / 2, z, 0, rng() * 3, 0);
    b.add(new THREE.ConeGeometry(r * 0.42, h * 0.42, 7, 1), MT_SNOW, x, y0 + h * 0.795, z, 0, rng() * 3, 0, 1.04, 1, 1.04, { grad: 0.94 });
  };
  for (let i = 0; i < 3; i++) peak(84 + rng() * 40, -4 - i * 13 - rng() * 6, 26 + rng() * 12, 62 + rng() * 34, 20, i % 2 ? 0x7d858f : 0x6b727c);
  for (let i = 0; i < 2; i++) peak(-150 - rng() * 60, -8 - i * 20 - rng() * 8, 40 + rng() * 20, 120 + rng() * 50, -75, i % 2 ? 0x8b95a3 : 0x7a8492);
  return b.build({ receive: false });
});
// Clouds lying in the valley, below the top of the mountain.
const valleyCloud = (v) => prefab('valleycloud' + v, () => {
  const b = new Builder(0.94), rng = makeRng(1360 + v);
  for (let c = 0; c < 4; c++) { const cx = -30 - rng() * 60, cy = -15 - rng() * 12, cz = -rng() * CHUNK; for (let i = 0; i < 5; i++) b.sph(3 + rng() * 3, 0xffffff, cx + (i - 2) * 4.4, cy + rng() * 1.5, cz + (rng() - 0.5) * 5, 1.5, 0.5, 1.1, { seg: 8 }); }
  return b.build({ receive: false, material: MAT.glow });
});
// A mountain chalet with a wide roof, a balcony and window boxes; the door faces +z.
const chalet = () => prefab('chalet', () => {
  const b = new Builder(0.85), W = 0xb07a4a, D = 0x8a5a36;
  b.box(7, 2.6, 5.4, 0xf3ead8, 0, 1.3, 0).box(7.1, 2.4, 5.5, W, 0, 3.7, 0);
  for (let i = 0; i < 5; i++) b.box(7.14, 0.05, 5.54, D, 0, 2.75 + i * 0.5, 0);
  b.prism(8.6, 2.4, 7.4, 0x7a3b2a, 0, 4.9, 0, 0).box(8.9, 0.14, 7.6, 0x5f2c20, 0, 4.9, 0);
  b.box(1.0, 1.4, 1.0, 0x9a8f86, 2.0, 6.4, -1.4).box(1.2, 0.16, 1.2, 0x5f2c20, 2.0, 7.15, -1.4);
  b.box(7.4, 0.14, 1.3, D, 0, 2.6, 3.2).box(7.4, 0.1, 0.1, D, 0, 3.5, 3.8);
  for (let i = 0; i < 12; i++) b.box(0.1, 0.9, 0.1, W, -3.6 + i * 0.655, 3.05, 3.8);
  b.box(1.2, 2.0, 0.12, 0x6a4028, 0, 1.0, 2.72).sph(0.07, 0xffd24a, 0.4, 1.0, 2.8, 1, 1, 1, { seg: 5 });
  for (const [x, y] of [[-2.2, 1.4], [2.2, 1.4], [-2.2, 3.8], [0, 3.8], [2.2, 3.8]]) {
    b.box(0.95, 0.95, 0.1, 0xffe9a8, x, y, 2.74, 0, 0, 0, { glow: true, grad: 1 }).box(0.06, 0.95, 0.12, D, x, y, 2.76).box(0.95, 0.06, 0.12, D, x, y, 2.76);
    for (const sx of [-1, 1]) b.box(0.42, 1.0, 0.07, 0x2f7d4f, x + sx * 0.72, y, 2.76);
    b.box(1.1, 0.2, 0.26, D, x, y - 0.62, 2.86);
    for (let k = 0; k < 5; k++) b.sph(0.11, [0xe5383b, 0xff8fd0, 0xffe24a][k % 3], x - 0.4 + k * 0.2, y - 0.46, 2.92, 1, 1, 1, { seg: 5 });
  }
  return b.build({ cast: true });
});
// A cable car: pylons every chunk, a cable from end to end, and (as a separate moving part) a gondola.
const cableCar = () => prefab('cablecar', () => {
  const g = new THREE.Group(), b = new Builder(0.86), H = 11;
  for (const z of [-20]) {
    b.box(0.5, H, 0.5, 0x8f9aa6, 0, H / 2, z).box(2.6, 0.3, 0.5, 0x8f9aa6, 0, H, z).box(1.2, 0.4, 1.2, MT_ROCK_D, 0, 0.2, z);
    for (let i = 0; i < 5; i++) b.box(0.08, 2.4, 0.08, 0x6f7a86, 0, 1.4 + i * 2.1, z + 0.3, 0.5, 0, 0).box(0.08, 2.4, 0.08, 0x6f7a86, 0, 1.4 + i * 2.1, z - 0.3, -0.5, 0, 0);
  }
  for (const x of [-1.1, 1.1]) b.box(0.07, 0.07, CHUNK, 0x3a4048, x, H - 0.05, -CHUNK / 2);
  g.add(b.build({ receive: false }));
  const car = (col) => { const c = new Builder(0.86);
    c.box(0.08, 1.5, 0.08, 0x3a4048, 0, -0.75, 0).box(0.5, 0.2, 0.9, 0x3a4048, 0, -0.02, 0);
    c.box(1.7, 1.7, 2.4, col, 0, -2.3, 0).box(1.74, 0.75, 2.0, 0xbfe6ff, 0, -2.0, 0, 0, 0, 0, { grad: 1 }).box(1.9, 0.14, 2.6, 0xfff3d6, 0, -1.4, 0).box(1.76, 0.16, 2.44, 0xfff3d6, 0, -2.75, 0);
    return c.build({ receive: false }); };
  const up = car(0xe5383b); up.name = 'car'; up.position.set(-1.1, H, 0); g.add(up);
  const down = car(0xffc928); down.name = 'car2'; down.position.set(1.1, H, 0); g.add(down);
  return g;
});
// Boulders with a mountain goat or two standing on them.
const goatRock = (v) => prefab('goatrock' + v, () => {
  const b = new Builder(0.84);
  boulderInto(b, 0, 0, 0, 1.5, 1); boulderInto(b, 2.0, 0, 0.8, 1.0, 2, false);
  goatInto(b, -0.1, 1.86, 0, 1.2, v ? 0.5 : -0.4);
  if (v) goatInto(b, 2.6, 0, -1.4, 0.8, -1.2);
  return b.build({ cast: true });
});
// A few sheep grazing.
const sheepFlock = (v) => prefab('sheep' + v, () => {
  const b = new Builder(0.88), rng = makeRng(1380 + v);
  for (let i = 0; i < 4 + v; i++) {
    const x = (rng() - 0.5) * 6, z = (rng() - 0.5) * 5, a = rng() * 6, s = 0.8 + rng() * 0.3;
    b.at(x, 0, z, a, () => {
      b.sph(0.5, 0xfffdf5, 0, 0.62, 0, 1.3, 0.95, 1, { seg: 8 }).sph(0.2, 0x3a3430, 0.62, 0.72, 0, 1.1, 1, 0.9, { seg: 7 });
      for (const [lx, lz] of [[0.3, 0.18], [0.3, -0.18], [-0.3, 0.18], [-0.3, -0.18]]) b.cyl(0.05, 0.05, 0.34, 0x3a3430, lx, 0.17, lz, 0, 0, 0, { seg: 5 });
      for (const sz of [-1, 1]) b.sph(0.07, 0x3a3430, 0.56, 0.84, sz * 0.19, 0.6, 0.5, 1.2, { seg: 5 });
    }, s);
  }
  return b.build({ cast: true });
});
// The banner over the very top of the mountain, with a flag and a cairn beside it.
const summitGate = () => prefab('summitgate', () => {
  const g = new THREE.Group(), b = new Builder(0.86);
  for (const sx of [-1, 1]) b.cyl(0.16, 0.2, 6.2, 0x7a5236, sx * 4.9, 3.1, 0, 0, 0, 0, { seg: 8 }).sph(0.3, 0xffd24a, sx * 4.9, 6.4, 0, 1, 1, 1, { seg: 8 });
  b.box(9.8, 1.5, 0.2, 0xe5383b, 0, 5.3, 0).box(10, 0.12, 0.3, 0xffd24a, 0, 6.08, 0).box(10, 0.12, 0.3, 0xffd24a, 0, 4.52, 0);
  for (let i = 0; i < 11; i++) b.flat([[[-4.6 + i * 0.92 - 0.36, 4.46, 0.05], [-4.6 + i * 0.92, 3.86, 0.05], [-4.6 + i * 0.92 + 0.36, 4.46, 0.05]]], [0xffd24a, 0x35a7d6, 0xffffff, 0x6fae52][i % 4], 0, 0, 0, 0, 0, 0, { grad: 1 });
  // a cairn and a great flag on the meadow
  let y = 0; [[1.3, 0.9], [1.05, 0.8], [0.8, 0.7], [0.55, 0.6]].forEach(([r, h], i) => { b.add(new THREE.DodecahedronGeometry(1), i % 2 ? MT_ROCK : MT_ROCK_D, 8.5, y + h * 0.5, 2, i, i * 2, 0, r, h * 0.62, r); y += h * 0.86; });
  b.cyl(0.08, 0.08, 6, 0xdfe6ee, 8.5, y + 3, 2, 0, 0, 0, { seg: 6 }).flat([[[8.5, y + 6, 2], [8.5, y + 4.2, 2], [11.6, y + 5.1, 2]]], 0xe5383b, 0, 0, 0, 0, 0, 0, { grad: 1 });
  g.add(b.build({ cast: true, material: MAT.double }));
  const s = signMesh('THE TOP!', 7.4, 1.2, '#fff3d6', '#c4412f', '#ffc928'); s.position.set(0, 5.3, 0.12); g.add(s);
  return g;
});
// A waterfall tumbling down the mountain wall into a pool on the meadow.
const waterfall = () => prefab('waterfall', () => {
  const b = new Builder(1), W = 0xbfe9ff, pts = [[52, 28.6], [44, 21.6], [36, 14.4], [27, 7.2], [20.5, 1.4], [18, 0.12]];
  for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], hw = 1 + k * 0.25; b.flat([[[x0, y0 + 0.5, hw], [x1, y1 + 0.5, hw + 0.2], [x1, y1 + 0.5, -hw - 0.2]], [[x0, y0 + 0.5, hw], [x1, y1 + 0.5, -hw - 0.2], [x0, y0 + 0.5, -hw]]], k % 2 ? W : 0xe4f6ff, 0, 0, 0, 0, 0, 0, { grad: 1 }); }
  b.sph(3.2, 0x7fd0ee, 15.5, 0.02, 0, 1, 0.03, 0.8, { seg: 14 }).sph(1.4, 0xffffff, 17.6, 0.1, 0, 1, 0.25, 1.5, { seg: 8 });
  for (let i = 0; i < 6; i++) b.add(new THREE.DodecahedronGeometry(0.5 + (i % 3) * 0.2), i % 2 ? MT_ROCK : MT_ROCK_D, 15.5 + Math.cos(i * 1.05) * 3.2, 0.15, Math.sin(i * 1.05) * 2.6, i, i * 2, 0);
  return b.build({ receive: false, material: MAT.double });
});

const pineTree = (v, snowy) => prefab('pinetree' + v + snowy, () => {
  const b = new Builder(0.85);
  pineInto(b, 0, 0, 0, 5 + v * 1.4, !!snowy);
  return b.build({ cast: true, receive: false });
});

// The ledge along the cliff edge, outside the railing: turf and alpine flowers lower down, drifts of snow at the top, with rocks and little pines.
const rdLedge = (snowy, v) => prefab('rdledge' + snowy + v, () => {
  const b = new Builder(0.88), rng = makeRng(1390 + snowy * 7 + v), X = -DECK_HALF, c = snowy ? [MT_SNOW, 0xe4edf8] : [MT_GRASS, MT_GRASS_D];
  for (let i = 0; i < 16; i++) b.sph(1, c[i % 2], X - 0.75 - rng() * 1.2, -0.06, -1.25 - i * 2.5 + rng(), 0.7 + rng() * 0.5, 0.14 + rng() * 0.22, 1.5 + rng() * 0.6, { seg: 8 });
  for (let i = 0; i < 6; i++) rdDot(b, 0.32 + rng() * 0.35, i % 2 ? MT_ROCK : MT_ROCK_D, X - 1.5 - rng() * 0.7, 0.15, -rng() * CHUNK, 1.2, 0.8, 1);
  if (snowy) for (let i = 0; i < 5; i++) b.sph(0.3, MT_SNOW, X - 0.45, 0.02, -3 - i * 8, 1, 0.5, 2.4, { seg: 7 });
  else for (let i = 0; i < 26; i++) { const x = X - 0.35 - rng() * 1.3, z = -rng() * CHUNK, h = 0.22 + rng() * 0.16, q = [0xffe24a, 0xffffff, 0xff8fd0, 0x7f8fff, 0xff6a4a][i % 5]; b.box(0.03, h, 0.03, 0x4f8a3c, x, h / 2, z, 0, 0, 0, { sharp: true }); rdDot(b, 0.1, q, x, h + 0.03, z, 1, 0.6, 1); }
  for (const z of [-7 - v * 4, -25 + v * 3]) pineInto(b, X - 1.7, 0, z, 2.6 + (z % 2) * 0.3, !!snowy);
  return b.build({ receive: true });
});
// A railing of split logs with rope lashings; it wears a cap of snow at the top of the mountain.
const rdLogRail = (snowy) => prefab('rdlograil' + snowy, () => {
  const b = new Builder(0.86), W = 0x9a6a42, D = 0x7a5030;
  for (let i = 0; i < 10; i++) {
    const z = -2 - i * 4; b.cyl(0.13, 0.15, 1.35, D, 0, 0.67, z, 0, 0, 0, { seg: 7, sharp: true }).cyl(0.13, 0.13, 0.03, 0xe2c08a, 0, 1.36, z, 0, 0, 0, { seg: 7, sharp: true, grad: 1 }).cyl(0.16, 0.16, 0.12, 0xe8d8b0, 0, 1.1, z, 0, 0, 0, { seg: 7, sharp: true });
    if (snowy) b.sph(0.2, MT_SNOW, 0, 1.4, z, 1, 0.6, 1, { seg: 7 }).cap(0.09, 2.6, MT_SNOW, 0, 1.18, z - 2, PI / 2, 0, 0, { seg: 6 });
    b.cyl(0.085, 0.095, 4, W, 0.02, 1.1, z - 2, PI / 2 + 0.012 * (i % 2 ? 1 : -1), 0, 0, { seg: 6, sharp: true }).cyl(0.07, 0.08, 4, W, 0.02, 0.6, z - 2, PI / 2 - 0.012 * (i % 2 ? 1 : -1), 0, 0, { seg: 6, sharp: true });
  }
  return b.build({ cast: true });
});
// The mountain's lamp-post: a pine trunk with crossed skis and an iron lantern on each arm.
const rdSkiLamp = () => prefab('rdskilamp', () => {
  const b = new Builder(0.84), D = 0x7a5030, I = 0x3a3e48;
  rdDot(b, 0.36, MT_ROCK, 0.1, 0.12, 0.08, 1.2, 0.7, 1); rdDot(b, 0.3, MT_ROCK_D, -0.16, 0.1, -0.08, 1.2, 0.7, 1);
  b.cyl(0.09, 0.13, 3.9, D, 0, 1.95, 0, 0, 0, 0, { seg: 8 }).cyl(0.07, 0.07, 1.5, 0x9a6a42, 0, 3.78, 0, 0, 0, PI / 2, { seg: 7 }).cone(0.2, 0.3, 0xe5483b, 0, 4.05, 0, 0, 0, 0, { seg: 8 });
  for (const sx of [-1, 1]) {
    b.box(0.13, 1.9, 0.035, sx > 0 ? 0xe5483b : 0x2f8fd0, 0, 2.35, 0.14 + sx * 0.025, 0, 0, sx * 0.42).box(0.135, 0.16, 0.05, 0xffffff, -sx * 0.18, 2.75, 0.14 + sx * 0.025, 0, 0, sx * 0.42, { sharp: true }).box(0.13, 0.2, 0.035, sx > 0 ? 0xe5483b : 0x2f8fd0, -sx * 0.415, 3.28, 0.19 + sx * 0.025, 0.5, 0, sx * 0.42, { sharp: true });
    b.box(0.03, 0.14, 0.03, I, sx * 0.62, 3.66, 0, 0, 0, 0, { sharp: true }).cone(0.2, 0.15, I, sx * 0.62, 3.54, 0, 0, 0, 0, { seg: 6 }).cyl(0.13, 0.11, 0.3, 0xffe6a0, sx * 0.62, 3.32, 0, 0, 0, 0, { seg: 6, glow: true, grad: 0.9 }).cyl(0.14, 0.12, 0.05, I, sx * 0.62, 3.15, 0, 0, 0, 0, { seg: 6 });
  }
  return b.build({ cast: true });
});
// A washing line of knitted things: mittens, bobble hats and long socks.
const rdWoolString = () => prefab('rdwoolstring', () => {
  const b = new Builder(1), N = 15, Y = (t) => -2 * t * (1 - t), cs = [0xe5483b, 0x2f8fd0, 0xffb52a, 0x4fae6a, 0xff7fb0], Q = { sharp: true };
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, m = (t0 + t1) / 2, z = -m * 20, y = Y(m), c = cs[(i * 2) % 5]; b.box(0.02, 0.02, 20 / N, 0x5a4634, 0, y, z, Math.atan2(Y(t1) - Y(t0), 20 / N), 0, 0, Q);
    if (i % 3 === 0) b.box(0.08, 0.1, 0.24, 0xffffff, 0, y - 0.06, z, 0, 0, 0, Q).box(0.09, 0.34, 0.27, c, 0, y - 0.28, z).box(0.08, 0.17, 0.1, c, 0, y - 0.25, z - 0.19, 0.5, 0, 0);
    else if (i % 3 === 1) b.cone(0.22, 0.4, c, 0, y - 0.3, z, 0, 0, 0, { seg: 8 }).cyl(0.23, 0.23, 0.1, 0xffffff, 0, y - 0.5, z, 0, 0, 0, { seg: 8, sharp: true }).sph(0.08, 0xffffff, 0, y - 0.09, z, 1, 1, 1, { seg: 6 });
    else { b.box(0.08, 0.44, 0.17, c, 0, y - 0.24, z).box(0.08, 0.16, 0.34, c, 0, y - 0.5, z - 0.09); for (let k = 0; k < 2; k++) b.box(0.09, 0.07, 0.175, 0xffffff, 0, y - 0.12 - k * 0.15, z, 0, 0, 0, Q); }
  }
  return b.build({ receive: false });
});
// The clock house: a cuckoo clock as big as a chalet, with the bird out on its perch. The clock faces +z.
const rdClockHouse = () => prefab('rdclockhouse', () => {
  const b = new Builder(0.86);
  b.box(4.6, 1.5, 3.4, MT_ROCK, 0, 0.7, 0); for (let i = 0; i < 8; i++) rdDot(b, 0.45, i % 2 ? 0x9ea5ab : MT_ROCK_D, -2.1 + i * 0.6, 0.35 + (i % 3) * 0.35, 1.7, 1, 0.75, 0.4);
  b.box(1.1, 1.5, 0.2, 0x6e4024, 0, 0.75, 1.72).sph(0.09, 0xffc83a, 0.36, 0.75, 1.86, 1, 1, 1, { seg: 6 }); for (const sx of [-1, 1]) b.box(0.8, 0.7, 0.1, 0xffe9a8, sx * 1.5, 0.85, 1.72, 0, 0, 0, { glow: true, grad: 1 }).box(0.9, 0.2, 0.3, 0x9a5f38, sx * 1.5, 0.42, 1.8);
  rdCuckooInto(b, 0, 1.45, 0, 6.2);
  for (const sx of [-1, 1]) b.cyl(0.04, 0.04, 1.2, 0xffc83a, sx * 3.0, 1.9, 0.9, 0, 0, 0, { seg: 5 }).sph(0.34, 0x7a4a2a, sx * 3.0, 1.1, 0.9, 0.8, 1.7, 0.8, { seg: 8 });
  return b.build({ cast: true });
});
// The yeti family beside the boardwalk: father, mother and a little one, and the snowman they have made.
const rdYetiFamily = () => prefab('rdyetifamily', () => {
  const b = new Builder(0.88); b.detail = 0.8;
  rdYetiInto(b, 0, 0, 0, 1.25, 0, 0x2f8fd0, 0.1); rdYetiInto(b, 2.4, 0, 0.5, 1.05, 1, 0xff7fb0, -0.15); rdYetiInto(b, -1.8, 0, 1.0, 0.6, 1, 0xffb52a, 0.3);
  b.sph(0.8, MT_SNOW, 4.6, 0.6, 0.6, 1, 0.92, 1, { seg: 12 }).sph(0.56, MT_SNOW, 4.6, 1.6, 0.6, 1, 0.95, 1, { seg: 12 }).cone(0.09, 0.4, 0xff8a3c, 4.6, 1.66, 1.3, PI / 2, 0, 0, { seg: 7 }).cyl(0.4, 0.46, 0.4, 0xe5483b, 4.6, 2.24, 0.6, 0, 0, 0, { seg: 10 }).tor(0.5, 0.12, 0x4fae6a, 4.6, 1.2, 0.6, PI / 2, 0, 0, { seg: 12, tseg: 5 }); for (const sx of [-1, 1]) b.sph(0.07, 0x20242c, 4.6 + sx * 0.2, 1.8, 1.1, 1, 1, 1, { seg: 6 }).cyl(0.03, 0.04, 0.9, 0x6e4024, 4.6 + sx * 0.85, 1.4, 0.6, 0, 0, sx * -0.9, { seg: 5 });
  return b.build({ cast: true });
});
// Hot-air balloons drifting level with the mountain path.
const rdAirBalloon = (v) => prefab('rdairballoon' + v, () => {
  const b = new Builder(0.88), c = [[0xe5483b, 0xfff3dc, 0xffb52a, 0xfff3dc], [0x2f8fd0, 0xffffff, 0x7fd0f0, 0xffffff], [0x8a5fd8, 0xffd23f, 0xff7fb0, 0xffd23f]][v];
  const pts = [[0.02, 9.6], [1.5, 9.3], [2.8, 8.4], [3.5, 7.1], [3.5, 5.8], [2.9, 4.4], [1.9, 3.1], [1.1, 2.3]].reverse().map(([x, y]) => new THREE.Vector2(x, y));
  b.add(...rdWound(new THREE.LatheGeometry(pts, 24), c, 12, (y) => y * 0.09), 0, 0, 0).cyl(1.12, 1.05, 0.3, c[0], 0, 2.2, 0, 0, 0, 0, { seg: 12 });
  b.cyl(0.75, 0.6, 0.9, 0xb98050, 0, 0.45, 0, 0, 0, 0, { seg: 10 }).tor(0.76, 0.09, 0x7a5030, 0, 0.92, 0, PI / 2, 0, 0, { seg: 12, tseg: 5 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.7; b.cyl(0.025, 0.025, 1.45, 0x5a4634, Math.cos(a) * 0.86, 1.55, Math.sin(a) * 0.86, Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2, { seg: 4 }); rdDot(b, 0.2, 0xe8d8b0, Math.cos(a) * 0.85, 0.55, Math.sin(a) * 0.85, 1, 1.5, 1); }
  rdDot(b, 0.3, 0xffd98a, 0, 1.7, 0, 1, 1.4, 1, { glow: true, grad: 1 });
  return b.build({ receive: false });
});

// ---------- Rollercoaster World ----------
// The pier becomes a rollercoaster: tube rails in place of the railings, on a white lattice that goes all the way down to the sea.
const RC_R = 0xe5383b, RC_Y = 0xffc928, RC_B = 0x2f7fe0, RC_W = 0xf4f6fa, RC_N = 0x22365c, LEG_END = -78;
// a pair of lattice legs splaying down from (+-x0, y0) to the sea bed, with cross ties, at chunk position z
function legsInto(b, x0, y0, z, spread = 6.5, col = RC_W, r = 0.2) {
  const H = y0 - LEG_END, L = Math.hypot(spread, H), th = Math.atan2(spread, H), xAt = (y) => x0 + (spread * (y0 - y)) / H;
  for (const sx of [-1, 1]) b.cyl(r, r, L, col, sx * (x0 + spread / 2), (y0 + LEG_END) / 2, z, 0, 0, sx * th, { seg: 6 });
  for (const y of [y0 - 1.2, -9, -19, -31, -45]) if (y < y0 - 1) b.box(xAt(y) * 2, 0.16, 0.16, col, 0, y, z);
  for (const [ya, yb] of [[y0 - 1.2, -9], [-9, -19], [-19, -31], [-31, -45]]) if (ya < y0 - 1) for (const s of [-1, 1]) {
    const xa = s * xAt(ya), xb = -s * xAt(yb), len = Math.hypot(xb - xa, yb - ya);
    b.box(0.1, len, 0.1, col, (xa + xb) / 2, (ya + yb) / 2, z, 0, 0, -Math.atan2(xb - xa, yb - ya) + PI, { grad: 1 });
  }
}
const coasterFrame = () => prefab('coasterframe', () => {
  const b = new Builder(0.86);
  for (const sx of [-1, 1]) {
    b.cyl(0.13, 0.13, CHUNK, RC_R, sx * 4.58, 0.5, -CHUNK / 2, PI / 2, 0, 0, { seg: 8 }).cyl(0.09, 0.09, CHUNK, RC_Y, sx * 4.58, 0.16, -CHUNK / 2, PI / 2, 0, 0, { seg: 6 });
    b.cyl(0.16, 0.16, CHUNK, RC_W, sx * 4.25, -0.75, -CHUNK / 2, PI / 2, 0, 0, { seg: 6 });
    for (let i = 0; i < 16; i++) b.cyl(0.05, 0.05, 0.5, RC_W, sx * 4.58, 0.26, -1.25 - i * 2.5, 0, 0, 0, { seg: 5 });
    for (let i = 0; i < 8; i++) b.sph(0.1, BULBS[i % 4], sx * 4.58, 0.7, -2.5 - i * 5, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
  }
  // a painted side board between the two rails, with arrows that point the way
  for (const sx of [-1, 1]) for (let i = 0; i < 20; i++) { const z = -1 - i * 2, x = sx * 4.56; b.box(0.05, 0.2, 2, i % 2 ? RC_B : 0x4f9af0, x, 0.33, z, 0, 0, 0, { sharp: true }); if (i % 2) b.flat([[[x - sx * 0.04, 0.42, z + 0.3], [x - sx * 0.04, 0.24, z + 0.3], [x - sx * 0.04, 0.33, z - 0.45]]], 0xffffff, 0, 0, 0, 0, 0, 0, { grad: 1 }); }
  b.box(0.3, 0.4, CHUNK, RC_W, 0, -1.0, -CHUNK / 2);
  for (let i = 0; i < 20; i++) b.box(8.9, 0.14, 0.22, RC_N, 0, -0.5, -1 - i * 2);
  for (let i = 0; i < 10; i++) b.box(4.4, 0.1, 0.1, RC_W, 2.1, -0.85, -2 - i * 4, 0, 0.4, 0).box(4.4, 0.1, 0.1, RC_W, -2.1, -0.85, -2 - i * 4, 0, -0.4, 0);
  for (const z of [-10, -30]) legsInto(b, 4.25, -0.75, z);
  return b.build({ receive: false, material: MAT.double });
});
// A loop-the-loop that goes right round the pier, with a train whizzing round it (the moving part is called "whirl").
const loopGate = (v) => prefab('loopgate' + v, () => {
  const g = new THREE.Group(), b = new Builder(0.9), R = 9, cy = 7.9, c1 = v ? RC_B : RC_Y, c2 = v ? RC_Y : RC_B;
  for (const z of [-0.6, 0.6]) b.tor(R, 0.14, c1, 0, cy, z, 0, 0, 0, { seg: 52, tseg: 6 });
  b.tor(R + 0.55, 0.2, RC_W, 0, cy, 0, 0, 0, 0, { seg: 40, tseg: 6 });
  for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2; b.box(0.5, 0.12, 1.5, c2, Math.cos(a) * (R + 0.2), cy + Math.sin(a) * (R + 0.2), 0, 0, 0, a, { grad: 1 }); }
  for (const sx of [-1, 1]) {
    b.cyl(0.24, 0.24, cy - LEG_END, RC_W, sx * (R + 0.9), (cy + LEG_END) / 2, 0, 0, 0, 0, { seg: 6 });
    b.box(0.2, 12.8, 0.2, RC_W, sx * (R + 2.95), cy - 4, 0, 0, 0, sx * 0.329).box(0.16, 7, 0.16, RC_W, sx * (R + 0.2), cy - 5.6, 0, 0, 0, sx * -0.12);
    b.sph(0.5, c2, sx * (R + 0.9), cy + 0.6, 0, 1, 1, 1, { seg: 8 });
  }
  b.cyl(0.08, 0.08, 3, RC_W, 0, cy + R + 2.1, 0, 0, 0, 0, { seg: 5 }).flat([[[0, cy + R + 3.6, 0], [0, cy + R + 2.6, 0], [1.8, cy + R + 3.1, 0]]], RC_R, 0, 0, 0, 0, 0, 0, { grad: 1 });
  g.add(b.build({ receive: false, material: MAT.double }));
  const t = new Builder(0.9);
  for (let k = 0; k < 4; k++) {
    const a = -PI / 2 + k * 0.2, r = R - 0.62, x = Math.cos(a) * r, y = Math.sin(a) * r, col = [RC_R, 0x18a7a0, 0xff6fae, RC_Y][k];
    t.box(1.5, 0.62, 1.1, col, x, y, 0, 0, 0, a + PI / 2).box(1.56, 0.12, 1.16, RC_W, Math.cos(a) * (r + 0.26), Math.sin(a) * (r + 0.26), 0, 0, 0, a + PI / 2);
    for (const sz of [-1, 1]) t.sph(0.2, C.skin, Math.cos(a) * (r - 0.55), Math.sin(a) * (r - 0.55), sz * 0.27, 1, 1, 1, { seg: 6 });
  }
  const tm = t.build({ receive: false }); tm.position.y = cy; tm.name = 'whirl'; g.add(tm);
  return g;
});
// legs for a side platform (built for the right-hand side, like the platform itself)
const stilts = () => prefab('stilts', () => {
  const b = new Builder(0.86), x0 = DECK_HALF;
  for (const ix of [2, 11]) for (const iz of [-6, 6]) b.cyl(0.24, 0.24, -4 - LEG_END, RC_W, x0 + ix, (-4 + LEG_END) / 2, iz, 0, 0, 0, { seg: 6 });
  for (const y of [-6, -16, -28, -42]) { for (const iz of [-6, 6]) b.box(9, 0.16, 0.16, RC_W, x0 + 6.5, y, iz); for (const ix of [2, 11]) b.box(0.16, 0.16, 12, RC_W, x0 + ix, y, 0); }
  for (const [ya, yb] of [[-6, -16], [-16, -28], [-28, -42]]) for (const iz of [-6, 6]) { const len = Math.hypot(9, yb - ya); b.box(0.1, len, 0.1, RC_W, x0 + 6.5, (ya + yb) / 2, iz, 0, 0, Math.atan2(9, ya - yb), { grad: 1 }); }
  return b.build({ receive: false });
});
// longer legs under the little coaster that runs beside the pier
const coasterStilts = () => prefab('coasterstilts', () => {
  const b = new Builder(0.86);
  for (let z = -2; z > -CHUNK; z -= 4) for (const sx of [-1, 1]) b.box(0.22, WATER_Y + 1 - LEG_END, 0.22, RC_W, sx * 0.86, (WATER_Y + 1 + LEG_END) / 2, z);
  for (const y of [-10, -22, -36]) b.box(0.14, 0.14, CHUNK, RC_W, 0.86, y, -CHUNK / 2).box(0.14, 0.14, CHUNK, RC_W, -0.86, y, -CHUNK / 2);
  return b.build({ receive: false });
});
// A drop tower: a ring of seats creeps to the top and then plunges (the moving part is called "car").
const dropTower = () => prefab('droptower', () => {
  const g = new THREE.Group(), b = new Builder(0.86), H = 19;
  b.cyl(2.2, 2.5, 0.6, RC_N, 0, 0.3, 0, 0, 0, 0, { seg: 12 });
  b.add(...painted(new THREE.BoxGeometry(1.5, H, 1.5, 1, 12, 1), (x, y) => (((Math.floor((y + H / 2) / (H / 12)) % 2) + 2) % 2 ? RC_R : RC_W)), 0, H / 2 + 0.6, 0);
  b.box(2.6, 0.5, 2.6, RC_Y, 0, H + 0.85, 0).cone(1.6, 1.8, RC_B, 0, H + 2, 0, 0, PI / 4, 0, { seg: 4 }).sph(0.3, RC_Y, 0, H + 3.1, 0, 1, 1, 1, { seg: 8 });
  for (let i = 0; i < 8; i++) b.sph(0.16, BULBS[i % 4], Math.cos(i * 0.785) * 1.4, H + 0.9, Math.sin(i * 0.785) * 1.4, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
  g.add(b.build({ cast: true }));
  const c = new Builder(0.88);
  c.tor(1.9, 0.3, RC_Y, 0, 0, 0, PI / 2, 0, 0, { seg: 16, tseg: 6 });
  for (let i = 0; i < 8; i++) { const a = i * 0.785, x = Math.cos(a) * 2.2, z = Math.sin(a) * 2.2; c.box(0.6, 0.8, 0.5, [RC_R, RC_B][i % 2], x, 0.1, z, 0, -a, 0).sph(0.2, C.skin, x, 0.72, z, 1, 1, 1, { seg: 6 }).cyl(0.05, 0.05, 0.5, C.skin, Math.cos(a) * 2.5, -0.5, Math.sin(a) * 2.5, 0, 0, 0, { seg: 4 }); }
  const cm = c.build({ receive: false }); cm.name = 'car'; cm.position.y = 2; g.add(cm);
  return g;
});
// A bunch of balloons tied to the rail.
const balloonBunch = (v) => prefab('balloonbunch' + v, () => {
  const b = new Builder(0.9);
  balloonsInto(b, 0, 0.5, 0, 5 + v, 2.2 + v * 0.5, 0.36);
  return b.build({ receive: false });
});

// The teacup ride: six painted cups on a turning table (the whole thing turns), with people in them and a teapot in the middle.
const rdCupRide = () => prefab('rdcupride', () => {
  const b = new Builder(0.86), cs = [0xff6fae, 0x6fc8f0, 0xffffff, 0x8adf8a, 0xffb347, 0xc79bff];
  b.cyl(5.3, 5.5, 0.4, RC_N, 0, 0.2, 0, 0, 0, 0, { seg: 26 }).add(...rdPole(new THREE.CylinderGeometry(5.1, 5.1, 0.1, 24, 1), RC_W, 0xffc4d8, 12, 0), 0, 0.44, 0);
  for (let i = 0; i < 24; i++) rdDot(b, 0.15, i % 2 ? 0xffffff : RC_Y, Math.cos(i * PI / 12) * 5.42, 0.28, Math.sin(i * PI / 12) * 5.42, 1, 1, 1, { glow: true, grad: 1 });
  for (let i = 0; i < 6; i++) b.at(Math.cos(i * PI / 3) * 3.4, 0.5, Math.sin(i * PI / 3) * 3.4, i * 1.9, () => {
    b.cyl(1.3, 0.9, 0.12, RC_Y, 0, 0.06, 0, 0, 0, 0, { seg: 16 }).add(new THREE.LatheGeometry([[0.5, 0.1], [0.85, 0.3], [1.1, 0.8], [1.2, 1.3], [1.08, 1.3], [0.98, 0.8], [0.4, 0.5]].map(([u, w]) => new THREE.Vector2(u, w)), 16), cs[i], 0, 0, 0).tor(1.15, 0.08, RC_R, 0, 1.3, 0, PI / 2, 0, 0, { seg: 16, tseg: 5 }).tor(0.36, 0.1, RC_R, 1.3, 0.78, 0, 0, 0, 0, { seg: 10, tseg: 5 });
    for (let k = 0; k < 6; k++) b.sph(0.17, RC_R, Math.cos(k * 1.05 + 0.5) * 1.06, 0.75, Math.sin(k * 1.05 + 0.5) * 1.06, 1, 1, 1, { seg: 6 });
    for (const sx of [-1, 1]) b.cap(0.24, 0.3, sx > 0 ? RC_B : RC_Y, sx * 0.45, 1.15, 0, 0, 0, 0, { seg: 7 }).sph(0.29, C.skin, sx * 0.45, 1.72, 0, 1, 1, 1, { seg: 8 }).sph(0.31, sx > 0 ? 0x5a3420 : 0xd8642a, sx * 0.45, 1.8, -0.06, 1, 0.9, 1, { seg: 7 });
  });
  b.sph(1.15, RC_R, 0, 1.6, 0, 1.1, 0.95, 1.1, { seg: 16 }).cyl(0.5, 0.7, 0.3, RC_W, 0, 0.6, 0, 0, 0, 0, { seg: 12 }).sph(0.6, RC_W, 0, 2.55, 0, 1.1, 0.35, 1.1, { seg: 12 }).sph(0.22, RC_Y, 0, 2.86, 0, 1, 1, 1, { seg: 8 });
  b.add(...rdTube([[1.0, 1.3, 0], [1.6, 1.5, 0], [1.8, 2.1, 0], [2.15, 2.4, 0]], [0.32, 0.24, 0.18, 0.14], 8, [RC_R])).tor(0.6, 0.12, RC_W, -1.35, 1.65, 0, 0, 0, 0, { seg: 14, tseg: 6 });
  return b.build({ cast: true });
});
// The sign over the track: WHEEE! in lights, held up by two striped columns with stars on top.
const rdWheeeArch = (v) => prefab('rdwheeearch' + v, () => {
  const g = new THREE.Group(), b = new Builder(0.88);
  for (const sx of [-1, 1]) {
    b.add(...rdPole(new THREE.CylinderGeometry(0.24, 0.28, 8.2, 12, 20), v ? RC_B : RC_R, RC_W, 4, 0.9), sx * 5.35, 3.9, 0).cyl(0.42, 0.42, 0.3, RC_Y, sx * 5.35, 8.1, 0, 0, 0, 0, { seg: 12 }).box(0.9, 0.3, 0.9, RC_N, sx * 5.0, -0.1, 0);
    const P = []; for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = k % 2 ? 0.36 : 0.82; P.push([Math.cos(a) * r, Math.sin(a) * r]); } const st = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.2, bevelEnabled: false }); b.add(st, 0xffe27a, sx * 5.35, 9.0, -0.1, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
  }
  const top = [], bot = []; for (let i = 0; i <= 16; i++) { const u = i / 8 - 1; top.push([u * 5.2, 7.9 + (1 - u * u) * 1.5, 0]); bot.push([u * 5.2, 5.9 + (1 - u * u) * 0.9, 0]); }
  b.add(...rdTube(top, () => 0.15, 7, [RC_Y])).add(...rdTube(bot, () => 0.13, 7, [RC_Y]));
  for (let i = 0; i < 16; i++) { const [x0, y0] = top[i], [x1, y1] = top[i + 1], [, y2] = bot[i], [, y3] = bot[i + 1]; b.flat([[[x0, y0, 0], [x0, y2, 0], [x1, y3, 0]], [[x0, y0, 0], [x1, y3, 0], [x1, y1, 0]]], v ? RC_R : RC_B, 0, 0, 0, 0, 0, 0, { grad: 1 }); rdDot(b, 0.13, i % 2 ? 0xffffff : 0xffe27a, x0, y0 + 0.08, 0.16, 1, 1, 1, { glow: true, grad: 1 }); rdDot(b, 0.13, i % 2 ? 0xffe27a : 0xffffff, x0, y2 - 0.05, 0.16, 1, 1, 1, { glow: true, grad: 1 }); }
  g.add(b.build({ receive: false, material: MAT.double }));
  const s = signMesh(v ? 'HOLD TIGHT!' : 'WHEEEE!', v ? 6.6 : 6, 1.75, v ? '#e5383b' : '#2f7fe0', '#ffffff'); s.position.set(0, 7.65, 0.06); g.add(s);
  return g;
});
// The ride's lamp-post: a chequered mast with two arms of bulbs, a glowing globe on each, and a star on top.
const rdRideLamp = () => prefab('rdridelamp', () => {
  const b = new Builder(0.86), w = new THREE.CylinderGeometry(0.1, 0.13, 3.7, 8, 12).toNonIndexed();
  b.cyl(0.27, 0.36, 0.34, RC_R, 0, 0.17, 0, 0, 0, 0, { seg: 12 }).tor(0.27, 0.05, RC_Y, 0, 0.35, 0, PI / 2, 0, 0, { seg: 12, tseg: 5 });
  b.add(...painted(w, (x, y, z) => ((Math.floor((y + 1.85) / 0.3083) + Math.floor((Math.atan2(z, x) / (PI * 2)) * 8 + 8.02)) % 2 ? 0x2a3040 : RC_W)), 0, 2.15, 0);
  for (const sx of [-1, 1]) { b.add(...rdTube([[0, 3.95, 0], [sx * 0.3, 4.12, 0], [sx * 0.58, 4.0, 0], [sx * 0.64, 3.74, 0]], () => 0.05, 6, [RC_R])).sph(0.19, 0xfff2c0, sx * 0.64, 3.48, 0, 1, 1, 1, { seg: 10, glow: true, grad: 1 }).cyl(0.09, 0.15, 0.12, RC_Y, sx * 0.64, 3.69, 0, 0, 0, 0, { seg: 9 }); for (let i = 0; i < 3; i++) rdDot(b, 0.055, [0xff8a8a, 0x8affc0, 0x8ac8ff][i], sx * (0.14 + i * 0.17), 4.14 - Math.abs(i - 1) * 0.04, 0.05, 1, 1, 1, { glow: true, grad: 1 }); }
  const P = []; for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = k % 2 ? 0.14 : 0.32; P.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); } b.add(new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: 0.1, bevelEnabled: false }), 0xffe27a, 0, 4.42, -0.05, 0, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
  return b.build({ cast: true });
});
// Coloured bulbs, stars and chequered flags on a string.
const rdRideString = () => prefab('rdridestring', () => {
  const b = new Builder(1), N = 16, Y = (t) => -2 * t * (1 - t), cs = [0xff7a7a, 0xffe27a, 0x7ad8ff, 0x8aff9a];
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, m = (t0 + t1) / 2, z = -m * 20, y = Y(m); b.box(0.02, 0.02, 20 / N, 0x2a3040, 0, y, z, Math.atan2(Y(t1) - Y(t0), 20 / N), 0, 0, { sharp: true });
    if (i % 2) { const F = []; for (let u = 0; u < 4; u++) for (let w = 0; w < 3; w++) if ((u + w) % 2) { const z0 = z + 0.34 - u * 0.17, y0 = y - 0.02 - w * 0.17; F.push([[0.004, y0, z0], [0.004, y0 - 0.17, z0], [0.004, y0 - 0.17, z0 - 0.17]], [[0.004, y0, z0], [0.004, y0 - 0.17, z0 - 0.17], [0.004, y0, z0 - 0.17]]); } b.box(0.004, 0.51, 0.68, RC_W, 0, y - 0.275, z, 0, 0, 0, { sharp: true, grad: 1 }).flat(F, 0x2a3040, 0, 0, 0, 0, 0, 0, { grad: 1 }).flat(F, 0x2a3040, -0.008, 0, 0, 0, 0, 0, { grad: 1 }); }
    else { rdDot(b, 0.15, cs[(i >> 1) % 4], 0, y - 0.2, z, 1, 1.25, 1, { glow: true, grad: 1 }); b.cyl(0.05, 0.05, 0.1, 0x2a3040, 0, y - 0.05, z, 0, 0, 0, { seg: 5, sharp: true }); }
  }
  return b.build({ material: MAT.double, receive: false });
});

// ---------- the sewers ----------
// A brick tunnel: walls SEW_W either side of the centre line, then a tall vault that springs at SEW_SPR and rises SEW_RISE.
const SEW_W = 8.2, SEW_SPR = 3, SEW_RISE = 9, SEW_BOT = -3.6, SLIME = 0x8dff5a;
let brickMat = null;
const getBrick = () => brickMat || (brickMat = new THREE.MeshLambertMaterial({ map: brickTexture(), side: THREE.DoubleSide }));
// the tunnel's inside outline, from the foot of the left wall over the vault to the foot of the right wall
function sewerProfile(n = 16) {
  const pts = [[-SEW_W, SEW_BOT], [-SEW_W, 0]];
  for (let i = 0; i <= n; i++) { const a = PI - (i / n) * PI; pts.push([Math.cos(a) * SEW_W, SEW_SPR + Math.sin(a) * SEW_RISE]); }
  pts.push([SEW_W, 0], [SEW_W, SEW_BOT]);
  return pts;
}
function meshGeo(pos, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const sewerShell = () => prefab('sewerShell', () => {
  const pts = sewerProfile(), n = pts.length, nz = 10, pos = [], uv = [], idx = [];
  let u = 0; const us = pts.map((p, i) => (i ? (u += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])) : 0) / 4);
  for (let k = 0; k <= nz; k++) pts.forEach((p, i) => { pos.push(p[0], p[1], (-k * CHUNK) / nz); uv.push(us[i], (k * CHUNK) / nz / 4); });
  for (let k = 0; k < nz; k++) for (let i = 0; i < n - 1; i++) { const a = k * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  return new THREE.Mesh(meshGeo(pos, uv, idx), getBrick());
});
// The wall across each end of the tunnel, with the tunnel's outline cut out of it.
const sewerMouth = () => prefab('sewerMouth', () => {
  const pts = sewerProfile(), n = pts.length, X = 70, Y = 34, pos = [], uv = [], idx = [];
  const outer = pts.map(([x, y]) => {
    if (y <= SEW_SPR + 0.001) return [Math.sign(x) * X, y];
    const dy = y - SEW_SPR, t = Math.min(X / Math.max(1e-6, Math.abs(x)), (Y - SEW_SPR) / dy);
    return [x * t, SEW_SPR + dy * t];
  });
  const vert = (q) => { pos.push(q[0], q[1], 0); uv.push(q[0] / 4, q[1] / 4); return pos.length / 3 - 1; };
  const ids = pts.map((p, i) => [vert(p), vert(outer[i])]);
  for (let i = 0; i < n - 1; i++) {
    const [a, b] = ids[i], [c, d] = ids[i + 1];
    idx.push(a, b, c, b, d, c);
    const o0 = outer[i], o1 = outer[i + 1];
    if (Math.abs(Math.abs(o0[0]) - X) < 0.01 !== Math.abs(Math.abs(o1[0]) - X) < 0.01 && o0[1] > SEW_SPR && o1[1] > SEW_SPR) idx.push(b, vert([Math.sign(o0[0] + o1[0]) * X, Y]), d);   // fill the top corner
  }
  const g = new THREE.Group(); g.add(new THREE.Mesh(meshGeo(pos, uv, idx), getBrick()));
  // dressed stone round the opening
  const b = new Builder(0.85);
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -Math.sin(ang), ny = Math.cos(ang), out = nx * mx + ny * (my - SEW_SPR) > 0 ? 1 : -1;
    b.box(len * 0.96, 1.0, 0.8, i % 2 ? 0xb5ae9b : 0x9f9886, mx + nx * out * 0.5, my + ny * out * 0.5, 0, 0, 0, ang);
  }
  b.box(1.5, 1.7, 1.0, 0xc4bda9, 0, SEW_SPR + SEW_RISE + 0.75, 0);   // keystone
  g.add(b.build({ receive: false }));
  return g;
});
const sewerRibs = () => prefab('sewerRibs', () => {
  const b = new Builder(0.8), pts = sewerProfile(12);
  for (let i = 1; i < pts.length - 2; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -Math.sin(ang), ny = Math.cos(ang), inw = nx * mx + ny * (my - SEW_SPR) > 0 ? -1 : 1;
    b.box(len * 1.02, 0.5, 0.9, i % 2 ? 0x77725f : 0x868170, mx + nx * inw * 0.2, my + ny * inw * 0.2, 0, 0, 0, ang);
  }
  return b.build({ receive: false });
});
const sewerSide = (v) => prefab('sewerSide' + v, () => {
  // everything along the right-hand wall (mirror it for the left)
  const b = new Builder(0.75), rng = makeRng(1200 + v * 17), X = SEW_W;
  b.cyl(0.36, 0.36, CHUNK, 0xd2743a, X - 0.55, 3.4, -CHUNK / 2, PI / 2, 0, 0, { seg: 10 });
  b.cyl(0.17, 0.17, CHUNK, 0x3fa89a, X - 0.32, 4.5, -CHUNK / 2, PI / 2, 0, 0, { seg: 8 });
  b.cyl(0.11, 0.11, CHUNK, 0x8f9bb0, X - 0.26, 2.4, -CHUNK / 2, PI / 2, 0, 0, { seg: 6 });
  for (let i = 0; i < 8; i++) {
    const z = -2.5 - i * 5;
    b.cyl(0.44, 0.44, 0.14, 0x7a4628, X - 0.55, 3.4, z, PI / 2, 0, 0, { seg: 10 }).box(0.56, 0.1, 0.16, C.iron, X - 0.3, 2.98, z).cyl(0.22, 0.22, 0.1, 0x3d6f49, X - 0.32, 4.5, z + 1.2, PI / 2, 0, 0, { seg: 8 });
  }
  for (const z of [-5, -15, -25, -35]) {   // caged lamps
    b.box(0.4, 0.12, 0.3, C.iron, X - 0.2, 6.42, z).sph(0.22, 0xffd98a, X - 0.46, 6.1, z, 1, 1.25, 1, { glow: true, seg: 8, grad: 0.9 });
    b.tor(0.27, 0.02, C.iron, X - 0.46, 6.1, z, 0, 0, 0, { seg: 8 }).tor(0.27, 0.02, C.iron, X - 0.46, 6.1, z, 0, PI / 2, 0, { seg: 8 });
  }
  for (const z of v ? [-12, -31] : [-8, -27]) {   // outfalls pouring glowing slime into the channel
    b.cyl(0.95, 0.95, 1.3, 0x8f918a, X - 0.5, 0.9, z, 0, 0, PI / 2, { seg: 14 }).cyl(0.78, 0.78, 1.32, 0x15181a, X - 0.52, 0.9, z, 0, 0, PI / 2, { seg: 12, grad: 1 });
    b.tor(0.95, 0.1, 0x777a72, X - 1.14, 0.9, z, 0, PI / 2, 0, { seg: 14 });
    b.box(0.22, 3.4, 1.0, SLIME, X - 1.27, -1.0, z, 0, 0, 0.05, { glow: true, grad: 0.5 }).box(0.26, 3.4, 0.3, 0xd6ffb0, X - 1.3, -1.0, z + 0.2, 0, 0, 0.05, { glow: true, grad: 0.6 });
    b.sph(0.9, 0xc8ff9a, X - 1.5, WATER_Y + 0.1, z, 1.1, 0.3, 1.3, { glow: true, seg: 8, grad: 0.7 }).sph(0.3, SLIME, X - 1.1, 0.22, z, 1, 0.5, 2.2, { glow: true, seg: 7, grad: 0.8 });
  }
  // old glazed tiles along the foot of the wall, cream with a teal edge, and the rats' front doors and lit windows set into them
  for (let i = 0; i < 20; i++) b.box(0.08, 1.02, 1.94, i % 3 ? 0xf0e4c4 : 0xe2d2ac, X - 0.04, 1.42, -1 - i * 2, 0, 0, 0, { grad: 0.9, sharp: true }).box(0.1, 0.2, 1.94, i % 2 ? 0x2f9a94 : 0x3fb0a4, X - 0.05, 2.06, -1 - i * 2, 0, 0, 0, { grad: 0.9, sharp: true }).box(0.1, 0.2, 1.94, i % 2 ? 0x3fb0a4 : 0x2f9a94, X - 0.05, 0.8, -1 - i * 2, 0, 0, 0, { grad: 0.9, sharp: true });
  for (const [i, z] of (v ? [-5.5, -16.5, -26] : [-3, -13, -33.5]).entries()) {
    const c = [0xe0483a, 0x3f7fd0, 0x8a5fc8][(i + v) % 3];
    b.box(0.5, 0.1, 2.3, 0x9a7048, X - 0.26, 0.66, z - 0.35).box(0.12, 0.72, 0.62, c, X - 0.1, 1.06, z).cyl(0.31, 0.31, 0.12, c, X - 0.1, 1.42, z, 0, 0, PI / 2, { seg: 12 }).tor(0.34, 0.05, 0xfff0d0, X - 0.15, 1.42, z, 0, PI / 2, 0, { arc: PI, seg: 10, tseg: 5 }).sph(0.045, 0xffd24a, X - 0.18, 1.06, z + 0.18, 1, 1, 1, { seg: 5 });
    b.cyl(0.26, 0.26, 0.1, 0xffd27a, X - 0.08, 1.4, z - 0.95, 0, 0, PI / 2, { seg: 10, glow: true, grad: 0.9 }).tor(0.27, 0.05, c, X - 0.13, 1.4, z - 0.95, 0, PI / 2, 0, { seg: 12, tseg: 5 }).box(0.12, 0.52, 0.035, c, X - 0.09, 1.4, z - 0.95).box(0.12, 0.035, 0.52, c, X - 0.09, 1.4, z - 0.95);
    b.cyl(0.12, 0.09, 0.2, 0xc8623a, X - 0.34, 0.8, z + 0.55, 0, 0, 0, { seg: 7 }).sph(0.15, 0xff7fb0, X - 0.34, 1.02, z + 0.55, 1, 0.9, 1, { seg: 6 }).sph(0.05, 0xffe27a, X - 0.47, 1.05, z + 0.55, 1, 1, 1, { seg: 5 });
  }
  const ez = v ? -21 : -18;   // a barred side tunnel with eyes in the dark
  b.box(0.2, 2.6, 2.4, 0x101314, X - 0.06, 1.7, ez, 0, 0, 0, { grad: 1 }).box(0.3, 0.3, 2.9, 0x868170, X - 0.1, 3.1, ez).box(0.3, 0.2, 2.9, 0x868170, X - 0.1, 0.35, ez);
  for (let k = 0; k < 6; k++) b.cyl(0.05, 0.05, 2.6, C.iron, X - 0.22, 1.7, ez - 1.0 + k * 0.4, 0, 0, 0, { seg: 6 });
  for (const [dy, dz] of [[1.3, -0.5], [2.2, 0.45], [0.9, 0.6]]) for (const e of [-0.09, 0.09]) b.sph(0.045, 0xffe27a, X - 0.17, dy, ez + dz + e, 1, 1, 1, { glow: true, seg: 5, grad: 1 });
  b.detail = 0.6; ratInto(b, !!v, 0.42, X - 0.55, 3.76, -10 - v * 21, -PI / 2); b.detail = 0.8;   // a rat on the pipe
  for (let i = 0; i < 7; i++) b.sph(0.5 + rng() * 0.4, i % 2 ? 0x3f6a3a : 0x4f7f3f, X - 0.1, WATER_Y + 0.3 + rng() * 1.2, -rng() * CHUNK, 0.3, 0.6, 1.4, { seg: 6 });   // moss at the waterline
  b.cyl(0.04, 0.04, 0.5, C.iron, X - 0.75, 3.4, -20.5, 0, 0, PI / 2, { seg: 6 }).tor(0.3, 0.045, C.red, X - 1.0, 3.4, -20.5, 0, PI / 2, 0, { seg: 12 });
  for (let k = 0; k < 8; k++) b.box(0.08, 0.05, 0.5, C.iron, X - 0.14, -2.4 + k * 0.45, -37);          // ladder
  for (const sz of [-0.27, 0.27]) b.box(0.05, 3.6, 0.05, C.iron, X - 0.14, -0.8, -37 + sz);
  return b.build({ receive: false });
});
const shaftMat = new THREE.MeshBasicMaterial({ color: 0xd6f0b0, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
const sewerGrate = () => prefab('sewerGrate', () => {
  // a street grating in the crown of the vault, with daylight falling through it
  const g = new THREE.Group(), b = new Builder(1), top = SEW_SPR + SEW_RISE;
  b.box(3.0, 0.5, 3.0, 0x77725f, 0, top - 0.1, 0).box(2.4, 0.1, 2.4, 0xe9f7cf, 0, top - 0.38, 0, 0, 0, 0, { glow: true, grad: 1 });
  for (let k = 0; k < 6; k++) b.box(0.1, 0.08, 2.4, C.iron, -1.0 + k * 0.4, top - 0.44, 0);
  g.add(b.build({ receive: false }));
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.6, top, 12, 6, true), shaftMat); shaft.position.y = top / 2 - 0.4; shaft.renderOrder = 2; g.add(shaft);
  return g;
});
const rubberDuck = () => prefab('duck', () => {
  const b = new Builder(0.9);
  b.sph(0.55, 0xffd23a, 0, 0.3, 0, 1, 0.8, 1.25, { seg: 12 }).sph(0.34, 0xffd23a, 0, 0.9, -0.42, 1, 1, 1, { seg: 12 }).cone(0.2, 0.3, 0xffd23a, 0, 0.55, 0.7, -0.9, 0, 0, { seg: 8 });
  b.sph(0.14, C.orange, 0, 0.84, -0.76, 1.2, 0.5, 1.2, { seg: 8 });
  for (const sx of [-1, 1]) b.sph(0.05, 0x1b1f24, sx * 0.17, 1.0, -0.68, 1, 1, 1, { seg: 6 }).sph(0.3, 0xffc21a, sx * 0.48, 0.36, 0.1, 0.4, 0.6, 1, { seg: 8 });
  return b.build({ receive: false });
});
// The sewer's lamp: a post made out of copper pipe and taps, with green glass bulbs in cages.
const pipeLamp = () => prefab('pipeLamp', () => {
  const b = new Builder(0.8), CU = 0xd2743a, CU2 = 0x9a5226, IR = 0x55626e;
  b.cyl(0.26, 0.3, 0.14, IR, 0, 0.07, 0, 0, 0, 0, { seg: 10 }).cyl(0.1, 0.1, 3.7, CU, 0, 1.9, 0, 0, 0, 0, { seg: 9 }); for (const y of [0.45, 1.5, 2.7]) b.cyl(0.15, 0.15, 0.12, CU2, 0, y, 0, 0, 0, 0, { seg: 9 });
  b.tor(0.19, 0.035, 0xd8342f, 0, 1.5, 0.22, 0, 0, 0, { seg: 12 }).box(0.36, 0.035, 0.03, 0xd8342f, 0, 1.5, 0.22).box(0.035, 0.36, 0.03, 0xd8342f, 0, 1.5, 0.22);
  b.cyl(0.085, 0.085, 1.2, CU, 0, 3.75, 0, 0, 0, PI / 2, { seg: 8 }).sph(0.14, CU2, 0, 3.75, 0, 1, 1, 1, { seg: 8 });
  for (const sx of [-1, 1]) { b.sph(0.12, CU2, sx * 0.6, 3.75, 0, 1, 1, 1, { seg: 8 }).cyl(0.07, 0.07, 0.2, CU, sx * 0.6, 3.6, 0, 0, 0, 0, { seg: 8 }).cone(0.25, 0.15, IR, sx * 0.6, 3.48, 0, 0, 0, 0, { seg: 9 }).sph(0.155, 0xffe08a, sx * 0.6, 3.27, 0, 1, 1.25, 1, { glow: true, seg: 9, grad: 0.85 }); for (const r of [0, PI / 2]) b.tor(0.19, 0.016, IR, sx * 0.6, 3.27, 0, 0, r, 0, { seg: 10, tseg: 4 }); }
  return b.build({ cast: true });
});
// The rats' washing line: every odd sock that ever went down a plughole.
const sockLine = () => strung20('sockLine', 11, (b, i, y, z) => {
  const c = [0xe0483a, 0x3fa8e8, 0xff9a3a, 0xb06ae8, 0xff7ab0, 0x5fd08a][(i * 5) % 6], W = 0xfff6e6; const Q = { sharp: true };
  b.box(0.08, 0.13, 0.27, W, 0, y - 0.1, z, 0, 0, 0, Q).box(0.075, 0.44, 0.22, c, 0, y - 0.36, z, 0, 0, 0, Q).box(0.085, 0.09, 0.23, W, 0, y - 0.3, z, 0, 0, 0, Q).box(0.085, 0.06, 0.23, W, 0, y - 0.45, z, 0, 0, 0, Q).sph(0.14, c, 0, y - 0.6, z + 0.1, 0.45, 0.8, 1.6, { seg: 7 }).sph(0.08, W, 0, y - 0.61, z + 0.27, 0.6, 1, 1, { seg: 6 });
}, undefined, [-4.05, 4.05]);
// Rat Street: along the wall on a jetty of old planks, the rats have set up house in what people throw away. It faces -x (the boards).
// 0: a giant welly with a front door, and a teapot; 1: a cheese shop in a biscuit tin, and a cuckoo clock without a cuckoo.
const ratStreet = (v) => prefab('ratStreet' + v, () => {
  const b = new Builder(0.8); b.detail = 0.65; const GL = { glow: true, grad: 0.85 };
  b.at(0, 0, 0, -PI / 2, () => {
    for (let i = 0; i < 9; i++) b.box(0.92, 0.12, 2.3, i % 2 ? 0x9a7048 : 0x85603e, -4 + i, -0.02, -0.1, 0, 0, 0); for (const x of [-4, -1.4, 1.4, 4]) b.cyl(0.12, 0.14, 3.2, 0x5f4630, x, -1.6, 0.85, 0, 0, 0, { seg: 7 }); b.box(9, 0.18, 0.14, 0x5f4630, 0, -0.16, 1.02);
    const door = (x, y, z, c, h = 0.9) => b.box(0.56, h, 0.08, c, x, y + h / 2, z).cyl(0.28, 0.28, 0.08, c, x, y + h, z, PI / 2, 0, 0, { seg: 12 }).sph(0.04, 0xffd24a, x + 0.17, y + h * 0.55, z + 0.06, 1, 1, 1, { seg: 5 }), win = (x, y, z, r = 0.2) => b.cyl(r, r, 0.08, 0xffd27a, x, y, z, PI / 2, 0, 0, { seg: 10, ...GL }).tor(r, 0.045, 0xfff0d0, x, y, z + 0.04, 0, 0, 0, { seg: 12, tseg: 5 }).box(r * 2, 0.03, 0.1, 0xfff0d0, x, y, z + 0.02).box(0.03, r * 2, 0.1, 0xfff0d0, x, y, z + 0.02);
    if (v === 0) {
      const R = 0xe0483a;   // the welly
      b.cyl(0.72, 0.66, 2.1, R, -2.4, 1.5, -0.35, 0, 0, 0, { seg: 16 }).sph(0.72, R, -2.4, 0.55, -0.2, 1, 0.85, 1.1, { seg: 14 }).sph(0.66, R, -1.65, 0.45, -0.15, 1.35, 0.72, 1.0, { seg: 14 }).box(2.3, 0.18, 1.3, 0x2f343a, -2.05, 0.12, -0.2).cyl(0.78, 0.78, 0.24, 0xf6efe2, -2.4, 2.5, -0.35, 0, 0, 0, { seg: 16 }).cone(1.0, 0.8, 0x5a8a4a, -2.4, 3.02, -0.35, 0, 0, 0, { seg: 12 }).cyl(0.12, 0.12, 0.6, 0x8a5a3c, -2.0, 3.1, -0.5, 0, 0, 0, { seg: 7 });
      door(-2.45, 0.22, 0.42, 0x2f7f88); win(-2.7, 1.75, 0.34); win(-2.1, 2.1, 0.32, 0.15); win(-1.35, 0.72, 0.42, 0.15);
      const T = 0x6fb8e8;   // the teapot
      b.sph(1.02, T, 1.9, 0.95, -0.25, 1.05, 0.92, 0.95, { seg: 18 }).add(new THREE.CylinderGeometry(1.065, 1.065, 0.26, 20, 1, true), (x, y, z) => (Math.floor((Math.atan2(z - 0.25, x - 1.9) + PI) * 3.2) % 2 ? 0xffffff : 0xff7ab0), 1.9, 1.02, -0.25, 0, 0, 0, 1, 1, 0.92).cyl(0.52, 0.6, 0.12, 0xffffff, 1.9, 1.82, -0.25, 0, 0, 0, { seg: 14 }).sph(0.5, T, 1.9, 1.86, -0.25, 1, 0.4, 1, { seg: 12 }).sph(0.14, 0xffd24a, 1.9, 2.12, -0.25, 1, 1, 1, { seg: 8 }).cyl(0.12, 0.26, 1.1, T, 3.05, 1.2, -0.25, 0, 0, -0.75, { seg: 9 }).tor(0.46, 0.1, T, 0.82, 1.0, -0.25, 0, 0, PI / 2, { arc: PI, seg: 12, tseg: 7 });
      door(1.9, 0.02, 0.68, 0xd8743a, 0.7); win(1.2, 0.7, 0.55, 0.17); win(2.6, 0.7, 0.55, 0.17); for (let i = 0; i < 3; i++) b.sph(0.13 + i * 0.05, 0xf0f6f4, 3.5 + i * 0.12, 1.85 + i * 0.36, -0.25, 1, 0.9, 1, { seg: 7 });
      ratInto(b, true, 0.62, 0.15, 0.05, 0.35, 0.1); ratInto(b, true, 0.46, -3.6, 0.05, 0.3, 0.2); b.box(0.5, 0.05, 0.3, 0x9a7048, -0.55, 0.42, 0.4).box(0.05, 0.4, 0.26, 0x7a5236, -0.75, 0.2, 0.4).box(0.05, 0.4, 0.26, 0x7a5236, -0.35, 0.2, 0.4).cyl(0.08, 0.06, 0.12, 0xffffff, -0.55, 0.51, 0.4, 0, 0, 0, { seg: 7 });
    } else {
      b.box(2.7, 1.75, 1.5, 0x3f6fc0, -2.0, 0.92, -0.35).box(2.78, 0.16, 1.58, 0xffd24a, -2.0, 0.12, -0.35).box(2.9, 0.34, 1.7, 0x2f57a0, -2.0, 1.92, -0.35).box(2.96, 0.08, 1.76, 0xffd24a, -2.0, 1.78, -0.35);   // the biscuit tin
      b.box(1.5, 0.75, 0.1, 0xffc46b, -1.7, 1.1, 0.38, 0, 0, 0, GL).box(1.7, 0.1, 0.34, 0xfff0d0, -1.7, 0.68, 0.5); door(-3.0, 0.2, 0.42, 0xd8342f, 0.8); for (let i = 0; i < 8; i++) b.box(0.24, 0.06, 0.6, i % 2 ? 0xffffff : 0xe0483a, -2.54 + i * 0.24, 1.6, 0.66, 0.4, 0, 0);
      for (let i = 0; i < 3; i++) b.cyl(0.2, 0.2, 0.2, [0xff9d3a, 0xffd98a, 0xe8622a][i], -2.2 + i * 0.5, 0.84, 0.5, 0, 0, 0, { seg: 12 }); b.box(1.9, 0.44, 0.1, 0xfff0d0, -2.0, 2.36, 0.2).prism(0.7, 0.36, 0.14, 0xff9d3a, -2.6, 2.18, 0.26); for (let i = 0; i < 4; i++) b.box(0.18, 0.2, 0.05, 0x3a2a20, -2.0 + i * 0.27, 2.36, 0.26);
      ratInto(b, true, 0.5, -1.7, 0.62, 0.1, 0); 
      b.box(1.5, 1.7, 1.1, 0x9a5a34, 1.8, 1.4, -0.3).prism(1.9, 0.95, 1.4, 0x5a8a4a, 1.8, 2.25, -0.3).box(1.66, 0.14, 1.2, 0x6e4028, 1.8, 0.56, -0.3).box(0.6, 0.5, 0.6, 0x6e4028, 1.8, 0.28, -0.3).cyl(0.52, 0.52, 0.08, 0xfffaf0, 1.8, 1.5, 0.28, PI / 2, 0, 0, { seg: 18 }).tor(0.53, 0.07, 0xffd24a, 1.8, 1.5, 0.31, 0, 0, 0, { seg: 18, tseg: 6 });   // the clock
      for (let i = 0; i < 12; i++) b.box(0.05, 0.1, 0.03, 0x3a2a20, 1.8 + Math.sin(i * PI / 6) * 0.42, 1.5 + Math.cos(i * PI / 6) * 0.42, 0.33, 0, 0, -i * PI / 6); b.box(0.05, 0.34, 0.03, 0x1b1f24, 1.8, 1.66, 0.35).box(0.05, 0.24, 0.03, 0x1b1f24, 1.89, 1.45, 0.35, 0, 0, 1.0); b.box(0.42, 0.36, 0.08, 0xffc46b, 1.8, 2.48, 0.4, 0, 0, 0, GL); ratInto(b, false, 0.42, 1.8, 2.3, 0.45, 0);
      for (const sx of [-1, 1]) b.cyl(0.015, 0.015, 0.7, 0xffd24a, 1.8 + sx * 0.3, 0.6, 0.34, 0, 0, 0, { seg: 4 }).cone(0.1, 0.26, 0x8a5a34, 1.8 + sx * 0.3, 0.2 + (sx > 0 ? 0.1 : 0), 0.34, PI, 0, 0, { seg: 7 });
      ratInto(b, true, 0.55, 0.1, 0.05, 0.4, -0.2); ratInto(b, true, 0.48, 3.4, 0.05, 0.4, 0.3);
    }
  });
  return b.build({ receive: false });
});
const SEWER_SIGNS = ['MIND THE RATS', 'NO SWIMMING', 'RAT STREET', 'TO THE SEASIDE'];

// ---------- space pier ----------
const MOON = 0xbdb9d2, MOON_D = 0x9a96b2, MOON_DD = 0x7a7694;
// Space Pier's lamp: a white mast with a little ringed planet glowing on top, and two moons on its arms.
const planetLamp = () => prefab('planetLamp', () => {
  const b = new Builder(0.85), W = 0xeef0ff, V = 0x7a6ff0; b.detail = 0.75;
  b.cyl(0.24, 0.32, 0.2, V, 0, 0.1, 0, 0, 0, 0, { seg: 10 }).cyl(0.06, 0.15, 3.5, W, 0, 1.95, 0, 0, 0, 0, { seg: 9 }); for (const y of [0.5, 0.66, 2.6]) b.tor(0.17 - y * 0.02, 0.04, 0x58e6ff, 0, y, 0, PI / 2, 0, 0, { seg: 12, tseg: 5, glow: true });
  b.sph(0.36, 0xffa24a, 0, 4.02, 0, 1, 1, 1, { seg: 14, glow: true, grad: 0.7 }).tor(0.56, 0.05, 0xff8fe0, 0, 4.02, 0, PI / 2 - 0.35, 0.3, 0, { seg: 22, tseg: 5, glow: true }).tor(0.3, 0.05, 0xffd08a, 0, 4.1, 0, PI / 2, 0, 0, { seg: 16, tseg: 5, glow: true });
  for (const sx of [-1, 1]) b.tor(0.3, 0.035, W, sx * 0.3, 3.3, 0, 0, 0, PI, { arc: PI, seg: 9, tseg: 6 }).sph(0.16, sx > 0 ? 0x7dffd0 : 0x7fc8ff, sx * 0.6, 3.46, 0, 1, 1, 1, { seg: 10, glow: true, grad: 0.75 }).cyl(0.1, 0.07, 0.08, V, sx * 0.6, 3.3, 0, 0, 0, 0, { seg: 8 });
  return b.build({ cast: true });
});
// Stars, moons and little planets on a string.
const starString20 = () => strung20('starString20', 13, (b, i, y, z) => {
  const c = [0xffe27a, 0x7fd8ff, 0xff8fe0, 0x7dffd0][i % 4], G = { glow: true, grad: 0.75, seg: 8 };
  if (i % 3 === 0) for (const r of [0, PI / 2]) b.add(new THREE.OctahedronGeometry(0.2), c, 0, y - 0.24, z, r, 0, 0, 0.4, 1.3, 0.55, G); else if (i % 3 === 1) b.sph(0.17, c, 0, y - 0.24, z, 1, 1, 1, G).tor(0.27, 0.03, 0xffffff, 0, y - 0.24, z, PI / 2 - 0.3, 0, 0, { seg: 14, tseg: 4, glow: true }); else b.tor(0.17, 0.06, c, 0, y - 0.24, z, 0, PI / 2, 0.6, { arc: PI * 1.2, seg: 10, tseg: 5, glow: true });
}, 0x8a80d8);
const moonGround = () => prefab('moonGround', () => {
  // moon dust raked into soft ridges, craters with bright rims (a few of them glow), and landing lights along the edge
  const b = new Builder(0.85), rng = makeRng(990), X = DECK_HALF;
  b.box(46, 3.6, CHUNK, MOON, X + 23, -1.82, -CHUNK / 2);
  for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) b.box(0.05, 0.9, 3.85, k % 2 ? 0x5b6770 : 0x6c7983, X - 0.01, -0.6 - k * 0.95, -2 - i * 4 + (k % 2) * 2 - 1, 0, 0, 0, { grad: 0.9 });
  for (let i = 0; i < 20; i++) b.box(0.5, 0.22, 1.9, i % 2 ? 0x8a84c4 : 0x9c96d4, X + 0.24, 0.03, -1 - i * 2); for (let i = 0; i < 10; i++) b.sph(0.13, i % 2 ? 0x58e6ff : 0xff7ad9, X + 0.24, 0.17, -2 - i * 4, 1, 0.7, 1, { glow: true, seg: 7, grad: 0.9 });
  for (let i = 0; i < 16; i++) { const x = X + 2.6 + rng() * 19, z = -rng() * CHUNK; b.sph(1, i % 2 ? 0xd2cdec : MOON_D, x, -0.1, z, 1.8 + rng() * 2.4, 0.24 + rng() * 0.3, 1.0 + rng() * 1.6, { seg: 9 }); }
  for (let i = 0; i < 11; i++) {   // craters
    const x = X + 2.0 + (i < 4 ? rng() * 3 : rng() * 20), z = -2 - i * 3.5 - rng() * 1.5, q = 0.7 + rng() * 1.0, lit = i % 4 === 1;
    b.tor(q, q * 0.24, 0xd8d3f0, x, 0.03, z, PI / 2, 0, 0, { seg: 16, tseg: 6 }).cyl(q * 0.88, q * 0.7, 0.05, lit ? 0x6a5ff0 : MOON_DD, x, 0.09, z, 0, 0, 0, { seg: 14, glow: lit, grad: 1 }); if (lit) for (let k = 0; k < 3; k++) gemPrismInto(b, x + (k - 1) * q * 0.3, 0.05, z, 0.9 + (k % 2) * 0.6, 0.16, [0x58e6ff, 0xff7ad9, 0xb99bff][k], 0.15, (1 - k) * 0.35);
  }
  for (let i = 0; i < 12; i++) b.add(new THREE.DodecahedronGeometry(1), i % 2 ? MOON_D : MOON_DD, X + 1.8 + rng() * 22, 0.1, -rng() * CHUNK, rng() * 3, rng() * 3, 0, 0.25 + rng() * 0.45, 0.2 + rng() * 0.3, 0.25 + rng() * 0.45);
  for (let i = 0; i < 12; i++) b.sph(0.13, MOON_DD, X + 1.5 + (i % 2) * 0.35, 0.02, -1.5 - i * 3.1, 0.8, 0.2, 1.4, { seg: 5 });      // moon-boot prints
  return b.build();
});
const moonHills = (v) => prefab('moonHills' + v, () => {
  const b = new Builder(0.78), rng = makeRng(1010 + v);
  for (let i = 0; i < 8; i++) { const x = 29 + rng() * 15, z = -rng() * CHUNK, sx = 8 + rng() * 6, sy = 3 + rng() * 5 + (x - 29) * 0.3, sz = 7 + rng() * 6; b.sph(1, i % 2 ? MOON : MOON_D, x, 0, z, sx, sy, sz, { seg: 12 }); for (let k = 0; k < 2; k++) { const u = 0.5 + k * 0.42, w = (k - 0.5) * 0.7, n = [-Math.cos(u) * Math.cos(w), Math.sin(u), Math.sin(w) * Math.cos(u)], q = 1.0 + rng() * 0.7; b.tor(q, q * 0.2, 0xd8d3f0, x + n[0] * sx, n[1] * sy, z + n[2] * sz, PI / 2, 0, 0.6 + u * 0.3, { seg: 12, tseg: 5 }).sph(q * 0.86, MOON_DD, x + n[0] * sx, n[1] * sy, z + n[2] * sz, 1, 0.24, 1, { seg: 8 }); } }
  for (let i = 0; i < 3; i++) { const x = 40 + rng() * 9, z = -6 - i * 13 - rng() * 5, h = 11 + rng() * 9; b.cone(4 + rng() * 3, h, MOON_DD, x, 5, z, 0, rng() * 3, 0, { seg: 6 }); gemPrismInto(b, x - 3, 2, z + 2, 7, 0.9, [0x58e6ff, 0xb99bff, 0xff7ad9][i], 0.1, 0.25); }
  return b.build({ receive: false });
});
const habDome = () => prefab('habDome', () => {
  // a greenhouse under glass: you can see the giant space carrots and sunflowers growing inside
  const b = new Builder(0.85);
  b.cyl(3.3, 3.6, 0.7, 0xe6e8fb, 0, 0.35, 0, 0, 0, 0, { seg: 20 }).cyl(3.38, 3.38, 0.12, 0x7a5ff0, 0, 0.7, 0, 0, 0, 0, { seg: 20 }).cyl(3.0, 3.0, 0.1, 0x6a4a3a, 0, 0.76, 0, 0, 0, 0, { seg: 18 });
  const back = new THREE.SphereGeometry(3.05, 20, 8, 0, PI * 2, 0, PI / 2).scale(-1, 0.95, 1); b.add(back, (x, y, z, i) => [0x3f8fc0, 0x4a9fd0][Math.floor(i / 3) % 2], 0, 0.72, 0, 0, 0, 0, 1, 1, 1, { grad: 0.7 });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.6 + (i % 3) * 0.75, x = Math.cos(a) * q, z = Math.sin(a) * q, h = 1.0 + (i % 4) * 0.35; if (i % 3 === 0) { b.cyl(0.05, 0.05, h, 0x4fae5a, x, 0.8 + h / 2, z).cyl(0.34, 0.34, 0.08, 0xffb02e, x - 0.05, 0.85 + h, z, 0, 0, PI / 2 - 0.3, { seg: 10 }).cyl(0.18, 0.18, 0.12, 0x6b3a22, x - 0.07, 0.86 + h, z, 0, 0, PI / 2 - 0.3, { seg: 9 }); } else if (i % 3 === 1) { b.cone(0.3, 0.7, 0xff8a3c, x, 0.95, z, PI, 0, 0, { seg: 9 }).sph(0.3, 0xff8a3c, x, 1.28, z, 1, 0.5, 1, { seg: 9 }); for (let k = -1; k < 2; k++) b.cone(0.1, 0.8, 0x5fc85a, x, 1.7, z + k * 0.13, k * 0.4, 0, 0, { seg: 5 }); } else for (let k = 0; k < 3; k++) b.sph(0.36 - k * 0.07, k % 2 ? 0x6fd86a : 0x4fae5a, x, 1.0 + k * 0.36, z, 1, 0.8, 1, { seg: 8 }); }
  for (let a = 0; a < 4; a++) b.tor(3.08, 0.07, 0xffffff, 0, 0.74, 0, 0, a * PI / 4, 0, { arc: PI, seg: 20, tseg: 5 }); b.tor(2.42, 0.06, 0xffffff, 0, 2.6, 0, PI / 2, 0, 0, { seg: 24, tseg: 5 }).cyl(0.5, 0.6, 0.24, 0xffffff, 0, 3.72, 0, 0, 0, 0, { seg: 12 });
  for (let a = 0; a < 12; a++) b.box(0.46, 0.24, 0.06, 0xffe27a, Math.sin(a * 0.5236) * 3.5, 0.36, Math.cos(a * 0.5236) * 3.5, 0, a * 0.5236, 0, { glow: true, grad: 1 });
  b.cyl(0.95, 0.95, 1.8, 0xe6e8fb, -3.5, 1.0, 0, 0, 0, PI / 2, { seg: 14 }).cyl(0.72, 0.72, 0.1, 0x7ff0ff, -4.4, 1.0, 0, 0, 0, PI / 2, { seg: 14, glow: true, grad: 0.8 }).tor(0.8, 0.12, 0x7a5ff0, -4.42, 1.0, 0, 0, PI / 2, 0, { seg: 16 });   // airlock facing the pier
  b.cyl(0.04, 0.04, 1.2, C.steel, 0, 4.4, 0).sph(0.16, 0xff5a8a, 0, 5.05, 0, 1, 1, 1, { glow: true, seg: 7, grad: 1 });
  return b.build({ cast: true });
});
// The Flying Saucer Cafe: a big parked UFO with a ring of portholes, a ramp, a sign, and aliens queueing for chips. The front faces -x (the pier).
const saucerCafe = () => prefab('saucerCafe', () => {
  const b = new Builder(0.84), W = 0xdfe2fa, V = 0x7a5ff0;
  for (let a = 0; a < 3; a++) { const an = a * 2.094 + PI / 3; b.cyl(0.14, 0.18, 2.2, 0x8a96b3, Math.cos(an) * 2.3, 1.0, Math.sin(an) * 2.3, 0, 0, 0, { seg: 7 }).cyl(0.42, 0.5, 0.18, V, Math.cos(an) * 2.3, 0.09, Math.sin(an) * 2.3, 0, 0, 0, { seg: 10 }); }
  const prof = [[0.01, 1.35], [1.8, 1.4], [3.3, 1.9], [4.2, 2.35], [4.15, 2.55], [3.2, 2.95], [2.1, 3.3], [1.9, 3.35]].map((q) => new THREE.Vector2(q[0], q[1])); b.add(new THREE.LatheGeometry(prof, 28), (x, y) => (y > 2.3 && y < 2.62 ? V : y > 3.0 ? 0xc6caf0 : W), 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 0.8 });
  b.sph(1.95, 0x3fc8e8, 0, 3.25, 0, 1, 0.8, 1, { seg: 18, glow: true, grad: 0.55 }).tor(1.98, 0.13, 0xffffff, 0, 3.34, 0, PI / 2, 0, 0, { seg: 26, tseg: 6 }).tor(1.3, 0.05, 0xffffff, 0, 4.35, 0, PI / 2, 0, 0, { seg: 20, tseg: 5 });
  for (let a = 0; a < 14; a++) b.sph(0.21, [0xffe27a, 0xff7ad9, 0x7dffd0][a % 3], Math.cos(a * 0.4488) * 4.2, 2.45, Math.sin(a * 0.4488) * 4.2, 1, 0.8, 1, { seg: 8, glow: true, grad: 0.85 });
  for (let i = 0; i < 7; i++) b.box(0.44, 0.1, 1.7, i % 2 ? 0x9c96d4 : 0xffffff, -2.6 - i * 0.4, 1.45 - i * 0.21, 0, 0, 0, 0.45); b.box(0.12, 1.4, 1.4, 0xffc46b, -2.55, 2.1, 0, 0, 0, -0.5, { glow: true, grad: 0.8 });
  alienInto(b, -5.9, 0, 0.3, -PI / 2, 1.35, true); alienInto(b, -5.3, 0, 1.7, -PI / 2 + 0.4, 1.1, false); alienInto(b, -5.6, 0, -1.4, -PI / 2 - 0.3, 1.0, false); b.cone(0.13, 0.4, 0xffffff, -6.3, 0.75, 1.55, PI, 0, 0.2, { seg: 7 }); for (let i = 0; i < 4; i++) b.box(0.04, 0.24, 0.04, 0xffc43a, -6.3 + (i - 1.5) * 0.05, 1.02, 1.55 + (i % 2) * 0.05, 0, 0, (i - 1.5) * 0.12);
  b.cyl(0.05, 0.05, 1.2, 0xffffff, 0, 5.3, 0); const g = new THREE.Group(); g.add(b.build({ cast: true, material: MAT.double }));
  const s = signMesh('SPACE CHIPS', 3.6, 0.8, '#2a1a6a', '#7dffd0', '#ff7ad9'); s.position.set(-0.12, 5.7, 0); s.rotation.y = -PI / 2 + 0.55; g.add(s);
  return g;
});
const bigRocket = (v) => prefab('bigRocket' + v, () => {
  // a fat storybook rocket on its pad, with big round windows, four fins and steam curling from underneath
  const b = new Builder(0.85), col = v ? 0x3f7ff0 : 0xff4f6a, W = 0xf6f3ff;
  b.cyl(3.4, 3.8, 0.5, 0x6a669a, 0, 0.25, 0, 0, 0, 0, { seg: 10 }); for (let i = 0; i < 10; i++) b.box(0.9, 0.06, 0.4, i % 2 ? 0xffb02e : 0x2c2a4a, Math.cos(i * 0.628) * 2.9, 0.52, Math.sin(i * 0.628) * 2.9, 0, PI / 2 - i * 0.628, 0);
  const prof = [[0.85, 1.7], [1.45, 2.5], [1.8, 3.8], [1.75, 5.4], [1.4, 7.1], [0.85, 8.8], [0.3, 10.0], [0.02, 10.5]].map((q) => new THREE.Vector2(q[0], q[1])); b.add(new THREE.LatheGeometry(prof, 24), (x, y) => (y > 8 ? col : y > 7.75 ? 0xffd24a : y < 2.6 ? col : Math.abs(y - 3.3) < 0.14 ? 0xffd24a : W), 0, 0, 0, 0, 0, 0, 1, 1, 1, { grad: 0.86 });
  b.sph(0.22, 0xffe27a, 0, 10.6, 0, 1, 1, 1, { seg: 8, glow: true }).cyl(0.7, 1.0, 0.7, 0x4a4668, 0, 1.4, 0, 0, 0, 0, { seg: 14 });
  for (let a = 0; a < 4; a++) b.at(0, 0, 0, a * PI / 2 + PI / 4, () => { const q = new THREE.Shape(); q.moveTo(1.3, 4.6); q.quadraticCurveTo(2.8, 3.8, 3.0, 0.5); q.lineTo(2.4, 0.5); q.quadraticCurveTo(2.0, 2.0, 1.1, 2.2); q.closePath(); b.add(new THREE.ExtrudeGeometry(q, { depth: 0.3, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.15), col, 0, 0, 0, 0, 0, 0); });
  for (const [y, q, rr] of [[6.5, 1.5, 0.42], [5.0, 1.78, 0.6]]) b.at(0, 0, 0, PI / 2, () => b.cyl(rr, rr, 0.16, 0x7ff0ff, 0, y, q - 0.02, PI / 2 - (y > 6 ? 0.2 : 0), 0, 0, { seg: 16, glow: true, grad: 0.8 }).tor(rr, 0.11, 0xffd24a, 0, y, q + 0.05, y > 6 ? -0.2 : 0, 0, 0, { seg: 20, tseg: 7 })); b.at(0, 0, 0, PI / 2, () => { b.sph(0.34, 0x7be07a, 0, 4.92, 1.78, 1.1, 0.9, 0.4, { seg: 11 }); palFaceInto(b, 0, 5.0, 1.92, 1.15, 0.13); });
  for (const [x, z, q] of [[1.6, 1.4, 0.8], [-1.6, 1.2, 0.7], [1.2, -1.7, 0.75], [-1.5, -1.4, 0.85], [2.6, 0, 0.6], [-2.7, 0.1, 0.55]]) b.sph(q, 0xe6e2ff, x, 0.75, z, 1.2, 0.75, 1.1, { seg: 9 });
  // launch tower
  for (const [x, z] of [[2.9, -0.6], [2.9, 0.6], [3.9, -0.6], [3.9, 0.6]]) b.box(0.14, 8.6, 0.14, 0xff8a4a, x, 4.8, z);
  for (let k = 0; k < 5; k++) b.box(1.1, 0.12, 1.3, 0xd9662a, 3.4, 1.3 + k * 1.9, 0).box(1.7, 0.09, 0.09, 0xff8a4a, 3.4, 2.2 + k * 1.9, 0.6, 0, 0, 1.0).box(1.7, 0.09, 0.09, 0xff8a4a, 3.4, 2.2 + k * 1.9, -0.6, 0, 0, -1.0);
  b.box(1.7, 0.16, 0.6, 0xd9dcf4, 2.3, 6.6, 0).sph(0.2, 0xff5a5a, 3.4, 9.4, 0, 1, 1, 1, { glow: true, seg: 7, grad: 1 });
  return b.build({ cast: true, material: MAT.double });
});
const radar = () => prefab('radar', () => {
  // a great listening dish on a lattice stand
  const b = new Builder(0.85), V = 0x7a5ff0, T = 0.85, dy = 3.9, dz = 0.2;
  b.cyl(1.2, 1.4, 0.4, 0x6a669a, 0, 0.2, 0, 0, 0, 0, { seg: 10 }); for (let a = 0; a < 4; a++) { const an = a * PI / 2 + PI / 4; b.cyl(0.09, 0.11, 3.2, 0xe6e8fb, Math.cos(an) * 0.55, 1.9, Math.sin(an) * 0.55, -Math.sin(an) * 0.16, 0, Math.cos(an) * 0.16, { seg: 6 }); } for (const y of [1.1, 2.1]) b.tor(0.72 - y * 0.12, 0.06, V, 0, y, 0, PI / 2, 0, 0, { seg: 12, tseg: 5 }); b.sph(0.45, V, 0, 3.5, 0, 1, 1, 1, { seg: 11 });
  const prof = [[0, 0], [0.7, 0.1], [1.35, 0.38], [1.9, 0.85], [2.1, 1.15]].map((q) => new THREE.Vector2(q[0], q[1])); b.add(new THREE.LatheGeometry(prof, 24), (x, y, z, i) => 0xf0f2ff, 0, dy, dz, T, 0, 0);
  const at = (h) => [0, dy + Math.cos(T) * h, dz + Math.sin(T) * h]; b.tor(2.1, 0.09, V, ...at(1.14), T + PI / 2, 0, 0, { seg: 28, tseg: 6 }).tor(1.3, 0.035, 0xb0a8f8, ...at(0.4), T + PI / 2, 0, 0, { seg: 24, tseg: 5 }).cyl(0.06, 0.06, 1.7, V, ...at(0.85), T, 0, 0, { seg: 6 }).sph(0.27, 0xff5a8a, ...at(1.8), 1, 1, 1, { glow: true, seg: 9, grad: 0.85 });
  return b.build({ cast: true, material: MAT.double });
});
const alienGroup = (v) => prefab('aliens' + v, () => {
  const b = new Builder(0.85);
  alienInto(b, 0, 0, 0, 0, 1.25); alienInto(b, 1.3, 0, -0.4, -0.4, 1.0, v === 0); if (v) alienInto(b, -1.2, 0, 0.3, 0.5, 0.8);
  b.cyl(0.035, 0.035, 2.6, C.steel, v ? 2.3 : -1.4, 1.3, -0.6).box(1.0, 0.6, 0.03, v ? 0xff7ad9 : 0x58e6ff, v ? 2.82 : -0.88, 2.25, -0.6).add(new THREE.OctahedronGeometry(0.16), 0xffe27a, v ? 2.82 : -0.88, 2.25, -0.58, 0, 0, 0, 1, 1, 0.2, { glow: true, grad: 1 });
  return b.build({ cast: true });
});
const asteroidFloat = (v) => prefab('astf' + v, () => {
  const b = new Builder(0.6), rng = makeRng(1100 + v * 5), cols = [0x7c7896, 0x8f8aa8, 0x6a6684];
  for (let i = 0; i < 3 + v; i++) b.add(new THREE.DodecahedronGeometry(1, i === 0 ? 1 : 0), cols[i % 3], i ? (rng() - 0.5) * 3 : 0, i ? (rng() - 0.5) * 1.6 : 0, i ? (rng() - 0.5) * 3 : 0, rng() * 3, rng() * 3, 0, i ? 0.5 + rng() * 0.6 : 1.5, i ? 0.4 + rng() * 0.5 : 1.15, i ? 0.5 + rng() * 0.6 : 1.4);
  for (let i = 0; i < 3; i++) { const a = rng() * 6.28; b.cyl(0.3, 0.24, 0.06, 0x56526e, Math.cos(a) * 0.9, 0.95 - i * 0.2, Math.sin(a) * 0.9, Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7, { seg: 8 }); }
  crystalInto(b, 0.3, 0.9, 0.2, 0.5, [0x58e6ff, 0xff7ad9, 0xb99bff][v % 3], 0.4, 1); crystalInto(b, -0.6, 0.6, -0.3, 0.38, 0x58e6ff, -0.6, 2);
  return b.build({ receive: false });
});

// ---------- the Glass Tunnel (under the sea) ----------
// The road dives 26 m under the sea (a hill turned upside down; see HILLS in config.js) inside a tube of glass, and
// everything here is set out relative to the road, so the sea bed, the weed and the fish all go down with it.
const TUBE_R = 5.6, TUBE_Y = 1.2, BED_Y = -5.5;
const GLASS = new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
const SHINE = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
const SHAFT = new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
const SHAFT_GEO = new THREE.PlaneGeometry(4.5, 26, 1, 6);
// rippling light on the tunnel floor, once the road is under the water
const CAUSTIC_U = { uT: { value: 0 } };
const CAUSTIC = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: CAUSTIC_U,
  vertexShader: `varying vec3 vW; ${BEND_GLSL} void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * bendWorld(w); }`,
  fragmentShader: `varying vec3 vW; uniform float uT; ${BEND_GLSL}
    void main(){ float sl = uHill.y - vW.z, k = smoothstep(4.0, 9.0, -hillAt(sl));
      vec2 p = vec2(vW.x, sl) * 0.9;
      float a = sin(p.x * 1.9 + sin(p.y * 1.3 + uT * 0.9) * 1.6 + uT * 0.6), b = sin(p.y * 2.3 + sin(p.x * 1.7 - uT * 0.7) * 1.7 - uT * 0.5);
      gl_FragColor = vec4(vec3(0.7, 1.0, 1.0) * pow(max(0.0, 1.0 - abs(a + b) * 0.9), 3.0) * 0.14 * k, 1.0);
      #include <colorspace_fragment>
    }`,
});
const CAUSTIC_GEO = new THREE.PlaneGeometry(DECK_HALF * 2, CHUNK, 1, 20); CAUSTIC_GEO.rotateX(-PI / 2); CAUSTIC_GEO.translate(0, 0.04, -CHUNK / 2);
// the height of the sea bed (the same in every chunk, so that the chunks join up)
const bedH = (x, z) => Math.sin(x * 0.11) * 0.7 + Math.sin(z * PI / 10 + x * 0.07) * 0.35 + Math.max(0, Math.abs(x) - 30) * 0.06;

const glassTube = () => prefab('glasstube', () => {
  const g = new THREE.Group(), a0 = Math.acos(TUBE_Y / TUBE_R), tilt = Math.asin(TUBE_Y / TUBE_R);
  const gl = new Builder(1);
  gl.add(new THREE.CylinderGeometry(TUBE_R, TUBE_R, CHUNK, 28, 10, true, a0, PI * 2 - a0 * 2), 0xffffff, 0, TUBE_Y, -CHUNK / 2, PI / 2, 0, 0);
  const glass = gl.build({ receive: false, material: GLASS }); glass.renderOrder = 4; g.add(glass);
  const sh = new Builder(1);
  for (const [a, w] of [[0.55, 0.42], [0.82, 0.12], [-1.05, 0.22]]) sh.add(new THREE.CylinderGeometry(TUBE_R - 0.03, TUBE_R - 0.03, CHUNK, 2, 10, true, PI + a, w / TUBE_R), 0xffffff, 0, TUBE_Y, -CHUNK / 2, PI / 2, 0, 0);
  const shine = sh.build({ receive: false, material: SHINE }); shine.renderOrder = 4; g.add(shine);
  const b = new Builder(0.85), RIB = 0xfff6e8, RIB_D = 0x1f8f9c, CO = RDSEA.coral;
  for (let i = 0; i < 5; i++) {
    const z = -4 - i * 8;
    // a rib: cream and coral stripes like a stick of rock, a brass porthole ring either side, and a jellyfish lantern hanging from the top
    const A = PI + tilt * 2, n = 14;
    for (let k = 0; k < n; k++) b.tor(TUBE_R, k % 2 ? 0.17 : 0.2, k % 2 ? RIB : i % 2 ? CO : RIB_D, 0, TUBE_Y, z, 0, 0, -tilt + (A * k) / n, { arc: A / n + 0.004, seg: 2, tseg: 5 });
    const y = TUBE_Y + TUBE_R - 0.5, c = i % 2 ? 0xffb3e0 : 0xb9f5ff;
    b.cyl(0.03, 0.03, 0.3, RIB, 0, y + 0.25, z, 0, 0, 0, { seg: 5 }).dome(0.36, c, 0, y - 0.1, z, 0, 0, 0, 1, 0.95, 1, { glow: true, seg: 9, grad: 0.8 });
    for (let k = 0; k < 7; k++) { const a = k * 0.9; b.sph(0.085, 0xffffff, Math.cos(a) * 0.32, y - 0.12, z + Math.sin(a) * 0.32, 1, 1, 1, { glow: true, seg: 4, grad: 1 }); if (k % 2) b.cyl(0.035, 0.012, 0.42, c, Math.cos(a) * 0.2, y - 0.34, z + Math.sin(a) * 0.2, 0, 0, 0, { glow: true, seg: 5, grad: 0.7 }); }
    for (const sx of [-1, 1]) b.cyl(0.44, 0.44, 0.7, 0xf2b13a, sx * 5.2, 0.4, z, PI / 2, 0, 0, { seg: 12 }).cyl(0.3, 0.3, 0.74, 0x9ff3ff, sx * 5.2, 0.4, z, PI / 2, 0, 0, { seg: 10, sharp: true, glow: true, grad: 1 });
  }
  for (const sx of [-1, 1]) {
    b.box(0.5, 0.5, CHUNK, RIB_D, sx * 5.2, 0.25, -CHUNK / 2).box(0.6, 0.1, CHUNK, RIB, sx * 5.18, 0.53, -CHUNK / 2).box(0.08, 0.1, CHUNK, 0x7fe8dc, sx * 4.93, 0.36, -CHUNK / 2);
    // along the wall: scallop shells, starfish and bobbly corals growing where the damp gets in
    for (let i = 0; i < 20; i++) {
      const z = -1 - i * 2, k = (i * 7 + (sx > 0 ? 3 : 0)) % 5; if ((i + 1) % 4 === 2) continue;
      if (k < 2) { b.cyl(0.3, 0.3, 0.1, k ? 0xffc2d8 : 0xffe2b0, sx * 5.0, 0.66, z, PI / 2, 0, 0, { seg: 9, sharp: true }); for (let r = -2; r <= 2; r++) b.box(0.035, 0.5, 0.13, k ? RDSEA.coral : RDSEA.peach, sx * 5.0 + r * 0.075, 0.7, z, 0, 0, r * -0.24, { sharp: true }); }
      else if (k === 2) b.sph(0.18, RDSEA.violet, sx * 5.05, 0.62, z, 1.1, 0.9, 1.3, { seg: 8 }).sph(0.13, RDSEA.violetL, sx * 5.0, 0.68, z + 0.26, 1, 0.9, 1, { seg: 7 });
      else if (k === 3) for (let j = 0; j < 4; j++) b.cap(0.055, 0.22 + (j % 2) * 0.14, j % 2 ? 0xff9f5a : 0xffc46a, sx * (4.98 + (j % 2) * 0.12), 0.72, z - 0.2 + j * 0.13, 0, 0, (j - 1.5) * 0.18, { seg: 4 });
    }
  }
  b.box(0.22, 0.22, CHUNK, RIB, 0, TUBE_Y + TUBE_R, -CHUNK / 2);
  // the cradle the tunnel rests in, and its feet on the sea bed
  b.box(11.6, 0.9, CHUNK, 0x55707c, 0, -0.76, -CHUNK / 2);
  for (const z of [-6, -20, -34]) for (const sx of [-1, 1]) b.box(1.0, 4.4, 1.6, 0x4a626e, sx * 4.4, -3.4, z).box(1.9, 0.5, 2.5, 0x3f5560, sx * 4.4, BED_Y + 0.1, z);
  g.add(b.build({ receive: false, material: MAT.double }));
  g.add(new THREE.Mesh(CAUSTIC_GEO, CAUSTIC));
  return g;
});

function coralInto(b, x, y, z, kind, s = 1, ci = 0) {
  const cols = [0xff7fa8, 0xff9a4a, 0xb07ae0, 0xffd23f, 0xff5f7a], c = cols[ci % 5], c2 = cols[(ci + 2) % 5];
  if (kind === 0) {          // branching coral
    for (let i = 0; i < 7; i++) {
      const rz = (i - 3) * 0.3, rx = Math.sin(i * 2.3) * 0.45, len = (1.0 + (i % 3) * 0.35) * s;
      b.cap(0.11 * s, len, c, x - Math.sin(rz) * len / 2, y + Math.cos(rz) * len / 2, z + Math.sin(rx) * len / 2, rx, 0, rz, { seg: 6 });
      b.sph(0.15 * s, 0xffe6f0, x - Math.sin(rz) * len, y + Math.cos(rz) * len, z + Math.sin(rx) * len, 1, 1, 1, { seg: 6 });
    }
  } else if (kind === 1) {   // brain coral
    b.add(new THREE.SphereGeometry(1, 14, 10), (X, Y, Z) => (Math.sin(X * 7) + Math.sin(Z * 7 + Y * 5) > 0.3 ? c : c2), x, y + 0.3 * s, z, 0, 0, 0, s * 1.1, s * 0.75, s);
  } else if (kind === 2) {   // tube sponges
    for (let i = 0; i < 5; i++) { const a = i * 1.26, h = (0.8 + (i % 3) * 0.45) * s, r = 0.22 * s, px = x + Math.cos(a) * 0.4 * s, pz = z + Math.sin(a) * 0.4 * s; b.cyl(r, r * 0.7, h, i % 2 ? c : c2, px, y + h / 2, pz, 0, 0, 0, { seg: 8 }).cyl(r * 0.72, r * 0.72, 0.03, 0x3a2440, px, y + h + 0.01, pz, 0, 0, 0, { seg: 8 }); }
  } else if (kind === 3) {   // a sea fan
    b.cyl(0.07 * s, 0.1 * s, 0.7 * s, 0x7a3a5a, x, y + 0.35 * s, z, 0, 0, 0, { seg: 5 });
    b.cyl(1.15 * s, 1.15 * s, 0.05, c, x, y + 1.6 * s, z, PI / 2, 0, 0, { seg: 9 });
    for (let i = -2; i <= 2; i++) b.box(0.05 * s, 2.1 * s, 0.07, c2, x + Math.sin(i * 0.4) * 0.5 * s, y + 1.55 * s, z, 0, 0, -i * 0.4);
  } else {                   // an anemone
    b.cyl(0.4 * s, 0.5 * s, 0.5 * s, c2, x, y + 0.25 * s, z, 0, 0, 0, { seg: 9 });
    for (let i = 0; i < 10; i++) { const a = i * 0.628; b.cap(0.06 * s, 0.6 * s, c, x + Math.cos(a) * 0.38 * s, y + 0.75 * s, z + Math.sin(a) * 0.38 * s, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5, { seg: 5 }); b.sph(0.08 * s, 0xffffff, x + Math.cos(a) * 0.54 * s, y + 1.02 * s, z + Math.sin(a) * 0.54 * s, 1, 1, 1, { seg: 5 }); }
  }
}
// the sand, with rocks, starfish, shells, sea grass and coral scattered over it (well clear of the tunnel)
const seaBed = (v) => prefab('seabed' + v, () => {
  const b = new Builder(0.9), rng = makeRng(1500 + v * 7);
  const geo = new THREE.PlaneGeometry(180, CHUNK, 40, 10); geo.rotateX(-PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, bedH(p.getX(i), p.getZ(i)));
  b.add(geo, (x, y, z) => (Math.sin(x * 0.9 + Math.sin(z * 0.5) * 2) > 0.62 ? 0xd3c08f : y > BED_Y + 0.45 ? 0xecdcb2 : 0xdccb9c), 0, BED_Y, -CHUNK / 2);
  const at = (x, z) => BED_Y + bedH(x, z + CHUNK / 2);
  for (let i = 0; i < 7; i++) { const x = (i % 2 ? 1 : -1) * (8 + rng() * 34), z = -rng() * CHUNK; boulderInto(b, x, at(x, z) - 0.3, z, 0.7 + rng() * 1.3, i + v, false); }
  for (let i = 0; i < 6; i++) { const x = (i % 2 ? -1 : 1) * (7.5 + rng() * 18), z = -rng() * CHUNK; b.cyl(0.42, 0.42, 0.1, [0xff8a3c, 0xff5f7a, 0xb07ae0][i % 3], x, at(x, z) + 0.06, z, 0, rng() * 3, 0, { seg: 5 }); }
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (7 + rng() * 30), z = -rng() * CHUNK, y = at(x, z); for (let k = 0; k < 4; k++) b.cone(0.09, 0.9 + rng() * 0.8, k % 2 ? 0x3fa85a : 0x2f8f4a, x + (rng() - 0.5) * 0.7, y + 0.4, z + (rng() - 0.5) * 0.7, (rng() - 0.5) * 0.4, 0, (rng() - 0.5) * 0.4, { seg: 4 }); }
  for (let i = 0; i < 6; i++) { const x = (i % 2 ? -1 : 1) * (13 + rng() * 16), z = -rng() * CHUNK; coralInto(b, x, at(x, z) - 0.1, z, (i + v) % 5, 0.9 + rng() * 0.9, i + v * 2); }
  return b.build({ receive: false, material: MAT.double });
});
const kelp = (v) => prefab('kelp' + v, () => {
  const b = new Builder(0.9), rng = makeRng(1600 + v * 3), cols = [0x2f8f4a, 0x3fa85a, 0x6f8f2a, 0x1f7a5a];
  for (let f = 0; f < 3 + v; f++) {
    let x = (rng() - 0.5) * 1.8, y = 0; const z = (rng() - 0.5) * 1.8, n = 5 + Math.floor(rng() * 4), c = cols[(f + v) % 4], ph = rng() * 6;
    for (let i = 0; i < n; i++) {
      const lean = Math.sin(i * 1.1 + ph) * 0.24;
      b.box(0.55 - i * 0.035, 1.34, 0.05, c, x - Math.sin(lean) * 0.6, y + 0.6, z, 0, ph * 0.3, lean);
      x -= Math.sin(lean) * 1.2; y += 1.2;
      if (i % 2) b.sph(0.13, 0xb8c85a, x + 0.22, y, z, 1, 1.3, 1, { seg: 6 });
    }
  }
  return b.build({ receive: false, material: MAT.double });
});

// ---- sea life (every swimmer is built nose toward +x; "tail", "wl" and "wr" are the parts that move) ----
const shark = (v) => prefab('shark' + v, () => {
  // a friendly shark with a big smile (v 1 is a spotted whale shark)
  const g = new THREE.Group(), b = new Builder(0.9), top = v ? 0x4f7f9f : 0x7f93a6, belly = 0xf2f6f8, dark = 0x2a3440;
  b.add(new THREE.SphereGeometry(1, 22, 14), (x, y, z) => (y < -0.22 ? belly : v && Math.sin(x * 5.1) * Math.sin(z * 7.3 + y * 4) > 0.55 ? 0xe6f2f6 : top), 0, 0, 0, 0, 0, 0, 3.4, 0.95, 0.85);
  b.cone(0.5, 2.7, top, -3.75, 0.02, 0, 0, 0, PI / 2, { seg: 10 });
  b.flat([[[0.7, 0.85, 0], [-1.0, 0.85, 0], [-0.9, 2.3, 0]]], top);
  for (const sz of [-1, 1]) {
    b.flat([[[1.0, -0.35, sz * 0.6], [-0.3, -0.35, sz * 0.7], [-0.9, -1.1, sz * 2.1]]], top);
    b.sph(0.2, 0xffffff, 2.35, 0.3, sz * 0.56, 1, 1, 0.6, { seg: 8, grad: 1 }).sph(0.11, 0x1b1f24, 2.42, 0.3, sz * 0.66, 1, 1, 0.5, { seg: 6, grad: 1 }).sph(0.04, 0xffffff, 2.46, 0.35, sz * 0.72, 1, 1, 0.5, { seg: 5, grad: 1 });
    b.box(1.0, 0.07, 0.05, dark, 2.55, -0.3, sz * 0.5, 0, sz * -0.3, 0.14);
    for (let i = 0; i < 3; i++) b.box(0.05, 0.5, 0.04, dark, 1.15 + i * 0.25, 0.0, sz * (0.8 - i * 0.012));
  }
  g.add(b.build({ receive: false, material: MAT.double }));
  const t = new Builder(0.9);
  t.flat([[[0, 0.28, 0], [0, -0.12, 0], [-1.7, 1.9, 0]], [[0, 0.12, 0], [0, -0.28, 0], [-1.3, -1.35, 0]]], top);
  const tail = t.build({ receive: false, material: MAT.double }); tail.position.x = -4.95; tail.name = 'tail'; g.add(tail);
  return g;
});
const turtle = () => prefab('turtle', () => {
  const g = new THREE.Group(), b = new Builder(0.9), G = 0x4fa86a, GD = 0x2f7a4a, SK = 0x8fd07a;
  b.add(new THREE.SphereGeometry(1, 16, 10), (x, y, z) => (y < 0.02 ? 0xe9dca0 : Math.sin(x * 4.2) * Math.sin(z * 4.8) > 0.1 ? G : GD), 0, 0, 0, 0, 0, 0, 1.3, 0.6, 1.05);
  b.sph(0.36, SK, 1.55, 0.02, 0, 1.15, 0.9, 0.9, { seg: 10 }).sph(0.2, SK, -1.35, -0.05, 0, 1.4, 0.5, 0.6, { seg: 6 }).box(0.03, 0.03, 0.3, 0x2a5a3a, 1.93, -0.08, 0);
  for (const sz of [-1, 1]) {
    b.sph(0.1, 0xffffff, 1.72, 0.14, sz * 0.24, 1, 1, 0.6, { seg: 7, grad: 1 }).sph(0.055, 0x1b1f24, 1.77, 0.14, sz * 0.29, 1, 1, 0.5, { seg: 5, grad: 1 });
    b.sph(0.5, SK, -0.85, -0.12, sz * 0.9, 1, 0.14, 0.5, { seg: 8 });
  }
  g.add(b.build({ receive: false }));
  for (const sz of [-1, 1]) { const f = new Builder(0.9); f.sph(1, SK, 0.1, 0, sz * 0.95, 0.42, 0.07, 1.0, { seg: 8 }); const m = f.build({ receive: false }); m.position.set(0.75, -0.05, sz * 0.8); m.name = sz < 0 ? 'wl' : 'wr'; g.add(m); }
  return g;
});
const mantaRay = () => prefab('mantaray', () => {
  const g = new THREE.Group(), b = new Builder(0.9), T = 0x34506e, U = 0xf0f4f6;
  b.add(new THREE.SphereGeometry(1, 16, 10), (x, y) => (y < -0.03 ? U : T), 0, 0, 0, 0, 0, 0, 1.7, 0.3, 1.05);
  b.cyl(0.02, 0.05, 3.2, T, -3.1, 0, 0, 0, 0, PI / 2, { seg: 5 });
  for (const sz of [-1, 1]) b.sph(0.2, T, 1.75, 0, sz * 0.5, 1.6, 0.6, 0.6, { seg: 6 }).sph(0.09, 0xffffff, 1.3, 0.2, sz * 0.75, 1, 1, 1, { seg: 6, grad: 1 }).sph(0.05, 0x1b1f24, 1.36, 0.22, sz * 0.8, 1, 1, 1, { seg: 5, grad: 1 });
  g.add(b.build({ receive: false }));
  for (const sz of [-1, 1]) {
    const w = new Builder(0.9);
    w.flat([[[1.3, 0.02, 0], [-1.1, 0.02, 0], [-0.4, 0.06, sz * 3.3]]], T).flat([[[1.3, -0.03, 0], [-1.1, -0.03, 0], [-0.4, 0.02, sz * 3.3]]], U);
    const m = w.build({ receive: false, material: MAT.double }); m.position.set(0, 0, sz * 0.75); m.name = sz < 0 ? 'wl' : 'wr'; g.add(m);
  }
  return g;
});
const FISH_COLS = [[0xff8a2a, 0xffffff], [0xffd23f, 0x2a2f36], [0x3f8fe0, 0xffd23f], [0xff6fae, 0xffffff], [0x9a6fe0, 0xfff0a0]];
const fishSchool = (v) => prefab('school' + v, () => {
  const b = new Builder(0.95), rng = makeRng(1700 + v * 11), [c1, c2] = FISH_COLS[v % 5], n = 9 + (v % 3) * 2;
  for (let i = 0; i < n; i++) {
    const fx = (rng() - 0.5) * 5.5, fy = (rng() - 0.5) * 2.2, fz = (rng() - 0.5) * 2.6, s = 0.9 + rng() * 0.6;
    b.add(new THREE.SphereGeometry(1, 10, 8), (x) => (Math.abs(x - fx - 0.08 * s) < 0.07 * s || Math.abs(x - fx + 0.2 * s) < 0.05 * s ? c2 : c1), fx, fy, fz, 0, 0, 0, 0.45 * s, 0.26 * s, 0.13 * s);
    b.flat([[[-0.4 * s, 0, 0], [-0.75 * s, 0.24 * s, 0], [-0.75 * s, -0.24 * s, 0]]], c2 === 0xffffff ? c1 : c2, fx, fy, fz);
    b.flat([[[0.1 * s, 0.2 * s, 0], [-0.2 * s, 0.2 * s, 0], [-0.15 * s, 0.4 * s, 0]]], c1, fx, fy, fz);
    for (const sz of [-1, 1]) b.sph(0.045 * s, 0x1b1f24, fx + 0.27 * s, fy + 0.05 * s, fz + sz * 0.1 * s, 1, 1, 0.5, { seg: 5, grad: 1 });
  }
  return b.build({ receive: false, material: MAT.double });
});
const jelly = (v) => prefab('jelly' + v, () => {
  const b = new Builder(1), c = [0xff9fd6, 0xb9a0ff, 0x8ff0e6][v % 3], c2 = [0xffd6ee, 0xe0d6ff, 0xd6fff6][v % 3];
  b.dome(0.75, c, 0, 0, 0, 0, 0, 0, 1, 0.85, 1, { seg: 14, glow: true, grad: 0.6 }).sph(0.5, c2, 0, 0.12, 0, 1, 0.5, 1, { seg: 10, glow: true, grad: 1 });
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4, h = 1.6 + (i % 3) * 0.5;
    b.sph(0.13, c2, Math.cos(a) * 0.68, 0, Math.sin(a) * 0.68, 1, 1, 1, { seg: 6, glow: true, grad: 1 });
    b.cyl(0.03, 0.015, h, c, Math.cos(a) * 0.5, -h / 2, Math.sin(a) * 0.5, Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12, { seg: 4, glow: true, grad: 0.8 });
  }
  for (let i = 0; i < 3; i++) b.cyl(0.09, 0.05, 1.1, c2, Math.cos(i * 2.1) * 0.15, -0.55, Math.sin(i * 2.1) * 0.15, 0, 0, 0, { seg: 5, glow: true, grad: 0.9 });
  return b.build({ receive: false, material: MAT.double });
});
// an octopus waving from the top of a pile of rocks beside the glass (it faces +z)
const octoRock = () => prefab('octorock', () => {
  const b = new Builder(0.9), O = 0xff7a5a, OD = 0xd9543a, y0 = 0.1;
  boulderInto(b, 0, BED_Y - 0.4, 0, 2.6, 3, false); boulderInto(b, 0.5, BED_Y + 2.2, -0.3, 1.9, 4, false); boulderInto(b, -0.2, y0 - 2.5, 0.1, 1.4, 5, false);
  b.sph(0.8, O, 0, y0 + 0.75, 0, 1, 1.15, 1, { seg: 14 });
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.2; b.tor(0.5, 0.15, i % 2 ? O : OD, Math.cos(a) * 0.85, y0 - 0.05, Math.sin(a) * 0.85, 0, -a, 0, { arc: PI, seg: 8, tseg: 6 }).sph(0.14, OD, Math.cos(a) * 1.35, y0 - 0.05, Math.sin(a) * 1.35, 1, 1, 1, { seg: 6 }); }
  for (const sx of [-1, 1]) b.sph(0.2, 0xffffff, sx * 0.32, y0 + 0.85, 0.68, 1, 1.15, 0.6, { seg: 8, grad: 1 }).sph(0.1, 0x1b1f24, sx * 0.32, y0 + 0.85, 0.8, 1, 1.1, 0.5, { seg: 6, grad: 1 });
  b.tor(0.2, 0.03, 0x7a2416, 0, y0 + 0.55, 0.74, 0.1, 0, PI, { arc: PI, seg: 8 });
  return b.build({ receive: false, material: MAT.double });
});
const whale = () => prefab('whale', () => {
  const g = new THREE.Group(), b = new Builder(0.9), T = 0x2f5f8f, U = 0xdfeaf2;
  b.add(new THREE.SphereGeometry(1, 22, 14), (x, y, z) => (y < -0.5 ? (Math.sin(z * 9) > 0.5 && x > 0 ? 0xb8c8d6 : U) : T), 0, 0, 0, 0, 0, 0, 8, 2.3, 2.2);
  b.cone(1.4, 7, T, -9.5, 0.2, 0, 0, 0, PI / 2, { seg: 12 });
  for (const sz of [-1, 1]) {
    b.sph(1, T, 2.5, -1.3, sz * 2.4, 1.6, 0.16, 0.8, { seg: 8 });
    b.sph(0.24, 0xffffff, 5.9, 0.1, sz * 1.44, 1, 1, 0.6, { seg: 8, grad: 1 }).sph(0.13, 0x1b1f24, 5.96, 0.1, sz * 1.54, 1, 1, 0.5, { seg: 6, grad: 1 });
    b.box(2.4, 0.1, 0.06, 0x1d3f66, 5.9, -0.75, sz * 1.2, 0, sz * -0.4, 0.12);
  }
  g.add(b.build({ receive: false, material: MAT.double }));
  const t = new Builder(0.9);
  t.flat([[[0.4, 0, 0], [-0.6, 0, 0], [-2.6, 0, 3.2]], [[0.4, 0, 0], [-2.6, 0, -3.2], [-0.6, 0, 0]]], T);
  const tail = t.build({ receive: false, material: MAT.double }); tail.position.set(-12.8, 0.2, 0); tail.name = 'tail'; g.add(tail);
  return g;
});
// A coral reef that climbs up beside the glass, so there is always something growing just the other side of it. It stands on the sea bed; its inner side is at x = 0.
const rdReef = (v) => prefab('rdreef' + v, () => {
  const b = new Builder(0.84), rng = makeRng(1650 + v * 5), RC = [0x6d7f96, 0x5d6f88, 0x7f8fa6], H = [5.1, 4.2, 5.8][v];
  const top = (x, z) => H - Math.abs(z) * 0.42 - Math.abs(x - 2.4) * 0.5 + Math.sin(z * 1.7 + v) * 0.3;
  for (let i = 0; i < 13; i++) { const z = -5 + (i % 5) * 2.5 + (rng() - 0.5), x = 1.7 + Math.floor(i / 5) * 1.6 + rng() * 0.6, h = Math.max(1.2, top(x, z)); b.add(new THREE.DodecahedronGeometry(1), RC[i % 3], x, h * 0.42, z, rng() * 3, rng() * 3, 0, 1.6, h * 0.62, 1.7); }
  const spots = [[1.1, -3.6], [1.4, -1.2], [0.9, 1.2], [1.4, 3.6], [2.6, -2.4], [2.7, 0.4], [2.6, 2.6]], pal = [[RDSEA.coral, 0xffe0ea], [0xffb347, 0xfff3c8], [RDSEA.violetL, 0xffffff], [0xff7fc0, 0xffe0f2], [0x5fe0d0, 0xe8fffb]];
  spots.forEach(([x, z], i) => {
    const y = Math.max(0.6, top(x, z)) - 0.35, k = (i + v) % 4, [c, t] = pal[(i * 2 + v) % 5];
    if (k === 0) rdCoralInto(b, x, y, z, 2.1, c, t, i, 5);
    else if (k === 1) { b.add(new THREE.SphereGeometry(1, 12, 7), c, x, y + 0.35, z, 0, 0, 0, 0.95, 0.75, 0.95); for (let j = 0; j < 7; j++) b.tor(0.22 + (j % 3) * 0.1, 0.05, t, x + Math.cos(j * 0.9) * 0.55, y + 0.86 - (j % 2) * 0.12, z + Math.sin(j * 0.9) * 0.55, PI / 2, 0, j, { arc: 4, seg: 6, tseg: 3 }); }
    else if (k === 2) for (let j = 0; j < 5; j++) { const h = 0.9 + ((j * 3) % 5) * 0.28, a = j * 1.26; b.cyl(0.24, 0.17, h, j % 2 ? c : t, x + Math.cos(a) * 0.4, y + h / 2, z + Math.sin(a) * 0.4, 0, 0, 0, { seg: 7, sharp: true }).tor(0.21, 0.07, j % 2 ? t : c, x + Math.cos(a) * 0.4, y + h, z + Math.sin(a) * 0.4, PI / 2, 0, 0, { seg: 7, tseg: 4 }).cyl(0.17, 0.17, 0.02, 0x3a2470, x + Math.cos(a) * 0.4, y + h + 0.01, z + Math.sin(a) * 0.4, 0, 0, 0, { seg: 8 }); }
    else for (let j = 0; j < 9; j++) { const a = j * 0.698; b.add(...rdTube([[x, y, z], [x + Math.cos(a) * 0.4, y + 0.55, z + Math.sin(a) * 0.4], [x + Math.cos(a) * 0.66, y + 1.05, z + Math.sin(a) * 0.66]], (u) => 0.12 - 0.05 * u, 4, [c], 0, 1)); rdDot(b, 0.13, t, x + Math.cos(a) * 0.66, y + 1.08, z + Math.sin(a) * 0.66); }
  });
  rdStarInto(b, 0.75, H * 0.46, -0.4, 0.5, RDSEA.peach, 0xfff0c8, 0.3, false);
  for (let i = 0; i < 7; i++) { const z = -5 + i * 1.6; b.cone(0.16, 1.6 + (i % 3) * 0.7, i % 2 ? 0x39b07a : 0x2a8f6a, 0.6 + (i % 2) * 0.5, 0.8, z, 0, 0, (i % 2 ? 1 : -1) * 0.16, { seg: 5 }); }
  return b.build({ receive: false, material: MAT.double });
});
// The mermaids' castle: shell-roofed towers of pink and cream coral, with lights in the windows. It stands on the sea bed; the gate faces +z.
const rdCastle = () => prefab('rdcastle', () => {
  const b = new Builder(0.82), W = 0xffd9e4, WD = 0xf2b3cc, R1 = 0x35c2c0, R2 = 0x9a7af0, GO = 0xffce54;
  b.add(new THREE.DodecahedronGeometry(1), 0x6d7f96, 0, 0, 0, 0, 0, 0, 8, 1.8, 6);
  const tower = (x, z, r, h, roof) => {
    b.cyl(r * 0.92, r * 1.12, h, W, x, 1 + h / 2, z, 0, 0, 0, { seg: 14 }).tor(r * 0.98, r * 0.13, WD, x, 1 + h * 0.62, z, PI / 2, 0, 0, { seg: 16, tseg: 6 }).cyl(r * 1.22, r * 0.95, r * 0.5, WD, x, 1 + h, z, 0, 0, 0, { seg: 14 });
    b.add(...rdWound(new THREE.ConeGeometry(r * 1.3, r * 2.7, 20, 10), [roof, 0xffffff], 10, (y) => y * (1.1 / r)), x, 1 + h + r * 1.55, z).sph(r * 0.24, GO, x, 1 + h + r * 3.0, z, 1, 1, 1, { seg: 8, glow: true, grad: 1 });
    for (let k = 0; k < 3; k++) { const a = PI / 2 + (k - 1) * 0.95, y = 1 + h * (0.42 + 0.16 * (k % 2)); b.sph(r * 0.24, 0xffe9a0, x + Math.cos(a) * r, y, z + Math.sin(a) * r, 1, 1.5, 1, { seg: 8, glow: true, grad: 1 }).tor(r * 0.27, r * 0.07, GO, x + Math.cos(a) * r * 1.03, y, z + Math.sin(a) * r * 1.03, 0, PI / 2 - a, 0, { seg: 10, tseg: 5 }); }
  };
  tower(0, -1.4, 1.9, 7.4, R1); tower(-4.2, 0.4, 1.3, 5.0, R2); tower(4.2, 0.4, 1.3, 5.6, R2); tower(-2.1, 1.5, 0.85, 3.4, R1); tower(2.1, 1.5, 0.85, 3.4, R1);
  b.box(8.4, 2.6, 1.1, W, 0, 2.2, 0.9); for (let i = 0; i < 9; i++) b.box(0.6, 0.6, 1.2, WD, -4 + i, 3.7, 0.9);
  b.cyl(1.0, 1.0, 1.3, 0x7a3a8a, 0, 2.3, 1.0, PI / 2, 0, 0, { seg: 16 }).box(2.0, 1.5, 1.3, 0x7a3a8a, 0, 1.5, 1.0).tor(1.06, 0.18, GO, 0, 2.3, 1.62, 0, 0, 0, { arc: PI, seg: 14, tseg: 6 });
  rdValveInto(b, 0.9, 9, RDSEA.coral, 0xffb3c4, 0, 4.4, 1.5, PI / 2 + 0.2, 0.4);
  for (const [x, z, s] of [[-6.2, 1.4, 1.7], [6.3, 1.6, 2.0], [-5.6, -2.6, 2.4], [5.8, -2.4, 1.8]]) rdCoralInto(b, x, 0.7, z, s, x < 0 ? RDSEA.coral : 0xffb347, 0xfff0e0, x, 6);
  return b.build({ receive: false, material: MAT.double });
});
// The wreck of a little galleon, tipped over on the sand, with lights in her cabin and coral on her deck. Her side faces +z.
const rdWreck = () => prefab('rdwreck', () => {
  const b = new Builder(0.8), W = 0xa87850, WD = 0x7f5636, WL = 0xc79a68;
  b.at(0, 0, 0, 0, () => {
    const N = 14, hull = [], rows = 5, at = (i, j) => { const u = i / N, w = 2.3 * Math.sin(Math.min(1, u * 1.35 + 0.16) * PI * 0.5) * (u > 0.8 ? 1 - (u - 0.8) * 4.6 : 1), v = j / rows; return [-6.5 + u * 13, 0.3 + v * (3.0 + (u < 0.3 ? (0.3 - u) * 5 : u > 0.75 ? (u - 0.75) * 5 : 0)), w * Math.sqrt(v * 0.9 + 0.1)]; };
    for (let j = 0; j < rows; j++) { const tris = []; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)].map(([x, y, z]) => [x, y, z * s]); if (j === 3 && i > 5 && i < 8 && s > 0) continue; tris.push([p[0], p[1], p[2]], [p[0], p[2], p[3]]); } b.flat(tris, [WD, W, WL, W, 0x2f8f9c][j], 0, 0, 0, 0, 0, 0, { grad: 0.9 }); }
    for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= N; i++) { const q = at(i, rows); p.push([q[0], q[1], q[2] * s]); } b.add(...rdTube(p, () => 0.16, 6, [0xffcf6a])); }
    b.box(11, 0.12, 3.4, WL, -0.3, 2.7, 0).box(3.2, 1.7, 3.0, W, -4.6, 4.3, 0).box(3.5, 0.2, 3.4, 0x2f8f9c, -4.6, 5.2, 0);
    for (const x of [-5.4, -4.4, -3.6]) b.box(0.6, 0.7, 0.1, 0xffe9a0, x, 4.4, 1.52, 0, 0, 0, { glow: true, grad: 1 });
    for (let i = 0; i < 4; i++) b.cyl(0.32, 0.32, 0.12, 0xffcf6a, -3.4 + i * 2.1, 2.1, 2.24 - Math.abs(i - 1.2) * 0.02, PI / 2, 0, 0, { seg: 10 }).cyl(0.2, 0.2, 0.14, 0x2a3440, -3.4 + i * 2.1, 2.1, 2.26, PI / 2, 0, 0, { seg: 9 });
    b.cyl(0.17, 0.24, 6.0, WD, 0.6, 5.4, 0, 0, 0, -0.08, { seg: 8 }).cyl(0.1, 0.1, 4.6, WD, 0.8, 6.8, 0, PI / 2 - 0.2, 0, 0, { seg: 6 }).cyl(0.14, 0.2, 2.4, WD, 3.8, 3.9, 0, 0, 0, -0.3, { seg: 8 }).cyl(0.09, 0.14, 3.4, WD, 7.4, 5.0, 0, 0, 0, -1.0, { seg: 7 });
    b.flat([[[0.85, 6.6, -2.0], [0.85, 6.9, 2.1], [0.7, 4.2, 1.3]], [[0.85, 6.6, -2.0], [0.7, 4.2, 1.3], [0.6, 4.7, -0.3]], [[0.85, 6.6, -2.0], [0.6, 4.7, -0.3], [0.7, 4.0, -1.7]]], 0xfff1dc);
    rdCoralInto(b, 2.6, 2.7, 0.9, 1.5, RDSEA.coral, 0xffe0ea, 1, 6); rdCoralInto(b, -1.6, 2.7, 1.1, 1.2, 0xffb347, 0xfff3c8, 2, 5);
  });
  return b.build({ receive: false, material: MAT.double });
});
const sunkBoat = () => prefab('sunkboat', () => {
  // a rowing boat that went down long ago, with a chest of gold beside it
  const b = new Builder(0.85), W = 0x7a5a3c, WD = 0x5a4028;
  b.box(1.9, 0.14, 4.2, WD, 0, 0.1, 0, 0, 0, 0.25);
  for (const sx of [-1, 1]) b.box(0.12, 0.9, 4.2, W, sx * 0.95 - 0.1, 0.5, 0, 0, 0, 0.25 + sx * 0.25);
  for (let i = 0; i < 4; i++) b.box(1.8, 0.1, 0.14, W, -0.05, 0.36, -1.5 + i * 1.0, 0, 0, 0.25);
  b.box(1.1, 0.7, 0.8, 0x8a5a3c, 2.4, 0.35, 0.6, 0, 0.5, 0).box(1.16, 0.12, 0.86, 0xffc928, 2.4, 0.72, 0.6, 0, 0.5, 0);
  for (let i = 0; i < 7; i++) b.sph(0.13, 0xffd23f, 2.4 + Math.cos(i * 0.9) * 0.3, 0.84, 0.6 + Math.sin(i * 0.9) * 0.22, 1, 0.5, 1, { seg: 6, glow: true, grad: 1 });
  b.sph(0.16, 0xfff0ff, 2.4, 0.95, 0.6, 1, 1, 1, { seg: 7, glow: true, grad: 1 });
  return b.build({ receive: false, material: MAT.double });
});

// ---------- Chocolate Coast ----------
const FUDGE = 0x5a3018, FUDGE_L = 0x6f3e20, WAFER = 0xe9c27a, WAFER_D = 0xd2a55c;
// A wafer roll standing up: a biscuit tube with a chocolate stripe winding round it.
function waferRollInto(b, x, z, r, h, y = 0) {
  b.cyl(r, r, h, WAFER, x, y + h / 2, z, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < Math.floor(h / 0.7); i++) b.tor(r + 0.01, r * 0.14, DARKC, x, y + 0.4 + i * 0.7, z, PI / 2 + 0.22, 0, 0, { seg: 12, tseg: 4 });
  b.cyl(r * 0.7, r * 0.7, 0.04, DARKC, x, y + h + 0.01, z, 0, 0, 0, { seg: 10 });
}
// Ground made of the squares of an enormous chocolate bar, with chocolate fingers for a kerb.
const chocGround = () => prefab('chocGround', () => {
  const b = new Builder(0.86), rng = makeRng(1611), W = 3.0, pal = [0x9a5a30, 0x7d4524, 0xf3dcb8, 0x86502a];
  b.box(46, 3.4, CHUNK, 0x4f2813, DECK_HALF + 23, -2.0, -CHUNK / 2);
  // a promenade of pink wafer beside the boards, edged with piped cream
  b.box(1.5, 0.24, CHUNK, 0xf6cf92, DECK_HALF + 0.85, -0.12, -CHUNK / 2);
  for (let i = 0; i < 20; i++) b.box(1.5, 0.06, 0.12, 0xdba65e, DECK_HALF + 0.85, 0.01, -1 - i * 2, 0, 0, 0, { sharp: true }).cyl(0.17, 0.17, 1.86, i % 2 ? DARKC : MILK_L, DECK_HALF + 0.12, 0.1, -1 - i * 2, PI / 2, 0, 0, { seg: 8 });
  for (let i = 0; i < 27; i++) rdDot(b, 0.24, RDCHOC.cream, DECK_HALF + 1.62, 0.04, -0.74 - i * 1.48, 1, 0.85, 2.2);
  // then the squares of the great bar itself, each a cushion with a raised middle, some of white chocolate
  for (let i = 0; i < 7; i++) for (let j = 0; j < 13; j++) {
    const x = DECK_HALF + 3.35 + i * (W + 0.08), z = -1.54 - j * 3.077, k = (i * 3 + j * 5) % 7, c = k === 0 ? pal[2] : k === 3 ? pal[3] : pal[(i + j) % 2];
    b.box(W, 0.36, 3.0, c, x, -0.2, z, 0, 0, 0, { sharp: true }); if (i < 4) b.box(W * 0.68, 0.14, 2.05, k === 0 ? 0xffeccd : shadeHex(c, 1.22), x, 0.02, z);
  }
  for (let i = 0; i < 5; i++) { const x = DECK_HALF + 4 + rng() * 14, z = -4 - i * 8; b.sph(1, i % 2 ? CARAMEL : RDCHOC.pink, x, 0.05, z, 1.2 + rng() * 1.4, 0.12, 1 + rng(), { seg: 10 }); }
  return b.build();
});
// Far hills: giant truffles with icing and a nut on top, chocolate mountains with white-chocolate snow, and wafer rolls.
const chocHills = (v) => prefab('chochills' + v, () => {
  const b = new Builder(0.84), rng = makeRng(1620 + v);
  for (let i = 0; i < 6; i++) {
    const cx = 28 + rng() * 14, cz = -rng() * CHUNK, sx = 6 + rng() * 5, sy = 3 + rng() * 3.5 + (cx - 28) * 0.25, sz = 6 + rng() * 5, k = (i + v) % 3;
    b.sph(1, [MILK, DARKC, 0x8a5230][k], cx, 0, cz, sx, sy, sz, { seg: 10 }).sph(1, [WHITEC, CARAMEL, DARKC][k], cx, sy * 0.72, cz, sx * 0.62, sy * 0.32, sz * 0.62, { seg: 9 });
    for (let d = 0; d < 5; d++) { const a = d * 1.26 + i; b.sph(1, [WHITEC, CARAMEL, DARKC][k], cx + Math.cos(a) * sx * 0.6, sy * 0.6, cz + Math.sin(a) * sz * 0.6, sx * 0.1, sy * 0.2, sz * 0.1, { seg: 6 }); }      // drips
    b.sph(0.8, 0xc98a4a, cx, sy * 1.04 + 0.4, cz, 1, 0.8, 1, { seg: 8 });
  }
  for (let i = 0; i < 2; i++) { const cx = 42 + rng() * 5, cz = -8 - i * 20 - rng() * 6, h = 15 + rng() * 6; b.cone(8, h, FUDGE, cx, h / 2, cz, 0, 0, 0, { seg: 7 }).cone(3.4, h * 0.42, WHITEC, cx, h * 0.8, cz, 0, 0, 0, { seg: 7 }); }
  for (let i = 0; i < 3; i++) waferRollInto(b, 21 + rng() * 5, -5 - i * 13 - rng() * 4, 0.55, 4 + rng() * 2.5);
  return b.build({ receive: false });
});
// The chocolate falls: chocolate pours over a cliff of fudge into a pool; the front faces +z.
const chocFalls = () => prefab('chocfalls', () => {
  const b = new Builder(0.86), rng = makeRng(1630);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
    const w = 2.1, x = -5.25 + i * w + (j % 2 ? 0.5 : 0), d = 3.2 - j * 0.3;
    if (j > 2 && (i === 0 || i === 5)) continue;
    b.box(w - 0.08, 1.7, d, (i + j) % 2 ? FUDGE : FUDGE_L, x, 0.85 + j * 1.7, -d / 2 + (rng() - 0.5) * 0.3);
  }
  b.box(4.6, 8.6, 0.5, MILK, 0, 4.3, 0.2).box(4.9, 0.5, 2.6, MILK, 0, 8.55, -1.0);
  for (let i = 0; i < 6; i++) b.box(0.3 + (i % 2) * 0.2, 8.4, 0.08, i % 2 ? MILK_L : 0x86502a, -1.9 + i * 0.76, 4.2, 0.47);      // streaks in the falling chocolate
  b.cyl(4.2, 4.4, 0.24, FUDGE, 0, 0.12, 1.8, 0, 0, 0, { seg: 16 }).cyl(3.8, 3.8, 0.1, MILK, 0, 0.26, 1.8, 0, 0, 0, { seg: 16 });
  for (let i = 0; i < 7; i++) b.sph(0.6 + (i % 3) * 0.15, WHITEC, -2.1 + i * 0.7, 0.42, 0.8 + (i % 2) * 0.3, 1, 0.6, 1, { seg: 8 });      // cream froth at the foot
  for (let i = 0; i < 4; i++) b.tor(1.1 + i * 0.6, 0.05, MILK_L, 0, 0.32, 2.0, PI / 2, 0, 0, { seg: 16, tseg: 4 });
  for (const sx of [-1, 1]) dippedInto(b, sx * 5.2, 9.3 + sx * 0.4, -1.2, 2.2, sx > 0 ? DARKC : WHITEC);
  return b.build({ cast: true });
});
// The Cocoa Works: a little chocolate factory with wafer-roll chimneys puffing cream; the front faces +z.
const chocFactory = () => prefab('chocfactory', () => {
  const b = new Builder(0.86);
  b.box(8.4, 0.4, 6.4, DARKC, 0, 0.2, 0).box(8, 4.2, 6, 0xd9a25a, 0, 2.5, 0);
  for (let i = 0; i < 5; i++) b.box(1.5, 0.12, 6.3, i % 2 ? MILK : MILK_L, -3.2 + i * 1.6, 4.72, 0).box(1.5, 0.3, 0.3, i % 2 ? MILK : MILK_L, -3.2 + i * 1.6, 4.5, 3.05);      // a roof of chocolate squares
  b.box(8.5, 0.24, 6.5, DARKC, 0, 4.6, 0);
  b.box(1.7, 2.5, 0.2, DARKC, -2.2, 1.65, 3.02).cyl(0.85, 0.85, 0.2, DARKC, -2.2, 2.9, 3.02, PI / 2, 0, 0, { seg: 14 }).sph(0.1, FOIL, -1.65, 1.6, 3.16, 1, 1, 1, { seg: 6 });
  for (const x of [0.4, 2.6]) b.box(1.3, 1.5, 0.12, 0xffe9a8, x, 2.4, 3.02, 0, 0, 0, { glow: true, grad: 0.85 }).box(1.5, 0.14, 0.2, WHITEC, x, 3.22, 3.06).box(1.5, 0.14, 0.2, WHITEC, x, 1.58, 3.06).box(0.1, 1.5, 0.16, WHITEC, x, 2.4, 3.06);
  waferRollInto(b, -2.6, -1.2, 0.6, 4.4, 4.7); waferRollInto(b, 2.4, -1.4, 0.5, 3.2, 4.7);
  for (const [x, y, z, r] of [[-2.6, 10.2, -1.2, 1.0], [-2.0, 11.3, -1.0, 1.2], [-1.1, 12.5, -0.9, 0.9], [2.4, 8.9, -1.4, 0.8], [3.0, 9.9, -1.3, 0.95]]) b.sph(r, WHITEC, x, y, z, 1, 0.85, 1, { seg: 9 });
  // a vat of chocolate at the side, filled from a pipe
  b.cyl(1.5, 1.3, 1.8, 0xb9c4cc, 5.6, 0.9, 1.0, 0, 0, 0, { seg: 14 }).cyl(1.4, 1.4, 0.06, MILK, 5.6, 1.78, 1.0, 0, 0, 0, { seg: 14 }).cyl(0.22, 0.22, 2.4, 0xb9c4cc, 4.8, 3.2, 1.0, 0, 0, PI / 2, { seg: 8 }).cyl(0.22, 0.22, 0.7, 0xb9c4cc, 5.8, 2.95, 1.0, 0, 0, 0, { seg: 8 }).cyl(0.14, 0.18, 0.9, MILK, 5.8, 2.2, 1.0, 0, 0, 0, { seg: 7 });
  const g = new THREE.Group(); g.add(b.build({ cast: true }));
  const s = signMesh('COCOA WORKS', 4.6, 0.7, '#fff0d8', '#4a2412', '#f2c230'); s.position.set(1.0, 3.95, 3.2); g.add(s);
  return g;
});
// A cottage built of chocolate, with a wafer roof and cream along the ridge; the front faces +z.
const chocHouse = () => prefab('chochouse', () => {
  const b = new Builder(0.86);
  b.box(5, 3, 4.4, MILK, 0, 1.5, 0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if (!(i === 1 && j === 0) && !(i === 2 && j === 0)) b.box(1.06, 1.2, 0.1, MILK_L, -1.83 + i * 1.22, 0.85 + j * 1.38, 2.22);
  for (const sx of [-1, 1]) b.box(3.6, 0.22, 5.0, WAFER, sx * 1.42, 3.85, 0, 0, 0, sx * -0.62).box(3.6, 0.06, 5.04, WAFER_D, sx * 1.42, 3.99, 0, 0, 0, sx * -0.62);
  b.flat([[[-2.5, 3, 2.2], [2.5, 3, 2.2], [0, 4.78, 2.2]], [[2.5, 3, -2.2], [-2.5, 3, -2.2], [0, 4.78, -2.2]]], MILK);
  for (let i = 0; i < 7; i++) b.sph(0.34, WHITEC, 0, 4.95, -2.2 + i * 0.73, 1, 0.8, 1, { seg: 8 });      // piped cream along the ridge
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) b.sph(0.16, WHITEC, sx * 2.82, 2.9, -2.1 + i * 0.84, 1, 1.7 + (i % 2), 1, { seg: 6 });      // and dripping from the eaves
  b.box(1.0, 1.9, 0.14, BISC, 0, 0.95, 2.24).cyl(0.5, 0.5, 0.14, BISC, 0, 1.9, 2.24, PI / 2, 0, 0, { seg: 12 }).sph(0.08, FOIL, 0.3, 1.0, 2.34, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) b.box(0.8, 0.8, 0.1, 0xffe9a8, sx * 1.75, 1.9, 2.24, 0, 0, 0, { glow: true, grad: 0.85 }).box(0.94, 0.1, 0.16, WHITEC, sx * 1.75, 1.46, 2.27).box(0.08, 0.8, 0.14, WHITEC, sx * 1.75, 1.9, 2.27);
  b.cyl(0.3, 0.3, 1.6, DARKC, 1.5, 4.6, -0.8, 0, 0, 0, { seg: 9 }).sph(0.5, WHITEC, 1.6, 5.9, -0.8, 1, 0.8, 1, { seg: 8 }).sph(0.4, WHITEC, 2.0, 6.6, -0.7, 1, 0.8, 1, { seg: 8 });
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) b.cyl(0.11, 0.11, 0.9 + (i % 2) * 0.12, i % 2 ? DARKC : MILK, sx * (0.95 + i * 0.4), 0.45, 3.4, 0, 0, 0, { seg: 7 });      // a fence of chocolate fingers
  return b.build({ cast: true });
});
// The pier's railing in chocolate: wafer rolls for posts, a pink wafer handrail with cream piped along it, and chocolate fingers between.
const rdChocRail = () => prefab('rdchocrail', () => {
  const b = new Builder(0.86);
  for (let i = 0; i < 20; i++) {
    const z = -1 - i * 2, big = i % 5 === 0;
    b.cyl(0.13, 0.13, big ? 1.26 : 1.0, big ? WAFER : MILK_L, 0, big ? 0.63 : 0.5, z, 0, 0, 0, { seg: 7, sharp: true });
    if (big) { for (let k = 0; k < 3; k++) b.tor(0.135, 0.03, DARKC, 0, 0.3 + k * 0.32, z, PI / 2 + 0.25, 0, 0, { seg: 7, tseg: 3 }); b.sph(0.2, RDCHOC.cream, 0, 1.32, z, 1, 0.8, 1, { seg: 7 }).sph(0.12, RDCHOC.straw, 0, 1.5, z, 1, 1, 1, { seg: 7 }); }
    b.cyl(0.075, 0.075, 0.86, DARKC, 0, 0.5, z - 0.68, 0, 0, 0, { seg: 5, sharp: true }).cyl(0.075, 0.075, 0.86, RDCHOC.cream, 0, 0.5, z - 1.34, 0, 0, 0, { seg: 5, sharp: true });
  }
  b.box(0.3, 0.12, CHUNK, 0xffa9bf, 0, 1.04, -CHUNK / 2).box(0.16, 0.12, CHUNK, MILK, 0, 0.12, -CHUNK / 2);
  for (let i = 0; i < 20; i++) rdDot(b, 0.12, RDCHOC.cream, 0, 1.12, -1 - i * 2, 1, 0.8, 5);
  return b.build({ cast: true });
});
// A lamp made of a wafer roll with a ribbon of chocolate, holding out two glowing foil-topped bonbons.
const rdChocLamp = () => prefab('rdchoclamp', () => {
  const b = new Builder(0.84);
  b.cyl(0.3, 0.36, 0.2, MILK, 0, 0.1, 0, 0, 0, 0, { seg: 12 }).cyl(0.22, 0.28, 0.16, RDCHOC.pink, 0, 0.27, 0, 0, 0, 0, { seg: 12 });
  b.add(...rdWound(new THREE.CylinderGeometry(0.1, 0.12, 3.5, 9, 18), [WAFER, DARKC, WAFER], 3, (y) => y * 3.2), 0, 2.05, 0);
  for (const sx of [-1, 1]) {
    b.add(...rdTube([[0, 3.7, 0], [sx * 0.3, 3.98, 0], [sx * 0.6, 3.9, 0], [sx * 0.62, 3.72, 0]], () => 0.05, 6, [DARKC]));
    b.sph(0.21, 0xffdf9a, sx * 0.62, 3.42, 0, 1, 1.05, 1, { seg: 10, glow: true, grad: 0.85 }).cyl(0.2, 0.24, 0.12, MILK, sx * 0.62, 3.6, 0, 0, 0, 0, { seg: 10 }).cone(0.12, 0.14, RDCHOC.pink, sx * 0.62, 3.72, 0, 0, 0, 0, { seg: 8 });
    for (let k = 0; k < 6; k++) b.cone(0.07, 0.15, FOIL, sx * 0.62 + Math.cos(k * 1.05) * 0.17, 3.28, Math.sin(k * 1.05) * 0.17, PI, 0, 0, { seg: 4 });
  }
  dippedInto(b, 0, 4.12, 0, 0.7);
  // a basket of truffles
  b.cyl(0.26, 0.17, 0.22, WAFER, 0, 2.5, 0.3, 0, 0, 0, { seg: 10 }).box(0.04, 0.04, 0.3, DARKC, 0, 2.62, 0.14);
  for (let i = 0; i < 6; i++) rdDot(b, 0.11, [MILK, RDCHOC.pink, DARKC, RDCHOC.cream][i % 4], Math.cos(i * 1.05) * 0.14, 2.66 + (i % 2) * 0.05, 0.3 + Math.sin(i * 1.05) * 0.14);
  return b.build({ cast: true });
});
// Sweets in twists of bright foil, strung from lamp to lamp.
const rdSweetString = () => prefab('rdsweetstring', () => {
  const b = new Builder(0.95), N = 15, cols = [RDCHOC.pink, FOIL, RDCHOC.teal, RDCHOC.straw, RDCHOC.violet], Y = (t) => -2 * t * (1 - t);
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, m = (t0 + t1) / 2, y = Y(m), z = -m * 20, c = cols[i % 5];
    b.box(0.02, 0.02, 20 / N + 0.02, MILK, 0, y, z, Math.atan2(Y(t1) - Y(t0), 20 / N), 0, 0, { sharp: true });
    if (i % 3 === 2) b.cyl(0.17, 0.17, 0.07, BISC, 0, y - 0.22, z, 0, 0, PI / 2, { seg: 9, sharp: true }).box(0.09, 0.07, 0.07, DARKC, 0, y - 0.15, z + 0.06, 0.4, 0, 0, { sharp: true }).box(0.09, 0.07, 0.07, DARKC, 0, y - 0.28, z - 0.05, 0.9, 0, 0, { sharp: true });
    else { rdDot(b, 0.2, c, 0, y - 0.22, z, 1, 1, 1.15); for (const s of [-1, 1]) b.cone(0.13, 0.2, c, 0, y - 0.22, z + s * 0.28, -s * PI / 2, 0, 0, { seg: 4 }); }
  }
  return b.build({ receive: false });
});
// Flower beds of sweets for the edge of the promenade: truffles in paper cups, dipped strawberries, cream roses and chocolate lollies.
const rdSweetBed = (v) => prefab('rdsweetbed' + v, () => {
  const b = new Builder(0.86); b.detail = 0.7; const rng = makeRng(1660 + v);
  b.box(1.5, 0.3, 5.4, WAFER, 0, 0.13, 0).box(1.3, 0.1, 5.2, 0x5a3018, 0, 0.27, 0); for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) rdDot(b, 0.17, i % 2 ? RDCHOC.cream : RDCHOC.pink, sx * 0.75, 0.3, -2.6 + i * 0.65, 1, 0.8, 1.6);
  for (let i = 0; i < 7; i++) {
    const z = -2.2 + i * 0.74, x = (i % 2 ? 0.3 : -0.3), k = (i + v) % 4;
    if (k === 0) { b.cyl(0.34, 0.24, 0.24, [RDCHOC.pink, RDCHOC.teal, FOIL][i % 3], x, 0.42, z, 0, 0, 0, { seg: 10 }).sph(0.32, DARKC, x, 0.66, z, 1, 0.9, 1, { seg: 9 }); rdCreamInto(b, x, 0.86, z, 0.14); }
    else if (k === 1) { b.cyl(0.03, 0.03, 1.1, 0xfff6ee, x, 0.85, z, 0, 0, 0, { seg: 5 }).cyl(0.36, 0.36, 0.12, MILK_L, x, 1.6, z, 0, 0, PI / 2, { seg: 14 }).add(...rdWound(new THREE.CylinderGeometry(0.31, 0.31, 0.16, 16, 1), [RDCHOC.pink, RDCHOC.cream], 8, () => 0), x, 1.6, z, 0, 0, PI / 2).box(0.26, 0.14, 0.05, RDCHOC.straw, x, 1.12, z); }
    else if (k === 2) dippedInto(b, x, 0.62, z, 1.15, i % 2 ? WHITEC : MILK);
    else { rdCreamInto(b, x, 0.3, z, 0.36, i % 2 ? RDCHOC.pinkL : RDCHOC.cream); b.sph(0.1, RDCHOC.straw, x, 0.86, z, 1, 1, 1, { seg: 6 }); }
  }
  return b.build({ cast: true });
});
// The Cocoa Pot: a cafe in an enormous striped mug of hot chocolate, with a biscuit for a porch and marshmallows melting on top. The front faces +z.
const rdMugCafe = () => prefab('rdmugcafe', () => {
  const b = new Builder(0.84), g = new THREE.Group();
  b.cyl(3.0, 3.1, 0.34, RDCHOC.cream, 0, 0.17, 0, 0, 0, 0, { seg: 22 });
  b.add(...rdWound(new THREE.CylinderGeometry(2.3, 2.05, 4.0, 32, 1), [RDCHOC.pink, RDCHOC.cream], 16, () => 0), 0, 2.3, 0);
  b.tor(2.32, 0.17, RDCHOC.cream, 0, 4.3, 0, PI / 2, 0, 0, { seg: 28, tseg: 7 }).cyl(2.2, 2.2, 0.1, MILK, 0, 4.24, 0, 0, 0, 0, { seg: 24 });
  b.add(...rdTube([[2.1, 3.5, -0.5], [3.1, 3.6, -0.6], [3.5, 2.6, -0.7], [3.1, 1.5, -0.6], [2.0, 1.2, -0.5]], () => 0.27, 9, [RDCHOC.pink]));
  rdCreamInto(b, -0.2, 4.2, -0.1, 1.75); b.sph(0.42, RDCHOC.straw, -0.2, 6.75, -0.1, 1, 1, 1, { seg: 10 }).add(...rdTube([[-0.2, 7.1, -0.1], [-0.1, 7.5, -0.1], [0.2, 7.8, -0.1]], () => 0.04, 5, [0x3f8a4a]));
  for (const [x, z, a] of [[1.5, 0.7, 0.4], [-1.6, 0.9, 1.2], [1.1, -1.4, 2], [-1.5, -1.2, 0.2]]) b.box(0.7, 0.5, 0.7, x > 0 ? 0xffffff : RDCHOC.pinkL, x, 4.44, z, 0.2, a, 0.15);
  b.cyl(0.24, 0.24, 3.4, WAFER, 1.35, 5.5, 0.1, 0, 0, -0.35, { seg: 10 }); for (let i = 0; i < 4; i++) b.tor(0.25, 0.05, DARKC, 1.35 + (i - 1.5) * 0.27, 5.5 + (i - 1.5) * 0.74, 0.1, PI / 2, 0, -0.35, { seg: 10, tseg: 4 });
  // the serving hatch, with an awning of white and milk chocolate
  b.box(2.3, 1.3, 0.4, 0x5a2c18, 0, 2.2, 1.98).box(2.0, 1.05, 0.44, 0xffe0a0, 0, 2.2, 1.98, 0, 0, 0, { glow: true, grad: 0.8 }).box(2.7, 0.16, 0.9, BISC, 0, 1.5, 2.3);
  for (let i = 0; i < 6; i++) b.box(0.46, 0.08, 1.2, i % 2 ? RDCHOC.cream : MILK, -1.15 + i * 0.46, 3.02, 2.6, 0.42, 0, 0).sph(0.23, i % 2 ? RDCHOC.cream : MILK, -1.15 + i * 0.46, 2.76, 3.13, 1, 0.7, 0.3, { seg: 7 });
  for (let i = 0; i < 3; i++) b.cyl(0.17, 0.13, 0.26, [RDCHOC.teal, 0xffffff, RDCHOC.violet][i], -0.8 + i * 0.7, 1.71, 2.45, 0, 0, 0, { seg: 9 }).sph(0.17, RDCHOC.cream, -0.8 + i * 0.7, 1.86, 2.45, 1, 0.6, 1, { seg: 7 });
  for (const x of [-1.5, 1.5]) b.cyl(0.44, 0.44, 0.14, RDCHOC.pink, x, 0.82, 3.5, 0, 0, 0, { seg: 12 }).cyl(0.1, 0.16, 0.8, MILK, x, 0.4, 3.5, 0, 0, 0, { seg: 7 });
  g.add(b.build({ cast: true, material: MAT.double }));
  const s = signMesh('THE COCOA POT', 2.9, 0.56, '#5a2c18', '#ffe9c8', '#ff8fb4'); s.position.set(0, 3.62, 2.36); g.add(s);
  return g;
});
// Trees: cocoa trees hung with pods, a dipped strawberry on a stick, and a clump of chocolate fingers.
const cocoaTree = (v) => prefab('cocoatree' + v, () => {
  const b = new Builder(0.86);
  b.sph(1, 0x86502a, 0, 0, 0, 1.0, 0.16, 1.0, { seg: 8 });
  if (v < 2) {
    const h = 3.6 + v * 0.8;
    b.cyl(0.2, 0.3, h, 0x6a4326, 0, h / 2, 0, 0, 0, 0.04, { seg: 8 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05; b.sph(1, i % 2 ? 0x3f9a4a : 0x4fae56, Math.cos(a) * 1.0, h + 0.3 + (i % 2) * 0.3, Math.sin(a) * 1.0, 1.3, 0.34, 0.75, { seg: 8 }); }
    b.sph(0.9, 0x4fae56, 0, h + 0.7, 0, 1, 0.6, 1, { seg: 8 });
    for (let i = 0; i < 5; i++) { const a = i * 1.4 + v; b.sph(0.2, [0xffc23a, 0xff8a3c, 0xe5483b][i % 3], Math.cos(a) * 0.34, 1.4 + i * 0.42, Math.sin(a) * 0.34, 1, 1.7, 1, { seg: 8 }); }      // cocoa pods growing on the trunk
  } else if (v === 2) {
    b.cyl(0.07, 0.07, 3.2, 0xfff6ee, 0, 1.6, 0, 0, 0, 0, { seg: 6 });
    dippedInto(b, 0, 3.6, 0, 2.6, MILK);
  } else {
    for (let i = 0; i < 4; i++) { const x = Math.cos(i * 1.7) * 0.36, z = Math.sin(i * 1.7) * 0.36, h = 3.0 + (i % 3) * 0.7; b.cyl(0.2, 0.2, h * 0.24, BISC, x, h * 0.12, z, 0, 0, 0, { seg: 9 }).cyl(0.22, 0.22, h * 0.76, i % 2 ? DARKC : MILK, x, h * 0.62, z, 0, 0, 0, { seg: 9 }).sph(0.22, i % 2 ? DARKC : MILK, x, h, z, 1, 0.6, 1, { seg: 8 }); }
  }
  return b.build({ cast: true, receive: false });
});
// An eclair laid across two wafer rolls, over the pier.
const eclairArch = () => prefab('eclairarch', () => {
  const b = new Builder(0.9);
  for (const sx of [-1, 1]) { b.cyl(0.6, 0.66, 0.24, 0xd9a25a, sx * 4.95, 0.12, 0, 0, 0, 0, { seg: 12 }); waferRollInto(b, sx * 4.95, 0, 0.3, 4.9, 0.2); }
  b.cap(0.55, 9.6, 0xd9a25a, 0, 5.62, 0, 0, 0, PI / 2, { seg: 10 });
  b.add(new THREE.CapsuleGeometry(0.5, 9.3, 4, 10), DARKC, 0, 5.86, 0, 0, 0, PI / 2, 1, 1, 0.92);
  for (let i = 0; i < 9; i++) b.sph(0.13, DARKC, -4.2 + i * 1.05, 5.5 - (i % 3) * 0.12, 0.47, 1, 1.6 + (i % 3) * 0.5, 0.7, { seg: 6 });      // icing running down the side
  for (let i = 0; i < 12; i++) b.sph(0.17, WHITEC, -4.6 + i * 0.84, 6.38, 0, 1, 0.8, 1, { seg: 7 });
  for (let i = 0; i < 3; i++) b.sph(0.16, 0xe5283b, -3.36 + i * 3.36, 6.56, 0, 1, 1, 1, { seg: 7 });
  return b.build({ cast: true });
});
// Things bobbing in the chocolate.
const floatChoc = (v) => prefab('floatchoc' + v, () => {
  const b = new Builder(0.86);
  if (v === 0) { b.cyl(1.7, 1.6, 0.4, 0xd9a25a, 0, 0.05, 0, 0, 0, 0, { seg: 14 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.4 + (i % 3) * 0.45; b.sph(0.16, DARKC, Math.cos(a) * r, 0.27, Math.sin(a) * r, 1, 0.6, 1, { seg: 6 }); } }
  else if (v === 1) { dippedInto(b, 0, 0.3, 0, 2.4, WHITEC); dippedInto(b, 2.6, 0.2, 0.9, 1.9, DARKC); }
  else { sandwichInto(b, 1.3, 0, -0.35, 0); b.cyl(0.9, 0.9, 0.2, 0xff9a3c, -2.7, 0.05, 0.6, 0.3, 0, 0, { seg: 12 }).cyl(0.74, 0.74, 0.22, 0xffc66a, -2.7, 0.05, 0.6, 0.3, 0, 0, { seg: 12 }); }
  return b.build({ receive: false });
});

// ---------- Moo Town ----------
const GRASS = 0x6fc24a, GRASS_L = 0x8fd45e, GRASS_D = 0x55a83c, BARN = 0xc23b2e, BARN_D = 0x9a2a22, TIMBER = 0x8a5a3c;
const FOLK = [
  { top: 0x3f7fd0, kind: 'dungarees', hat: 'straw' },                    // the farmer, with a pitchfork
  { top: 0xb58be0, kind: 'dress', hat: 'bow', specs: true },             // granny, with her handbag
  { top: 0xe5483b, kind: 'jumper', hat: 'cap', s: 0.62 },                // a calf with a balloon
  { top: 0x5ac8a0, kind: 'apron', hat: 'chef' },                         // the cook from the milk bar, with a bottle of milk
  { top: 0x4fae56, kind: 'jumper', hat: 'flower', brown: true },         // a brown cow with a bunch of flowers
  { top: 0xe5483b, kind: 'dungarees', hat: 'cap', brown: true },         // the farmhand, with a bucket
];
// One of the townsfolk. The right arm is a separate part (named 'arm') so that it can wave.
const cowFolk = (v) => prefab('cowfolk' + v, () => {
  const b = new Builder(0.86), g = new THREE.Group(), P = FOLK[v], s = P.s || 1, hx = -0.63 * s, hy = 0.96 * s;
  cowInto(b, 0, 0, 0, 0, s, { ...P, arm: false });
  if (v === 0) { b.cyl(0.03, 0.03, 2.2, TIMBER, hx - 0.05, 1.1, 0.05, 0, 0, 0, { seg: 6 }).box(0.26, 0.03, 0.03, 0x9aa6ae, hx - 0.05, 2.2, 0.05); for (const dx of [-0.11, 0, 0.11]) b.cyl(0.015, 0.015, 0.34, 0x9aa6ae, hx - 0.05 + dx, 2.37, 0.05, 0, 0, 0, { seg: 4 }); }
  else if (v === 1) b.box(0.3, 0.24, 0.12, 0xd2302c, hx, hy - 0.26, 0.05).tor(0.1, 0.018, 0xd2302c, hx, hy - 0.12, 0.05, 0, 0, 0, { arc: PI, seg: 8 });
  else if (v === 2) b.cyl(0.008, 0.008, 1.3, 0xffffff, hx, hy + 0.65, 0.02, 0, 0, 0, { seg: 4 }).sph(0.3, 0xffd23f, hx, hy + 1.56, 0.02, 1, 1.15, 1, { seg: 10 });
  else if (v === 3) bottleInto(b, hx, hy - 0.1, 0.1, 0.5);
  else if (v === 4) for (let i = 0; i < 5; i++) b.cyl(0.012, 0.012, 0.4, 0x3f9a4a, hx + (i - 2) * 0.04, hy + 0.16, 0.08, 0, 0, (i - 2) * -0.12, { seg: 4 }).sph(0.065, [0xff5a8a, 0xffd23f, 0xffffff, 0xb07bff, 0xff8a3c][i], hx + (i - 2) * 0.075, hy + 0.38, 0.08, 1, 1, 1, { seg: 6 });
  else b.cyl(0.2, 0.15, 0.3, 0x9aa6ae, hx, hy - 0.3, 0.05, 0, 0, 0, { seg: 10 }).tor(0.19, 0.015, 0x6a747c, hx, hy - 0.15, 0.05, 0, 0, 0, { arc: PI, seg: 8 });
  g.add(b.build({ cast: true }));
  const ab = new Builder(0.86);
  ab.cap(0.09, 0.42, P.kind === 'dungarees' ? COW_W : P.top, 0, 0.3, 0, 0, 0, 0, { seg: 7 }).sph(0.1, HOOF, 0, 0.6, 0, 1, 1, 1, { seg: 7 });
  const arm = ab.build({ cast: true }); arm.name = 'arm'; arm.position.set(0.42 * s, 1.42 * s, 0.02 * s); arm.scale.setScalar(s); arm.rotation.z = -0.7; g.add(arm);
  return g;
});
// Meadow beside the pier: grass, buttercups and daisies, with a cobbled kerb.
const mooGround = () => prefab('mooGround', () => {
  const b = new Builder(0.86), rng = makeRng(1711), G1 = 0x79c452, G2 = 0x62b143, P = 0xe6cfa0;
  b.box(46, 3.4, CHUNK, 0x7a5636, DECK_HALF + 23, -1.95, -CHUNK / 2);
  // mown in stripes, light and dark, with a gravel path beside the boards
  for (let i = 0; i < 10; i++) b.box(42.4, 0.3, 4.0, i % 2 ? G1 : G2, DECK_HALF + 24.0, -0.12, -2 - i * 4, 0, 0, 0, { sharp: true });
  b.box(2.5, 0.26, CHUNK, P, DECK_HALF + 1.5, -0.14, -CHUNK / 2, 0, 0, 0, { sharp: true });
  for (let i = 0; i < 26; i++) b.cyl(0.26 + (i % 3) * 0.07, 0.3 + (i % 3) * 0.07, 0.06, [0xd2b884, 0xf4e4c0, 0xc9ab78][i % 3], DECK_HALF + 0.75 + ((i * 7) % 5) * 0.38, 0.0, -0.8 - i * 1.53, 0, i, 0, { seg: 7, sharp: true });
  for (let i = 0; i < 20; i++) b.box(0.36, 0.24, 1.86, i % 2 ? 0xffffff : 0xd2473a, DECK_HALF + 0.17, 0.04, -1 - i * 2, 0, 0, 0, { sharp: true });      // a painted kerb
  // a bank of flowers in clumps along the edge of the grass
  for (let i = 0; i < 15; i++) {
    const x = DECK_HALF + 3.0 + (i % 3) * 0.35, z = -1.3 - i * 2.66, c = [0xff5a8a, 0xffd23f, 0xffffff, 0xff8a3c, 0xb07bff][i % 5];
    b.sph(0.52, i % 2 ? 0x4f9f3a : 0x5fb045, x, 0.08, z, 1, 0.62, 1.3, { seg: 7 });
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + i; rdDot(b, 0.15, c, x + Math.cos(a) * 0.32, 0.4 + (k % 2) * 0.06, z + Math.sin(a) * 0.44, 1, 0.6, 1); }
  }
  for (let i = 0; i < 18; i++) { const x = DECK_HALF + 4 + rng() * 14, z = -rng() * CHUNK; for (let k = 0; k < 4; k++) b.cone(0.09, 0.5, k % 2 ? 0x4f9f3a : 0x8fd662, x + (k - 1.5) * 0.12, 0.2, z + (k % 2) * 0.1, 0, 0, (k - 1.5) * -0.28, { seg: 3 }); }
  return b.build();
});
// Rolling green hills with round trees on top, haystacks, and now and then a hill with a coat like a cow's.
const mooHills = (v) => prefab('moohills' + v, () => {
  const b = new Builder(0.84), rng = makeRng(1720 + v);
  for (let i = 0; i < 6; i++) {
    const cx = 28 + rng() * 15, cz = -rng() * CHUNK, sx = 8 + rng() * 6, sy = 3 + rng() * 3.5 + (cx - 28) * 0.28, sz = 8 + rng() * 5, cow = i === 2 + v;
    b.sph(1, cow ? COW_W : [GRASS, GRASS_L, GRASS_D][i % 3], cx, 0, cz, sx, sy, sz, { seg: 10 });
    if (cow) for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.4, u = 0.45 + (k % 3) * 0.14; b.sph(1, COW_B, cx - Math.abs(Math.cos(a)) * sx * u * 0.87, sy * Math.sqrt(1 - u * u) * 0.87, cz + Math.sin(a) * sz * u * 0.87, sx * 0.2, sy * 0.2, sz * 0.2, { seg: 8 }); }
    else for (let k = 0; k < 2; k++) { const tx = cx + (k ? 2.5 : -2) - 1.5, tz = cz + (k ? -2 : 2.4), ty = sy * 0.93; b.cyl(0.22, 0.3, 1.8, 0x7a5232, tx, ty + 0.6, tz, 0, 0, 0, { seg: 6 }).sph(1.5, k ? 0x3f9a4a : 0x4fae56, tx, ty + 2.4, tz, 1, 0.9, 1, { seg: 8 }).sph(1.0, k ? 0x4fae56 : 0x3f9a4a, tx + 0.9, ty + 2.0, tz + 0.4, 1, 0.9, 1, { seg: 7 }); }
  }
  for (let i = 0; i < 3; i++) { const x = 20 + rng() * 6, z = -5 - i * 13 - rng() * 4; b.cyl(1.3, 1.6, 1.6, STRAW, x, 0.8, z, 0, 0, 0, { seg: 10 }).sph(1.3, STRAW, x, 1.6, z, 1, 0.75, 1, { seg: 9 }).cyl(0.04, 0.04, 0.7, TIMBER, x, 2.8, z, 0, 0, 0, { seg: 4 }); }
  return b.build({ receive: false });
});
// The red barn, with one of the townsfolk waving from the hayloft, and a silo beside it; the front faces +z.
const mooBarn = () => prefab('moobarn', () => {
  const b = new Builder(0.86);
  b.box(8, 4.4, 6.4, BARN, 0, 2.2, 0);
  for (const sx of [-1, 1]) b.box(5.1, 0.24, 7.0, 0x5a4a42, sx * 2.05, 5.8, 0, 0, 0, sx * -0.6).box(5.0, 0.2, 0.14, 0xffffff, sx * 2.0, 5.72, 3.27, 0, 0, sx * -0.6).box(0.2, 4.4, 0.2, 0xffffff, sx * 4.0, 2.2, 3.2);
  b.flat([[[-4, 4.4, 3.2], [4, 4.4, 3.2], [0, 7.14, 3.2]], [[4, 4.4, -3.2], [-4, 4.4, -3.2], [0, 7.14, -3.2]]], BARN);
  b.box(1.0, 0.8, 1.0, 0xffffff, 0, 7.4, 0).cone(0.95, 0.8, 0x5a4a42, 0, 8.2, 0, 0, PI / 4, 0, { seg: 4 });
  b.box(3.0, 3.0, 0.12, BARN_D, 0, 1.5, 3.22).box(3.3, 0.16, 0.18, 0xffffff, 0, 3.06, 3.24).box(0.1, 3.0, 0.16, 0xffffff, 0, 1.5, 3.26);
  for (const sx of [-1, 1]) { b.box(0.16, 3.0, 0.18, 0xffffff, sx * 1.58, 1.5, 3.24); for (const d of [-1, 1]) b.box(0.12, 3.3, 0.14, 0xffffff, sx * 0.76, 1.5, 3.3, 0, 0, d * 0.44); }
  b.box(1.6, 1.3, 0.1, 0x3a1d14, 0, 4.95, 3.22).box(1.9, 0.14, 0.16, 0xffffff, 0, 5.65, 3.26);
  b.box(2.3, 0.12, 1.1, TIMBER, 0, 3.2, 3.6).box(2.0, 1.25, 0.9, STRAW, 0, 3.88, 3.55);
  for (let i = 0; i < 7; i++) b.box(0.05, 0.03, 0.3, STRAW_D, -0.8 + i * 0.27, 4.52, 3.6 + (i % 3) * 0.1, 0, i, 0);
  cowInto(b, 0, 3.3, 3.3, 0, 0.8, { top: 0xf2c230, kind: 'jumper', hat: 'straw' });
  b.cyl(1.5, 1.5, 7.4, 0xdfe6ee, -6, 3.7, -0.4, 0, 0, 0, { seg: 14 }).sph(1.5, BARN, -6, 7.4, -0.4, 1, 0.62, 1, { seg: 12 });
  for (const y of [1.5, 3.5, 5.5]) b.tor(1.51, 0.05, 0x9aa6ae, -6, y, -0.4, PI / 2, 0, 0, { seg: 14 });
  for (const [x, z] of [[4.9, 2.6], [5.0, 1.3]]) baleInto(b, 1.6, 0.85, 1.1, x, 0, z, 0.2);
  baleInto(b, 1.5, 0.85, 1.05, 4.95, 0.85, 1.95, -0.1);
  const g = new THREE.Group(); g.add(b.build({ cast: true, material: MAT.double }));
  const s = signMesh('DAIRY', 2.0, 0.6, '#fffdf6', '#9a2a22', '#f2c230'); s.position.set(-2.7, 3.7, 3.22); g.add(s);
  return g;
});
// The milk bar: a building like a giant carton of milk, with the cook serving milkshakes at the hatch; the front faces +z.
const milkBar = () => prefab('milkbar', () => {
  const b = new Builder(0.86), BL = 0x5ab0f0;
  b.box(4.4, 4.6, 4.0, 0xfffdf6, 0, 2.3, 0).box(4.44, 1.0, 4.04, BL, 0, 0.5, 0);
  for (const sz of [-1, 1]) b.box(4.4, 0.16, 2.7, 0xfffdf6, 0, 5.47, sz * 1.0, sz * 0.72, 0, 0);
  b.box(4.4, 0.6, 0.14, BL, 0, 6.6, 0);
  b.flat([[[2.2, 4.6, 2], [2.2, 4.6, -2], [2.2, 6.35, 0]], [[-2.2, 4.6, -2], [-2.2, 4.6, 2], [-2.2, 6.35, 0]]], 0xfffdf6);
  for (const [x, y, r] of [[-1.6, 3.9, 0.36], [1.5, 4.1, 0.3], [1.8, 1.6, 0.26], [-1.75, 1.9, 0.22]]) b.sph(r, COW_B, x, y, 2.0, 1, 1.1, 0.08, { seg: 8 });
  for (const [z, y, r] of [[0.8, 3.4, 0.4], [-1.0, 2.2, 0.34], [-0.2, 3.9, 0.22]]) for (const sx of [-1, 1]) b.sph(r, COW_B, sx * 2.2, y, z * sx, 0.08, 1.1, 1, { seg: 8 });
  b.box(2.6, 1.5, 0.1, 0x3a2a22, 0, 2.5, 2.0);
  for (let i = 0; i < 6; i++) b.box(0.5, 0.06, 1.0, i % 2 ? 0xfffdf6 : 0xd2302c, -1.25 + i * 0.5, 3.45, 2.42, 0.36, 0, 0);
  b.box(2.9, 1.25, 0.7, 0xb07a4a, 0, 0.62, 2.55).box(3.1, 0.1, 0.9, 0xfffdf6, 0, 1.3, 2.55);
  cowInto(b, 0, 0.2, 2.06, 0, 0.95, { top: 0x5ac8a0, kind: 'apron', hat: 'chef' });
  for (const [x, c] of [[-1.1, 0xff9fd0], [-0.75, 0xfff0d8], [1.0, 0xb98552]]) b.cyl(0.11, 0.08, 0.32, c, x, 1.51, 2.7, 0, 0, 0, { seg: 8 }).sph(0.11, 0xffffff, x, 1.7, 2.7, 1, 0.8, 1, { seg: 7 }).cyl(0.012, 0.012, 0.3, 0xd2302c, x + 0.04, 1.8, 2.7, 0, 0, -0.3, { seg: 4 });
  for (const x of [-1.0, 1.0]) b.cyl(0.26, 0.26, 0.1, 0xd2302c, x, 0.85, 3.5, 0, 0, 0, { seg: 10 }).cyl(0.04, 0.04, 0.8, 0xdfe6ee, x, 0.4, 3.5, 0, 0, 0, { seg: 6 }).cyl(0.22, 0.22, 0.04, 0xdfe6ee, x, 0.02, 3.5, 0, 0, 0, { seg: 10 });
  const g = new THREE.Group(); g.add(b.build({ cast: true, material: MAT.double }));
  const s = signMesh('MILKSHAKES', 3.4, 0.6, '#5ab0f0', '#fffdf6', '#fffdf6'); s.position.set(0, 4.15, 2.02); g.add(s);
  return g;
});
// A windmill; the sails are a separate part (named 'whirl') that turns.
const mooMill = () => prefab('moomill', () => {
  const b = new Builder(0.86), g = new THREE.Group();
  b.cyl(1.0, 1.7, 6.6, 0xfffdf6, 0, 3.3, 0, 0, 0, 0, { seg: 10 }).sph(1.08, BARN, 0, 6.6, 0, 1, 0.85, 1, { seg: 10 }).cyl(0.16, 0.16, 1.3, TIMBER, 0, 6.4, 0.9, PI / 2, 0, 0, { seg: 6 });
  b.box(0.9, 1.7, 0.2, BARN_D, 0, 0.85, 1.62, -0.1, 0, 0).box(0.7, 0.8, 0.2, 0x7fc8f0, 0, 3.6, 1.3, -0.1, 0, 0).box(0.84, 0.1, 0.24, BARN, 0, 3.15, 1.36, -0.1, 0, 0);
  b.cyl(1.9, 2.0, 0.3, 0xc4bcae, 0, 0.15, 0, 0, 0, 0, { seg: 12 });
  g.add(b.build({ cast: true }));
  const sb = new Builder(0.9);
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a);
    sb.box(0.14, 4.0, 0.08, TIMBER, -s * 2.0, c * 2.0, 0, 0, 0, a).box(0.9, 2.9, 0.04, 0xfff6e0, 0.52 * c - 2.4 * s, 0.52 * s + 2.4 * c, 0, 0, 0, a);
    for (let k = 0; k < 4; k++) sb.box(0.9, 0.05, 0.06, TIMBER, 0.52 * c - (1.2 + k * 0.8) * s, 0.52 * s + (1.2 + k * 0.8) * c, 0, 0, 0, a);
  }
  sb.sph(0.26, BARN, 0, 0, 0.05, 1, 1, 0.6, { seg: 8 });
  const sails = sb.build({ cast: true, material: MAT.double }); sails.name = 'whirl'; sails.position.set(0, 6.4, 1.6); g.add(sails);
  return g;
});
// The Moo Town band on their little stage: banjo, squeeze box and drum.
const cowBand = () => prefab('cowband', () => {
  const b = new Builder(0.86);
  b.cyl(3.4, 3.6, 0.5, 0xfffdf6, 0, 0.25, 0, 0, 0, 0, { seg: 14 }).cyl(3.45, 3.45, 0.1, BARN, 0, 0.5, 0, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 5; i++) { const a = PI + i * (PI / 4); b.cyl(0.08, 0.08, 3.0, 0xfffdf6, Math.cos(a) * 3.2, 2.05, Math.sin(a) * 3.2, 0, 0, 0, { seg: 6 }); }
  b.cone(3.9, 1.4, BARN, 0, 4.25, 0, 0, 0, 0, { seg: 14 }).sph(0.2, 0xffc928, 0, 5.05, 0, 1, 1, 1, { seg: 7 });
  cowInto(b, -1.5, 0.55, 0.6, 0.3, 1, { top: 0xf2c230, kind: 'dungarees', hat: 'straw', arm: false });
  b.cyl(0.3, 0.3, 0.08, 0xfff6e0, -1.2, 1.55, 1.05, PI / 2, 0.3, 0, { seg: 12 }).box(0.08, 0.05, 0.8, TIMBER, -1.55, 1.75, 1.0, 0, 1.87, 0.5).cap(0.08, 0.36, COW_W, -1.2, 1.75, 0.9, 0, 0, 1.0, { seg: 6 });
  cowInto(b, 0.2, 0.55, -0.4, 0, 1, { top: 0xe5483b, kind: 'jumper', hat: 'cap', brown: true, arm: false });
  b.box(0.5, 0.5, 0.3, 0xd2302c, 0.2, 1.72, 0.05).box(0.14, 0.56, 0.34, 0x2a2420, -0.1, 1.72, 0.05).box(0.14, 0.56, 0.34, 0x2a2420, 0.5, 1.72, 0.05).cap(0.08, 0.3, 0xe5483b, 0.66, 1.9, 0.0, 0, 0, 0.9, { seg: 6 });
  cowInto(b, 1.8, 0.55, 0.7, -0.4, 0.95, { top: 0x5ab0f0, kind: 'dress', hat: 'flower', arm: false });
  b.cyl(0.5, 0.5, 0.4, BARN, 1.5, 1.2, 1.5, PI / 2 - 0.3, -0.4, 0, { seg: 14 }).cyl(0.46, 0.46, 0.42, 0xfff6e0, 1.5, 1.2, 1.5, PI / 2 - 0.3, -0.4, 0, { seg: 14 }).cap(0.08, 0.3, 0x5ab0f0, 2.16, 1.75, 1.0, 0.9, 0, 0, { seg: 6 });
  return b.build({ cast: true });
});
// Trees and things on the green: an oak, an apple tree, bales of hay, milk churns and sunflowers.
const mooTree = (v) => prefab('mootree' + v, () => {
  const b = new Builder(0.86);
  if (v < 2) {
    b.cyl(0.26, 0.36, 2.2, 0x7a5232, 0, 1.1, 0, 0, 0, 0, { seg: 7 });
    for (const [x, y, z, r] of [[0, 3.6, 0, 1.6], [-1.1, 3.1, 0.3, 1.1], [1.1, 3.2, -0.2, 1.15], [0.2, 4.5, 0.2, 1.05], [0.3, 3.0, 0.9, 0.95]]) b.sph(r, v ? 0x4fae56 : 0x3f9a4a, x, y, z, 1, 0.9, 1, { seg: 9 });
    if (v) for (let i = 0; i < 9; i++) { const a = i * 2.4, yy = 2.8 + (i % 4) * 0.5; b.sph(0.14, 0xe5283b, Math.cos(a) * 1.5, yy, Math.sin(a) * 1.4, 1, 1, 1, { seg: 6 }); }
  } else if (v === 2) { baleInto(b, 1.6, 0.85, 1.1, 0, 0, 0, 0.2); baleInto(b, 1.6, 0.85, 1.1, 1.75, 0, 0.2, -0.1); baleInto(b, 1.5, 0.85, 1.05, 0.9, 0.85, 0.1, 0.4); }
  else if (v === 3) { churnInto(b, 0, 0, 0, 1.2); churnInto(b, 0.85, 0, 0.3, 1.05); churnInto(b, 0.35, 0, 0.8, 0.9); }
  else for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.6, z = (i % 2) * 0.3, h = 2.0 + i * 0.35;
    b.cyl(0.04, 0.05, h, 0x3f9a4a, x, h / 2, z, 0, 0, 0, { seg: 5 }).cyl(0.2, 0.2, 0.08, 0x6a4326, x, h, z + 0.05, PI / 2, 0, 0, { seg: 9 });
    for (let k = 0; k < 9; k++) b.sph(0.13, 0xffd23f, x + Math.cos(k * 0.7) * 0.3, h + Math.sin(k * 0.7) * 0.3, z + 0.03, 1, 1, 0.3, { seg: 5 });
    b.sph(0.2, 0x4fae56, x + 0.2, h * 0.5, z, 1.4, 0.3, 0.8, { seg: 6 });
  }
  return b.build({ cast: true, receive: false });
});
// The pier's railing done as a ranch fence: white rails and crosses, a red top rail, and a cowbell on every big post.
const rdRanchRail = () => prefab('rdranchrail', () => {
  const b = new Builder(0.88), W = 0xfffdf6, S = { sharp: true };
  for (let i = 0; i < 10; i++) {
    const z = -2 - i * 4; b.box(0.26, 1.3, 0.26, W, 0, 0.65, z).box(0.34, 0.12, 0.34, 0xd2473a, 0, 1.34, z).cyl(0.1, 0.16, 0.24, 0xffc83a, 0.2, 0.92, z, 0, 0, 0, { seg: 8, sharp: true }); rdDot(b, 0.05, 0x6a5030, 0.2, 0.78, z);
    for (const s of [-1, 1]) b.box(0.07, 0.11, 4.0, W, 0, 0.6, z - 2, s * 0.2, 0, 0, S);
  }
  b.box(0.15, 0.13, CHUNK, 0xd2473a, 0, 1.12, -CHUNK / 2, 0, 0, 0, S).box(0.1, 0.12, CHUNK, W, 0, 0.16, -CHUNK / 2, 0, 0, 0, S);
  return b.build({ cast: true });
});
// The town's lamp-post: a stout timber post standing in a milk churn, a yoke with a glowing milk-bottle lantern at each end, and a cow's head on top.
const rdCowLamp = () => prefab('rdcowlamp', () => {
  const b = new Builder(0.84); b.detail = 0.7;
  b.cyl(0.3, 0.34, 0.6, 0xc9d6de, 0, 0.3, 0, 0, 0, 0, { seg: 12 }).cyl(0.2, 0.3, 0.16, 0xc9d6de, 0, 0.68, 0, 0, 0, 0, { seg: 12 }).tor(0.33, 0.03, 0x8fa2ae, 0, 0.45, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 });
  b.cyl(0.09, 0.11, 3.1, 0xfffaf2, 0, 2.2, 0, 0, 0, 0, { seg: 9 }); for (const [y, a] of [[1.2, 0.3], [1.75, 2.4], [2.3, 4.2], [2.95, 0.9], [3.4, 3.3]]) rdDot(b, 0.12, COW_B, Math.sin(a) * 0.05, y, Math.cos(a) * 0.05, 1, 1.3, 1);
  b.add(...rdTube([[-0.72, 3.62, 0], [-0.4, 3.84, 0], [0, 3.74, 0], [0.4, 3.84, 0], [0.72, 3.62, 0]], () => 0.055, 6, [0x8a5a3c]));
  for (const sx of [-1, 1]) b.cyl(0.13, 0.13, 0.26, 0xfff3c4, sx * 0.68, 3.28, 0, 0, 0, 0, { seg: 10, glow: true, grad: 0.85 }).cyl(0.06, 0.13, 0.12, 0xfff3c4, sx * 0.68, 3.46, 0, 0, 0, 0, { seg: 10, glow: true, grad: 1 }).cyl(0.09, 0.09, 0.08, 0xd2302c, sx * 0.68, 3.55, 0, 0, 0, 0, { seg: 8 }).cyl(0.15, 0.15, 0.05, 0x8a5a3c, sx * 0.68, 3.13, 0, 0, 0, 0, { seg: 9 });
  b.detail = 0.5; rdCowHeadInto(b, 0, 4.12, 0.04, 0.72);
  b.cyl(0.26, 0.18, 0.2, 0xd2473a, 0, 2.5, 0.28, 0, 0, 0, { seg: 9 }); for (let i = 0; i < 7; i++) rdDot(b, 0.11, [0xff5a8a, 0xffd23f, 0xffffff, 0x4fae56][i % 4], Math.cos(i * 0.9) * 0.15, 2.64 + (i % 2) * 0.05, 0.28 + Math.sin(i * 0.9) * 0.15);
  return b.build({ cast: true });
});
// Bunting for a town of cows: patched flags, and a bell now and then.
const rdMooBunting = () => prefab('rdmoobunting', () => {
  const b = new Builder(1), N = 16, Y = (t) => -2 * t * (1 - t);
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, m = (t0 + t1) / 2, z = -m * 20, y = Y(m), z0 = -t0 * 20 - 0.1, z1 = -t1 * 20 + 0.1;
    b.box(0.02, 0.02, 20 / N, 0x8a5a3c, 0, y, z, Math.atan2(Y(t1) - Y(t0), 20 / N), 0, 0, { sharp: true });
    if (i % 4 === 3) { b.cyl(0.09, 0.19, 0.28, 0xffc83a, 0, y - 0.2, z, 0, 0, 0, { seg: 8 }); rdDot(b, 0.06, 0x6a5030, 0, y - 0.36, z); continue; }
    const cow = i % 4 !== 1; b.flat([[[0, Y(t0), z0], [0, Y(t1), z1], [0, y - 0.62, z]]], cow ? 0xffffff : [0xd2473a, 0x4f9fe8, 0x4fae56][(i >> 2) % 3]);
    if (cow) for (const [dz, dy, r] of [[-0.18, -0.12, 0.11], [0.2, -0.1, 0.09], [0.02, -0.32, 0.09]]) b.cyl(r, r, 0.03, COW_B, 0, y + dy, z + dz, 0, 0, PI / 2, { seg: 6, sharp: true });
  }
  return b.build({ material: MAT.double, receive: false });
});
// A little red tractor with one of the farm hands at the wheel, pulling a cart of hay. It faces +z.
const rdTractor = () => prefab('rdtractor', () => {
  const b = new Builder(0.84); b.detail = 0.75; const R = 0xe0483a, RD = 0xb0342c, Y = 0xffc83a, K = 0x2a2d34;
  const wheel = (x, y, z, r, w) => { b.cyl(r, r, w, K, x, y, z, 0, 0, PI / 2, { seg: 16 }).cyl(r * 0.6, r * 0.6, w + 0.06, Y, x, y, z, 0, 0, PI / 2, { seg: 12 }).cyl(r * 0.2, r * 0.2, w + 0.14, RD, x, y, z, 0, 0, PI / 2, { seg: 8 }); for (let i = 0; i < 10; i++) b.box(w + 0.05, r * 0.16, r * 0.2, 0x3a3e46, x, y + Math.cos(i * 0.628) * r, z + Math.sin(i * 0.628) * r, i * 0.628, 0, 0, { sharp: true }); };
  b.box(1.3, 0.9, 2.2, R, 0, 1.45, 1.2).box(1.36, 0.14, 2.3, Y, 0, 1.0, 1.2).box(1.0, 0.7, 0.1, 0xe8eef4, 0, 1.45, 2.32); for (let i = 0; i < 4; i++) b.box(0.08, 0.66, 0.06, K, -0.33 + i * 0.22, 1.45, 2.38, 0, 0, 0, { sharp: true });
  b.sph(0.19, 0xfff3c0, -0.44, 1.98, 2.2, 1, 1, 0.7, { seg: 9, glow: true, grad: 1 }).sph(0.19, 0xfff3c0, 0.44, 1.98, 2.2, 1, 1, 0.7, { seg: 9, glow: true, grad: 1 }).cyl(0.09, 0.09, 1.2, K, 0.36, 2.4, 1.5, 0, 0, 0, { seg: 8 }).cyl(0.13, 0.09, 0.2, 0xe8eef4, 0.36, 3.05, 1.5, 0, 0, 0, { seg: 8 });
  b.box(1.7, 0.7, 1.6, R, 0, 1.2, -0.5); for (const sx of [-1, 1]) { wheel(sx * 1.12, 1.05, -0.5, 1.05, 0.46); wheel(sx * 0.95, 0.58, 1.75, 0.58, 0.34); b.tor(1.2, 0.12, R, sx * 1.12, 1.05, -0.5, 0, PI / 2, 0, { arc: PI, seg: 12, tseg: 5 }); }
  for (const sx of [-1, 1]) for (const sz of [-1.2, 0.35]) b.cyl(0.05, 0.05, 2.2, K, sx * 0.78, 2.6, sz, 0, 0, 0, { seg: 6 }); b.box(2.0, 0.16, 2.1, R, 0, 3.75, -0.42).box(2.1, 0.08, 2.2, Y, 0, 3.64, -0.42);
  cowInto(b, 0, 1.0, -0.6, 0, 0.98, { top: 0x4f9fe8, kind: 'dungarees', hat: 'straw' });
  b.tor(0.3, 0.05, K, 0, 2.2, 0.2, -0.9, 0, 0, { seg: 12, tseg: 5 });
  b.box(2.2, 0.2, 3.0, 0x9a6a40, 0, 0.95, -3.6).box(0.12, 0.12, 1.2, K, 0, 0.8, -1.7); for (const sx of [-1, 1]) { b.box(0.1, 0.6, 3.0, 0xb98050, sx * 1.1, 1.3, -3.6); wheel(sx * 1.28, 0.6, -3.7, 0.6, 0.26); }
  rdBaleInto(b, 2.0, 0.8, 1.3, 0, 1.05, -2.9, 0.05); rdBaleInto(b, 2.0, 0.8, 1.3, 0, 1.05, -4.3, -0.05); rdBaleInto(b, 1.8, 0.75, 1.2, 0.05, 1.85, -3.6, 0.1);
  return b.build({ cast: true });
});
// The vegetable patch: rows of enormous carrots, cabbages, pumpkins and a sign with a carrot on it. It runs along z, 9 m long.
const rdVegPatch = () => prefab('rdvegpatch', () => {
  const b = new Builder(0.84); b.detail = 0.75; const E = 0x7a5030;
  for (let r = 0; r < 3; r++) {
    const x = r * 1.35; b.cap(0.42, 8.6, r % 2 ? E : 0x8a5c38, x, 0.02, 0, PI / 2, 0, 0, { seg: 8 });
    for (let i = 0; i < 6; i++) {
      const z = -3.8 + i * 1.5;
      if (r === 0) { b.cone(0.3, 0.9, 0xff8a2a, x, 0.42, z, PI, 0, 0, { seg: 9 }).sph(0.3, 0xff8a2a, x, 0.86, z, 1, 0.45, 1, { seg: 9 }); for (let k = 0; k < 5; k++) b.cone(0.09, 0.75, k % 2 ? 0x4fae3f : 0x7fd05a, x + Math.cos(k * 1.26) * 0.12, 1.25, z + Math.sin(k * 1.26) * 0.12, Math.sin(k * 1.26) * 0.4, 0, -Math.cos(k * 1.26) * 0.4, { seg: 4 }); }
      else if (r === 1) { b.sph(0.42, 0xa8dd72, x, 0.6, z, 1, 0.9, 1, { seg: 9 }); for (let k = 0; k < 6; k++) b.sph(0.36, k % 2 ? 0x6fbf4a : 0x86cc58, x + Math.cos(k * 1.05) * 0.36, 0.5, z + Math.sin(k * 1.05) * 0.36, 0.75, 1, 0.75, { seg: 6 }); }
      else { for (let k = 0; k < 6; k++) b.sph(0.36, k % 2 ? 0xff9a3c : 0xf5832a, x + Math.cos(k * 1.05) * 0.24, 0.62, z + Math.sin(k * 1.05) * 0.24, 0.8, 1, 0.8, { seg: 7 }); b.cyl(0.06, 0.1, 0.26, 0x5a8a3a, x, 1.06, z, 0.2, 0, 0.2, { seg: 5 }); }
    }
  }
  return b.build({ cast: true });
});
// The duck pond, with lily pads, bulrushes and a family of ducks.
const rdDuckPond = () => prefab('rdduckpond', () => {
  const b = new Builder(0.88);
  b.cyl(3.4, 3.6, 0.2, 0xd9c08a, 0, 0.04, 0, 0, 0, 0, { seg: 20 }).cyl(3.1, 3.1, 0.12, 0x4fb8e8, 0, 0.1, 0, 0, 0, 0, { seg: 20 }).cyl(2.2, 2.2, 0.03, 0x86d4f4, 0.3, 0.17, 0.2, 0, 0, 0, { seg: 16 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7; b.add(new THREE.DodecahedronGeometry(0.34 + (i % 3) * 0.12), i % 2 ? 0xc4bcae : 0xa8a094, Math.cos(a) * 3.4, 0.12, Math.sin(a) * 3.4, i, i * 2, 0); }
  const duck = (x, z, s, a, c) => b.at(x, 0.16, z, a, () => { b.sph(0.42, c, 0, 0.24, 0, 1.3, 0.8, 0.95, { seg: 10 }).cone(0.2, 0.4, c, -0.56, 0.4, 0, 0, 0, 0.9, { seg: 6 }).sph(0.27, c === 0xffffff ? 0xffffff : c, 0.42, 0.72, 0, 1, 1, 1, { seg: 9 }).sph(0.13, 0xff8a2a, 0.7, 0.68, 0, 1.2, 0.45, 0.9, { seg: 7 }); for (const sz of [-1, 1]) b.sph(0.05, 0x1b1f24, 0.56, 0.8, sz * 0.18, 1, 1, 1, { seg: 5 }).sph(0.26, c === 0xffffff ? 0xe6edf2 : 0xf2b92a, -0.08, 0.36, sz * 0.32, 1.2, 0.7, 0.4, { seg: 7 }); }, s);
  duck(-0.6, 0.3, 1.25, -0.5, 0xffffff); duck(0.9, 0.9, 0.6, -0.4, 0xffd84a); duck(1.6, 0.3, 0.6, -0.7, 0xffd84a); duck(0.5, 1.8, 0.6, -0.3, 0xffd84a);
  for (const [x, z] of [[-1.8, -1.2], [1.2, -1.6], [-1.6, 1.6]]) { b.cyl(0.5, 0.5, 0.05, 0x4fae56, x, 0.2, z, 0, 0, 0, { seg: 9 }); for (let k = 0; k < 6; k++) b.cone(0.1, 0.34, 0xff9ac4, x + Math.cos(k) * 0.12, 0.34, z + Math.sin(k) * 0.12, Math.sin(k) * 0.6, 0, -Math.cos(k) * 0.6, { seg: 4 }); }
  for (let i = 0; i < 7; i++) { const x = 2.4 + (i % 3) * 0.26, z = -1.6 - (i % 4) * 0.28, h = 1.5 + (i % 3) * 0.4; b.cyl(0.03, 0.04, h, 0x5fa040, x, h / 2, z, 0, 0, (i - 3) * 0.03, { seg: 4 }).cap(0.09, 0.32, 0x7a4a2a, x, h, z, 0, 0, 0, { seg: 6 }); }
  return b.build({ cast: true });
});
// A length of white picket fence, running along z.
const picket = () => prefab('picket', () => {
  const b = new Builder(0.86);
  for (let i = 0; i < 16; i++) b.box(0.05, 0.86, 0.16, 0xffffff, 0, 0.45, -0.25 - i * 0.5).cone(0.09, 0.14, 0xffffff, 0, 0.94, -0.25 - i * 0.5, 0, PI / 4, 0, { seg: 4 });
  for (const y of [0.3, 0.68]) b.box(0.04, 0.08, 8, 0xf2f2ea, 0.03, y, -4);
  return b.build({ cast: true });
});
// The gate into town: a timber arch over the pier, with a pair of horns on top and cowbells hanging from it.
const ranchArch = () => prefab('rancharch', () => {
  const b = new Builder(0.9);
  for (const sx of [-1, 1]) {
    b.cyl(0.22, 0.26, 5.9, TIMBER, sx * 4.95, 2.95, 0, 0, 0, 0, { seg: 8 }).box(0.7, 0.3, 0.7, 0xc4bcae, sx * 4.95, 0.15, 0).box(0.2, 0.2, 1.7, TIMBER, sx * 4.3, 5.2, 0, 0, PI / 2, sx * 0.8);
    b.cyl(0.012, 0.012, 0.5, 0x6a747c, sx * 3.6, 5.4, 0, 0, 0, 0, { seg: 4 }).cyl(0.16, 0.26, 0.4, 0xffc928, sx * 3.6, 5.0, 0, 0, 0, 0, { seg: 8 }).sph(0.07, 0x6a747c, sx * 3.6, 4.78, 0, 1, 1, 1, { seg: 5 });
    b.cone(0.24, 1.3, HORN, sx * 0.85, 7.0, 0, 0, 0, sx * -0.75, { seg: 8 });
  }
  b.box(10.6, 0.34, 0.34, TIMBER, 0, 5.75, 0).sph(0.5, COW_W, 0, 6.5, 0, 1.3, 0.8, 0.6, { seg: 9 });
  const g = new THREE.Group(); g.add(b.build({ cast: true }));
  const s = signMesh('MOO TOWN', 3.2, 0.62, '#fffdf6', '#2a2420', '#d2302c'); s.position.set(0, 5.76, 0.19); g.add(s);
  return g;
});
// One of the townsfolk out fishing in a rowing boat.
const cowBoat = () => prefab('cowboat', () => {
  const b = new Builder(0.86), g = new THREE.Group();
  g.add(rowBoat(C.red));
  cowInto(b, 0, 0.1, -0.2, PI / 2, 0.8, { top: 0xf2c230, kind: 'jumper', hat: 'straw', arm: false });
  b.cyl(0.02, 0.012, 2.6, TIMBER, 1.3, 1.9, -0.2, 0, 0, -1.0, { seg: 5 }).cyl(0.005, 0.005, 2.2, 0xffffff, 2.4, 1.5, -0.2, 0, 0, 0, { seg: 3 }).sph(0.09, 0xd2302c, 2.4, 0.4, -0.2, 1, 1, 1, { seg: 6 });
  b.cap(0.07, 0.3, 0xf2c230, 0.36, 1.2, -0.2, 0, 0, -1.2, { seg: 6 });
  g.add(b.build({ cast: true }));
  return g;
});

// ---------- the Land of Mirrors ----------
import { tone, shardInto, stoneInto } from './obstacles.js';
// A plain pane of looking-glass for windows: blue sky fading to pearl, and two streaks of light (a handful of triangles).
const paneInto = (b, w, h, x, y, z, k = 0) => {
  const q = (ax, bx, cx, dx, y0, y1, c, dz) => b.flat([...[[[ax, y0, dz], [bx, y0, dz], [cx, y1, dz]], [[ax, y0, dz], [cx, y1, dz], [dx, y1, dz]]]], c, x, y, z, 0, 0, 0, { glow: true, grad: 1 });
  const W = w / 2, C3 = [0xdff3ff, 0xa8d6fb, 0x78bbf7, 0x5aa6f3];
  for (let i = 0; i < 4; i++) q(-W, W, W, -W, h * i / 4, h * (i + 1) / 4, C3[i], 0);
  const s0 = -W + w * (0.05 + (k * 0.37) % 0.2); q(s0, s0 + w * 0.2, s0 + w * 0.5, s0 + w * 0.3, h * 0.12, h * 0.94, 0xf4fbff, 0.012); q(s0 + w * 0.3, s0 + w * 0.37, s0 + w * 0.62, s0 + w * 0.55, h * 0.2, h * 0.86, 0xe6f5ff, 0.012);
};
// The lamp-post of the Land of Mirrors: a gold stem with rose bands, a round looking-glass at the top and two lit crystals hanging from its arms.
const mirrorLamp = () => prefab('mirrorLamp', () => {
  const b = new Builder(0.84), RO = 0xff7ab8; b.detail = 0.7;
  b.cyl(0.2, 0.26, 0.2, MGOLD_D, 0, 0.1, 0, 0, 0, 0, { sharp: true, seg: 10 }).sph(0.19, PEARL, 0, 0.3, 0, 1, 0.8, 1, { seg: 9 }).cyl(0.06, 0.12, 0.3, MGOLD, 0, 0.55, 0, 0, 0, 0, { sharp: true, seg: 9 });
  b.cyl(0.05, 0.065, 2.7, MGOLD, 0, 2.0, 0, 0, 0, 0, { sharp: true, seg: 8 });
  for (const y of [0.85, 1.7, 2.55]) b.cyl(0.095, 0.095, 0.09, RO, 0, y, 0, 0, 0, 0, { sharp: true, seg: 8 }).cyl(0.075, 0.075, 0.2, MGOLD_D, 0, y, 0, 0, 0, 0, { sharp: true, seg: 8 });
  for (const sx of [-1, 1]) {
    b.tor(0.3, 0.035, MGOLD, sx * 0.3, 3.1, 0, 0, 0, 0, { arc: PI, seg: 10, tseg: 5 }).sph(0.055, RO, sx * 0.6, 3.1, 0, 1, 1, 1, { seg: 6 });
    b.add(new THREE.OctahedronGeometry(1), (x, y, z, i) => [0xffffff, 0xffe9c0, 0xffd6ec, 0xfff6dc][Math.floor(i / 3) % 4], sx * 0.6, 2.8, 0, 0, 0.4, 0, 0.13, 0.26, 0.13, { glow: true, grad: 1 });
  }
  b.cyl(0.42, 0.42, 0.07, RO, 0, 3.86, 0, PI / 2, 0, 0, { sharp: true, seg: 20 }).tor(0.42, 0.055, MGOLD, 0, 3.86, 0, 0, 0, 0, { seg: 20, tseg: 6 });
  ovalGlassInto(b, 0.35, 0.35, 0, 3.86, 0.045); ovalGlassInto(b, 0.35, 0.35, 0, 3.86, -0.045);
  b.sph(0.09, PEARL, 0, 4.36, 0, 1, 1, 1, { seg: 7 });
  return b.build({ cast: true });
});
// Cut stones and little looking-glasses on a string.
const mirrorGarland = () => prefab('mirrorGarland', () => {
  const b = new Builder(1), N = 14, o = { glow: true, grad: 1 }, y = (t) => -2 * t * (1 - t);
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, tm = (t0 + t1) / 2, z = -tm * 20, yy = y(tm), c = GEMS[i % 5];
    b.box(0.018, 0.018, Math.hypot(20 / N, y(t1) - y(t0)), 0xe8c25a, 0, yy, z, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0, o);
    if (i % 2) b.cyl(0.2, 0.2, 0.03, MGOLD, 0, yy - 0.27, z, 0, 0, PI / 2, { seg: 12, ...o }).cyl(0.155, 0.155, 0.04, 0xcfeaff, 0, yy - 0.27, z, 0, 0, PI / 2, { seg: 12, ...o }).box(0.045, 0.05, 0.2, 0xffffff, 0, yy - 0.24, z, 0.7, 0, 0, o);
    else b.add(new THREE.OctahedronGeometry(1), (px, py, pz, k) => [c, tone(c, 0.5), tone(c, -0.18), tone(c, 0.25)][Math.floor(k / 3) % 4], 0, yy - 0.3, z, 0, 0.5, 0, 0.13, 0.27, 0.13, o);
  }
  return b.build({ receive: false });
});
// The water's edge beside the boards: pearl terraces like lily pads, with crystal flowers and rushes of glass growing on them.
const pearlBankInto = (b, v) => {
  const rng = makeRng(1840 + v);
  for (let i = 0; i < 6; i++) {
    const x = 6.5 + rng() * 1.9, z = -3.2 - i * 6.7 - rng() * 1.2, r = 1.0 + rng() * 0.75, y = WATER_Y;
    b.cyl(r, r + 0.12, 0.34, i % 2 ? 0xf6e2f4 : PEARL, x, y + 0.12, z, 0, 0, 0, { seg: 14 }).cyl(r * 0.66, r * 0.72, 0.24, i % 2 ? PEARL : 0xdcecff, x - 0.1, y + 0.38, z, 0, 0, 0, { seg: 12 }).tor(r + 0.04, 0.05, MGOLD, x, y + 0.27, z, PI / 2, 0, 0, { seg: 14, tseg: 4 });
    if (i % 3 === 0) { for (let k = 0; k < 4; k++) shardInto(b, x + (rng() - 0.5) * 0.8, y + 0.4, z + (rng() - 0.5) * 0.8, 1.0 + rng() * 1.5, 0.13 + rng() * 0.08, GEMS[(i + k + v) % 5], (rng() - 0.5) * 0.5, (rng() - 0.5) * 0.4); }
    else for (let k = 0; k < 2; k++) {
      // a crystal flower
      const fx = x + (k - 0.5) * 0.9, fz = z + (rng() - 0.5) * 0.7, h = 1.0 + rng() * 0.8, c = GEMS[(i + k * 2 + v) % 5], top = y + 0.4 + h;
      b.cyl(0.03, 0.045, h, 0x7fd8c0, fx, y + 0.4 + h / 2, fz, 0, 0, 0, { seg: 5 });
      for (let p = 0; p < 6; p++) { const a = p * PI / 3; b.add(new THREE.OctahedronGeometry(1), p % 2 ? c : tone(c, 0.4), fx + Math.cos(a) * 0.24, top + 0.06, fz + Math.sin(a) * 0.24, 0, -a, 0.35, 0.25, 0.06, 0.12, { glow: true, grad: 0.9 }); }
      b.sph(0.1, 0xffd86a, fx, top + 0.1, fz, 1, 1, 1, { seg: 6, glow: true, grad: 1 });
    }
  }
};
// Adds to a builder the mirror image of everything in it: left for right (sides), and upside down in the water.
// The upside-down copies keep their normals, so the reflection is lit exactly like the real thing.
function reflectInto(b, sides = true, waterY = WATER_Y) {
  for (const list of [b.solid, b.glowParts]) for (let pass = sides ? 0 : 1; pass < 2; pass++) {
    const m = list.length;
    for (let i = 0; i < m; i++) {
      const g = list[i].clone(), p = g.attributes.position, nm = g.attributes.normal;
      for (let k = 0; k < p.count; k++) { if (pass === 0) { p.setX(k, -p.getX(k)); nm.setX(k, -nm.getX(k)); } else p.setY(k, 2 * waterY - p.getY(k)); }
      const ix = g.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k]; ix[k] = ix[k + 1]; ix[k + 1] = t; }
      list.push(g);
    }
  }
}
const isleInto = (b, r) => {
  b.cyl(r, r + 0.5, 1.1, PEARL, 0, -2.65, 0, 0, 0, 0, { seg: 18 }).cyl(r - 0.5, r - 0.35, 0.3, 0xffffff, 0, -1.95, 0, 0, 0, 0, { seg: 18 }).tor(r, 0.1, MGOLD, 0, -2.1, 0, PI / 2, 0, 0, { seg: 18, tseg: 5 });
};
// A giant arched looking-glass in a gold frame; it faces +z.
const greatMirrorInto = (b) => {
  isleInto(b, 3.4);
  const V = 0x7a5ad8, RO = 0xff7ab8;
  b.box(5.2, 0.6, 1.0, V, 0, -1.6, 0).box(5.4, 0.16, 1.1, MGOLD, 0, -1.26, 0);
  for (const sx of [-1, 1]) {
    // twisted columns: a stack of beads, gold and rose by turns
    for (let i = 0; i < 9; i++) b.sph(0.34, i % 3 === 1 ? RO : i % 3 ? MGOLD_D : MGOLD, sx * 2.35, -0.9 + i * 0.62, 0, 1, 1.05, 1, { seg: 9 });
    b.box(0.95, 0.3, 0.95, V, sx * 2.35, 4.55, 0).box(1.05, 0.12, 1.05, MGOLD, sx * 2.35, 4.75, 0);
    // a scroll at the foot of each side
    b.tor(0.55, 0.16, MGOLD, sx * 3.1, -0.6, 0, 0, 0, 0, { seg: 14 }).tor(0.26, 0.12, MGOLD_D, sx * 3.0, -0.5, 0, 0, 0, 0, { seg: 10 });
    shardInto(b, sx * 2.35, 4.8, 0, 1.7, 0.26, GEMS[0], sx * -0.12);
  }
  b.box(4.3, 6.1, 0.12, V, 0, 1.55, -0.12).cyl(2.35, 2.35, 0.14, V, 0, 4.55, -0.12, PI / 2, 0, 0, { seg: 26 });
  b.tor(2.3, 0.26, MGOLD, 0, 4.6, 0, 0, 0, 0, { arc: PI, seg: 22 }).tor(2.62, 0.14, RO, 0, 4.6, -0.05, 0, 0, 0, { arc: PI, seg: 22 });
  paneInto(b, 4.1, 5.9, 0, -1.2, 0, 0.3); b.add(new THREE.CylinderGeometry(2.05, 2.05, 0.02, 20, 1, false, PI / 2, PI), 0x5aa6f3, 0, 4.68, 0, PI / 2, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
  for (let i = 0; i < 9; i++) { const a = (i + 0.5) * PI / 9; b.sph(0.17, i % 2 ? PEARL : MGOLD_D, Math.cos(a) * 2.32, 4.6 + Math.sin(a) * 2.32, 0.24, 1, 1, 1, { seg: 7 }); }
  // the crown on top: a fan of beads round a great stone
  for (let i = 0; i < 7; i++) { const a = PI * (i + 0.5) / 7; b.cap(0.15, 0.9, i % 2 ? RO : MGOLD, Math.cos(a) * 0.85, 7.1 + Math.sin(a) * 0.85, -0.05, 0, 0, a - PI / 2, { seg: 7 }); }
  stoneInto(b, 0, 6.75, 0.1, 0.9, GEMS[1]);
  sparkleInto(b, -1.1, 3.7, 0.2, 0.55); sparkleInto(b, 1.2, 0.8, 0.2, 0.34);
};
// A great round looking-glass on a stand, ringed with gems.
const roundMirrorInto = (b) => {
  isleInto(b, 2.9);
  b.cyl(0.4, 0.6, 2.0, MGOLD, 0, -0.8, -0.1, 0, 0, 0, { seg: 8 }).sph(0.6, MGOLD_D, 0, 0.1, -0.1, 1, 0.6, 1, { seg: 8 });
  b.cyl(3.0, 3.0, 0.2, MGOLD, 0, 3.1, -0.06, PI / 2, 0, 0, { seg: 28 }).tor(3.0, 0.22, MGOLD_D, 0, 3.1, 0, 0, 0, 0, { seg: 28 });
  ovalGlassInto(b, 2.72, 2.72, 0, 3.1, 0.06, 0.4);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.sph(0.2, GEMS[i % 5], Math.cos(a) * 3.0, 3.1 + Math.sin(a) * 3.0, 0.2, 1, 1, 1, { glow: true, seg: 6, grad: 0.8 }); }
  sparkleInto(b, 1.3, 4.4, 0.2, 0.45);
};
// Three tall panels that fold, like the mirror in a dressing room.
const panelInto = (b, w, h) => {
  b.box(w, h, 0.18, MGOLD, 0, -1.8 + h / 2, 0).box(w + 0.2, 0.25, 0.3, MGOLD_D, 0, -1.8 + h, 0).sph(0.3, MGOLD_D, 0, -1.5 + h, 0, 1.4, 1, 0.8, { seg: 7 });
  paneInto(b, w - 0.4, h - 0.4, 0, -1.6, 0.1, w);
};
const tripleMirrorInto = (b) => {
  isleInto(b, 3.8);
  b.at(0, 0, -0.5, 0, () => panelInto(b, 3.0, 6.4));
  for (const sx of [-1, 1]) b.at(sx * 1.5, 0, -0.5, sx * -0.75, () => b.at(sx * 1.25, 0, 0, 0, () => panelInto(b, 2.5, 5.6)));
  gemInto(b, 0, 4.9, -0.5, 0.9, GEMS[1]);
};
// Crystals growing from a pearl rock at the water's edge.
const SHARDS = [
  [[0, 0, 5.6, 1, 0], [-1.0, 0.3, 3.4, 0, 0.24], [1.0, 0.1, 3.9, 3, -0.2], [0.3, 0.9, 2.4, 2, -0.1], [-0.4, -0.8, 2.9, 4, 0.12]],
  [[0, 0, 4.4, 3, 0.06], [-0.9, 0.2, 2.8, 2, 0.26], [0.9, -0.2, 3.2, 0, -0.22], [0.1, 0.8, 2.0, 4, -0.05]],
  [[0, 0, 6.4, 0, -0.04], [-1.1, 0.2, 4.2, 4, 0.2], [1.1, 0.3, 3.0, 1, -0.26], [0.4, -0.9, 3.6, 2, -0.1], [-0.5, 0.9, 2.2, 3, 0.14]],
];
const crystalsInto = (b, v) => {
  b.sph(2.4, PEARL, 0, -2.7, 0, 1, 0.42, 1, { seg: 12 }).sph(1.1, 0xe4d6f6, 1.7, -2.6, 0.9, 1, 0.5, 1, { seg: 9 }).sph(0.9, 0xd6e8ff, -1.8, -2.6, 0.7, 1, 0.55, 1, { seg: 9 });
  for (const [x, z, h, i, rz] of SHARDS[v]) {
    const r = 0.26 + h * 0.055;
    shardInto(b, x, -2.2, z, h, r, GEMS[i], rz, z * -0.12);
    // a few small ones round the foot of each
    for (let k = 0; k < 2; k++) shardInto(b, x * 1.5 + (k - 0.5) * 0.7, -2.2, z * 1.3 + (k ? 0.6 : -0.5), h * (0.28 + k * 0.1), r * 0.5, GEMS[(i + k + 1) % 5], rz * 1.6 + (k - 0.5) * 0.3, z * -0.2);
  }
  sparkleInto(b, -0.9, 2.2, 0.6, 0.45); sparkleInto(b, 1.1, 0.8, 0.8, 0.28);
};
// The glass palace: pearl walls, looking-glass windows and a mirrored dome; the front faces +z.
const palaceInto = (b) => {
  const V = 0x8a6ae0, RO = 0xff9acb, SK = 0xe8f2ff;
  b.box(15, 1.0, 10, PEARL, 0, -2.4, 0).box(14, 0.3, 9, MGOLD, 0, -1.85, 0).box(10, 5.0, 5.6, SK, 0, 0.6, -0.5).box(10.5, 0.3, 6.1, MGOLD, 0, 3.25, -0.5).box(10.3, 0.5, 5.9, RO, 0, 2.86, -0.5);
  for (let i = 0; i < 4; i++) b.box(5.0 - i * 0.7, 0.3, 1.0, i % 2 ? 0xffe6f3 : 0xffffff, 0, -2.85 + i * 0.3, 5.6 - i * 0.55);
  // tall windows with round tops between slim columns
  for (const i of [-2, -1, 1, 2]) {
    const x = i * 1.9; b.box(1.5, 3.4, 0.12, V, x, 0.7, 2.32); paneInto(b, 1.1, 2.7, x, -0.8, 2.42, i * 0.3);
    b.cyl(0.75, 0.75, 0.12, V, x, 2.0, 2.32, PI / 2, 0, 0, { seg: 14 }).add(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 14, 1, false, PI / 2, PI), glassCol(1.0, 1.6, i * 0.3), x, 1.9, 2.42, PI / 2, 0, 0, 1, 1, 1, { glow: true, grad: 1 });
    b.box(0.06, 2.9, 0.08, MGOLD, x, 0.6, 2.46).box(1.1, 0.06, 0.08, MGOLD, x, 0.9, 2.46).box(1.7, 0.16, 0.4, MGOLD, x, -0.98, 2.4);
  }
  for (const x of [-4.8, -2.85, -0.98, 0.98, 2.85, 4.8]) b.cyl(0.15, 0.17, 4.6, 0xffffff, x, 0.5, 2.55, 0, 0, 0, { seg: 8 }).sph(0.24, MGOLD, x, 2.85, 2.55, 1, 0.7, 1, { seg: 7 });
  b.box(2.0, 3.3, 0.3, MGOLD, 0, -0.25, 2.4).cyl(1.0, 1.0, 0.3, MGOLD, 0, 1.4, 2.4, PI / 2, 0, 0, { seg: 18 });
  b.box(1.6, 3.2, 0.1, 0x6fb8ff, 0, -0.2, 2.56, 0, 0, 0, { glow: true, grad: 0.7 }).cyl(0.8, 0.8, 0.1, 0xbfe4ff, 0, 1.4, 2.56, PI / 2, 0, 0, { seg: 16, glow: true, grad: 0.9 }).box(0.08, 3.2, 0.06, MGOLD, 0, -0.2, 2.64).sph(0.1, RO, 0.22, -0.3, 2.66, 1, 1, 1, { seg: 6 }).sph(0.1, RO, -0.22, -0.3, 2.66, 1, 1, 1, { seg: 6 });
  // a balcony round the roof
  for (let i = 0; i < 13; i++) b.cyl(0.09, 0.12, 0.7, 0xffffff, -4.8 + i * 0.8, 3.75, 2.3, 0, 0, 0, { seg: 6 }); b.box(10.2, 0.14, 0.3, MGOLD, 0, 4.12, 2.3);
  b.cyl(2.1, 2.2, 4.0, SK, 0, 5.3, -0.5, 0, 0, 0, { seg: 16 }).cyl(2.26, 2.26, 0.4, RO, 0, 6.95, -0.5, 0, 0, 0, { seg: 16 }).tor(2.25, 0.15, MGOLD, 0, 7.25, -0.5, PI / 2, 0, 0, { seg: 20 });
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; b.at(Math.sin(a) * 2.14, 0, -0.5 + Math.cos(a) * 2.14, a, () => { b.box(1.0, 2.4, 0.06, V, 0, 5.4, 0); paneInto(b, 0.72, 2.0, 0, 4.4, 0.05, i * 0.2); }); }
  // the dome: looking-glass, with gold ribs like a melon
  b.add(new THREE.SphereGeometry(2.2, 20, 10, 0, PI * 2, 0, PI / 2), glassCol(7.3, 2.5, 0.1), 0, 7.3, -0.5, 0, 0, 0, 1, 1.25, 1, { glow: true, grad: 1 });
  for (let i = 0; i < 4; i++) b.add(new THREE.TorusGeometry(2.22, 0.08, 5, 20, PI), MGOLD, 0, 7.3, -0.5, 0, i * PI / 4, 0, 1, 1.25, 1);
  b.sph(0.36, RO, 0, 10.15, -0.5, 1, 1, 1, { seg: 8 }).cone(0.2, 1.6, MGOLD, 0, 11.2, -0.5, 0, 0, 0, { seg: 6 }); sparkleInto(b, 0, 12.2, -0.5, 0.6);
  for (const sx of [-1, 1]) for (const [x, z, r, h] of [[5.8, 1.6, 1.35, 7.8], [4.3, -2.6, 1.0, 10.4]]) {
    b.cyl(r, r * 1.08, h, SK, sx * x, h / 2 - 1.8, z, 0, 0, 0, { seg: 12 }).tor(r + 0.05, 0.13, MGOLD, sx * x, h - 1.9, z, PI / 2, 0, 0, { seg: 14 }).cyl(r + 0.1, r + 0.1, 0.4, RO, sx * x, h - 2.3, z, 0, 0, 0, { seg: 12 });
    b.add(new THREE.ConeGeometry(r * 1.3, r * 2.5, 12, 1, true).toNonIndexed(), (px, py, pz, i) => (Math.floor(i / 6) % 2 ? 0x5fa8f5 : 0xcfeaff), sx * x, h - 1.8 + r * 1.25, z, 0, 0, 0, 1, 1, 1, { glow: true, grad: 0.8 });
    b.sph(0.24, MGOLD_D, sx * x, h - 1.7 + r * 2.5, z, 1, 1, 1, { seg: 6 });
    for (const yy of [h - 4.6, h - 7.6]) b.at(sx * x, 0, z, 0, () => { b.box(0.95, 1.9, 0.08, V, 0, yy + 0.85, r * 1.03); paneInto(b, 0.7, 1.6, 0, yy, r * 1.03 + 0.06, 0.2 + yy); });
  }
  // two round hedges of crystal by the steps
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) shardInto(b, sx * (3.4 + k * 0.7), -1.8, 4.0 - k * 0.2, 1.8 - k * 0.35, 0.26, GEMS[(k + 1) % 5], sx * -0.12 * k);
};
// Far out, a skyline of pale crystal peaks.
const spiresInto = (b, v) => {
  const rng = makeRng(1810 + v), cols = [0x9cc8f5, 0xc0aef0, 0xf0b0d6, 0x9fe6d6];
  for (let i = 0; i < 4; i++) {
    const x = 36 + rng() * 12, z = -3 - i * 10 - rng() * 3, h = 6 + rng() * 6 + (x - 36) * 0.3, r = 1.6 + rng() * 1.4;
    b.add(new THREE.ConeGeometry(r, h, 5), cols[i % 4], x, WATER_Y - 0.4 + h / 2, z, 0, rng() * 6, (rng() - 0.5) * 0.14, 1, 1, 1, { grad: 0.6 });
    if (i % 2) b.add(new THREE.ConeGeometry(r * 0.45, h * 0.55, 5), cols[(i + 2) % 4], x - r * 0.9, WATER_Y - 0.4 + h * 0.27, z + 1.2, 0, rng() * 6, 0.12, 1, 1, 1, { grad: 0.6 });
  }
};
// Everything that stands still in one stretch of the Land of Mirrors: both sides and both reflections, as one model.
const mirrorSet = (k) => prefab('mirrorSet' + k, () => {
  const b = new Builder(0.86);
  if (k === 0) { b.at(11.5, 0, -15, -PI / 2, () => greatMirrorInto(b)); b.at(9.6, 0, -33, 0.6, () => crystalsInto(b, 0)); }
  else if (k === 1) { b.at(25, 0, -20, -PI / 2, () => palaceInto(b)); b.at(10.8, 0, -6, -PI / 2 + 0.3, () => roundMirrorInto(b)); b.at(10.2, 0, -36, 2, () => crystalsInto(b, 1)); }
  else { b.at(12.2, 0, -21, -PI / 2, () => tripleMirrorInto(b)); b.at(9.6, 0, -5, 1.2, () => crystalsInto(b, 2)); }
  pearlBankInto(b, k);
  if (k !== 1) spiresInto(b, k);
  reflectInto(b);
  return b.build({ cast: false, receive: false });
});
// A gold picture frame over the pier, to run through, with a mirror ball hanging in it.
const mirrorGate = () => prefab('mirrorGate', () => {
  const b = new Builder(0.88);
  for (const sx of [-1, 1]) {
    b.box(0.6, 9.6, 0.5, MGOLD, sx * 5.3, 2.2, 0).box(0.26, 9.2, 0.6, MGOLD_D, sx * 5.3, 2.2, 0).box(0.9, 0.5, 0.8, MGOLD_D, sx * 5.3, -2.5, 0);
    b.sph(0.5, MGOLD_D, sx * 5.3, 7.05, 0, 1, 1, 0.8, { seg: 8 }).tor(0.5, 0.12, MGOLD, sx * 4.5, 6.2, 0, 0, 0, 0, { seg: 12 }).tor(0.34, 0.1, MGOLD, sx * 3.75, 6.5, 0, 0, 0, 0, { seg: 10 });
    gemInto(b, sx * 5.3, 7.4, 0, 0.7, GEMS[sx > 0 ? 0 : 1]);
  }
  // rose panels let into the gold, pearls along them, and a swag of beads under the top bar
  for (const sx of [-1, 1]) { b.box(0.3, 7.4, 0.66, 0xff7ab8, sx * 5.3, 2.4, 0); for (let i = 0; i < 6; i++) b.sph(0.11, PEARL, sx * 5.3, -0.6 + i * 1.2, 0.34, 1, 1, 0.6, { seg: 6 }); }
  for (let i = 0; i < 9; i++) b.sph(0.12, i % 2 ? PEARL : 0xff7ab8, -4.0 + i, 7.02, 0.32, 1, 1, 0.6, { seg: 6 });
  for (const sx of [-1, 1]) for (let i = 0; i <= 8; i++) { const u = i / 8; b.add(new THREE.OctahedronGeometry(i % 2 ? 0.1 : 0.15), GEMS[i % 5], sx * (0.8 + u * 2.4), 6.55 - Math.sin(u * PI) * 0.55, 0, 0, 0, 0, 1, 1.4, 1, { glow: true, grad: 1 }); }
  b.box(11.2, 0.6, 0.5, MGOLD, 0, 7.0, 0).box(11.2, 0.26, 0.6, MGOLD_D, 0, 7.0, 0).sph(0.7, MGOLD_D, 0, 7.5, 0, 1.5, 0.8, 0.7, { seg: 9 });
  gemInto(b, 0, 7.8, 0, 0.9, GEMS[3]);
  b.cyl(0.02, 0.02, 0.6, MSILV, 0, 6.4, 0, 0, 0, 0, { seg: 4 });
  mirrorBallInto(b, 0.5, 0, 5.65, 0);
  reflectInto(b, false);
  return b.build({ cast: true, receive: false });
});
// A mirror ball on a gold post in the water; the ball (and its reflection) is a part named 'spin'.
const ballPost = () => prefab('ballPost', () => {
  const b = new Builder(0.88), g = new THREE.Group();
  b.cyl(0.14, 0.2, 5.6, MGOLD, 0, 0, 0, 0, 0, 0, { seg: 8 }).cyl(0.5, 0.6, 0.3, MGOLD_D, 0, -2.5, 0, 0, 0, 0, { seg: 10 }).tor(0.5, 0.07, MGOLD_D, 0, 2.8, 0, PI / 2, 0, 0, { seg: 12 });
  reflectInto(b, false); g.add(b.build({ cast: true, receive: false }));
  const s = new Builder(1);
  mirrorBallInto(s, 0.95, 0, 3.7, 0); s.tor(0.95, 0.04, MGOLD, 0, 3.7, 0, PI / 2, 0, 0, { seg: 16, tseg: 4, glow: true, grad: 1 });
  reflectInto(s, false);
  const m = s.build({ receive: false }); m.name = 'spin'; g.add(m);
  return g;
});
// A great gem (0) or a looking-glass cube (1) that floats over the water, turning slowly; the turning part is named 'spin'.
const floatGem = (v) => prefab('floatGem' + v, () => {
  const s = new Builder(1), g = new THREE.Group();
  if (v === 0) { gemInto(s, 0, 0.2, 0, 2.6, GEMS[1]); for (let i = 0; i < 4; i++) sparkleInto(s, Math.cos(i * 1.57) * 1.9, 1.8 + (i % 2) * 0.8, Math.sin(i * 1.57) * 1.9, 0.3); }
  else { s.add(new THREE.BoxGeometry(2, 2, 2, 5, 5, 5), glassCol(0.2, 3.4), 0, 1.9, 0, 0.62, 0, 0.785, 1, 1, 1, { glow: true, grad: 1 }); for (let i = 0; i < 4; i++) s.sph(0.14, MGOLD, Math.cos(i * 1.57) * 2.0, 1.9, Math.sin(i * 1.57) * 2.0, 1, 1, 1, { glow: true, seg: 6, grad: 1 }); }
  reflectInto(s, false);
  const m = s.build({ receive: false }); m.name = 'spin'; g.add(m);
  return g;
});
// A swan of blown glass, gliding with its reflection; it faces +z.
const glassSwan = () => prefab('glassSwan', () => {
  const b = new Builder(0.8), W = 0xf4fbff, A = 0xbfe6ff;
  b.sph(1, W, 0, 0.45, 0, 0.85, 0.6, 1.5, { seg: 12 }).cone(0.5, 1.1, W, 0, 0.75, -1.5, -1.1, 0, 0, { seg: 8 });
  for (const sx of [-1, 1]) b.sph(1, A, sx * 0.7, 0.75, -0.25, 0.22, 0.55, 1.15, { seg: 9 }).sph(1, W, sx * 0.82, 0.95, -0.55, 0.14, 0.4, 0.8, { seg: 8 });
  b.tor(0.6, 0.17, W, 0, 1.25, 1.15, 0, PI / 2, 0, { arc: PI * 1.05, seg: 12 }).sph(0.24, W, 0, 1.86, 1.2, 1, 0.9, 1.2, { seg: 9 }).cone(0.1, 0.36, 0xffb347, 0, 1.8, 1.5, PI / 2 + 0.2, 0, 0, { seg: 6 });
  for (const sx of [-1, 1]) b.sph(0.045, 0x1b1f24, sx * 0.13, 1.92, 1.36, 1, 1, 1, { seg: 5 });
  b.cone(0.16, 0.3, MGOLD, 0, 2.2, 1.15, 0, 0, 0, { seg: 5 });
  reflectInto(b, false, 0);
  return b.build({ cast: true, receive: false });
});

// ---------- the Museum ----------
const MUS_W = 10.3, MUS_H = 9, GALLERY = 0x2f7f86, GALLERY_D = 0x266a70, STONEW = 0xeee4cc, STONEW_D = 0xd6c8a8;
// What is on the walls of each stretch: great painted murals behind the exhibits, and arched niches with treasures in the bays between.
// Everything here is built on a wall at z = 0 that faces +z.
const muralInto = (b, kind) => {
  const W = 8.2, Y0 = 1.62, H = 5.3, o = { grad: 1 }, z = 0.05;
  const sheet = (w, h, c, x, y, d = 0) => b.box(w, h, 0.02, c, x, Y0 + y + h / 2, z + d, 0, 0, 0, { ...o, sharp: true });
  const disc = (r, c, x, y, d = 0, sx = 1, sy = 1) => b.add(new THREE.CircleGeometry(r, r > 0.6 ? 26 : 14), c, x, Y0 + y, z + d + 0.012, 0, 0, 0, sx, sy, 1, o);
  const tri = (x0, x1, xt, y0, y1, c, d) => b.flat([[[x0, Y0 + y0, z + d], [x1, Y0 + y0, z + d], [xt, Y0 + y1, z + d]]], c, 0, 0, 0, 0, 0, 0, o);
  // the frame: a gold moulding with corner blocks
  for (const sy of [0, 1]) b.box(W + 0.5, 0.26, 0.2, MGOLD, 0, Y0 + sy * H, 0.06); for (const sx of [-1, 1]) b.box(0.26, H, 0.2, MGOLD, sx * (W / 2 + 0.12), Y0 + H / 2, 0.06);
  for (const sx of [-1, 1]) for (const sy of [0, 1]) b.box(0.5, 0.5, 0.26, MGOLD_D, sx * (W / 2 + 0.12), Y0 + sy * H, 0.06).sph(0.14, 0xe5503b, sx * (W / 2 + 0.12), Y0 + sy * H, 0.2, 1, 1, 0.5, { seg: 7 });
  if (kind === 0) {      // long ago: a smoking mountain, ferns and two long-necks
    sheet(W, H, 0xffd9a0, 0, 0); sheet(W, 2.0, 0xffc27a, 0, 2.2, 0.004); disc(0.75, 0xfff2b8, 2.6, 4.2, 0.02);
    tri(-3.9, 0.6, -1.7, 1.4, 4.4, 0xb8604a, 0.03); tri(-2.35, -1.05, -1.7, 3.55, 4.4, 0xff7a3c, 0.036); for (let i = 0; i < 4; i++) disc(0.32 + i * 0.1, 0xfff0e0, -1.5 + i * 0.5, 4.5 + i * 0.12, 0.03);
    disc(2.6, 0x8fbf5a, -2.4, 0.2, 0.05, 1.2, 0.6); disc(2.8, 0x6fa848, 2.4, 0.0, 0.06, 1.2, 0.62);
    for (const [x, s, c] of [[1.6, 1, 0x3f8f8a], [-2.6, 0.7, 0x4f7fb8]]) { disc(0.8 * s, c, x, 1.75 * s + 0.35, 0.08, 1.25, 0.72); for (let i = 0; i < 6; i++) disc((0.3 - i * 0.025) * s, c, x + (0.8 + i * 0.16) * s, (2.0 + i * 0.34) * s + 0.35, 0.08); disc(0.3 * s, c, x + 1.85 * s, 4.05 * s + 0.35, 0.08, 1.4, 0.8); disc(0.05 * s, 0xffffff, x + 1.9 * s, 4.12 * s + 0.35, 0.1); for (const l of [-0.6, 0.55]) b.box(0.3 * s, 1.3 * s, 0.02, c, x + l * s, Y0 + 0.35 + 0.85 * s, z + 0.08, 0, 0, 0, o); }
    for (const x of [-3.6, -0.5, 3.6]) for (let i = 0; i < 5; i++) b.cap(0.1, 0.9, i % 2 ? 0x2f7a3c : 0x3f9a4a, x + (i - 2) * 0.2, Y0 + 0.5, z + 0.1, 0, 0, (2 - i) * 0.4, { seg: 4, ...o });
  } else if (kind === 1) {      // the night sky, with ringed planets and a comet
    sheet(W, H, 0x24347a, 0, 0); disc(2.6, 0x34489a, -1.6, 2.4, 0.01, 1.4, 0.9);
    for (let i = 0; i < 26; i++) b.box(0.09, 0.09, 0.02, i % 4 ? 0xffffff : 0xffe27a, -3.8 + (i * 2.71) % 7.6, Y0 + 0.4 + (i * 1.83) % 4.6, z + 0.03, 0, 0, 0.785, { glow: true, grad: 1 });
    disc(0.95, 0xffa86a, 2.0, 3.4, 0.05); b.box(3.0, 0.16, 0.02, 0xffe8b8, 2.0, Y0 + 3.4, z + 0.1, 0, 0, 0.3, o); disc(0.55, 0x6fd8c8, -2.8, 1.5, 0.05); disc(0.36, 0xff8fb8, 0.2, 1.2, 0.05); disc(0.42, 0xffffff, -2.0, 4.2, 0.05); tri(-1.8, -1.9, 0.6, 4.05, 4.9, 0xbfe0ff, 0.045);
  } else if (kind === 2) {      // Egypt: three pyramids, a red sun and a green river
    sheet(W, H, 0xffcf8a, 0, 0); disc(0.95, 0xff7a4a, 0.4, 3.9, 0.02); sheet(W, 1.9, 0xf0b060, 0, 0, 0.02);
    for (const [x, w, h] of [[-2.2, 1.9, 3.0], [1.8, 2.2, 3.4], [-0.2, 1.1, 2.4]]) { tri(x - w, x + w, x, 1.3, h + 0.9, 0xe8b868, 0.03); tri(x + w * 0.1, x + w, x, 1.3, h + 0.9, 0xc08a48, 0.034); }
    sheet(W, 0.7, 0x3fa8a0, 0, 0.3, 0.05); for (const x of [-3.3, 3.3]) { b.box(0.18, 2.0, 0.02, 0x8a5a3c, x, Y0 + 1.7, z + 0.07, 0, 0, 0.06, o); for (let i = 0; i < 6; i++) b.cap(0.09, 0.8, 0x3f9a5a, x + Math.cos(i * 0.63) * 0.45, Y0 + 2.75 + Math.sin(i * 0.63) * 0.2, z + 0.08, 0, 0, i * 0.63 - PI / 2, { seg: 4, ...o }); }
  } else if (kind === 3) {      // the deep blue sea, a sailing ship and a whale that has come up to look
    sheet(W, H, 0xbfe6fa, 0, 0); disc(0.7, 0xfff0a8, -2.9, 4.3, 0.02); for (const [x, y] of [[1.0, 4.5], [3.2, 3.9]]) disc(0.6, 0xffffff, x, y, 0.02, 1.7, 0.5);
    for (let k = 0; k < 3; k++) { sheet(W, 1.7 - k * 0.5, [0x5ab8e0, 0x3a90cc, 0x2a6cb0][k], 0, 0, 0.03 + k * 0.05); for (let i = 0; i < 8; i++) disc(0.52, [0x5ab8e0, 0x3a90cc, 0x2a6cb0][k], -3.6 + i * 1.03, 1.68 - k * 0.5, 0.03 + k * 0.05, 1, 0.42); }
    b.box(2.0, 0.55, 0.03, 0x8a4a2e, 1.5, Y0 + 1.9, z + 0.05, 0, 0, 0, o).box(0.08, 2.6, 0.03, 0x6a3a22, 1.5, Y0 + 3.2, z + 0.05, 0, 0, 0, o); for (const [x, y, w, h] of [[1.5, 2.5, 1.5, 0.8], [1.5, 3.4, 1.1, 0.7]]) sheet(w, h, 0xfff8e8, x, y, 0.06); tri(1.5, 1.5, 2.1, 4.3, 4.6, 0xe5503b, 0.06);
    disc(1.1, 0x34508a, -2.0, 1.35, 0.06, 1.35, 0.8); disc(0.1, 0xffffff, -2.9, 1.6, 0.09); disc(0.05, 0x101828, -2.92, 1.6, 0.11); for (const s of [-1, 1]) disc(0.22, 0xffffff, -2.0 + s * 0.24, 2.9, 0.06, 1.2, 0.8); b.box(0.1, 0.7, 0.02, 0xffffff, -2.0, Y0 + 2.5, z + 0.06, 0, 0, 0, o);
  } else if (kind === 4) {      // knights: a castle on green hills
    sheet(W, H, 0xa8d8f0, 0, 0); disc(2.8, 0x8fc46a, -2.4, 0.4, 0.02, 1.3, 0.62); disc(3.0, 0x6fae52, 2.6, 0.0, 0.03, 1.2, 0.6);
    sheet(2.6, 1.5, 0xe8dcc8, -1.4, 1.7, 0.05); for (const x of [-2.9, -1.4, 0.1]) { sheet(0.8, x === -1.4 ? 3.0 : 2.3, 0xd8c8ac, x, 1.6, 0.06); tri(x - 0.55, x + 0.55, x, x === -1.4 ? 4.6 : 3.9, x === -1.4 ? 5.2 : 4.7, x === -1.4 ? 0xe5503b : 0x4f7fd8, 0.07); } b.box(0.7, 0.9, 0.02, 0x7a4a2e, -1.4, Y0 + 2.0, z + 0.09, 0, 0, 0, o);
    // a small, sleepy dragon curled up on the other hill
    disc(0.75, 0x9a5ac8, 2.4, 2.05, 0.06, 1.25, 0.8); disc(0.36, 0x9a5ac8, 1.45, 2.05, 0.08, 1.2, 0.85); tri(2.2, 3.1, 2.9, 2.5, 3.6, 0xc88ae8, 0.055); disc(0.05, 0x2a1a3a, 1.35, 2.12, 0.1, 1.8, 0.6); for (let i = 0; i < 3; i++) disc(0.09 + i * 0.05, 0xffffff, 1.0 - i * 0.22, 2.35 + i * 0.3, 0.06);
  } else {      // a garden: rows of tulips and a windmill
    sheet(W, H, 0xffe4ec, 0, 0); disc(0.7, 0xffd86a, 3.0, 4.2, 0.02); sheet(W, 2.2, 0x7fc466, 0, 0, 0.02);
    tri(-3.3, -1.3, -2.3, 1.9, 5.0, 0xfff6e2, 0.03); for (let i = 0; i < 4; i++) b.box(0.3, 1.7, 0.02, 0xe5503b, -2.3 + Math.cos(i * PI / 2 + 0.5) * 0.85, Y0 + 4.0 + Math.sin(i * PI / 2 + 0.5) * 0.85, z + 0.06, 0, 0, i * PI / 2 + 0.5 - PI / 2, o);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const x = -3.8 + i * 0.76, y = 1.5 - r * 0.5; b.box(0.05, 0.4, 0.02, 0x3f8f3c, x, Y0 + y - 0.1, z + 0.04 + r * 0.02, 0, 0, 0, o); disc(0.18, [0xe5405a, 0xffb52e, 0xb06ae0][r], x, y + 0.2, 0.05 + r * 0.02, 0.9, 1.2); }
  }
};
const nicheInto = (b, kind) => {
  // an arched recess, painted plum, with a gold scallop over the treasure
  const y0 = 1.42;
  b.box(3.0, 3.6, 0.04, 0x9a3a5a, 0, y0 + 1.8, 0.05).cyl(1.5, 1.5, 0.04, 0x9a3a5a, 0, y0 + 3.6, 0.05, PI / 2, 0, 0, { seg: 20 });
  for (let i = 0; i < 7; i++) { const a = PI * (i + 0.5) / 7; b.cone(0.3, 1.15, i % 2 ? 0xffe9c0 : MGOLD, Math.cos(a) * 0.75, y0 + 3.62 + Math.sin(a) * 0.75, 0.1, 0, 0, a + PI / 2, { seg: 5 }); } b.sph(0.26, MGOLD_D, 0, y0 + 3.66, 0.14, 1, 1, 0.6, { seg: 8 });
  b.tor(1.6, 0.16, STONEW, 0, y0 + 3.6, 0.1, 0, 0, 0, { arc: PI, seg: 16, tseg: 5 });
  for (const sx of [-1, 1]) b.cyl(0.17, 0.2, 3.5, 0xffffff, sx * 1.6, y0 + 1.8, 0.14, 0, 0, 0, { seg: 8 }).box(0.55, 0.22, 0.45, MGOLD, sx * 1.6, y0 + 3.6, 0.14).box(0.55, 0.22, 0.45, MGOLD, sx * 1.6, y0 + 0.1, 0.14);
  b.box(3.8, 0.24, 0.8, STONEW, 0, y0 + 0.02, 0.3);
  if (kind === 0) bustInto(b, 0, y0 + 0.14, 0.42, 1.75);
  else if (kind === 1) vaseInto(b, 0, y0 + 0.14, 0.42, 1.2, 0xffe9c0, 0x2f7f86);
  else if (kind === 2) { b.sph(0.7, 0x5a4ab0, 0, y0 + 0.36, 0.42, 1.2, 0.4, 0.6, { seg: 10 }); b.add(new THREE.OctahedronGeometry(1, 0), (x, y, z, i) => [0x8fe6ff, 0xdff8ff, 0x4fb8e8, 0xb8f0ff][Math.floor(i / 3) % 4], 0, y0 + 1.5, 0.45, 0, 0.5, 0, 0.62, 0.95, 0.45, { glow: true, grad: 0.9 }); }
  else { // a golden cup, won by somebody a very long time ago
    b.cyl(0.42, 0.5, 0.3, 0x5a3420, 0, y0 + 0.28, 0.42, 0, 0, 0, { seg: 10 }).cyl(0.1, 0.26, 0.6, MGOLD, 0, y0 + 0.72, 0.42, 0, 0, 0, { seg: 8 }).cyl(0.68, 0.24, 1.1, MGOLD, 0, y0 + 1.5, 0.42, 0, 0, 0, { seg: 12 }).tor(0.68, 0.07, MGOLD_D, 0, y0 + 2.05, 0.42, PI / 2, 0, 0, { seg: 14, tseg: 5 });
    for (const sx of [-1, 1]) b.tor(0.34, 0.07, MGOLD_D, sx * 0.72, y0 + 1.6, 0.42, 0, 0, 0, { seg: 12, tseg: 5 }); starInto(b, 0, y0 + 1.5, 0.98, 0.5, 0xfff3c8); }
};
const museumWalls = (v, first) => prefab('museumWalls' + v + (first ? 'f' : ''), () => {
  const b = new Builder(0.92); b.detail = 0.7;
  const at = (side, z, fn) => b.at(side * MUS_W, 0, z, -side * PI / 2, fn), M = (side, z, k) => at(side, z, () => muralInto(b, k)), N = (side, z, k) => at(side, z, () => nicheInto(b, k));
  if (v === 0) { M(1, -20, 0); N(1, -10, 2); N(1, -30, 1); N(-1, -10, 3); N(-1, -30, 0); }
  else if (v === 1) { M(1, -10, 4); M(1, -30, 2); M(-1, -20, 1); N(1, -20, 3); N(-1, -10, 1); N(-1, -30, 2); }
  else if (v === 2) { N(1, -20, 0); M(-1, -10, 4); M(-1, -30, 5); N(-1, -20, 2); }
  else { M(1, -10, 1); M(1, -20, 3); M(1, -30, 5); M(-1, -10, 2); N(-1, -20, 3); }
  if (!first) { N(1, 0, (v + 1) % 4); N(-1, 0, (v + 3) % 4); }
  return b.build({ receive: false });
});
// One stretch of the great hall: chequered marble either side of the boards, gallery walls, and arches overhead open to the sky.
const museumHall = () => prefab('museumHall', () => {
  const b = new Builder(0.88), g = new THREE.Group(), WALL = 0x45aab0, WALL2 = 0x5cc0c2; b.detail = 0.6;
  for (const sx of [-1, 1]) {
    const [fg, fc] = painted(new THREE.BoxGeometry(5.6, 0.3, CHUNK, 4, 1, 29), (x, y, z) => ((Math.floor((x + 2.8) / 1.4) + Math.floor((z + CHUNK / 2) / (CHUNK / 29))) & 1 ? 0xfbf8f0 : 0x6a8fa8));
    b.add(fg, fc, sx * (DECK_HALF + 2.8), -0.15, -CHUNK / 2, 0, 0, 0, 1, 1, 1, { grad: 1 });
    b.box(0.24, 0.05, CHUNK, MGOLD, sx * (DECK_HALF + 0.02), 0.012, -CHUNK / 2).box(0.5, 0.05, CHUNK, 0x9a3a5a, sx * (MUS_W - 0.3), 0.012, -CHUNK / 2);
    const wx = (d) => sx * (MUS_W - d);
    b.box(0.6, MUS_H, CHUNK, WALL, sx * (MUS_W + 0.3), MUS_H / 2, -CHUNK / 2, 0, 0, 0, { grad: 0.94 }).box(0.7, 1.3, CHUNK, STONEW, sx * (MUS_W + 0.28), 0.65, -CHUNK / 2).box(0.76, 0.12, CHUNK, STONEW_D, sx * (MUS_W + 0.28), 1.36, -CHUNK / 2);
    b.box(0.9, 0.5, CHUNK, STONEW, sx * (MUS_W + 0.25), MUS_H - 0.05, -CHUNK / 2).box(0.96, 0.12, CHUNK, MGOLD, sx * (MUS_W + 0.22), MUS_H - 0.42, -CHUNK / 2);
    // the wallpaper: paler stripes, each with a row of gold flowers; panels along the skirting; and a painted frieze up by the roof
    for (let i = 0; i < 20; i++) {
      const z = -1 - i * 2; if (i % 5 === 2) continue;      // (there is a pilaster here)
      b.box(0.03, 5.7, 0.95, WALL2, wx(0), 4.3, z, 0, 0, 0, { grad: 0.96, sharp: true }); for (let k = 0; k < 3; k++) b.add(new THREE.OctahedronGeometry(0.17, 0), 0xffe6a0, wx(0.02), 2.7 + k * 1.7, z, 0, 0, 0, 0.25, 1.35, 0.8);
      b.box(0.05, 0.75, 1.6, STONEW_D, wx(0.07), 0.68, z, 0, 0, 0, { sharp: true }).box(0.05, 0.55, 1.4, 0xfff8e6, wx(0.095), 0.68, z, 0, 0, 0, { sharp: true });
    }
    b.box(0.08, 0.95, CHUNK, 0xfff2d8, wx(0.02), 7.85, -CHUNK / 2).box(0.14, 0.1, CHUNK, MGOLD, wx(0.02), 7.35, -CHUNK / 2);
    for (let i = 0; i < 20; i++) { const z = -1 - i * 2; b.cyl(0.3, 0.3, 0.08, i % 2 ? 0xe5503b : 0x3a7ad0, wx(0.06), 7.88, z, 0, 0, PI / 2, { seg: 10, sharp: true }).cyl(0.13, 0.13, 0.1, MGOLD, wx(0.07), 7.88, z, 0, 0, PI / 2, { seg: 8, sharp: true }).box(0.06, 0.1, 1.1, 0x45aab0, wx(0.05), 7.88, z - 1, 0, 0, 0, { sharp: true }).box(0.06, 0.4, 0.1, 0x45aab0, wx(0.05), 7.88, z - 1, 0, 0, 0, { sharp: true }); }
    b.box(3.2, 3.6, CHUNK, 0x8a7a66, sx * (MUS_W + 1.6), -1.9, -CHUNK / 2);
    for (let i = 0; i < 4; i++) {
      // fluted pilasters with gold capitals, and a lit globe on each
      const z = -5 - i * 10; b.box(0.5, MUS_H - 0.3, 1.1, STONEW, sx * (MUS_W - 0.2), (MUS_H - 0.3) / 2, z, 0, 0, 0, { sharp: true }).box(0.64, 0.5, 1.3, STONEW_D, sx * (MUS_W - 0.2), 0.25, z).box(0.7, 0.4, 1.34, MGOLD, sx * (MUS_W - 0.2), MUS_H - 0.65, z).box(0.6, 0.16, 1.2, MGOLD_D, sx * (MUS_W - 0.2), MUS_H - 1.05, z);
      for (const dz of [-0.33, 0, 0.33]) b.box(0.06, 6.2, 0.16, 0xfffaf0, wx(0.46), 4.2, z + dz, 0, 0, 0, { sharp: true });
      b.cyl(0.05, 0.05, 0.5, MGOLD, wx(0.7), 5.4, z, 0, 0, PI / 2, { seg: 6 }).cyl(0.22, 0.12, 0.16, MGOLD, wx(0.95), 5.45, z, 0, 0, 0, { seg: 8 }).sph(0.26, 0xfff0c0, wx(0.95), 5.72, z, 1, 1.1, 1, { glow: true, seg: 7, grad: 1 });
    }
    // the velvet rope along the edge of the boards
    for (let i = 0; i < 8; i++) { stanchionInto(b, sx * (DECK_HALF + 0.3), -i * 5); ropeInto(b, sx * (DECK_HALF + 0.3), -i * 5, sx * (DECK_HALF + 0.3), -i * 5 - 5, 0.8, 0.16, 0x3a62d0); }
    b.box(0.2, 0.24, CHUNK, 0x8a5a3c, sx * 6.5, 12.36, -CHUNK / 2);
  }
  b.box(0.3, 0.3, CHUNK, 0x8a5a3c, 0, 13.45, -CHUNK / 2);
  for (let i = 0; i < 4; i++) {
    const z = -5 - i * 10;
    b.add(new THREE.TorusGeometry(MUS_W, 0.3, 5, 16, PI), STONEW, 0, MUS_H, z, 0, 0, 0, 1, 0.43, 1).add(new THREE.TorusGeometry(MUS_W - 0.36, 0.08, 3, 16, PI), MGOLD, 0, MUS_H, z, 0, 0, 0, 1, 0.43, 1);
    for (const sx of [-1, 1]) {
      const c = [0xe04a3a, 0x3a7ad0, 0xffb52e, 0x4fae56][(i + (sx > 0 ? 0 : 2)) % 4];
      b.box(1.1, 2.6, 0.05, c, sx * 6.5, 10.9, z).box(0.14, 2.6, 0.06, 0xfff2d8, sx * 6.5 - 0.38, 10.9, z, 0, 0, 0, { sharp: true }).box(0.14, 2.6, 0.06, 0xfff2d8, sx * 6.5 + 0.38, 10.9, z, 0, 0, 0, { sharp: true }).cone(0.55, 0.5, c, sx * 6.5, 9.36, z, PI, PI / 4, 0, { seg: 4 }).cyl(0.2, 0.2, 0.08, 0xfdf6e6, sx * 6.5, 11.2, z, PI / 2, 0, 0, { seg: 10 });
      // a chandelier of three lamps
      b.cyl(0.015, 0.015, 1.7, 0x6a747c, sx * 3.0, 12.3, z, 0, 0, 0, { seg: 4 }).cyl(0.5, 0.42, 0.1, MGOLD, sx * 3.0, 11.4, z, 0, 0, 0, { seg: 10 }).cone(0.16, 0.4, MGOLD_D, sx * 3.0, 11.2, z, PI, 0, 0, { seg: 6 });
      for (let k = 0; k < 3; k++) b.sph(0.24, 0xfff3c8, sx * 3.0 + Math.cos(k * 2.094) * 0.46, 11.62, z + Math.sin(k * 2.094) * 0.46, 1, 1.15, 1, { glow: true, seg: 5, grad: 1 });
    }
  }
  g.add(b.build({ material: MAT.double }));
  return g;
});
// The grand front (and back) of the museum: a wall across the pier with the way through it, columns and a pediment; the front faces +z.
const museumFront = () => prefab('museumFront', () => {
  const b = new Builder(0.86), W = 17, OP = 4.9, TOP = 13.6;
  for (const sx of [-1, 1]) b.box(W - OP, TOP + 3.4, 1.0, STONEW, sx * (OP + (W - OP) / 2), (TOP - 3.4) / 2, 0);
  b.box(OP * 2, TOP - 8.2, 1.0, STONEW, 0, 8.2 + (TOP - 8.2) / 2, 0);
  b.add(new THREE.TorusGeometry(OP, 0.5, 6, 20, PI), STONEW_D, 0, 8.2, 0, 0, 0, 0, 1, 0.34, 2.4).box(1.0, 1.3, 1.5, MGOLD, 0, 10.0, 0);
  for (const sx of [-1, 1]) b.box(0.7, 8.2, 1.3, STONEW_D, sx * (OP + 0.35), 4.1, 0);
  for (const z of [1.5, -1.5]) for (const x of [-13.2, -7.6, 7.6, 13.2]) columnInto(b, 0.75, 11.4, x, 0, z);
  for (const x of [-13.2, -7.6, 7.6, 13.2]) b.box(2.6, 3.4, 4.6, STONEW_D, x, -1.7, 0);
  b.box(W * 2 + 1.4, 1.5, 4.6, STONEW, 0, 12.15, 0).box(W * 2 + 2, 0.3, 5.0, STONEW_D, 0, 13.0, 0).box(W * 2 + 1.4, 0.16, 4.7, MGOLD, 0, 11.5, 0);
  b.prism(W * 2 + 2, 4.2, 4.6, STONEW, 0, 13.15, 0, 0).prism(W * 2 - 6, 3.0, 4.8, STONEW_D, 0, 13.4, 0, 0);
  for (const z of [2.45, -2.45]) { b.cyl(1.0, 1.0, 0.1, MGOLD, 0, 14.6, z, PI / 2, 0, 0, { seg: 16 }); for (let i = 0; i < 8; i++) b.box(0.1, 0.6, 0.06, MGOLD, Math.cos(i * 0.785) * 1.4, 14.6 + Math.sin(i * 0.785) * 1.4, z, 0, 0, i * 0.785 - PI / 2); }
  for (const sx of [-1, 1]) { b.box(1.3, 4.4, 0.08, 0xc23b2e, sx * 10.4, 7.6, 0.6).cone(0.65, 0.6, 0xc23b2e, sx * 10.4, 5.1, 0.6, PI, PI / 4, 0, { seg: 4 }).cyl(0.3, 0.3, 0.1, MGOLD, sx * 10.4, 8.4, 0.62, PI / 2, 0, 0, { seg: 10 }); }
  const g = new THREE.Group(); g.add(b.build({ cast: true }));
  for (const sz of [1, -1]) { const s = signMesh('MUSEUM', 9.0, 1.1, '#eee4cc', '#4a3a2a', '#f2c230'); s.position.set(0, 12.15, sz * 2.32); s.rotation.y = sz > 0 ? 0 : PI; g.add(s); }
  return g;
});
// The skeleton of a long-necked dinosaur, with a friendly grin; it stands along x with its head at +x, and is seen from +z.
const exDino = () => prefab('exDino', () => {
  const b = new Builder(0.86);
  b.box(11, 0.4, 3.2, MARBLE_D, 0, 0.2, 0).box(10.6, 0.1, 2.8, MARBLE, 0, 0.44, 0);
  const pts = [[-5.2, 1.1], [-4.2, 1.6], [-3.0, 2.5], [-1.6, 3.3], [0, 3.6], [1.6, 3.4], [2.5, 4.0], [3.2, 4.9], [3.8, 5.8], [4.3, 6.4]];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) {
    const u = k / 3, x = lerp(pts[i][0], pts[i + 1][0], u), y = lerp(pts[i][1], pts[i + 1][1], u), r = 0.1 + 0.13 * Math.max(0, 1 - Math.abs(x) / 5.5);
    b.sph(r, BONE, x, y, 0, 1, 1, 1.25, { seg: 7 }); if (x > -4 && x < 2.4 && k % 2 === 0) b.box(0.07, 0.4, 0.07, BONE_D, x, y + 0.2, 0);
  }
  for (let i = 0; i < 6; i++) { const x = -0.9 + i * 0.44, r = 0.72 - Math.abs(i - 2.5) * 0.07; b.tor(r, 0.05, BONE_D, x, 3.5 - r * 0.92, 0, 0, PI / 2, 0, { seg: 12, tseg: 5 }); }
  for (const [x, top] of [[-1.5, 3.2], [1.5, 3.3]]) for (const sz of [-1, 1]) {
    b.sph(0.26, BONE, x, top, sz * 0.55, 1, 1, 1, { seg: 7 }).cap(0.11, 1.2, BONE, x + 0.12, top - 0.75, sz * 0.62, 0, 0, 0.16, { seg: 7 }).sph(0.16, BONE_D, x + 0.24, top - 1.5, sz * 0.64, 1, 1, 1, { seg: 6 });
    b.cap(0.09, 1.1, BONE, x + 0.14, top - 2.15, sz * 0.64, 0, 0, -0.14, { seg: 7 }).sph(0.2, BONE, x + 0.16, 0.58, sz * 0.64, 1.5, 0.5, 1.1, { seg: 7 });
  }
  // the skull, with a big toothy smile
  b.sph(0.44, BONE, 4.7, 6.6, 0, 1.35, 0.9, 0.9, { seg: 10 }).sph(0.3, BONE, 5.2, 6.48, 0, 1.2, 0.7, 0.85, { seg: 8 }).box(0.8, 0.1, 0.5, BONE_D, 5.0, 6.2, 0, 0, 0, -0.16);
  for (const sz of [-1, 1]) { b.sph(0.13, 0x3a342c, 4.72, 6.72, sz * 0.34, 1, 1, 0.5, { seg: 7 }).sph(0.06, 0xffffff, 4.75, 6.75, sz * 0.4, 1, 1, 0.5, { seg: 5, grad: 1 }); for (let i = 0; i < 5; i++) b.cone(0.04, 0.12, 0xffffff, 4.75 + i * 0.14, 6.3 - i * 0.02, sz * 0.24, PI, 0, 0, { seg: 4 }); }
  for (const x of [-5, -2.5, 0, 2.5, 5]) stanchionInto(b, x, 1.9);
  for (const x of [-5, -2.5, 0, 2.5]) ropeInto(b, x, 1.9, x + 2.5, 1.9, 0.8, 0.16);
  const g = new THREE.Group(); g.add(b.build({ cast: true }));
  const s = signMesh('LONGNECK', 2.2, 0.5, '#fdfaf2', '#4a3a2a', '#f2c230'); s.position.set(0, 0.25, 1.62); g.add(s);
  return g;
});
// Three pictures hung on the gallery wall, with a bench to sit and look at them; the wall is at z = 0 and they face +z.
const exPaintings = (v) => prefab('exPaintings' + v, () => {
  const b = new Builder(0.86), k = [[0, 1, 4], [2, 3, 5], [1, 5, 0]][v];
  pictureInto(b, 2.3, 3.0, -3.6, 4.2, 0.1, 0, k[0]); pictureInto(b, 3.6, 2.6, 0, 4.4, 0.1, 0, k[1]); pictureInto(b, 2.3, 3.0, 3.6, 4.2, 0.1, 0, k[2]);
  for (const x of [-3.6, 0, 3.6]) b.box(0.6, 0.2, 0.04, MGOLD, x, 2.2, 0.06).box(0.12, 0.1, 0.3, MGOLD_D, x, 6.3, 0.16).sph(0.12, 0xfff3c8, x, 6.22, 0.34, 1.6, 0.6, 1, { glow: true, seg: 6, grad: 1 });
  b.box(3.0, 0.16, 0.8, VELVET, 0, 0.52, 2.6).box(2.8, 0.36, 0.6, 0x6a4326, 0, 0.26, 2.6);
  for (const sx of [-1, 1]) b.cyl(0.06, 0.06, 0.1, MGOLD, sx * 1.3, 0.05, 2.6, 0, 0, 0, { seg: 6 });
  return b.build({ cast: true });
});
// A row of treasures on plinths: 0 a head, a vase and a suit of armour; 1 two suits of armour and a blue vase; 2 a head between two vases.
const exStatues = (v) => prefab('exStatues' + v, () => {
  const b = new Builder(0.86);
  const put = (kind, x) => {
    if (kind === 'bust') { columnInto(b, 0.42, 1.9, x, 0, 0); bustInto(b, x, 1.9, 0, 1.4); }
    else if (kind === 'armour') { b.cyl(0.8, 0.86, 0.3, MARBLE_D, x, 0.15, 0, 0, 0, 0, { seg: 12 }); armourInto(b, x, 0.3, 0, 1.3); }
    else { plinthInto(b, 1.2, 0.9, x, 0, 0); vaseInto(b, x, 0.9, 0, 1.3, kind === 'vase2' ? 0x2f62c0 : 0xfdfaf2, kind === 'vase2' ? 0xfdfaf2 : kind === 'vase3' ? 0xc23b2e : 0x2f62c0); }
  };
  [['bust', 'vase', 'armour'], ['armour', 'vase2', 'armour'], ['vase3', 'bust', 'vase']][v].forEach((kd, i) => put(kd, (i - 1) * 2.8));
  for (const x of [-4.2, -1.4, 1.4, 4.2]) stanchionInto(b, x, 1.6);
  for (const x of [-4.2, -1.4, 1.4]) ropeInto(b, x, 1.6, x + 2.8, 1.6, 0.8, 0.16);
  return b.build({ cast: true });
});
// The Egyptian corner: a mummy case between two cat statues, with a little pyramid.
const exEgypt = () => prefab('exEgypt', () => {
  const b = new Builder(0.86), SANDY = 0xe6c98a;
  b.box(7.4, 0.3, 2.6, SANDY, 0, 0.15, 0);
  mummyInto(b, 0, 0.3, -0.2, 1.7);
  for (const sx of [-1, 1]) b.at(sx * 2.3, 0.3, 0, sx * -0.3, () => {
    plinthInto(b, 0.9, 0.5, 0, 0, 0);
    b.sph(0.34, 0x24262c, 0, 0.9, 0, 0.9, 1.2, 1.1, { seg: 10 }).cap(0.16, 0.3, 0x24262c, 0, 1.36, 0.1, 0.2, 0, 0, { seg: 8 }).sph(0.24, 0x24262c, 0, 1.76, 0.14, 1, 0.95, 1, { seg: 10 });
    for (const s2 of [-1, 1]) b.cone(0.09, 0.26, 0x24262c, s2 * 0.14, 2.04, 0.12, 0, 0, s2 * -0.2, { seg: 5 }).sph(0.045, 0x9fe04a, s2 * 0.09, 1.8, 0.35, 1, 1, 0.5, { glow: true, seg: 5, grad: 1 }).cap(0.07, 0.4, 0x24262c, s2 * 0.16, 0.76, 0.3, 0, 0, 0, { seg: 6 });
    b.tor(0.17, 0.04, MGOLD, 0, 1.52, 0.11, PI / 2 - 0.2, 0, 0, { seg: 10 }).sph(0.05, 0x3fc0b0, 0, 1.46, 0.28, 1, 1, 1, { seg: 5 });
    b.tor(0.26, 0.05, 0x24262c, -0.26, 0.66, -0.2, PI / 2, 0, 0, { arc: PI * 1.2, seg: 8 });
  });
  b.cone(0.8, 0.9, SANDY, -3.2, 0.75, 0.6, 0, PI / 4, 0, { seg: 4 }).cone(0.5, 0.56, 0xd6b574, 3.2, 0.58, 0.7, 0, PI / 4, 0, { seg: 4 });
  for (const x of [-3.6, -1.2, 1.2, 3.6]) stanchionInto(b, x, 1.7);
  for (const x of [-3.6, -1.2, 1.2]) ropeInto(b, x, 1.7, x + 2.4, 1.7, 0.8, 0.16);
  return b.build({ cast: true });
});
// The planets: a brass machine with the sun in the middle; the planets (a part named 'spin') go slowly round.
const exOrrery = () => prefab('exOrrery', () => {
  const b = new Builder(0.86), g = new THREE.Group();
  b.cyl(2.2, 2.4, 0.4, MARBLE_D, 0, 0.2, 0, 0, 0, 0, { seg: 16 }).cyl(0.3, 0.6, 1.0, MGOLD_D, 0, 0.9, 0, 0, 0, 0, { seg: 10 }).cyl(0.12, 0.12, 1.6, MGOLD, 0, 2.2, 0, 0, 0, 0, { seg: 8 });
  b.sph(0.7, 0xffd23f, 0, 3.3, 0, 1, 1, 1, { glow: true, seg: 12, grad: 0.8 });
  for (let i = 0; i < 8; i++) b.cone(0.14, 0.4, 0xffb300, Math.cos(i * 0.785) * 0.9, 3.3 + Math.sin(i * 0.785) * 0.9, 0, 0, 0, i * 0.785 - PI / 2, { glow: true, seg: 5, grad: 1 });
  for (let i = 0; i < 6; i++) { stanchionInto(b, Math.cos(i * 1.047) * 3.0, Math.sin(i * 1.047) * 3.0); }
  g.add(b.build({ cast: true }));
  const s = new Builder(0.86);
  for (const [r, a, y, size, col, ring] of [[1.4, 0, 2.5, 0.2, 0xc9a87a], [2.0, 2.2, 2.2, 0.32, 0x3f8fe0], [2.6, 4.1, 1.9, 0.26, 0xd2502c], [3.2, 1.0, 1.6, 0.5, 0xe6c98a, 1], [1.7, 5.2, 2.36, 0.24, 0x4fae56]]) {
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    s.cyl(0.025, 0.025, r, MGOLD, x / 2, y, z / 2, 0, -a, PI / 2, { seg: 5 }).cyl(0.02, 0.02, 0.5, MGOLD, x, y + 0.25, z, 0, 0, 0, { seg: 5 }).sph(size, col, x, y + 0.5 + size, z, 1, 1, 1, { seg: 10 });
    if (ring) s.tor(size * 1.6, 0.04, 0xfdf3dc, x, y + 0.5 + size, z, PI / 2 - 0.3, 0, 0, { seg: 14, tseg: 4 });
  }
  const m = s.build({ cast: true }); m.name = 'spin'; g.add(m);
  return g;
});
// A model of a great blue whale, hung from the roof; it swims along z with its head at +z.
const exWhale = () => prefab('exWhale', () => {
  const b = new Builder(0.86), BLU = 0x4f8fd0;
  b.add(new THREE.SphereGeometry(1, 16, 12), (x, y) => (y < -0.25 ? 0xe6f0fa : BLU), 0, 0, 0, 0, 0, 0, 1.5, 1.25, 5.2);
  b.cone(0.8, 3.0, BLU, 0, 0.1, -5.6, -PI / 2, 0, 0, { seg: 10 });
  for (const sx of [-1, 1]) { b.sph(1, BLU, sx * 1.0, 0.15, -7.2, 1.3, 0.14, 0.7, { seg: 8 }).sph(1, BLU, sx * 1.7, -0.5, 1.6, 1.0, 0.12, 0.5, { seg: 8 }); b.sph(0.14, 0xffffff, sx * 1.28, 0.1, 3.3, 0.4, 1, 1, { seg: 7, grad: 1 }).sph(0.07, 0x1b1f24, sx * 1.33, 0.1, 3.34, 0.4, 1, 1, { seg: 5, grad: 1 }); }
  b.tor(1.0, 0.04, 0x2a5a96, 0, -0.1, 4.2, PI / 2, 0, 0, { arc: PI, seg: 12 });
  for (let i = 0; i < 5; i++) b.box(0.03, 0.03, 3.0, 0xcfe0f2, (i - 2) * 0.3, -1.05 + Math.abs(i - 2) * 0.1, 2.6);
  for (const z of [-3.2, 0, 3.2]) b.cyl(0.02, 0.02, 3.6, 0x6a747c, 0, 2.9, z, 0, 0, 0, { seg: 4 });
  return b.build({ cast: true });
});

// ---------- Dream Time ----------
// The lamp-post of Dream Time: a striped bedpost with a hook at the top, a moon hanging on one side and a star on the other, and a nightcap on.
const dreamLamp = () => prefab('dreamLamp', () => {
  const b = new Builder(0.86); b.detail = 0.6; const WD = 0xfff4e0, o = { glow: true, grad: 0.95 };
  for (const [x, z, r] of [[0, 0, 0.2], [-0.17, 0.06, 0.14], [0.17, -0.05, 0.15], [0.03, 0.17, 0.13]]) b.sph(r, 0xffffff, x, r * 0.6, z, 1, 0.8, 1, { seg: 8 });
  for (let i = 0; i < 9; i++) b.cyl(0.062, 0.062, 0.36, i % 2 ? WD : DREAM.pink, 0, 0.4 + i * 0.36, 0, 0, 0, 0, { sharp: true, seg: 8 });
  b.sph(0.12, DREAM.star, 0, 0.62, 0, 1, 0.7, 1, { seg: 8 }).sph(0.12, DREAM.star, 0, 3.42, 0, 1, 0.8, 1, { seg: 8 });
  for (const sx of [-1, 1]) { b.tor(0.29, 0.04, WD, sx * 0.29, 3.52, 0, 0, 0, 0, { arc: PI, seg: 10, tseg: 5 }).cyl(0.012, 0.012, 0.2, 0xffffff, sx * 0.58, 3.42, 0, 0, 0, 0, { sharp: true, seg: 4 }); }
  moonInto(b, -0.56, 3.05, 0, 0.62, 0xe8cc80, o); starInto(b, 0.58, 3.08, 0, 0.42, DREAM.star, o);
  b.cyl(0.15, 0.17, 0.09, 0xffffff, 0, 3.62, 0, 0, 0, 0, { sharp: true, seg: 9 }).cone(0.145, 0.5, DREAM.blue, 0.03, 3.9, 0, 0, 0, -0.14, { sharp: true, seg: 9 }).cap(0.035, 0.16, DREAM.blue, 0.13, 4.14, 0, 0, 0, -1.2, { seg: 6 }).sph(0.075, 0xffffff, 0.25, 4.1, 0, 1, 1, 1, { seg: 7 });
  return b.build({ cast: true });
});
// The washing line of the night: stars, moons and odd socks, pegged out.
const dreamGarland = () => prefab('dreamGarland', () => {
  const b = new Builder(1), N = 14, o = { glow: true, grad: 1 }, y = (t) => -2 * t * (1 - t), S = [0xff9ac4, 0x8fd0ff, 0xa8f0cf]; b.detail = 0.5;
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, tm = (t0 + t1) / 2, z = -tm * 20, yy = y(tm);
    b.box(0.016, 0.016, Math.hypot(20 / N, y(t1) - y(t0)), 0xd8c8ff, 0, yy, z, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0, o);
    b.at(0, yy, z, PI / 2, () => {
      if (i % 3 === 0) starInto(b, 0, -0.3, 0, 0.42, 0xe6c258, { ...o, seg: 6 });
      else if (i % 3 === 1) { const c = S[Math.floor(i / 3) % 3]; for (let k = 0; k < 4; k++) b.box(0.19, 0.1, 0.05, k % 2 ? 0xffffff : c, 0, -0.08 - k * 0.1, 0, 0, 0, 0, o); b.box(0.34, 0.14, 0.05, c, 0.08, -0.5, 0, 0, 0, 0, o).box(0.1, 0.14, 0.055, 0xffffff, 0.24, -0.5, 0, 0, 0, 0, o); }
      else b.tor(0.18, 0.055, 0xe8d08a, 0, -0.3, 0, 0, 0, 0.9, { arc: 4.5, seg: 7, tseg: 4, ...o });
    });
  }
  return b.build({ receive: false });
});
// A soft patchwork hill: every square of the quilt its own colour, with a button sewn on where they meet.
const quiltInto = (b, x, y, z, r, flat, k) => {
  const Q = [0xff9fc8, 0x8fc0ff, 0xa4ecca, 0xfff0c8, 0xc4a8ff, 0xffc49a], S = 14, R = 7, g = new THREE.SphereGeometry(r, S, R, 0, PI * 2, 0, PI / 2).toNonIndexed();
  b.add(g, (px, py, pz, i) => { const t = Math.floor(i / 3), q = t < S ? t : t - S >> 1, ring = t < S ? 0 : 1 + Math.floor(q / S), seg = q % S; return Q[(Math.floor(seg / (ring < 2 ? 2 : 1)) * 2 + ring * 3 + k) % 6]; }, x, y, z, 0, k * 0.7, 0, 1.2, flat, 1, { grad: 0.78 });
};
// Toys that somebody left out on the clouds, close beside the boards: 0 a rocking horse, 1 a stacking ring tower and a ball, 2 a drum and a toy train, 3 giant bricks.
const toyInto = (b, kind) => {
  const R = 0xff7a94, B = 0x7fb4ff, Y = 0xffd86a, G = 0x8fe6b8, V = 0xb48af0, W = 0xffffff;
  if (kind === 0) {
    for (const sz of [-1, 1]) b.add(new THREE.TorusGeometry(1.7, 0.09, 6, 14, PI * 0.62), R, 0, 1.75, sz * 0.42, 0, 0, PI * 1.19);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cap(0.12, 0.8, W, sx * 0.55, 0.72, sz * 0.36, sz * 0.12, 0, sx * 0.25, { seg: 7 });
    b.cap(0.42, 0.9, W, 0, 1.35, 0, 0, 0, PI / 2, { seg: 11 }).cap(0.24, 0.7, W, 0.8, 1.95, 0, 0, 0, -0.5, { seg: 9 }).cap(0.2, 0.36, W, 1.2, 2.3, 0, 0, 0, 1.1, { seg: 9 }).sph(0.1, 0xffc4d4, 1.42, 2.2, 0, 1, 1, 1.4, { seg: 6 });
    b.box(0.62, 0.12, 0.94, V, -0.05, 1.72, 0).box(0.5, 0.3, 0.9, R, -0.05, 1.62, 0); for (let i = 0; i < 5; i++) b.sph(0.17, Y, 0.72 + i * 0.09 - 0.12, 1.75 + i * 0.2, 0, 0.9, 1, 1, { seg: 7 }); for (let i = 0; i < 4; i++) b.sph(0.15, Y, -0.95 - i * 0.08, 1.45 - i * 0.2, 0, 0.8, 1.2, 0.9, { seg: 6 });
    for (const sz of [-1, 1]) b.sph(0.05, 0x3a2a5a, 1.22, 2.42, sz * 0.17, 1, 1, 0.6, { seg: 6 }).cone(0.07, 0.2, W, 1.05, 2.6, sz * 0.1, 0, 0, 0, { seg: 5 });
  } else if (kind === 1) {
    b.cyl(1.0, 1.05, 0.24, W, 0, 0.12, 0, 0, 0, 0, { seg: 16 }); [R, 0xffb070, Y, G, B].forEach((c, i) => b.tor(0.78 - i * 0.12, 0.24, c, 0, 0.46 + i * 0.42, 0, PI / 2, 0, 0, { seg: 16, tseg: 8 })); b.sph(0.3, V, 0, 2.6, 0, 1, 1, 1, { seg: 10 }); starInto(b, 0, 3.05, 0, 0.7, DREAM.star, { glow: true, grad: 1 });
    b.add(new THREE.SphereGeometry(0.6, 12, 8).toNonIndexed(), (x, y, z, i) => { const t = Math.floor(i / 3), q = t < 12 ? t : t - 12 >> 1; return [R, W, B, W, Y, W][Math.floor((q % 12) / 2)]; }, 1.7, 0.6, 0.4, 0.4, 0, 0.5);
  } else if (kind === 2) {
    b.cyl(0.85, 0.85, 0.9, B, -1.1, 0.5, 0, 0, 0, 0, { seg: 18 }).cyl(0.9, 0.9, 0.12, Y, -1.1, 0.95, 0, 0, 0, 0, { seg: 18 }).cyl(0.9, 0.9, 0.12, Y, -1.1, 0.08, 0, 0, 0, 0, { seg: 18 }).cyl(0.78, 0.78, 0.04, 0xfff8ea, -1.1, 1.02, 0, 0, 0, 0, { seg: 18 }); for (let i = 0; i < 10; i++) b.cyl(0.025, 0.025, 0.86, W, -1.1 + Math.cos(i * 0.628) * 0.87, 0.5, Math.sin(i * 0.628) * 0.87, 0, -i * 0.628, i % 2 ? 0.36 : -0.36, { seg: 3 });
    for (const [x, c] of [[1.0, R], [2.6, G]]) { b.box(1.3, 0.5, 0.9, c, x, 0.55, 0).box(1.4, 0.14, 1.0, W, x, 0.3, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.24, 0.24, 0.14, Y, x + sx * 0.42, 0.24, sz * 0.48, PI / 2, 0, 0, { seg: 12 }); }
    b.cyl(0.34, 0.34, 0.8, V, 0.7, 1.05, 0, 0, 0, PI / 2, { seg: 12 }).box(0.5, 0.8, 0.8, B, 1.35, 1.1, 0).box(0.66, 0.1, 0.96, Y, 1.35, 1.54, 0).cyl(0.17, 0.1, 0.4, Y, 0.55, 1.55, 0, 0, 0, 0, { seg: 9 }); for (let i = 0; i < 3; i++) b.sph(0.17 + i * 0.08, W, 0.5 - i * 0.2, 1.95 + i * 0.34, 0, 1, 0.9, 1, { seg: 7 }); teddyInto(b, 2.6, 0.75, 0, 0.8, { ry: 0, cap: DREAM.blue });
  } else {
    for (const [x, y, z, c, ry] of [[-0.75, 0.6, 0, R, 0.2], [0.72, 0.6, 0.1, B, -0.15], [0.0, 1.8, 0, G, 0.35]]) b.at(x, y, z, ry, () => { b.box(1.2, 1.2, 1.2, 0xfff8ea, 0, 0, 0); for (const sy of [-1, 1]) b.box(1.26, 0.16, 1.26, c, 0, sy * 0.54, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.16, 1.2, 0.16, c, sx * 0.55, 0, sz * 0.55); zedInto(b, 0, 0, 0.62, 1.05, c); b.at(0, 0, 0, PI / 2, () => starInto(b, 0, 0, 0.6, 0.7, c)); });
  }
};
const toyBankInto = (b, v) => {
  const rng = makeRng(2040 + v);
  for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) {
    const z = -8 - i * 19 - (sd > 0 ? 9 : 0) + rng() * 2, k = (v * 2 + i + (sd > 0 ? 2 : 0)) % 4, x = sd * 7.7;
    if ((sd > 0 && v === 2 && i === 0) || (sd < 0 && v === 0 && i === 0)) continue;      // (the sheep jump their fence here)
    puffInto(b, x, CL - 0.15, z, 1.9, 0xffffff); puffInto(b, x + sd * 1.2, CL - 0.5, z - 3.2, 1.3, 0xf0e8ff);
    b.at(x, CL + 0.85, z, sd > 0 ? -PI / 2 + 0.5 : PI / 2 - 0.5, () => toyInto(b, k), 0.92);
  }
};
// A puffy cloud to stand things on, about 2 s across; its top is near y + 0.5 s.
const puffInto = (b, x, y, z, s = 1, col = 0xffffff) => {
  for (const [dx, dy, dz, r] of [[0, 0, 0, 1], [-0.9, -0.1, 0.2, 0.7], [0.9, -0.12, -0.1, 0.72], [0.3, -0.05, 0.8, 0.66], [-0.4, -0.08, -0.8, 0.68], [1.5, -0.25, 0.4, 0.45], [-1.5, -0.22, -0.3, 0.48]]) b.sph(r * s, col, x + dx * s, y + dy * s, z + dz * s, 1, 0.55, 1, { seg: 9 });
};
const CL = WATER_Y + 0.5;     // where the clouds float
// A great four-poster bed on a cloud, with somebody fast asleep in it; the foot of the bed faces +z.
const bedInto = (b, who) => {
  const WD = 0x7a5a9a, Q = [DREAM.pink, DREAM.blue, DREAM.mint, DREAM.cream, DREAM.lilac];
  puffInto(b, 0, CL, 0, 3.6); puffInto(b, 2.5, CL - 0.3, 2.4, 2.0, 0xf0e8ff);
  const y0 = CL + 1.5;
  b.box(4.4, 0.5, 6.2, WD, 0, y0 + 0.4, 0).box(4.2, 0.5, 6.0, 0xffffff, 0, y0 + 0.85, 0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.box(1.08, 0.14, 1.0, Q[(i * 2 + j) % 5], -1.62 + i * 1.08, y0 + 1.14 + Math.sin(i * 1.3 + j) * 0.03, 2.5 - j * 1.0);
  b.box(4.6, 2.6, 0.3, WD, 0, y0 + 1.3, -3.1).cyl(1.6, 1.6, 0.3, WD, 0, y0 + 2.6, -3.1, PI / 2, 0, 0, { seg: 14 }).box(4.6, 1.2, 0.3, WD, 0, y0 + 0.9, 3.1);
  starInto(b, 0, y0 + 2.9, -2.93, 1.1, DREAM.star, { glow: true, grad: 1 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.cyl(0.16, 0.18, 5.4, WD, sx * 2.2, y0 + 2.5, sz * 3.1, 0, 0, 0, { seg: 8 }).sph(0.3, DREAM.star, sx * 2.2, y0 + 5.4, sz * 3.1, 1, 1, 1, { glow: true, seg: 8, grad: 0.9 }); }
  b.box(4.8, 0.14, 6.6, DREAM.lilac, 0, y0 + 5.1, 0);
  for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) b.cone(0.42, 0.7, i % 2 ? DREAM.lilac : 0xffffff, sx * 2.38, y0 + 4.7, -2.9 + i * 0.83, PI, 0, 0, { seg: 4 });
  pillowInto(b, 0, y0 + 1.1, -2.2, 2.6, 0xffffff, 0, 0, DREAM.lilac);
  if (who === 'teddy') { b.at(0, y0 + 1.25, -1.6, 0, () => { b.sph(0.6, DREAM.teddy, 0, 0.3, 0, 1.05, 0.95, 1, { seg: 12 }).sph(0.28, DREAM.teddyL, 0, 0.2, 0.5, 1.15, 0.85, 0.8, { seg: 8 }).sph(0.1, 0x3a2a22, 0, 0.3, 0.74, 1.2, 0.8, 0.7, { seg: 6 }); for (const sx of [-1, 1]) b.sph(0.22, DREAM.teddy, sx * 0.48, 0.78, 0, 1, 1, 0.6, { seg: 7 }).tor(0.1, 0.025, 0x3a2a22, sx * 0.25, 0.44, 0.55, 0, 0, PI, { arc: PI, seg: 6 }); nightcapInto(b, 0, 0.75, 0, 0.5, DREAM.pink, 1); }); b.sph(1.5, Q[1], 0, y0 + 1.1, 0.4, 1, 0.42, 1.5, { seg: 10 }); }
  else { sheepInto(b, 0, y0 + 1.2, -0.6, 2.4, { asleep: true, ry: -PI / 2 }); }
  for (let i = 0; i < 3; i++) zedInto(b, 1.2 + i * 0.9, y0 + 3.0 + i * 1.1, -1.4 + i * 0.3, 0.7 + i * 0.3);
};
// A giant alarm clock, dozing on a cloud; it faces +z.
const clockInto = (b) => {
  puffInto(b, 0, CL, 0, 3.0);
  const y = CL + 4.2, R = 2.3;
  b.cyl(R, R, 1.2, 0xe5587b, 0, y, 0, PI / 2, 0, 0, { seg: 24 }).cyl(R * 0.86, R * 0.86, 1.26, DREAM.cream, 0, y, 0, PI / 2, 0, 0, { seg: 24 });
  for (const sx of [-1, 1]) { b.sph(0.9, DREAM.star, sx * 1.5, y + 2.1, 0, 1, 0.8, 1, { seg: 10 }).cyl(0.1, 0.1, 0.7, 0x9aa6ae, sx * 1.2, y + 1.7, 0, 0, 0, sx * -0.6, { seg: 6 }).cap(0.22, 1.0, 0xe5587b, sx * 1.3, y - 2.3, 0, 0, 0, sx * 0.5, { seg: 8 }); }
  b.cyl(0.12, 0.12, 1.0, 0x9aa6ae, 0, y + 2.6, 0, 0, 0, 0, { seg: 6 }).sph(0.28, 0x9aa6ae, 0, y + 3.1, 0, 1, 1, 1, { seg: 7 });
  for (let i = 0; i < 12; i++) b.box(0.12, i % 3 ? 0.24 : 0.44, 0.05, 0x5a4280, Math.sin(i * PI / 6) * 1.65, y + Math.cos(i * PI / 6) * 1.65, 0.64, 0, 0, -i * PI / 6);
  for (const sx of [-1, 1]) b.tor(0.3, 0.06, 0x5a4280, sx * 0.7, y + 0.4, 0.66, 0, 0, PI, { arc: PI, seg: 8 }).sph(0.26, 0xffb0c0, sx * 1.15, y - 0.2, 0.64, 1, 0.7, 0.3, { seg: 6 });
  b.sph(0.2, 0x5a4280, 0, y - 0.5, 0.66, 1, 1.2, 0.4, { seg: 7 });
  for (let i = 0; i < 3; i++) zedInto(b, 2.6 + i * 0.8, y + 2.0 + i * 1.0, 0.4, 0.7 + i * 0.25);
};
// The moon in a nightcap, fishing for stars from a cloud; it faces +z.
const moonSeatInto = (b) => {
  puffInto(b, 0, CL, 0, 2.6); puffInto(b, 1.0, CL + 3.4, 0, 1.6, 0xf0e8ff);
  moonInto(b, 0, CL + 7.6, 0, 7.0, 0xe6c878);
  b.cone(1.0, 2.2, DREAM.blue, 0.2, CL + 11.5, 0, 0, 0, 0.5, { seg: 10 }).sph(0.4, 0xffffff, -0.5, CL + 12.4, 0, 1, 1, 1, { seg: 7 }).tor(0.95, 0.2, 0xffffff, 0.55, CL + 10.6, 0, PI / 2, 0, 0.5, { seg: 12 });
  b.cyl(0.04, 0.03, 4.4, 0x8a5a3c, -2.6, CL + 7.6, 0.3, 0, 0, 1.0, { seg: 5 }).cyl(0.012, 0.012, 3.6, 0xffffff, -4.45, CL + 7.0, 0.3, 0, 0, 0, { seg: 3 });
  starInto(b, -4.45, CL + 4.9, 0.3, 0.8, DREAM.star, { glow: true, grad: 1 });
};
// A giant teddy reading a bedtime story, on a cloud; it faces +z.
const storyTeddyInto = (b) => {
  puffInto(b, 0, CL, 0, 3.4);
  teddyInto(b, 0, CL + 1.3, 0, 5.0, { pj: DREAM.mint, cap: DREAM.blue });
  b.box(2.2, 0.16, 1.5, 0xe5587b, 0, CL + 3.0, 2.5, -0.6, 0, 0).box(1.0, 0.1, 1.36, 0xffffff, -0.52, CL + 3.1, 2.56, -0.6, 0, 0.08).box(1.0, 0.1, 1.36, 0xffffff, 0.52, CL + 3.1, 2.56, -0.6, 0, -0.08);
  starInto(b, 0, CL + 2.6, 3.0, 0.5, DREAM.star, { glow: true, grad: 1 });
};
// Far out on the clouds: hills like plumped-up pillows and a patchwork quilt.
const quiltHillsInto = (b, v) => {
  const rng = makeRng(2010 + v);
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const x = sd * (27 + rng() * 15), z = -3 - i * 10 - rng() * 4, r = 6 + rng() * 5; quiltInto(b, x, WATER_Y - 0.6, z, r, 0.55 + rng() * 0.35, i * 2 + v + (sd > 0 ? 3 : 0)); puffInto(b, x - sd * r * 1.1, CL - 0.6, z + 2, 1.7); }
    for (let i = 0; i < 3; i++) puffInto(b, sd * (15 + rng() * 9), CL - 0.5, -rng() * CHUNK, 1.0 + rng() * 1.2, i % 2 ? 0xf0e8ff : 0xffffff);
    for (let i = 0; i < 3; i++) starInto(b, sd * (10 + rng() * 22), 7 + rng() * 9, -rng() * CHUNK, 0.6 + rng() * 0.5, i % 2 ? DREAM.star : 0xffffff, { glow: true, grad: 1 });
  }
};
// Everything that stands still in one stretch of Dream Time, as one model.
const dreamSet = (k) => prefab('dreamSet' + k, () => {
  const b = new Builder(0.86); b.detail = 0.62;
  if (k === 0) { b.at(13, 0, -14, -PI / 2, () => bedInto(b, 'teddy')); b.at(-12.5, 0, -31, PI / 2 - 0.3, () => clockInto(b)); }
  else if (k === 1) { b.at(14.5, 0, -24, -PI / 2 + 0.2, () => moonSeatInto(b)); b.at(-13, 0, -13, PI / 2, () => storyTeddyInto(b)); }
  else { b.at(-13, 0, -22, PI / 2, () => bedInto(b, 'sheep')); b.at(12.5, 0, -30, -PI / 2 + 0.3, () => clockInto(b)); }
  quiltHillsInto(b, k); toyBankInto(b, k);
  return b.build({ cast: false, receive: false });
});
// Counting sheep: a fence on a cloud, and a sheep (a part named 'leap') that jumps over it, again and again; it jumps along x.
const sheepJump = () => prefab('sheepJump', () => {
  const b = new Builder(0.86), g = new THREE.Group();
  puffInto(b, 0, CL, 0, 3.2); puffInto(b, -4.4, CL - 0.2, 0.4, 2.0, 0xf0e8ff); puffInto(b, 4.4, CL - 0.2, -0.3, 2.0, 0xf0e8ff);
  const y = CL + 1.5;
  for (const sz of [-1, 1]) b.box(0.24, 1.9, 0.24, 0xffffff, 0, y + 0.95, sz * 1.5).cone(0.2, 0.3, 0xffffff, 0, y + 2.05, sz * 1.5, 0, PI / 4, 0, { seg: 4 });
  for (const yy of [0.6, 1.3]) b.box(0.14, 0.26, 3.0, 0xf0e8ff, 0, y + yy, 0);
  sheepInto(b, -4.4, CL + 0.9, 0.4, 1.7, { asleep: true }); sheepInto(b, 4.6, CL + 0.9, -0.3, 1.7);
  g.add(b.build({ cast: true, receive: false }));
  const s = new Builder(0.86); sheepInto(s, 0, -0.9, 0, 1.9);
  const m = s.build({ cast: true, receive: false }); m.name = 'leap'; m.position.set(0, y + 1.0, 0); g.add(m);
  return g;
});
// A mobile over the pier: a cloud arch hung with stars and moons.
const dreamArch = () => prefab('dreamArch', () => {
  const b = new Builder(0.9);
  for (let i = 0; i <= 14; i++) { const a = PI * i / 14, x = Math.cos(a) * 5.6, y = 1.5 + Math.sin(a) * 6.0; b.sph(0.8 + (i % 2) * 0.25, i % 3 ? 0xffffff : 0xf0e8ff, x, y, 0, 1, 0.8, 0.9, { seg: 8 }); }
  for (const sx of [-1, 1]) puffInto(b, sx * 5.6, 0.6, 0, 1.0);
  for (const [x, len, kind] of [[-3.2, 1.4, 0], [-1.6, 2.2, 1], [0, 1.5, 0], [1.6, 2.4, 1], [3.2, 1.3, 0]]) {
    const top = 1.5 + Math.sqrt(Math.max(0, 1 - (x / 5.6) ** 2)) * 6.0 - 0.6;
    b.cyl(0.012, 0.012, len, 0xffffff, x, top - len / 2, 0, 0, 0, 0, { seg: 3 });
    if (kind) moonInto(b, x, top - len - 0.4, 0, 0.9); else starInto(b, x, top - len - 0.32, 0, 0.55, x ? DREAM.star : 0xffffff, { glow: true, grad: 1 });
  }
  return b.build({ cast: true, receive: false });
});
// A paper lantern that drifts over the clouds (0 a star lantern, 1 a round one with a sleepy face, 2 a little hot-air balloon with a teddy in it).
const dreamLantern = (v) => prefab('dreamLantern' + v, () => {
  const b = new Builder(0.86), o = { glow: true, grad: 0.85 };
  if (v === 0) { starInto(b, 0, 2.2, 0, 1.6, DREAM.star, o); b.cyl(0.01, 0.01, 1.2, 0xffffff, 0, 0.9, 0, 0, 0, 0, { seg: 3 }); puffInto(b, 0, 0.1, 0, 0.5); }
  else if (v === 1) { b.sph(0.9, 0xffc0d8, 0, 2.0, 0, 1, 1.1, 1, { seg: 12, ...o }); for (const sx of [-1, 1]) b.tor(0.14, 0.03, 0x6a5a9a, sx * 0.3, 2.1, 0.84, 0, 0, PI, { arc: PI, seg: 6, glow: true, grad: 1 }); b.cyl(0.4, 0.4, 0.12, 0x7a5a9a, 0, 3.0, 0, 0, 0, 0, { seg: 8 }).cyl(0.4, 0.4, 0.12, 0x7a5a9a, 0, 1.0, 0, 0, 0, 0, { seg: 8 }); for (let i = 0; i < 4; i++) b.box(0.05, 0.6, 0.02, DREAM.star, Math.cos(i * 1.57) * 0.3, 0.66, Math.sin(i * 1.57) * 0.3); }
  else { b.sph(1.2, DREAM.blue, 0, 3.2, 0, 1, 1.15, 1, { seg: 12 }); for (let i = 0; i < 3; i++) b.add(new THREE.SphereGeometry(1.21, 10, 8), i % 2 ? 0xffffff : DREAM.pink, 0, 3.2, 0, 0, i * PI / 3, 0, 0.18, 1.15, 1); b.box(0.9, 0.6, 0.9, 0xc9a26b, 0, 1.1, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.015, 0.015, 1.1, 0xffffff, sx * 0.4, 1.9, sz * 0.4, 0, 0, 0, { seg: 3 }); teddyInto(b, 0, 1.2, 0, 0.8, { cap: DREAM.pink }); }
  return b.build({ cast: true, receive: false });
});

// ---------- Pixel Land ----------
// (some of these are brighter than white paint would be: big flat blocks seen from the side come out dark otherwise)
const PXGRASS = new THREE.Color(0.24, 0.85, 0.13), PXGRASS2 = new THREE.Color(0.16, 0.62, 0.13), PXEARTH = 0xb57a4c, PXSTONE = 0xc4d0d8, PXSTONE2 = 0x9aa8b4, PXLAWN = new THREE.Color(0.36, 1.05, 0.2);
// A block island standing in the sea: grass on earth, with its top at y.
// Blades of grass hanging over the edge of a block of earth, w by d, whose grass is at y (only the sides that show: the front and the two ends).
const pxFringe = (b, x, y, z, w, d, c, st = 0.8) => {
  let k = 1; const h = () => 0.25 + ((k = (k * 7 + 3) % 11) / 11) * 0.6;
  for (const sx of [-1, 1]) for (let i = 0; i < Math.floor(d / st); i += 2) { const q = h(); b.box(0.12, q, st, c, x + sx * (w / 2 + 0.02), y - q / 2, z - d / 2 + (i + 0.5 + (k % 2)) * st, 0, 0, 0, { grad: 1 }); }
  for (let i = 0; i < Math.floor(w / st); i += 2) { const q = h(); b.box(st, q, 0.12, c, x - w / 2 + (i + 0.5 + (k % 2)) * st, y - q / 2, z + d / 2 + 0.02, 0, 0, 0, { grad: 1 }); }
};
// Darker and lighter blocks of earth showing in the sides.
const pxSpeckle = (b, x, y0, y1, z, w, d, cs) => {
  let k = 5; const r = () => (k = (k * 13 + 7) % 31) / 31, n = Math.round((w + d) * (y1 - y0) / 5);
  for (let i = 0; i < n; i++) { const s = 0.4 + r() * 0.5, y = y0 + s / 2 + r() * (y1 - y0 - s), c = cs[i % cs.length], e = i % 3; if (e === 2) b.box(s * 1.6, s, 0.1, c, x + (r() - 0.5) * (w - 1.4), y, z + d / 2 + 0.03, 0, 0, 0, { grad: 1 }); else b.box(0.1, s, s * 1.6, c, x + (e ? 1 : -1) * (w / 2 + 0.03), y, z + (r() - 0.5) * (d - 1.4), 0, 0, 0, { grad: 1 }); }
};
// A flower made of five cubes on a stalk, or (k = 3) a square mushroom.
const pxBloom = (b, x, y, z, k, s = 1) => {
  if (k === 3) { b.box(0.3 * s, 0.4 * s, 0.3 * s, 0xfff0d8, x, y + 0.2 * s, z).box(0.9 * s, 0.3 * s, 0.9 * s, 0x9a5ad8, x, y + 0.5 * s, z).box(0.6 * s, 0.2 * s, 0.6 * s, 0xb47af0, x, y + 0.74 * s, z).box(0.2 * s, 0.12 * s, 0.94 * s, 0xffffff, x + 0.2 * s, y + 0.52 * s, z); return; }
  const c = [0xff8fb0, 0xffffff, 0xffb347][k % 3];
  b.box(0.12 * s, 0.7 * s, 0.12 * s, 0x2f8f3c, x, y + 0.35 * s, z).box(0.3 * s, 0.12 * s, 0.12 * s, 0x2f8f3c, x + 0.12 * s, y + 0.25 * s, z).box(0.6 * s, 0.2 * s, 0.2 * s, c, x, y + 0.8 * s, z).box(0.2 * s, 0.6 * s, 0.2 * s, c, x, y + 0.8 * s, z).box(0.2 * s, 0.2 * s, 0.26 * s, 0xffd23f, x, y + 0.8 * s, z).box(0.26 * s, 0.2 * s, 0.2 * s, 0xffd23f, x, y + 0.8 * s, z);
};
const pxIsleInto = (b, x, z, w, d, y = -0.7) => {
  const y0 = WATER_Y - 1.2;
  b.box(w, y - 0.5 - y0, d, PXEARTH, x, (y - 0.5 + y0) / 2, z, 0, 0, 0, { grad: 0.8 }).box(w + 0.4, 0.5, d + 0.4, PXGRASS, x, y - 0.25, z, 0, 0, 0, { grad: 1 });
  // a beach of sand round the foot, foam, a fringe of grass and a chequered lawn
  b.box(w + 2.0, 0.3, d + 2.0, 0xf2dca0, x, WATER_Y + 0.02, z, 0, 0, 0, { grad: 1 }).box(w + 2.8, 0.1, d + 2.8, 0xd8f6ff, x, WATER_Y + 0.02, z, 0, 0, 0, { grad: 1 });
  pxFringe(b, x, y - 0.45, z, w + 0.3, d + 0.3, PXGRASS2); pxSpeckle(b, x, WATER_Y + 0.2, y - 0.6, z, w, d, [0x94603c, 0xcf9668, PXSTONE2]);
  const n = Math.floor(w / 2), m = Math.floor(d / 2); for (let i = 0; i < n; i++) for (let j = (i % 2); j < m; j += 2) b.box(w / n, 0.06, d / m, PXLAWN, x - w / 2 + (i + 0.5) * w / n, y + 0.02, z - d / 2 + (j + 0.5) * d / m, 0, 0, 0, { grad: 1 });
  for (let i = 0; i < 6; i++) pxBloom(b, x + (((i * 37) % 11) / 11 - 0.5) * (w - 0.8), y, z + (((i * 53) % 13) / 13 - 0.5) * (d - 0.8), i % 4);
};
// A hill in steps, like a wedding cake: earth with grass on every step (or stone with snow on top). Returns where its top is.
const pxHillInto = (b, x, z, w, d, n, rng, snow = false) => {
  let cx = x, cz = z; const h = 2.4;
  for (let i = 0; i < n; i++) {
    const k = 1 - (i / n) * 0.78, y0 = WATER_Y - 1 + i * h, W = w * k, D = d * k, g = snow ? (i >= n - 2 ? 0xffffff : PXSTONE2) : (i % 2 ? PXGRASS : PXGRASS2);
    b.box(W, h, D, snow ? PXSTONE : PXEARTH, cx, y0 + h / 2, cz, 0, 0, 0, { grad: 0.85 }).box(W + 0.5, 0.6, D + 0.5, g, cx, y0 + h + 0.3, cz, 0, 0, 0, { grad: 1 });
    if (W > 4) { pxFringe(b, cx, y0 + h + 0.05, cz, W + 0.4, D + 0.4, g, 1.2); pxSpeckle(b, cx, y0 + 0.3, y0 + h - 0.4, cz, W, D, snow ? [0x7c8890, 0xb8c4d0] : [0x94603c, 0xcf9668]); }
    if (i < n - 1) { cx += (rng() - 0.5) * w * 0.1; cz += (rng() - 0.5) * d * 0.1; }
  }
  return [cx, WATER_Y - 1 + n * h + 0.6, cz];
};
// A cottage of blocks with a stepped roof; the door is on +z.
const pxHouseInto = (b, x, y, z, ry, roof = 0xf04a4a, s = 1) => b.at(x, y, z, ry, () => {
  b.box(3.0, 2.0, 2.6, 0xfff0d0, 0, 1.0, 0, 0, 0, 0, { grad: 0.92 }).box(3.1, 0.4, 2.7, PXSTONE, 0, 0.2, 0); for (const sx of [-1, 1]) b.box(0.3, 2.0, 2.7, 0xb8743c, sx * 1.4, 1.0, 0);
  for (let i = 0; i < 4; i++) b.box(3.8 - i * 0.9, 0.5, 3.2, i % 2 ? roof : new THREE.Color(roof).multiplyScalar(0.8).getHex(), 0, 2.2 + i * 0.5, 0, 0, 0, 0, { grad: 1 }); b.box(0.5, 1.3, 0.5, PXSTONE2, 0.9, 3.7, -0.4).box(0.6, 0.5, 0.6, 0xffffff, 1.1, 4.8, -0.4).box(0.9, 0.7, 0.8, 0xffffff, 1.5, 5.6, -0.4);
  b.box(0.8, 1.3, 0.16, 0x7a4826, 0, 0.65, 1.32).box(0.14, 0.14, 0.2, 0xffd23f, 0.22, 0.65, 1.34); for (const sx of [-1, 1]) b.box(0.66, 0.66, 0.12, 0x5a3420, sx * 0.92, 1.25, 1.32).box(0.5, 0.5, 0.14, 0xffe680, sx * 0.92, 1.25, 1.34, 0, 0, 0, { glow: true, grad: 1 }).box(0.1, 0.5, 0.18, 0x5a3420, sx * 0.92, 1.25, 1.34).box(0.8, 0.2, 0.36, 0x5fbf4a, sx * 0.92, 0.82, 1.42).box(0.2, 0.2, 0.2, 0xff8fb0, sx * 0.92 - 0.2, 1.0, 1.46).box(0.2, 0.2, 0.2, 0xffd23f, sx * 0.92 + 0.2, 1.0, 1.46);
}, s);
// The shore close beside the boards: steps of sand, grass and stone rising out of the sea, with flowers, square rushes and somebody sunbathing.
const pxShoreInto = (b, v) => {
  const rng = makeRng(2140 + v);
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = -4 - i * 10 - rng() * 2, w = 2.4 + rng() * 1.0, d = 4.0 + rng() * 2.6, x = sd * (5.3 + w / 2), k = (i + v + (sd > 0 ? 1 : 0)) % 3, y = [-1.5, -1.9, -1.2][k], top = [PXGRASS, 0xf2dca0, PXGRASS2][k];
    b.box(w, y + 4, d, k === 1 ? 0xd8b878 : PXEARTH, x, (y - 4) / 2, z, 0, 0, 0, { grad: 0.85 }).box(w + 0.3, 0.4, d + 0.3, top, x, y - 0.1, z, 0, 0, 0, { grad: 1 }).box(w + 1.2, 0.12, d + 1.4, 0xd8f6ff, x, WATER_Y + 0.02, z, 0, 0, 0, { grad: 1 }).box(w * 0.55, 0.36, d * 0.5, k === 1 ? 0xffecb8 : PXLAWN, x + sd * 0.3, y + 0.26, z + 0.6, 0, 0, 0, { grad: 1 });
    if (k !== 1) { pxFringe(b, x, y - 0.25, z, w + 0.2, d + 0.2, top); for (let q = 0; q < 4; q++) pxBloom(b, x + (rng() - 0.5) * (w - 0.7), y + 0.1, z + (rng() - 0.5) * (d - 0.8), Math.floor(rng() * 4), 0.95); }
    else if (i % 2) { b.box(0.8, 0.3, 0.6, 0xf0564a, x, y + 0.3, z - 1.2).box(0.2, 0.3, 0.2, 0xf0564a, x - 0.45, y + 0.62, z - 1.0).box(0.2, 0.3, 0.2, 0xf0564a, x + 0.45, y + 0.62, z - 1.0); for (const s of [-1, 1]) b.box(0.12, 0.16, 0.12, 0xffffff, x + s * 0.18, y + 0.54, z - 1.0).box(0.06, 0.08, 0.04, 0x1b1f24, x + s * 0.18, y + 0.54, z - 0.93).box(0.3, 0.1, 0.12, 0xc43a34, x + s * 0.5, y + 0.16, z - 1.3); }      // a crab
    else { b.box(0.2, 1.8, 0.2, 0xffffff, x, y + 0.9, z - 1.2); for (let q = 0; q < 3; q++) b.box(2.0 - q * 0.6, 0.24, 2.0 - q * 0.6, q % 2 ? 0xffffff : 0xf04a4a, x, y + 1.7 + q * 0.24, z - 1.2); b.box(0.9, 0.08, 1.5, 0x5ad0e0, x + 0.3, y + 0.14, z - 1.2); }      // a sunshade and a towel
    for (let q = 0; q < 2; q++) { const rx = sd * (5.6 + rng() * 2.6), rz = z - d / 2 - 1.0 - rng() * 1.5; for (let u = 0; u < 3; u++) b.box(0.12, 0.8 + u * 0.35, 0.12, 0x4fa540, rx + u * 0.26, WATER_Y + 0.5 + u * 0.17, rz).box(0.2, 0.4, 0.2, 0x9a6640, rx + u * 0.26, WATER_Y + 1.0 + u * 0.35, rz); }
  }
};
// The lamp-post of Pixel Land: stacked blocks and two square lanterns. (The middle of each lantern is lit.)
const pixelLamp = () => prefab('pixelLamp', () => squareEdges(() => {
  const b = new Builder(0.86), S = 0x8a78f0, SD = 0x6a58d0;
  b.box(0.5, 0.24, 0.5, SD, 0, 0.12, 0).box(0.36, 0.24, 0.36, S, 0, 0.36, 0); for (let i = 0; i < 8; i++) b.box(0.16, 0.36, 0.16, i % 2 ? 0xffffff : S, 0, 0.66 + i * 0.36, 0);
  b.box(1.36, 0.14, 0.14, SD, 0, 3.6, 0).box(0.34, 0.3, 0.34, S, 0, 3.6, 0);
  for (const [i, c] of [[-1, 0], [1, 0]]) b.box(0.08, 0.16, 0.08, SD, i * 0.6, 3.46, 0).box(0.44, 0.1, 0.44, SD, i * 0.6, 3.36, 0).box(0.32, 0.32, 0.32, 0xffe680, i * 0.6, 3.15, 0, 0, 0, 0, { glow: true, grad: 1 }).box(0.36, 0.08, 0.36, SD, i * 0.6, 2.96, 0);
  pixelArtInto(b, PXART.heart, 0, 3.8, 0, 0.075, 0, 1.6);
  return b.build({ cast: true });
}));
// Square flags with a stepped point, each with a picture made of two or three pixels.
const pixelGarland = () => prefab('pixelGarland', () => squareEdges(() => {
  const b = new Builder(1), N = 16, y = (t) => -2 * t * (1 - t), cs = [0xf04a4a, 0xffd23f, 0x4f9cf0, 0x62c84e, 0xff86c0], o = { grad: 1 };
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N, z = -t * 20, yy = Math.round(y(t) * 8) / 8, c = cs[i % 5];
    b.box(0.05, 0.05, 20 / N, 0xffffff, 0, yy, z, 0, 0, 0, o).box(0.05, 0.3, 0.72, c, 0, yy - 0.17, z, 0, 0, 0, o).box(0.05, 0.14, 0.44, c, 0, yy - 0.39, z, 0, 0, 0, o).box(0.05, 0.12, 0.16, c, 0, yy - 0.52, z, 0, 0, 0, o).box(0.07, 0.12, 0.12, 0xffffff, 0, yy - 0.2, z, 0, 0, 0, o).box(0.07, 0.06, 0.28, 0xffffff, 0, yy - 0.2, z, 0, 0, 0, o);
  }
  return b.build({ receive: false });
}));
// A windmill of blocks on its own island; the sails (the part named 'whirl') go round. It faces +z.
const pixelMill = () => prefab('pixelMill', () => squareEdges(() => {
  const b = new Builder(0.9), g = new THREE.Group();
  pxIsleInto(b, 0, 0, 8, 8); for (let i = 0; i < 5; i++) b.box(3.6 - i * 0.4, 1.3, 3.6 - i * 0.4, i % 2 ? 0xfff0d0 : 0xffffff, 0, -0.05 + i * 1.3, 0, 0, 0, 0, { grad: 0.94 }); b.box(2.6, 0.5, 2.6, 0xf04a4a, 0, 6.0, 0).box(1.7, 0.5, 1.7, 0xc43a34, 0, 6.5, 0).box(0.8, 0.5, 0.8, 0xf04a4a, 0, 7.0, 0);
  b.box(1.0, 1.6, 0.3, 0x7a4826, 0, 0.1, 1.8).box(0.7, 0.7, 0.2, 0xffe680, 0, 2.7, 1.45, 0, 0, 0, { glow: true, grad: 1 }).box(0.3, 0.3, 1.0, PXSTONE2, 0, 5.2, 1.4); pxHouseInto(b, 2.7, -0.7, 1.6, 0.0, 0x4f9cf0, 0.6);
  g.add(b.build({ receive: false }));
  const s = new Builder(1); s.box(0.6, 0.6, 0.3, 0xffd23f, 0, 0, 0.1);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.cos(a), q = Math.sin(a), at = (r, o, w, h, col) => s.box(w, h, 0.12, col, c * r - q * o, q * r + c * o, 0, 0, 0, a, { grad: 1 }); at(1.9, 0, 3.4, 0.2, 0x7a4826); for (let k = 0; k < 4; k++) at(1.1 + k * 0.75, 0.5, 0.6, 0.8, k % 2 ? 0xffffff : [0xf04a4a, 0xffd23f, 0x4f9cf0, 0x62c84e][i]); }
  const m = s.build({ receive: false }); m.name = 'whirl'; m.position.set(0, 5.2, 2.0); g.add(m);
  return g;
}));
// A castle built out of blocks, with flags.
const pxCastleInto = (b) => {
  b.box(6, 3.2, 5, PXSTONE, 0, 1.6, 0, 0, 0, 0, { grad: 0.9 }).box(1.6, 2.0, 0.2, 0x94603c, 0, 1.0, 2.5).box(1.0, 0.5, 0.22, 0x94603c, 0, 2.2, 2.5);
  for (let i = -3; i <= 3; i += 2) b.box(0.7, 0.6, 0.7, PXSTONE2, i * 0.85, 3.5, 2.15);
  for (const [x, z, c] of [[-3, 2.5, 0xe5383b], [3, 2.5, 0x4f8fe0], [-3, -2.5, 0xffd23f], [3, -2.5, 0x7fe04a]]) {
    b.box(1.8, 5.4, 1.8, PXSTONE2, x, 2.7, z, 0, 0, 0, { grad: 0.9 }).box(2.2, 0.5, 2.2, PXSTONE, x, 5.65, z);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(0.6, 0.6, 0.6, PXSTONE, x + dx * 0.8, 6.2, z + dz * 0.8);
    b.box(0.5, 0.7, 0.1, 0x24262c, x, 3.8, z + (z > 0 ? 0.91 : -0.91)).box(0.12, 1.6, 0.12, 0x94603c, x, 6.7, z).box(0.9, 0.5, 0.08, c, x + 0.5, 7.2, z);
  }
  b.box(2.4, 3.6, 2.4, PXSTONE, 0, 4.8, -0.6, 0, 0, 0, { grad: 0.9 }).box(2.8, 0.5, 2.8, PXSTONE2, 0, 6.85, -0.6).box(0.6, 0.8, 0.1, 0xffd23f, 0, 5.4, 0.61, 0, 0, 0, { glow: true, grad: 1 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(0.7, 0.7, 0.7, PXSTONE, dx * 1.05, 7.45, -0.6 + dz * 1.05);
};
// A waterfall of blocks tumbling down the front (+z side) of a stepped hill with n steps.
const pxFallInto = (b, x, z, d, n) => {
  for (let i = 0; i < n; i++) { const k = 1 - (i / n) * 0.78, y0 = WATER_Y - 1 + i * 2.4; b.box(1.6, 2.5, 0.3, i % 2 ? 0x5ad0e0 : 0x4f8fe0, x, y0 + 1.25, z + d * k / 2 + 0.2, 0, 0, 0, { grad: 1 }).box(1.6, 0.3, d * 0.78 / n / 2 + 0.6, 0x5ad0e0, x, y0 + 2.75, z + d * k / 2 - d * 0.78 / n / 4 + 0.1); }
  for (const [dx, dz] of [[-1.0, 0.7], [0, 1.0], [0.9, 0.6], [-0.4, 1.5]]) b.box(0.6, 0.5, 0.6, 0xffffff, x + dx, WATER_Y + 0.2, z + d / 2 + dz);
};
// A picture board: pixel art standing on two posts, facing +z.
const pxBoardInto = (b, art, s = 0.62) => {
  const w = PXART[art][0].length * s, h = PXART[art].length * s;
  for (const sx of [-1, 1]) b.box(0.4, 2.4, 0.4, 0x94603c, sx * w * 0.3, 1.2, -0.1);
  b.box(w + 1.0, h + 1.0, 0.3, 0x24323f, 0, 2.0 + h / 2 + 0.5, -0.2, 0, 0, 0, { grad: 0.9 }).box(w + 1.4, 0.4, 0.5, 0xffd23f, 0, 2.0 + h + 1.1, -0.2).box(w + 1.4, 0.4, 0.5, 0xffd23f, 0, 1.9, -0.2);
  pixelArtInto(b, PXART[art], 0, 2.5, 0.1, s, 0, 0.7);
};
// Everything that stands still in one stretch of Pixel Land, as one model.
const pixelSet = (k) => prefab('pixelSet' + k, () => squareEdges(() => {
  const b = new Builder(0.9), rng = makeRng(2110 + k);
  if (k === 0) {
    pxIsleInto(b, 13.5, -13, 9, 9); b.at(13.5, -0.7, -13, -PI / 2, () => pxBoardInto(b, 'cat'));
    cubeTreeInto(b, 11, -0.7, -9.6, 0.8); cubeTreeInto(b, 15.6, -0.7, -16.4, 1.0, 0xffb347, 0xe58a2c);
    pxIsleInto(b, -14.5, -28, 11, 10); b.at(-14.5, -0.7, -28, PI / 2, () => pxCastleInto(b));
  } else if (k === 1) {
    pxIsleInto(b, -13.5, -12, 9, 9); b.at(-13.5, -0.7, -12, PI / 2, () => pxBoardInto(b, 'dog'));
    cubeTreeInto(b, -11, -0.7, -8.6, 0.8, 0xff8fb0, 0xe5709a); cubeTreeInto(b, -15.8, -0.7, -15.4, 1.0);
    pxIsleInto(b, 14, -28, 9, 9); b.at(14, -0.7, -28, -PI / 2, () => pxBoardInto(b, 'rocket', 0.7));
    cubeTreeInto(b, 11.4, -0.7, -31.4, 0.9);
  } else {
    pxIsleInto(b, 13.5, -24, 9, 12); b.at(13.5, -0.7, -24, -PI / 2, () => { pixelArtInto(b, PXART.heart, -3.4, 0, 0, 0.5, 0, 2); pixelArtInto(b, PXART.star, 3.2, 0, 0, 0.5, 0, 2); for (let i = 0; i < 4; i++) pixelArtInto(b, PXART.flower, -2.4 + i * 1.6, 0, 3.2, 0.24, 0, 1); });
    const top = pxHillInto(b, -19, -16, 16, 14, 4, rng); pxFallInto(b, -19, -16, 14, 4); cubeTreeInto(b, top[0] + 1.2, top[1], top[2] - 1, 1.2);
  }
  pxShoreInto(b, k);
  if (k === 0) { pxHouseInto(b, 16.2, -0.7, -10.6, -PI / 2, 0xf04a4a, 0.8); } else if (k === 1) { pxHouseInto(b, -16.6, -0.7, -9.4, PI / 2, 0x4f9cf0, 0.8); pxHouseInto(b, 16.6, -0.7, -25.2, -PI / 2, 0xffb347, 0.8); }
  // the hills far off, some with snow on, and little trees on their steps
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = sd * (34 + rng() * 12), z = -4 - i * 13 - rng() * 4, n = 3 + ((i + k + (sd > 0 ? 1 : 0)) % 3), snow = (i + k) % 3 === 0 && n > 3;
    const top = pxHillInto(b, x, z, 15 + rng() * 6, 12 + rng() * 4, n, rng, snow);
    if (!snow) cubeTreeInto(b, top[0], top[1], top[2], 1.3, i % 2 ? 0x4fae56 : 0x6fc24a, 0x3f9a4a);
  }
  // square stepping stones in the sea, and square lily pads
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const x = sd * (7 + rng() * 14), z = -rng() * CHUNK; b.box(1.2, 0.3, 1.2, i % 2 ? 0x7fe04a : PXSTONE, x, WATER_Y + 0.12, z, 0, 0, 0, { grad: 1 }); if (i % 2) b.box(0.3, 0.3, 0.3, 0xff8fb0, x + 0.2, WATER_Y + 0.4, z); }
  return b.build({ cast: false, receive: false });
}));
// A rainbow over the pier, built out of blocks, with a heart on top and two stars hanging from it.
const pixelArch = () => prefab('pixelArch', () => squareEdges(() => {
  const b = new Builder(0.92), cols = [0x4f8fe0, 0x7fe04a, 0xffd23f, 0xf0463e].map((c) => new THREE.Color(c).multiplyScalar(2)), g = 0.6;
  for (let i = -13; i <= 13; i++) {
    // each column of blocks, joined up into runs of one colour
    let run = null; const x = i * g;
    const flush = () => { if (run) b.box(g, (run.n) * g, g * 1.5, cols[run.c], x, 0.4 + (run.j0 + run.n / 2) * g, 0, 0, 0, 0, { grad: 1 }); run = null; };
    for (let j = 0; j <= 23; j++) {
      const r = Math.hypot(x, (j + 0.5) * g / 1.5), c = Math.floor((r - 5.0) / 0.62);
      if (c < 0 || c > 3) { flush(); continue; }
      if (run && run.c === c) run.n++; else { flush(); run = { c, j0: j, n: 1 }; }
    }
    flush();
  }
  for (const sx of [-1, 1]) b.box(4.4, 1.0, 2.0, 0xffffff, sx * 6.3, 0.5, 0.2, 0, 0, 0, { grad: 1 }).box(2.4, 0.8, 2.0, 0xffffff, sx * 6.0, 1.4, 0.2, 0, 0, 0, { grad: 1 }).box(1.2, 0.6, 1.6, 0xf0f6ff, sx * 7.6, 1.3, 0.3, 0, 0, 0, { grad: 1 });
  pixelArtInto(b, PXART.heart, 0, 11.5, 0, 0.3, 0, 2);
  for (const sx of [-1, 1]) { b.box(0.06, 1.2, 0.06, 0xffffff, sx * 3.3, 5.7, 0); pixelArtInto(b, PXART.star, sx * 3.3, 4.0, 0, 0.12, 0, 1.4); }
  return b.build({ cast: true, receive: false });
}));
// A square cloud (it bobs), three sizes.
const pixelCloud = (v) => prefab('pixelCloud' + v, () => squareEdges(() => {
  const b = new Builder(1), s = 1 + v * 0.35, W = new THREE.Color(1.9, 1.95, 2.05);
  b.box(5 * s, 1.2 * s, 2.4 * s, W, 0, 0, 0, 0, 0, 0, { grad: 0.92 }).box(2.6 * s, 1.0 * s, 2.0 * s, W, -0.5 * s, 1.0 * s, 0, 0, 0, 0, { grad: 0.92 }).box(1.4 * s, 0.8 * s, 1.6 * s, W, 1.6 * s, 0.8 * s, 0.1, 0, 0, 0, { grad: 0.92 }).box(1.6 * s, 0.6 * s, 1.8 * s, W, -2.6 * s, -0.5 * s, 0, 0, 0, 0, { grad: 0.92 });
  return b.build({ cast: false, receive: false });
}));
// A duck made of blocks, paddling about (it bobs on the sea); it faces +x.
const pixelDuck = () => prefab('pixelDuck', () => squareEdges(() => {
  const b = new Builder(0.9);
  b.box(2.6, 1.2, 1.8, 0xffd23f, 0, 0.5, 0, 0, 0, 0, { grad: 0.85 }).box(1.0, 0.6, 1.4, 0xffd23f, -1.5, 0.9, 0).box(0.5, 0.5, 1.0, 0xffe680, -2.0, 1.3, 0).box(1.3, 1.3, 1.3, 0xffd23f, 1.0, 1.7, 0, 0, 0, 0, { grad: 0.9 }).box(0.7, 0.3, 0.8, 0xff8a3c, 1.9, 1.5, 0);
  for (const sz of [-1, 1]) b.box(0.24, 0.3, 0.06, 0x1b1f24, 1.3, 1.9, sz * 0.66).box(1.4, 0.7, 0.2, 0xffb820, -0.2, 0.7, sz * 0.95);
  return b.build({ cast: true, receive: false });
}));
// A treasure cube turning on a pedestal of blocks (the part named 'spin' turns).
const pixelGem = () => prefab('pixelGem', () => squareEdges(() => {
  const b = new Builder(0.9), g = new THREE.Group();
  pxIsleInto(b, 0, 0, 5, 5); b.box(2.4, 0.8, 2.4, PXSTONE, 0, -0.3, 0).box(1.6, 0.8, 1.6, PXSTONE2, 0, 0.5, 0);
  g.add(b.build({ cast: true, receive: false }));
  const s = new Builder(1);
  s.box(1.5, 1.5, 1.5, 0xffd23f, 0, 0, 0, 0, 0, 0, { grad: 0.9 }).box(1.56, 0.9, 0.9, 0xfff6c0, 0, 0, 0, 0, 0, 0, { glow: true, grad: 1 }).box(0.9, 0.9, 1.56, 0xfff6c0, 0, 0, 0, 0, 0, 0, { glow: true, grad: 1 });
  for (const [x, y, z] of [[1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1]]) s.box(0.3, 0.3, 0.3, 0xffffff, x * 1.3, y * 0.6, z * 1.3, 0, 0, 0, { glow: true, grad: 1 });
  const m = s.build({ cast: false, receive: false }); m.name = 'spin'; m.position.set(0, 2.2, 0); m.rotation.z = 0.3; g.add(m);
  return g;
}));
// A jelly cube hopping along a row of blocks (the part named 'leap' hops along x).
const pixelHop = () => prefab('pixelHop', () => squareEdges(() => {
  const b = new Builder(0.9), g = new THREE.Group();
  for (let i = -2; i <= 2; i++) { b.box(1.8, 3 + (i & 1) * 0.5, 1.8, PXEARTH, i * 2.2, WATER_Y + 0.4, 0, 0, 0, 0, { grad: 0.85 }).box(2.0, 0.4, 2.0, i & 1 ? PXGRASS : PXGRASS2, i * 2.2, WATER_Y + 2.1 + (i & 1) * 0.25, 0, 0, 0, 0, { grad: 1 }); }
  g.add(b.build({ cast: true, receive: false }));
  const s = new Builder(0.9);
  s.box(1.3, 1.1, 1.2, 0xff8fb0, 0, 0.55, 0, 0, 0, 0, { grad: 0.8 }).box(1.0, 0.14, 0.9, 0xffc0d4, 0, 1.16, 0);
  for (const sx of [-1, 1]) s.box(0.22, 0.3, 0.04, 0xffffff, sx * 0.28, 0.7, 0.61, 0, 0, 0, { grad: 1 }).box(0.1, 0.14, 0.05, 0x1b1f24, sx * 0.28, 0.66, 0.62, 0, 0, 0, { grad: 1 });
  s.box(0.36, 0.07, 0.04, 0x1b1f24, 0, 0.34, 0.61);
  const m = s.build({ cast: true, receive: false }); m.name = 'leap'; m.position.set(0, WATER_Y + 2.6, 0); g.add(m);
  return g;
}));

// ---------- Disco Land ----------
const DGLOW = { glow: true, grad: 1 }, DDARK = 0x24202c, DCHROME = 0xc8c0d8;
// A stage standing in the sea with its top at deck level: dark, with a strip of light round the edge.
const discoStageInto = (b, x, z, w, d, col = NEON.pink) => {
  const y0 = WATER_Y - 1.2;
  b.box(w, -0.3 - y0, d, 0x2c2440, x, (-0.3 + y0) / 2, z, 0, 0, 0, { grad: 0.7 }).box(w + 0.3, 0.3, d + 0.3, 0x3a2f58, x, -0.15, z, 0, 0, 0, { grad: 1 });
  for (const s of [-1, 1]) b.box(w + 0.34, 0.1, 0.08, col, x, -0.12, z + s * (d / 2 + 0.16), 0, 0, 0, DGLOW).box(0.08, 0.1, d + 0.34, col, x + s * (w / 2 + 0.16), -0.12, z, 0, 0, 0, DGLOW);
};
// A dance floor of lit squares (6 by 6). Its two sets of colours, the parts named 'a' and 'b', take turns to light up.
const danceFloor = () => prefab('danceFloor', () => {
  const g = new THREE.Group(), base = new Builder(0.9);
  discoStageInto(base, 0, 0, 9.6, 9.6, NEON.cyan); base.box(9.2, 0.06, 9.2, 0x15121a, 0, 0.03, 0);
  g.add(base.build({ cast: false, receive: false }));
  for (const [name, off] of [['a', 0], ['b', 3]]) {
    const b = new Builder(1);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) b.box(1.36, 0.06, 1.36, NEONS[(i * 2 + j * 3 + ((i * j) % 2) + off) % 6], (i - 2.5) * 1.5, 0.08, (j - 2.5) * 1.5, 0, 0, 0, DGLOW);
    const m = b.build({ cast: false, receive: false }); m.name = name; g.add(m);
  }
  return g;
});
// Three dancers doing the same dance in a row (they bounce in time; two sets).
const discoDancers = (v) => prefab('discoDancers' + v, () => {
  const b = new Builder(0.9), T = v ? [NEON.cyan, NEON.yellow, NEON.pink] : [NEON.pink, NEON.green, NEON.orange], S = [0xc98a5a, 0x8a5a3c, 0xf0c8a0], H = [0x2a1c16, 0x1b1820, 0xb5651d];
  for (let i = 0; i < 3; i++) dancerInto(b, (i - 1) * 2.2, 0, i === 1 ? 0.8 : 0, 1.5, { top: T[i], legs: i === 1 ? 0xffe23f : 0xffffff, skin: S[(i + v) % 3], hair: H[(i + v * 2) % 3], left: (i + v) % 2 === 0 });
  return b.build({ cast: true, receive: false });
});
// The DJ: a bear in headphones and sunglasses behind the decks, with a wall of loudspeakers either side. It faces +z.
const djBooth = () => prefab('djBooth', () => {
  const b = new Builder(0.9), g = new THREE.Group();
  discoStageInto(b, 0, 0, 12, 8);
  b.box(5.2, 1.5, 1.6, 0x3a2f58, 0, 0.75, 1.4, 0, 0, 0, { grad: 0.85 }).box(5.4, 0.12, 1.8, DCHROME, 0, 1.56, 1.4);
  for (let i = 0; i < 9; i++) b.box(0.4, 0.2 + ((i * 7) % 5) * 0.22, 0.06, NEONS[i % 6], -2.0 + i * 0.5, 0.3 + (0.2 + ((i * 7) % 5) * 0.22) / 2, 2.22, 0, 0, 0, DGLOW);
  for (const sx of [-1, 1]) { recordInto(b, 0.62, sx * 1.4, 1.66, 1.4, 0, 0, 0, sx > 0 ? NEON.pink : NEON.cyan); b.box(0.06, 0.06, 0.7, DCHROME, sx * 1.4 + 0.6, 1.72, 1.2, 0, 0.4, 0); }
  b.box(0.9, 0.1, 0.6, DDARK, 0, 1.66, 1.4); for (let i = 0; i < 4; i++) b.cyl(0.06, 0.06, 0.1, NEONS[i], -0.3 + i * 0.2, 1.76, 1.4, 0, 0, 0, { seg: 6, ...DGLOW });
  // the DJ
  teddyInto(b, 0, 0, -0.3, 2.6, { stand: true, pj: NEON.purple, col: 0xb5814f });
  const hy = 1.22 * 2.6;
  b.tor(0.66, 0.07, DDARK, 0, hy + 0.05, -0.35, 0, 0, 0, { arc: PI, seg: 12, tseg: 5 });
  for (const sx of [-1, 1]) b.cyl(0.26, 0.26, 0.2, NEON.pink, sx * 0.68, hy, -0.35, 0, 0, PI / 2, { seg: 10 }).box(0.5, 0.26, 0.06, 0x15121a, sx * 0.28, hy + 0.12, 0.26);
  b.box(0.2, 0.06, 0.06, 0x15121a, 0, hy + 0.2, 0.26);
  // loudspeakers
  for (const sx of [-1, 1]) { speakerInto(b, sx * 4.6, 0, 0, 2.2, 2.6, 1.6, NEON.pink); speakerInto(b, sx * 4.6, 2.6, 0, 2.0, 2.2, 1.4, NEON.cyan); speakerInto(b, sx * 4.6, 4.8, 0, 1.6, 1.6, 1.2, NEON.yellow); }
  // a frame of lights with the sign on it
  for (const sx of [-1, 1]) b.cyl(0.1, 0.1, 8.4, DCHROME, sx * 3.2, 4.2, -2.4, 0, 0, 0, { seg: 6 });
  b.box(7.4, 1.9, 0.2, 0x1a0a3a, 0, 7.5, -2.4);
  for (let i = 0; i < 12; i++) b.sph(0.12, NEONS[i % 6], -3.5 + i * 0.636, 8.55, -2.3, 1, 1, 1, { seg: 6, ...DGLOW }).sph(0.12, NEONS[(i + 3) % 6], -3.5 + i * 0.636, 6.45, -2.3, 1, 1, 1, { seg: 6, ...DGLOW });
  g.add(b.build({ cast: true, receive: false }));
  const s = signMesh('DISCO', 6.6, 1.5, '#1a0a3a', '#ff7fd0', '#2fe0ff'); s.position.set(0, 7.5, -2.28); g.add(s);
  return g;
});
// A record player the size of a bandstand: the record (the part named 'spin') goes round and round.
const bigDeck = () => prefab('bigDeck', () => {
  const b = new Builder(0.9), g = new THREE.Group();
  discoStageInto(b, 0, 0, 10, 10, NEON.yellow);
  b.box(8.4, 1.0, 8.4, 0x7a2a5a, 0, 0.5, 0, 0, 0, 0, { grad: 0.85 }).cyl(3.5, 3.5, 0.2, DCHROME, -0.4, 1.1, 0.2, 0, 0, 0, { seg: 24 });
  b.cyl(0.3, 0.4, 0.6, DCHROME, 3.3, 1.3, -3.2, 0, 0, 0, { seg: 8 }).box(0.24, 0.24, 5.0, DCHROME, 2.6, 1.7, -0.9, 0, 0.3, 0).box(0.6, 0.3, 0.9, DDARK, 1.9, 1.56, 1.4, 0, 0.3, 0);
  for (let i = 0; i < 3; i++) b.cyl(0.3, 0.3, 0.2, NEONS[i], 3.3, 1.1, 1.6 + i * 0.9, 0, 0, 0, { seg: 8, ...DGLOW });
  g.add(b.build({ cast: true, receive: false }));
  const r = new Builder(0.9);
  r.cyl(3.3, 3.3, 0.1, 0x1b1820, 0, 0, 0, 0, 0, 0, { seg: 28 }).cyl(2.5, 2.5, 0.11, 0x2c2834, 0, 0, 0, 0, 0, 0, { seg: 28 }).cyl(1.2, 1.2, 0.13, NEON.pink, 0, 0, 0, 0, 0, 0, { seg: 16 }).cyl(0.14, 0.14, 0.3, DCHROME, 0, 0.1, 0, 0, 0, 0, { seg: 6 });
  r.box(0.7, 0.14, 0.3, NEON.yellow, 0.55, 0, 0).box(2.2, 0.105, 0.08, 0x4a4456, 2.2, 0, 0.5, 0, 0.2, 0);
  const m = r.build({ cast: false, receive: false }); m.name = 'spin'; m.position.set(-0.4, 1.28, 0.2); g.add(m);
  return g;
});
// A truss right over the pier with a great glitter ball hanging from it, far too high to bump into. The ball and its beams of
// coloured light (the part named 'spin') turn slowly.
const discoRig = () => prefab('discoRig', () => {
  const b = new Builder(0.9), g = new THREE.Group(), H = 14.4;
  for (const sx of [-1, 1]) {
    for (const dz of [-0.4, 0.4]) b.cyl(0.07, 0.07, H, DCHROME, sx * 6.2, H / 2, dz, 0, 0, 0, { seg: 5 });
    for (let i = 0; i < 9; i++) b.box(0.06, 0.06, 1.75, DCHROME, sx * 6.2, 0.8 + i * 1.6, 0, (i % 2 ? 1 : -1) * 1.1, 0, 0);
    b.box(1.6, 0.5, 1.6, DDARK, sx * 6.2, 0.25, 0);
    for (let i = 0; i < 3; i++) b.cyl(0.22, 0.16, 0.4, DDARK, sx * 5.4, H - 0.5, (i - 1) * 0.5, 0, 0, sx * 0.9, { seg: 8 }).cyl(0.2, 0.2, 0.05, NEONS[i + (sx > 0 ? 3 : 0)], sx * 5.24, H - 0.63, (i - 1) * 0.5, 0, 0, sx * 0.9, { seg: 8, ...DGLOW });
  }
  for (const dz of [-0.4, 0.4]) b.box(12.6, 0.12, 0.12, DCHROME, 0, H, dz).box(12.6, 0.12, 0.12, DCHROME, 0, H - 0.8, dz);
  for (let i = 0; i < 10; i++) b.box(1.5, 0.06, 0.06, DCHROME, -5.6 + i * 1.25, H - 0.4, 0.4, 0, 0, (i % 2 ? 1 : -1) * 0.6);
  b.cyl(0.03, 0.03, 0.9, DCHROME, 0, H - 1.25, 0, 0, 0, 0, { seg: 4 });
  g.add(b.build({ cast: false, receive: false }));
  const s = new Builder(1), r = new Builder(1), spin = new THREE.Group();
  discoBallInto(s, 1.5, 0, 0, 0);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, tilt = 0.32 + (i % 3) * 0.1, L = 7.5; r.box(L, 0.07, 0.07, NEONS[i % 6], Math.cos(a) * Math.cos(tilt) * (1.5 + L / 2), -Math.sin(tilt) * (1.5 + L / 2), -Math.sin(a) * Math.cos(tilt) * (1.5 + L / 2), 0, a, -tilt, DGLOW); }
  // (the beams are their own model, marked as light, so that a high camera knows it may fly through them: see camera.js)
  const beams = r.build({ cast: false, receive: false }); beams.userData.light = true;
  spin.add(s.build({ cast: false, receive: false }), beams); spin.name = 'spin'; spin.position.set(0, H - 3.2, 0); g.add(spin);
  return g;
});
// Hoops of neon over the pier, three colours one inside the other.
const neonHoop = (v) => prefab('neonHoop' + v, () => {
  const b = new Builder(1), c = v ? [NEON.cyan, NEON.yellow, NEON.pink] : [NEON.pink, NEON.purple, NEON.cyan];
  for (let i = 0; i < 3; i++) b.tor(7.6 - i * 0.5, 0.11, c[i], 0, 0.2, 0, 0, 0, 0, { arc: PI, seg: 30, tseg: 5, ...DGLOW });
  for (const sx of [-1, 1]) b.box(2.0, 0.5, 1.2, DDARK, sx * 7.1, 0.1, 0);
  noteInto(b, -0.4, 8.0, 0, 1.3, c[2], true);
  return b.build({ cast: false, receive: false });
});
// A thing that floats about over the sea, glowing (it bobs): 0 a pair of notes, 1 a star, 2 a single note.
const neonFloat = (v) => prefab('neonFloat' + v, () => {
  const b = new Builder(1);
  if (v === 0) noteInto(b, -0.8, -1, 0, 2.2, NEON.yellow, true); else if (v === 2) noteInto(b, -0.4, -1, 0, 2.2, NEON.green);
  else starInto(b, 0, 0, 0, 2.2, NEON.pink, DGLOW);
  return b.build({ cast: false, receive: false });
});
// A neon palm tree, about 4.4 s high: a dark trunk with rings of light, and leaves made of bent tube.
const DSHARP = { ...DGLOW, sharp: true };
const neonPalmInto = (b, x, y, z, s = 1, col = NEON.green, lean = 0.2) => {
  for (let i = 0; i < 6; i++) { const t = i / 6; b.cyl(0.13 * s, 0.17 * s, 0.6 * s, 0x5a4a96, x + lean * t * t * 2 * s, y + (0.3 + i * 0.55) * s, z, 0, 0, -lean * t * 1.2, { seg: 7 }).tor(0.16 * s, 0.035 * s, NEON.pink, x + lean * t * t * 2 * s, y + (0.55 + i * 0.55) * s, z, PI / 2, 0, 0, { seg: 8, tseg: 3, ...DGLOW }); }
  const tx = x + lean * 1.9 * s, ty = y + 3.5 * s;
  for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.3; b.at(tx, ty, z, a, () => { b.tor(0.8 * s, 0.05 * s, col, 0.8 * s, -0.15 * s, 0, 0, 0, 0.35, { arc: PI * 0.72, seg: 8, tseg: 4, ...DGLOW }); for (let q = 0; q < 4; q++) { const w = 0.6 + q * 0.5; b.box(0.05 * s, 0.34 * s, 0.05 * s, col, (0.8 + Math.cos(w + 0.35) * 0.8) * s, (-0.32 + Math.sin(w + 0.35) * 0.8) * s, 0, 0, 0, 0, DSHARP); } }); }
  for (let i = 0; i < 3; i++) b.sph(0.16 * s, NEON.orange, tx + Math.cos(i * 2.1) * 0.2 * s, ty - 0.12 * s, z + Math.sin(i * 2.1) * 0.2 * s, 1, 1, 1, { seg: 6 });
};
// A block of the town: a stepped tower with fins of light up the front, a canopy over the door and a neon sign. The front is on +z.
const decoInto = (b, x, z, ry, w, h, c, c2, wall, sign, rng) => b.at(x, WATER_Y - 1, z, ry, () => {
  const d = w * 0.9, f = d / 2, W2 = wall[1];
  b.box(w, h * 0.72, d, wall[0], 0, h * 0.36, 0, 0, 0, 0, { grad: 0.7 }).box(w * 0.7, h * 0.18, d * 0.7, W2, 0, h * 0.81, 0).box(w * 0.4, h * 0.12, d * 0.4, wall[0], 0, h * 0.96, 0);
  for (const [k, q] of [[1, 0.72], [0.7, 0.9], [0.4, 1.02]]) b.box(w * k + 0.24, 0.2, d * k + 0.24, c, 0, h * q, 0, 0, 0, 0, DSHARP);
  // rounded shoulders either side, a middle rib that runs right up, and rows of windows
  for (const sx of [-1, 1]) b.cyl(w * 0.16, w * 0.16, h * 0.6, W2, sx * w * 0.42, h * 0.3, f - 0.1, 0, 0, 0, { sharp: true, seg: 10 }).box(0.14, h * 0.5, 0.14, c2, sx * w * 0.42, h * 0.32, f + w * 0.16 - 0.1, 0, 0, 0, DSHARP);
  b.box(w * 0.16, h * 0.3, 0.5, W2, 0, h * 0.85, f * 0.7);
  for (let r = 0; r < Math.floor(h * 0.64 / 1.9) - 1; r++) for (const q of [-1, 0, 1]) if (rng() < 0.72) b.box(w * 0.13, 0.8, 0.1, rng() < 0.6 ? 0xe8c070 : c, q * w * 0.2, 4.4 + r * 1.9, f + 0.04, 0, 0, 0, DSHARP);
  b.box(w * 0.8, 0.5, 1.6, W2, 0, 3.1, f + 0.6).box(w * 0.84, 0.14, 1.66, c2, 0, 3.0, f + 0.62, 0, 0, 0, DSHARP).box(w * 0.3, 1.6, 0.1, 0xe8c070, 0, 1.9, f + 0.04, 0, 0, 0, DSHARP);
  const sy = h * 1.02 + 1.6;
  b.cyl(0.08, 0.08, 1.4, DCHROME, 0, h * 1.04, 0, 0, 0, 0, { sharp: true, seg: 5 });
  if (sign === 0) starInto(b, 0, sy, 0, 1.5, c2, DGLOW); else if (sign === 1) noteInto(b, -1.0, sy - 1.0, 0, 2.3, c2, true);
  else if (sign === 2) b.tor(1.4, 0.14, c2, 0, sy + 0.2, 0, 0, 0, 0, { seg: 20, tseg: 4, ...DGLOW }).tor(0.95, 0.09, c, 0, sy + 0.2, 0, 0, 0, 0, { seg: 18, tseg: 4, ...DGLOW }).cyl(0.4, 0.4, 0.14, NEON.yellow, 0, sy + 0.2, 0, PI / 2, 0, 0, { sharp: true, seg: 12, ...DGLOW });
  else { for (const sx of [-1, 1]) b.sph(0.62, c2, sx * 0.55, sy + 0.5, 0, 1, 1, 0.35, { seg: 10, ...DGLOW }); b.cone(1.08, 1.5, c2, 0, sy - 0.45, 0, PI, 0, 0, { sharp: true, seg: 12, ...DGLOW }); }
});
// Something beside the boards: a dark little terrace with a strip of light round it, and on it 0 palms and a pile of records, 1 a cassette
// and a stereo as big as sheds, 2 palms and a bar shaped like a pineapple.
const discoTerraceInto = (b, sd, z, kind) => {
  const x = sd * 7.4; discoStageInto(b, x, z, 4.0, 8.4, [NEON.cyan, NEON.pink, NEON.yellow][kind]);
  if (kind === 0) {
    neonPalmInto(b, x + sd * 0.4, 0, z - 2.6, 1.15, NEON.green, sd * 0.2); neonPalmInto(b, x - sd * 0.6, 0, z + 2.9, 0.85, NEON.cyan, sd * -0.16);
    for (let i = 0; i < 9; i++) recordInto(b, 1.2, x + Math.sin(i * 2.3) * 0.14, 0.12 + i * 0.16, z + Math.cos(i * 1.7) * 0.14, 0, 0, 0, NEONS[i % 6]);
  } else if (kind === 1) {
    b.at(x, 0, z + 1.8, sd * -PI / 2 + sd * 0.35, () => { b.box(3.4, 2.1, 0.6, 0xff5fb4, 0, 1.1, 0, -0.14, 0, 0, { grad: 0.88 }).box(3.0, 1.2, 0.66, 0xffffff, 0, 1.3, 0, -0.14, 0, 0).box(2.2, 0.7, 0.72, 0x4a3f78, 0, 1.2, 0.02, -0.14, 0, 0).box(3.0, 0.16, 0.68, NEON.cyan, 0, 1.74, -0.06, -0.14, 0, 0); for (const sx of [-1, 1]) b.cyl(0.3, 0.3, 0.8, 0xffffff, sx * 0.66, 1.2, 0.02, PI / 2 - 0.14, 0, 0, { sharp: true, seg: 12 }).cyl(0.12, 0.12, 0.84, 0x2a2440, sx * 0.66, 1.2, 0.02, PI / 2 - 0.14, 0, 0, { sharp: true, seg: 8 }); });
    b.at(x, 0, z - 2.2, sd * -PI / 2 - sd * 0.3, () => { b.box(3.4, 1.8, 1.0, 0x7a5fd8, 0, 0.95, 0, 0, 0, 0, { grad: 0.88 }).box(3.5, 0.2, 1.06, 0xffffff, 0, 1.9, 0); for (const sx of [-1, 1]) b.cyl(0.68, 0.68, 0.1, 0x2a2440, sx * 0.96, 0.95, 0.5, PI / 2, 0, 0, { sharp: true, seg: 16 }).tor(0.68, 0.08, sx > 0 ? NEON.pink : NEON.cyan, sx * 0.96, 0.95, 0.56, 0, 0, 0, { seg: 16, tseg: 4, ...DGLOW }).sph(0.3, 0xffffff, sx * 0.96, 0.95, 0.54, 1, 1, 0.5, { seg: 8 }).cyl(0.06, 0.06, 0.5, DCHROME, sx * 1.3, 2.2, 0, 0, 0, 0, { sharp: true, seg: 5 }); b.box(2.7, 0.12, 0.12, DCHROME, 0, 2.44, 0); for (let i = 0; i < 4; i++) b.box(0.12, 0.3 + (i % 3) * 0.22, 0.06, NEONS[i], -0.24 + i * 0.16, 0.7 + (i % 3) * 0.11, 0.53, 0, 0, 0, DSHARP); });
  } else {
    neonPalmInto(b, x + sd * 0.7, 0, z + 3.1, 1.0, NEON.yellow, sd * -0.18);
    b.sph(1.4, 0xf0a83a, x, 1.5, z - 0.6, 1, 1.15, 1, { seg: 12 }); for (let i = 0; i < 4; i++) b.tor(1.36 - Math.abs(i - 1.5) * 0.16, 0.05, 0xc87820, x, 0.7 + i * 0.55, z - 0.6, PI / 2 + (i % 2 ? 0.25 : -0.25), 0, 0, { seg: 14, tseg: 3 });
    b.box(0.5, 0.9, 2.0, 0x4a3f78, x - sd * 1.16, 1.5, z - 0.6).box(0.7, 0.14, 2.3, 0xffffff, x - sd * 1.4, 1.0, z - 0.6).box(0.12, 0.7, 1.8, 0xe8c070, x - sd * 1.38, 1.5, z - 0.6, 0, 0, 0, DSHARP); for (let i = 0; i < 3; i++) b.cone(0.13, 0.3, NEONS[i], x - sd * 1.5, 1.24, z - 1.3 + i * 0.7, PI, 0, 0, { sharp: true, seg: 7, ...DGLOW });
    for (let i = 0; i < 9; i++) { const a = i * 0.698; b.cone(0.26, 1.6, 0x4fc870, x + Math.cos(a) * 0.4, 3.5, z - 0.6 + Math.sin(a) * 0.4, Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55, { sharp: true, seg: 5 }); }
    recordInto(b, 0.7, x + sd * 0.4, 0.7, z - 3.3, PI / 2 - 0.2, sd * -PI / 2, 0, NEON.pink);
  }
};
// Everything that stands still in one stretch of Disco Land, as one model: the town all lit up for the night, and a few big things nearer by.
const discoSet = (k) => prefab('discoSet' + k, () => {
  const b = new Builder(0.66), rng = makeRng(2210 + k), WALLS = [[0x3a2c78, 0x5a45a8], [0x6a2f78, 0x8f48a0], [0x243f80, 0x3a62b0]]; b.detail = 0.62;
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = 5.4 + rng() * 2.6, h = 11 + rng() * 11, x = sd * (26 + rng() * 14), z = -4 - i * 10 - rng() * 3, q = i + k * 2 + (sd > 0 ? 3 : 0);
    decoInto(b, x, z, -sd * PI / 2 + sd * 0.3, w, h, NEONS[q % 6], NEONS[(q + 1) % 6], WALLS[(i + k + (sd > 0 ? 1 : 0)) % 3], (i + k + (sd > 0 ? 2 : 0)) % 4, rng);
  }
  for (const [sd, z, kind] of [[[1, -23, 0], [1, -34, 2], [-1, -7, 1], [-1, -17, 0]], [[-1, -25, 2], [-1, -35, 0], [1, -7, 1], [1, -17, 0]], [[-1, -7, 0], [-1, -18, 1], [1, -7, 2], [1, -33, 0]]][k]) discoTerraceInto(b, sd, z, kind);
  if (k === 2) {
    // a giant roller boot, and two lava lamps as tall as houses
    discoStageInto(b, 12.5, -20, 10, 12, NEON.green);
    b.at(12.5, 0, -20, -PI / 2, () => {
      b.box(6.4, 0.5, 2.6, DCHROME, 0, 1.9, 0).sph(1.5, 0xffffff, 1.9, 3.0, 0, 1.5, 0.75, 0.85, { seg: 12 }).cyl(1.25, 1.4, 3.6, 0xffffff, -1.5, 4.2, 0, 0, 0, 0.06, { seg: 12 }).cyl(1.5, 1.4, 0.6, NEON.pink, -1.62, 6.2, 0, 0, 0, 0.06, { seg: 12 });
      b.box(5.2, 0.5, 2.7, NEON.cyan, 0.3, 2.4, 0).box(2.2, 0.36, 2.8, NEON.pink, 0.8, 3.7, 0, 0, 0, -0.5);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.95, 0.95, 0.7, NEON.yellow, sx * 2.1, 0.95, sz * 1.4, PI / 2, 0, 0, { seg: 14 }).cyl(0.36, 0.36, 0.76, 0xffffff, sx * 2.1, 0.95, sz * 1.4, PI / 2, 0, 0, { seg: 8 });
      b.cyl(0.5, 0.65, 0.9, NEON.orange, 3.6, 1.0, 0, 0, 0, -0.5, { seg: 8 });
      for (let i = 0; i < 4; i++) b.box(0.2, 0.2, 1.5, NEON.pink, -0.3 + i * 0.5, 4.0 + i * 0.5 - i * i * 0.2, 0);
      for (const sz of [-1, 1]) starInto(b, -1.5, 4.6, sz * 1.36, 0.8, NEON.yellow, DGLOW);
    });
    for (const dz of [-5, 5]) {
      b.cyl(0.6, 1.0, 1.2, DCHROME, 15.5, 0.6, -20 + dz, 0, 0, 0, { seg: 12 }).cyl(0.5, 0.9, 4.0, dz > 0 ? NEON.purple : NEON.orange, 15.5, 3.2, -20 + dz, 0, 0, 0, { seg: 12, ...DGLOW }).cyl(0.34, 0.5, 0.8, DCHROME, 15.5, 5.6, -20 + dz, 0, 0, 0, { seg: 12 });
      for (const [y, r] of [[2.0, 0.5], [3.3, 0.36], [4.3, 0.26]]) b.sph(r, dz > 0 ? NEON.pink : NEON.yellow, 15.5 - 0.52 + (y - 1.2) * 0.1, y, -20 + dz + (y > 3 ? 0.1 : -0.1), 0.5, 1.3, 1, { seg: 8, ...DGLOW });
    }
  }
  // glitter balls bobbing in the sea like buoys
  for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { const x = sd * (17 + rng() * 6), z = -rng() * CHUNK; discoBallInto(b, 0.9, x, WATER_Y + 0.5, z); }
  return b.build({ cast: false, receive: false });
});
// The lamp-post of Disco Land: a chrome stalk with a twist of neon round it, two spotlights, and a glitter ball on the top.
const discoLamp = () => prefab('discoLamp', () => {
  const b = new Builder(0.8), P = 0x7a68c0, W = 0xe8e0f4; b.detail = 0.6;
  b.cyl(0.3, 0.36, 0.2, P, 0, 0.1, 0, 0, 0, 0, { sharp: true, seg: 10 }).cyl(0.14, 0.26, 0.3, W, 0, 0.35, 0, 0, 0, 0, { sharp: true, seg: 10 }).cyl(0.06, 0.07, 3.1, W, 0, 2.0, 0, 0, 0, 0, { sharp: true, seg: 8 });
  for (let i = 0; i < 7; i++) b.tor(0.12, 0.028, i % 2 ? 0xc83080 : 0x20a0c0, 0, 0.8 + i * 0.36, 0, PI / 2 + 0.35, 0, 0, { seg: 9, tseg: 3, ...DGLOW });
  b.cap(0.05, 1.1, W, 0, 3.4, 0, 0, 0, PI / 2, { seg: 6 });
  for (const sx of [-1, 1]) b.cyl(0.2, 0.13, 0.36, sx > 0 ? 0xff5fb4 : 0x35c4e0, sx * 0.62, 3.2, 0, PI, 0, sx * -0.3, { sharp: true, seg: 10 }).cyl(0.17, 0.17, 0.04, 0xe8c070, sx * 0.68, 3.02, 0, 0, 0, sx * 0.3, { sharp: true, seg: 10, ...DGLOW });
  b.add(new THREE.IcosahedronGeometry(0.3, 1), (px, py, pz, i) => [0xffffff, 0xffb8e4, 0xb8f0ff, 0xfff0a0, 0xd8c0ff, 0xc8c8e0][(Math.floor(i / 3) * 5) % 6], 0, 3.86, 0).cyl(0.05, 0.12, 0.14, P, 0, 3.52, 0, 0, 0, 0, { sharp: true, seg: 7 });
  return b.build({ cast: true });
});
// A string of neon shapes: stars, notes and round bulbs.
const discoGarland = () => prefab('discoGarland', () => {
  const b = new Builder(1), N = 12, y = (t) => -2 * t * (1 - t), C = [0xc83080, 0x20a0c0, 0xc8a828, 0x7a40c8, 0x40b868]; b.detail = 0.55;
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N, z = -t * 20, yy = y(t), c = C[i % 5];
    b.box(0.03, 0.03, 20 / N + 0.02, 0x8a7ac0, 0, yy, z, Math.atan2(y(t - 0.5 / N) - y(t + 0.5 / N), 20 / N) * -1, 0, 0, { ...DGLOW, sharp: true });
    b.at(0, yy - 0.3, z, PI / 2, () => { if (i % 3 === 0) starInto(b, 0, 0, 0, 0.27, c, { ...DGLOW, seg: 6 }); else if (i % 3 === 1) b.sph(0.13, c, 0, 0.08, 0, 1, 1.2, 1, { seg: 7, ...DGLOW }); else noteInto(b, -0.18, -0.2, 0, 0.45, c, true, DGLOW); });
  }
  return b.build({ cast: false, receive: false });
});

// ---------- the Upside-Down World ----------
// Robyn and her pier stay the right way up (so nothing about running changes); it is everything else that has turned over. The
// land hangs overhead in islands, grass downwards, with the houses and trees dangling from it, and where the sea was there is sky.
const UP_H = 13.5;   // how high the nearest upside-down islands hang over the deck
// Put something in upside down: a holder is turned over at (x, y, z) and obj hangs from it. Returns obj, which can still be animated.
function hang(parent, obj, x, y, z, ry = 0, s = 1) {
  const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.z = PI; parent.add(h);
  obj.position.set(0, 0, 0); obj.rotation.set(0, ry, 0); if (s !== 1) obj.scale.setScalar(s); h.add(obj);
  return obj;
}
// The ground of an island (built the right way up: grass on top at y = 0, rock underneath) with a few flowers.
const UPG = [new THREE.Color(0.55, 1.45, 0.4), new THREE.Color(0.75, 1.75, 0.5), new THREE.Color(0.4, 1.05, 0.35)], UPE = [new THREE.Color(0.95, 0.55, 0.3), new THREE.Color(0.72, 0.4, 0.24), new THREE.Color(0.55, 0.36, 0.3)];
const isleBaseInto = (b, r, rng) => {
  // turf with a mown pattern and a shaggy edge, then layers of earth and stone, ending in a point with roots sticking out
  b.cyl(r, r * 0.95, 0.5, UPG[0], 0, -0.25, 0, 0, 0, 0, { seg: 18, grad: 1 }).cyl(r * 0.8, r * 0.8, 0.06, UPG[1], 0, 0.01, 0, 0, 0, 0, { seg: 18, grad: 1 }).cyl(r * 0.6, r * 0.6, 0.06, UPG[0], 0, 0.03, 0, 0, 0, 0, { seg: 16, grad: 1 }).cyl(r * 0.36, r * 0.36, 0.06, UPG[1], 0, 0.05, 0, 0, 0, 0, { seg: 14, grad: 1 });
  const n = r > 4 ? 18 : 10; for (let i = 0; i < n; i++) { const a = i / n * 6.283; b.sph(r * 0.2, UPG[i % 2 ? 0 : 2], Math.cos(a) * r * 0.9, -0.34, Math.sin(a) * r * 0.9, 1, 0.42 + rng() * 0.3, 1, { seg: 7 }); }
  b.cyl(r * 0.9, r * 0.74, r * 0.2, UPE[0], 0, -0.45 - r * 0.1, 0, 0, 0, 0, { seg: 11 }).cyl(r * 0.76, r * 0.52, r * 0.2, UPE[1], 0, -0.45 - r * 0.29, 0, 0, 0.3, 0, { seg: 10 }).cyl(r * 0.5, r * 0.28, r * 0.2, UPE[0], 0, -0.45 - r * 0.48, 0, 0, 0.6, 0, { seg: 9 }).cone(r * 0.28, r * 0.4, UPE[2], 0, -0.45 - r * 0.77, 0, PI, 0, 0, { seg: 7 });
  for (let i = 0; i < 5; i++) { const a = rng() * 6.28, d = r * (0.45 + rng() * 0.3); b.sph(r * 0.13, UPS.rock, Math.cos(a) * d, -0.6 - r * (0.42 - d / r * 0.3), Math.sin(a) * d, 1, 0.8, 1, { seg: 6 }); }
  // flowers in clumps, big enough to see from the pier
  for (let i = 0; i < (r > 4 ? 9 : 5); i++) { const a = rng() * 6.28, d = r * (0.35 + rng() * 0.5), c = [0xffffff, 0xffd84a, 0xff86c0, 0xf0564a][i % 4]; for (let k = 0; k < 3; k++) b.add(new THREE.OctahedronGeometry(0.25, 0), c, Math.cos(a) * d + Math.cos(k * 2.1) * 0.24, 0.16, Math.sin(a) * d + Math.sin(k * 2.1) * 0.24, 0, k, 0, 1, 0.8, 1); b.sph(0.26, UPG[2], Math.cos(a) * d, 0.06, Math.sin(a) * d, 1.4, 0.6, 1.4, { seg: 6 }); }
};
// Water that runs off the edge of an island at the angle a, over the turf and away down the rock: which, up there, means that it falls up.
const upFallInto = (b, r, a, w = 1.5) => b.at(0, 0, 0, -a, () => {
  const W = new THREE.Color(0.5, 1.25, 1.5), F = new THREE.Color(1.5, 1.6, 1.7);
  b.box(r * 0.5, 0.08, w, W, r * 0.76, 0.09, 0, 0, 0, 0, { grad: 1 }).cyl(0.34, 0.34, w, W, r + 0.02, -0.22, 0, PI / 2, 0, 0, { seg: 9, grad: 1 }).box(0.22, r * 1.15, w, W, r + 0.26, -0.2 - r * 0.57, 0, 0, 0, 0, { grad: 1 });
  for (let i = -1; i <= 1; i++) b.box(0.26, r * (0.8 + i * 0.12), w * 0.1, F, r + 0.28, -0.3 - r * 0.42, i * w * 0.3, 0, 0, 0, { grad: 1 });
  for (let i = 0; i < 6; i++) b.sph(0.34 + (i % 3) * 0.1, F, r + 0.3 + (i % 2) * 0.3, -0.3 - r * 1.15 - (i % 3) * 0.18, (i - 2.5) * w * 0.24, 1, 1, 1, { seg: 7 });
});
// An island to hang upside down: 0 a village, 1 a lighthouse and a pond, 2 a park with a bandstand, 3 a farm, 4 a funfair.
const upIsle = (v) => prefab('upIsle' + v, () => {
  const b = new Builder(0.8), rng = makeRng(2310 + v), r = 6.2; b.detail = 0.6;
  isleBaseInto(b, r, rng);
  if (v === 0) {
    cottageInto(b, -2.6, 0, 1.6, 0.3, 2.6, UPS.roofs[0]); cottageInto(b, 2.4, 0, 2.2, -0.4, 2.2, UPS.roofs[1]); cottageInto(b, 0.4, 0, -2.6, 0.1, 2.4, UPS.roofs[2]);
    roundTreeInto(b, -3.8, 0, -2.2, 1.1); roundTreeInto(b, 3.9, 0, -1.4, 0.9, UPS.leafD, 0xffd23f);
    b.cyl(0.5, 0.5, 0.5, UPS.rock, 0, 0.25, 0.9, 0, 0, 0, { seg: 9 }).cyl(0.4, 0.4, 0.06, 0x5ad0e0, 0, 0.5, 0.9, 0, 0, 0, { seg: 9 });
  } else if (v === 1) {
    for (let i = 0; i < 5; i++) b.cyl(0.95 - i * 0.1, 1.05 - i * 0.1, 1.2, i % 2 ? 0xffffff : 0xe5383b, -1.4, 0.6 + i * 1.2, -1, 0, 0, 0, { seg: 12 });
    b.cyl(0.8, 0.8, 0.12, 0x3a4252, -1.4, 6.06, -1, 0, 0, 0, { seg: 12 }).cyl(0.4, 0.4, 0.7, 0xfff3c0, -1.4, 6.47, -1, 0, 0, 0, { seg: 8, glow: true, grad: 1 }).cone(0.6, 0.6, 0xe5383b, -1.4, 7.12, -1, 0, 0, 0, { seg: 10 });
    cottageInto(b, 2.6, 0, -1.8, -0.3, 2.2, UPS.roofs[3]);
    b.cyl(2.2, 2.2, 0.06, 0x5ad0e0, 1.2, 0.04, 2.6, 0, 0, 0, { seg: 14 });
    upFallInto(b, r, 0.75, 1.6);
    b.sph(0.8, 0xe5383b, 1.4, 0.1, 2.8, 0.55, 0.4, 1.1, { seg: 9 }).box(0.8, 0.06, 0.2, 0xfff3d6, 1.4, 0.36, 2.8);
    for (const [x, z] of [[0.2, 2.0], [2.4, 3.4]]) b.sph(0.2, 0xffd23f, x, 0.2, z, 1.2, 0.8, 1, { seg: 7 }).sph(0.13, 0xffd23f, x + 0.16, 0.38, z, 1, 1, 1, { seg: 6 }).cone(0.05, 0.12, 0xff8a3c, x + 0.3, 0.36, z, 0, 0, -PI / 2, { seg: 5 });
    roundTreeInto(b, -3.9, 0, 2.2, 1.0);
  } else if (v === 2) {
    b.cyl(2.2, 2.2, 0.3, 0xfff3d6, 0, 0.15, 0, 0, 0, 0, { seg: 8 });
    for (let i = 0; i < 8; i++) b.cyl(0.07, 0.07, 2.0, 0xffffff, Math.cos(i * PI / 4) * 2.0, 1.3, Math.sin(i * PI / 4) * 2.0, 0, 0, 0, { seg: 5 });
    b.cone(2.6, 1.3, 0x4f8fe0, 0, 2.95, 0, 0, PI / 8, 0, { seg: 8 }).sph(0.2, 0xffd23f, 0, 3.7, 0, 1, 1, 1, { seg: 7 });
    roundTreeInto(b, -3.9, 0, 1.4, 1.1, UPS.leaf, 0xff8fb0); roundTreeInto(b, 3.6, 0, 2.4, 0.9); roundTreeInto(b, 3.2, 0, -3.0, 1.2, UPS.leafD);
    for (const [x, z] of [[-3.0, -3.0], [0.6, 4.2]]) b.cyl(0.07, 0.1, 2.6, 0x1f4a44, x, 1.3, z, 0, 0, 0, { seg: 6 }).sph(0.26, 0xfff3c0, x, 2.75, z, 1, 1, 1, { seg: 8, glow: true, grad: 1 });
    b.box(1.4, 0.1, 0.4, 0x8a5a3c, -1.2, 0.5, 3.6).box(1.4, 0.4, 0.08, 0x8a5a3c, -1.2, 0.8, 3.4).box(0.1, 0.5, 0.4, 0x1f4a44, -1.8, 0.25, 3.6).box(0.1, 0.5, 0.4, 0x1f4a44, -0.6, 0.25, 3.6);
  } else if (v === 4) {
    // the funfair: a big wheel with everybody still aboard, a helter-skelter and a striped tent
    const W = [0xf0564a, 0xffd84a, 0x35b8c8, 0xff86c0, 0x66c850, 0xa070e0];
    for (const sz of [-1, 1]) { for (const sx of [-1, 1]) b.cyl(0.11, 0.14, 5.0, 0xffffff, -1.2 + sx * 0.9, 2.3, sz * 0.7, 0, 0, sx * 0.38, { seg: 6 }); b.tor(3.4, 0.12, 0xffffff, -1.2, 4.5, sz * 0.5, 0, 0, 0, { seg: 26, tseg: 5 }).tor(2.2, 0.07, 0xffd84a, -1.2, 4.5, sz * 0.5, 0, 0, 0, { seg: 20, tseg: 4 }); }
    b.cyl(0.4, 0.4, 1.5, 0xf0564a, -1.2, 4.5, 0, PI / 2, 0, 0, { seg: 10 });
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, x = -1.2 + Math.cos(a) * 3.4, y = 4.5 + Math.sin(a) * 3.4; for (const sz of [-1, 1]) b.box(3.4, 0.08, 0.08, 0xffffff, -1.2 + Math.cos(a) * 1.7, 4.5 + Math.sin(a) * 1.7, sz * 0.5, 0, 0, a, { sharp: true }); b.cyl(0.55, 0.4, 0.55, W[i % 6], x, y - 0.5, 0, 0, 0, 0, { seg: 9 }).cone(0.65, 0.4, 0xffffff, x, y + 0.4, 0, 0, 0, 0, { seg: 9 }).sph(0.22, 0xf0c8a0, x, y, 0, 1, 1, 1, { seg: 7 }); }
    b.cyl(0.6, 1.0, 4.4, 0xfff3d6, 3.6, 2.2, -1.6, 0, 0, 0, { seg: 12 }).cone(1.0, 1.3, 0xf0564a, 3.6, 5.2, -1.6, 0, 0, 0, { seg: 12 }).sph(0.2, 0xffd84a, 3.6, 5.95, -1.6, 1, 1, 1, { seg: 6 }); for (let i = 0; i < 22; i++) { const a = i * 0.62, h = 4.0 - i * 0.18, R = 0.95 + i * 0.024; b.box(0.75, 0.12, 0.62, i % 2 ? 0x35b8c8 : 0x4fc8d8, 3.6 + Math.cos(a) * R, h, -1.6 + Math.sin(a) * R, 0, -a, 0, { sharp: true }); }
    b.cyl(1.5, 1.5, 1.4, 0xffffff, 2.2, 0.7, 3.4, 0, 0, 0, { seg: 10 }).cone(1.9, 1.5, 0xf0564a, 2.2, 2.15, 3.4, 0, 0, 0, { seg: 10 }).sph(0.2, 0xffd84a, 2.2, 3.0, 3.4, 1, 1, 1, { seg: 6 }).box(0.8, 1.0, 0.1, 0x7a2a2a, 2.2, 0.5, 4.88);
    roundTreeInto(b, -4.4, 0, 2.6, 0.9, UPS.leaf, 0xffd23f);
  } else {
    upFallInto(b, r, 2.5, 1.3);
    cottageInto(b, -2.2, 0, -1.6, 0.2, 3.0, UPS.roofs[0], 0xc94a3a);
    for (const [x, z] of [[2.2, 2.2], [3.2, 1.2], [2.9, 3.0]]) b.cyl(0.55, 0.55, 0.8, 0xe8c070, x, 0.4, z, 0, 0, PI / 2, { seg: 10 });
    for (let i = 0; i < 6; i++) { const a = -0.6 + i * 0.5; b.box(0.1, 0.8, 0.1, 0xffffff, Math.cos(a) * 5.2, 0.4, Math.sin(a) * 5.2); if (i < 5) b.box(0.06, 0.1, 2.6, 0xffffff, Math.cos(a + 0.25) * 5.1, 0.55, Math.sin(a + 0.25) * 5.1, 0, -(a + 0.25), 0); }
    sheepInto(b, 0.8, 0, 3.6, 1.2, { ry: 0.6 }); sheepInto(b, -1.6, 0, 3.0, 1.2, { ry: 2.4 }); cowInto(b, 2.6, 0, -2.4, -0.8, 1.2);
    roundTreeInto(b, -4.2, 0, 1.8, 1.0, UPS.leaf, 0xe5383b);
  }
  return b.build({ cast: false, receive: false });
});
// A little island with just one thing on it: 0 a tree, 1 a cottage, 2 a cow.
const upIslet = (v) => prefab('upIslet' + v, () => {
  const b = new Builder(0.88), rng = makeRng(2330 + v); b.detail = 0.75;
  isleBaseInto(b, 2.6, rng);
  if (v === 0) roundTreeInto(b, 0, 0, 0, 1.3); else if (v === 1) { cottageInto(b, 0, 0, 0, 0.3, 2.4, UPS.roofs[1]); roundTreeInto(b, 1.7, 0, -1.0, 0.6); } else { cowInto(b, 0, 0, 0.2, 0.5, 1.3); roundTreeInto(b, -1.6, 0, -0.8, 0.7); }
  return b.build({ cast: false, receive: false });
});
// A stretch of another pier, to hang upside down right overhead: lamp-posts, a bench and a kiosk.
const upPier = () => prefab('upPier', () => {
  const b = new Builder(0.86);
  b.box(7, 0.4, 18, 0xd9a868, 0, -0.2, 0, 0, 0, 0, { grad: 1 });
  for (let i = 0; i < 9; i++) b.box(7.04, 0.03, 0.06, 0x9a6a44, 0, 0.01, -8 + i * 2);
  for (const sx of [-1, 1]) {
    b.box(0.12, 0.12, 18, 0x1f8f86, sx * 3.3, 1.0, 0);
    for (let i = 0; i < 7; i++) b.box(0.08, 1.0, 0.08, 0xffffff, sx * 3.3, 0.5, -8.6 + i * 2.86);
    b.cyl(0.08, 0.12, 3.6, 0x1f4a44, sx * 2.9, 1.8, sx * 4, 0, 0, 0, { seg: 6 }).sph(0.34, 0xfff3c0, sx * 2.9, 3.8, sx * 4, 1, 1, 1, { seg: 8, glow: true, grad: 1 }).cone(0.36, 0.26, 0x1f4a44, sx * 2.9, 4.2, sx * 4, 0, 0, 0, { seg: 8 });
  }
  b.box(2.0, 2.2, 1.6, 0xfff3d6, -1.6, 1.1, -1, 0, 0, 0, { grad: 0.9 }).prism(2.4, 0.9, 2.0, 0xe5383b, -1.6, 2.2, -1, PI / 2).box(1.4, 0.8, 0.06, 0x24323f, -1.6, 1.4, -0.18);
  b.box(1.6, 0.1, 0.5, 0x8a5a3c, 1.8, 0.5, 2.5).box(1.6, 0.45, 0.08, 0x8a5a3c, 1.8, 0.85, 2.28).box(0.1, 0.5, 0.5, 0x1f4a44, 1.1, 0.25, 2.5).box(0.1, 0.5, 0.5, 0x1f4a44, 2.5, 0.25, 2.5);
  return b.build({ cast: false, receive: false });
});
// A bunch of balloons tied to the rail: it is the balloons that hold the pier up, now that there is no sea under it.
const liftBalloons = (v) => prefab('liftBalloons' + v, () => {
  const b = new Builder(0.9), cols = v ? [0xffd23f, 0x5ad0e0, 0xff8fb0, 0x7fc46a, 0xffffff] : [0xf0564a, 0x7fc46a, 0xa070e0, 0xffd23f, 0x4fa8f8];
  for (let i = 0; i < 5; i++) {
    const x = [-0.55, 0.5, 0, -0.3, 0.35][i], y = [3.2, 3.3, 3.9, 4.35, 4.5][i], z = [0.1, -0.1, 0.3, -0.25, 0.1][i], c = cols[i];
    b.sph(0.42, c, x, y, z, 1, 1.2, 1, { seg: 10 }).cone(0.07, 0.1, c, x, y - 0.54, z, 0, 0, 0, { seg: 5 }).sph(0.09, 0xffffff, x - 0.16, y + 0.2, z + 0.32, 1, 1.4, 0.5, { seg: 5 });
    b.cyl(0.012, 0.012, y - 0.5, 0xffffff, x / 2, (y - 0.5) / 2, z / 2, z / (y - 0.5), 0, -x / (y - 0.5), { seg: 3 });
  }
  b.sph(0.1, 0xf0564a, -0.12, 0.05, 0.06, 1.3, 0.8, 0.8, { seg: 6 }).sph(0.1, 0xf0564a, 0.12, 0.05, 0.06, 1.3, 0.8, 0.8, { seg: 6 }).sph(0.06, 0xffd23f, 0, 0.05, 0.1, 1, 1, 1, { seg: 5 });
  return b.build({ cast: false, receive: false });
});
// The lamp-post of the Upside-Down World: it stands on its lantern, and there are flowers growing out of its foot, up in the air.
const upsideLamp = () => prefab('upsideLamp', () => {
  const b = new Builder(0.84), G = 0xf07a4a, D = 0xc8502e, Y = 0xffd84a; b.detail = 0.6;
  b.cone(0.3, 0.2, D, 0, 0.1, 0, PI, 0, 0, { sharp: true, seg: 8 }).cyl(0.36, 0.28, 0.08, G, 0, 0.22, 0, 0, 0, 0, { sharp: true, seg: 8 }).cyl(0.2, 0.26, 0.6, 0xffe08a, 0, 0.56, 0, 0, 0, 0, { sharp: true, seg: 8, glow: true, grad: 1 }).cyl(0.3, 0.24, 0.09, G, 0, 0.9, 0, 0, 0, 0, { sharp: true, seg: 8 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; b.cyl(0.02, 0.02, 0.66, D, Math.cos(a) * 0.25, 0.56, Math.sin(a) * 0.25, 0, 0, 0, { sharp: true, seg: 4 }); }
  b.cyl(0.06, 0.08, 2.3, 0xffffff, 0, 2.08, 0, 0, 0, 0, { sharp: true, seg: 8 }); for (let i = 0; i < 5; i++) b.tor(0.075, 0.03, i % 2 ? Y : G, 0, 1.2 + i * 0.42, 0, PI / 2, 0, 0, { seg: 9, tseg: 4 });
  b.cyl(0.3, 0.09, 0.26, D, 0, 3.32, 0, 0, 0, 0, { sharp: true, seg: 9 }).cyl(0.34, 0.34, 0.1, G, 0, 3.5, 0, 0, 0, 0, { sharp: true, seg: 9 }).sph(0.34, 0x66c850, 0, 3.54, 0, 1, 0.42, 1, { seg: 9 });
  for (const [x, z, h, c] of [[-0.17, 0.06, 0.28, 0xff86c0], [0.15, 0.1, 0.36, 0xffffff], [0.02, -0.14, 0.46, 0x8fc8ff], [0.02, 0.2, 0.2, 0xffffff]]) { b.cyl(0.015, 0.015, h, 0x46a848, x, 3.62 + h / 2, z, 0, 0, 0, { sharp: true, seg: 4 }).sph(0.05, Y, x, 3.64 + h, z, 1, 1, 1.4, { seg: 5 }); for (let i = 0; i < 5; i++) b.add(new THREE.OctahedronGeometry(0.075, 0), c, x + Math.cos(i * 1.257) * 0.09, 3.64 + h + Math.sin(i * 1.257) * 0.09, z, 0, 0, 0, 1, 1, 0.6); }
  return b.build({ cast: true });
});
// Flags that fly straight up from their string, and a little balloon here and there doing the pulling.
const upsideGarland = () => prefab('upsideGarland', () => {
  const b = new Builder(1), N = 18, y = (t) => -2 * t * (1 - t), C = [0xf0564a, 0xffd84a, 0x35b8c8, 0xff86c0, 0x66c850], o = { grad: 1 }; b.detail = 0.6;
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N, z = -t * 20, yy = y(t), c = C[i % 5], r = Math.atan2(y(t - 0.5 / N) - y(t + 0.5 / N), 20 / N);
    b.box(0.035, 0.035, 20 / N + 0.02, 0xffffff, 0, yy, z, -r, 0, 0, { grad: 1, sharp: true });
    if (i % 6 === 3) b.cyl(0.012, 0.012, 0.5, 0xffffff, 0, yy + 0.25, z, 0, 0, 0, { seg: 3 }).sph(0.2, c, 0, yy + 0.68, z, 1, 1.2, 1, { seg: 6 });
    else b.at(0, yy, z, PI / 2, () => { b.cone(0.36, 0.56, c, 0, 0.29, 0, 0, 0, 0, { seg: 3 }); });
  }
  const g = b.build({ receive: false }); return g;
});
// Things standing about on the clouds beside the boards, all of them the wrong way up: 0 a teapot pouring its tea up into the sky,
// 1 a beach hut on the point of its roof, 2 a goldfish in a bowl, 3 a sandcastle and its bucket, 4 deckchairs and a brolly.
const upCloudInto = (b, x, z, kind, sd) => {
  const y = -1.0; puffInto(b, x, y - 0.75, z, 1.6); puffInto(b, x + sd * 1.0, y - 1.0, z - 1.8, 1.3, 0xeef6ff);
  b.at(x, y, z, sd * -0.6, () => {
    if (kind === 0) {
      b.sph(1.15, 0x35b8c8, 0, 1.15, 0, 1.1, 0.85, 1.1, { seg: 14 }).cyl(0.6, 0.7, 0.2, 0xffffff, 0, 2.1, 0, 0, 0, 0, { seg: 12 }).sph(0.62, 0x35b8c8, 0, 0.32, 0, 1, 0.4, 1, { seg: 10 }).sph(0.2, 0xffd84a, 0, 0.05, 0, 1, 1, 1, { seg: 7 }).tor(0.5, 0.12, 0x35b8c8, -1.35, 1.2, 0, 0, 0, 0, { seg: 12, tseg: 6 }).cyl(0.14, 0.3, 1.1, 0x35b8c8, 1.35, 1.4, 0, 0, 0, -0.75, { seg: 9 });
      for (let i = 0; i < 7; i++) b.sph(0.17 - i * 0.012, 0xe89048, 1.8 + Math.sin(i * 0.4) * 0.3, 2.0 + i * 0.42, 0, 1, 1.5, 1, { seg: 6 }); for (let i = 0; i < 6; i++) b.sph(0.18, 0xffffff, Math.cos(i * 1.047) * 0.92, 1.2, Math.sin(i * 1.047) * 0.92 * 1.05, 1, 1, 0.5, { seg: 6 });
    } else if (kind === 1) {
      b.at(0, 0, 0, sd > 0 ? -0.8 : 0.8, () => b.flip(0, 3.5, 0, () => { b.box(1.7, 2.1, 1.5, 0xffffff, 0, 1.05, 0, 0, 0, 0, { grad: 0.94 }).prism(2.0, 1.1, 1.8, 0xf0564a, 0, 2.1, 0, 0).box(0.6, 1.3, 0.06, 0xffd84a, 0, 0.65, 0.78).box(1.9, 0.14, 1.7, 0xa87048, 0, -0.07, 0); for (const i of [-1, 1]) b.box(0.3, 2.1, 0.05, 0xf0564a, i * 0.6, 1.05, 0.76); }));
    } else if (kind === 2) {
      b.sph(1.25, 0x9fe4f4, 0, 1.25, 0, 1, 0.9, 1, { seg: 14 }).cyl(0.75, 0.75, 0.16, 0xffffff, 0, 0.12, 0, 0, 0, 0, { seg: 14 }); b.sph(0.5, 0xff8a3c, 0.0, 2.75, 0, 1.3, 0.8, 0.7, { seg: 11 }).cone(0.4, 0.55, 0xffa850, -0.85, 2.8, 0, 0, 0, -PI / 2, { seg: 5 }).cone(0.2, 0.4, 0xffa850, 0, 2.3, 0, PI, 0, 0, { seg: 5 });
      for (const s of [-1, 1]) b.sph(0.13, 0xffffff, 0.36, 2.66, s * 0.27, 1, 1, 0.6, { seg: 7 }).sph(0.07, 0x1b1f24, 0.4, 2.66, s * 0.33, 1, 1, 0.6, { seg: 5 }); for (let i = 0; i < 3; i++) b.sph(0.12 + i * 0.05, 0xd8f4ff, 0.9 + i * 0.2, 2.5 - i * 0.5, 0.2, 1, 1, 1, { seg: 6 });
    } else if (kind === 3) {
      const S = 0xf5d890; b.flip(0, 3.0, 0, () => { b.box(2.6, 0.5, 2.0, S, 0, 0.25, 0).cyl(0.55, 0.7, 1.4, S, 0, 1.2, 0, 0, 0, 0, { seg: 10 }).cone(0.6, 0.9, 0xff86c0, 0, 2.4, 0, 0, 0, 0, { seg: 10 }); for (const s of [-1, 1]) { b.cyl(0.42, 0.5, 1.0, S, s * 0.95, 0.95, 0.3, 0, 0, 0, { seg: 9 }).cone(0.48, 0.7, 0x4fa8f8, s * 0.95, 1.8, 0.3, 0, 0, 0, { seg: 9 }); } b.box(0.4, 0.7, 0.06, 0x7a4a2e, 0, 0.9, 0.68); });
    } else {
      for (const s of [-1, 1]) b.at(s * 0.8, 0, s * 0.3, s * 0.2, () => { for (const q of [-1, 1]) b.box(0.09, 1.9, 0.09, 0xc89058, q * 0.45, 0.8, 0, 0.6, 0, 0).box(0.09, 1.5, 0.09, 0xc89058, q * 0.45, 0.66, 0, -0.6, 0, 0); for (let i = 0; i < 5; i++) b.box(0.17, 1.5, 0.05, i % 2 ? 0xffffff : (s > 0 ? 0xf0564a : 0x35b8c8), (i - 2) * 0.17, 0.8, 0.1, 0.6, 0, 0); });
      b.cyl(0.05, 0.05, 2.6, 0xffffff, 0, 1.9, -0.8, 0, 0, 0, { seg: 6 }); for (let i = 0; i < 8; i++) b.at(0, 3.5, -0.8, i * PI / 4, () => b.cone(0.52, 0.9, i % 2 ? 0xffffff : 0xffd84a, 0.62, 0, 0, PI, 0, 0.5, { seg: 4 }));
    }
  });
};
// Everything that stays still in one stretch of the Upside-Down World, as one model: clouds underneath, where the sea used to be, and
// rainbows the wrong way up (they smile).
const upSet = (k) => prefab('upSet' + k, () => {
  const b = new Builder(0.9), rng = makeRng(2350 + k); b.detail = 0.65;
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 5; i++) puffInto(b, sd * (8 + rng() * 26), -4 - rng() * 9, -rng() * CHUNK, 1.6 + rng() * 2.2, i % 2 ? 0xf0f6ff : 0xffffff);
    if ((k + (sd > 0 ? 1 : 0)) % 2 === 0) {
      const x = sd * (30 + rng() * 6), z = -10 - rng() * 20;
      [0xe5383b, 0xffb347, 0xffd23f, 0x7fc46a, 0x4f8fe0, 0xa070e0].forEach((c, i) => b.tor(8 - i * 0.5, 0.26, c, x, 15, z, 0, sd * 0.5, PI, { arc: PI, seg: 22, tseg: 4 }));
      for (const s of [-1, 1]) puffInto(b, x + s * 7.5 * Math.cos(0.5), 15.4, z - sd * s * 7.5 * Math.sin(0.5), 1.8);
    }
  }
  puffInto(b, (k - 1) * 2.5, -7, -20, 3.2);
  // things standing on clouds, right beside the boards
  for (const [sd, z, kind] of [[[1, -5, 0], [-1, -14, 1], [1, -22, 2], [-1, -35, 4]], [[-1, -5, 3], [1, -14, 4], [-1, -22, 0], [1, -36, 1]], [[1, -5, 1], [-1, -15, 2], [1, -23, 3], [-1, -36, 0]]][k]) upCloudInto(b, sd * 7.6, z, kind, sd);
  // the beams under the deck (there are no legs: there is nothing for them to stand in)
  for (const sx of [-1, 1]) b.box(0.3, 0.45, CHUNK, C.woodDeep, sx * (DECK_HALF - 0.4), -0.5, -CHUNK / 2);
  for (let i = 0; i < 8; i++) b.box(DECK_HALF * 2, 0.3, 0.22, C.woodDark, 0, -0.42, -2.5 - i * 5);
  return b.build({ cast: false, receive: false });
});

// ---------- Giraffe World ----------
// A giraffe whose neck (the part named 'neck') can nod: 0 plain, 1 in a long stripy scarf.
const giraffe = (v) => prefab('giraffe' + v, () => {
  const g = new THREE.Group(), b = new Builder(0.86), n = new Builder(0.86);
  giraffeBodyInto(b);
  g.add(b.build({ cast: false, receive: false }));
  giraffeNeckInto(n, 2.2, 0.35);
  if (v === 1) { for (let i = 0; i < 4; i++) n.tor(0.27 - i * 0.012, 0.07, i % 2 ? 0xfff3d6 : 0xe5383b, 0, 0.5 + i * 0.13, 0.19 + i * 0.047, PI / 2 + 0.35, 0, 0, { seg: 10, tseg: 5 }); n.cap(0.07, 0.7, 0xe5383b, 0.26, 0.2, 0.3, 0.1, 0, 0.15, { seg: 6 }).cap(0.07, 0.5, 0xfff3d6, 0.3, 0.3, 0.1, -0.1, 0, 0.3, { seg: 6 }); }
  const m = n.build({ cast: false, receive: false }); m.name = 'neck'; m.position.set(0, 2.35, 0.62); g.add(m);
  return g;
});
// A patch of savannah standing in the water hole: golden grass with tufts, r across, its top just below the deck.
const savIsleInto = (b, x, z, r, rng) => {
  const y0 = WATER_Y - 1.2, y = -0.5, bank = 0xb8794a, bankL = 0xd89a62;
  // the bank in layers, each a little further out, like the cut edge of a cake
  b.cyl(r * 1.0, r * 1.04, 0.7, bankL, x, y - 0.35, z, 0, 0, 0, { seg: 14, grad: 0.85 }).cyl(r * 1.05, r * 1.1, 0.8, bank, x, y - 1.05, z, 0, 0.2, 0, { seg: 13, grad: 0.85 }).cyl(r * 1.13, r * 1.2, y - 1.4 - y0, 0x9a6038, x, (y - 1.4 + y0) / 2, z, 0, 0.5, 0, { seg: 12, grad: 0.8 });
  b.cyl(r * 0.99, r * 1.02, 0.2, GIR.grass, x, y + 0.0, z, 0, 0, 0, { seg: 14, grad: 1 });
  // worn paths, greener dips and tussocks
  for (let i = 0; i < 5; i++) { const a = rng() * 6.28, d = r * rng() * 0.6; b.sph(1, [0xf0d488, 0xb8b050, 0xcfa850][i % 3], x + Math.cos(a) * d, y + 0.09, z + Math.sin(a) * d, r * (0.2 + rng() * 0.16), 0.05, r * (0.14 + rng() * 0.14), { seg: 8 }); }
  for (let i = 0; i < 15; i++) { const a = rng() * 6.28, d = r * (0.35 + rng() * 0.6); savTuftInto(b, x + Math.cos(a) * d, y + 0.06, z + Math.sin(a) * d, 1.0 + rng() * 0.8, i % 3 ? GIR.grassD : 0xb0a840, 4); }
  for (let i = 0; i < 7; i++) { const a = rng() * 6.28, d = r * (0.94 + rng() * 0.2); b.add(new THREE.DodecahedronGeometry(1), i % 2 ? 0xd8a878 : 0xa8785a, x + Math.cos(a) * d, y - 0.1 - rng() * 0.6, z + Math.sin(a) * d, i, i, 0, 0.35 + rng() * 0.4, 0.3 + rng() * 0.25, 0.4 + rng() * 0.3); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + rng(), px = x + Math.cos(a) * r * 0.86, pz = z + Math.sin(a) * r * 0.86; b.sph(0.13, [0xff6f6f, 0xffffff, 0xff8fb0][i % 3], px, y + 0.28, pz, 1, 0.6, 1, { seg: 5 }).cyl(0.02, 0.02, 0.24, GIR.leafD, px, y + 0.16, pz, 0, 0, 0, { seg: 3 }); }
};
// A tall thin house for a tall thin person, who is at home: the chimney is for the neck. It faces +z.
const giraffeHouseInto = (b) => {
  // rounded plaster corners, timber bands, shutters and window boxes on every floor, a balcony half way up and a thatched roof
  const W = 0xfff0d2, T = 0x8a4a2c, SH = 0x2f9fa8;
  b.box(3.4, 0.5, 3.4, 0xc89a68, 0, 0.2, 0).box(2.7, 5.4, 2.7, W, 0, 2.9, 0, 0, 0, 0, { grad: 0.88 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.24, 5.4, 0.24, T, sx * 1.32, 2.9, sz * 1.32);
  for (const y of [2.3, 4.0]) b.box(2.94, 0.18, 2.94, T, 0, y, 0);
  b.cone(2.75, 1.3, 0xd8a850, 0, 6.15, 0, 0, PI / 4, 0, { seg: 4, grad: 0.8 }).cone(2.1, 1.4, 0xe8c068, 0, 6.75, 0, 0, PI / 4, 0, { seg: 4, grad: 0.85 });
  for (let i = 0; i < 16; i++) { const e = i >> 2, u = -1.5 + (i % 4), p = [[u, 1.95], [1.95, u], [-u, -1.95], [-1.95, -u]][e]; b.cone(0.3, 0.6, i % 2 ? 0xd8a850 : 0xc89440, p[0], 5.42, p[1], PI, 0, 0, { seg: 4 }); }
  // the front door, as tall as two of anybody else's
  b.box(1.16, 3.0, 0.1, T, 0, 1.9, 1.36).box(0.92, 2.8, 0.12, 0xe5583a, 0, 1.8, 1.4).box(0.66, 0.9, 0.05, 0xff8a6a, 0, 1.1, 1.47).box(0.66, 0.9, 0.05, 0xff8a6a, 0, 2.2, 1.47).sph(0.1, 0xffd23f, 0.32, 1.8, 1.5, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) for (const y of [1.5, 3.2, 4.8]) {
    b.box(0.56, 0.72, 0.08, 0xffe9a0, sx * 0.95, y, 1.36, 0, 0, 0, { glow: true, grad: 1 }).box(0.06, 0.72, 0.12, 0xffffff, sx * 0.95, y, 1.38).box(0.56, 0.06, 0.12, 0xffffff, sx * 0.95, y, 1.38);
    if (y > 2) b.box(0.6, 0.18, 0.26, SH, sx * 0.95, y - 0.48, 1.48).sph(0.14, 0xff6f9f, sx * 0.95 - 0.16, y - 0.34, 1.5, 1, 0.8, 1, { seg: 5 }).sph(0.14, 0xffffff, sx * 0.95 + 0.14, y - 0.34, 1.5, 1, 0.8, 1, { seg: 5 });
  }
  for (const sd of [-1, 1]) for (const y of [1.4, 3.1, 4.75]) for (const dz of [-0.6, 0.6]) b.box(0.08, 0.72, 0.56, 0xffe9a0, sd * 1.37, y, dz, 0, 0, 0, { glow: true, grad: 1 }).box(0.12, 0.72, 0.06, 0xffffff, sd * 1.38, y, dz).box(0.1, 0.78, 0.16, SH, sd * 1.39, y, dz - 0.38).box(0.1, 0.78, 0.16, SH, sd * 1.39, y, dz + 0.38).box(0.24, 0.16, 0.66, 0xe5583a, sd * 1.46, y - 0.46, dz);
  b.box(1.0, 0.1, 0.7, T, 0, 4.1, 1.66).box(1.0, 0.44, 0.06, 0xffffff, 0, 4.36, 1.98); b.box(0.7, 1.0, 0.06, SH, 0, 4.65, 1.38);
  b.cyl(0.55, 0.62, 1.3, 0xb5553c, 0.6, 6.5, -0.3, 0, 0, 0, { seg: 9 }).cyl(0.68, 0.68, 0.18, 0xd87a58, 0.6, 7.15, -0.3, 0, 0, 0, { seg: 9 });
  b.at(0.6, 6.9, -0.3, 0.3, () => { giraffeNeckInto(b, 2.0, 0.16); b.tor(0.26, 0.09, 0x2f8fd8, 0, 0.7, 0.1, PI / 2, 0, 0, { seg: 10, tseg: 5 }); }, 1.25);
};
// Two enormous giraffes, one either side of the pier, touching noses high over the middle of it.
const giraffeKiss = () => prefab('giraffeKiss', () => {
  const b = new Builder(0.86), S = 3.2, z0 = -2;
  for (const sd of [-1, 1]) {
    b.at(sd * 8.6, WATER_Y - 0.4, z0, 0, () => giraffeBodyInto(b), S);
    // the neck: a curve of short lengths from the shoulder up and over
    const P = (u) => { const a = 1 - u; return [sd * (a * a * 8.6 + 2 * a * u * 8.4 + u * u * 2.5), a * a * 4.5 + 2 * a * u * 12.2 + u * u * 11.4]; };
    const N = 12;
    for (let i = 0; i < N; i++) {
      const [x0, y0] = P(i / N), [x1, y1] = P((i + 1) / N), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), r0 = 0.95 - 0.5 * (i / N), r1 = 0.95 - 0.5 * ((i + 1) / N), rz = Math.atan2(-dx, dy);
      b.cyl(r1, r0, L * 1.04, GIR.coat, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, rz, { seg: 9 }).sph(r1, GIR.coat, x1, y1, 0, 1, 1, 1, { seg: 8 });
      for (const sz of [-1, 1]) b.sph(0.34 - 0.012 * i, GIR.spot, (x0 + x1) / 2 + (i % 2 ? 0.2 : -0.2), (y0 + y1) / 2, sz * (r0 + r1) / 2 * 0.86, 1.2, 1.2, 0.5, { seg: 5 });
      b.sph(0.3 - 0.01 * i, GIR.spot, (x0 + x1) / 2 + Math.cos(rz) * sd * (r0 + r1) / 2 * 0.86, (y0 + y1) / 2 + Math.sin(rz) * sd * (r0 + r1) / 2 * 0.86, 0, 0.6, 1.2, 1.2, { seg: 5 });
    }
    b.at(sd * 2.5, 11.4, 0, -sd * PI / 2, () => giraffeHeadInto(b), S * 0.86);
  }
  // a heart over the two of them
  for (const sx of [-1, 1]) b.sph(0.42, 0xff6f9f, sx * 0.3, 14.2, 0, 1, 1, 0.7, { seg: 9, glow: true, grad: 1 });
  b.cone(0.62, 0.8, 0xff6f9f, 0, 13.62, 0, PI, 0, 0, { seg: 4, glow: true, grad: 1 });
  return b.build({ cast: false, receive: false });
});
// A hot-air balloon in a giraffe's coat, with a passenger whose head will not fit in the basket (it bobs).
const giraffeBalloon = () => prefab('giraffeBalloon', () => {
  const b = new Builder(0.9);
  b.sph(2.3, GIR.coat, 0, 4.6, 0, 1, 1.15, 1, { seg: 14 }).cyl(0.7, 1.3, 1.4, GIR.coat, 0, 1.9, 0, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 22, ph = Math.acos(1 - 1.7 * u), th = i * 2.4; b.sph(0.5, GIR.spot, Math.sin(ph) * Math.cos(th) * 2.16, 4.6 + Math.cos(ph) * 2.5, Math.sin(ph) * Math.sin(th) * 2.16, 1, 1, 1, { seg: 5 }); }
  b.box(1.4, 0.9, 1.4, 0xc8964a, 0, 0.0, 0, 0, 0, 0, { grad: 0.85 }).box(1.5, 0.12, 1.5, 0xa87a3a, 0, 0.46, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.02, 0.02, 1.1, 0xfff3d6, sx * 0.66, 0.95, sz * 0.66, sz * -0.1, 0, sx * 0.1, { seg: 3 });
  b.at(0.2, 0.2, 0.3, 0.6, () => giraffeNeckInto(b, 1.3, 0.3), 0.8);
  return b.build({ cast: false, receive: false });
});
// A stall in the shade that sells scarves by the mile, with a customer trying one on. It faces +z.
const scarfShopInto = (b) => {
  b.box(3.8, 0.16, 2.0, 0x9a6038, 0, 0.08, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.09, 0.11, sz > 0 ? 3.0 : 3.6, GIR.bark, sx * 1.75, sz > 0 ? 1.5 : 1.8, sz * 0.85, 0, 0, 0, { seg: 6 });
  for (let i = 0; i < 8; i++) b.box(0.5, 0.1, 2.3, i % 2 ? 0xffffff : 0x2f9fa8, -1.75 + i * 0.5, 3.32, 0.05, 0.3, 0, 0).cyl(0.25, 0.25, 0.08, i % 2 ? 0xffffff : 0x2f9fa8, -1.75 + i * 0.5, 2.92, 1.15, PI / 2 + 0.2, 0, 0, { seg: 8 });
  b.box(3.4, 0.9, 0.7, 0xc8784a, 0, 0.55, 0.6, 0, 0, 0, { grad: 0.85 }).box(3.6, 0.12, 0.9, 0xffe0a8, 0, 1.05, 0.6);
  [0xe5383b, 0xff8fb0, 0x2f8fd8, 0x7fc46a, 0xffffff].forEach((c, i) => { for (let q = 0; q < 6; q++) b.box(0.42, 0.36, 0.09, q % 2 ? c : (i === 4 ? 0xe5383b : 0xffffff), -1.4 + i * 0.7, 2.7 - q * 0.36, 0.95 + Math.sin(q * 1.2 + i) * 0.05, 0, 0, 0); });
  for (let i = 0; i < 4; i++) b.tor(0.2, 0.1, [0xff8fb0, 0x7fc46a, 0xe5383b, 0x2f8fd8][i], -1.2 + i * 0.8, 1.2, 0.6, PI / 2, 0, 0, { seg: 9, tseg: 5 });
};
// A string from lamp to lamp with n things on it: item(b, i, t, y) adds each one (t runs from 0 to 1 along it, y is the height of the string there).
const swagInto = (b, n, rope, item, thick = 0.02) => {
  const y = (t) => -2 * t * (1 - t), N = 16;
  for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; b.box(thick, thick, Math.hypot(20 / N, y(t1) - y(t0)) * 1.02, rope, 0, (y(t0) + y(t1)) / 2, -(t0 + t1) * 10, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0); }
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; item(b, i, t, y(t)); }
};
const pennant = (b, y, z, w, h, c, tip = 0.5) => b.flat([[[0, y, z + w / 2], [0, y, z - w / 2], [0, y - h, z + w * (0.5 - tip)]]], c);
// The lamp-posts are giraffes too: a long spotted neck in a scarf, with a lantern hanging from each end of the stick in its mouth.
const giraffeLamp = () => prefab('giraffeLamp', () => {
  const b = new Builder(0.84);
  b.cyl(0.24, 0.3, 0.2, 0x7a4428, 0, 0.1, 0, 0, 0, 0, { seg: 9 }).cyl(0.2, 0.24, 0.16, GIR.hoof, 0, 0.28, 0, 0, 0, 0, { seg: 9 }).cyl(0.105, 0.17, 3.4, GIR.coat, 0, 2.0, 0, 0, 0, 0, { seg: 9, grad: 0.92 });
  for (let i = 0; i < 11; i++) { const y = 0.55 + i * 0.27, a = i * 2.2, r = 0.155 - y * 0.017; b.sph(0.085, GIR.spot, Math.sin(a) * r, y, Math.cos(a) * r, 1, 1.4, 1, { seg: 3 }); }
  b.cyl(0.2, 0.2, 0.16, 0xe5383b, 0, 2.95, 0, 0, 0, 0, { seg: 9 }).cyl(0.19, 0.19, 0.14, 0xffffff, 0, 3.09, 0, 0, 0, 0, { seg: 9 });
  b.box(0.12, 0.5, 0.05, 0xe5383b, 0.1, 2.72, 0.15, 0.05, 0, -0.12);
  b.at(0, 3.68, -0.04, 0, () => {
    b.sph(0.25, GIR.coat, 0, 0.12, 0.1, 0.95, 0.95, 1.2, { seg: 7 }).sph(0.19, GIR.pale, 0, 0.02, 0.42, 1, 0.8, 1.25, { seg: 6 });
    for (const sx of [-1, 1]) b.sph(0.08, 0xffffff, sx * 0.17, 0.23, 0.2, 0.75, 1.15, 1, { seg: 5 }).sph(0.05, 0x1b1f24, sx * 0.2, 0.23, 0.25, 0.7, 1.2, 1, { seg: 5 }).sph(0.14, GIR.coat, sx * 0.32, 0.3, -0.04, 1.25, 0.5, 0.75, { seg: 5 }).cyl(0.032, 0.045, 0.22, GIR.coat, sx * 0.1, 0.44, 0.02, 0, 0, sx * -0.12, { seg: 4 }).sph(0.07, GIR.horn, sx * 0.115, 0.57, 0.02, 1, 1, 1, { seg: 5 });
  }, 0.95);
  b.cyl(0.03, 0.03, 1.5, GIR.bark, 0, 3.64, 0.5, 0, 0, PI / 2, { seg: 5 });
  for (const sx of [-1, 1]) b.cyl(0.012, 0.012, 0.16, 0x4a3424, sx * 0.66, 3.55, 0.5, 0, 0, 0, { seg: 3 }).cone(0.17, 0.13, 0xe5583a, sx * 0.66, 3.44, 0.5, 0, 0, 0, { seg: 8 }).cyl(0.13, 0.1, 0.26, 0xfff1c2, sx * 0.66, 3.26, 0.5, 0, 0, 0, { glow: true, grad: 0.85, seg: 8 }).cyl(0.11, 0.07, 0.05, 0xe5583a, sx * 0.66, 3.11, 0.5, 0, 0, 0, { seg: 8 });
  return b.build({ cast: false });
});
const giraffeSwag = () => prefab('giraffeSwag', () => {
  const b = new Builder(1);
  swagInto(b, 17, 0xc89a5a, (b, i, t, y) => {
    const z = -t * 20;
    if (i % 4 === 2) { b.sph(0.17, GIR.leaf, 0, y - 0.12, z, 0.5, 0.8, 1.2, { seg: 6 }).sph(0.13, 0x86bf48, 0, y - 0.26, z + 0.1, 0.5, 0.8, 1, { seg: 5 }).sph(0.07, 0xe5383b, 0.04, y - 0.3, z - 0.08, 1, 1, 1, { seg: 5 }); return; }
    pennant(b, y, z, 0.9, 0.56, i % 2 ? 0xfff3d6 : [0x2f9fa8, 0xe5583a, 0xf2a83e][(i >> 1) % 3]);
    if (i % 2) for (const [dy, dz, r] of [[0.13, 0.16, 0.09], [0.14, -0.14, 0.08], [0.32, 0.01, 0.075]]) b.cyl(r, r, 0.014, GIR.spot, 0, y - dy, z + dz, 0, 0, PI / 2, { seg: 5 });
  });
  return b.build({ material: MAT.double, receive: false });
});
// Everything that stands still in one stretch of Giraffe World, as one model.
const giraffeSet = (k) => prefab('giraffeSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(2410 + k);
  if (k === 0) {
    savIsleInto(b, 13, -13, 5.2, rng); acaciaInto(b, 14.8, -0.45, -15, 1.5, 0.4); acaciaInto(b, 15.4, -0.45, -10.4, 1.0, 2);
    savIsleInto(b, -13, -28, 5.2, rng); b.at(-13.4, -0.45, -28, PI / 2, () => giraffeHouseInto(b)); acaciaInto(b, -15.5, -0.45, -24.6, 1.1, 1);
  } else if (k === 1) {
    savIsleInto(b, -13, -12, 5.2, rng); acaciaInto(b, -15.6, -0.45, -14.6, 1.6, 1.2); b.at(-13.6, -0.45, -8.6, PI / 2 + 0.25, () => scarfShopInto(b));
    for (const [x, z, s] of [[-10.0, -15.4, 1], [-12.4, -16.2, 0.7]]) for (const [dx, dz, r, h, c] of [[0, 0, 0.6, 2.0, 0xc4703c], [0.6, 0.2, 0.42, 1.2, 0xdc9058], [-0.5, 0.3, 0.4, 1.4, 0xb0602f]]) b.cyl(r * 0.4 * s, r * s, h * s, c, x + dx * s, -0.45 + h * s / 2, z + dz * s, 0, 0, dx * -0.1, { seg: 7 }).sph(r * 0.42 * s, c, x + dx * s, -0.45 + h * s, z + dz * s, 1, 1, 1, { seg: 6 });
    savIsleInto(b, 14.5, -30, 4.4, rng); acaciaInto(b, 15, -0.45, -30.5, 1.4, 2.6);
  } else {
    savIsleInto(b, 13, -26, 5.4, rng); giraffeInto(b, 13.6, -0.45, -24.4, 1.0, { ry: -PI / 2 - 0.3 }); giraffeInto(b, 11.6, -0.45, -27.6, 0.5, { ry: -PI / 2 + 0.2, neck: 1.9 }); acaciaInto(b, 15.8, -0.45, -28.4, 1.3, 0.7);
    savIsleInto(b, -14.5, -30, 4.2, rng); acaciaInto(b, -14.8, -0.45, -30, 1.5, 0.3);
  }
  // golden hills far off, with somebody looking over each one
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = sd * (34 + rng() * 10), z = -4 - i * 13 - rng() * 4, r = 8 + rng() * 5;
    b.sph(r, i % 2 ? GIR.grass : GIR.grassD, x, WATER_Y - 1, z, 1.3, 0.55 + rng() * 0.2, 1, { seg: 10, grad: 0.7 });
    if ((i + k) % 2 === 0) b.at(x + sd * r * 0.5, WATER_Y + r * 0.2, z - 2, -sd * PI / 2 + (rng() - 0.5), () => giraffeNeckInto(b, 2.2, 0.3, { far: true }), 3.2);
    else acaciaInto(b, x - sd * r * 0.3, WATER_Y + r * 0.42, z, 2.2, rng() * 6);
  }
  // reeds at the edge of the water hole
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const x = sd * (6 + rng() * 14), z = -rng() * CHUNK; for (let q = 0; q < 4; q++) b.cyl(0.03, 0.04, 1.2 + q * 0.2, GIR.leafD, x + q * 0.16, WATER_Y + 0.5, z + (q % 2) * 0.14, 0, 0, (q - 1.5) * 0.08, { seg: 4 }).sph(0.07, GIR.bark, x + q * 0.16 - (q - 1.5) * 0.06, WATER_Y + 1.15 + q * 0.1, z + (q % 2) * 0.14, 1, 2.2, 1, { seg: 5 }); }
  return b.build({ cast: false, receive: false });
});

// ---------- Orchard Land ----------
const OGRASS = 0x7cc850, OGRASS_L = 0x98d868, OGRASS_D = 0x62b040;
const ORCH_ROWS = [[0, 5, 1, 2, 6], [1, 2, 6, 3, 4]];   // what grows in each row, counting out from the boards: right side, then left (see orchTreeInto)
// The ground either side of the boards: a border of lavender, tulips and daisies in dark earth, a gravel path with stepping stones, then
// grass mown in stripes with a round bed of earth under every tree. The top of the grass is at y = 0.
const orchGroundInto = (b, rng) => {
  for (const sd of [-1, 1]) {
    const X = (x) => sd * x, box = (x0, x1, y, h, c) => b.box(x1 - x0, h, CHUNK, c, X((x0 + x1) / 2), y - h / 2, -CHUNK / 2, 0, 0, 0, { grad: 1 });
    box(DECK_HALF, DECK_HALF + 46, 0, 3.6, 0x82b858);
    box(DECK_HALF + 0.3, 6.35, 0.05, 0.1, 0x6a4a34);                                                       // the border's earth
    for (let i = 0; i < 20; i++) b.add(new THREE.BoxGeometry(0.3, 0.2, 1.86), i % 3 ? 0xd8d0c0 : 0xb8b0a0, X(DECK_HALF + 0.17), 0.05, -1 - i * 2, 0, (rng() - 0.5) * 0.04, 0);
    box(6.45, 7.75, 0.035, 0.08, 0xe6d4a8); box(6.35, 6.47, 0.06, 0.1, 0xa8d070); box(7.73, 7.86, 0.06, 0.1, 0xa8d070);      // the path and its edges
    for (let i = 0; i < 13; i++) b.cyl(0.36 + rng() * 0.14, 0.42, 0.06, i % 2 ? 0xc8bca4 : 0xb4a890, X(7.1 + (i % 2 ? 0.16 : -0.16)), 0.06, -1.5 - i * 3.05, 0, rng() * 3, 0, { seg: 7 });
    for (let i = 0; i < 7; i++) box(11.6 + i * 6.5, 14.0 + i * 6.5, 0.02, 0.05, i % 2 ? 0x96c868 : 0x9ed070);                 // mown stripes between the rows of trees
    // the flowers: long drifts of one kind after another
    for (let i = 0; i < 32; i++) {
      const z = -0.6 - i * 1.25, drift = Math.floor((i + (sd > 0 ? 2 : 0)) / 4) % 4, x = 5.15 + rng() * 0.25, x2 = 5.85 + rng() * 0.2;
      for (const [px, pz] of i % 3 ? [[x, z], [x2, z - 0.55]] : [[(x + x2) / 2, z - 0.2]]) {
        if (drift === 0) { b.add(new THREE.IcosahedronGeometry(0.3, 0), 0x7a9a5a, X(px), 0.12, pz, 0, i, 0, 1, 0.8, 1); for (let q = 0; q < 4; q++) b.cone(0.07, 0.42, q % 2 ? 0x9a6fe0 : 0xb48af0, X(px) + (q - 1.5) * 0.11, 0.42, pz + (q % 2 - 0.5) * 0.16, 0, 0, (1.5 - q) * 0.2, { seg: 3 }); }      // lavender
        else if (drift === 1) { for (let q = 0; q < 2; q++) { const qx = X(px) + (q - 0.5) * 0.26, qz = pz + (q - 0.5) * 0.2; b.cone(0.1, 0.36, 0x5f9f48, qx, 0.2, qz, 0, 0, 0, { seg: 3 }).add(new THREE.IcosahedronGeometry(0.11, 0), i % 2 ? 0xe5383b : 0xff7a9a, qx, 0.46, qz, 0, q, 0, 1, 1.3, 1); } }      // tulips
        else if (drift === 2) { b.add(new THREE.IcosahedronGeometry(0.27, 0), 0x5f9f48, X(px), 0.06, pz, 0, i, 0, 1.1, 0.7, 1.1); for (let q = 0; q < 3; q++) b.cone(0.11, 0.05, 0xffffff, X(px) + Math.cos(q * 2.1) * 0.15, 0.3, pz + Math.sin(q * 2.1) * 0.15, 0.2, 0, 0, { seg: 6 }).add(new THREE.OctahedronGeometry(0.05, 0), 0xffb347, X(px) + Math.cos(q * 2.1) * 0.15, 0.33, pz + Math.sin(q * 2.1) * 0.15 + 0.01); }      // daisies
        else { b.add(new THREE.IcosahedronGeometry(0.36, 0), i % 2 ? 0x6fae50 : 0x5f9f48, X(px), 0.12, pz, 0, i, 0, 1, 0.85, 1); for (let q = 0; q < 3; q++) b.add(new THREE.IcosahedronGeometry(0.075, 0), 0xffb0d0, X(px) + (q - 1) * 0.15, 0.36 - (q % 2 ? 0 : 0.06), pz + 0.1); }      // a clipped bush with pink buds
      }
    }
    // tufts and a few buttercups out on the grass
    for (let i = 0; i < 26; i++) { const x = X(8.2 + rng() * 15), z = -rng() * CHUNK, s = 0.8 + rng() * 0.6; for (let q = 0; q < 3; q++) b.cone(0.06 * s, 0.4 * s, q % 2 ? 0x6aa044 : 0xa8d878, x + (q - 1) * 0.1, 0.16 * s, z + (q % 2) * 0.08, 0, 0, (1 - q) * 0.35, { seg: 3 }); if (i % 3 === 0) b.add(new THREE.IcosahedronGeometry(0.09, 0), [0xffffff, 0xffe27a, 0xffb0d0][(i / 3 | 0) % 3], x + 0.24, 0.2, z); }
  }
};
// (true where a tree is left out to make room for something else, in each of the three stretches)
const ORCH_CLEAR = [
  (sd, row, z) => sd > 0 && row === 0 && z === -12,
  (sd, row, z) => (sd < 0 && row === 0 && z === -12) || (sd > 0 && row < 2 && (z === -28 || (row === 0 && z === -20))),
  (sd, row, z) => (sd > 0 && row < 2 && (z === -20 || z === -28)) || (sd < 0 && row === 0 && (z === -12 || z === -20)),
];
const orchGround = (k) => prefab('orchGround' + k, () => { const b = new Builder(0.86); orchGroundInto(b, makeRng(2520 + k)); orchRowsInto(b, makeRng(2540 + k), ORCH_CLEAR[k], 1, 5); if (k === 2) { b.at(11.5, 0, -24, -PI / 2, () => appleHouseInto(b)); b.at(-10.0, 0, -13, 0.32, () => tractorInto(b)); } return b.build({ cast: false, receive: true }); });
// Rows and rows of fruit trees either side of the boards, and the hills beyond. clear(side, row, z) is true where a tree is
// left out to make room for something else.
const orchRowsInto = (b, rng, clear, r0, r1) => {
  for (const sd of [-1, 1]) {
    for (let row = r0; row < r1; row++) for (let j = 0; j < 5; j++) {
      const x = sd * (9.6 + row * 6.5), z = -4 - j * 8;
      if (clear(sd, row, z)) continue;
      const kind = ORCH_ROWS[sd > 0 ? 0 : 1][row], s = (row < 2 ? 1.05 : 0.95) + rng() * 0.22, px = x + (rng() - 0.5) * 0.6, pz = z + (rng() - 0.5) * 0.6;
      if (row < 3) b.cyl(1.25, 1.3, 0.05, kind >= 5 ? 0xf0b8cc : 0x8a6a48, px, 0.04, pz, 0, rng() * 3, 0, { seg: 9 });
      orchTreeInto(b, px, 0, pz, s, kind, rng() * 6, row < 1 ? true : row < 3 ? false : null);
      if (row < 2 && kind < 5) for (let q = 0; q < 4; q++) b.add(new THREE.IcosahedronGeometry(0.14, 0), [ORCH.apple, ORCH.pear, ORCH.orange, ORCH.plum, ORCH.cherry][kind], px + Math.cos(q * 1.8) * (0.7 + q * 0.16), 0.14, pz + Math.sin(q * 1.8) * (0.7 + q * 0.16));
    }
    if (r1 > 3) for (let i = 0; i < 2; i++) { const hx = sd * (56 + rng() * 8), hz = -8 - i * 20 - rng() * 6, r = 15 + rng() * 5; b.sph(r, i % 2 ? 0x74ac50 : 0x8cc060, hx, -2, hz, 1.2, 0.4 + rng() * 0.15, 1, { seg: 11, grad: 0.75 }); for (let q = 0; q < 5; q++) b.add(new THREE.IcosahedronGeometry(1.5, 0), q % 2 ? 0x4f9438 : 0xffc0d8, hx - sd * (6 + q * 1.4), r * 0.42 - 2 - Math.abs(q - 2) * 0.5, hz + (q - 2) * 3.4, 0, q, 0, 1, 1, 1, { grad: 0.7 }); }
  }
};
// A stall selling what the orchard grows (the sign is added by fruitStall). It faces +z.
const stallInto = (b) => {
  b.box(4.6, 0.14, 2.6, 0xb8845a, 0, 0.07, 0.3); for (let i = 0; i < 6; i++) b.box(0.05, 0.16, 2.6, 0x8a5a34, -1.9 + i * 0.76, 0.075, 0.3);
  // the counter, planked, with a red and white cloth along the front
  b.box(3.8, 0.95, 1.2, 0xc8864a, 0, 0.6, 0, 0, 0, 0, { grad: 0.8 }).box(4.0, 0.12, 1.5, 0xf0c888, 0, 1.12, 0);
  for (let i = 0; i < 10; i++) b.box(0.4, 0.4, 0.06, i % 2 ? 0xffffff : 0xe5383b, -1.8 + i * 0.4, 0.92, 0.76).cone(0.2, 0.2, i % 2 ? 0xffffff : 0xe5383b, -1.8 + i * 0.4, 0.64, 0.76, PI, PI / 4, 0, { seg: 4 });
  for (const sx of [-1, 1]) b.cyl(0.09, 0.09, 3.7, 0xffffff, sx * 1.95, 1.9, -0.75, 0, 0, 0, { seg: 7 }).cyl(0.09, 0.09, 3.0, 0xffffff, sx * 1.95, 1.55, 0.95, 0, 0, 0, { seg: 7 }).sph(0.15, 0xe5383b, sx * 1.95, 3.1, 0.95, 1, 1, 1, { seg: 7 });
  for (let i = 0; i < 9; i++) { const c = i % 2 ? 0xffffff : 0xe5383b, x = -2.0 + i * 0.5; b.box(0.5, 0.09, 2.5, c, x, 3.42, 0.1, 0.32, 0, 0).cyl(0.25, 0.25, 0.09, c, x, 3.0, 1.3, PI / 2 + 0.1, 0, 0, { seg: 9 }); }
  for (let i = 0; i < 4; i++) b.at(-1.42 + i * 0.95, 1.18, 0.1, 0, () => fruitCrateInto(b, 0, 0, 0, 0.88, [0, 1, 2, 3][i]));
  fruitCrateInto(b, -2.6, 0.1, 1.1, 1.1, 4, 0.3); fruitCrateInto(b, 2.6, 0.1, 1.0, 1.1, 0, -0.2); fruitCrateInto(b, 2.5, 0.68, 1.0, 0.9, 1, 0.15);
  // the hedgehog's scales, some jam, and a pumpkin-sized apple on the roof
  for (let i = 0; i < 4; i++) b.cyl(0.13, 0.12, 0.28, [0xffb347, 0xe5383b, 0x8a4fb0, 0xd8d04a][i], -1.7 + i * 0.32, 1.32, 0.6, 0, 0, 0, { seg: 8 }).cyl(0.14, 0.14, 0.06, i % 2 ? 0xffffff : 0xff8fb0, -1.7 + i * 0.32, 1.48, 0.6, 0, 0, 0, { seg: 8 });
  fruitInto(b, 0, 0, 4.3, -0.3, 0.75, 12);
};
const fruitStall = () => prefab('fruitStall', () => {
  const b = new Builder(0.88), g = new THREE.Group();
  stallInto(b); g.add(b.build({ cast: false, receive: false }));
  const s = signMesh('FRESH FRUIT', 3.0, 0.56, '#fff3d6', '#2f7a34', '#e5383b'); s.position.set(0, 2.62, 1.22); s.rotation.x = -0.1; g.add(s);
  return g;
});
// A tractor with a trailer piled with apples, parked between the rows. It faces +z.
const tractorInto = (b) => {
  // round shouldered and friendly, with big round headlamp eyes, a grille for a smile and a dog driving
  const R = 0xe5483b, D = 0xb8302c, K = 0x2a2c34, Y = 0xffd23f;
  b.box(1.3, 0.9, 2.3, R, 0, 1.35, 1.3, 0, 0, 0, { grad: 0.8 }).cyl(0.65, 0.65, 2.3, R, 0, 1.75, 1.3, PI / 2, 0, 0, { seg: 12 }).cyl(0.66, 0.66, 0.16, 0xffffff, 0, 1.75, 1.9, PI / 2, 0, 0, { seg: 12 }).box(1.1, 0.8, 0.1, 0xfff0d8, 0, 1.4, 2.46);
  for (let i = 0; i < 5; i++) b.box(0.1, 0.55, 0.06, K, -0.36 + i * 0.18, 1.32, 2.52);
  b.box(1.5, 0.2, 0.2, 0xd8dde4, 0, 0.8, 2.6);
  for (const sx of [-1, 1]) {
    b.sph(0.24, 0xffffff, sx * 0.42, 1.95, 2.42, 1, 1, 0.6, { seg: 9 }).sph(0.12, K, sx * 0.4, 1.95, 2.55, 1, 1.1, 0.5, { seg: 7 });
    b.cyl(1.12, 1.12, 0.6, K, sx * 1.05, 1.12, -0.5, 0, 0, PI / 2, { seg: 16 }).cyl(0.62, 0.62, 0.64, Y, sx * 1.05, 1.12, -0.5, 0, 0, PI / 2, { seg: 12 }).cyl(0.2, 0.2, 0.7, R, sx * 1.05, 1.12, -0.5, 0, 0, PI / 2, { seg: 8 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box(0.62, 0.2, 0.14, 0x3e404a, sx * 1.05, 1.12 + Math.cos(a) * 1.12, -0.5 + Math.sin(a) * 1.12, a, 0, 0); }
    b.cyl(0.56, 0.56, 0.4, K, sx * 0.9, 0.56, 1.95, 0, 0, PI / 2, { seg: 13 }).cyl(0.3, 0.3, 0.44, Y, sx * 0.9, 0.56, 1.95, 0, 0, PI / 2, { seg: 10 });
    b.cyl(1.3, 1.3, 0.62, R, sx * 1.05, 1.2, -0.5, 0, 0, PI / 2, { seg: 9, open: true });
    b.cyl(0.06, 0.06, 1.5, D, sx * 0.66, 2.75, -0.95, 0, 0, 0, { seg: 5 }).cyl(0.06, 0.06, 1.5, D, sx * 0.66, 2.75, 0.25, 0, 0, 0, { seg: 5 });
  }
  b.box(1.4, 0.8, 1.3, D, 0, 1.5, -0.4).box(1.7, 0.14, 1.7, R, 0, 3.55, -0.35).box(1.3, 0.1, 1.3, 0xffffff, 0, 3.65, -0.35).cyl(0.09, 0.09, 1.1, K, 0.36, 2.8, 1.7, 0, 0, 0, { seg: 7 }).cyl(0.14, 0.1, 0.2, K, 0.36, 3.4, 1.7, 0, 0, 0, { seg: 7 });
  for (let i = 0; i < 3; i++) b.sph(0.2 + i * 0.09, 0xffffff, 0.42 + i * 0.16, 3.8 + i * 0.42, 1.6 - i * 0.2, 1, 0.9, 1, { seg: 7 });
  // the driver
  b.sph(0.36, 0xc88a4a, 0, 2.2, -0.4, 1, 1.2, 0.9, { seg: 9 }).sph(0.32, 0xc88a4a, 0, 2.78, -0.3, 1, 0.95, 1, { seg: 10 }).sph(0.18, 0xfff0d8, 0, 2.68, -0.04, 1, 0.8, 1, { seg: 8 }).sph(0.07, K, 0, 2.74, 0.13, 1, 0.8, 0.8, { seg: 6 }).cyl(0.42, 0.44, 0.05, ORCH.straw, 0, 3.0, -0.3, 0, 0, 0, { seg: 12 }).cyl(0.2, 0.26, 0.2, ORCH.straw, 0, 3.12, -0.3, 0, 0, 0, { seg: 9 });
  for (const sx of [-1, 1]) b.sph(0.05, K, sx * 0.13, 2.86, -0.02, 1, 1.2, 0.6, { seg: 5 }).sph(0.15, 0x9a6230, sx * 0.32, 2.74, -0.3, 0.5, 1.4, 0.8, { seg: 7 });
  // the trailer, heaped with apples
  b.box(2.2, 0.14, 3.2, 0x8a5a34, 0, 0.92, -3.6).box(0.12, 0.12, 1.5, K, 0, 0.8, -1.5);
  for (const sx of [-1, 1]) { for (let i = 0; i < 2; i++) b.box(0.1, 0.3, 3.2, i ? 0x5fb858 : 0x4a9a48, sx * 1.08, 1.14 + i * 0.34, -3.6); b.cyl(0.6, 0.6, 0.34, K, sx * 1.2, 0.6, -3.8, 0, 0, PI / 2, { seg: 13 }).cyl(0.32, 0.32, 0.38, Y, sx * 1.2, 0.6, -3.8, 0, 0, PI / 2, { seg: 9 }); for (let i = 0; i < 2; i++) b.box(2.2, 0.3, 0.1, i ? 0x5fb858 : 0x4a9a48, 0, 1.14 + i * 0.34, -3.6 + sx * 1.58); }
  for (let i = 0; i < 34; i++) { const top = i > 24, x = -0.8 + (i % 5) * 0.4 + (top ? 0.2 : 0), z = -4.9 + Math.floor((top ? i - 25 : i) / 5) * 0.62 + (top ? 0.4 : 0); b.add(new THREE.IcosahedronGeometry(0.28, top ? 1 : 0), i % 7 === 3 ? 0x9acd32 : i % 2 ? ORCH.apple : 0xd02a30, x * (top ? 0.7 : 1), top ? 1.98 : 1.62, z); }
};
// A cottage that is a giant apple: door, round window, a chimney for a stalk. It faces +z.
const appleHouseInto = (b) => {
  b.sph(2.5, ORCH.apple, 0, 2.3, 0, 1.06, 0.96, 1.06, { seg: 16 }).sph(1.2, 0xff8a7a, 0.9, 3.4, 1.5, 1, 1, 0.5, { seg: 8 });
  b.box(0.9, 1.5, 0.2, 0x7a4a2e, -0.3, 0.75, 2.5).cyl(0.45, 0.45, 0.2, 0x7a4a2e, -0.3, 1.5, 2.5, PI / 2, 0, 0, { seg: 10 }).sph(0.07, 0xffd23f, 0.0, 0.8, 2.64, 1, 1, 1, { seg: 5 });
  b.cyl(0.42, 0.42, 0.14, 0xffe9a0, 1.2, 2.5, 2.2, PI / 2, 0.45, 0, { seg: 10, glow: true, grad: 1 }).tor(0.42, 0.06, 0xffffff, 1.2, 2.5, 2.26, 0, 0.45, 0, { seg: 10, tseg: 4 });
  b.cyl(0.14, 0.2, 1.1, ORCH.bark, 0.2, 5.0, 0, 0, 0, 0.25, { seg: 6 }).sph(0.8, ORCH.leaf, 0.9, 5.3, 0, 1.5, 0.25, 0.8, { seg: 7 });
  for (let i = 0; i < 3; i++) b.sph(0.2 + i * 0.07, 0xffffff, 0.0 + i * 0.16, 5.7 + i * 0.4, 0, 1, 1, 1, { seg: 6 });
  for (let i = 0; i < 4; i++) b.cyl(0.34, 0.34, 0.06, 0xd9d2c4, -0.3 + (i % 2) * 0.2, 0.03, 3.3 + i * 0.8, 0, 0, 0, { seg: 7 });
};
// Everything that stands still in one stretch of Orchard Land, as one model.
const orchSet = (k) => prefab('orchSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(2510 + k);
  orchRowsInto(b, rng, ORCH_CLEAR[k], 0, 1);
  if (k === 0) {
    // a picker's ladder against a tree, and what has been picked so far
    for (const sx of [-1, 1]) b.box(0.11, 3.4, 0.11, 0xe0a860, -8.3, 1.6, -28 + sx * 0.32, 0, 0, 0.3);
    for (let i = 0; i < 8; i++) b.box(0.12, 0.07, 0.64, 0xf0c080, -7.92 - i * 0.115, 0.36 + i * 0.37, -28);
    fruitCrateInto(b, -7.2, 0.04, -26.2, 1.1, 1, 0.5); fruitCrateInto(b, -7.3, 0.04, -29.8, 1.1, 1, -0.3); fruitCrateInto(b, -7.3, 0.6, -29.8, 0.95, 1, 0.2);
  } else if (k === 1) {
    // beehives in a row (the bees are added by populate)
    for (let i = 0; i < 3; i++) { const z = -10 - i * 1.9; b.box(0.9, 0.3, 0.8, 0x8a5a3c, -9, 0.15, z).box(0.86, 0.5, 0.76, [0xfff3d6, 0xffe27a, 0xa8dcf0][i], -9, 0.55, z).box(0.86, 0.5, 0.76, [0xffe27a, 0xa8dcf0, 0xfff3d6][i], -9, 1.06, z).prism(1.0, 0.3, 0.9, 0xc94a3a, -9, 1.31, z, 0).box(0.04, 0.05, 0.24, 0x24262c, -8.56, 0.4, z); }
  } else {
    // (the apple house and the tractor are in orchGround, as they cast no shadow)
  }
  return b.build({ cast: true, receive: true });
});
// A big old apple tree with a tree house in it; one apple (the part named 'fall') keeps dropping off.
const oldTree = () => prefab('oldTree', () => {
  const b = new Builder(0.86), g = new THREE.Group();
  b.cyl(0.5, 0.8, 3.4, ORCH.bark, 0, 1.7, 0, 0, 0, 0.05, { seg: 8 });
  for (const [a, l] of [[0.9, 2.6], [-0.8, 2.4], [0.1, 2.0]]) b.cyl(0.2, 0.34, l, ORCH.bark, Math.sin(a) * l * 0.45, 3.2 + Math.cos(a) * l * 0.45, a * 0.3, 0, 0, -a, { seg: 6 });
  for (const [x, y, z, r] of [[0, 5.8, 0, 2.6], [-2.2, 4.8, 0.6, 1.8], [2.3, 4.9, -0.4, 1.9], [0.4, 4.6, 1.8, 1.6], [-0.6, 7.2, -0.3, 1.5]]) b.add(new THREE.IcosahedronGeometry(1, 1), y > 5.5 ? ORCH.leaf : ORCH.leafD, x, y, z, 0, x, 0, r, r * 0.85, r, { grad: 0.72 });
  for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16, ph = Math.acos(0.8 - 1.3 * u), th = i * 2.4; fruitInto(b, 0, Math.sin(ph) * Math.cos(th) * 2.9, 5.6 + Math.cos(ph) * 2.3, Math.sin(ph) * Math.sin(th) * 2.7, 0.2, 5); }
  // the tree house, and the rope ladder up to it
  b.box(2.2, 0.14, 1.8, 0xc8964a, -0.2, 3.3, 1.0).box(1.7, 1.3, 1.3, 0xfff3d6, -0.2, 4.0, 0.9, 0, 0, 0, { grad: 0.9 }).prism(2.0, 0.7, 1.6, 0xc94a3a, -0.2, 4.65, 0.9, 0).box(0.45, 0.8, 0.05, 0x7a4a2e, -0.5, 3.78, 1.56).box(0.4, 0.4, 0.05, 0xffe9a0, 0.3, 4.1, 1.56, 0, 0, 0, { glow: true, grad: 1 });
  for (const sx of [-1, 1]) b.cyl(0.02, 0.02, 3.3, 0xe8d8a0, 0.7 + sx * 0.22, 1.65, 1.86, 0, 0, 0, { seg: 3 });
  for (let i = 0; i < 8; i++) b.box(0.5, 0.04, 0.06, 0xc8964a, 0.7, 0.3 + i * 0.4, 1.86);
  g.add(b.build({ cast: false, receive: false }));
  const f = new Builder(0.9); fruitInto(f, 0, 0, 0, 0, 0.24, 7);
  const m = f.build({ cast: false, receive: false }); m.name = 'fall'; m.position.set(2.6, 4.2, 1.6); g.add(m);
  return g;
});
// Things that fly round and round (the part named 'spin' turns): 0 bees, 1 butterflies.
const flutter = (v) => prefab('flutter' + v, () => {
  const g = new THREE.Group(), b = new Builder(1);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257, r = v ? 1.2 + (i % 2) * 0.7 : 0.6 + (i % 3) * 0.4, x = Math.cos(a) * r, z = Math.sin(a) * r, y = (i % 3) * (v ? 0.5 : 0.35);
    b.at(x, y, z, -a, () => {
      if (v) { const c = [0xff8fb0, 0xffd23f, 0x5ad0e0, 0xffffff, 0xa070e0][i]; b.cap(0.025, 0.14, 0x24262c, 0, 0, 0, PI / 2, 0, 0, { seg: 4 }); for (const sx of [-1, 1]) b.sph(0.16, c, sx * 0.12, 0.08, 0.03, 0.9, 0.12, 1.1, { seg: 6 }).sph(0.1, c, sx * 0.1, 0.06, -0.12, 0.9, 0.12, 1, { seg: 5 }); }
      else { b.sph(0.08, 0xffd23f, 0, 0, 0, 1, 1, 1.4, { seg: 6 }).sph(0.062, 0x24262c, 0, 0, -0.03, 1.02, 1.02, 0.4, { seg: 5 }).sph(0.05, 0x24262c, 0, 0, 0.1, 1, 1, 1, { seg: 5 }); for (const sx of [-1, 1]) b.sph(0.07, 0xffffff, sx * 0.07, 0.07, 0, 1.2, 0.2, 0.8, { seg: 4 }); }
    });
  }
  const m = b.build({ cast: false, receive: false }); m.name = 'spin'; g.add(m);
  return g;
});
// The worm who lives in the apple house, looking out of an upstairs window (it bobs up and down).
const appleWorm = () => prefab('appleWorm', () => {
  const b = new Builder(0.9);
  for (let i = 0; i < 5; i++) b.sph(0.26, i % 2 ? 0xa8e070 : 0x8fd058, i * 0.05, i * 0.3, i * 0.1, 1, 1, 1, { seg: 8 });
  for (const sx of [-1, 1]) b.sph(0.06, 0xffffff, sx * 0.1 + 0.2, 1.3, 0.6, 1, 1.2, 0.6, { seg: 6 }).sph(0.03, 0x1b1f24, sx * 0.1 + 0.2, 1.29, 0.64, 1, 1.2, 0.6, { seg: 5 });
  b.tor(0.08, 0.016, 0x1b1f24, 0.2, 1.17, 0.63, 0.2, 0, PI, { arc: PI, seg: 7, tseg: 3 }).cone(0.2, 0.3, 0xe5383b, 0.22, 1.56, 0.4, 0, 0, -0.2, { seg: 8 }).sph(0.06, 0xffffff, 0.27, 1.72, 0.4, 1, 1, 1, { seg: 5 });
  return b.build({ cast: false, receive: false });
});
// The lamp-posts: a white post with a red ribbon wound round it, and an apple of coloured glass hanging from a leafy branch on either side.
const appleLamp = () => prefab('appleLamp', () => {
  const b = new Builder(0.84);
  b.cyl(0.26, 0.3, 0.3, 0x8a5a34, 0, 0.15, 0, 0, 0, 0, { seg: 9 }).cyl(0.28, 0.28, 0.06, 0x4a4a58, 0, 0.2, 0, 0, 0, 0, { seg: 9 }).cyl(0.075, 0.1, 3.6, 0xffffff, 0, 2.0, 0, 0, 0, 0, { seg: 8, grad: 0.92 });
  for (let i = 0; i < 9; i++) b.cyl(0.093, 0.097, 0.13, 0xe5383b, 0, 0.55 + i * 0.4, 0, 0.35, 0, 0.35, { seg: 7 });
  for (let i = 0; i < 6; i++) b.add(new THREE.IcosahedronGeometry(0.13, 0), [0xffffff, 0xffb0d0, 0x6fae50][i % 3], Math.cos(i * 1.05) * 0.22, 0.34, Math.sin(i * 1.05) * 0.22);
  b.add(new THREE.IcosahedronGeometry(0.32, 1), ORCH.leaf, 0, 3.98, 0, 0, 0, 0, 1.2, 0.8, 1).add(new THREE.IcosahedronGeometry(0.2, 0), 0x86cc50, 0.06, 4.2, 0.03, 0, 1, 0, 1.2, 0.8, 1);
  for (const sx of [-1, 1]) {
    b.cyl(0.03, 0.05, 0.66, ORCH.bark, sx * 0.3, 3.86, 0, 0, 0, sx * -1.4, { seg: 5 }).sph(0.13, ORCH.leafD, sx * 0.42, 4.0, 0.03, 1.3, 0.35, 0.8, { seg: 5 }).cyl(0.014, 0.014, 0.16, ORCH.bark, sx * 0.62, 3.84, 0, 0, 0, 0, { seg: 3 });
    b.sph(0.22, sx > 0 ? 0xff8a6a : 0xffd890, sx * 0.62, 3.56, 0, 1, 0.94, 1, { seg: 9, glow: true, grad: 0.8 }).sph(0.1, ORCH.leaf, sx * 0.62 + 0.1, 3.79, 0, 1.5, 0.3, 0.8, { seg: 5 });
  }
  return b.build({ cast: false });
});
const appleSwag = () => prefab('appleSwag', () => {
  const b = new Builder(1);
  swagInto(b, 21, 0x6fae50, (b, i, t, y) => {
    const z = -t * 20, k = i % 3;
    if (k === 0) { b.sph(0.15, ORCH.leaf, 0, y - 0.04, z + 0.12, 0.6, 0.4, 1.4, { seg: 5 }).sph(0.15, ORCH.leafD, 0, y - 0.05, z - 0.14, 0.6, 0.4, 1.4, { seg: 5 }).sph(0.15, i % 2 ? 0xe5383b : 0xffc84a, 0, y - 0.24, z, 1, 0.94, 1, { seg: 7 }); return; }
    const c = [0xe5383b, 0xffffff, 0xff8fb0, 0x5fae3c][(i * 5) % 4];
    pennant(b, y, z, 0.84, 0.54, c); b.box(0.02, 0.09, 0.84, c === 0xffffff ? 0xe5383b : 0xffffff, 0, y - 0.1, z);
  });
  return b.build({ material: MAT.double, receive: false });
});
// An arbour over the boards, covered in blossom, with fruit hanging from it.
const orchArch = () => prefab('orchArch', () => {
  const b = new Builder(0.88);
  for (const sx of [-1, 1]) for (const dz of [-0.6, 0.6]) b.box(0.2, 5.6, 0.2, 0xfff3d6, sx * 5.3, 2.8, dz);
  for (let i = 0; i <= 16; i++) {
    const a = PI * i / 16, x = Math.cos(a) * 5.3, y = 5.4 + Math.sin(a) * 2.0;
    for (const dz of [-0.6, 0.6]) b.box(1.1, 0.14, 0.14, 0xfff3d6, x, y, dz, 0, 0, a + PI / 2);
    if (i % 2 === 0) b.box(0.1, 0.1, 1.3, 0xfff3d6, x, y, 0);
    b.add(new THREE.IcosahedronGeometry(1, 0), [ORCH.blossom, ORCH.blossomW, ORCH.leaf][i % 3], x * 1.03, y + 0.2, (i % 2 ? 0.3 : -0.3), 0, i, 0, 0.75, 0.55, 0.9, { grad: 0.8 });
    if (i > 2 && i < 14 && i % 3 === 0) { b.cyl(0.012, 0.012, 0.5, ORCH.bark, x, y - 0.4, 0, 0, 0, 0, { seg: 3 }); fruitInto(b, (i / 3) % 5 | 0, x, y - 0.8, 0, 0.2, 6); }
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) b.add(new THREE.IcosahedronGeometry(1, 0), i % 2 ? ORCH.blossom : ORCH.leaf, sx * (5.3 + (i % 2) * 0.2), 0.8 + i * 1.1, (i % 2 ? 0.4 : -0.4), 0, i, 0, 0.5, 0.6, 0.6, { grad: 0.8 });
  return b.build({ cast: false, receive: false });
});

// ---------- the Friendly Ghost World ----------
const GH_ROCK = 0x5a5a8a, GH_GRASS = 0x5fae8a;
const LANTERNS = [BOO.glow, BOO.wisp, 0xffa8c0, 0xb8a0ff];
// A grassy rock in the sea, with toadstools that glow.
const ghIsleInto = (b, x, z, r, rng) => {
  const y0 = WATER_Y - 1.2, y = -0.5;
  // rounded violet rock in three steps, mossy on the top, with a glimmer of light where the sea laps it
  b.cyl(r * 1.0, r * 1.05, 0.7, 0x8a7ac0, x, y - 0.35, z, 0, 0, 0, { seg: 14, grad: 0.85 }).cyl(r * 1.06, r * 1.12, 0.8, 0x6a62a4, x, y - 1.05, z, 0, 0.2, 0, { seg: 13, grad: 0.85 }).cyl(r * 1.14, r * 1.22, y - 1.4 - y0, GH_ROCK, x, (y - 1.4 + y0) / 2, z, 0, 0.5, 0, { seg: 12, grad: 0.8 });
  b.cyl(r * 1.0, r * 1.03, 0.22, GH_GRASS, x, y, z, 0, 0, 0, { seg: 14, grad: 1 }).cyl(r * 1.26, r * 1.26, 0.03, 0x4fbcb4, x, WATER_Y + 0.05, z, 0, 0, 0, { seg: 30 });
  for (let i = 0; i < 5; i++) { const a = rng() * 6.28, d = r * rng() * 0.6; b.sph(1, [0x7fd0a0, 0x4a9478, 0x8fdcb4][i % 3], x + Math.cos(a) * d, y + 0.1, z + Math.sin(a) * d, r * (0.2 + rng() * 0.16), 0.05, r * (0.14 + rng() * 0.14), { seg: 8 }); }
  for (let i = 0; i < 6; i++) { const a = rng() * 6.28, d = r * (0.94 + rng() * 0.2); b.add(new THREE.DodecahedronGeometry(1), i % 2 ? 0x9a8ad0 : 0x5a5290, x + Math.cos(a) * d, y - 0.1 - rng() * 0.6, z + Math.sin(a) * d, i, i, 0, 0.35 + rng() * 0.4, 0.3 + rng() * 0.25, 0.4 + rng() * 0.3); }
  // toadstools with lights in, in twos and threes
  for (let i = 0; i < 8; i++) {
    const a = i * 0.785 + rng() * 0.5, d = r * (0.62 + rng() * 0.28), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, s = 0.9 + rng() * 0.9, c = LANTERNS[i % 4];
    b.cyl(0.06 * s, 0.09 * s, 0.36 * s, 0xfff8e0, px, y + 0.24 * s, pz, 0, 0, 0, { seg: 6 }).sph(0.26 * s, c, px, y + 0.42 * s, pz, 1, 0.66, 1, { seg: 8, glow: true, grad: 0.8 });
    for (let q = 0; q < 3; q++) b.sph(0.045 * s, 0xffffff, px + Math.cos(q * 2.1 + i) * 0.15 * s, y + 0.55 * s, pz + Math.sin(q * 2.1 + i) * 0.15 * s, 1, 0.5, 1, { seg: 4, glow: true, grad: 1 });
  }
  for (let i = 0; i < 10; i++) { const a = rng() * 6.28, d = r * (0.3 + rng() * 0.6); savTuftInto(b, x + Math.cos(a) * d, y + 0.06, z + Math.sin(a) * d, 0.9 + rng() * 0.6, i % 2 ? 0x3f8a6a : 0x8fe0b8, 4); }
};
// The ghosts' guest house: round shouldered, wonky and purple, with a tower, a porch, every window lit and somebody floating out of
// most of them. It faces +z.
const ghostHouseInto = (b) => {
  const P = 0x7f5cc4, L = 0xa07ee0, D = BOO.purpleD, W = 0xfff0fa;
  b.box(5.4, 0.4, 4.4, 0x9a94c8, 0, 0.1, 0).box(5.0, 3.6, 4.0, P, 0, 1.9, 0, 0, 0, 0.02, { grad: 0.82 }).box(3.8, 3.0, 3.4, L, 0.3, 5.0, 0, 0, 0, -0.03, { grad: 0.85 });
  // boards along the walls, and corner posts
  for (let i = 0; i < 5; i++) b.box(5.06, 0.05, 4.06, 0x6a48ac, 0, 0.7 + i * 0.62, 0, 0, 0, 0.02);
  for (const sx of [-1, 1]) { b.box(0.26, 3.6, 0.26, W, sx * 2.45, 1.9, 1.95, 0, 0, 0.02).box(0.22, 3.0, 0.22, W, 0.3 + sx * 1.86, 5.0, 1.66, 0, 0, -0.03); }
  b.box(5.7, 0.26, 4.7, D, 0, 3.7, 0, 0, 0, 0.02);
  // the roof, in rows of scalloped tiles
  b.prism(4.9, 2.6, 4.1, D, 0.25, 6.45, 0, 0);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 7 - row * 2; i++) b.cyl(0.33, 0.33, 0.14, (i + row) % 2 ? 0x6a4ab0 : 0x5a3c9c, 0.25 + (i - (6 - row * 2) / 2) * 0.62, 6.72 + row * 0.56, 2.06, PI / 2, 0, 0, { seg: 8 });
  b.box(5.2, 0.16, 0.3, W, 0.25, 6.42, 2.06);
  b.cyl(1.1, 1.25, 7.2, L, -2.7, 3.7, 0.7, 0, 0, 0, { seg: 12, grad: 0.82 }).cyl(1.24, 1.24, 0.2, W, -2.7, 3.9, 0.7, 0, 0, 0, { seg: 12 }).cyl(1.3, 1.2, 0.26, W, -2.7, 7.25, 0.7, 0, 0, 0, { seg: 12 }).cone(1.7, 1.5, D, -2.7, 8.1, 0.7, 0, 0, 0.05, { seg: 12 }).cone(1.0, 1.9, 0x5a3c9c, -2.78, 9.3, 0.7, 0, 0, 0.14, { seg: 10 }).sph(0.24, 0xffd23f, -2.96, 10.35, 0.7, 1, 1, 1, { seg: 7 });
  b.box(0.7, 2.2, 0.7, P, 1.6, 8.0, -0.6, 0, 0, -0.12).box(0.95, 0.24, 0.95, D, 1.74, 9.05, -0.6, 0, 0, -0.12);
  for (let i = 0; i < 3; i++) b.sph(0.34 + i * 0.14, 0xffffff, 1.9 + i * 0.35, 9.7 + i * 0.66, -0.6, 1, 0.9, 1, { seg: 8 });
  // the porch: two candy posts and a little striped roof, steps, and a round-topped door
  b.box(1.16, 1.8, 0.12, W, 0.2, 0.9, 2.02).cyl(0.58, 0.58, 0.12, W, 0.2, 1.8, 2.02, PI / 2, 0, 0, { seg: 14 }).box(0.92, 1.72, 0.16, 0xff8fb0, 0.2, 0.86, 2.04).cyl(0.46, 0.46, 0.16, 0xff8fb0, 0.2, 1.74, 2.04, PI / 2, 0, 0, { seg: 12 }).sph(0.08, 0xffd23f, 0.52, 0.95, 2.16, 1, 1, 1, { seg: 5 }).cyl(0.2, 0.2, 0.05, BOO.glow, 0.2, 1.75, 2.13, PI / 2, 0, 0, { seg: 10, glow: true, grad: 1 });
  b.box(2.3, 0.3, 1.2, 0xc8c0e8, 0.2, 0.1, 2.6).box(1.7, 0.16, 0.5, 0xc8c0e8, 0.2, 0.05, 3.35);
  for (const sx of [-1, 1]) { for (let i = 0; i < 5; i++) b.cyl(0.09, 0.09, 0.52, i % 2 ? 0xff8fb0 : W, 0.2 + sx * 1.0, 0.5 + i * 0.5, 3.05, 0, 0, 0, { seg: 7 }); b.box(0.3, 0.36, 0.3, BOO.glow, 0.2 + sx * 1.0, 0.5, 3.45, 0, 0.5, 0, { glow: true, grad: 0.9 }); }
  for (let i = 0; i < 6; i++) b.box(0.42, 0.1, 1.3, i % 2 ? W : 0xff8fb0, -0.85 + i * 0.42, 2.86, 2.62, 0.22, 0, 0);
  const win = (x, y, z, r) => { b.cyl(r, r, 0.1, BOO.glow, x, y, z, PI / 2, 0, 0, { seg: 12, glow: true, grad: 1 }).tor(r, 0.09, W, x, y, z + 0.05, 0, 0, 0, { seg: 14, tseg: 5 }).box(0.06, r * 2, 0.04, W, x, y, z + 0.07).box(r * 2, 0.06, 0.04, W, x, y, z + 0.07).box(r * 2.3, 0.14, 0.3, W, x, y - r - 0.08, z + 0.12); };
  win(1.75, 2.1, 2.0, 0.6); win(-1.3, 2.1, 2.0, 0.6); win(-0.5, 5.1, 1.7, 0.55); win(1.2, 5.1, 1.7, 0.55); win(-2.7, 5.6, 1.86, 0.5);
  ghostInto(b, 1.75, 1.57, 2.05, 0.95, { wave: true, hat: 1, hatC: 0x5ad0e0, seg: 9 });
  ghostInto(b, -0.5, 4.6, 1.78, 0.9, { face: 1, seg: 9 });
  ghostInto(b, -2.7, 5.13, 1.95, 0.8, { hat: 4, hatC: 0xff8fb0, seg: 9 });
  pumpkinInto(b, -1.4, 0, 2.8, 0.5, 0.2); pumpkinInto(b, 1.9, 0, 3.0, 0.38, -0.3); pumpkinInto(b, -2.1, 0, 2.9, 0.28, 0.4);
  // a picket fence with a path through the gap
  for (let i = 0; i < 12; i++) { const x = -3.4 + i * 0.6; if (Math.abs(x - 0.2) < 0.7) continue; b.box(0.2, 0.7, 0.08, W, x, 0.35, 4.3).cone(0.14, 0.2, W, x, 0.8, 4.3, 0, PI / 4, 0, { seg: 4 }); }
  for (const x of [-2.0, 2.3]) b.box(2.8, 0.1, 0.06, W, x, 0.42, 4.24);
  for (let i = 0; i < 3; i++) b.cyl(0.4, 0.44, 0.08, 0xc8c0e8, 0.2 + (i % 2) * 0.2, 0.05, 3.9 + i * 0.75, 0, i, 0, { seg: 8 });
};
const ghostHouse = () => prefab('ghostHouse', () => {
  const b = new Builder(0.88), g = new THREE.Group();
  ghostHouseInto(b); g.add(b.build({ cast: true, receive: false }));
  const s = signMesh('BOO & BREAKFAST', 3.6, 0.56, '#fff3d6', '#4a3280', '#ff8fb0'); s.position.set(0.2, 3.36, 2.42); g.add(s);
  return g;
});
// Washing day: a line strung along the water at x, from z0 back to z1, with sheets, socks and the odd ghost pegged out to dry.
const washLineInto = (b, x, z0, z1) => {
  for (const z of [z0, z1]) { for (let i = 0; i < 9; i++) b.cyl(0.14, 0.14, 0.72, i % 2 ? 0xffffff : 0x3fb8b0, x, -2.2 + i * 0.72, z, 0, 0, 0, { seg: 8 }); b.sph(0.24, 0xffd23f, x, 4.05, z, 1, 1, 1, { seg: 7 }); }
  b.cyl(0.02, 0.02, z0 - z1, 0xe8d8a0, x, 3.5, (z0 + z1) / 2, PI / 2, 0, 0, { seg: 3 });
  const n = Math.floor((z0 - z1 - 1.4) / 2);
  for (let i = 0; i < n; i++) b.at(x, 0, z0 - 1.7 - i * 2, PI / 2, () => {
    const kind = i % 4;
    if (kind === 0 || kind === 3) {
      const c = kind ? [0xffc0d8, 0xbfe8ff][(i >> 2) % 2] : 0xffffff;
      b.box(1.4, 1.9, 0.04, c, 0, 2.55, 0, 0.05, 0, 0, { grad: 0.88 });
      if (kind) for (let q = 0; q < 6; q++) b.sph(0.1, 0xffffff, -0.4 + (q % 3) * 0.4, 2.2 + (q > 2 ? 0.7 : 0), 0.03, 1, 1, 0.3, { seg: 5 });
      for (const sx of [-1, 1]) b.box(0.06, 0.14, 0.08, 0xffd23f, sx * 0.5, 3.5, 0);
    } else if (kind === 1) {
      ghostInto(b, 0, 2.12, 0, 1.5, (i >> 2) % 2 ? { hat: 1, hatC: 0x5ad0e0, wave: true } : { face: 1 });
      for (const sx of [-1, 1]) b.box(0.06, 0.14, 0.08, 0xffd23f, sx * 0.2, 3.5, 0);
    } else {
      for (const sx of [-1, 1]) {
        const c = sx > 0 ? 0xe5383b : 0x5ad0e0;
        b.box(0.2, 0.55, 0.06, c, sx * 0.3, 3.2, 0).box(0.36, 0.18, 0.06, c, sx * 0.3 + 0.08, 2.86, 0).box(0.21, 0.08, 0.07, 0xffffff, sx * 0.3, 3.3, 0).box(0.21, 0.08, 0.07, 0xffffff, sx * 0.3, 3.1, 0).box(0.06, 0.14, 0.08, 0xffd23f, sx * 0.3, 3.5, 0);
      }
    }
  });
};
// A round table that floats, laid for a tea party: a big teapot, a cake with candles and a cup for everybody.
const teaTableInto = (b, x, z) => {
  const y = 0.9;
  b.cyl(1.7, 1.7, 0.1, 0xffffff, x, y, z, 0, 0, 0, { seg: 16 }).cyl(1.72, 1.9, 0.7, 0xffffff, x, y - 0.4, z, 0, 0, 0, { seg: 16, grad: 0.85 }).tor(1.9, 0.08, 0xff8fb0, x, y - 0.75, z, PI / 2, 0, 0, { seg: 16, tseg: 4 });
  b.sph(0.5, 0x5ad0e0, x, y + 0.5, z, 1, 0.9, 1, { seg: 10 }).cyl(0.09, 0.14, 0.6, 0x5ad0e0, x + 0.6, y + 0.6, z, 0, 0, -0.9, { seg: 6 }).tor(0.26, 0.06, 0x5ad0e0, x - 0.6, y + 0.5, z, 0, 0, 0, { seg: 8, tseg: 4 }).sph(0.12, 0xffd23f, x, y + 1.0, z, 1, 1, 1, { seg: 6 });
  for (let i = 0; i < 5; i++) b.sph(0.07, 0xffffff, x + Math.cos(i * 1.257) * 0.4, y + 0.55 + Math.sin(i * 1.257) * 0.2, z + 0.44, 1, 1, 0.4, { seg: 5 });
  b.cyl(0.5, 0.5, 0.32, 0xff8fb0, x - 0.2, y + 0.21, z + 1.0, 0, 0, 0, { seg: 12 }).cyl(0.52, 0.52, 0.08, 0xffffff, x - 0.2, y + 0.4, z + 1.0, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 3; i++) b.cyl(0.03, 0.03, 0.22, [0x5ad0e0, 0xffd23f, 0xb8a0ff][i], x - 0.2 + Math.cos(i * 2.1) * 0.25, y + 0.55, z + 1.0 + Math.sin(i * 2.1) * 0.25, 0, 0, 0, { seg: 4 }).sph(0.05, BOO.glow, x - 0.2 + Math.cos(i * 2.1) * 0.25, y + 0.72, z + 1.0 + Math.sin(i * 2.1) * 0.25, 1, 1.5, 1, { seg: 5, glow: true, grad: 1 });
  for (let i = 0; i < 4; i++) { const a = 0.9 + i * 1.57, cx = x + Math.cos(a) * 1.25, cz = z + Math.sin(a) * 1.25; b.cyl(0.24, 0.24, 0.03, 0xffffff, cx, y + 0.07, cz, 0, 0, 0, { seg: 8 }).cyl(0.16, 0.12, 0.18, [0xffc0d8, 0xbfe8ff, 0xfff3a0, 0xd8c8ff][i], cx, y + 0.17, cz, 0, 0, 0, { seg: 8 }); }
};
// A brass telescope on a tripod, pointing up and out to sea (towards +x).
const telescopeInto = (b, x, y, z) => {
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; b.cyl(0.04, 0.05, 1.6, BOO.iron, x + Math.cos(a) * 0.34, y + 0.72, z + Math.sin(a) * 0.34, -Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45, { seg: 5 }); }
  b.cyl(0.15, 0.22, 1.9, 0xd8a84a, x + 0.2, y + 1.8, z, 0, 0, -0.9, { seg: 9 }).cyl(0.24, 0.24, 0.12, 0xfff3d6, x + 0.2 + 0.74, y + 1.8 + 0.59, z, 0, 0, -0.9, { seg: 9 }).cyl(0.1, 0.1, 0.3, BOO.iron, x + 0.2 - 0.86, y + 1.8 - 0.68, z, 0, 0, -0.9, { seg: 6 });
};
// A tree for an evening garden: a few leaves and a lantern hanging from every branch.
const lanternTreeInto = (b, x, y, z, s = 1) => b.at(x, y, z, 0, () => {
  b.cyl(0.28, 0.46, 3.0, 0x7a68b0, 0, 1.5, 0, 0, 0, 0.05, { seg: 8, grad: 0.85 });
  for (let i = 0; i < 5; i++) b.cone(0.2, 1.0, 0x6a5aa0, Math.cos(i * 1.257) * 0.42, 0.2, Math.sin(i * 1.257) * 0.42, -Math.sin(i * 1.257) * 0.9, 0, Math.cos(i * 1.257) * 0.9, { seg: 5 });
  // a sleepy smile in the bark, and a swing
  for (const sz of [-1, 1]) b.sph(0.07, BOO.eye, 0.36, 1.75, sz * 0.15, 0.5, 1.3, 1, { seg: 5 }); b.tor(0.1, 0.025, BOO.eye, 0.385, 1.5, 0, 0, PI / 2, PI, { arc: PI, seg: 6, tseg: 3 });
  [[0.95, 2.0, 0.5], [-0.85, 1.8, -0.4], [0.35, 1.6, -0.7], [-0.3, 1.5, 0.6]].forEach(([a, l, dz], i) => {
    const ex = Math.sin(a) * l, ey = 2.7 + Math.cos(a) * l;
    b.cyl(0.1, 0.2, l, 0x7a68b0, ex / 2, 2.7 + Math.cos(a) * l / 2, dz / 2, 0, 0, -a, { seg: 6 });
    b.add(new THREE.IcosahedronGeometry(1, 1), 0x3f9a80, ex, ey + 0.2, dz / 2, 0, i, 0, 1.15, 0.62, 1.1, { grad: 0.7 }).add(new THREE.IcosahedronGeometry(1, 1), i % 2 ? 0x6fd8b8 : 0x9ff0d0, ex + 0.1, ey + 0.55, dz / 2, 0, i, 0, 0.85, 0.5, 0.85, { grad: 0.8 });
    b.cyl(0.02, 0.02, 0.6, 0xe8d8a0, ex * 0.8, ey - 0.45, dz / 2, 0, 0, 0, { seg: 3 }).sph(0.24, LANTERNS[i], ex * 0.8, ey - 0.95, dz / 2, 1, 1.15, 1, { seg: 9, glow: true, grad: 0.8 }).cyl(0.13, 0.13, 0.08, BOO.iron, ex * 0.8, ey - 0.69, dz / 2, 0, 0, 0, { seg: 7 }).cyl(0.13, 0.13, 0.06, BOO.iron, ex * 0.8, ey - 1.23, dz / 2, 0, 0, 0, { seg: 7 });
  });
}, s);
// The lamp-posts lean a little and curl over at the top: a pumpkin lantern hangs from one side and a glowing ghost from the other.
const ghostPost = () => prefab('ghostPost', () => {
  const b = new Builder(0.86), I = 0x8a68d8, D = 0x5a3fa8;
  b.cyl(0.28, 0.34, 0.2, D, 0, 0.1, 0, 0, 0, 0, { seg: 9 }).cyl(0.18, 0.26, 0.22, I, 0, 0.3, 0, 0, 0, 0, { seg: 9 }).sph(0.15, 0xffd23f, 0, 0.5, 0, 1, 0.6, 1, { seg: 8 });
  b.cyl(0.085, 0.12, 1.2, I, 0.04, 1.06, 0, 0, 0, -0.07, { seg: 8 }).cyl(0.075, 0.085, 1.2, I, 0.03, 2.2, 0, 0, 0, 0.09, { seg: 8 }).cyl(0.065, 0.075, 1.0, I, -0.01, 3.22, 0, 0, 0, -0.05, { seg: 8 });
  for (const y of [1.64, 2.76]) b.tor(0.1, 0.035, 0xffd23f, y < 2 ? 0.07 : -0.02, y, 0, PI / 2, 0, 0, { seg: 9, tseg: 4 });
  // a cat's-tail curl to each side
  for (const sx of [-1, 1]) b.tor(0.33, 0.045, I, sx * 0.33, 3.68, 0, 0, 0, 0, { arc: PI, seg: 12, tseg: 5 }).tor(0.12, 0.034, I, sx * 0.21, 3.6, 0, 0, 0, sx > 0 ? -0.6 : 2.2, { arc: 4.2, seg: 9, tseg: 4 }).cyl(0.014, 0.014, 0.16, 0xe8d8a0, sx * 0.66, 3.6, 0, 0, 0, 0, { seg: 3 });
  b.sph(0.1, 0xffd23f, 0, 4.06, 0, 1, 1, 1, { seg: 7 }).cone(0.07, 0.2, 0xffd23f, 0, 4.2, 0, 0, 0, 0, { seg: 6 }).cyl(0.03, 0.03, 0.4, I, 0, 3.86, 0, 0, 0, 0, { seg: 5 });
  b.at(-0.66, 3.12, 0, 0, () => { b.sph(0.25, 0xff9a3c, 0, 0.2, 0, 1, 0.82, 1, { seg: 10, glow: true, grad: 0.7 }).cyl(0.03, 0.05, 0.1, BOO.stalk, 0, 0.43, 0, 0, 0, 0, { seg: 5 }); for (const sx of [-1, 1]) b.sph(0.045, 0x5a2a10, sx * 0.09, 0.24, 0.225, 1, 1.3, 0.5, { seg: 5 }); b.tor(0.09, 0.018, 0x5a2a10, 0, 0.17, 0.235, 0, 0, PI, { arc: PI, seg: 7, tseg: 3 }); });
  b.at(0.66, 3.06, 0, 0, () => { b.sph(0.2, BOO.wisp, 0, 0.3, 0, 1, 1, 1, { seg: 10, glow: true, grad: 0.85 }).cyl(0.2, 0.235, 0.24, BOO.wisp, 0, 0.18, 0, 0, 0, 0, { seg: 10, glow: true, grad: 0.85 }); for (let i = 0; i < 6; i++) b.sph(0.078, BOO.wisp, Math.cos(i * 1.047) * 0.165, 0.05, Math.sin(i * 1.047) * 0.165, 1, 1, 1, { seg: 5, glow: true, grad: 0.85 }); for (const sx of [-1, 1]) b.sph(0.036, BOO.eye, sx * 0.075, 0.33, 0.18, 1, 1.4, 0.5, { seg: 5 }); b.sph(0.027, BOO.eye, 0, 0.245, 0.2, 1, 1.3, 0.5, { seg: 5 }); });
  return b.build({ cast: false });
});
// Paper ghosts hand in hand along a string, with a round lantern after every second one.
const ghostSwag = () => prefab('ghostSwag', () => {
  const b = new Builder(1);
  swagInto(b, 16, 0xe8d8a0, (b, i, t, y) => {
    const z = -t * 20;
    if (i % 3 === 2) { b.cyl(0.05, 0.05, 0.05, BOO.iron, 0, y - 0.05, z, 0, 0, 0, { seg: 5 }).sph(0.16, LANTERNS[((i / 3) | 0) % 4], 0, y - 0.22, z, 1, 0.95, 1, { seg: 8, glow: true, grad: 0.85 }); return; }
    const c = i % 3 ? 0xd8d0ff : 0xffffff, h = 0.62;
    // cut from card: a round head, straight sides and a wavy hem
    b.cyl(0.2, 0.2, 0.03, c, 0, y - 0.2, z, 0, 0, PI / 2, { seg: 10 }).box(0.03, h - 0.3, 0.4, c, 0, y - 0.34, z);
    for (let q = 0; q < 3; q++) b.cyl(0.068, 0.068, 0.03, c, 0, y - h + 0.12, z + (q - 1) * 0.133, 0, 0, PI / 2, { seg: 6 });
    for (const sz of [-1, 1]) b.box(0.036, 0.09, 0.06, BOO.eye, 0, y - 0.22, z + sz * 0.075).box(0.03, 0.08, 0.14, c, 0, y - 0.32, z + sz * 0.25, sz * 0.5, 0, 0);
  });
  return b.build({ material: MAT.double, receive: false });
});
// Everything that stands still in one stretch of the Friendly Ghost World, as one model.
const ghostSet = (k) => prefab('ghostSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(2610 + k);
  if (k === 0) {
    ghIsleInto(b, 15.5, -22, 6.4, rng);     // the guest house stands here (populate adds it, with its sign)
    washLineInto(b, -8, -7, -33);
  } else if (k === 1) {
    teaTableInto(b, -9.2, -16);
    ghIsleInto(b, 14.5, -27, 4.4, rng); telescopeInto(b, 14.6, -0.45, -27.4);
    ghostInto(b, 13.0, -0.4, -26.0, 1.5, { ry: -PI / 2 - 0.4, hat: 1, hatC: 0x5ad0e0, wave: true }); ghostInto(b, 15.4, -0.4, -29.6, 1.2, { ry: -PI / 2 + 0.3, scarf: 0xff8fb0 });
  } else {
    ghIsleInto(b, -14.5, -30, 4.2, rng); lanternTreeInto(b, -14.5, -0.45, -30, 1.6);
  }
  // hills far off, each with a little house on top and its light on
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = sd * (34 + rng() * 10), z = -4 - i * 13 - rng() * 4, r = 8 + rng() * 5, sy = 0.55 + rng() * 0.2, top = WATER_Y - 1 + r * sy;
    b.sph(r, i % 2 ? 0x3f6a8a : 0x4a5a9a, x, WATER_Y - 1, z, 1.3, sy, 1, { seg: 10, grad: 0.7 });
    b.box(2.2, 2.4, 2.2, BOO.purpleL, x, top + 0.9, z).prism(2.8, 1.5, 2.6, BOO.purpleD, x, top + 2.1, z, 0).box(0.1, 0.8, 0.8, BOO.glow, x - sd * 1.12, top + 1.2, z, 0, 0, 0, { glow: true, grad: 1 });
  }
  // paper lanterns floating on the sea
  for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const x = sd * (6.5 + rng() * 17), z = -rng() * CHUNK, c = LANTERNS[(i + (sd > 0 ? 1 : 0)) % 4]; b.cyl(0.3, 0.3, 0.06, 0xfff3d6, x, WATER_Y + 0.08, z, 0, 0, 0, { seg: 7 }).box(0.34, 0.4, 0.34, c, x, WATER_Y + 0.32, z, 0, rng() * 3, 0, { glow: true, grad: 0.85 }); }
  return b.build({ cast: true, receive: false });
});
// Ghosts to stand about and bob: four of them, each dressed differently.
const GHOSTS = [{ hat: 1, hatC: 0xe5383b, wave: true }, { hat: 3, hatC: 0xffd23f, face: 1 }, { hat: 2, hatC: 0xff8fb0, bow: 0xe5383b }, { hat: 5, hatC: 0xff8fb0, scarf: 0x5ad0e0, wave: true }];
const ghost = (v) => prefab('ghost' + v, () => { const b = new Builder(0.9); ghostInto(b, 0, 0, 0, 1, { ...GHOSTS[v], seg: 14 }); return b.build({ cast: false, receive: false }); });
// A ghost as tall as a house, in a bobble hat and scarf, who comes up out of the sea to wave.
const bigGhost = () => prefab('bigGhost', () => { const b = new Builder(0.9); ghostInto(b, 0, 0, 0, 9, { hat: 1, hatC: 0xe5383b, scarf: 0x5ad0e0, wave: true, seg: 22 }); return b.build({ cast: false, receive: false }); });
// Two ghosts out in a rowing boat, fishing for stars. The ghosts face +z.
const ghostBoat = () => prefab('ghostBoat', () => {
  const b = new Builder(0.88);
  b.sph(1, 0x8a5a3c, 0, 0, 0, 2.0, 0.55, 0.85, { seg: 10 }).sph(1, 0x5a3a2a, 0, 0.32, 0, 1.8, 0.2, 0.7, { seg: 9 }).tor(1, 0.06, 0xc8964a, 0, 0.3, 0, PI / 2, 0, 0, { seg: 14, tseg: 3 });
  ghostInto(b, -0.75, 0.3, 0, 1.0, { hat: 1, hatC: 0xffd23f });
  ghostInto(b, 0.6, 0.3, 0, 1.0, { scarf: 0xe5383b, wave: true });
  b.cyl(0.02, 0.025, 2.0, 0xc8964a, 0.95, 1.5, 0.9, 0.7, 0, 0, { seg: 4 }).cyl(0.008, 0.008, 1.5, 0xffffff, 0.95, 1.51, 1.54, 0, 0, 0, { seg: 3 });
  b.add(new THREE.OctahedronGeometry(1, 0), 0xffd23f, 0.95, 0.66, 1.54, 0, 0.5, 0, 0.22, 0.22, 0.22, { glow: true, grad: 1 });
  b.cyl(0.16, 0.16, 0.3, 0xbfe8ff, -0.05, 0.6, 0.1, 0, 0, 0, { seg: 7 });
  for (let i = 0; i < 3; i++) b.add(new THREE.OctahedronGeometry(1, 0), 0xffd23f, -0.05 + (i - 1) * 0.06, 0.55 + i * 0.09, 0.1, 0, i, 0, 0.07, 0.07, 0.07, { glow: true, grad: 1 });
  return b.build({ cast: false, receive: false });
});
// Two ghosts on barber's poles hold a string of ghost-shaped bunting and lanterns over the boards, and a sign to say hello.
const ghostArch = () => prefab('ghostArch', () => {
  const b = new Builder(0.88), g = new THREE.Group();
  for (const sx of [-1, 1]) {
    b.cyl(0.4, 0.5, 0.5, BOO.purpleD, sx * 5.4, 0.25, 0, 0, 0, 0, { seg: 8 });
    for (let i = 0; i < 6; i++) b.cyl(0.2, 0.2, 1.0, i % 2 ? 0xffffff : BOO.purpleL, sx * 5.4, 1.0 + i, 0, 0, 0, 0, { seg: 8 });
    b.cyl(0.5, 0.3, 0.2, BOO.purpleD, sx * 5.4, 6.6, 0, 0, 0, 0, { seg: 8 });
    ghostInto(b, sx * 5.4, 6.65, 0, 1.4, sx > 0 ? { ry: -0.25, hat: 1, hatC: 0xe5383b } : { ry: 0.25, hat: 3, hatC: 0xffd23f, scarf: 0x5ad0e0, wave: true });
  }
  for (let i = 0; i <= 14; i++) {
    const u = i / 14, x = -4.9 + u * 9.8, y = 7.5 - Math.sin(u * PI) * 0.7;
    if (i < 14) { const u2 = (i + 1) / 14, y2 = 7.5 - Math.sin(u2 * PI) * 0.7; b.cyl(0.015, 0.015, 0.72, 0xe8d8a0, x + 0.35, (y + y2) / 2, 0, 0, 0, Math.atan2(y2 - y, 0.7) - PI / 2, { seg: 3 }); }
    if (i === 0 || i === 14) continue;
    if (i % 2) { b.box(0.44, 0.42, 0.05, 0xffffff, x, y - 0.3, 0); for (let q = 0; q < 3; q++) b.sph(0.085, 0xffffff, x - 0.15 + q * 0.15, y - 0.52, 0, 1, 1, 0.4, { seg: 5 }); b.sph(0.22, 0xffffff, x, y - 0.14, 0, 1, 0.7, 0.14, { seg: 7 }); for (const sx of [-1, 1]) b.sph(0.04, BOO.eye, x + sx * 0.09, y - 0.22, 0.04, 1, 1.3, 0.4, { seg: 4 }); }
    else b.box(0.26, 0.32, 0.26, LANTERNS[(i / 2) % 4], x, y - 0.3, 0, 0, 0.6, 0, { glow: true, grad: 0.85 });
  }
  for (const sx of [-1, 1]) ghostInto(b, sx * 2.0, 7.75, 0, 0.8, { ry: sx * -0.2, hat: 5, hatC: sx > 0 ? 0xff8fb0 : 0x5ad0e0 });
  g.add(b.build({ cast: true, receive: false }));
  const s = signMesh('HELLO!', 3.2, 0.9, '#fff3d6', '#4a3280', '#ff8fb0'); s.position.set(0, 8.3, 0.02); g.add(s);
  return g;
});

// ---------- Ancient Greece ----------
const GK_ROCK = 0xe8dcc0, GK_ROCK_D = 0xcfc0a0, GK_GRASS = 0xb8c878;
// A sun-bleached rocky island with a little dry grass on top.
const gkIsleInto = (b, x, z, r, rng) => {
  const y0 = WATER_Y - 1.2, y = -0.5;
  // creamy cliffs in steps, with a turquoise shallow round the foot and thyme and flowers on the top
  b.cyl(r * 1.0, r * 1.05, 0.7, 0xfff4dc, x, y - 0.35, z, 0, 0, 0, { seg: 14, grad: 0.88 }).cyl(r * 1.06, r * 1.13, 0.8, GK_ROCK, x, y - 1.05, z, 0, 0.2, 0, { seg: 13, grad: 0.88 }).cyl(r * 1.15, r * 1.24, y - 1.4 - y0, GK_ROCK_D, x, (y - 1.4 + y0) / 2, z, 0, 0.5, 0, { seg: 12, grad: 0.85 });
  b.cyl(r * 0.99, r * 1.02, 0.22, 0x9cc060, x, y, z, 0, 0, 0, { seg: 14, grad: 1 }).cyl(r * 1.29, r * 1.29, 0.03, 0x48bfe0, x, WATER_Y + 0.05, z, 0, 0, 0, { seg: 30 });
  for (let i = 0; i < 6; i++) { const a = rng() * 6.28, d = r * rng() * 0.62; b.sph(1, [0xf0e0b0, 0x84ac50, 0xb8d078][i % 3], x + Math.cos(a) * d, y + 0.1, z + Math.sin(a) * d, r * (0.2 + rng() * 0.16), 0.05, r * (0.14 + rng() * 0.14), { seg: 8 }); }
  for (let i = 0; i < 8; i++) { const a = rng() * 6.28, d = r * (0.92 + rng() * 0.22); b.add(new THREE.DodecahedronGeometry(1), i % 2 ? 0xfff4dc : GK_ROCK_D, x + Math.cos(a) * d, y - 0.1 - rng() * 0.6, z + Math.sin(a) * d, i, i, 0, 0.35 + rng() * 0.5, 0.3 + rng() * 0.3, 0.4 + rng() * 0.3); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + rng() * 0.4, d = r * (0.8 + rng() * 0.12), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; b.add(new THREE.IcosahedronGeometry(0.34, 0), i % 3 ? 0x8fb070 : 0x6a9a58, px, y + 0.2, pz, 0, i, 0, 1.2, 0.8, 1.1); if (i % 2) for (let q = 0; q < 3; q++) b.add(new THREE.IcosahedronGeometry(0.11, 0), i % 4 === 1 ? 0xe04a9a : 0xb88af0, px + Math.cos(q * 2.1) * 0.22, y + 0.44, pz + Math.sin(q * 2.1) * 0.22); }
  for (let i = 0; i < 8; i++) { const a = rng() * 6.28, d = r * (0.3 + rng() * 0.6); savTuftInto(b, x + Math.cos(a) * d, y + 0.06, z + Math.sin(a) * d, 0.9 + rng() * 0.6, i % 2 ? 0x7a9a4a : 0xd8d080, 4); }
};
// A temple: steps, a row of columns front and back and down the sides, a blue and gold band and a tiled roof. It faces +z.
const templeInto = (b, w = 7, d = 5, n = 6) => {
  for (let i = 0; i < 3; i++) b.box(w + 1.2 - i * 0.5, 0.3, d + 1.2 - i * 0.5, i % 2 ? 0xffffff : GRK.marbleD, 0, 0.15 + i * 0.3, 0);
  const H = 4.2, y = 0.9;
  for (let i = 0; i < n; i++) { const x = -w / 2 + 0.45 + i * (w - 0.9) / (n - 1); greekColInto(b, x, y, d / 2 - 0.45, 0.36, H, { flutes: 7, seg: 9 }); greekColInto(b, x, y, -d / 2 + 0.45, 0.36, H, { seg: 6 }); b.cyl(0.42, 0.42, 0.2, GRK.gold, x, y + H * 0.88, d / 2 - 0.45, 0, 0, 0, { seg: 9 }).cyl(0.42, 0.42, 0.24, GRK.blue, x, y + 0.4, d / 2 - 0.45, 0, 0, 0, { seg: 9 }); }
  for (const sx of [-1, 1]) for (let j = 1; j < 3; j++) greekColInto(b, sx * (w / 2 - 0.45), y, d / 2 - 0.45 - j * (d - 0.9) / 3, 0.36, H, { flutes: 5, seg: 7 });
  b.box(w - 2.2, H, d - 2.2, 0xffe0b8, 0, y + H / 2, 0, 0, 0, 0, { grad: 0.8 }).box(1.5, 2.9, 0.1, GRK.gold, 0, y + 1.45, d / 2 - 1.1).box(1.2, 2.6, 0.14, GRK.blueD, 0, y + 1.3, d / 2 - 1.08).sph(0.09, GRK.gold, 0.35, y + 1.3, d / 2 - 0.98, 1, 1, 1, { seg: 5 });
  b.box(w + 0.3, 0.3, d + 0.3, 0xffffff, 0, y + H + 0.15, 0).box(w + 0.16, 0.44, d + 0.16, GRK.blue, 0, y + H + 0.5, 0).box(w + 0.6, 0.2, d + 0.6, 0xffffff, 0, y + H + 0.8, 0);
  for (let i = 0; i < n * 2 - 1; i++) b.box(0.3, 0.34, 0.05, i % 2 ? GRK.gold : 0xffffff, -w / 2 + 0.45 + i * (w - 0.9) / (n * 2 - 2), y + H + 0.5, d / 2 + 0.11);
  // a roof of round clay tiles, with the painted wall under the point of it
  b.prism(w + 0.7, 1.6, d + 0.6, 0xe07a48, 0, y + H + 0.9, 0, 0).prism(w - 0.6, 1.16, 0.1, GRK.blue, 0, y + H + 0.95, d / 2 + 0.32, 0);
  const sl = Math.atan2(1.6, (w + 0.7) / 2), ln = Math.hypot(1.6, (w + 0.7) / 2);
  for (const sx of [-1, 1]) { for (let i = 0; i < 7; i++) b.cyl(0.1, 0.1, ln, i % 2 ? 0xc8603a : 0xf09058, sx * (w + 0.7) / 4, y + H + 0.9 + 0.84, -d / 2 + 0.05 + i * (d - 0.1) / 6, 0, 0, sx * (PI / 2 - sl), { seg: 5 }); b.box(ln + 0.1, 0.2, 0.2, 0xffffff, sx * (w + 0.7) / 4, y + H + 0.9 + 0.8, d / 2 + 0.36, 0, 0, sx * -sl); }
  b.cyl(0.42, 0.42, 0.1, GRK.gold, 0, y + H + 1.45, d / 2 + 0.38, PI / 2, 0, 0, { seg: 12 }).sph(0.05, 0x7a5a10, -0.13, y + H + 1.52, d / 2 + 0.44, 1, 1.3, 0.5, { seg: 5 }).sph(0.05, 0x7a5a10, 0.13, y + H + 1.52, d / 2 + 0.44, 1, 1.3, 0.5, { seg: 5 }).tor(0.15, 0.03, 0x7a5a10, 0, y + H + 1.4, d / 2 + 0.44, 0, 0, PI, { arc: PI, seg: 7, tseg: 3 });
  for (const sx of [-1, 0, 1]) b.sph(0.26, GRK.gold, sx * (w / 2 + 0.3), y + H + (sx ? 1.0 : 2.6), d / 2 + 0.2, 1, 1.4, 1, { seg: 7 });
  // bowls of fire on the steps, and a jar either side
  for (const sx of [-1, 1]) { b.cyl(0.16, 0.24, 1.0, 0xffffff, sx * (w / 2 + 0.1), 1.0, d / 2 + 0.6, 0, 0, 0, { seg: 8 }).cyl(0.44, 0.18, 0.3, 0xc8803a, sx * (w / 2 + 0.1), 1.65, d / 2 + 0.6, 0, 0, 0, { seg: 10 }).cone(0.3, 0.7, 0xffa030, sx * (w / 2 + 0.1), 2.1, d / 2 + 0.6, 0, 0, 0, { seg: 7, glow: true, grad: 0.7 }); amphoraInto(b, sx * 1.6, 0.9, d / 2 + 0.1, 1.2, sx > 0 ? GRK.terra : 0x3f7fd0, sx > 0 ? 0xfff3d6 : GRK.gold); }
};
// A theatre cut into a hillside: rings of stone seats round a blue stage, an owl giving a speech and owls listening. It opens to +z.
const theatreInto = (b) => {
  b.cyl(2.0, 2.0, 0.1, GRK.blue, 0, 0.05, 0.4, 0, 0, 0, { seg: 14 }).cyl(1.3, 1.3, 0.12, GRK.marble, 0, 0.06, 0.4, 0, 0, 0, { seg: 12 });
  for (let i = 0; i < 5; i++) {
    const R = 2.5 + i * 0.9, h = 0.4 + i * 0.45, n = 9 + i;
    for (let q = 0; q < n; q++) { const a = PI + (q + 0.5) * PI / n; b.box(R * PI / n + 0.12, h, 0.92, (q + i) % 2 ? GRK.marble : GRK.marbleD, Math.cos(a) * R, h / 2, Math.sin(a) * R + 0.4, 0, -a + PI / 2, 0); }
  }
  for (let i = 0; i < 4; i++) for (let q = 0; q < 5 + i; q++) { if ((q * 3 + i) % 4 > 1) continue; const R = 2.5 + i * 0.9, a = PI + (q + 0.5) * PI / (5 + i); b.box(0.62, 0.16, 0.5, [0xe5583a, GRK.blue, GRK.gold, 0xff8fb0][(q + i) % 4], Math.cos(a) * R, 0.46 + i * 0.45, Math.sin(a) * R + 0.4, 0, -a + PI / 2, 0); }
  greekColInto(b, 0, 0.1, 0.4, 0.26, 0.9, { seg: 9 }); owlInto(b, 0, 1.0, 0.4, 0.9);
  for (const [i, f] of [[1, 0.2], [2, 0.5], [2, 0.82], [3, 0.35], [4, 0.66]]) { const R = 2.5 + i * 0.9, a = PI + f * PI; owlInto(b, Math.cos(a) * R, 0.4 + i * 0.45, Math.sin(a) * R + 0.4, 0.55, Math.atan2(-Math.cos(a), -Math.sin(a))); }
  for (const sx of [-1, 1]) greekColInto(b, sx * 6.6, 0, 0.9, 0.3, 3.2, { flutes: 8, seg: 8 });
};
// A snowy mountain with its head in the clouds and a golden temple on the very top, where the gods live. It stands a long way off.
const olympusInto = (b, x, z) => {
  b.cyl(4, 17, 22, 0x9aa0c0, x, WATER_Y + 10, z, 0, 0, 0, { seg: 11, grad: 0.7 }).cyl(4.2, 8, 7, 0xffffff, x, WATER_Y + 17.6, z, 0, 0, 0, { seg: 11, grad: 0.9 });
  for (let i = 0; i < 11; i++) { const a = i * 0.571; b.sph(2.6 + (i % 3) * 0.6, 0xffffff, x + Math.cos(a) * 9.5, WATER_Y + 13 + (i % 2) * 0.8, z + Math.sin(a) * 9.5, 1.3, 0.6, 1.3, { seg: 7 }); }
  b.at(x, WATER_Y + 21, z, -PI / 2, () => {
    b.box(5.4, 0.5, 4, GRK.gold, 0, 0.25, 0);
    for (let i = 0; i < 4; i++) b.cyl(0.3, 0.3, 2.6, 0xfff3a0, -2.1 + i * 1.4, 1.8, 1.5, 0, 0, 0, { seg: 6, glow: true, grad: 0.9 });
    b.box(4.2, 2.6, 2.6, GRK.gold, 0, 1.8, -0.1).box(5.6, 0.4, 4.2, GRK.gold, 0, 3.3, 0).prism(5.8, 1.3, 4.3, 0xfff3a0, 0, 3.5, 0, 0, { glow: true, grad: 0.9 });
  });
};
// A slim white column for a lamp-post, with a bronze bowl of fire hanging at each side and a wreath round the middle.
const greekLamp = () => prefab('greekLamp', () => {
  const b = new Builder(0.88), Z = 0xc8803a;
  b.box(0.56, 0.14, 0.56, GRK.marbleD, 0, 0.07, 0).box(0.44, 0.12, 0.44, GRK.blue, 0, 0.2, 0).cyl(0.17, 0.2, 0.12, 0xffffff, 0, 0.32, 0, 0, 0, 0, { seg: 10 }).cyl(0.1, 0.135, 3.0, 0xffffff, 0, 1.86, 0, 0, 0, 0, { seg: 10, grad: 0.92 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047; b.box(0.022, 2.8, 0.022, 0xd0ccc0, Math.cos(a) * 0.12, 1.86, Math.sin(a) * 0.12, 0, -a, 0); }
  for (let i = 0; i < 7; i++) { const a = i * 0.9; b.add(new THREE.IcosahedronGeometry(0.1, 0), i % 2 ? 0x8fc06a : 0x5f9a4a, Math.cos(a) * 0.14, 2.02 + (i % 2) * 0.09, Math.sin(a) * 0.14); } b.sph(0.08, GRK.gold, 0, 2.05, 0.17, 1, 1, 0.6, { seg: 6 });
  b.box(0.5, 0.1, 0.34, 0xffffff, 0, 3.54, 0); for (const sx of [-1, 1]) b.cyl(0.11, 0.11, 0.32, 0xffffff, sx * 0.2, 3.44, 0, PI / 2, 0, 0, { seg: 9 }).cyl(0.06, 0.06, 0.34, GRK.gold, sx * 0.2, 3.44, 0, PI / 2, 0, 0, { seg: 7 });
  b.box(0.36, 0.12, 0.26, GRK.blue, 0, 3.64, 0).box(1.5, 0.07, 0.1, Z, 0, 3.74, 0).cone(0.2, 0.3, 0xffffff, 0, 3.92, 0, 0, PI / 4, 0, { seg: 4 }).sph(0.08, GRK.gold, 0, 4.12, 0, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.sph(0.07, GRK.gold, sx * 0.76, 3.74, 0, 1, 1, 1, { seg: 6 }).cyl(0.012, 0.012, 0.3, Z, sx * 0.66 - 0.17, 3.56, 0, 0, 0, -0.45, { seg: 3 }).cyl(0.012, 0.012, 0.3, Z, sx * 0.66 + 0.17, 3.56, 0, 0, 0, 0.45, { seg: 3 });
    b.cyl(0.25, 0.12, 0.17, Z, sx * 0.66, 3.32, 0, 0, 0, 0, { seg: 10 }).cyl(0.265, 0.265, 0.04, GRK.gold, sx * 0.66, 3.41, 0, 0, 0, 0, { seg: 10 }).sph(0.06, GRK.gold, sx * 0.66, 3.2, 0, 1, 1, 1, { seg: 5 });
    b.cone(0.19, 0.36, 0xffa838, sx * 0.66, 3.56, 0, 0, 0, 0, { seg: 7, glow: true, grad: 0.75 }).cone(0.1, 0.2, 0xfff0a0, sx * 0.66 + 0.04, 3.5, 0.1, 0, 0, 0.1, { seg: 5, glow: true, grad: 1 });
  }
  return b.build({ cast: false });
});
// Olive sprigs along a rope, with blue and white pennants between them.
const greekSwag = () => prefab('greekSwag', () => {
  const b = new Builder(1);
  swagInto(b, 18, 0x8a9a5a, (b, i, t, y) => {
    const z = -t * 20;
    if (i % 3 !== 1) { pennant(b, y, z, 0.84, 0.6, i % 3 ? 0xffffff : 0x2f7fe0); b.box(0.03, 0.08, 0.84, i % 3 ? 0x2f7fe0 : 0xffffff, 0, y - 0.05, z); return; }
    for (let q = 0; q < 6; q++) b.sph(0.1, q % 2 ? 0x9ab878 : 0x6f9a50, 0, y - 0.1 - (q >> 1) * 0.09, z + (q % 2 ? 1 : -1) * (0.13 - (q >> 1) * 0.02), 0.35, 0.55, 1.2, { seg: 5 });
    for (const [dy, dz] of [[0.36, 0.05], [0.24, -0.03]]) b.sph(0.06, 0x5a4a8a, 0.03, y - dy, z + dz, 1, 1.2, 1, { seg: 5 });
  });
  return b.build({ material: MAT.double, receive: false });
});
// Everything that stands still in one stretch of Ancient Greece, as one model.
const greekSet = (k) => prefab('greekSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(2710 + k);
  if (k === 0) {
    gkIsleInto(b, 16, -22, 7.2, rng); b.at(16.4, -0.45, -22, -PI / 2, () => templeInto(b));
    oliveInto(b, 12.6, -0.45, -16.6, 1.0, 1); oliveInto(b, 13, -0.45, -27.6, 0.85, 2.4);
  } else if (k === 1) {
    gkIsleInto(b, -15.5, -20, 8, rng); b.at(-16, -0.45, -20, PI / 2, () => theatreInto(b));
    gkIsleInto(b, 15, -26, 5.6, rng); b.at(15, -0.45, -26, PI, () => { woodHorseInto(b); b.box(0.12, 0.74, 0.03, GRK.woodD, -0.1, 0.4, 0.26, 0.2, 0, 0); for (let i = 0; i < 6; i++) b.box(0.03, 0.02, 0.12, GRK.woodD, -0.1, 0.1 + i * 0.11, 0.33 - i * 0.022); }, 7);
    owlInto(b, 15.4, 5.05, -26, 1.1, -PI / 2); oliveInto(b, 18.6, -0.45, -23.2, 0.9, 0.7);
  } else {
    gkIsleInto(b, -14, -22, 5, rng);     // the windmill stands here (populate adds it)
    oliveInto(b, -16.6, -0.45, -24.6, 0.9, 2); for (let i = 0; i < 3; i++) amphoraInto(b, -11.4 - i * 0.7, -0.45, -19.6 + i * 0.5, 1.2 - i * 0.2, i % 2 ? GRK.black : GRK.terra, i % 2 ? GRK.terra : GRK.black);
    olympusInto(b, 48, -20);
    gkIsleInto(b, 13.5, -30, 3.6, rng); greekColInto(b, 13.5, -0.45, -30, 0.5, 5, { flutes: 10 }); greekColInto(b, 15.2, -0.45, -29, 0.5, 3, { flutes: 10 }); owlInto(b, 15.2, 2.55, -29, 0.9, -PI / 2);
  }
  // rocky islands far off, with white houses, blue domes and a cypress tree
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    if (k === 2 && sd > 0 && i === 1) continue;
    const x = sd * (34 + rng() * 10), z = -4 - i * 13 - rng() * 4, r = 8 + rng() * 5, sy = 0.5 + rng() * 0.2, top = WATER_Y - 1 + r * sy;
    b.sph(r, i % 2 ? GK_ROCK : GK_ROCK_D, x, WATER_Y - 1, z, 1.3, sy, 1, { seg: 10, grad: 0.75 });
    for (let q = 0; q < 3; q++) {
      const hx = x - sd * (0.5 + q * 2.4), hz = z + (q - 1) * 2.4, hy = top - 0.5 - q * q * 0.5;
      b.box(2.2, 2.2, 2.2, 0xffffff, hx, hy + 0.5, hz).box(0.1, 0.9, 0.5, GRK.blue, hx - sd * 1.1, hy + 0.3, hz);
      if (q % 2 === 0) b.sph(0.95, GRK.blue, hx, hy + 1.6, hz, 1, 0.85, 1, { seg: 8 });
    }
    b.cone(0.7, 3.6, 0x3a6a4a, x + sd * 2, top + 1.2, z - 2.5, 0, 0, 0, { seg: 6 });
  }
  return b.build({ cast: false, receive: false });
});
// A galley with a striped sail, a row of oars and shields, a painted eye on the bow and an owl for a captain. The bow is at -z.
const trireme = () => prefab('trireme', () => {
  const b = new Builder(0.88);
  b.sph(1, GRK.wood, 0, 0.1, 0, 1.3, 0.9, 5.0, { seg: 10 }).box(2.0, 0.12, 8.0, GRK.woodD, 0, 0.72, 0).box(2.44, 0.2, 7.0, 0xe5383b, 0, 0.5, 0);
  b.tor(0.9, 0.16, GRK.wood, 0, 1.3, 4.5, 0, PI / 2, 0, { arc: PI * 1.2, seg: 10, tseg: 5 }).cone(0.42, 1.8, GRK.gold, 0, 0.1, -5.5, -PI / 2, 0, 0, { seg: 6 });
  for (const sx of [-1, 1]) {
    b.sph(0.34, 0xffffff, sx * 0.86, 0.5, -3.8, 0.3, 1, 1.3, { seg: 7 }).sph(0.16, GRK.blueD, sx * 0.93, 0.5, -3.86, 0.3, 1, 1, { seg: 6 });
    for (let i = 0; i < 6; i++) b.cyl(0.035, 0.035, 2.4, 0xe8d8a0, sx * 1.95, 0.0, -2.4 + i * 1.0, 0, 0, sx * 1.0, { seg: 4 }).sph(0.12, 0xe8d8a0, sx * 2.9, -0.62, -2.4 + i * 1.0, 0.6, 1.6, 1, { seg: 4 });
    for (let i = 0; i < 5; i++) b.cyl(0.3, 0.3, 0.06, [GRK.blue, GRK.gold, 0xffffff][i % 3], sx * 1.2, 0.86, -1.9 + i * 1.0, 0, 0, PI / 2, { seg: 8 });
  }
  b.cyl(0.1, 0.13, 5.6, GRK.woodD, 0, 3.5, -0.3, 0, 0, 0, { seg: 6 }).cyl(0.06, 0.06, 4.6, GRK.woodD, 0, 5.8, -0.3, 0, 0, PI / 2, { seg: 5 });
  for (let i = 0; i < 5; i++) b.box(0.86, 3.4, 0.08, i % 2 ? GRK.blue : 0xffffff, -1.72 + i * 0.86, 4.0, -0.4 - (1 - Math.abs(i - 2) / 2.5) * 0.35, 0, (i - 2) * 0.12, 0);
  owlInto(b, 0, 0.78, 3.1, 0.9);
  return b.build({ cast: false, receive: false });
});
// An island windmill: a round white tower, a thatched cap and a wheel of small white sails (the part named 'whirl'). It faces +z.
const windmill = () => prefab('windmill', () => {
  const g = new THREE.Group(), b = new Builder(0.88);
b.cyl(1.7, 2.05, 5.0, 0xffffff, 0, 2.5, 0, 0, 0, 0, { seg: 14, grad: 0.88 }).cyl(2.12, 2.16, 0.5, GRK.blue, 0, 0.3, 0, 0, 0, 0, { seg: 14 }).cyl(1.8, 1.8, 0.2, GRK.blue, 0, 4.95, 0, 0, 0, 0, { seg: 14 }).cone(2.2, 1.0, 0xc8a060, 0, 5.5, 0, 0, 0, 0, { seg: 13 }).cone(1.5, 1.3, 0xe0bc78, 0, 6.05, 0, 0, 0, 0, { seg: 12 }).sph(0.2, GRK.gold, 0, 6.8, 0, 1, 1, 1, { seg: 6 });
  b.box(1.2, 1.9, 0.1, 0xffe0a0, 0, 0.95, 1.99).box(0.9, 1.7, 0.16, GRK.blue, 0, 0.85, 2.0).sph(0.07, GRK.gold, 0.28, 0.9, 2.1, 1, 1, 1, { seg: 5 }).box(0.8, 0.9, 0.1, 0xffffff, 0, 3.2, 1.84).box(0.6, 0.7, 0.14, GRK.blue, 0, 3.2, 1.86);
  // a pink climber up one side of the door, a wall and a donkey-sized step
  for (let i = 0; i < 14; i++) b.add(new THREE.IcosahedronGeometry(0.3 - i * 0.009, 0), i % 3 ? 0xe04a9a : 0x5f9a4a, 0.95 + Math.sin(i * 1.7) * 0.24 - i * 0.03, 0.3 + i * 0.22, 1.82 - i * 0.012);
  b.box(1.6, 0.2, 0.7, GRK.marbleD, 0, 0.1, 2.4); for (const sx of [-1, 1]) amphoraInto(b, sx * 1.1, 0, 2.5, 0.9, sx > 0 ? GRK.blue : GRK.terra, 0xffffff);
  b.cyl(0.12, 0.12, 1.0, GRK.woodD, 0, 4.7, 2.0, PI / 2, 0, 0, { seg: 6 });
  g.add(b.build({ cast: true, receive: false }));
  const w = new Builder(0.9);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; w.cyl(0.04, 0.04, 2.9, GRK.woodD, Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0, 0, 0, a - PI / 2, { seg: 4 }); w.at(0, 0, 0, 0, () => w.box(1.6, 0.95, 0.03, i % 2 ? GRK.blue : 0xffffff, Math.cos(a + 0.2) * 1.9, Math.sin(a + 0.2) * 1.9, 0.02, 0, 0, a + 0.2)); }
  w.tor(2.85, 0.03, GRK.woodD, 0, 0, 0, 0, 0, 0, { seg: 16, tseg: 3 }).sph(0.2, GRK.gold, 0, 0, 0.05, 1, 1, 1, { seg: 6 });
  const m = w.build({ cast: true, receive: false }); m.name = 'whirl'; m.position.set(0, 4.7, 2.5); g.add(m);
  return g;
});
// A dolphin who keeps leaping out of the sea (the part named 'leap'); it faces +x.
const dolphinLeap = () => prefab('dolphinLeap', () => {
  const g = new THREE.Group(), b = new Builder(0.6);
  b.sph(0.5, 0x6f9fd0, 0, 0, 0, 2.2, 0.9, 0.85, { seg: 10 }).sph(0.4, 0xeaf4ff, 0.1, -0.12, 0, 2.0, 0.7, 0.75, { seg: 8 }).sph(0.2, 0x6f9fd0, 1.15, -0.02, 0, 1.6, 0.6, 0.7, { seg: 7 });
  b.cone(0.22, 0.5, 0x5a8ac0, -0.1, 0.52, 0, 0, 0, 0.5, { seg: 5 }).cone(0.2, 0.5, 0x5a8ac0, -1.05, 0.0, 0, 0, 0, 1.2, { seg: 5 });
  for (const sz of [-1, 1]) b.sph(0.26, 0x5a8ac0, -1.3, 0.05, sz * 0.26, 1.2, 0.25, 0.8, { seg: 5 }).sph(0.05, 0x1b1f24, 0.78, 0.1, sz * 0.3, 1, 1, 0.5, { seg: 5 }).sph(0.2, 0x5a8ac0, 0.3, -0.3, sz * 0.36, 1.2, 0.25, 0.6, { seg: 5 });
  const m = b.build({ cast: false, receive: false }); m.name = 'leap'; g.add(m);
  return g;
});
// The way in: tall columns holding up a blue and gold band and a pointed roof with an owl in it.
const greekGate = () => prefab('greekGate', () => {
  const b = new Builder(0.88);
  for (const sx of [-1, 1]) { b.box(1.6, 0.4, 1.6, GRK.marbleD, sx * 5.4, 0.2, 0); greekColInto(b, sx * 5.4, 0.4, 0, 0.46, 6.2, { flutes: 10 }); }
  b.box(12.4, 0.7, 1.3, GRK.marble, 0, 6.95, 0);
  for (let i = 0; i < 21; i++) b.box(0.4, 0.44, 0.06, i % 2 ? GRK.gold : GRK.blue, -5.6 + i * 0.56, 6.95, 0.66);
  b.prism(12.8, 1.9, 1.4, GRK.marble, 0, 7.3, 0, 0).prism(10.6, 1.4, 0.1, GRK.blue, 0, 7.42, 0.7, 0);
  owlInto(b, 0, 7.5, 0.72, 0.9);
  for (const sx of [-1, 0, 1]) b.sph(0.26, GRK.gold, sx * 6.5, sx ? 7.5 : 9.35, 0, 1, 1.4, 1, { seg: 6 });
  return b.build({ cast: true, receive: false });
});

// ---------- Ancient Time ----------
const AT_GRASS = 0x7ab85a, AT_GRASS_L = 0x94cc6a, AT_GRASS_D = 0x5f9a48;
// A tall tree from long ago: a bare trunk with tiers of dark branches.
const oldPineInto = (b, x, y, z, s) => {
  b.cyl(0.18 * s, 0.3 * s, 4 * s, DINO.bark, x, y + 2 * s, z, 0, 0, 0, { seg: 6 });
  for (let i = 0; i < 4; i++) b.cone((1.5 - i * 0.3) * s, 1.0 * s, i % 2 ? DINO.fernD : 0x2a6a3a, x, y + (2.6 + i * 0.8) * s, z, 0, i, 0, { seg: 7 });
};
// The ground on both sides of the boards: grass edged with logs, ferns, cycads, old pines and boulders, with hills beyond. clear(x, z)
// is true where something bigger is going to stand.
const dinoGroundInto = (b, rng, clear) => {
  for (const sd of [-1, 1]) {
    const X = (x) => sd * x, box = (x0, x1, y, h, c) => b.box(x1 - x0, h, CHUNK, c, X((x0 + x1) / 2), y - h / 2, -CHUNK / 2, 0, 0, 0, { grad: 1 });
    box(DECK_HALF, DECK_HALF + 46, 0, 3.6, AT_GRASS);
    for (let i = 0; i < 10; i++) b.cyl(0.2, 0.2, 3.9, i % 2 ? DINO.bark : 0x9a7650, X(DECK_HALF + 0.18), 0.04, -2 - i * 4, PI / 2, 0, 0, { seg: 7 }).cyl(0.15, 0.15, 0.04, 0xe8c898, X(DECK_HALF + 0.18), 0.04, -0.03 - i * 4, PI / 2, 0, 0, { seg: 7 });
    // a bare earth trail beside the boards, with somebody very big's footprints going along it
    for (let i = 0; i < 14; i++) b.cyl(1, 1, 0.05, i % 2 ? 0xc89a68 : 0xc09260, X(6.95 + Math.sin(i * 1.7) * 0.22), 0.022 + (i % 2) * 0.008, -1.4 - i * 2.86, 0, 0, 0, { seg: 5 }).add(new THREE.CircleGeometry(1, 11), i % 2 ? 0xd8ac78 : 0xd0a470, X(6.95 + Math.sin(i * 1.7) * 0.22), 0.06 + (i % 2) * 0.008, -1.4 - i * 2.86, -PI / 2, 0, 0, 1.25, 1.75, 1);
    for (let i = 0; i < 9; i++) { const x = X(6.95 + (i % 2 ? 0.42 : -0.42)), z = -2.4 - i * 4.4; b.cyl(0.42, 0.42, 0.03, 0x8a6240, x, 0.085, z, 0, 0, 0, { seg: 9 }); for (let q = -1; q <= 1; q++) b.cyl(0.15, 0.15, 0.03, 0x8a6240, x + q * 0.27, 0.085, z - 0.46 + Math.abs(q) * 0.09, 0, 0, 0, { seg: 6 }); }
    // moss, and pools of light and shade on the grass
    for (let i = 0; i < 11; i++) b.sph(1, [AT_GRASS_L, AT_GRASS_D, 0xb0d070, 0x4f8a48][i % 4], X(DECK_HALF + 4.6 + rng() * 24), -0.04, -rng() * CHUNK, 1.4 + rng() * 2.4, 0.08, 1 + rng() * 2, { seg: 8 });
    // between the logs and the trail: ferns, toadstools, pebbles and big pink flowers
    for (let i = 0; i < 20; i++) {
      const x = X(5.25 + rng() * 0.35), z = -1 - i * 2, t = i % 5;
      if (t === 0 || t === 3) fernInto(b, x, 0, z, 0.62 + rng() * 0.25, 7);
      else if (t === 1) for (let q = 0; q < 3; q++) b.cyl(0.05, 0.07, 0.26 - q * 0.05, 0xfff3d6, x + (q - 1) * 0.24, 0.12, z + (q % 2) * 0.2, 0, 0, 0, { seg: 5 }).sph(0.17 - q * 0.025, [0xe5583a, 0xf0a030, 0xe5583a][q], x + (q - 1) * 0.24, 0.26 - q * 0.05, z + (q % 2) * 0.2, 1, 0.65, 1, { seg: 7 });
      else if (t === 2) for (let q = 0; q < 4; q++) b.add(new THREE.DodecahedronGeometry(0.16 + (q % 3) * 0.06), q % 2 ? DINO.rock : 0xc8bcae, x + (q - 1.5) * 0.24, 0.07, z + (q % 2) * 0.24, q, q, 0, 1.2, 0.7, 1);
      else { for (let q = 0; q < 6; q++) { const a = q * 1.047; b.cone(0.15, 0.42, q % 2 ? 0xff8fb8 : 0xffb8d4, x + Math.cos(a) * 0.17, 0.3, z + Math.sin(a) * 0.17, Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8, { seg: 4 }); } b.sph(0.1, DINO.yellow, x, 0.3, z, 1, 1, 1, { seg: 5 }); }
    }
    // the far side of the trail: tall horsetails in clumps, and the odd puddle
    for (let i = 0; i < 4; i++) { const x = X(8.7 + rng() * 0.7), z = -3 - i * 9.6 - rng() * 2; if (clear(x, z)) continue; for (let q = 0; q < 4; q++) { const h = 1.0 + (q % 3) * 0.4, px = x + (q - 1.5) * 0.26, pz = z + (q % 2) * 0.34; b.cyl(0.05, 0.07, h, 0x8fc858, px, h / 2, pz, 0, 0, 0, { seg: 5 }); for (let w = 1; w < 3; w++) b.cone(0.2, 0.24, w % 2 ? 0x5fa84a : 0x7fc05a, px, h * w / 3 + 0.1, pz, 0, w, 0, { seg: 5 }); b.cone(0.07, 0.24, DINO.orange, px, h + 0.1, pz, 0, 0, 0, { seg: 5 }); } }
    b.cyl(1.5, 1.5, 0.05, 0xb08a5c, X(10.6), 0.03, -31, 0, 0, 0, { seg: 13 }).cyl(1.25, 1.25, 0.06, 0x6fc8e8, X(10.6), 0.04, -31, 0, 0, 0, { seg: 13 });
    for (let i = 0; i < 14; i++) {
      const x = sd * (DECK_HALF + 5.2 + rng() * 21), z = -rng() * CHUNK, t = rng(), s = rng();
      if (clear(x, z)) continue;
      if (Math.abs(x) < 11 || t < 0.3) { fernInto(b, x, 0, z, 0.9 + s * 0.8, 8); }
      else if (t < 0.6) cycadInto(b, x, 0, z, 0.9 + s * 0.6);
      else if (t < 0.88) oldPineInto(b, x, 0, z, 1 + s * 0.5);
      else { b.add(new THREE.DodecahedronGeometry(1), i % 2 ? DINO.rock : 0xb8aca0, x, 0.25, z, s, s * 5, 0, 1.1 + s * 0.5, 0.8 + s * 0.4, 1).sph(0.8, 0x7fb050, x, 0.95 + s * 0.3, z, 1, 0.24, 0.9, { seg: 7 }); }
    }
    for (let i = 0; i < 2; i++) b.sph(15 + rng() * 5, i % 2 ? AT_GRASS_D : 0x6aa850, sd * (56 + rng() * 8), -2, -8 - i * 20 - rng() * 6, 1.2, 0.4 + rng() * 0.15, 1, { seg: 10, grad: 0.75 });
  }
};
const near = (x, z, cx, cz, r) => (x - cx) ** 2 + (z - cz) ** 2 < r * r;
const DINO_CLEAR = [(x, z) => near(x, z, 12, -20, 8) || near(x, z, -14, -20, 9), (x, z) => near(x, z, -13, -19, 8) || near(x, z, 11, -10, 4) || x > 26, (x, z) => near(x, z, 15, -22, 7) || near(x, z, -13, -20, 6)];
// (the ground casts no shadow, so it is a model of its own)
const dinoGround = (k) => prefab('dinoGround' + k, () => { const b = new Builder(0.86); dinoGroundInto(b, makeRng(2820 + k), DINO_CLEAR[k]); return b.build({ cast: false, receive: true }); });
// The lamp-posts: a tree trunk with a big bone tied across the top, and a basket of fire hanging from each end of it.
const boneLamp = () => prefab('boneLamp', () => {
  const b = new Builder(0.86), T = 0x9a6e48, D = 0x7a5236;
  b.cyl(0.2, 0.3, 0.5, D, 0, 0.25, 0, 0, 0, 0, { seg: 9 }).cyl(0.13, 0.19, 1.8, T, 0.02, 1.3, 0, 0, 0, -0.04, { seg: 9 }).cyl(0.11, 0.135, 1.6, T, 0.02, 2.92, 0, 0, 0, 0.05, { seg: 9 });
  for (let i = 0; i < 5; i++) b.add(new THREE.DodecahedronGeometry(0.17), i % 2 ? DINO.rock : 0xc8bcae, Math.cos(i * 1.257) * 0.3, 0.1, Math.sin(i * 1.257) * 0.3, i, i, 0, 1, 0.8, 1);
  b.cyl(0.05, 0.07, 0.34, T, 0.2, 2.2, 0, 0, 0, -0.9, { seg: 6 }).sph(0.13, DINO.fern, 0.36, 2.34, 0, 1.4, 0.6, 1, { seg: 6 });
  for (const y of [1.5, 1.6, 3.5, 3.6]) b.tor(y > 3 ? 0.14 : 0.165, 0.03, 0xe8d0a0, 0.01, y, 0, PI / 2, 0, 0, { seg: 9, tseg: 4 });
  // handprints up the trunk
  for (const [y, c] of [[1.95, 0xd8482e], [2.6, 0xf0a030]]) { b.sph(0.065, c, 0.01, y, 0.13, 1, 1.1, 0.4, { seg: 5 }); for (let f = 0; f < 4; f++) b.box(0.022, 0.09, 0.03, c, -0.045 + f * 0.036, y + 0.1, 0.13, 0, 0, (1.5 - f) * 0.16); }
  b.cyl(0.065, 0.065, 1.36, DINO.bone, 0, 3.8, 0.02, 0, 0, PI / 2, { seg: 8 }); for (const sx of [-1, 1]) for (const d of [-1, 1]) b.sph(0.105, DINO.bone, sx * 0.72, 3.8 + d * 0.075, 0.02, 1, 1, 1, { seg: 7 });
  for (let i = 0; i < 5; i++) b.cone(0.08, 0.44, i % 2 ? DINO.fern : 0x8fd058, (i - 2) * 0.07, 4.02, 0, 0, 0, (2 - i) * 0.4, { seg: 4 });
  for (const sx of [-1, 1]) {
    b.cyl(0.014, 0.014, 0.24, 0xe8d0a0, sx * 0.64 - 0.09, 3.64, 0.02, 0, 0, -0.5, { seg: 3 }).cyl(0.014, 0.014, 0.24, 0xe8d0a0, sx * 0.64 + 0.09, 3.64, 0.02, 0, 0, 0.5, { seg: 3 });
    b.cyl(0.22, 0.13, 0.2, D, sx * 0.64, 3.24, 0.02, 0, 0, 0, { seg: 9 }).tor(0.22, 0.035, 0xc89a60, sx * 0.64, 3.35, 0.02, PI / 2, 0, 0, { seg: 9, tseg: 4 });
    b.cone(0.18, 0.42, 0xff9030, sx * 0.64, 3.54, 0.02, 0, 0, 0, { seg: 7, glow: true, grad: 0.75 }).cone(0.1, 0.24, 0xffe680, sx * 0.64 + 0.04, 3.48, 0.1, 0, 0, 0.1, { seg: 5, glow: true, grad: 1 });
  }
  return b.build({ cast: false });
});
// A creeper with leaves on it, hung with big blunt teeth, bones and painted stones.
const boneSwag = () => prefab('boneSwag', () => {
  const b = new Builder(1);
  swagInto(b, 20, 0x6a9a4a, (b, i, t, y) => {
    const z = -t * 20, k = i % 4;
    if (k === 0) for (let q = 0; q < 3; q++) b.sph(0.17, q % 2 ? 0x8fd058 : DINO.fern, 0, y - 0.12 - q * 0.02, z + (q - 1) * 0.2, 0.3, 1.2, 0.55, { seg: 6 });
    else if (k === 1) for (let q = 0; q < 3; q++) b.cone(0.11, 0.38 - (q % 2 ? 0 : 0.1), DINO.bone, 0, y - 0.18 + (q % 2 ? 0 : 0.04), z + (q - 1) * 0.24, PI, 0, 0, { seg: 5 });
    else if (k === 2) { b.cyl(0.045, 0.045, 0.36, 0xfffaf0, 0, y - 0.32, z, 0, 0, 0, { seg: 6 }); for (const e of [-1, 1]) for (const d of [-1, 1]) b.sph(0.066, 0xfffaf0, 0, y - 0.32 + e * 0.19, z + d * 0.05, 1, 1, 1, { seg: 5 }); }
    else b.cyl(0.015, 0.015, 0.16, 0x6a9a4a, 0, y - 0.08, z, 0, 0, 0, { seg: 3 }).cyl(0.21, 0.21, 0.07, [0xe5703a, 0x4fb8a8, 0xf0b040][(i >> 2) % 3], 0, y - 0.35, z, 0, 0, PI / 2, { seg: 9 }).tor(0.1, 0.026, 0xfff3d6, 0.0, y - 0.35, z, 0, PI / 2, 0, { seg: 8, tseg: 3 });
  }, 0.035);
  return b.build({ material: MAT.double, receive: false });
});
// A volcano a long way off, puffing gently, with warm streams running down it. sd is the side of the boards it stands on.
const volcanoInto = (b, x, z, sd) => {
  b.cyl(4, 16, 18, 0x8a6a58, x, 7, z, 0, 0, 0, { seg: 11, grad: 0.7 }).cyl(3.6, 4.1, 0.5, DINO.lava, x, 16.1, z, 0, 0, 0, { seg: 11, glow: true, grad: 1 });
  b.cyl(0.5, 0.8, 9, DINO.lava, x - sd * 6.7, 12.2, z, 0, 0, -sd * 0.588, { seg: 5, glow: true, grad: 0.9 });
  for (const dz of [-1, 1]) b.cyl(0.4, 0.6, 6, DINO.lava, x - sd * 1.5, 13.5, z + dz * 5.5, dz * -0.588, 0, -sd * 0.15, { seg: 5, glow: true, grad: 0.9 });
  for (let i = 0; i < 5; i++) b.sph(1.6 + i * 0.5, i % 2 ? 0xffffff : 0xe8e0d8, x + sd * i * 1.2, 18 + i * 2.2, z - i * 0.8, 1.2, 0.9, 1.2, { seg: 7 });
};
// A cave in a rocky mound with a warm light inside, handprints round the door and the family outside. It faces +z.
const caveInto = (b) => {
  b.sph(5, DINO.rock, 0, 0, 0, 1.25, 0.85, 1, { seg: 10, grad: 0.8 }).sph(3, DINO.rockD, -4.4, 0, 1.2, 1, 0.8, 1, { seg: 8 }).sph(2.2, DINO.rock, 4.6, 0, 1.6, 1, 0.8, 1, { seg: 7 });
  b.sph(2.0, 0x3a302a, 0, 0.4, 4.0, 1, 1.15, 0.6, { seg: 9 }).sph(1.3, 0xffb060, 0, 0.7, 4.75, 1, 1, 0.34, { seg: 8, glow: true, grad: 0.8 });
  const surf = (px, py) => 5 * Math.sqrt(Math.max(0.05, 1 - (px / 6.25) ** 2 - (py / 4.25) ** 2)) + 0.03;
  [[-2.7, 1.9, 0xc8503a], [-2.2, 2.9, 0xe8a040], [2.6, 2.2, 0xe8a040], [2.9, 1.2, 0xc8503a], [1.2, 3.2, 0xfff3d6], [-0.8, 3.3, 0xc8503a]].forEach(([px, py, c]) => { const z = surf(px, py); b.sph(0.2, c, px, py, z, 1, 1.1, 0.25, { seg: 5 }); for (let f = 0; f < 4; f++) b.sph(0.05, c, px - 0.15 + f * 0.1, py + 0.3, z - 0.03, 1, 2.4, 0.5, { seg: 4 }); });
  caveKidInto(b, -2.6, 0, 5.6, 1.5, { wave: true, ry: 0.2 }); caveKidInto(b, 2.5, 0, 5.9, 1.25, { hair: 0xc85a2a, ry: -0.3 }); caveKidInto(b, 3.4, 0, 5.4, 1.7, { hair: 0x2a2420, fur: 0xa86a3a, wave: true, ry: -0.2 });
  // supper on the go, and a rack of fish drying
  for (let i = 0; i < 8; i++) b.sph(0.22, i % 2 ? DINO.rock : DINO.rockD, Math.cos(i * 0.785) * 0.8, 0.1, 7 + Math.sin(i * 0.785) * 0.8, 1, 0.8, 1, { seg: 5 });
  b.sph(0.6, DINO.rockD, 0, 0.7, 7, 1, 0.8, 1, { seg: 9 }).cyl(0.5, 0.5, 0.05, 0x8fd058, 0, 1.1, 7, 0, 0, 0, { seg: 9 });
  for (let i = 0; i < 4; i++) b.sph(0.12, DINO.lava, Math.cos(i * 1.57) * 0.4, 0.14, 7 + Math.sin(i * 1.57) * 0.4, 1, 0.7, 1, { seg: 4, glow: true, grad: 1 });
  for (const sx of [-1, 1]) b.cyl(0.07, 0.09, 2.2, DINO.bark, -5.2 + sx * 1.2, 1.1, 5, 0, 0, 0, { seg: 5 });
  b.cyl(0.05, 0.05, 2.8, DINO.bark, -5.2, 2.1, 5, 0, 0, PI / 2, { seg: 5 });
  for (let i = 0; i < 3; i++) b.sph(0.3, 0x8fc8e0, -6 + i * 0.8, 1.6, 5, 0.5, 1.3, 0.2, { seg: 6 }).cone(0.2, 0.3, 0x8fc8e0, -6 + i * 0.8, 1.1, 5, 0, 0, 0, { seg: 3 });
};
// A woolly mammoth with curly tusks, facing +x: about 4.5 high.
const mammothInto = (b) => {
  const F = 0x9a6a3a, FD = 0x7a4f2a, IV = 0xfff3d6;
  b.sph(1.6, F, 0, 2.3, 0, 1.3, 1.0, 1.0, { seg: 10 }).sph(1.1, F, 1.9, 3.0, 0, 1, 1.1, 0.95, { seg: 9 }).sph(0.6, FD, 1.8, 4.05, 0, 1.1, 0.7, 0.9, { seg: 7 });
  for (const sx of [-1.0, 1.0]) for (const sz of [-0.8, 0.8]) b.cyl(0.42, 0.48, 1.6, FD, sx, 0.8, sz, 0, 0, 0, { seg: 8 }).sph(0.5, F, sx, 0.14, sz, 1, 0.3, 1, { seg: 6 });
  for (let i = 0; i < 9; i++) for (const sz of [-1, 1]) b.cone(0.4, 0.9, FD, -1.6 + i * 0.4, 1.35, sz * 1.25, PI, 0, 0, { seg: 4 });
  for (let i = 0; i < 9; i++) b.sph(0.36 - i * 0.026, F, 2.8 + Math.sin(i * 0.42) * 0.55, 2.7 - i * 0.3 + (i > 6 ? (i - 6) * 0.36 : 0), 0, 1, 1, 1, { seg: 6 });
  for (const sz of [-1, 1]) {
    b.tor(1.0, 0.13, IV, 3.2, 2.7, sz * 0.7, 0, sz * -0.35, -2.9, { arc: 2.5, seg: 10, tseg: 5 });
    b.sph(0.55, FD, 1.5, 3.2, sz * 1.0, 0.5, 1, 0.3, { seg: 7 }).sph(0.13, 0xffffff, 2.6, 3.35, sz * 0.72, 1, 1.1, 0.7, { seg: 6 }).sph(0.07, DINO.eye, 2.66, 3.35, sz * 0.8, 1, 1.1, 0.6, { seg: 5 }).sph(0.12, DINO.cheek, 2.75, 2.95, sz * 0.62, 1, 0.7, 0.5, { seg: 5 });
  }
  b.cyl(0.06, 0.04, 1.2, FD, -2.1, 1.9, 0, 0, 0, -0.3, { seg: 4 }).sph(0.14, FD, -2.3, 1.3, 0, 1, 1.4, 1, { seg: 5 });
};
// Everything that stands still in one stretch of Ancient Time, as one model.
const dinoSet = (k) => prefab('dinoSet' + k, () => {
  const b = new Builder(0.86);
  if (k === 0) {
    b.at(-15, 0, -21, PI / 2, () => caveInto(b));
    cycadInto(b, 18.5, 0, -15, 1.6); oldPineInto(b, 20, 0, -26, 1.6);
  } else if (k === 1) {
    volcanoInto(b, 46, -20, 1);
    // a water hole, and the three-horn family having a drink
    b.cyl(4.6, 4.6, 0.08, 0x5ab8e0, -12, 0.03, -17, 0, 0, 0, { seg: 14 });
    for (let i = 0; i < 12; i++) { const a = i * 0.524; b.sph(0.4 + (i % 3) * 0.15, i % 2 ? DINO.rock : DINO.rockD, -12 + Math.cos(a) * 4.7, 0.1, -17 + Math.sin(a) * 4.7, 1, 0.6, 1, { seg: 5 }); }
    for (let i = 0; i < 4; i++) b.cyl(0.5, 0.5, 0.03, 0x4f9a48, -12 + Math.cos(i * 1.9) * 2.4, 0.09, -17 + Math.sin(i * 1.9) * 2.2, 0, 0, 0, { seg: 7 });
    trikeInto(b, -16.5, 0, -22.5, 2.5, DINO.teal, 0.35); trikeInto(b, -15.5, 0, -12.6, 1.1, DINO.purple, -0.5); trikeInto(b, -9.6, 0, -23.4, 0.9, DINO.green, 0.9);
    // a nest on a mound
    b.sph(2.6, AT_GRASS_D, 11, -0.2, -10, 1, 0.4, 1, { seg: 8 }).tor(1.3, 0.36, DINO.bark, 11, 0.9, -10, PI / 2, 0, 0, { seg: 10, tseg: 5 });
    for (let i = 0; i < 3; i++) { const ex = 11 + Math.cos(i * 2.1) * 0.6, ez = -10 + Math.sin(i * 2.1) * 0.6; b.sph(0.5, 0xfff3d6, ex, 1.5, ez, 1, 1.3, 1, { seg: 8 }); for (let q = 0; q < 4; q++) b.sph(0.11, [DINO.teal, DINO.purple, DINO.orange][i], ex + Math.cos(q * 1.6 + i) * 0.44, 1.5 + (q % 2) * 0.3 - 0.1, ez + Math.sin(q * 1.6 + i) * 0.44, 1, 1, 1, { seg: 4 }); }
  } else {
    b.at(-13.5, 0, -20, 0.4, () => mammothInto(b), 1.15);
    // the trees the tyrannosaur is hiding behind (populate adds it)
    oldPineInto(b, 11.4, 0, -18.6, 1.3); cycadInto(b, 11, 0, -24.5, 1.5); oldPineInto(b, 12.6, 0, -27, 1.1);
  }
  return b.build({ cast: false, receive: true });
});
// A very big long-neck who leans over for a look as you go by (the part named 'neck' sways). It faces +x.
const bigLongNeck = () => prefab('bigLongNeck', () => {
  const g = new THREE.Group(), b = new Builder(0.88), S = 3.2;
  longNeckInto(b, 0, 0, 0, S, { neck: false }); g.add(b.build({ cast: true, receive: false }));
  const n = new Builder(0.88); n.at(0, 0, 0, 0, () => { dinoNeckInto(n); n.sph(0.2, DINO.fern, 1.6, 1.86, 0, 1.3, 0.3, 1, { seg: 5 }).sph(0.16, DINO.fernD, 1.66, 1.8, 0.1, 1.3, 0.3, 1, { seg: 5 }); }, S);
  const m = n.build({ cast: true, receive: false }); m.name = 'neck'; m.position.set(0.85 * S, 1.35 * S, 0); g.add(m);
  return g;
});
// A tyrannosaur as tall as the trees, who only wants to say hello.
const bigRex = () => prefab('bigRex', () => { const b = new Builder(0.88); rexInto(b, 0, 0, 0, 4.0); return b.build({ cast: true, receive: false }); });
// Three pterosaurs gliding round and round (the part named 'spin' turns).
const pteroRing = () => prefab('pteroRing', () => {
  const g = new THREE.Group(), b = new Builder(0.9);
  for (let i = 0; i < 3; i++) b.at(Math.cos(i * 2.094) * (7 + i), i * 1.2, Math.sin(i * 2.094) * (7 + i), -i * 2.094, () => {
    b.sph(0.4, DINO.orange, 0, 0, 0, 0.8, 0.7, 1.4, { seg: 7 }).sph(0.26, DINO.orange, 0, 0.2, 0.7, 0.9, 0.9, 1.1, { seg: 6 }).cone(0.1, 0.8, DINO.yellow, 0, 0.14, 1.3, PI / 2, 0, 0, { seg: 4 }).cone(0.1, 0.6, DINO.purple, 0, 0.44, 0.34, -1.1, 0, 0, { seg: 4 });
    for (const sx of [-1, 1]) b.sph(1, i % 2 ? 0xffb878 : DINO.orange, sx * 1.1, 0.05, 0, 1.2, 0.05, 0.6, { seg: 6 }).sph(0.6, 0xffb878, sx * 2.2, 0.1, -0.3, 1.1, 0.05, 0.5, { seg: 5 });
  }, 1.1);
  const m = b.build({ cast: false, receive: false }); m.name = 'spin'; g.add(m);
  return g;
});
// Two standing stones with a third laid across the top, painted with a sun, a spiral and handprints.
const stoneGate = () => prefab('stoneGate', () => {
  const b = new Builder(0.9);
  for (const sx of [-1, 1]) b.box(1.7, 6.9, 1.5, sx > 0 ? DINO.rock : 0xa89c94, sx * 5.7, 3.45, 0, 0, 0, sx * 0.03, { grad: 0.82 }).sph(1.1, DINO.rockD, sx * 5.9, 0.2, 0.3, 1.2, 0.5, 1, { seg: 6 });
  b.box(14.2, 1.4, 1.7, 0xb8a890, 0, 7.5, 0, 0, 0, 0.015, { grad: 0.9 });
  const R = 0xc8503a, O = 0xe8a040, z = 0.87;
  b.cyl(0.4, 0.4, 0.04, O, 0, 7.5, z, PI / 2, 0, 0, { seg: 9 });
  for (let i = 0; i < 8; i++) b.box(0.08, 0.26, 0.04, O, Math.cos(i * 0.785) * 0.62, 7.5 + Math.sin(i * 0.785) * 0.52, z, 0, 0, i * 0.785 - PI / 2);
  for (const sx of [-1, 1]) {
    b.tor(0.36, 0.05, R, sx * 3.2, 7.5, z, 0, 0, 0, { seg: 9, tseg: 3 }).tor(0.18, 0.045, R, sx * 3.16, 7.5, z, 0, 0, 0, { seg: 7, tseg: 3 });
    for (let q = 0; q < 2; q++) { const hx = sx * 5.7 + (q ? 0.3 : -0.3), hy = 3.2 + q * 1.4; b.sph(0.2, q ? O : R, hx, hy, 0.78, 1, 1.1, 0.1, { seg: 5 }); for (let f = 0; f < 4; f++) b.box(0.06, 0.24, 0.03, q ? O : R, hx - 0.15 + f * 0.1, hy + 0.3, 0.78, 0, 0, (1.5 - f) * 0.15); }
    fernInto(b, sx * 4.6, 8.2, 0, 0.8, 6); b.sph(0.6, AT_GRASS_D, sx * 2.2, 8.2, 0.1, 1.6, 0.3, 1, { seg: 6 });
    for (let i = 0; i < 3; i++) b.cone(0.1, 1.0 + i * 0.4, DINO.fern, sx * (6.2 - i * 0.5), 6.4 - i * 0.2, 0.8, PI, 0, 0, { seg: 4 });
  }
  return b.build({ cast: true, receive: false });
});

// ---------- Ancient Egypt ----------
const EG_SAND = 0xf0d498, EG_SAND_D = 0xdcb878, EG_REED = 0x8fc85a;
// A clump of papyrus: thin stems with a feathery tuft on top of each.
const papyrusInto = (b, x, y, z, s = 1, n = 4) => {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, lean = 0.12 + (i % 3) * 0.08, h = (1.6 + (i % 3) * 0.5) * s, bx = x + Math.cos(a) * 0.2 * s, bz = z + Math.sin(a) * 0.2 * s, ox = Math.cos(a) * Math.sin(lean) * h, oz = Math.sin(a) * Math.sin(lean) * h;
    b.cyl(0.03 * s, 0.04 * s, h, EGY.palmD, bx + ox / 2, y + h / 2, bz + oz / 2, Math.sin(a) * lean, 0, -Math.cos(a) * lean, { seg: 4 }).sph(0.22 * s, i % 2 ? EG_REED : 0xb8d86a, bx + ox, y + h, bz + oz, 1, 0.5, 1, { seg: 6 });
  }
};
// A sandy island in the river, with papyrus growing round its edge.
const egIsleInto = (b, x, z, r, rng, reeds = 5) => {
  const y0 = WATER_Y - 1.2, y = -0.5;
  // red-gold banks in steps, a rim of green where the water is, and a sandy top with ripples in it
  b.cyl(r * 1.0, r * 1.05, 0.6, 0xf2d08c, x, y - 0.3, z, 0, 0, 0, { seg: 14, grad: 0.88 }).cyl(r * 1.07, r * 1.14, 0.8, 0xd89a5c, x, y - 0.98, z, 0, 0.2, 0, { seg: 13, grad: 0.88 }).cyl(r * 1.17, r * 1.27, y - 1.35 - y0, 0xb8784a, x, (y - 1.35 + y0) / 2, z, 0, 0.5, 0, { seg: 12, grad: 0.85 });
  b.cyl(r * 0.99, r * 1.02, 0.2, 0xfbe3ac, x, y, z, 0, 0, 0, { seg: 14, grad: 1 }).cyl(r * 1.24, r * 1.28, 0.16, 0x86c050, x, WATER_Y + 0.06, z, 0, 0, 0, { seg: 14 });
  for (let i = 0; i < 6; i++) { const a = rng() * 6.28, d = r * rng() * 0.62; b.sph(1, [0xf0cc88, 0xe8bc78, 0xa8cc68][i % 3], x + Math.cos(a) * d, y + 0.09, z + Math.sin(a) * d, r * (0.2 + rng() * 0.16), 0.05, r * (0.1 + rng() * 0.1), { seg: 8 }); }
  for (let i = 0; i < 7; i++) { const a = rng() * 6.28, d = r * (0.94 + rng() * 0.22); b.add(new THREE.DodecahedronGeometry(1), i % 2 ? 0xf2d8a8 : 0xc89060, x + Math.cos(a) * d, y - 0.1 - rng() * 0.6, z + Math.sin(a) * d, i, i, 0, 0.35 + rng() * 0.45, 0.3 + rng() * 0.25, 0.4 + rng() * 0.3); }
  for (let i = 0; i < 9; i++) { const a = rng() * 6.28, d = r * (0.72 + rng() * 0.2), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; savTuftInto(b, px, y + 0.06, pz, 1.0 + rng() * 0.6, i % 2 ? 0x7ab850 : 0xb8d068, 4); if (i % 3 === 0) b.sph(0.13, i % 2 ? EGY.red : 0xffc0d8, px + 0.2, y + 0.3, pz, 1, 0.8, 1, { seg: 5 }); }
  for (let i = 0; i < reeds + 2; i++) { const a = rng() * 6.28; papyrusInto(b, x + Math.cos(a) * (r * 1.2 + 0.3), WATER_Y - 0.1, z + Math.sin(a) * (r * 1.2 + 0.3), 0.8 + rng() * 0.4, 4); }
};
// One bank of the Nile: a green strip by the water, date palms and papyrus, and dunes behind. sd is the side it lies on.
const nileBankInto = (b, rng, sd, x0 = 30) => {
  b.box(50, 3, CHUNK, EG_SAND, sd * (x0 + 25), WATER_Y - 0.6, -CHUNK / 2, 0, 0, 0, { grad: 0.9 }).box(5, 0.1, CHUNK, 0x9ad060, sd * (x0 + 2.5), WATER_Y + 0.92, -CHUNK / 2);
  for (let i = 0; i < 4; i++) b.sph(9 + rng() * 5, i % 2 ? EG_SAND : EG_SAND_D, sd * (x0 + 16 + rng() * 22), -1.9, -rng() * CHUNK, 1.5, 0.22 + rng() * 0.12, 1, { seg: 9, grad: 0.8 });
  for (let i = 0; i < 5; i++) datePalmInto(b, sd * (x0 + 1.5 + rng() * 4), -1.72, -3 - i * 8 - rng() * 3, 1.8 + rng() * 0.8, rng() * 6);
  for (let i = 0; i < 6; i++) papyrusInto(b, sd * (x0 - 1.2 - rng() * 1.5), WATER_Y - 0.1, -rng() * CHUNK, 1.0 + rng() * 0.6, 5);
};
// The great cat of the desert: a lion's body lying down, a striped headcloth and a cat's smile. It faces +x and is about 4.7 high.
const sphinxCatInto = (b) => {
  const Z = 0xf6d898, D = 0xe0b470, B = EGY.blue, G = EGY.gold;
  b.box(8.0, 0.5, 3.6, D, -0.1, 0.25, 0, 0, 0, 0, { grad: 0.9 }).box(8.1, 0.14, 3.7, EGY.teal, -0.1, 0.5, 0); for (let i = 0; i < 9; i++) for (const sz of [-1, 1]) b.box(0.4, 0.26, 0.05, i % 2 ? EGY.red : B, -3.7 + i * 0.9, 0.22, sz * 1.81);
  b.sph(1, Z, -0.8, 1.45, 0, 2.6, 0.95, 1.15, { seg: 13, grad: 0.82 }).sph(1, Z, 1.2, 2.0, 0, 0.98, 1.4, 1.05, { seg: 12 });
  // the headcloth: a hood in stripes, falling either side of a round cat's face
  b.sph(1.12, B, 1.25, 3.7, 0, 0.92, 1.0, 1.18, { seg: 13 }); for (let i = 0; i < 4; i++) b.tor(1.12, 0.06, G, 1.3 - i * 0.26, 3.72 + i * 0.05, 0, 0, PI / 2, 0, { seg: 16, tseg: 4 });
  b.sph(0.94, Z, 1.6, 3.56, 0, 1, 0.96, 1.06, { seg: 13 }).sph(0.5, 0xfff0cc, 2.28, 3.3, 0, 0.6, 0.7, 1.15, { seg: 10 }).box(0.26, 0.26, 1.7, G, 2.12, 4.26, 0, 0, 0, 0.5).sph(0.2, EGY.teal, 2.3, 4.4, 0, 0.7, 1.3, 1, { seg: 7 });
  for (const sz of [-1, 1]) {
    b.sph(1.0, Z, -2.3, 1.35, sz * 0.9, 1.15, 0.98, 0.6, { seg: 10 }).box(2.8, 0.62, 0.7, Z, 2.4, 0.86, sz * 0.8).sph(0.44, Z, 3.85, 0.86, sz * 0.8, 1, 0.8, 0.92, { seg: 9 }).box(0.9, 0.4, 0.5, Z, -1.5, 0.75, sz * 1.35).box(0.24, 0.68, 0.76, G, 3.1, 0.86, sz * 0.8);
    for (let q = -1; q <= 1; q++) b.sph(0.1, D, 4.18, 0.76, sz * 0.8 + q * 0.2, 1, 1.1, 0.8, { seg: 5 });
    for (let i = 0; i < 6; i++) b.box(0.42, 0.3, 0.6, i % 2 ? G : B, 1.86, 3.3 - i * 0.29, sz * 0.98, 0, 0, 0);
    b.cone(0.34, 0.74, Z, 1.4, 4.72, sz * 0.58, sz * 0.12, 0, 0, { seg: 5 }).cone(0.2, 0.5, EGY.cheek, 1.55, 4.7, sz * 0.58, sz * 0.12, 0, 0.1, { seg: 5 });
    b.sph(0.25, 0xffffff, 2.38, 3.72, sz * 0.36, 0.5, 1.12, 1, { seg: 9 }).sph(0.14, 0x3f9a6a, 2.48, 3.72, sz * 0.35, 0.5, 1.15, 1, { seg: 8 }).sph(0.08, EGY.eye, 2.53, 3.72, sz * 0.35, 0.5, 1.5, 0.7, { seg: 6 }).sph(0.18, EGY.cheek, 2.36, 3.3, sz * 0.62, 0.5, 0.7, 1, { seg: 7 }).box(0.06, 0.07, 0.5, B, 2.42, 4.04, sz * 0.4, sz * 0.2, 0, 0);
    b.tor(0.15, 0.035, EGY.eye, 2.58, 3.24, sz * 0.15, 0, PI / 2, PI, { arc: PI, seg: 7, tseg: 3 }); for (let w = 0; w < 2; w++) b.box(0.02, 0.03, 0.5, 0xffffff, 2.5, 3.34 - w * 0.12, sz * 0.7, sz * (0.1 - w * 0.2), 0, 0);
  }
  b.sph(0.12, 0xe87a8a, 2.6, 3.42, 0, 0.6, 0.7, 1.1, { seg: 6 });
  // a wide jewelled collar, and a tail curled round
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; b.sph(0.2, [EGY.red, EGY.teal, G][i % 3], 1.24 + Math.cos(a) * 0.98, 2.42 - Math.cos(a) * 0.12, Math.sin(a) * 1.06, 0.6, 1.1, 1, { seg: 6 }); }
  taperInto(b, [[-3.0, 1.2, 0.4, 0.2], [-3.7, 0.8, 0.9, 0.18], [-3.2, 0.72, 1.6, 0.17], [-2.2, 0.72, 1.62, 0.16]], Z, 9, 7); b.sph(0.26, D, -2.1, 0.74, 1.62, 1.3, 1, 1, { seg: 7 });
};
// A winged sun: a golden disc with striped feathers either side, lying flat against a wall that faces +z.
const wingSunInto = (b, x, y, z, s = 1) => {
  b.cyl(0.6 * s, 0.6 * s, 0.08, EGY.gold, x, y, z, PI / 2, 0, 0, { seg: 12, glow: true, grad: 0.9 });
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) b.box(0.62 * s, (0.5 - i * 0.09) * s, 0.05, [EGY.blue, EGY.teal, EGY.red, EGY.gold][i], x + sx * (0.95 + i * 0.6) * s, y + i * 0.05 * s, z, 0, 0, sx * i * 0.06);
};
// A temple by the river: two leaning towers with a doorway between them, a hall of painted pillars behind, flags, and two cats on guard. It faces +z.
const nileTempleInto = (b) => {
  for (const sx of [-1, 1]) {
    b.cyl(1.7, 2.2, 6.5, 0xf8e0ac, sx * 2.9, 3.25, 0, 0, PI / 4, 0, { seg: 4, grad: 0.8 }).box(3.1, 0.34, 3.1, EGY.teal, sx * 2.9, 0.4, 0).box(2.78, 0.2, 2.78, EGY.red, sx * 2.9, 2.0, 0).box(2.72, 0.12, 2.72, EGY.gold, sx * 2.9, 2.2, 0).box(2.5, 0.2, 2.5, EGY.teal, sx * 2.9, 5.5, 0).box(3.2, 0.36, 3.2, EGY.gold, sx * 2.9, 6.66, 0).box(3.0, 0.2, 3.0, EGY.blue, sx * 2.9, 6.94, 0);
    for (let i = 0; i < 4; i++) b.box(0.42, 0.42, 0.06, [EGY.blue, EGY.red, EGY.teal, EGY.gold][i], sx * 2.9 - 0.75 + i * 0.5, 1.4, 1.5);
    b.sph(0.36, 0xffffff, sx * 2.9, 4.2, 1.33, 1.5, 0.8, 0.12, { seg: 7 }).sph(0.18, EGY.blue, sx * 2.9, 4.2, 1.36, 1, 1, 0.14, { seg: 6 }).box(1.2, 0.08, 0.05, EGY.black, sx * 2.9, 4.52, 1.3);
    b.cyl(0.06, 0.06, 8.6, EGY.bark, sx * 2.9, 4.3, 1.8, 0, 0, 0, { seg: 5 }).box(0.9, 0.5, 0.04, EGY.red, sx * 2.9 + 0.48, 8.3, 1.8);
    for (let i = 0; i < 3; i++) { b.cyl(0.4, 0.46, 4.2, EGY.stone, sx * 3.6, 2.1, -2.6 - i * 2, 0, 0, 0, { seg: 9, grad: 0.9 }).cyl(0.62, 0.4, 0.5, EGY.teal, sx * 3.6, 4.3, -2.6 - i * 2, 0, 0, 0, { seg: 9 }); for (let q = 0; q < 2; q++) b.cyl(0.45, 0.45, 0.16, q ? EGY.red : EGY.gold, sx * 3.6, 1.2 + q * 1.6, -2.6 - i * 2, 0, 0, 0, { seg: 9 }); }
    sitCatInto(b, sx * 1.9, 0, 2.5, 1.9, sx > 0 ? EGY.black : 0xe8a040, sx * -0.25);
    obeliskInto(b, sx * 5.6, 0, 2.2, 6.6, 0.56);
  }
  b.box(2.8, 4.5, 1.7, EGY.stoneD, 0, 2.25, 0, 0, 0, 0, { grad: 0.9 }).box(1.5, 3.3, 0.1, 0x3a302a, 0, 1.65, 0.84).box(1.0, 2.6, 0.06, 0xffb060, 0, 1.4, 0.9, 0, 0, 0, { glow: true, grad: 0.7 }).box(3.0, 0.34, 1.9, EGY.gold, 0, 4.66, 0);
  wingSunInto(b, 0, 3.9, 0.9, 0.5);
  b.box(6.6, 4.4, 6.4, 0xf0d094, 0, 2.2, -4.4, 0, 0, 0, { grad: 0.8 }).box(8.4, 0.4, 7.4, 0xf8e0ac, 0, 4.75, -4.4).box(8.5, 0.16, 7.5, EGY.blue, 0, 5.0, -4.4);
};
// A market under the palms: a striped tent, a cat who keeps the stall, rugs, pots, melons and two camels having a rest.
const oasisInto = (b) => {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.07, 0.09, 3.0 + (sz < 0 ? 0.5 : 0), EGY.bark, sx * 2.2, 1.5 + (sz < 0 ? 0.25 : 0), sz * 1.4, 0, 0, 0, { seg: 5 });
  for (let i = 0; i < 6; i++) b.box(0.78, 0.08, 3.3, i % 2 ? EGY.red : EGY.white, -1.95 + i * 0.78, 3.28, 0, 0.176, 0, 0);
  for (let i = 0; i < 6; i++) b.cone(0.3, 0.4, i % 2 ? EGY.white : EGY.red, -1.95 + i * 0.78, 2.8, 1.62, PI, 0, 0, { seg: 3 });
  b.box(3.6, 0.9, 1.0, 0xc89858, 0, 0.45, 0.4, 0, 0, 0, { grad: 0.9 }).box(3.8, 0.08, 1.2, EGY.teal, 0, 0.94, 0.4);
  for (let i = 0; i < 4; i++) b.sph(0.3, i % 2 ? 0x4f9a48 : 0x6fbf5a, -1.3 + i * 0.5, 1.22, 0.5, 1.2, 1, 1, { seg: 7 });
  for (let i = 0; i < 3; i++) b.cyl(0.2, 0.14, 0.5, [EGY.blue, EGY.red, EGY.gold][i], 0.9 + i * 0.36, 1.22, 0.3 + (i % 2) * 0.3, 0, 0, 0, { seg: 7 });
  sitCatInto(b, 0, 0, -0.7, 2.1, 0xe8a040);
  [[-3.4, 2.6, EGY.red, 0.3], [0.2, 3.3, EGY.blue, -0.2], [3.4, 2.8, EGY.teal, 0.5]].forEach(([x, z, c, a]) => b.at(x, 0.02, z, a, () => { b.box(2.2, 0.05, 1.4, c, 0, 0, 0).box(1.7, 0.06, 0.9, EGY.gold, 0, 0, 0).box(1.2, 0.07, 0.5, c, 0, 0, 0); }));
  camelInto(b, -4.6, 0, -1.2, 1.6, -0.5); camelInto(b, 4.9, 0, -0.6, 1.3, PI + 0.6);
  datePalmInto(b, -2.6, 0, -3.2, 2.0, 0.4); datePalmInto(b, 2.4, 0, -3.6, 2.3, 2.6); datePalmInto(b, 5.2, 0, 2.6, 1.6, 4.4);
  b.cyl(1.5, 1.5, 0.06, 0x5ab8e0, -4.6, 0.04, 2.6, 0, 0, 0, { seg: 12 }).tor(1.5, 0.14, EGY.stone, -4.6, 0.06, 2.6, PI / 2, 0, 0, { seg: 12, tseg: 4 });
};
// The lamp-posts are papyrus columns: painted bands up the stem, an open flower at the top and two golden bowls of fire on a winged sun.
const nileLamp = () => prefab('nileLamp', () => {
  const b = new Builder(0.86), Z = 0xfff0cc, G = EGY.gold;
  b.cyl(0.28, 0.33, 0.14, EGY.stoneD, 0, 0.07, 0, 0, 0, 0, { seg: 10 }).cyl(0.22, 0.26, 0.12, EGY.blue, 0, 0.2, 0, 0, 0, 0, { seg: 10 }).cyl(0.105, 0.15, 2.9, Z, 0, 1.7, 0, 0, 0, 0, { seg: 10, grad: 0.9 });
  for (let i = 0; i < 6; i++) b.cone(0.075, 0.42, i % 2 ? EGY.teal : EGY.palm, Math.cos(i * 1.047) * 0.14, 0.46, Math.sin(i * 1.047) * 0.14, 0, 0, 0, { seg: 4 });
  [[0.95, EGY.red], [1.07, G], [1.19, EGY.blue], [1.9, EGY.teal], [2.02, G], [2.14, EGY.red], [2.86, EGY.blue], [2.98, G]].forEach(([y, c]) => b.cyl(0.155 - y * 0.013, 0.155 - y * 0.013, 0.1, c, 0, y, 0, 0, 0, 0, { seg: 10 }));
  b.cyl(0.3, 0.11, 0.36, EGY.teal, 0, 3.3, 0, 0, 0, 0, { seg: 10 }); for (let i = 0; i < 7; i++) b.at(0, 3.3, 0, i * 0.898, () => b.box(0.09, 0.32, 0.03, i % 2 ? G : EGY.red, 0, 0, 0.22, 0.49, 0, 0)); b.cyl(0.31, 0.31, 0.06, G, 0, 3.5, 0, 0, 0, 0, { seg: 10 });
  // the winged sun, with a bowl hanging from each wing
  b.cyl(0.19, 0.19, 0.1, 0xf0622a, 0, 3.78, 0, PI / 2, 0, 0, { seg: 12 }).tor(0.2, 0.03, G, 0, 3.78, 0, 0, 0, 0, { seg: 12, tseg: 4 });
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) b.box(0.26, 0.2 - i * 0.03, 0.06, [EGY.blue, EGY.teal, EGY.red][i], sx * (0.3 + i * 0.2), 3.8 + i * 0.03, 0, 0, 0, sx * 0.1);
    b.cyl(0.013, 0.013, 0.26, G, sx * 0.66 - 0.1, 3.6, 0, 0, 0, -0.45, { seg: 3 }).cyl(0.013, 0.013, 0.26, G, sx * 0.66 + 0.1, 3.6, 0, 0, 0, 0.45, { seg: 3 });
    b.cyl(0.24, 0.1, 0.18, G, sx * 0.66, 3.32, 0, 0, 0, 0, { seg: 10 }).cyl(0.25, 0.25, 0.045, EGY.blue, sx * 0.66, 3.41, 0, 0, 0, 0, { seg: 10 }).cone(0.18, 0.38, 0xffa030, sx * 0.66, 3.58, 0, 0, 0, 0, { seg: 7, glow: true, grad: 0.75 }).cone(0.1, 0.22, 0xfff0a0, sx * 0.66 + 0.04, 3.52, 0.09, 0, 0, 0.1, { seg: 5, glow: true, grad: 1 });
  }
  return b.build({ cast: false });
});
// Square-ended flags in turquoise, red and gold with a sun, an eye or a wave on them, and a blue flower between each.
const nileSwag = () => prefab('nileSwag', () => {
  const b = new Builder(1);
  swagInto(b, 17, 0xd8b060, (b, i, t, y) => {
    const z = -t * 20;
    if (i % 2) { for (let q = 0; q < 3; q++) b.add(new THREE.OctahedronGeometry(0.11, 0), q === 1 ? 0xffffff : 0x5a8ae8, 0, y - 0.2, z + (q - 1) * 0.085, (1 - q) * 0.3, 0, 0, 0.6, 1.8, 0.7); b.add(new THREE.OctahedronGeometry(0.06, 0), EGY.gold, 0, y - 0.04, z); return; }
    const c = [0x2fc0b0, 0xe0583a, 0xf2b838][(i >> 1) % 3], k = (i >> 1) % 3;
    b.box(0.03, 0.56, 0.7, c, 0, y - 0.32, z).box(0.036, 0.07, 0.7, EGY.gold, 0, y - 0.08, z); for (let q = 0; q < 4; q++) b.box(0.03, 0.1, 0.11, q % 2 ? EGY.gold : EGY.blue, 0, y - 0.65, z + (q - 1.5) * 0.19);
    if (k === 0) b.cyl(0.14, 0.14, 0.05, 0xffd84a, 0, y - 0.34, z, 0, 0, PI / 2, { seg: 10 });
    else if (k === 1) b.cyl(0.13, 0.13, 0.05, 0xffffff, 0, y - 0.34, z, 0, 0, PI / 2, { seg: 9 }).cyl(0.07, 0.07, 0.07, EGY.blue, 0, y - 0.34, z, 0, 0, PI / 2, { seg: 7 });
    else for (let q = 0; q < 4; q++) b.box(0.05, 0.06, 0.16, EGY.blue, 0, y - 0.34, z + (q - 1.5) * 0.12, q % 2 ? 0.7 : -0.7, 0, 0);
  });
  return b.build({ material: MAT.double, receive: false });
});
// Everything that stands still in one stretch of Ancient Egypt, as one model.
const egyptSet = (k) => prefab('egyptSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(2910 + k);
  nileBankInto(b, rng, -1); nileBankInto(b, rng, 1);
  if (k === 0) {
    // the great cat on her island, and the three pyramids across the water
    egIsleInto(b, 16.5, -22, 7.4, rng); b.at(16.8, -0.45, -22.4, -2.1, () => sphinxCatInto(b), 1.5);
    datePalmInto(b, 21, -0.45, -18.6, 1.6, 1); datePalmInto(b, 13.4, -0.45, -27.4, 1.4, 3);
    pyramidInto(b, -44, -1.8, -13, 10, 14); pyramidInto(b, -57, -1.8, -31, 12, 17); pyramidInto(b, -37.5, -1.8, -33, 4.5, 6.2, EGY.stoneD);
  } else if (k === 1) {
    // the temple on its island, and a village on the far bank
    egIsleInto(b, -16.5, -20, 9.2, rng); b.at(-17.2, -0.45, -20.6, PI / 2 - 0.55, () => nileTempleInto(b));
    for (let i = 0; i < 5; i++) {
      const x = 38 + (i % 2) * 5 + rng() * 2, z = -4 - i * 7.4, w = 3.4 + rng() * 1.6, h = 2.4 + (i % 3) * 0.9;
      b.box(w, h, w, i % 2 ? 0xf0dcb0 : 0xe8c890, x, -1.7 + h / 2, z, 0, 0, 0, { grad: 0.9 }).box(w + 0.3, 0.2, w + 0.3, EG_SAND_D, x, -1.7 + h, z).box(0.1, 1.5, 0.8, 0x6a4a30, x - w / 2 - 0.02, -0.95, z).box(0.1, 0.5, 0.5, 0x6a4a30, x - w / 2 - 0.02, -1.7 + h - 0.7, z + w * 0.28);
      if (i % 2 === 0) b.box(1.6, 0.06, w * 0.9, i % 4 ? EGY.red : EGY.blue, x - w / 2 - 0.8, -0.1, z, 0, 0, -0.25);
    }
    pyramidInto(b, 54, -1.8, -20, 12, 17);
  } else {
    // the market under the palms; lily pads where the hippo comes up (populate adds her); and a pyramid of big steps far off
    egIsleInto(b, 16, -22, 8, rng); b.at(16.4, -0.45, -22, -PI / 2, () => oasisInto(b));
    for (let i = 0; i < 6; i++) { const a = i * 1.047, r = 2.6 + (i % 2) * 0.9; b.cyl(0.5, 0.5, 0.04, i % 2 ? 0x4f9a48 : 0x6fbf5a, -9.5 + Math.cos(a) * r, WATER_Y + 0.06, -14 + Math.sin(a) * r, 0, a, 0, { seg: 7 }); if (i % 3 === 0) b.sph(0.22, 0xffc0d8, -9.5 + Math.cos(a) * r, WATER_Y + 0.2, -14 + Math.sin(a) * r, 1, 0.7, 1, { seg: 6 }); }
    for (let i = 0; i < 5; i++) b.box(22 - i * 4, 2.8, 22 - i * 4, i % 2 ? EG_SAND_D : EGY.stone, -47, -0.4 + i * 2.8, -20, 0, 0, 0, { grad: 0.88 });
    b.cone(1.4, 1.6, EGY.gold, -47, 13.2, -20, 0, PI / 4, 0, { seg: 4 });
  }
  return b.build({ cast: false, receive: false });
});
// A river boat built of reeds: a tall striped sail with a golden sun on it, curled ends, oars and a ginger cat for a captain. The bow is at -z.
const felucca = () => prefab('felucca', () => {
  const b = new Builder(0.88), R = 0xd8b860;
  b.sph(1, EGY.bark, 0, 0.1, 0, 1.2, 0.8, 4.2, { seg: 10 }).box(1.8, 0.12, 6.6, 0xc8a060, 0, 0.62, 0).box(2.24, 0.18, 5.8, EGY.teal, 0, 0.42, 0);
  for (const sz of [-1, 1]) {
    b.cyl(0.2, 0.34, 1.9, R, 0, 1.2, sz * 4.0, sz * 0.5, 0, 0, { seg: 7 }).sph(0.4, EG_REED, 0, 2.1, sz * 4.48, 1, 0.6, 1, { seg: 6 });
    for (let i = 0; i < 2; i++) b.tor(0.26, 0.04, EGY.red, 0, 1.0 + i * 0.5, sz * (3.9 + i * 0.27), PI / 2 + sz * 0.5, 0, 0, { seg: 7, tseg: 3 });
  }
  b.cyl(0.09, 0.12, 5.6, EGY.bark, 0, 3.4, -0.8, 0, 0, 0, { seg: 6 }).cyl(0.05, 0.05, 5.4, EGY.bark, 0, 5.9, -0.8, 0, 0, PI / 2, { seg: 5 }).cyl(0.05, 0.05, 5.4, EGY.bark, 0, 1.7, -0.8, 0, 0, PI / 2, { seg: 5 });
  for (let i = 0; i < 5; i++) b.box(1.0, 4.1, 0.08, i % 2 ? EGY.red : EGY.white, -2 + i * 1.0, 3.8, -0.9 - (1 - Math.abs(i - 2) / 2.5) * 0.4, 0, (i - 2) * 0.1, 0);
  b.cyl(0.7, 0.7, 0.2, EGY.gold, 0, 3.9, -1.3, PI / 2, 0, 0, { seg: 10 });
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) b.cyl(0.035, 0.035, 2.2, R, sx * 1.8, 0.0, 0.4 + i * 0.9, 0, 0, sx * 1.0, { seg: 4 }).sph(0.12, R, sx * 2.7, -0.58, 0.4 + i * 0.9, 0.6, 1.6, 1, { seg: 4 });
  sitCatInto(b, 0, 0.68, 2.4, 1.1, 0xe8a040);
  return b.build({ cast: false, receive: false });
});
// A crocodile having a float, with a small white bird riding on its back. It faces +x and smiles at everybody.
const crocodile = () => prefab('nileCroc', () => {
  const b = new Builder(0.7), G = 0x6fb85a, GD = 0x4f9a48, GL = 0xc8e88a;
  b.sph(0.6, G, 0, 0, 0, 3.0, 0.62, 1.15, { seg: 10 }).sph(0.5, G, 2.1, 0.12, 0, 1.5, 0.62, 1.05, { seg: 9 }).sph(0.36, G, 3.15, 0.08, 0, 1.9, 0.5, 0.95, { seg: 8 }).sph(0.34, GL, 3.1, -0.08, 0, 1.9, 0.4, 0.9, { seg: 7 });
  for (let i = 0; i < 7; i++) b.sph(0.5 - i * 0.06, G, -1.9 - i * 0.55, 0, Math.sin(i * 0.5) * 0.6, 1.2, 0.6, 0.9, { seg: 6 });
  for (let i = 0; i < 9; i++) b.cone(0.14, 0.3, GD, -1.6 + i * 0.42, 0.42 - Math.abs(i - 4) * 0.02, 0, 0, 0, 0, { seg: 4 });
  for (const sz of [-1, 1]) {
    b.sph(0.22, G, 2.0, 0.46, sz * 0.3, 1, 1, 1, { seg: 6 }).sph(0.14, 0xffffff, 2.1, 0.52, sz * 0.34, 1, 1, 1, { seg: 6 }).sph(0.07, EGY.eye, 2.2, 0.54, sz * 0.37, 1, 1, 1, { seg: 5 });
    b.sph(0.06, GD, 3.72, 0.26, sz * 0.14, 1, 1, 1, { seg: 4 }).sph(0.13, EGY.cheek, 2.5, 0.2, sz * 0.5, 1, 0.7, 0.4, { seg: 5 });
    for (let i = 0; i < 5; i++) b.cone(0.05, 0.12, 0xffffff, 2.7 + i * 0.22, 0.0, sz * (0.36 - i * 0.025), PI, 0, 0, { seg: 4 });
    for (const lx of [-1.2, 1.1]) b.sph(0.3, GD, lx, -0.1, sz * 0.85, 1.2, 0.4, 1, { seg: 5 });
    b.sph(0.035, EGY.eye, 0.02, 0.92, sz * 0.1, 1, 1, 1, { seg: 4 });
  }
  b.sph(0.22, 0xffffff, -0.3, 0.6, 0, 1.2, 1, 1, { seg: 7 }).sph(0.15, 0xffffff, -0.05, 0.86, 0, 1, 1, 1, { seg: 6 }).cone(0.05, 0.2, 0xffb347, 0.16, 0.84, 0, 0, 0, -PI / 2, { seg: 4 }).cone(0.1, 0.3, 0xffffff, -0.62, 0.66, 0, 0, 0, 1.2, { seg: 4 });
  return b.build({ cast: false, receive: false });
});
// A hippo who comes up for a look with a water lily on her head, then sinks again. She faces +z.
const hippo = () => prefab('nileHippo', () => {
  const b = new Builder(0.8), H = 0xa894c0, HL = 0xc8b4d8, HD = 0x8a76a8;
  b.sph(1.9, H, 0, 0, -1.9, 1.2, 0.9, 1.4, { seg: 10 }).sph(1.3, H, 0, 0.6, 0.5, 1.1, 0.95, 1.1, { seg: 10 }).sph(1.2, HL, 0, 0.2, 1.7, 1.25, 0.8, 0.9, { seg: 10 });
  for (const sx of [-1, 1]) {
    b.sph(0.34, H, sx * 0.7, 1.62, 0.7, 1, 1, 1, { seg: 7 }).sph(0.22, 0xffffff, sx * 0.72, 1.7, 0.92, 1, 1, 0.7, { seg: 6 }).sph(0.11, EGY.eye, sx * 0.73, 1.72, 1.06, 1, 1, 0.6, { seg: 5 });
    b.sph(0.26, H, sx * 1.05, 1.66, -0.1, 0.8, 1.1, 0.5, { seg: 6 }).sph(0.14, EGY.cheek, sx * 1.05, 1.68, 0.02, 0.7, 1, 0.4, { seg: 5 });
    b.sph(0.16, HD, sx * 0.55, 0.98, 2.0, 1, 0.5, 1, { seg: 5 }).sph(0.3, EGY.cheek, sx * 1.25, 0.3, 1.9, 0.6, 0.7, 1, { seg: 6 }).box(0.26, 0.34, 0.2, 0xffffff, sx * 0.5, -0.3, 2.42);
  }
  b.tor(0.8, 0.07, HD, 0, 0.1, 2.44, 0.3, 0, PI, { arc: PI, seg: 9, tseg: 3 });
  b.cyl(0.6, 0.6, 0.05, 0x4f9a48, 0, 1.86, 0.2, 0, 0, 0, { seg: 8 });
  for (let i = 0; i < 7; i++) b.cone(0.16, 0.5, i % 2 ? 0xffc0d8 : 0xffffff, Math.cos(i * 0.898) * 0.2, 2.1, 0.2 + Math.sin(i * 0.898) * 0.2, Math.sin(i * 0.898) * 0.6, 0, -Math.cos(i * 0.898) * 0.6, { seg: 4 });
  b.sph(0.14, EGY.gold, 0, 2.02, 0.2, 1, 1, 1, { seg: 5 });
  return b.build({ cast: false, receive: false });
});
// The way in: two leaning towers painted in bands, flags flying, and a winged sun over the road.
const pylonGate = () => prefab('pylonGate', () => {
  const b = new Builder(0.9);
  for (const sx of [-1, 1]) {
    b.cyl(1.2, 1.56, 8, EGY.stone, sx * 5.95, 4, 0, 0, PI / 4, 0, { seg: 4, grad: 0.85 }).box(2.3, 0.36, 2.3, EGY.gold, sx * 5.95, 8.18, 0).box(2.1, 0.22, 2.1, EGY.blue, sx * 5.95, 8.46, 0);
    [[1.3, EGY.red], [1.62, EGY.gold], [1.94, EGY.blue], [6.5, EGY.teal], [6.82, EGY.gold]].forEach(([y, c]) => b.box(2.25 - y * 0.062, 0.22, 2.25 - y * 0.062, c, sx * 5.95, y, 0));
    b.sph(0.36, 0xffffff, sx * 5.95, 4.4, 0.98, 1.5, 0.8, 0.12, { seg: 7 }).sph(0.18, EGY.blue, sx * 5.95, 4.4, 1.0, 1, 1, 0.16, { seg: 6 }).box(1.2, 0.08, 0.05, EGY.black, sx * 5.95, 4.72, 0.96).box(0.08, 0.5, 0.05, EGY.black, sx * 5.95 + 0.2, 3.9, 0.98, 0, 0, 0.3);
    b.cyl(0.06, 0.06, 10.4, EGY.bark, sx * 7.0, 5.2, 0.6, 0, 0, 0, { seg: 5 }).box(1.1, 0.56, 0.04, sx > 0 ? EGY.red : EGY.teal, sx * 7.0 + 0.58, 10.0, 0.6).sph(0.12, EGY.gold, sx * 7.0, 10.46, 0.6, 1, 1, 1, { seg: 5 });
  }
  b.box(10.2, 1.3, 1.5, EGY.stone, 0, 7.2, 0, 0, 0, 0, { grad: 0.9 }).box(10.4, 0.3, 1.7, EGY.gold, 0, 8.0, 0).box(10.2, 0.2, 1.6, EGY.blue, 0, 6.5, 0);
  wingSunInto(b, 0, 7.2, 0.8, 0.95);
  return b.build({ cast: true, receive: false });
});

// ---------- Ancient Rome ----------
import { pupRunInto, hmGull, hmBulbs, bpFaceInto, hmPole, iceConeInto } from './obstacles.js';
// ----- small helpers for the grounds of levels 30 to 33 -----
const HM_LAY = { grad: 1 };
// build something with fewer sides to its round parts, for things that are never close
const hmFar = (b, k, fn) => { const was = b.sg; b.sg = (n) => (n > 4 ? Math.max(4, Math.round(n * k)) : n); squareEdges(fn); b.sg = was; };
// a flat piece of ground from (x0, z0) to (x1, z1) at height y (z0 is the near end)
const hmLay = (b, x0, x1, z0, z1, y, c) => b.flat(hmQuad(Math.min(x0, x1), Math.max(x0, x1), z0, z1, y), c, 0, 0, 0, 0, 0, 0, HM_LAY);
const hmQuad = (x0, x1, z0, z1, y) => [[[x0, y, z0], [x1, y, z0], [x1, y, z1]], [[x0, y, z0], [x1, y, z1], [x0, y, z1]]];
// a flat round (or oval) patch: shade under a tree, a pond, a stepping stone
const hmPatch = (b, x, z, rx, rz, y, c, seg = 12) => b.add(new THREE.CircleGeometry(1, seg), c, x, y, z, -PI / 2, 0, 0, rx, rz, 1, HM_LAY);
// a flat path w wide along the points [x, z], which run from the near end away
const hmPath = (b, pts, w, y, c) => {
  const e = pts.map(([x, z], i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l * w / 2, nz = (q[0] - p[0]) / l * w / 2; return [[x - nx, y, z - nz], [x + nx, y, z + nz]]; }), T = [];
  for (let i = 0; i + 1 < e.length; i++) T.push([e[i][0], e[i][1], e[i + 1][1]], [e[i][0], e[i + 1][1], e[i + 1][0]]);
  b.flat(T, c, 0, 0, 0, 0, 0, 0, HM_LAY);
};
// a tuft of grass, about s high
const hmTuft = (b, x, y, z, s, c, a = 0) => { for (let i = 0; i < 3; i++) { const q = a + i * 2.1; b.add(new THREE.ConeGeometry(0.16 * s, s, 3, 1, true), c, x + Math.cos(q) * 0.14 * s, y + s * 0.42, z + Math.sin(q) * 0.14 * s, Math.sin(q) * 0.4, q, -Math.cos(q) * 0.4); } };
// an open flower r across on a leafy clump: petals of colour c round a yellow middle, looking up and a little towards the boards
const hmBloom = (b, x, y, z, r, c, mid = 0xffd23f, tilt = 0.5) => { b.add(new THREE.CircleGeometry(r, 7), c, x, y, z, tilt - PI / 2, 0, 0, 1, 1, 1, HM_LAY).add(new THREE.ConeGeometry(r * 0.45, r * 0.4, 5, 1, true), mid, x, y + r * 0.15, z + r * 0.08, tilt, 0, 0, 1, 1, 1, HM_LAY); };
// a flower bed: a mound of dark earth with leaves and n flowers in it, rx by rz
const hmBed = (b, x, z, rx, rz, cols, n, rng, leaf = 0x4f8f48) => {
  b.add(new THREE.ConeGeometry(1, 0.16, 12, 1, true), 0x6b4a34, x, 0.08, z, 0, 0, 0, rx, 1, rz);
  for (let i = 0; i < Math.ceil(n * 0.7); i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / (n * 0.7)) * 0.85; b.add(new THREE.IcosahedronGeometry(0.29), i % 2 ? leaf : shadeHex(leaf, 1.2), x + Math.cos(a) * q * rx, 0.19, z + Math.sin(a) * q * rz, 0, i, 0, 1, 0.85, 1); }
  for (let i = 0; i < n; i++) { const a = i * 2.4 + 1, q = Math.sqrt((i + 0.5) / n) * 0.9; hmBloom(b, x + Math.cos(a) * q * rx, 0.4 + rng() * 0.16, z + Math.sin(a) * q * rz, 0.15 + rng() * 0.05, cols[i % cols.length], cols[i % cols.length] === 0xffd23f ? 0xe07a20 : 0xffd23f); }
};
// a leafy round tree: a trunk with branches and a crown of several clumps, lit on top; about 3.4 s high, standing in its own shade
const hmTree = (b, x, z, s, cols, seg = 7, bark = 0x8a5f3c) => {
  hmPatch(b, x, z, 1.5 * s, 1.5 * s, 0.03, 0x5a8a48);
  b.cyl(0.11 * s, 0.2 * s, 1.7 * s, bark, x, 0.85 * s, z, 0, 0, 0, { seg: 6 });
  for (const sx of [-1, 1]) b.cyl(0.05 * s, 0.08 * s, 0.8 * s, bark, x + sx * 0.25 * s, 1.6 * s, z, 0, 0, -sx * 0.7, { seg: 4 });
  [[0, 2.2, 0, 0.95, 0], [0.7, 2.0, 0.25, 0.66, 0], [-0.7, 2.05, -0.15, 0.7, 0], [0.1, 1.95, 0.7, 0.6, 0], [-0.2, 2.8, 0.1, 0.72, 1], [0.45, 2.6, -0.2, 0.6, 1], [0.15, 2.45, 0.6, 0.5, 1]].forEach(([dx, dy, dz, r, k]) => b.sph(r * s, cols[k], x + dx * s, dy * s, z + dz * s, 1, 0.88, 1, { seg, grad: 0.72 }));
};
// The ground on both sides of the boards: paving edged with kerb stones, urns of flowers, hedges, cypresses and umbrella pines,
// grass further out and the hills of the city beyond. clear(x, z) is true where something bigger is going to stand.
const RMG = { stone: [0xdccab4, 0xd2bea8, 0xe6d6c2, 0xcdb6a4], grout: 0xb09a8a, lawn: 0x93a862, lawnL: 0xa8ba74, hedge: 0x5f8a4c, hedgeL: 0x7aa25c };
// a clipped hedge in a stone trough l long (along z), with flowers in the top of it
const troughInto = (b, x, z, l, c) => {
  b.box(0.8, 0.42, l, 0xf0e2ce, x, 0.21, z, 0, 0, 0, { sharp: true, grad: 0.85 }).box(0.92, 0.1, l + 0.12, ROM.stoneD, x, 0.44, z, 0, 0, 0, { sharp: true }).box(0.62, 0.36, l - 0.2, RMG.hedge, x, 0.62, z, 0, 0, 0, { grad: 0.8 });
  for (const sz of [-1, 1]) b.add(new THREE.IcosahedronGeometry(0.4, 1), RMG.hedgeL, x, 0.92, z + sz * (l / 2 - 0.35));
  const n = Math.round(l / 0.42) - 2; for (let i = 0; i < n; i++) hmBloom(b, x + (i % 2 ? 0.16 : -0.16), 0.86, z - (n - 1) * 0.2 + i * 0.4, 0.15, i % 3 === 2 ? 0xffffff : c);
};
// an orange tree in a terracotta pot
const orangeInto = (b, x, z, s) => {
  b.cyl(0.42 * s, 0.28 * s, 0.6 * s, 0xd87a4c, x, 0.3 * s, z, 0, 0, 0, { seg: 10 }).tor(0.42 * s, 0.06 * s, 0xe89464, x, 0.6 * s, z, PI / 2, 0, 0, { seg: 10, tseg: 4 }).cyl(0.06 * s, 0.08 * s, 0.9 * s, ROM.bark, x, 1.0 * s, z, 0, 0, 0, { seg: 5 });
  b.add(new THREE.IcosahedronGeometry(0.66 * s, 1), 0x5f8f4c, x, 1.75 * s, z, 0, 1, 0, 1, 0.95, 1, { grad: 0.7 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, u = 0.8 - i * 0.17, q = Math.sqrt(1 - u * u); b.add(new THREE.IcosahedronGeometry(0.11 * s), 0xffa038, x + Math.cos(a) * q * 0.64 * s, (1.75 + u * 0.6) * s, z + Math.sin(a) * q * 0.64 * s); }
};
const romeGroundInto = (b, rng, clear) => {
  for (const sd of [-1, 1]) {
    // a paved street of big fitted flagstones, then lawns, with the hills of the city beyond
    b.box(46, 3.6, CHUNK, RMG.grout, sd * (DECK_HALF + 23), -1.84, -CHUNK / 2, 0, 0, 0, { sharp: true });
    for (let i = 0; i < 10; i++) b.box(0.5, 0.26, 3.94, i % 2 ? 0xeee2d0 : 0xd6c8b6, sd * (DECK_HALF + 0.25), 0.05, -2 - i * 4, 0, 0, 0, { sharp: true });
    for (let q = 0; q < 5; q++) { const x0 = 6.02 + q * 2.1; for (let i = 0; i < 16; i++) { const z = -i * 2.5 - (q % 2) * 1.2; hmLay(b, sd * (x0 + 0.05), sd * (x0 + 2.05), Math.min(0, z - 0.05), Math.max(-CHUNK, z - 2.45), 0, RMG.stone[(i * 5 + q * 3 + (i * q) % 3) % 4]); } }
    // a mosaic all along the kerb: diamonds and waves in red, blue and gold, between white borders
    hmLay(b, sd * 4.92, sd * 5.98, 0, -CHUNK, 0.004, 0xf4e8d6); for (const x of [4.98, 5.86]) hmLay(b, sd * x, sd * (x + 0.07), 0, -CHUNK, 0.012, 0x3a5f98);
    for (let i = 0; i < 25; i++) { const z = -0.8 - i * 1.6, c = [0xc8483c, 0x3f6fb0, 0xe0a83c][i % 3]; hmPatch(b, sd * 5.46, z, 0.36, 0.6, 0.014, c, 4); hmPatch(b, sd * 5.46, z, 0.19, 0.32, 0.022, 0xf8f0e0, 4); hmPatch(b, sd * 5.46, z - 0.8, 0.1, 0.1, 0.016, 0x3a5f98, 6); }
    for (let i = 0; i < 5; i++) for (let q = 0; q < 2; q++) hmLay(b, sd * (16.5 + q * 5), sd * (21.5 + q * 5), -i * 8, -i * 8 - 8, 0.02, (i + q) % 2 ? RMG.lawn : RMG.lawnL); hmLay(b, sd * 26.5, sd * 50, 0, -CHUNK, 0.02, 0x8a9e5c);
    // troughs of clipped hedge and flowers, and orange trees in pots
    for (let i = 0; i < 4; i++) { const z = -5 - i * 10; if (!clear(sd * 7, z)) troughInto(b, sd * 7.0, z, 3.4, i % 2 ? 0xff7aa0 : 0xff9a4a); if (!clear(sd * 7.1, z - 5)) orangeInto(b, sd * 7.1, z - 4.2, 1.05); }
    for (let i = 0; i < 11; i++) {
      const x = sd * (10 + rng() * 22), z = -2 - rng() * 36, s = rng(); if (clear(x, z)) continue;
      hmPatch(b, x, z, 1.4 + s * 0.4, 1.4 + s * 0.4, 0.034, 0x9a8a70, 10);
      if (i % 2) cypressInto(b, x, 0, z, 1.25 + s * 0.7); else stonePineInto(b, x, 0, z, 1.3 + s * 0.6, s * 6);
    }
    for (let i = 0; i < 2; i++) {
      const hx = sd * (58 + rng() * 8), hz = -8 - i * 20 - rng() * 6, r = 15 + rng() * 5, sy = 0.4 + rng() * 0.15, top = -2 + r * sy;
      b.sph(r, i % 2 ? 0x9cb070 : 0x8aa264, hx, -2, hz, 1.2, sy, 1, { seg: 10, grad: 0.75 });
      for (let q = 0; q < 3; q++) b.box(2.6, 2.4, 2.6, q % 2 ? ROM.stucco : 0xe8a888, hx - sd * (1 + q * 3.4), top - 0.6 - q * 0.9, hz + (q - 1) * 3).prism(3.1, 1.0, 3.1, ROM.roof, hx - sd * (1 + q * 3.4), top + 0.6 - q * 0.9, hz + (q - 1) * 3, 0);
      cypressInto(b, hx + sd * 3, top - 0.6, hz - 2, 1.6);
    }
  }
};
// A town house facing +z: warm plaster on a brick foot, a tiled roof, a round-topped door, green shutters and a red awning.
const insulaInto = (b, w, h, d, c = ROM.stucco, shop = 0) => {
  // a town house: an arcaded shop below with a striped awning, a balcony of flowers, shuttered windows with somebody looking out, and rows of round roof tiles
  const F = d / 2, rows = Math.max(1, Math.floor((h - 2.8) / 1.7)), acc = [ROM.red, 0x3f78c0, 0x3f8a5a][shop % 3];
  b.box(w, h, d, c, 0, h / 2, 0, 0, 0, 0, { grad: 0.86 }).box(w + 0.16, 0.6, d + 0.16, 0xc87850, 0, 0.3, 0).box(w + 0.2, 0.16, d + 0.2, 0xf4e8d4, 0, 2.95, 0).box(w + 0.5, 0.18, d + 0.5, 0xf4e8d4, 0, h, 0);
  const rh = h * 0.12 + 0.8, sl = Math.atan2(rh, d / 2 + 0.4), L = Math.hypot(rh, d / 2 + 0.4) + 0.1, n = Math.round((w + 0.7) / 0.42);
  b.prism(d + 0.6, rh, w + 0.5, ROM.roofD, 0, h + 0.08, 0, PI / 2); for (let i = 0; i < n; i++) for (const sz of [-1, 1]) b.cyl(0.19, 0.21, L, i % 2 ? 0xe08450 : ROM.roof, -(w + 0.5) / 2 + (i + 0.5) * (w + 0.5) / n, h + 0.14 + rh / 2, sz * (d / 4 + 0.2), sz * (PI / 2 + sl), 0, 0, { seg: 5 }); b.cyl(0.2, 0.2, w + 0.7, ROM.roofD, 0, h + rh + 0.2, 0, 0, 0, PI / 2, { seg: 7 });
  // the shop: two round-topped openings, and things to buy on the counter
  for (const sx of [-1, 1]) {
    const x = sx * w * 0.24, r = w * 0.17; b.box(r * 2, 1.4, 0.1, 0x5a3c30, x, 0.95, F + 0.02).cyl(r, r, 0.1, 0x5a3c30, x, 1.65, F + 0.02, PI / 2, 0, 0, { seg: 12 }).tor(r + 0.05, 0.1, 0xf4e8d4, x, 1.65, F + 0.06, 0, 0, 0, { arc: PI, seg: 12, tseg: 4 });
    if (sx > 0) { b.box(r * 2 + 0.3, 0.85, 0.7, acc, x, 0.45, F + 0.4).box(r * 2 + 0.45, 0.1, 0.85, 0xf4e8d4, x, 0.9, F + 0.4); for (let i = 0; i < 5; i++) if (shop % 3 === 0) b.sph(0.17, 0xe0a860, x - 0.6 + i * 0.3, 1.06, F + 0.5, 1, 0.6, 1, { seg: 6 }); else if (shop % 3 === 1) b.cyl(0.12, 0.07, 0.34, i % 2 ? 0xd87a4c : 0xf0c070, x - 0.6 + i * 0.3, 1.12, F + 0.5, 0, 0, 0, { seg: 7 }); else b.sph(0.14, [0xffa038, 0x9a5ac0, 0xe5484a][i % 3], x - 0.6 + i * 0.3, 1.06, F + 0.5, 1, 1, 1, { seg: 6 }); gooseInto(b, x, 0.6, F + 0.05, 1.05, { wreath: shop % 2 === 0, sash: shop % 2 === 1 }); }
    else b.box(r * 1.7, 1.5, 0.06, 0x4f9a72, x, 0.85, F + 0.08).sph(0.07, ROM.gold, x + 0.2, 0.95, F + 0.14, 1, 1, 1, { seg: 5 });
  }
  for (let i = 0; i < 7; i++) b.box(w * 0.94 / 7, 0.07, 1.15, i % 2 ? 0xfff4e4 : acc, -w * 0.47 + (i + 0.5) * w * 0.94 / 7, 2.62, F + 0.52, 0.36, 0, 0, { sharp: true }).cyl(w * 0.067, w * 0.067, 0.05, i % 2 ? 0xfff4e4 : acc, -w * 0.47 + (i + 0.5) * w * 0.94 / 7, 2.42, F + 1.04, PI / 2, 0, 0, { seg: 8 });
  for (let r = 0; r < rows; r++) for (let k = 0; k < 2; k++) {
    const sx = k ? 1 : -1, x = sx * w * 0.26, y = 3.95 + r * 1.7; if (y + 0.7 > h) continue;
    b.box(0.86, 1.1, 0.08, (r + k) % 2 ? 0xffdc98 : 0x5a4238, x, y, F + 0.03, 0, 0, 0, (r + k) % 2 ? { glow: true, grad: 1 } : {}).box(1.1, 0.12, 0.2, 0xf4e8d4, x, y + 0.62, F + 0.08).box(1.1, 0.12, 0.3, 0xf4e8d4, x, y - 0.6, F + 0.12);
    for (const s2 of [-1, 1]) b.box(0.4, 1.1, 0.08, acc === ROM.red ? 0x4f9a72 : 0xc8583c, x + s2 * 0.66, y, F + 0.08, 0, -s2 * 0.3, 0);
    if ((r + k) % 2) for (let i = 0; i < 4; i++) b.add(new THREE.IcosahedronGeometry(0.17), [0xff7aa0, 0x6a9a50, 0xffffff][i % 3], x - 0.4 + i * 0.27, y - 0.42, F + 0.26); else gooseInto(b, x, y - 0.62, F - 0.05, 0.95, { ry: -sx * 0.3 });
  }
};
// Ancient Rome's lamp-posts: a red marble column with a bronze bowl of flame on top, and two little oil lamps hanging from the arms.
const romeLamp = () => prefab('romeLamp', () => {
  const b = new Builder(0.88); b.detail = 0.62;
  b.box(0.56, 0.12, 0.56, ROM.stone, 0, 0.06, 0).box(0.44, 0.22, 0.44, 0xf4e8d4, 0, 0.22, 0).tor(0.16, 0.045, ROM.gold, 0, 0.36, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 }).cyl(0.095, 0.13, 3.1, 0xb8483c, 0, 1.9, 0, 0, 0, 0, { seg: 10, grad: 0.88 }).tor(0.13, 0.03, ROM.gold, 0, 3.38, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 }).box(0.36, 0.1, 0.36, 0xf4e8d4, 0, 3.5, 0);
  // laurel wound about the column, and a wreath with a red bow half-way up
  for (let i = 0; i < 9; i++) { const a = i * 0.9; b.sph(0.075, i % 2 ? 0x5fa04a : 0x86bc60, Math.cos(a) * 0.14, 0.7 + i * 0.15, Math.sin(a) * 0.14, 1.2, 0.7, 1.2, { seg: 5 }); }
  for (const sz of [-1, 1]) { b.tor(0.2, 0.05, 0x5fa04a, 0, 2.55, sz * 0.13, 0, 0, 0, { seg: 12, tseg: 4 }).sph(0.05, ROM.red, 0, 2.34, sz * 0.17, 1, 1, 1, { seg: 5 }); for (const sx of [-1, 1]) b.cone(0.07, 0.2, ROM.red, sx * 0.06, 2.22, sz * 0.17, 0, 0, sx * 0.35, { seg: 3 }); }
  // the bowl of flame
  b.cyl(0.3, 0.1, 0.24, ROM.bronze, 0, 3.7, 0, 0, 0, 0, { seg: 12 }).tor(0.3, 0.035, ROM.gold, 0, 3.82, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 }).sph(0.21, 0xff9a3a, 0, 3.94, 0, 1, 1.05, 1, { seg: 9, glow: true, grad: 1 }).cone(0.14, 0.4, 0xffc85a, 0, 4.2, 0, 0, 0, 0.08, { seg: 7, glow: true, grad: 1 });
  for (const sx of [-1, 1]) {
    b.tor(0.26, 0.03, ROM.bronze, sx * 0.34, 3.12, 0, 0, 0, sx > 0 ? 0 : PI / 2, { arc: PI / 2, seg: 8, tseg: 4 }).cyl(0.03, 0.03, 0.26, ROM.bronze, sx * 0.24, 3.38, 0, 0, 0, PI / 2, { seg: 5 }).cyl(0.012, 0.012, 0.16, ROM.gold, sx * 0.6, 3.04, 0, 0, 0, 0, { seg: 4 });
    b.sph(0.16, ROM.bronze, sx * 0.6, 2.88, 0, 1.25, 0.55, 0.9, { seg: 9 }).cone(0.055, 0.13, 0xffc85a, sx * 0.74, 3.0, 0, 0, 0, 0, { seg: 6, glow: true, grad: 1 }).sph(0.05, 0xff9a3a, sx * 0.74, 2.94, 0, 1, 1, 1, { seg: 5, glow: true, grad: 1 });
  }
  return b.build({ cast: true });
});
// Between them: thick swags of laurel tied up with red bows, with golden coins and little red and purple pennants.
const romeGarland = () => prefab('romeGarland', () => {
  const b = new Builder(1), N = 56, y = (t) => -2 * t * (1 - t) - Math.abs(Math.sin(t * PI * 4)) * 0.22;
  for (let i = 0; i < N; i++) { const t = (i + 0.5) / N, a = i * 2.4; b.add(new THREE.OctahedronGeometry(0.13), i % 7 === 3 ? 0xffb83a : i % 2 ? 0x5fa04a : 0x8cc066, Math.cos(a) * 0.05, y(t) + Math.sin(a) * 0.05, -t * 20, a, 0, 0, 0.8, 0.75, 1.9); }
  for (let i = 0; i < 5; i++) { const t = i / 4 * 0.98 + 0.01, h = y(t) - 0.02, z = -t * 20; if (i === 0 || i === 4) continue; b.sph(0.1, ROM.red, 0, h, z, 1, 1, 1, { seg: 6 }); for (const s of [-1, 1]) b.flat([[[0, h, z], [0, h + 0.18, z + s * 0.32], [0, h - 0.14, z + s * 0.32]], [[0, h, z], [0, h - 0.62, z + s * 0.24], [0, h - 0.5, z + s * 0.06]]], s > 0 ? ROM.red : 0xe05048); }
  for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4, h = y(t) - 0.08, z = -t * 20; b.cyl(0.2, 0.2, 0.05, ROM.gold, 0, h - 0.2, z, 0, 0, PI / 2, { seg: 12 }).cyl(0.13, 0.13, 0.07, 0xffdc70, 0, h - 0.2, z, 0, 0, PI / 2, { seg: 10 }); for (const s of [-1, 1]) b.flat([[[0, h, z + s * 0.8 + 0.24], [0, h, z + s * 0.8 - 0.24], [0, h - 0.5, z + s * 0.8]]], s > 0 ? ROM.purple : ROM.red); }
  return b.build({ material: MAT.double, receive: false });
});
// The aqueduct: two rows of arches carrying water along the top, running the whole length of the stretch at x.
const aqueductInto = (b, x) => {
  for (let i = 0; i < 5; i++) archWallInto(b, x, 0, -4 - i * 8, 8.02, 6.4, 1.6, i % 2 ? ROM.brick : 0xd07040, 1.2, 3.0, PI / 2, { grad: 0.85 });
  b.box(1.9, 0.3, CHUNK, ROM.stone, x, 6.55, -CHUNK / 2);
  for (let i = 0; i < 10; i++) archWallInto(b, x, 6.7, -2 - i * 4, 4.02, 3.0, 1.3, ROM.stuccoD, 0.6, 1.3, PI / 2, { grad: 0.9 });
  b.box(1.7, 0.4, CHUNK, ROM.stone, x, 9.9, -CHUNK / 2).box(0.9, 0.1, CHUNK, ROM.water, x, 10.12, -CHUNK / 2);
};
// The arena: three rings of arches, one on top of another, with flags flying round the top.
const arenaInto = (b, cx, cz) => {
  const R = 10, N = 18, w = 2 * R * Math.sin(PI / N) + 0.06, ap = R * Math.cos(PI / N);
  b.cyl(R - 0.5, R - 0.5, 9.8, 0x6a4a3a, cx, 4.9, cz, 0, 0, 0, { seg: 18 });
  for (let i = 0; i < N; i++) {
    const a = (i + 0.5) * 2 * PI / N; if (Math.sin(a) - Math.cos(a) < -0.45) continue;
    for (let t = 0; t < 3; t++) archWallInto(b, cx + Math.cos(a) * ap, t * 3.2, cz + Math.sin(a) * ap, w, 3.2, 0.8, t === 1 ? 0xf0c090 : 0xfaead8, 0.62, 1.5, PI / 2 - a, { grad: 0.92 });
    if (i % 2) b.cyl(0.05, 0.05, 2.2, ROM.bark, cx + Math.cos(a) * R, 12.2, cz + Math.sin(a) * R, 0, 0, 0, { seg: 4 }).box(0.9, 0.5, 0.04, i % 4 === 1 ? ROM.red : ROM.gold, cx + Math.cos(a) * R + 0.48, 13.0, cz + Math.sin(a) * R);
  }
  for (let t = 1; t < 4; t++) b.cyl(R + 0.2, R + 0.2, 0.3, 0xe0c8b0, cx, t * 3.2, cz, 0, 0, 0, { seg: 18 });
  b.cyl(R, R, 1.4, ROM.stone, cx, 10.4, cz, 0, 0, 0, { seg: 18, grad: 0.95 }).cyl(R + 0.2, R + 0.2, 0.2, 0xe0c8b0, cx, 11.15, cz, 0, 0, 0, { seg: 18 });
};
// The race track: sand round a long stone barrier with golden markers on it, a turning post at each end, and a stand full of geese.
const circusInto = (b, cx, cz) => {
  b.sph(1, 0xf0dca8, cx, 0, cz, 8.6, 0.06, 15.2, { seg: 16 }).box(1.5, 0.9, 13, ROM.stone, cx, 0.45, cz, 0, 0, 0, { grad: 0.9 }).box(1.56, 0.2, 13.06, ROM.red, cx, 0.6, cz);
  for (let i = 0; i < 5; i++) b.cyl(0.14, 0.16, 1.3, ROM.stone, cx, 1.55, cz - 4.8 + i * 2.4, 0, 0, 0, { seg: 7 }).sph(0.3, ROM.gold, cx, 2.4, cz - 4.8 + i * 2.4, 0.8, 1.1, 0.8, { seg: 7 });
  for (const sz of [-1, 1]) for (let q = 0; q < 3; q++) b.cone(0.3, 2.2, ROM.gold, cx + (q - 1) * 0.6, 1.1, cz + sz * 7.6, 0, 0, 0, { seg: 7 });
  gooseInto(b, cx, 0.9, cz, 1.4, { col: ROM.gold, wreath: true, ry: -PI / 2 });
  for (let t = 0; t < 3; t++) b.box(1.5, 0.9 + t * 0.9, 22, t % 2 ? ROM.stoneD : ROM.stone, cx + 9.8 + t * 1.5, (0.9 + t * 0.9) / 2, cz);
  for (let i = 0; i < 16; i++) { const t = i % 3, x = cx + 9.8 + t * 1.5, y = 0.9 + t * 0.9, z = cz - 9.6 + i * 1.28; b.sph(0.34, 0xffffff, x, y + 0.34, z, 1, 1, 1, { seg: 6 }).sph(0.2, 0xffffff, x - 0.1, y + 0.82, z, 1, 1, 1, { seg: 6 }).cone(0.07, 0.2, ROM.beak, x - 0.34, y + 0.8, z, 0, 0, PI / 2, { seg: 4 }); if (i % 4 === 0) b.box(0.4, 0.3, 0.03, i % 8 ? ROM.gold : ROM.red, x - 0.1, y + 1.3, z + 0.3); }
  b.box(4.6, 0.12, 22.4, ROM.red, cx + 11.4, 5.4, cz, 0, 0, -0.2);
  for (const sz of [-1, 0, 1]) b.cyl(0.08, 0.08, 5.6, ROM.bark, cx + 13.5, 2.8, cz + sz * 10.8, 0, 0, 0, { seg: 5 });
};
// A fountain: a wide stone bowl, a smaller one above it, a golden goose on top and water tumbling down.
const fountainInto = (b, x, z) => {
  b.cyl(2.3, 2.4, 0.6, ROM.stone, x, 0.3, z, 0, 0, 0, { seg: 14, grad: 0.9 }).cyl(2.1, 2.1, 0.04, ROM.water, x, 0.6, z, 0, 0, 0, { seg: 14 }).tor(2.25, 0.12, ROM.stoneD, x, 0.6, z, PI / 2, 0, 0, { seg: 14, tseg: 4 });
  b.cyl(0.36, 0.5, 1.4, ROM.stone, x, 1.3, z, 0, 0, 0, { seg: 9 }).cyl(1.15, 0.3, 0.34, ROM.stone, x, 2.1, z, 0, 0, 0, { seg: 12 }).cyl(1.05, 1.05, 0.04, ROM.water, x, 2.27, z, 0, 0, 0, { seg: 12 }).cyl(0.2, 0.26, 0.5, ROM.stone, x, 2.5, z, 0, 0, 0, { seg: 8 });
  gooseInto(b, x, 2.74, z, 0.9, { col: ROM.gold });
  for (let i = 0; i < 8; i++) { const a = i * 0.785; for (let q = 0; q < 4; q++) b.sph(0.1 - q * 0.012, 0xd8f4ff, x + Math.cos(a) * (1.15 + q * 0.2), 2.2 - q * q * 0.17, z + Math.sin(a) * (1.15 + q * 0.2), 1, 1.3, 1, { seg: 4, glow: true }); }
};
// A round hall under a great green dome with a golden eye in the top, and a porch of columns hung with red banners. It faces +z.
const domeTempleInto = (b) => {
  b.cyl(5, 5, 5.6, ROM.stucco, 0, 2.8, -3, 0, 0, 0, { seg: 16, grad: 0.9 }).cyl(5.3, 5.3, 0.5, ROM.stone, 0, 5.75, -3, 0, 0, 0, { seg: 16 }).sph(5, 0x8fbfa8, 0, 6.0, -3, 1, 0.62, 1, { seg: 14, grad: 0.85 });
  for (let i = 1; i < 3; i++) b.cyl(5.15 - i * 0.7, 5.15 - i * 0.7, 0.4, 0x7aa890, 0, 6.0 + i * 0.5, -3, 0, 0, 0, { seg: 16 });
  b.cyl(0.9, 0.9, 0.16, ROM.gold, 0, 9.1, -3, 0, 0, 0, { seg: 10, glow: true, grad: 0.9 });
  b.box(7.4, 0.5, 4, ROM.stone, 0, 0.25, 3.2).box(4.6, 4.5, 2.6, ROM.stucco, 0, 2.75, 2.2).box(1.7, 3.3, 0.1, ROM.bronze, 0, 2.15, 3.52).box(0.06, 3.3, 0.12, 0x9a6a2a, 0, 2.15, 3.54);
  for (let i = 0; i < 4; i++) b.cyl(0.34, 0.38, 4.3, ROM.stone, -2.7 + i * 1.8, 2.65, 4.5, 0, 0, 0, { seg: 9, grad: 0.9 }).box(0.9, 0.2, 0.9, ROM.stoneD, -2.7 + i * 1.8, 4.9, 4.5).box(0.9, 0.2, 0.9, ROM.stoneD, -2.7 + i * 1.8, 0.6, 4.5);
  b.box(6.9, 0.5, 3.8, ROM.stone, 0, 5.25, 3.3).prism(7.3, 1.5, 4, ROM.stuccoD, 0, 5.5, 3.3, 0).box(7.5, 0.14, 4.2, ROM.roofD, 0, 5.5, 3.3).tor(0.4, 0.08, ROM.gold, 0, 6.0, 5.32, 0, 0, 0, { seg: 10, tseg: 4 });
  for (const sx of [-1, 1]) b.box(0.8, 2.2, 0.05, ROM.red, sx * 1.8, 3.4, 4.5).box(0.86, 0.1, 0.07, ROM.gold, sx * 1.8, 4.5, 4.5).cone(0.4, 0.5, ROM.red, sx * 1.8, 2.06, 4.5, PI, 0, 0, { seg: 3 });
  for (const sx of [-1, 1]) cypressInto(b, sx * 5.6, 0, 3.4, 1.7);
};
// Everything that stands still in one stretch of Ancient Rome, as one model.
const romeSet = (k) => prefab('romeSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(3010 + k);
  const near = (x, z, cx, cz, r) => (x - cx) ** 2 + (z - cz) ** 2 < r * r, aq = (x) => x < -23.5 && x > -29;
  if (k === 0) {
    // the arena, and the road the soldiers march down (populate adds them)
    hmFar(b, 0.75, () => romeGroundInto(b, rng, (x, z) => aq(x) || near(x, z, 24, -20, 12.5) || near(x, z, -9.5, -15, 5.5) || near(x, z, -18, -30, 5) || near(x, z, -17, -5, 4.5)));
    arenaInto(b, 24, -20);
    b.at(-18, 0, -30, PI / 2, () => hmFar(b, 0.8, () => insulaInto(b, 5.4, 6.6, 4.4, 0xf0b890, 0))); b.at(-17.5, 0, -5, PI / 2, () => hmFar(b, 0.8, () => insulaInto(b, 4.8, 5.4, 4, ROM.stucco, 2)));
  } else if (k === 1) {
    // the race track, and a street of houses with a fountain
    hmFar(b, 0.75, () => romeGroundInto(b, rng, (x, z) => aq(x) || (x > 8 && x < 33) || (x < -12 && x > -20 && z < -7 && z > -25) || near(x, z, -10.5, -31, 4)));
    circusInto(b, 17.5, -20);
    b.at(-16.5, 0, -11, PI / 2, () => hmFar(b, 0.8, () => insulaInto(b, 5, 8.2, 4.6, 0xf4dcb4, 1))); b.at(-16.5, 0, -15.8, PI / 2, () => hmFar(b, 0.8, () => insulaInto(b, 4.6, 5.4, 4.4, 0xe89a78, 2))); b.at(-16.7, 0, -20.9, PI / 2, () => hmFar(b, 0.8, () => insulaInto(b, 5.4, 6.8, 4.8, 0xf0c88c, 0)));
    fountainInto(b, -11.2, -31);
  } else {
    // the round hall with the green dome; the mill stands across the way (populate adds it)
    hmFar(b, 0.75, () => romeGroundInto(b, rng, (x, z) => aq(x) || near(x, z, 17.5, -22, 10) || near(x, z, -19, -18, 7) || near(x, z, -10.5, -6, 4)));
    b.at(18, 0, -22, -PI / 2, () => domeTempleInto(b));
    fountainInto(b, -11.2, -6);
  }
  aqueductInto(b, -26);
  return b.build({ cast: true, receive: true });
});
// Soldiers on the march: six geese in helmets with red shields, and one out in front carrying the golden eagle. They face +z.
const legion = () => prefab('gooseLegion', () => {
  const b = new Builder(0.88);
  for (let r = 0; r < 3; r++) for (const sx of [-1, 1]) { gooseInto(b, sx * 0.9, 0, -r * 1.8, 1.6, { helmet: true }); shieldInto(b, sx * 1.55, 0.1, -r * 1.8 + 0.2, -0.1, sx * 0.5, 1.25); }
  gooseInto(b, 0, 0, 2.2, 1.8, { helmet: true });
  b.cyl(0.05, 0.05, 4.2, ROM.bark, 0.75, 2.1, 2.3, 0, 0, 0, { seg: 5 }).box(1.0, 0.8, 0.05, ROM.red, 0.75, 3.5, 2.34).box(1.06, 0.08, 0.07, ROM.gold, 0.75, 3.92, 2.34).tor(0.22, 0.05, ROM.gold, 0.75, 3.5, 2.38, 0, 0, 0, { seg: 9, tseg: 3 }).sph(0.24, ROM.gold, 0.75, 4.4, 2.3, 0.9, 1.1, 0.9, { seg: 7 }).sph(0.15, ROM.gold, 0.75, 4.7, 2.36, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) b.sph(0.34, ROM.gold, 0.75 + sx * 0.4, 4.52, 2.28, 1, 0.6, 0.25, { seg: 6 });
  return b.build({ cast: true, receive: false });
});
// A racing chariot: a red and gold car, a goose in a helmet driving, and two geese running in front. It goes nose (+x) first.
const chariot = () => prefab('raceChariot', () => {
  const b = new Builder(0.88);
  b.box(1.3, 0.12, 1.3, ROM.bark, -0.9, 0.6, 0).box(0.12, 0.9, 1.4, ROM.red, -0.3, 1.1, 0).box(0.14, 0.12, 1.5, ROM.gold, -0.3, 1.6, 0).cyl(0.05, 0.05, 2.2, ROM.bark, 0.8, 0.62, 0, 0, 0, PI / 2, { seg: 5 });
  for (const sz of [-1, 1]) {
    b.box(1.2, 0.7, 0.1, ROM.red, -0.85, 1.0, sz * 0.68).box(1.2, 0.1, 0.12, ROM.gold, -0.85, 1.38, sz * 0.68);
    b.tor(0.55, 0.08, ROM.gold, -0.95, 0.55, sz * 0.84, 0, 0, 0, { seg: 12, tseg: 4 }).sph(0.12, ROM.gold, -0.95, 0.55, sz * 0.9, 1, 1, 1, { seg: 6 });
    for (let i = 0; i < 4; i++) b.box(0.07, 1.06, 0.05, ROM.bronze, -0.95, 0.55, sz * 0.84, 0, 0, i * 0.785);
    gooseInto(b, 2.1, 0, sz * 0.62, 1.5, { ry: PI / 2 });
    b.box(2.2, 0.04, 0.04, ROM.red, 0.85, 1.05, sz * 0.62, 0, 0, -0.2);
  }
  gooseInto(b, -0.85, 0.66, 0, 1.4, { helmet: true, ry: PI / 2, wave: true });
  b.box(0.9, 0.06, 0.7, ROM.red, -1.95, 1.55, 0, 0, 0, 0.3);
  return b.build({ cast: true, receive: false });
});
// A mill: a small house with a tiled roof, a pond, and a big water wheel on the front (the part named 'whirl' turns). It faces +z.
const waterMill = () => prefab('romeMill', () => {
  const g = new THREE.Group(), b = new Builder(0.88);
  b.at(0, 0, -2.4, 0, () => insulaInto(b, 4.6, 4.4, 4));
  b.cyl(3.0, 3.0, 0.08, ROM.water, 0.4, 0.04, 2.4, 0, 0, 0, { seg: 12 }).tor(3.0, 0.2, ROM.stoneD, 0.4, 0.06, 2.4, PI / 2, 0, 0, { seg: 12, tseg: 4 }).cyl(0.14, 0.14, 1.6, ROM.bark, 2.6, 2.3, 0.3, PI / 2, 0, 0, { seg: 6 });
  b.box(0.7, 0.3, 5, ROM.stone, 2.6, 4.5, -1.6).box(0.4, 0.06, 5, ROM.water, 2.6, 4.67, -1.6).box(0.3, 1.6, 0.3, ROM.stone, 2.6, 3.6, -3.6);
  g.add(b.build({ cast: true, receive: false }));
  const w = new Builder(0.9);
  for (const z of [-0.3, 0.3]) w.tor(1.9, 0.09, ROM.bark, 0, 0, z, 0, 0, 0, { seg: 16, tseg: 4 });
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; if (i < 4) w.box(0.08, 3.8, 0.08, ROM.bark, 0, 0, -0.3, 0, 0, a).box(0.08, 3.8, 0.08, ROM.bark, 0, 0, 0.3, 0, 0, a); w.box(0.6, 0.06, 0.7, 0xa87848, Math.cos(a) * 1.95, Math.sin(a) * 1.95, 0, 0, 0, a); }
  w.cyl(0.22, 0.22, 0.8, ROM.gold, 0, 0, 0, PI / 2, 0, 0, { seg: 8 });
  const m = w.build({ cast: true, receive: false }); m.name = 'whirl'; m.position.set(2.6, 2.3, 1.0); g.add(m);
  return g;
});
// The way in: a great stone arch with a red panel across the top and golden geese standing on it.
const triumphGate = () => prefab('triumphGate', () => {
  const b = new Builder(0.9);
  archWallInto(b, 0, 0, 0, 14.4, 10.0, 2.2, 0xfff0e0, 2.4, 4.2, 0, { grad: 0.88 });
  b.box(15, 0.5, 2.6, 0xe8d0bc, 0, 10.25, 0).box(13.6, 1.7, 2.0, 0xfff0e0, 0, 11.35, 0, 0, 0, 0, { grad: 0.92 }).box(14.4, 0.4, 2.4, 0xe8d0bc, 0, 12.4, 0);
  b.box(4.6, 1.1, 0.08, ROM.red, 0, 11.35, 1.03).box(4.9, 0.12, 0.1, ROM.gold, 0, 11.96, 1.03).box(4.9, 0.12, 0.1, ROM.gold, 0, 10.74, 1.03).box(0.9, 1.3, 0.4, 0xe8d0bc, 0, 9.4, 1.0);
  for (const sx of [-1, 1]) {
    b.box(1.0, 0.5, 1.0, 0xe8d0bc, sx * 6.0, 0.25, 1.4).cyl(0.34, 0.38, 8.6, ROM.stuccoD, sx * 6.0, 4.8, 1.4, 0, 0, 0, { seg: 9, grad: 0.9 }).box(0.9, 0.3, 0.9, ROM.gold, sx * 6.0, 9.25, 1.4);
    b.tor(0.46, 0.1, ROM.gold, sx * 4.4, 11.35, 1.06, 0, 0, 0, { seg: 10, tseg: 4 });
    gooseInto(b, sx * 4.6, 12.6, 0.2, 1.3, { col: ROM.gold, ry: sx * -0.3 });
    b.cyl(0.06, 0.06, 2.6, ROM.bark, sx * 6.9, 13.9, 0, 0, 0, 0, { seg: 5 }).box(1.2, 0.6, 0.04, ROM.red, sx * 6.9 + 0.64, 14.8, 0);
  }
  gooseInto(b, 0, 12.6, 0, 2.0, { col: ROM.gold, wreath: true, wave: true });
  // swags of laurel along the top of the arch, and what is carved on it
  for (let q = 0; q < 4; q++) for (let i = 0; i < 9; i++) { const u = i / 8; b.sph(0.2, i % 4 === 2 ? 0xffb83a : i % 2 ? 0x5fa04a : 0x86bc60, -5.4 + (q + u) * 2.7, 10.1 - Math.sin(u * PI) * 0.5, 1.3, 1.3, 0.8, 0.8, { seg: 5 }); }
  const g = new THREE.Group(), s = signMesh('HONKUS MAXIMUS', 6.6, 1.15, '#ffe9b0', '#b8282a', '#f2c230'); s.position.set(0, 11.35, 1.16); g.add(b.build({ cast: true, receive: false }), s); return g;
});

// ---------- Izzi World ----------
// A sunny dog park: grass either side of the boards with a white fence, paw prints and daisies, and in each stretch something
// a border collie would love: a giant kennel, a field of sheep to round up, an agility course, a pond shaped like a dog bowl.
const IZG = { a: 0x93b56c, b: 0x7fa65c, deep: 0x5f8a48, leaf: [0x6a9a50, 0x8cb868], path: 0xecd8b0, pathD: 0xc8ac7c };
const DOGS = [{ fur: 0xb8743a, white: 0xf6e0c0 }, { fur: 0xf4ead8, white: 0xffffff }, { fur: 0x8a8f9c, white: 0xf0f2f6 }, { fur: 0xd8a860, white: 0xfff0d8 }];
const izziGroundInto = (b, rng, clear, k) => {
  for (const sd of [-1, 1]) {
    b.box(46, 3.6, CHUNK, IZG.b, sd * (DECK_HALF + 23), -1.84, -CHUNK / 2);
    // the lawn, mown in broad stripes, with a rough edge of longer grass further out
    for (let i = 0; i < 10; i++) if (i % 2) hmLay(b, sd * 4.84, sd * 27, -i * 4, -i * 4 - 4, 0.0, IZG.a);
    hmLay(b, sd * 27, sd * 50, 0, -CHUNK, 0.01, 0x6f9a50);
    for (let i = 0; i < 20; i++) b.box(0.34, 0.18, 1.9, i % 2 ? 0xffffff : 0xdfe4ea, sd * (DECK_HALF + 0.17), 0.03, -1 - i * 2, 0, 0, 0, { sharp: true });
    // a picket fence along the edge of the boards; every other post is a bone standing on end
    for (let i = 0; i < 20; i++) {
      const z = -1 - i * 2, x = sd * (DECK_HALF + 0.95);
      if (i % 2) { b.cyl(0.075, 0.085, 0.9, IZ.bone, x, 0.45, z, 0, 0, 0, { seg: 6, sharp: true, open: true }); for (const q of [-1, 1]) b.sph(0.115, IZ.bone, x, 0.95, z + q * 0.09, 1, 1, 1, { seg: 5 }); }
      else for (const q of [-0.45, 0, 0.45]) b.box(0.06, 0.72, 0.2, 0xffffff, x, 0.38, z + q, 0, 0, 0, { sharp: true }).add(new THREE.ConeGeometry(0.14, 0.14, 4), 0xffffff, x, 0.81, z + q, 0, PI / 4, 0, 0.3, 1, 1);
    }
    for (const y of [0.28, 0.62]) b.box(0.05, 0.09, CHUNK, 0xeef2f6, sd * (DECK_HALF + 0.9), y, -CHUNK / 2);
    // a sandy walk winding along behind the fence, with darker edges and paw prints down it
    const px = (z) => sd * (9.3 + Math.sin(z * PI / 20 + (sd > 0 ? 0 : 2)) * 1.1), pts = [];
    for (let i = 0; i <= 14; i++) pts.push([px(-i * CHUNK / 14), -i * CHUNK / 14]);
    hmPath(b, sd > 0 ? pts : pts, 2.1, 0.014, IZG.pathD); hmPath(b, pts, 1.75, 0.022, IZG.path);
    for (let i = 0; i < 15; i++) { const z = -1.5 - i * 2.6; const p0 = px(z) + (i % 2 ? 0.32 : -0.32); hmPatch(b, p0, z, 0.12, 0.1, 0.035, 0xb8946a, 6); for (const q of [-1, 0, 1]) hmPatch(b, p0 + q * 0.13, z - 0.17 + Math.abs(q) * 0.05, 0.05, 0.06, 0.035, 0xb8946a, 5); }
    // flower beds against the fence, and tufts and daisies in the grass
    const beds = sd > 0 ? [-6.5, -25] : [-15, -35];
    for (const z of beds) hmBed(b, sd * 6.5, z, 0.62, 2.1, [[0xff6f7f, 0xffffff, 0xffd23f], [0x6f9aff, 0xffffff, 0xff9ad0], [0xffa040, 0xffe27a, 0xff6f7f]][(k + (sd > 0 ? 0 : 1)) % 3], 10, rng, 0x5a9a4c);
    for (let i = 0; i < 16; i++) { const x = sd * (5.9 + rng() * 13), z = -rng() * CHUNK; if (Math.abs(x - px(z)) > 1.3 && !clear(x, z)) hmTuft(b, x, 0, z, 0.34 + rng() * 0.2, i % 2 ? 0x6a9a4c : 0x9cc474, i); }
    for (let i = 0; i < 12; i++) { const x = sd * (5.9 + rng() * 12), z = -rng() * CHUNK; if (Math.abs(x - px(z)) > 1.3 && !clear(x, z)) hmBloom(b, x, 0.1, z, 0.12, i % 3 ? 0xffffff : 0xffb0d0, 0xffc928, 0.25); }
    // trees in their own shade, some of them full of lost tennis balls
    for (let i = 0; i < 4; i++) {
      const x = sd * (13 + (i % 2) * 6 + rng() * 5), z = -4 - i * 10 - rng() * 4;
      if (clear(x, z)) continue;
      if (i % 2) { hmPatch(b, x, z, 2.0, 2.0, 0.03, IZG.deep); ballTreeInto(b, x, 0, z, 1.35 + rng() * 0.3, true); } else hmTree(b, x, z, 1.25 + rng() * 0.4, IZG.leaf);
    }
    // two of the other dogs, come to the fence to watch Robyn go by
    for (let i = 0; i < 2; i++) { const z = (sd > 0 ? -13 : -23) - i * 1.0, d = DOGS[(k * 2 + i + (sd > 0 ? 0 : 1)) % 4]; hmFar(b, 0.75, () => izziInto(b, sd * 6.15, 0, z, 0.95 - i * 0.12, { ry: -sd * PI / 2 + sd * 0.75, ...d })); }
    // rolling hills, near ones and far ones, with little woods on them
    for (let i = 0; i < 2; i++) {
      const hx = sd * (40 + rng() * 5), hz = -10 - i * 20; b.sph(12, i % 2 ? 0x84ac60 : 0x769f56, hx, -3.6, hz, 1.1, 0.42, 0.9, { seg: 10, grad: 0.8 });
      b.sph(17 + rng() * 4, i % 2 ? 0x6c9a5c : 0x7aa868, sd * (62 + rng() * 6), -3, hz - 6, 1.2, 0.55 + rng() * 0.15, 1, { seg: 10, grad: 0.75 });
      for (let q = 0; q < 4; q++) { const tx = hx - sd * 5 + q * sd * 2.6, tz = hz + ((q * 7) % 4 - 1.5) * 1.8; b.sph(1.2 + (q % 3) * 0.3, q % 2 ? 0x5a8a4c : 0x6f9f58, tx, 1.35 - Math.abs(q - 2) * 0.3, tz, 1, 1, 1, { seg: 7, grad: 0.7 }); }
    }
  }
};
// A sheep pen: a wooden fence round a patch of grass. w across x and d along z, centred on (x, z).
const penInto = (b, x, z, w, d) => {
  for (const [px, pz, l, ry] of [[x, z - d / 2, w, 0], [x, z + d / 2, w, 0], [x - w / 2, z, d, PI / 2], [x + w / 2, z, d, PI / 2]]) {
    b.at(px, 0, pz, ry, () => { for (const y of [0.4, 0.8]) b.box(l, 0.1, 0.08, IZ.wood, 0, y, 0); for (let i = 0; i <= Math.round(l / 1.5); i++) b.box(0.12, 1.0, 0.12, IZ.woodD, -l / 2 + i * l / Math.round(l / 1.5), 0.5, 0); });
  }
};
// A giant kennel for a giant dog, with a bowl and a ball outside. It faces +z.
const bigKennelInto = (b) => {
  // a grand red house for a dog: planked walls, a shingled roof, lit windows with flower boxes, and somebody asleep on the step
  const W = 5.4, D = 4.8, H = 3.5, F = D / 2;
  b.box(W + 0.5, 0.3, D + 0.6, 0xd8ccb8, 0, 0.15, 0.1).box(W, H, D, IZ.redD, 0, H / 2 + 0.2, 0, 0, 0, 0, { grad: 0.85 }).prism(W, 2.7, D - 0.1, IZ.red, 0, H + 0.2, 0, 0);
  for (let i = 0; i < 9; i++) { const y = 0.5 + i * 0.38; b.box(W + 0.06, 0.33, D + 0.06, i % 2 ? IZ.red : 0xec6250, 0, y, 0, 0, 0, 0, { sharp: true }); }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) b.box(0.3, H, 0.3, 0xffffff, sx * W / 2, H / 2 + 0.25, sz * F);
    b.box(0.26, 4.3, 0.24, 0xffffff, sx * 1.58, H + 1.42, F + 0.32, 0, 0, sx * 0.785);
    for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; b.box(0.72, 0.16, D + 0.9, i % 2 ? IZ.blue : 0x5f98e8, sx * (0.25 + t * 2.95), H + 3.0 - t * 2.85, 0, 0, 0, -sx * 0.72, { sharp: true }); }
    // a window either side of the door, with a box of flowers under it
    const x = sx * 1.85; b.box(0.95, 1.0, 0.1, 0xfff0b8, x, 2.05, F + 0.04, 0, 0, 0, { glow: true, grad: 0.9 }).box(1.12, 0.12, 0.16, 0xffffff, x, 2.6, F + 0.06).box(0.1, 1.05, 0.16, 0xffffff, x, 2.05, F + 0.06).box(1.0, 0.08, 0.16, 0xffffff, x, 2.05, F + 0.06).box(1.2, 0.3, 0.4, IZ.wood, x, 1.38, F + 0.22);
    for (let i = 0; i < 5; i++) b.sph(0.16, i % 2 ? 0xff8fb8 : 0xffffff, x - 0.44 + i * 0.22, 1.62, F + 0.26, 1, 0.9, 1, { seg: 6 });
  }
  b.box(0.4, 0.3, D + 1.0, IZ.blueD, 0, H + 3.05, 0).box(0.8, 1.7, 0.8, 0xc8785a, 1.5, H + 2.6, -1.2).box(1.0, 0.2, 1.0, 0xffffff, 1.5, H + 3.5, -1.2);
  b.box(1.5, 1.7, 0.1, 0x33222c, 0, 1.15, F + 0.05).cyl(0.75, 0.75, 0.1, 0x33222c, 0, 2.0, F + 0.05, PI / 2, 0, 0, { seg: 16 }).tor(0.85, 0.12, 0xffffff, 0, 2.0, F + 0.1, 0, 0, 0, { arc: PI, seg: 14, tseg: 4 });
  for (const sx of [-1, 1]) b.box(0.2, 1.75, 0.16, 0xffffff, sx * 0.85, 1.15, F + 0.08);
  boneInto(b, 0, 3.2, F + 0.3, 1.5, 0.24); boneInto(b, 0, H + 3.5, F + 0.1, 0.8, 0.15, IZ.gold);
  b.box(1.9, 0.18, 0.8, 0xe8dcc8, 0, 0.12, F + 0.6);
  izziInto(b, 0.1, 0.2, F + 0.45, 1.5, { ry: 0.15 });
  bowlInto(b, 2.3, 0, 3.6, 0.62, IZ.blue); boneInto(b, 2.3, 0.62, 3.6, 0.5, 0.1);
  tennisBallInto(b, -2.6, 0.55, 3.4, 0.55, 0.4);
  for (let i = 0; i < 3; i++) hmPatch(b, (i % 2) * 0.25 - 0.1, F + 1.5 + i * 0.95, 0.5, 0.38, 0.03, 0xf4e8d0, 9);
};
// An agility course: hurdles, a tyre to jump through, weaving poles and a see-saw, all along x. It faces +z.
const agilityInto = (b) => {
  // the dog show: a ring of striped rope, an A-frame to run over, a tunnel, two jumps, and the winners' podium
  hmLay(b, -8.6, 8.6, 3.0, -3.2, 0.02, 0xa8c47c);
  for (let i = 0; i < 9; i++) { const x = -8.4 + i * 2.1; b.cyl(0.06, 0.08, 0.95, 0xffffff, x, 0.47, 3.1, 0, 0, 0, { seg: 6 }).sph(0.1, IZ.red, x, 1.0, 3.1, 1, 1, 1, { seg: 6 }); if (i < 8) for (let q = 0; q < 6; q++) b.box(0.36, 0.05, 0.05, q % 2 ? IZ.red : 0xffffff, x + 0.175 + q * 0.35, 0.82 - Math.sin((q + 0.5) / 6 * PI) * 0.14, 3.1, 0, 0, 0, { sharp: true }); }
  // the A-frame
  for (const sx of [-1, 1]) { b.box(3.3, 0.16, 1.5, IZ.blue, -5.6 + sx * 1.15, 1.2, 0, 0, 0, -sx * 0.8); for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; b.box(0.12, 0.1, 1.5, IZ.gold, -5.6 + sx * (0.12 + t * 2.1), 2.34 - t * 2.15, 0, 0, 0, -sx * 0.8); } b.box(0.8, 0.18, 1.52, IZ.gold, -5.6 + sx * 2.0, 0.34, 0, 0, 0, -sx * 0.8); }
  b.at(-5.6, 2.4, 0, PI / 2, () => pupRunInto(b, 0, -0.05, 0, 1.6, 0, { scarf: 0xffd23f }));
  // the tunnel, all rings
  for (let i = 0; i < 9; i++) b.tor(0.78, 0.2, i % 2 ? 0xffd23f : IZ.red, -1.9 + i * 0.34, 0.62, -0.4, 0, PI / 2, 0, { seg: 14, tseg: 5 });
  b.cyl(0.7, 0.7, 0.05, 0x3a2028, 0.6, 0.62, -0.4, 0, 0, PI / 2, { seg: 12 }).sph(0.26, 0xb8743a, 0.98, 0.5, -0.4, 1, 0.95, 1, { seg: 9 }).sph(0.14, 0xf6e0c0, 1.2, 0.44, -0.34, 1, 0.8, 1, { seg: 7 }).sph(0.05, IZ.nose, 1.34, 0.5, -0.34, 1, 1, 1, { seg: 5 });
  for (const sz of [-1, 1]) b.sph(0.12, 0x8a5228, 0.94, 0.66, -0.4 + sz * 0.22, 1, 1.4, 0.6, { seg: 6 }).sph(0.04, IZ.eye, 1.2, 0.6, -0.36 + sz * 0.09, 0.6, 1, 1, { seg: 5 });
  // a jump, with stripy wings
  for (const sz of [-1, 1]) for (let i = 0; i < 4; i++) b.box(0.2, 0.36, 0.5, i % 2 ? 0xffffff : IZ.blue, 2.6, 0.2 + i * 0.36, sz * 1.2);
  for (const y of [0.5, 0.95]) hmPole(b, 0.07, 2.0, [IZ.red, 0xffffff], 4, 6, 2.6, y, 0, PI / 2, 0, 0);
  // the podium
  for (const [x, h, c, n] of [[5.0, 1.0, 0xe8eef4, 1], [6.3, 1.5, IZ.gold, 0], [7.6, 0.75, 0xd89058, 2]]) { b.box(1.26, h, 1.4, c, x, h / 2, -0.3, 0, 0, 0, { grad: 0.85 }).box(1.3, 0.12, 1.46, 0xffffff, x, h, -0.3); for (let q = 0; q <= n; q++) b.box(0.1, 0.4, 0.04, IZ.red, x + (q - n / 2) * 0.2, h * 0.5, 0.42); izziInto(b, x, h + 0.05, -0.35, 1.25, n ? DOGS[n] : {}); }
};
// A pond shaped like a big dog bowl, with a bone fountain in the middle.
const bowlPondInto = (b, x, z) => {
  b.cyl(3.6, 3.9, 0.7, IZ.blue, x, 0.35, z, 0, 0, 0, { seg: 24, grad: 0.85 }).tor(3.6, 0.22, IZ.blueD, x, 0.7, z, PI / 2, 0, 0, { seg: 24, tseg: 5 }).cyl(3.4, 3.4, 0.04, 0x8fd8f8, x, 0.62, z, 0, 0, 0, { seg: 24 });
  b.box(2.4, 0.5, 0.04, 0xffffff, x, 0.35, z + 3.75).box(2.2, 0.38, 0.05, IZ.red, x, 0.35, z + 3.76);
  for (const sx of [-1, 1]) pawPrintInto(b, x + sx * 0.7, 0.35, z + 3.8, 0.16, 0xffffff);
  b.cyl(0.3, 0.4, 1.0, IZ.bone, x, 1.0, z, 0, 0, 0, { seg: 10 });
  boneInto(b, x, 1.9, z, 1.0, 0.18);
  for (let i = 0; i < 6; i++) { const a = i * 1.047; for (let q = 1; q < 5; q++) b.sph(0.12 - q * 0.015, 0xd8f4ff, x + Math.cos(a) * q * 0.32, 2.1 + q * 0.2 - q * q * 0.12, z + Math.sin(a) * q * 0.32, 1, 1, 1, { seg: 5, glow: true }); }
};
// A street of little kennels in different colours, each with its own dog asleep in the doorway.
const kennelRowInto = (b, x, z) => {
  [IZ.red, IZ.blue, 0xffb347, 0x5fae56].forEach((c, i) => {
    kennelInto(b, x, 0, z - i * 3, 1.2, c, PI / 2);
    b.sph(0.22, [0xc8783a, 0xffffff, 0x2a2a33, 0xe0c080][i], x + 1.15, 0.16, z - i * 3, 1.4, 0.7, 1, { seg: 8 }).sph(0.12, [0xc8783a, 0xffffff, 0x2a2a33, 0xe0c080][i], x + 1.45, 0.2, z - i * 3 + 0.12, 1, 0.9, 1, { seg: 7 });
  });
};
const izziSet = (k) => prefab('izziSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(3110 + k);
  const near = (x, z, x0, z0, r) => Math.hypot(x - x0, z - z0) < r;
  const clear = k === 0 ? (x, z) => near(x, z, 14, -14, 7) || near(x, z, -14.5, -26, 7)
    : k === 1 ? (x, z) => near(x, z, -14, -14, 9.5) || near(x, z, 14, -26, 5)
      : (x, z) => near(x, z, -12, -20, 7) || near(x, z, 13, -12, 6.5);
  hmFar(b, 0.6, () => izziGroundInto(b, rng, clear, k));
  if (k === 0) {
    b.at(15, 0, -14, -PI / 2, () => hmFar(b, 0.66, () => bigKennelInto(b)));
    penInto(b, -15.5, -26, 8, 8);
    for (let i = 0; i < 5; i++) hmFar(b, 0.6, () => sheepInto(b, -18 + (i % 3) * 2.4 + rng(), 0, -28.5 + (i % 2) * 3 + rng(), 1.3, { ry: rng() * 6 }));
    hmFar(b, 0.7, () => izziInto(b, -10.9, 0, -23, 1.5, { ry: PI / 2 - 0.3 }));
  } else if (k === 1) {
    b.at(-14.2, 0, -14, PI / 2, () => hmFar(b, 0.52, () => agilityInto(b)));
    for (let i = 0; i < 3; i++) tennisBallInto(b, 12.5 + i * 1.4, 0.4, -24 - i * 1.7, 0.4, i);
    boneInto(b, 14, 0.4, -28, 2.6, 0.32, IZ.bone, 0.5);
  } else {
    hmFar(b, 0.58, () => { bowlPondInto(b, 14.8, -12); kennelRowInto(b, -12.6, -15); });
  }
  return b.build({ cast: true, receive: true });
});
// The big sign on the giant kennel.
const kennelSign = () => prefab('izziKennelSign', () => {
  const s = signMesh('IZZI', 2.1, 0.68, '#fff3d6', '#c8342c', '#3f7fd8');
  const g = new THREE.Group(); s.position.set(0, 0, 0); g.add(s); return g;
});
// The way in: two giant bones standing up, a bone across the top, and paw-print flags.
const boneArch = () => prefab('boneArch', () => {
  const b = new Builder(0.88), H = 5.6; b.detail = 0.6;      // (kept low, so that Big Izzi can be seen over it)
  for (const sx of [-1, 1]) {
    b.cyl(0.62, 0.72, 0.36, IZ.blue, sx * 5.3, 0.18, 0, 0, 0, 0, { seg: 14 }).tor(0.64, 0.06, IZ.gold, sx * 5.3, 0.36, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 });
    b.cyl(0.32, 0.36, H - 0.7, IZ.bone, sx * 5.3, (H - 0.1) / 2, 0, 0, 0, 0, { seg: 12 });
    for (const dx of [-1, 1]) b.sph(0.46, IZ.bone, sx * 5.3 + dx * 0.3, 0.72, 0, 1, 1, 1, { seg: 10 });
    b.tor(0.38, 0.1, C.red, sx * 5.3, 2.7, 0, PI / 2, 0, 0, { seg: 14, tseg: 5 }).cyl(0.2, 0.2, 0.07, IZ.gold, sx * 5.3, 2.38, 0.42, PI / 2, 0, 0, { seg: 12 });
    // a scarf of flowers climbing the post
    for (let i = 0; i < 9; i++) { const a = i * 0.9; b.sph(0.17, i % 3 ? 0x6fa856 : [0xff8fb8, 0xffffff, 0xffd23f][(i / 3) % 3], sx * 5.3 + Math.cos(a) * 0.36, 3.1 + i * 0.22, Math.sin(a) * 0.36, 1, 0.85, 1, { seg: 6 }); }
  }
  boneInto(b, 0, H, 0, 10.6, 0.38);
  for (let i = 0; i < 9; i++) {
    const x = -4 + i, y = H - 0.52 - Math.cos((i - 4) / 4 * 1.2) * 0.12;
    b.cone(0.3, 0.44, [IZ.red, IZ.blue, 0xffd23f][i % 3], x, y, 0, PI, 0, 0, { seg: 3 }).sph(0.07, 0xffffff, x, y + 0.06, 0.17, 1.2, 1, 0.4, { seg: 6 });
  }
  for (const sx of [-1, 1]) tennisBallInto(b, sx * 5.3, H + 0.95, 0, 0.62);
  return b.build({ cast: true, receive: false });
});
// Izzi World's lamp-posts: a bone standing on end with a red collar and tag, and two tennis balls lit up like lanterns.
const izziLamp = () => prefab('izziLamp', () => {
  const b = new Builder(0.86); b.detail = 0.6;
  b.cyl(0.22, 0.27, 0.26, IZ.blue, 0, 0.13, 0, 0, 0, 0, { seg: 12 }).tor(0.22, 0.035, IZ.gold, 0, 0.26, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 }).cyl(0.075, 0.1, 3.3, IZ.bone, 0, 1.95, 0, 0, 0, 0, { seg: 9 });
  for (const sx of [-1, 1]) {
    b.sph(0.16, IZ.bone, sx * 0.1, 0.42, 0, 1, 1, 1, { seg: 9 }).sph(0.17, IZ.bone, sx * 0.12, 3.92, 0, 1, 1, 1, { seg: 9 });
    b.tor(0.3, 0.035, IZ.red, sx * 0.3, 3.36, 0, 0, 0, sx > 0 ? 0 : PI / 2, { arc: PI / 2, seg: 8, tseg: 5 }).cyl(0.02, 0.02, 0.14, IZ.red, sx * 0.6, 3.3, 0, 0, 0, 0, { seg: 5 });
    b.cyl(0.07, 0.12, 0.08, IZ.gold, sx * 0.6, 3.22, 0, 0, 0, 0, { seg: 8 }).sph(0.19, 0xe6ff6a, sx * 0.6, 3.02, 0, 1, 1, 1, { seg: 10, glow: true, grad: 0.8 }).tor(0.192, 0.014, 0xffffff, sx * 0.6, 3.02, 0, 0.5, 0, 0.9, { seg: 10, tseg: 2 });
  }
  b.cyl(0.13, 0.13, 0.12, IZ.red, 0, 2.5, 0, 0, 0, 0, { seg: 10 }).cyl(0.1, 0.1, 0.03, IZ.gold, 0, 2.36, 0.12, PI / 2, 0, 0, { seg: 10 });
  b.sph(0.22, 0x6b4a2f, 0, 1.5, 0.2, 1, 0.7, 0.8, { seg: 8 }); for (let i = 0; i < 7; i++) b.sph(0.09, [0xff8fb8, 0xffffff, 0x6fa856, 0xffd23f][i % 4], Math.cos(i * 0.9) * 0.16, 1.63, 0.22 + Math.sin(i * 0.9) * 0.12, 1, 0.9, 1, { seg: 5 });
  return b.build({ cast: true });
});
// Between them, a washing line of neckerchiefs, bones and tennis balls.
const izziGarland = () => prefab('izziGarland', () => {
  const b = new Builder(1), N = 16, y = (t) => -2 * t * (1 - t), cols = [IZ.red, IZ.blue, 0xffd23f, 0xff8fb8];
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, tm = (t0 + t1) / 2, z = -tm * 20, h = y(tm);
    b.box(0.02, 0.02, Math.hypot(20 / N, y(t1) - y(t0)), IZ.red, 0, (y(t0) + y(t1)) / 2, z, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0, { sharp: true });
    if (i % 4 === 1) b.at(0, h - 0.17, z, PI / 2, () => { b.box(0.34, 0.1, 0.1, IZ.bone, 0, 0, 0, 0, 0, 0, { sharp: true }); for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.add(new THREE.OctahedronGeometry(0.11), IZ.bone, sx * 0.18, sy * 0.06, 0); });
    else if (i % 4 === 3) b.sph(0.16, IZ.ball, 0, h - 0.18, z, 1, 1, 1, { seg: 6 });
    else { const c = cols[(i / 2) % 4]; b.flat([[[0, h, z + 0.4], [0, h, z - 0.4], [0, h - 0.56, z]]], c).flat([[[0.012, h - 0.1, z + 0.3], [0.012, h - 0.1, z - 0.3], [0.012, h - 0.04, z]]], 0xffffff); for (const q of [-0.12, 0.12]) b.box(0.03, 0.07, 0.07, 0xffffff, 0, h - 0.2, z + q, PI / 4, 0, 0, { sharp: true }); }
  }
  return b.build({ material: MAT.double, receive: false });
});
// A frisbee sailing round and round the park.
const frisbee = () => prefab('frisbee', () => {
  const b = new Builder(0.9);
  b.cyl(0.6, 0.66, 0.1, 0xff4fa0, 0, 0, 0, 0, 0, 0, { seg: 18 }).tor(0.62, 0.05, 0xff8fc8, 0, 0.03, 0, PI / 2, 0, 0, { seg: 18, tseg: 3 });
  pawPrintInto(b, 0, 0.06, 0, 0.45, 0xffffff);
  return b.build({ cast: false, receive: false });
});
// A hot-air balloon that looks like a tennis ball.
const ballBalloon = () => prefab('ballBalloon', () => {
  const b = new Builder(0.9);
  tennisBallInto(b, 0, 3.2, 0, 2.2);
  b.box(1.0, 0.8, 1.0, IZ.wood, 0, 0, 0).box(1.06, 0.12, 1.06, IZ.woodD, 0, 0.4, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.02, 0.02, 1.6, 0x5a4a3a, sx * 0.45, 1.2, sz * 0.45, sz * 0.25, 0, -sx * 0.25, { seg: 3 });
  izziInto(b, 0, 0.4, 0.1, 0.6);
  return b.build({ cast: false, receive: false });
});

// ---------- Pixel World ----------
// Pixel the cat's own world: a cottage garden at golden hour. Grass and a low brick garden wall either side of the boards,
// flower beds and stepping stones, and in each stretch something a cat would love: a cottage with a cat flap and cats on
// the roof, a goldfish pond, a great cat tree, a heap of giant balls of wool, a fort made of cardboard boxes.
const PXG = { a: 0x96b064, b: 0x809e56, deep: 0x67804a, leaf: [0x6d8a4c, 0x90a65c], pink: [0xe88fb8, 0xffc4dc], stone: 0xe0d0c4, stoneD: 0xb8a49c };
// a stem of lavender in flower: a clump of them makes a bed that glows in the evening sun
const lavenderInto = (b, x, z, s) => { b.add(new THREE.IcosahedronGeometry(0.3 * s), 0x7f9a68, x, 0.16 * s, z, 0, x, 0, 1.2, 0.8, 1.2); for (let i = 0; i < 6; i++) { const a = i * 1.05 + x, q = i ? 0.2 * s : 0; b.add(new THREE.ConeGeometry(0.07 * s, 0.46 * s, 4), i % 2 ? 0x9a78d8 : 0xb89af0, x + Math.cos(a) * q, 0.55 * s + (i % 3) * 0.06, z + Math.sin(a) * q, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); } };
// a rose bush, round and full of flowers
const roseInto = (b, x, z, s, c) => { b.add(new THREE.IcosahedronGeometry(0.5 * s, 1), 0x5f8a4c, x, 0.36 * s, z, 0, z, 0, 1.1, 0.85, 1.1); for (let i = 0; i < 9; i++) { const a = i * 2.4, u = 0.95 - i * 0.09, q = Math.sqrt(1 - u * u); b.add(new THREE.IcosahedronGeometry(0.12 * s), i % 3 === 2 ? shadeHex(c, 1.25) : c, x + Math.cos(a) * q * 0.54 * s, (0.36 + u * 0.43) * s, z + Math.sin(a) * q * 0.54 * s, a, a, 0); } };
const pixelGroundInto = (b, rng, clear, k) => {
  for (const sd of [-1, 1]) {
    b.box(46, 3.6, CHUNK, PXG.b, sd * (DECK_HALF + 23), -1.84, -CHUNK / 2, 0, 0, 0, { sharp: true });
    // the lawn, cut in big soft squares like a picnic rug
    for (let i = 0; i < 10; i++) for (let q = 0; q < 6; q++) if ((i + q) % 2) hmLay(b, sd * (4.84 + q * 4), sd * (8.84 + q * 4), -i * 4, -i * 4 - 4, 0, PXG.a);
    hmLay(b, sd * 28.8, sd * 50, 0, -CHUNK, 0.01, 0x7a9450);
    for (let i = 0; i < 20; i++) b.box(0.34, 0.18, 1.9, i % 2 ? 0xfff4e4 : 0xe0d2c4, sd * (DECK_HALF + 0.17), 0.03, -1 - i * 2, 0, 0, 0, { sharp: true });
    // the garden wall: proper courses of bricks in warm mixed reds under a coping of rounded stones
    const wx = DECK_HALF + 0.9, face = sd * (wx - 0.256);
    b.box(0.5, 0.6, CHUNK, 0xa8604a, sd * wx, 0.3, -CHUNK / 2, 0, 0, 0, { sharp: true });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) { const z = -0.03 - i - (r % 2) * 0.5, z1 = Math.max(-CHUNK, z - 0.92), y = 0.03 + r * 0.19; b.flat(sd > 0 ? [[[face, y, z], [face, y + 0.16, z], [face, y + 0.16, z1]], [[face, y, z], [face, y + 0.16, z1], [face, y, z1]]] : [[[face, y, z], [face, y + 0.16, z1], [face, y + 0.16, z]], [[face, y, z], [face, y, z1], [face, y + 0.16, z1]]], [0xd08468, 0xc27458, 0xdc9674, 0xb86a54][(i * 7 + r * 3) % 4], 0, 0, 0, 0, 0, 0, HM_LAY); }
    for (let i = 0; i < 20; i++) b.box(0.68, 0.12, 1.94, i % 2 ? 0xf0e2d0 : 0xe2d2c2, sd * wx, 0.66, -1 - i * 2, 0, 0, 0, { sharp: true });
    // on the wall: a sleeping cat, and pots of flowers
    const cz = sd > 0 ? -12 : -29; hmFar(b, 0.8, () => catInto(b, sd * wx, 0.72, cz, 1.05, { asleep: true, coat: ['ginger', 'grey', 'cream'][(k + (sd > 0 ? 0 : 1)) % 3], ry: -sd * 0.9 })); hmFar(b, 0.8, () => catInto(b, sd * wx, 0.72, cz - 13 * sd, 0.85, { coat: ['grey', 'cream', 'ginger'][(k + (sd > 0 ? 0 : 1)) % 3], ry: -sd * 0.8 }));
    for (const z of [cz - 4 * sd, cz + 7 * sd]) { b.cyl(0.24, 0.17, 0.32, 0xd08058, sd * wx, 0.88, z, 0, 0, 0, { seg: 9 }).cyl(0.27, 0.27, 0.07, 0xe09468, sd * wx, 1.03, z, 0, 0, 0, { seg: 9 }).add(new THREE.IcosahedronGeometry(0.27), 0x6d8a4c, sd * wx, 1.14, z, 0, 0, 0, 1, 0.7, 1); for (let i = 0; i < 6; i++) hmBloom(b, sd * wx + Math.cos(i * 1.05) * 0.17, 1.33 + (i % 2) * 0.07, z + Math.sin(i * 1.05) * 0.17, 0.11, [0xff7f9f, 0xffffff][i % 2]); }
    // behind it: a long bed of lavender with roses along it
    for (let i = 0; i < 13; i++) { const z = -1.8 - i * 3; if (clear(sd * 7, z)) continue; if (i % 4 === 1) roseInto(b, sd * 6.7, z, 1.15, [0xe86a8a, 0xffd9a0, 0xfff0ec][(i + k) % 3]); else for (let q = 0; q < 2; q++) lavenderInto(b, sd * (6.5 + (q + i) % 2 * 0.55), z - q * 1.1, 1.05 + rng() * 0.2); }
    // big flat stones winding over the lawn, with daisies between
    const px = (z) => sd * (9.6 + Math.sin(z * PI / 20 + (sd > 0 ? 1 : 3.4)) * 1.2);
    for (let i = 0; i < 25; i++) { const z = -0.8 - i * 1.6, x = px(z) + (i % 2 ? 0.16 : -0.16); if (clear(x, z)) continue; hmPatch(b, x, z + 0.05, 0.82, 0.66, 0.012, PXG.stoneD, 8); hmPatch(b, x, z, 0.76, 0.6, 0.03, i % 3 ? PXG.stone : 0xf0dcd0, 8); if (i % 6 === 3) { hmPatch(b, x, z, 0.16, 0.13, 0.04, PXG.stoneD, 7); for (const q of [-1, 0, 1]) hmPatch(b, x + q * 0.17, z - 0.24 + Math.abs(q) * 0.07, 0.07, 0.08, 0.04, PXG.stoneD, 6); } }
    for (let i = 0; i < 13; i++) { const x = sd * (8 + rng() * 14), z = -rng() * CHUNK; if (Math.abs(x - px(z)) > 1.2 && !clear(x, z)) hmTuft(b, x, 0, z, 0.36 + rng() * 0.2, i % 2 ? 0x748f48 : 0xb0c070, i); }
    for (let i = 0; i < 10; i++) { const x = sd * (8 + rng() * 12), z = -rng() * CHUNK; if (Math.abs(x - px(z)) > 1.2 && !clear(x, z)) hmBloom(b, x, 0.1, z, 0.13, i % 3 ? 0xffffff : 0xffb0d0, 0xffc928, 0.25); }
    // blossom trees standing in pools of fallen petals
    for (let i = 0; i < 4; i++) {
      const x = sd * (12.5 + (i % 2) * 7 + rng() * 4), z = -5 - i * 9.6 - rng() * 3;
      if (clear(x, z)) continue;
      hmTree(b, x, z, 1.25 + rng() * 0.4, i % 3 === 2 ? PXG.leaf : PXG.pink, 7, 0x7a5444); if (i % 3 !== 2) for (let q = 0; q < 9; q++) hmPatch(b, x + Math.cos(q * 2.4) * (0.5 + q * 0.2), z + Math.sin(q * 2.4) * (0.5 + q * 0.2), 0.12, 0.09, 0.04, 0xffd0e4, 5);
    }
    // hills beyond, the nearer ones with two pointed tops, like a cat keeping very still
    for (let i = 0; i < 2; i++) {
      const hx = sd * (42 + rng() * 5), hz = -10 - i * 20;
      b.sph(12, i % 2 ? 0x8ba45c : 0x7d9854, hx, -3.6, hz, 1.1, 0.45, 0.9, { seg: 10, grad: 0.8 }); if (i === (sd > 0 ? 0 : 1)) for (const q of [-1, 1]) b.cone(1.9, 3.4, 0x7d9854, hx - sd * 1.5, 2.4, hz + q * 3.4, q * 0.22, 0, 0, { seg: 7 });
      b.sph(17 + rng() * 4, i % 2 ? 0x7a9468 : 0x8aa070, sd * (62 + rng() * 6), -3, hz - 6, 1.2, 0.55 + rng() * 0.15, 1, { seg: 10, grad: 0.75 });
    }
  }
};
// A cottage with a cat flap, a window box and two cats on the roof. It faces +z.
const catCottageInto = (b) => {
  // a cottage that looks like a cat: pointed ears on the roof, two round lit windows for eyes, a pink nose and whiskers over the door
  const w = 6.2, h = 3.5, d = 4.6, F = d / 2, R = 0x7a5aa8, R2 = 0x9474c0;
  b.box(w + 0.4, 0.35, d + 0.4, 0xb8a49c, 0, 0.17, 0).box(w, h, d, 0xfff0dc, 0, h / 2 + 0.2, 0, 0, 0, 0, { grad: 0.86 }).prism(w, 2.9, d - 0.1, 0xfff0dc, 0, h + 0.2, 0, 0);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) b.box(0.26, h, 0.26, 0x8a5f4c, sx * w / 2, h / 2 + 0.2, sz * F);
    for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; b.box(0.72, 0.18, d + 1.0, i % 2 ? R : R2, sx * (0.2 + t * 3.4), H2(t), 0, 0, 0, -sx * 0.74, { sharp: true }); }
    b.box(0.3, 4.7, 0.2, 0xffffff, sx * 1.72, h + 1.66, F + 0.42, 0, 0, sx * 0.75);
    // the ears
    b.cone(0.95, 1.9, R, sx * 2.1, h + 2.5, 0.4, 0, 0, -sx * 0.32, { seg: 4 }).cone(0.55, 1.2, 0xffa8c0, sx * 2.1, h + 2.35, 0.85, 0, 0, -sx * 0.32, { seg: 4 });
    // eyes: round windows, warm light behind, with a slit of a glazing bar
    b.cyl(0.82, 0.82, 0.12, 0x5a8a50, sx * 1.55, 2.75, F + 0.05, PI / 2, 0, 0, { seg: 18 }).cyl(0.68, 0.68, 0.14, 0xe8f08a, sx * 1.55, 2.75, F + 0.07, PI / 2, 0, 0, { seg: 18, glow: true, grad: 1 }).sph(0.3, 0x2a2a33, sx * 1.55, 2.75, F + 0.14, 0.45, 2.1, 0.2, { seg: 10 }).sph(0.1, 0xffffff, sx * 1.42, 3.05, F + 0.22, 1, 1, 0.4, { seg: 6 });
    for (const k of [-1, 0, 1]) b.box(1.5, 0.07, 0.07, 0x8a5f4c, sx * 1.75, 1.72 + k * 0.17, F + 0.1, 0, 0, sx * k * 0.16);
    // a tub of roses each side of the door
    b.cyl(0.46, 0.36, 0.5, PXW.teal, sx * 1.75, 0.45, F + 0.7, 0, 0, 0, { seg: 10 }); b.at(sx * 1.75, 0.6, F + 0.7, 0, () => roseInto(b, 0, 0, 1, sx > 0 ? 0xe86a8a : 0xffd0dc));
  }
  function H2(t) { return h + 3.25 - t * 3.2; }
  b.box(0.36, 0.3, d + 1.1, 0x5f4488, 0, h + 3.3, 0).sph(0.26, 0xff8fb0, 0, 2.35, F + 0.12, 1.4, 0.9, 0.6, { seg: 10 });
  b.box(1.3, 1.75, 0.1, PXW.teal, 0, 1.05, F + 0.05).cyl(0.65, 0.65, 0.1, PXW.teal, 0, 1.9, F + 0.05, PI / 2, 0, 0, { seg: 16 }).tor(0.72, 0.09, 0xffffff, 0, 1.9, F + 0.09, 0, 0, 0, { arc: PI, seg: 14, tseg: 4 }).sph(0.09, PXW.gold, 0.42, 1.2, F + 0.15, 1, 1, 1, { seg: 6 });
  for (const sx of [-1, 1]) b.box(0.14, 1.8, 0.14, 0xffffff, sx * 0.72, 1.05, F + 0.08);
  b.box(0.66, 0.6, 0.06, 0xffffff, 0, 0.55, F + 0.11).box(0.52, 0.46, 0.07, 0x2a2a33, 0, 0.53, F + 0.12).sph(0.18, PXW.ginger, 0, 0.5, F + 0.2, 1.1, 0.95, 0.8, { seg: 9 }); for (const sx of [-1, 1]) b.cone(0.06, 0.13, PXW.ginger, sx * 0.1, 0.68, F + 0.2, 0, 0, -sx * 0.3, { seg: 4 }).sph(0.035, PXW.green, sx * 0.07, 0.54, F + 0.34, 1, 1.1, 0.5, { seg: 5 });
  b.box(0.8, 1.7, 0.8, PXW.brick, -1.5, h + 2.6, -1.3).box(1.0, 0.2, 1.0, 0xf0e2d0, -1.5, h + 3.5, -1.3);
  catInto(b, 0, h + 3.45, 0.6, 1.5, { ry: 0.1 }); catInto(b, 1.9, h + 1.9, -1.4, 1.25, { coat: 'ginger', asleep: true, ry: 0.4 });
  for (let i = 0; i < 4; i++) hmPatch(b, (i % 2) * 0.24 - 0.1, F + 0.9 + i * 1.0, 0.56, 0.42, 0.04, PXG.stone, 9);
};
// A round goldfish pond with lily pads, and a cat sitting at the edge who would very much like to go fishing.
const fishPondInto = (b, x, z) => {
  // a goldfish pond ringed with stones, a big goldfish leaping out of it, and a cat with a fishing rod who has only caught a boot
  hmPatch(b, x, z, 4.3, 4.3, 0.03, 0x748f48, 16); hmPatch(b, x, z, 3.5, 3.5, 0.12, 0x4f9ec8, 20); hmPatch(b, x + 0.2, z - 0.3, 2.6, 2.5, 0.14, 0x7cc4e4, 18);
  for (let i = 0; i < 15; i++) { const a = i * PI * 2 / 15; b.sph(0.52, [0xd8c8bc, 0xb8a8a0, 0xe8dcd0][i % 3], x + Math.cos(a) * 3.6, 0.16, z + Math.sin(a) * 3.6, 1, 0.7, 1, { seg: 7 }); }
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4, q = 1.5 + (i % 3) * 0.55, lx = x + Math.cos(a) * q, lz = z + Math.sin(a) * q; b.add(new THREE.CircleGeometry(0.5, 10, 0.3, 5.7), 0x6fa04c, lx, 0.18, lz, -PI / 2, 0, i, 1, 1, 1, HM_LAY); if (i % 2 === 0) for (let p = 0; p < 6; p++) b.cone(0.1, 0.34, 0xffc4dc, lx + Math.cos(p * 1.05) * 0.12, 0.32, lz + Math.sin(p * 1.05) * 0.12, Math.sin(p * 1.05) * 0.6, 0, -Math.cos(p * 1.05) * 0.6, { seg: 4 }); }
  b.at(x + 0.6, 1.7, z + 0.4, -0.6, () => b.at(0, 0, 0, 0, () => goldfishInto(b, 0, 0, 0, 3.4)));
  for (let i = 0; i < 7; i++) b.sph(0.13, 0xe8faff, x + 0.5 + Math.cos(i * 0.9) * 0.6, 0.35 + (i % 3) * 0.28, z + 0.4 + Math.sin(i * 0.9) * 0.6, 1, 1.4, 1, { seg: 5 });
  hmPatch(b, x + 0.5, z + 0.4, 0.9, 0.9, 0.16, 0xc4ecf8, 12);
  for (let i = 0; i < 8; i++) b.box(0.07, 1.4 + (i % 3) * 0.3, 0.05, 0x748f48, x - 2.7 + (i % 3) * 0.28, 0.7, z - 2.2 + i * 0.2, 0, i, (i % 3 - 1) * 0.12).cyl(0.08, 0.08, i % 2 ? 0.36 : 0.01, 0x7a4a30, x - 2.7 + (i % 3) * 0.28, 1.5, z - 2.2 + i * 0.2, 0, 0, 0, { seg: 6 });
  catInto(b, x + 3.2, 0.3, z + 2.2, 1.7, { ry: -2.2 }); b.cyl(0.04, 0.06, 3.2, 0xb07a40, x + 1.9, 2.2, z + 1.5, 0.25, 0, 0.9, { seg: 5 }).cyl(0.012, 0.012, 1.9, 0xffffff, x + 0.65, 2.2, z + 1.9 - 0.9, 0, 0, 0, { seg: 3 });
  catInto(b, x + 3.9, 0, z - 1.6, 1.3, { coat: 'grey', ry: -1.5 });
};
// A great cat tree: rope posts, carpeted platforms at different heights, a hammock and a hidey-hole, with cats all over it.
const catTreeInto = (b) => {
  // a castle of a cat tree: fat rope posts, cushioned round floors with fluffy edges, a keep with ears, a hammock, a ramp, and cats at every level
  b.cyl(3.4, 3.5, 0.26, PXW.cushion, 0, 0.13, 0, 0, 0, 0, { seg: 22 }).tor(3.4, 0.14, 0xffffff, 0, 0.26, 0, PI / 2, 0, 0, { seg: 26, tseg: 5 });
  for (const [px, pz, ph, r] of [[-1.7, 0, 4.4, 1.35], [1.7, -0.5, 3.0, 1.3], [0.2, 0.8, 6.0, 1.45]]) {
    b.cyl(0.42, 0.42, ph, 0xecd2a0, px, ph / 2, pz, 0, 0, 0, { seg: 10 });
    for (let i = 0; i < ph / 0.5; i++) b.tor(0.43, 0.07, i % 2 ? PXW.rope : 0xf6e4bc, px, 0.5 + i * 0.5, pz, PI / 2, 0, 0, { seg: 10, tseg: 4 });
    b.cyl(r, r - 0.1, 0.24, PXW.cushion, px, ph, pz, 0, 0, 0, { seg: 18 }).tor(r - 0.04, 0.13, 0xffffff, px, ph + 0.1, pz, PI / 2, 0, 0, { seg: 20, tseg: 5 }).cyl(r - 0.12, r - 0.12, 0.06, PXW.cushionL, px, ph + 0.13, pz, 0, 0, 0, { seg: 16 });
  }
  b.cyl(1.05, 1.1, 1.7, 0xe4d2fa, 1.7, 1.1, -0.2, 0, 0, 0, { seg: 14, grad: 0.85 }).cyl(0.52, 0.52, 0.06, 0x3a2a4a, 1.7, 1.05, 0.88, PI / 2, 0, 0, { seg: 14 }).tor(0.54, 0.09, PXW.teal, 1.7, 1.05, 0.9, 0, 0, 0, { seg: 16, tseg: 5 });
  b.sph(0.3, PXW.grey, 1.7, 0.95, 0.85, 1.1, 0.95, 0.7, { seg: 10 }); for (const sx of [-1, 1]) b.cone(0.11, 0.24, PXW.grey, 1.7 + sx * 0.18, 1.28, 0.85, 0, 0, -sx * 0.3, { seg: 4 }).sph(0.075, 0xffd23f, 1.7 + sx * 0.12, 1.02, 1.05, 1, 1.1, 0.5, { seg: 6 }).sph(0.035, PXW.eyeK, 1.7 + sx * 0.12, 1.02, 1.09, 0.6, 1.3, 0.5, { seg: 4 });
  // a roofed keep right at the top, with ears and a flag like a fish
  for (const a of [0.8, 2.35, 3.95, 5.5]) b.cyl(0.08, 0.08, 1.9, 0xffffff, 0.2 + Math.cos(a) * 1.1, 7.0, 0.8 + Math.sin(a) * 1.1, 0, 0, 0, { seg: 6 });
  b.cone(1.75, 1.2, PXW.teal, 0.2, 8.5, 0.8, 0, 0, 0, { seg: 12 }).tor(1.6, 0.1, PXW.gold, 0.2, 7.95, 0.8, PI / 2, 0, 0, { seg: 18, tseg: 4 }).cyl(0.04, 0.04, 1.2, 0xffffff, 0.2, 9.5, 0.8, 0, 0, 0, { seg: 4 }); b.at(0.75, 9.8, 0.8, 0, () => goldfishInto(b, 0, 0, 0, 1.8));
  b.sph(0.95, PXW.wool[0], -0.75, 2.4, 0.9, 1.1, 0.34, 0.65, { seg: 12 }); for (const sx of [-1, 1]) b.cyl(0.03, 0.03, 1.1, 0xffffff, -0.75 + sx * 0.9, 2.9, 0.75, 0, 0, sx * 0.35, { seg: 4 });
  b.box(0.95, 0.12, 4.4, PXW.cushionL, -2.9, 1.15, 1.2, 0.55, 0.35, 0); for (let i = 0; i < 6; i++) b.box(0.95, 0.07, 0.12, 0xffffff, -2.9 + (i - 2.5) * -0.2 * -0.6, 1.24 - (i - 2.5) * 0.36, 1.2 + (i - 2.5) * 0.62, 0.55, 0.35, 0);
  catInto(b, -1.7, 4.55, 0, 1.7, { ry: 0.4 }); catInto(b, 0.2, 6.15, 0.9, 1.8, { coat: 'ginger', ry: -0.2 }); catInto(b, 1.7, 3.15, -0.3, 1.7, { coat: 'grey', asleep: true, ry: -0.3 }); catInto(b, -0.75, 2.45, 0.9, 1.25, { coat: 'cream', asleep: true, ry: 0.5 });
  for (const [px, ph, c] of [[-2.8, 4.3, 2], [2.8, 2.9, 1]]) { b.cyl(0.02, 0.02, 1.0, 0xffffff, px, ph - 0.5, 0.4, 0, 0, 0, { seg: 3 }); yarnBallInto(b, px, ph - 1.2, 0.4, 0.3, PXW.wool[c], { lo: true, strand: false }); }
};
// A heap of giant balls of wool, with two kittens playing in the loose ends.
const yarnHeapInto = (b, x, z) => {
  [[0, 0, 1.4], [2.4, 0.6, 1.0], [-2.0, -0.4, 1.1], [0.9, -2.2, 0.8], [1.2, 0.2, 0.9, 1.8]].forEach(([dx, dz, r, dy], i) => yarnBallInto(b, x + dx, (dy || 0) + r, z + dz, r, PXW.wool[i], { strand: false }));
  for (let i = 0; i < 3; i++) b.tor(1.6 + i * 0.5, 0.06, PXW.wool[i], x + 1.5, 0.05, z + 2, PI / 2, 0, i, { arc: PI * 0.8, seg: 12, tseg: 3 });
  catInto(b, x + 3.2, 0, z + 2.4, 0.75, { coat: 'ginger', ry: -0.6 });
  catInto(b, x - 1.0, 0, z + 2.6, 0.7, { ry: 0.5 });
};
// A fort built of cardboard boxes, with cats peeping out of the holes and a paper flag on top.
const boxFortInto = (b) => {
  // a castle made of cardboard boxes: two towers with battlements, a gate with a drawbridge, windows cut out with scissors, crayon drawings, paper flags, and a cat at every window
  const A = 0xd8a86c, B = 0xc4925a, L = 0xeccb98;
  const box = (x, y, z, w, h, d, c, ry = 0) => b.at(x, y, z, ry, () => b.box(w, h, d, c, 0, h / 2, 0, 0, 0, 0, { grad: 0.84 }).box(0.34, h + 0.01, d + 0.02, L, w * 0.12, h / 2, 0));
  const teeth = (x, y, z, w, d, c) => { for (let i = 0; i < 4; i++) for (const sz of [-1, 1]) b.box(w / 7, 0.42, 0.14, c, x - w * 0.43 + i * w * 0.287, y + 0.2, z + sz * (d / 2 - 0.07)); };
  const face = (x, y, z, s, k, w, e) => b.at(x, y, z, 0, () => { b.cyl(0.42, 0.42, 0.04, 0x4a3020, 0, 0.02, -0.06, PI / 2, 0, 0, { seg: 14 }).sph(0.3, k, 0, 0, 0, 1.15, 0.95, 0.6, { seg: 10 }).sph(0.1, w, 0, -0.09, 0.17, 1.5, 0.8, 0.6, { seg: 6 }).sph(0.036, PXW.pink, 0, -0.05, 0.235, 1.3, 0.8, 0.7, { seg: 4 }); for (const sx of [-1, 1]) b.cone(0.11, 0.24, k, sx * 0.2, 0.3, 0, 0, 0, -sx * 0.3, { seg: 5 }).sph(0.075, e, sx * 0.13, 0.05, 0.16, 1, 1.15, 0.5, { seg: 7 }).sph(0.036, PXW.eyeK, sx * 0.13, 0.05, 0.195, 0.6, 1.3, 0.5, { seg: 5 }); }, s);
  for (const sx of [-1, 1]) {
    const x = sx * 2.9; box(x, 0, 0, 2.2, 2.1, 2.2, A, sx * 0.04); box(x, 2.1, 0, 2.0, 1.8, 2.0, B, -sx * 0.06); b.box(2.3, 0.16, 2.3, L, x, 3.95, 0); teeth(x, 4.02, 0, 2.3, 2.3, A);
    b.cyl(0.05, 0.05, 1.9, 0xffffff, x, 5.0, 0, 0, 0, 0, { seg: 4 }).flat([[[0, 0, 0], [0, 0.7, 0], [1.1, 0.35, 0]], [[0, 0, 0], [1.1, 0.35, 0], [0, 0.7, 0]]], sx > 0 ? 0xff6fa8 : PXW.teal, x, 5.25, 0);
    face(x, 1.15, 1.16, 1.15, sx > 0 ? PXW.ginger : PXW.grey, 0xffffff, sx > 0 ? PXW.green : 0xffd23f); face(x, 3.0, 1.06, 1.0, sx > 0 ? PXW.fur : PXW.cream, 0xffffff, sx > 0 ? PXW.green : 0x6fb8ff);
  }
  box(0, 0, -0.2, 3.7, 2.7, 1.7, B); b.box(3.7, 0.14, 1.8, L, 0, 2.72, -0.2); teeth(0, 2.75, -0.2, 3.6, 1.8, A);
  b.box(1.5, 1.35, 0.06, 0x4a3020, 0, 0.7, 0.66).cyl(0.75, 0.75, 0.06, 0x4a3020, 0, 1.36, 0.66, PI / 2, 0, 0, { seg: 14 }).box(1.5, 0.08, 1.7, L, 0, 0.12, 1.55, 0.1); for (const sx of [-1, 1]) b.box(0.03, 0.03, 1.9, 0xffffff, sx * 0.7, 0.95, 1.5, 0.8);
  // crayon drawings: a fish, a sun and a heart
  b.sph(0.26, 0xff8a2a, -1.3, 2.05, 0.66, 1.3, 0.75, 0.12, { seg: 8 }).cone(0.18, 0.26, 0xff8a2a, -1.68, 2.05, 0.67, 0, 0, -PI / 2, { seg: 3 }).cyl(0.22, 0.22, 0.03, 0xffd23f, 1.35, 2.05, 0.67, PI / 2, 0, 0, { seg: 10 }); for (let i = 0; i < 8; i++) b.box(0.05, 0.14, 0.03, 0xffd23f, 1.35 + Math.sin(i * PI / 4) * 0.34, 2.05 + Math.cos(i * PI / 4) * 0.34, 0.67, 0, 0, -i * PI / 4);
  catInto(b, 0, 0.1, 1.0, 1.35, { ry: 0.1 }); catInto(b, 0.3, 2.8, -0.2, 1.5, { coat: 'ginger', asleep: true, ry: 0.3 });
  b.box(1.2, 0.9, 1.2, A, 4.9, 0.45, 1.6, 0, 0.5, 0, { grad: 0.84 }).box(1.0, 0.04, 1.0, 0x7a5430, 4.9, 0.9, 1.6, 0, 0.5, 0); catInto(b, 4.9, 0.6, 1.6, 1.3, { coat: 'grey', ry: 0.3 });
};
const catSet = (k) => prefab('catSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(3210 + k);
  const near = (x, z, x0, z0, r) => Math.hypot(x - x0, z - z0) < r;
  const clear = k === 0 ? (x, z) => near(x, z, 15.5, -14, 7) || near(x, z, -14.5, -26, 6)
    : k === 1 ? (x, z) => near(x, z, -15, -16, 5.8) || near(x, z, 15, -24, 6)
      : (x, z) => near(x, z, -14.8, -18, 6) || near(x, z, 14.5, -10, 4);
  hmFar(b, 0.72, () => pixelGroundInto(b, rng, clear, k));
  if (k === 0) {
    b.at(15.5, 0, -14, -PI / 2, () => hmFar(b, 0.7, () => catCottageInto(b)));
    hmFar(b, 0.7, () => fishPondInto(b, -14.8, -26));
  } else if (k === 1) {
    b.at(-15.2, 0, -16, PI / 2, () => hmFar(b, 0.7, () => catTreeInto(b)));
    hmFar(b, 0.8, () => yarnHeapInto(b, 15.4, -24));
  } else {
    b.at(-15, 0, -18, PI / 2, () => hmFar(b, 0.75, () => boxFortInto(b)));
    for (let i = 0; i < 4; i++) catnipInto(b, 12.8 + (i % 2) * 2, 0, -8 - i * 1.6, 1.4);
    catInto(b, 15.4, 0, -13.2, 1.3, { coat: 'grey', asleep: true, ry: -1 });
  }
  return b.build({ cast: true, receive: true });
});
// The name plate on the cottage.
const cottageSign = () => prefab('pixelCottageSign', () => {
  const s = signMesh('PIXEL', 2.1, 0.62, '#fff3d6', '#1f8a86', '#2a2a33');
  const g = new THREE.Group(); g.add(s); return g;
});
// The way in: two rope scratching posts with cat ears on top, a cushion across them, and toy mice hanging on strings.
const scratchArch = () => prefab('scratchArch', () => {
  const b = new Builder(0.88), H = 5.75; b.detail = 0.62;      // (kept low, so that Big Pixel can be seen over it)
  for (const sx of [-1, 1]) {
    b.cyl(0.66, 0.74, 0.34, PXW.cushion, sx * 5.3, 0.17, 0, 0, 0, 0, { seg: 16 }).tor(0.66, 0.08, 0xffffff, sx * 5.3, 0.34, 0, PI / 2, 0, 0, { seg: 16, tseg: 5 }).cyl(0.36, 0.36, H - 0.4, 0xecd2a0, sx * 5.3, (H - 0.4) / 2, 0, 0, 0, 0, { seg: 14 });
    for (let i = 0; i < 12; i++) b.tor(0.365, 0.065, i % 2 ? PXW.rope : 0xf6e4bc, sx * 5.3, 0.62 + i * 0.4, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 });
    // a cat's head on top of each post
    b.sph(0.62, PXW.fur, sx * 5.3, H + 0.55, 0, 1.12, 0.92, 0.95, { seg: 16 }).sph(0.2, PXW.white, sx * 5.3 - 0.13, H + 0.36, 0.52, 1, 0.8, 0.7, { seg: 10 }).sph(0.2, PXW.white, sx * 5.3 + 0.13, H + 0.36, 0.52, 1, 0.8, 0.7, { seg: 10 }).sph(0.08, PXW.pink, sx * 5.3, H + 0.5, 0.66, 1.3, 0.8, 0.7, { seg: 8 });
    for (const q of [-1, 1]) b.cone(0.25, 0.55, PXW.fur, sx * 5.3 + q * 0.38, H + 1.15, 0, 0, 0, -q * 0.28, { seg: 5 }).cone(0.14, 0.34, PXW.pink, sx * 5.3 + q * 0.37, H + 1.1, 0.12, 0, 0, -q * 0.28, { seg: 4 }).sph(0.16, PXW.green, sx * 5.3 + q * 0.25, H + 0.65, 0.5, 1, 1.15, 0.5, { seg: 10 }).sph(0.08, PXW.eyeK, sx * 5.3 + q * 0.25, H + 0.65, 0.57, 0.6, 1.4, 0.5, { seg: 7 }).sph(0.035, 0xffffff, sx * 5.3 + q * 0.25 + 0.05, H + 0.73, 0.61, 1, 1, 0.5, { seg: 5 });
  }
  // a long soft bolster across the top, in stripes, with a scalloped edge, and a row of mice tiptoeing along it
  for (let i = 0; i < 10; i++) b.cyl(0.42, 0.42, 1.0, i % 2 ? PXW.cushion : PXW.cushionL, -4.5 + i, H, 0, 0, 0, PI / 2, { seg: 14 });
  for (let i = 0; i < 18; i++) b.sph(0.12, i % 2 ? 0xffffff : PXW.teal, -4.25 + i * 0.5, H - 0.42, 0, 1, 1, 1, { seg: 7 });
  for (let i = 0; i < 4; i++) b.at(-2.6 + i * 1.6, H + 0.42, 0, 0, () => { const c = i % 2 ? 0xffb8cc : 0xc0c4d0; b.sph(0.24, c, 0, 0.16, 0, 1.25, 0.85, 0.85, { seg: 10 }).sph(0.05, PXW.pink, 0.31, 0.16, 0, 1, 1, 1, { seg: 5 }).tor(0.2, 0.025, PXW.pink, -0.42, 0.14, 0, 0, 0, 0, { arc: PI * 0.8, seg: 7, tseg: 3 }); for (const sz of [-1, 1]) b.cyl(0.12, 0.12, 0.03, PXW.pink, 0.1, 0.38, sz * 0.13, PI / 2, 0, 0, { seg: 9 }).sph(0.035, PXW.eyeK, 0.22, 0.24, sz * 0.12, 1, 1, 1, { seg: 5 }); });
  return b.build({ cast: true, receive: false });
});
// Pixel World's lamp-posts: a rope scratching post on a cushion, two curly tails for arms, and a lantern like a cat's face on each.
const catLamp = () => prefab('catLamp', () => {
  const b = new Builder(0.88); b.detail = 0.62;
  b.cyl(0.27, 0.3, 0.16, PXW.cushion, 0, 0.08, 0, 0, 0, 0, { seg: 14 }).tor(0.26, 0.04, 0xffffff, 0, 0.16, 0, PI / 2, 0, 0, { seg: 14, tseg: 4 }).cyl(0.1, 0.1, 3.7, 0xecd2a0, 0, 2.0, 0, 0, 0, 0, { seg: 9 });
  for (let i = 0; i < 12; i++) b.tor(0.1, 0.028, i % 2 ? PXW.rope : 0xf6e4bc, 0, 0.35 + i * 0.27, 0, PI / 2, 0, 0, { seg: 10, tseg: 3 });
  b.cyl(0.24, 0.2, 0.08, PXW.cushion, 0, 3.84, 0, 0, 0, 0, { seg: 12 }).sph(0.19, PXW.wool[0], 0, 4.05, 0, 1, 1, 1, { seg: 12 }).tor(0.193, 0.02, 0xd04a80, 0, 4.05, 0, 0.5, 0.3, 0, { seg: 12, tseg: 3 }).tor(0.193, 0.02, 0xd04a80, 0, 4.05, 0, 1.9, 0.8, 0, { seg: 12, tseg: 3 });
  b.tor(0.13, 0.035, PXW.teal, 0, 2.6, 0, PI / 2, 0, 0, { seg: 12, tseg: 4 }); for (const sz of [-1, 1]) b.sph(0.075, PXW.gold, 0, 2.5, sz * 0.13, 1, 1, 1, { seg: 7 });
  for (const sx of [-1, 1]) {
    b.tor(0.3, 0.045, PXW.fur, sx * 0.32, 3.4, 0, 0, 0, sx > 0 ? 0 : PI / 2, { arc: PI / 2, seg: 9, tseg: 5 }).sph(0.055, 0xffffff, sx * 0.62, 3.38, 0, 1, 1, 1, { seg: 6 });
    b.sph(0.215, 0xffd890, sx * 0.62, 3.08, 0, 1.08, 0.92, 0.95, { seg: 12, glow: true, grad: 1 });
    for (const q of [-1, 1]) b.cone(0.085, 0.17, PXW.fur, sx * 0.62 + q * 0.14, 3.28, 0, 0, 0, -q * 0.35, { seg: 4 });
    for (const sz of [-1, 1]) { for (const q of [-1, 1]) b.sph(0.036, 0x3a2a22, sx * 0.62 + q * 0.085, 3.11, sz * 0.19, 0.8, 1.35, 0.5, { seg: 5 }); b.sph(0.026, 0xf07a90, sx * 0.62, 3.04, sz * 0.205, 1.3, 0.8, 0.6, { seg: 4 }); }
  }
  return b.build({ cast: true });
});
// Between them: a washing line that a cat has been busy with. Fish hung out to dry, balls of wool, and flags with ears.
const catGarland = () => prefab('catGarland', () => {
  const b = new Builder(1), N = 16, y = (t) => -2 * t * (1 - t), W = [0xff6fa8, 0x6fb8ff, 0xffd23f, 0x9a6fe0];
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, tm = (t0 + t1) / 2, z = -tm * 20, h = y(tm), m = (i / 2) % 4;
    b.box(0.02, 0.02, Math.hypot(20 / N, y(t1) - y(t0)), PXW.fur, 0, (y(t0) + y(t1)) / 2, z, Math.atan2(y(t1) - y(t0), 20 / N), 0, 0, { sharp: true });
    if (i % 4 === 1) { const c = i % 8 === 1 ? PXW.fish : 0x4fc0c8; b.add(new THREE.OctahedronGeometry(0.2, 1), c, 0, h - 0.24, z, 0, 0, 0, 0.5, 0.85, 1.3).flat([[[0, h - 0.24, z - 0.2], [0, h - 0.06, z - 0.46], [0, h - 0.42, z - 0.46]]], shadeHex(c, 1.25)); for (const sx of [-1, 1]) b.box(0.03, 0.06, 0.06, 0xffffff, sx * 0.085, h - 0.2, z + 0.13, 0, 0, 0, { sharp: true }); }
    else if (i % 4 === 3) b.sph(0.17, W[(i >> 2) % 4], 0, h - 0.19, z, 1, 1, 1, { seg: 7 });
    else { const c = [PXW.fur, PXW.ginger, 0xb8bcc8, 0xfff0dc][m], a = h - 0.02, u = (dz, dy) => [0, a - dy, z + dz], e = m === 0 ? 0x8fdc50 : 0x2a2a33;      // a flag like a cat's face, hung up by its ears
      b.flat([[u(0.36, 0), u(0.36, 0.34), u(0.1, 0.16)], [u(-0.36, 0), u(-0.1, 0.16), u(-0.36, 0.34)], [u(0.1, 0.16), u(0.36, 0.34), u(-0.36, 0.34)], [u(0.1, 0.16), u(-0.36, 0.34), u(-0.1, 0.16)], [u(0.36, 0.34), u(0.18, 0.6), u(-0.18, 0.6)], [u(0.36, 0.34), u(-0.18, 0.6), u(-0.36, 0.34)]], c);
      for (const q of [-1, 1]) b.box(0.024, 0.1, 0.07, e, 0, a - 0.34, z + q * 0.15, 0, 0, 0, { sharp: true }); b.box(0.026, 0.05, 0.07, 0xff8fb0, 0, a - 0.44, z, 0, 0, 0, { sharp: true }); }
  }
  return b.build({ material: MAT.double, receive: false });
});
// A butterfly that the cats would love to catch.
const butterfly = () => prefab('butterfly', () => {
  const b = new Builder(0.95);
  for (const sx of [-1, 1]) b.sph(0.32, 0xffb347, sx * 0.3, 0, 0.08, 1, 0.08, 0.8, { seg: 7 }).sph(0.22, 0xff6fa8, sx * 0.26, 0, -0.3, 1, 0.08, 0.8, { seg: 6 });
  b.cyl(0.04, 0.04, 0.6, 0x2a2a33, 0, 0, 0, PI / 2, 0, 0, { seg: 4 });
  return b.build({ cast: false, receive: false });
});
// A hot-air balloon that is a giant ball of wool, with a cat in the basket.
const yarnBalloon = () => prefab('yarnBalloon', () => {
  const b = new Builder(0.9);
  yarnBallInto(b, 0, 3.2, 0, 2.2, PXW.wool[3], { strand: false });
  b.box(1.0, 0.8, 1.0, PXW.wood, 0, 0, 0).box(1.06, 0.12, 1.06, PXW.woodD, 0, 0.4, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.02, 0.02, 1.6, 0x5a4a3a, sx * 0.45, 1.2, sz * 0.45, sz * 0.25, 0, -sx * 0.25, { seg: 3 });
  catInto(b, 0, 0.4, 0.1, 0.6);
  return b.build({ cast: false, receive: false });
});

// ---------- Blackpool ----------
// A seaside town lit up for the evening. On the left a sea wall drops to the sands, where the donkeys give rides and the
// piers stride out to sea; on the right, trams run both ways along the prom in front of a row of bright hotels and shops,
// and once in every level the great tower rises over them. Strings of lights hang along the prom and arches of bulbs cross it.
const BP_FRONTS = [0xf0c8a0, 0xe87a98, 0x5fa0d8, 0x5fc0a0, 0xe8a850, 0xd87058, 0xa080d0];
const BP_SIGNS = [['ROCK', '#e8508f'], ['FISH & CHIPS', '#2f6fd8'], ['ARCADE', '#7a3ab8'], ['HOTEL', '#22365c'], ['ICES', '#2f8a5a'], ['GIFTS', '#d8323a'], ['B & B', '#a8642a'], ['DONUTS', '#e07a20']];
const blackpoolGroundInto = (b, rng) => {
  // the left: a stone sea wall with a coping, then the sands, rippled where the sea has been, then wet sand running down into the sea
  b.box(0.5, 2.6, CHUNK, 0xb8a8b4, -(DECK_HALF + 0.25), -1.3, -CHUNK / 2, 0, 0, 0, { grad: 0.75 }).box(0.7, 0.16, CHUNK, 0xe8dce0, -(DECK_HALF + 0.3), 0, -CHUNK / 2);
  for (let i = 0; i < 8; i++) b.box(0.52, 0.04, 0.04, 0x9a8a98, -(DECK_HALF + 0.25), -0.4 - (i % 3) * 0.6, -2.5 - i * 5);
  b.box(18, 1.2, CHUNK, BPL.sand, -(DECK_HALF + 9.5), -2.2, -CHUNK / 2);
  b.box(12.4, 0.6, CHUNK, BPL.wet, -(DECK_HALF + 24.2), -2.5, -CHUNK / 2, 0, 0, 0.1);
  for (let i = 0; i < 7; i++) {      // ripples in the sand, in long wavering lines
    const x0 = -(DECK_HALF + 2.4 + i * 2.3), pts = []; for (let q = 0; q <= 8; q++) pts.push([x0 + Math.sin(q * 1.3 + i * 2) * 0.5, -1 - q * 4.75]);
    hmPath(b, pts, 0.3 + (i % 3) * 0.16, -1.585, i % 2 ? 0xdcb878 : 0xffe8bc);
  }
  for (let i = 0; i < 3; i++) { const x = -(DECK_HALF + 9 + rng() * 8), z = -3 - i * 13 - rng() * 6, r = 0.9 + rng() * 0.8; hmPatch(b, x, z, r * 1.7, r, -1.575, 0xc49a62); hmPatch(b, x, z, r * 1.5, r * 0.82, -1.565, 0xe89ab0); }      // pools left by the tide, full of sunset
  for (let i = 0; i < 9; i++) b.sph(0.12, i % 2 ? 0xffffff : 0xffc8b0, -(DECK_HALF + 1.4 + rng() * 9), -1.58, -rng() * CHUNK, 1.3, 0.5, 1, { seg: 5 });
  // the right: the prom at deck level: chequered paving by the boards, then a tram line set in stone, then the pavement in front of the shops
  b.box(50, 3.6, CHUNK, 0xb8a8b8, DECK_HALF + 25, -1.83, -CHUNK / 2);
  b.box(0.34, 0.16, CHUNK, 0xf0e4e4, DECK_HALF + 0.17, 0.0, -CHUNK / 2);
  for (let i = 0; i < 20; i++) for (let q = 0; q < 2; q++) hmLay(b, 4.84 + q * 0.5, 5.34 + q * 0.5, -i * 2, -i * 2 - 2, 0.004, (i + q) % 2 ? 0xe8c8cc : 0x9a7a98);
  hmLay(b, 5.84, 12.35, 0, -CHUNK, 0.006, 0x7a7088);
  for (const tx of [7.6, 10.6]) {
    hmLay(b, tx - 1.1, tx + 1.1, 0, -CHUNK, 0.012, 0x6a6078);
    for (let i = 0; i < 20; i++) hmLay(b, tx - 1.0, tx + 1.0, -i * 2 - 0.2, -i * 2 - 1.1, 0.02, 0x857a94);
    for (const sx of [-1, 1]) b.box(0.12, 0.06, CHUNK, 0xd8dcec, tx + sx * 0.72, 0.05, -CHUNK / 2, 0, 0, 0, HM_LAY);
  }
  for (const z of [-10, -30]) {
    // a pole for the overhead wires, with a globe on top and bulbs along its arms
    b.cyl(0.24, 0.3, 0.7, BPL.navy, 9.1, 0.35, z, 0, 0, 0, { seg: 8 }).cyl(0.1, 0.14, 6.6, BPL.green, 9.1, 3.3, z, 0, 0, 0, { seg: 8 }).box(4.4, 0.1, 0.1, BPL.green, 9.1, 6.2, z).sph(0.26, 0xfff1c2, 9.1, 6.8, z, 1, 1, 1, { seg: 8, glow: true });
    for (const sx of [-1, 1]) { b.cyl(0.015, 0.015, 0.4, 0x3a3a44, 9.1 + sx * 1.5, 6.0, z, 0, 0, 0, { seg: 3 }).tor(0.7, 0.05, BPL.gold, 9.1 + sx * 0.75, 6.15, z, 0, 0, sx > 0 ? PI / 2 : 0, { arc: PI / 2, seg: 8, tseg: 4 }); hmBulbs(b, [[9.1 + sx * 0.3, 6.32, z], [9.1 + sx * 2.3, 6.32, z]], 0.4, 0.09, BPL.bulbs); }
  }
  for (const tx of [7.6, 10.6]) b.box(0.03, 0.03, CHUNK, 0x3a3a44, tx, 5.8, -CHUNK / 2);
  b.box(1.9, 0.16, CHUNK, 0xd8c4cc, 13.25, 0.07, -CHUNK / 2).box(0.16, 0.18, CHUNK, 0xf4eaea, 12.3, 0.07, -CHUNK / 2);
  // along the edge of the prom: tubs of flowers, posts with a chain of bulbs between them, and a gull or two hoping for chips
  for (let i = 0; i < 10; i++) {
    const z = -2 - i * 4;
    b.cyl(0.09, 0.13, 0.75, BPL.navy, 5.66, 0.37, z, 0, 0, 0, { seg: 8 }).cyl(0.12, 0.12, 0.05, BPL.gold, 5.66, 0.62, z, 0, 0, 0, { seg: 8 }).sph(0.13, 0xfff1c2, 5.66, 0.84, z, 1, 1, 1, { seg: 7, glow: true });
    if (i < 9) hmBulbs(b, [[5.66, 0.7, z], [5.66, 0.46, z - 1.3], [5.66, 0.46, z - 2.7], [5.66, 0.7, z - 4]], 0.45, 0.06, BPL.bulbs, i);
    b.sph(0.1, 0xffffff, 13.0, 0.2, z, 1, 0.3, 1, { seg: 4 });
  }
  for (const z of [-20, -36]) {
    b.cyl(0.46, 0.34, 0.5, 0xf0e4e4, 5.35, 0.25, z, 0, 0, 0, { seg: 10 }).tor(0.46, 0.05, BPL.gold, 5.35, 0.5, z, PI / 2, 0, 0, { seg: 10, tseg: 3 }).sph(0.44, 0x3f8f58, 5.35, 0.56, z, 1, 0.6, 1, { seg: 8 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.12 + (i % 3) * 0.12; hmBloom(b, 5.35 + Math.cos(a) * q, 0.86 - q * 0.45, z + Math.sin(a) * q, 0.13, [0xff5f8f, 0xffffff, 0xffb347][i % 3]); }
  }
  hmGull(b, 5.3, 0, -12.5 - rng() * 4, 0.8, { ry: 0.4 + rng() });
};
// A row of beach huts on the sands with their backs to the wall, every one a different colour; n of them from z0 away. They face the boards.
const beachHutsInto = (b, x, z0, n, k) => {
  const cols = [0xff6f8f, 0x3fb0d8, 0xffd04a, 0x4fbf8a, 0xa880e0, 0xff9a50];
  for (let i = 0; i < n; i++) b.at(x, -1.62, z0 - i * 2.5, PI / 2, () => {
    const c = cols[(i + k) % 6];
    b.box(2.1, 2.3, 2.2, c, 0, 1.4, 0, 0, 0, 0, { grad: 0.85 }).box(2.3, 0.3, 2.6, 0x8a6a5a, 0, 0.15, 0.1).prism(2.5, 0.95, 2.6, c, 0, 2.5, 0.05, 0);
    for (let q = 0; q < 4; q++) b.box(0.26, 2.2, 0.04, 0xfff6ec, -0.86 + q * 0.573, 1.42, 1.11).box(0.04, 2.2, 0.28, 0xfff6ec, 1.05, 1.42, -0.8 + q * 0.55).box(0.04, 2.2, 0.28, 0xfff6ec, -1.05, 1.42, -0.8 + q * 0.55);
    b.box(0.8, 1.5, 0.06, c, 0, 1.05, 1.13).box(0.7, 1.4, 0.07, 0xffffff, 0, 1.02, 1.13).box(0.6, 0.5, 0.08, 0xfff0b8, 0, 1.35, 1.13, 0, 0, 0, { glow: i % 2 === 0 });
    for (const sx of [-1, 1]) b.box(1.5, 0.12, 0.08, 0xffffff, sx * 0.6, 2.96, 1.37, 0, 0, sx * -0.65);
    b.sph(0.1, BPL.bulbs[i % 4], 0, 3.5, 1.37, 1, 1, 1, { seg: 6, glow: true });
  });
};
// A picture in lights as big as a house, on a frame standing on the sands and facing up the boards towards Robyn. Its outline is always lit;
// the parts named 'a' and 'b' take turns ('flash' in animate), so that it moves: 0 a donkey galloping, 1 a paddle steamer on the waves, 2 fish leaping over a stick of rock.
const lightPicture = (k) => prefab('lightPicture' + k, () => {
  const g = new THREE.Group(), base = new Builder(0.9), A = new Builder(1), B = new Builder(1), Y = BPL.bulbs;
  const line = (b, col, pts, gap = 0.34) => hmBulbs(b, pts.map(([x, y]) => [x, y, 0.12]), gap, 0.15, Array.isArray(col) ? col : [col]);
  const ring = (b, col, x, y, r, ry = r, a0 = 0, a1 = PI * 2) => { const n = Math.max(6, Math.round((a1 - a0) * (r + ry) / 2 / 0.34)), p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([x + Math.cos(a) * r, y + Math.sin(a) * ry]); } line(b, col, p); };
  for (const sx of [-1, 1]) { base.cyl(0.14, 0.18, 10, BPL.navy, sx * 4.9, 5, 0, 0, 0, 0, { seg: 7 }).sph(0.36, 0xfff1c2, sx * 4.9, 10.2, 0, 1, 1, 1, { seg: 8, glow: true }).box(0.14, 0.14, 4, BPL.navy, sx * 4.9, 2.4, -1.4, 0.9, 0, 0); }
  for (const y of [2.2, 9.4]) base.box(9.8, 0.12, 0.12, BPL.navy, 0, y, 0);
  base.box(9.7, 7.1, 0.06, 0x241c4a, 0, 5.8, -0.08, 0, 0, 0, HM_LAY);
  line(base, [Y[0], Y[1], Y[2]], [[-4.7, 2.4], [4.7, 2.4], [4.7, 9.2], [-4.7, 9.2], [-4.7, 2.4]], 0.5);
  if (k === 0) {
    base.sph(1, 0x8a5a48, -0.3, 5.7, 0, 1.9, 0.92, 0.06, { seg: 14 }).sph(1, 0x8a5a48, 2.9, 7.5, 0, 0.78, 0.44, 0.06, { seg: 10 }).box(0.8, 1.9, 0.06, 0x8a5a48, 1.75, 6.8, 0, 0, 0, -0.6);
    ring(base, 0xffb347, -0.3, 5.7, 2.0, 1.0); line(base, 0xffb347, [[1.3, 6.3], [2.3, 7.5]]); ring(base, 0xffb347, 2.9, 7.5, 0.85, 0.5); ring(base, 0xffffff, 3.1, 7.6, 0.1);
    line(base, 0xff6fae, [[2.4, 8.0], [2.1, 8.9]]); line(base, 0xff6fae, [[2.8, 8.0], [2.9, 8.9]]); line(base, 0x6ff0ff, [[-1.0, 6.7], [-1.1, 5.2], [0.4, 5.2], [0.3, 6.7]]); line(base, 0x9dff6a, [[-4.4, 3.1], [4.4, 3.1]], 0.45);
    line(A, 0xffb347, [[-1.7, 5.1], [-3.0, 3.6]]); line(A, 0xffb347, [[-1.2, 4.8], [-0.6, 3.5]]); line(A, 0xffb347, [[1.0, 5.0], [2.6, 3.9]]); line(A, 0xffb347, [[0.6, 4.8], [0.3, 3.5]]); line(A, 0xff6fae, [[-2.3, 6.0], [-3.6, 6.7]]);
    line(B, 0xffb347, [[-1.7, 5.1], [-1.9, 3.5]]); line(B, 0xffb347, [[-1.2, 4.8], [-2.4, 4.0]]); line(B, 0xffb347, [[1.0, 5.0], [1.2, 3.5]]); line(B, 0xffb347, [[0.6, 4.8], [1.9, 4.0]]); line(B, 0xff6fae, [[-2.3, 6.0], [-3.3, 5.2]]);
  } else if (k === 1) {
    base.box(6.0, 1.4, 0.06, 0x2a5a9a, 0, 4.5, 0).box(4.6, 0.8, 0.06, 0x8a88b8, -0.1, 5.8, 0); for (const x of [-1.0, 0.8]) base.box(0.7, 1.3, 0.06, 0xa03a4a, x, 7.2, 0);
    line(base, 0x6ff0ff, [[-3.6, 5.2], [3.8, 5.2], [2.9, 3.8], [-2.9, 3.8], [-3.6, 5.2]]); line(base, 0xffffff, [[-2.4, 5.5], [-2.4, 6.3], [2.2, 6.3], [2.2, 5.5]]);
    for (const x of [-1.0, 0.8]) { line(base, 0xff6f6f, [[x - 0.35, 6.6], [x - 0.35, 7.9], [x + 0.35, 7.9], [x + 0.35, 6.6]]); }
    ring(base, 0xffe27a, 0, 4.6, 0.95);
    for (let i = 0; i < 3; i++) { ring(A, 0xffffff, -1.3 - i * 0.95, 8.2 + i * 0.22, 0.26 + i * 0.1); ring(B, 0xffffff, -1.8 - i * 0.9, 8.3 + i * 0.2, 0.3 + i * 0.1); }
    for (let i = 0; i < 5; i++) { ring(A, 0x3fa8ff, -3.6 + i * 1.8, 2.9, 0.8, 0.45, 0, PI); ring(B, 0x3fa8ff, -2.7 + i * 1.8, 2.9, 0.8, 0.45, 0, PI); }
    for (let i = 0; i < 4; i++) { const p = (b, q) => { const a = i * PI / 4 + q; line(b, 0xffe27a, [[-Math.cos(a) * 0.8, 4.6 - Math.sin(a) * 0.8], [Math.cos(a) * 0.8, 4.6 + Math.sin(a) * 0.8]]); }; p(A, 0); p(B, PI / 8); }
  } else {
    base.box(1.2, 4.7, 0.06, 0xa04a78, 0, 5.2, 0);
    line(base, 0xff6fae, [[-0.6, 2.9], [-0.6, 7.6], [0.6, 7.6], [0.6, 2.9]]); for (let i = 0; i < 4; i++) line(base, 0xffffff, [[-0.5, 3.3 + i * 1.1], [0.5, 4.0 + i * 1.1]]);
    const fish = (b, x, y, d, c) => { ring(b, c, x, y, 0.95, 0.55); line(b, c, [[x - d * 0.95, y], [x - d * 1.6, y + 0.55], [x - d * 1.6, y - 0.55], [x - d * 0.95, y]]); ring(b, 0xffffff, x + d * 0.45, y + 0.15, 0.08); };
    fish(A, -2.9, 5.2, 1, 0x6ff0ff); fish(A, 2.7, 7.4, 1, 0x9dff6a); fish(B, -2.4, 7.4, 1, 0x6ff0ff); fish(B, 3.0, 5.0, 1, 0x9dff6a);
    for (let i = 0; i < 5; i++) { ring(A, 0x3fa8ff, -3.6 + i * 1.8, 2.9, 0.8, 0.45, 0, PI); ring(B, 0x3fa8ff, -2.7 + i * 1.8, 2.9, 0.8, 0.45, 0, PI); }
    ring(base, 0xffe27a, 0, 8.3, 0.4);
  }
  g.add(base.build({ cast: false, receive: false }));
  const a = A.build(), c = B.build(); a.name = 'a'; c.name = 'b'; c.visible = false; g.add(a, c);
  return g;
});
// One building on the front: w wide (along the prom), h high, with its front at x = 0 facing -x, its windows lit and a shop below.
const bpBuildingInto = (b, z, w, h, col, rng) => {
  const D = 9, dark = shadeHex(col, 0.55), W = 0xfff4ec, bays = Math.max(2, Math.floor((w - 0.6) / 2.9)), bw = (w - 0.6) / bays, floors = Math.max(1, Math.floor((h - 4) / 2.5)), kind = Math.floor(rng() * 3);
  b.box(D, h, w - 0.16, col, D / 2, h / 2, z, 0, 0, 0, { grad: 0.8 });
  for (const s of [-1, 1]) b.box(0.34, h, 0.42, W, -0.02, h / 2, z + s * (w / 2 - 0.3));
  b.box(0.5, 0.36, w, W, -0.05, h - 0.18, z).box(0.36, 0.18, w, dark, -0.02, h - 0.5, z).box(0.5, 0.24, w, W, -0.08, 4.0, z);
  // the roof: a gable in front, a slate roof with dormers, or a pair of little domes
  if (kind === 0) { b.box(D - 1, 1.6, w - 0.4, 0x5a5478, D / 2 + 0.5, h + 0.7, z, 0, 0, 0, { grad: 0.8 }); for (const s of [-1, 1]) b.box(1.2, 1.3, 1.5, W, 0.7, h + 0.65, z + s * w * 0.22).prism(1.8, 0.8, 1.5, dark, 0.7, h + 1.3, z + s * w * 0.22, PI / 2).box(0.06, 0.8, 0.9, 0xffe8b0, 0.09, h + 0.65, z + s * w * 0.22, 0, 0, 0, { glow: true }); }
  else if (kind === 1) b.prism(w * 0.62, 2.4, 1.0, W, 0.5, h, z, PI / 2).prism(w * 0.52, 2.0, 1.04, col, 0.46, h + 0.1, z, PI / 2).cyl(0.5, 0.5, 0.1, 0xffe8b0, -0.08, h + 0.85, z, 0, 0, PI / 2, { seg: 12, glow: true });
  else { b.box(0.3, 0.7, w, W, 0.1, h + 0.3, z); for (const s of [-1, 1]) b.cyl(0.75, 0.75, 0.9, W, 1.0, h + 0.4, z + s * (w / 2 - 1.1), 0, 0, 0, { seg: 10 }).dome(0.85, 0x3f9a8a, 1.0, h + 0.8, z + s * (w / 2 - 1.1), 0, 0, 0, 1, 1.2, 1, { seg: 10 }).cone(0.08, 0.7, BPL.gold, 1.0, h + 2.1, z + s * (w / 2 - 1.1), 0, 0, 0, { seg: 5 }); }
  b.box(0.7, 1.5, 0.7, 0xb8543a, D * 0.6, h + 1.6, z + w * 0.3).cyl(0.16, 0.2, 0.5, 0xe08a5a, D * 0.6, h + 2.5, z + w * 0.3, 0, 0, 0, { seg: 6 });
  // bay windows up the front, some with the lights on
  for (let i = 0; i < bays; i++) {
    const wz = z - (w - 0.6) / 2 + (i + 0.5) * bw;
    b.box(0.9, floors * 2.5 - 0.5, bw * 0.62, W, -0.12, 4.3 + (floors * 2.5 - 0.5) / 2, wz, 0, 0, 0, { grad: 0.9 });
    for (let f = 0; f < floors; f++) {
      const wy = 5.35 + f * 2.5, lit = rng() < 0.6, gc = lit ? pick(rng, [0xf0bc60, 0xf0cc88, 0xe8a068]) : 0x5a78b0;
      b.box(0.1, 1.3, bw * 0.5, gc, -0.58, wy, wz, 0, 0, 0, { glow: lit, grad: 1 });
      for (const s of [-1, 1]) b.box(0.5, 1.3, 0.06, gc, -0.24, wy, wz + s * bw * 0.32, 0, 0, 0, { glow: lit, grad: 1 });
      b.box(0.14, 1.36, 0.08, W, -0.6, wy, wz).box(0.14, 0.08, bw * 0.5, W, -0.6, wy + 0.2, wz).box(0.24, 0.34, bw * 0.66, dark, -0.55, wy - 1.0, wz);
      if ((i + f) % 3 === 0) for (let q = 0; q < 4; q++) b.sph(0.13, q % 2 ? 0xff5f8f : 0x4f9a50, -0.74, wy - 0.76, wz - 0.5 + q * 0.33, 1, 0.9, 1, { seg: 5 });
    }
  }
  // the shop: a lit window full of good things, a door, a striped awning with a scalloped edge
  const ac = pick(rng, [BPL.red, BPL.blue, BPL.green, 0xe8508f, 0xe07a20]), sw = w - 1.2;
  b.box(0.1, 1.9, sw, 0xe8a850, -0.03, 1.55, z, 0, 0, 0, { glow: true, grad: 0.6 }).box(0.3, 0.6, sw, ac, -0.06, 0.4, z).box(0.3, 0.9, w - 0.3, dark, -0.1, 3.4, z).box(0.14, 2.3, 1.1, ac, -0.1, 1.2, z + sw * 0.32).box(0.16, 1.2, 0.7, 0xffe8b0, -0.12, 1.6, z + sw * 0.32, 0, 0, 0, { glow: true });
  for (let i = 0; i <= 4; i++) b.box(0.2, 2.1, 0.12, W, -0.06, 1.6, z - sw / 2 + i * sw * 0.68 / 4);
  for (let i = 0; i < 6; i++) b.sph(0.24, [0xe8508f, 0x3f8fe0, 0xffffff, 0x9a5ae0][i % 4], -0.12, 0.95, z - sw / 2 + 0.6 + i * sw * 0.105, 0.6, 1.2, 1, { seg: 6 });
  const N = Math.round((w - 0.6) / 0.62), aw = (w - 0.6) / N;
  for (let i = 0; i < N; i++) { const az = z - (w - 0.6) / 2 + (i + 0.5) * aw, c = i % 2 ? 0xffffff : ac; b.box(1.7, 0.07, aw, c, -0.8, 2.72, az, 0, 0, 0.32, { sharp: true, grad: 1 }).cyl(aw / 2, aw / 2, 0.06, c, -1.6, 2.42, az, 0, 0, PI / 2, { seg: 8, sharp: true }); }
  hmBulbs(b, [[-0.35, h + 0.05, z - w / 2 + 0.3], [-0.35, h + 0.05, z + w / 2 - 0.3]], 0.62, 0.12, BPL.bulbs);
  for (const s of [-1, 1]) hmBulbs(b, [[-0.26, 4.4, z + s * (w / 2 - 0.3)], [-0.26, h - 0.7, z + s * (w / 2 - 0.3)]], 0.7, 0.1, [BPL.bulbs[0], BPL.bulbs[1]]);
};
// Big things fixed to the fronts: 0 an ice cream, 1 a star that says hello, 2 a fish, 3 an arrow of bulbs. They hang over the pavement, facing Robyn.
const bpHangSignInto = (b, x, y, z, k) => {
  b.box(1.6, 0.1, 0.1, BPL.navy, x + 0.7, y + 1.1, z);
  if (k === 0) iceConeInto(b, x, y - 1.3, z, 1.5);
  else if (k === 1) { starInto(b, x, y, z, 2.0, 0xffd23f, { glow: true, grad: 0.9 }); bpFaceInto(b, x, y, z + 0.26, 0.9); }
  else if (k === 2) { b.sph(0.6, 0x3fa8e8, x, y, z, 1.5, 0.95, 0.4, { seg: 12 }).cone(0.55, 0.8, 0xffb347, x + 1.1, y, z, 0, 0, PI / 2, { seg: 4 }).cone(0.3, 0.5, 0xffb347, x, y + 0.65, z, 0, 0, 0, { seg: 4 }).sph(0.16, 0xffffff, x - 0.5, y + 0.12, z + 0.2, 1, 1, 0.5, { seg: 7 }).sph(0.08, BPL.eye, x - 0.53, y + 0.12, z + 0.28, 1, 1, 0.5, { seg: 5 }); for (let i = 0; i < 12; i++) b.sph(0.09, BPL.bulbs[i % 4], x + Math.cos(i * 0.524) * 1.0, y + Math.sin(i * 0.524) * 0.66, z + 0.1, 1, 1, 1, { seg: 5, glow: true }); }
  else { b.box(1.5, 0.5, 0.14, BPL.red, x, y + 0.5, z).cone(0.6, 0.9, BPL.red, x, y - 0.3, z, PI, 0, 0, { seg: 4 }); hmBulbs(b, [[x - 0.7, y + 0.5, z + 0.12], [x + 0.7, y + 0.5, z + 0.12], [x, y - 0.6, z + 0.12], [x - 0.7, y + 0.5, z + 0.12]], 0.26, 0.09, [BPL.bulbs[0], 0xffffff]); }
};
const blackpoolSet = (k) => prefab('bpSet' + k, () => {
  const b = new Builder(0.86), rng = makeRng(4410 + k), g = new THREE.Group();
  blackpoolGroundInto(b, rng);
  const widths = [[10, 9, 11, 10], [9, 12, 9, 10], [11, 10, 8, 11]][k];
  let z = 0;
  const signs = [];
  widths.forEach((w, i) => {
    const col = BP_FRONTS[(k * 4 + i * 3) % BP_FRONTS.length], h = 9 + ((k + i) % 3) * 2.2;
    b.at(14.2, 0, 0, 0, () => squareEdges(() => bpBuildingInto(b, z - w / 2, w, h, col, rng)));
    signs.push([z - w / 2, w, BP_SIGNS[(k * 3 + i) % BP_SIGNS.length]]); z -= w;
  });
  const hz = -widths[0]; bpHangSignInto(b, 13.0, 6.1, hz, k === 0 ? 0 : k === 1 ? 2 : 1); bpHangSignInto(b, 13.0, 6.1, hz - widths[1] - widths[2], k === 1 ? 1 : 3);
  if (k === 0) {
    // the donkeys' stand on the sands: a striped hut and three donkeys waiting their turn
    b.at(-17, -1.6, -31, PI / 2, () => {
      b.box(3, 2.4, 2.2, 0xffffff, 0, 1.2, 0).box(3.2, 0.12, 2.6, BPL.red, 0, 2.45, 0).prism(3.2, 0.8, 2.6, BPL.red, 0, 2.5, 0, 0);
      for (let i = 0; i < 5; i++) b.box(0.3, 2.4, 2.22, BPL.blue, -1.2 + i * 0.6, 1.2, 0);
    });
    for (let i = 0; i < 3; i++) donkeyInto(b, -12.5 - i * 1.9, -1.6, -34.5, 1, { ry: -PI / 2, saddle: [BPL.red, BPL.blue, 0xe8508f][i], hat: i === 1 });
  }
  g.add(b.build({ cast: true, receive: true }));
  for (const [sz, w, [txt, c]] of signs) { const s = signMesh(txt, Math.min(w - 2, 5.4), 0.8, '#fff3d6', c, '#ffc928'); s.position.set(14.08, 3.45, sz); s.rotation.y = -PI / 2; g.add(s); }
  if (k === 0) { const s = signMesh('DONKEY RIDES', 2.8, 0.55, '#fff3d6', '#d8323a', '#2f6fd8'); s.position.set(-17, 0.15, -29.42); g.add(s); }
  return g;
});
// The stretch with the great tower in it, with a building either side.
const blackpoolTower = () => prefab('bpTower', () => {
  const b = new Builder(0.86), rng = makeRng(4499), g = new THREE.Group();
  blackpoolGroundInto(b, rng);
  b.at(14.2, 0, 0, 0, () => squareEdges(() => { bpBuildingInto(b, -6.5, 12.5, 11.2, BP_FRONTS[1], rng); bpBuildingInto(b, -33.5, 12.5, 9, BP_FRONTS[2], rng); }));
  b.at(21, 0, -20, -PI / 2, () => bigTowerInto(b, 0, 0, 0, 44));
  g.add(b.build({ cast: true, receive: true }));
  const s = signMesh('THE TOWER', 5.5, 1.0, '#22365c', '#ffc928', '#ffc928'); s.position.set(14.38, 4.6, -20); s.rotation.y = -PI / 2; g.add(s);
  for (const [sz, [txt, c]] of [[-6.5, BP_SIGNS[0]], [-33.5, BP_SIGNS[2]]]) { const t = signMesh(txt, 5, 0.8, '#fff3d6', c, '#ffc928'); t.position.set(14.08, 3.45, sz); t.rotation.y = -PI / 2; g.add(t); }
  return g;
});
// A pier striding out to sea from the sands: iron legs, a long deck with railings and lamps, and at the far end a big wheel
// (k = 0) or a pavilion with domes (k = 1). It runs along -x, 8 wide, centred on z = -20 of its stretch.
const bpPier = (k) => prefab('bpPier' + k, () => {
  const b = new Builder(0.86), g = new THREE.Group(), x0 = -6, x1 = -46, y = 0.5, zc = -20;
  b.box(x0 - x1, 0.3, 8, C.woodDark, (x0 + x1) / 2, y - 0.15, zc).box(x0 - x1, 0.4, 0.3, BPL.cream, (x0 + x1) / 2, y - 0.4, zc + 4);
  for (let x = x0 - 2; x > x1; x -= 5) for (const sz of [-1, 1]) b.cyl(0.18, 0.2, 4.4, 0x5a4a44, x, y - 2.4, zc + sz * 3.6, 0, 0, 0, { seg: 7 });
  for (let x = x0 - 2; x > x1; x -= 5) b.box(0.2, 0.2, 7.4, 0x5a4a44, x, y - 1.6, zc, 0.5, 0, 0).box(0.2, 0.2, 7.4, 0x5a4a44, x, y - 1.6, zc, -0.5, 0, 0);
  for (const sz of [-1, 1]) {
    b.box(x0 - x1, 0.07, 0.07, 0xffffff, (x0 + x1) / 2, y + 1.0, zc + sz * 3.9).box(x0 - x1, 0.05, 0.05, 0xffffff, (x0 + x1) / 2, y + 0.55, zc + sz * 3.9);
    for (let x = x0; x > x1; x -= 2) b.box(0.07, 1.0, 0.07, 0xffffff, x, y + 0.5, zc + sz * 3.9);
    for (let x = x0 - 4; x > x1 + 4; x -= 8) b.cyl(0.06, 0.08, 3.4, BPL.green, x, y + 1.7, zc + sz * 3.6, 0, 0, 0, { seg: 6 }).sph(0.22, 0xfff1c2, x, y + 3.5, zc + sz * 3.6, 1, 1, 1, { seg: 6, glow: true });
    for (let i = 0; i < 20; i++) b.sph(0.1, BPL.bulbs[i % 4], x0 - 1 - i * 2, y + 1.15, zc + sz * 3.9, 1, 1, 1, { seg: 4, glow: true });
  }
  // the end of the pier, wider, with something to do on it
  b.box(16, 0.3, 14, C.woodDark, x1 + 2, y - 0.15, zc);
  for (const [px, pz] of [[-6, -6], [6, -6], [-6, 6], [6, 6], [0, -6], [0, 6]]) b.cyl(0.22, 0.24, 4.4, 0x5a4a44, x1 + 2 + px, y - 2.4, zc + pz, 0, 0, 0, { seg: 7 });
  b.at(x0 - 3, y, zc, 0, () => { for (const sz of [-1, 1]) b.box(0.9, 3.4, 0.9, BPL.cream, 0, 1.7, sz * 3.6).sph(0.55, BPL.green, 0, 3.6, sz * 3.6, 1, 1.4, 1, { seg: 10 }).cone(0.06, 0.6, BPL.gold, 0, 4.4, sz * 3.6, 0, 0, 0, { seg: 5 }); b.box(0.5, 0.6, 7.2, BPL.cream, 0, 3.1, 0); for (let i = 0; i < 9; i++) b.sph(0.1, BPL.bulbs[i % 4], 0.28, 3.1, -3.2 + i * 0.8, 1, 1, 1, { seg: 4, glow: true }); });
  g.add(b.build({ cast: true, receive: true }));
  const s = signMesh(k === 0 ? 'CENTRAL PIER' : 'NORTH PIER', 6.6, 0.85, '#22365c', '#fff3d6', '#ffc928'); s.position.set(-24, y + 1.7, zc + 4.08); g.add(s);
  if (k === 0) { const f = ferris(); f.position.set(x1 + 2, y, zc); f.name = 'pierWheel'; g.add(f); }
  else { const p = pavilion(); p.position.set(x1 + 3, y, zc); p.rotation.y = PI; p.scale.setScalar(0.95); g.add(p); }
  return g;
});
// An arch of lights across the prom: two posts, a curve of coloured bulbs, and a crown in lights at the top.
const illumArch = () => prefab('illumArch', () => {
  const b = new Builder(0.88), R = 5.3, Y0 = 5.7, RISE = 1.7, cols = BPL.bulbs;
  for (const sx of [-1, 1]) {
    b.cyl(0.32, 0.38, 0.4, BPL.green, sx * R, sx < 0 ? -1.4 : 0.2, 0, 0, 0, 0, { seg: 10 });
    b.cyl(0.13, 0.16, Y0 + (sx < 0 ? 1.6 : 0), BPL.green, sx * R, (Y0 - (sx < 0 ? 1.6 : 0)) / 2, 0, 0, 0, 0, { seg: 8 }).sph(0.22, BPL.gold, sx * R, Y0, 0, 1, 1, 1, { seg: 8 });
    for (let i = 0; i < 6; i++) b.sph(0.11, cols[i % 3], sx * (R - 0.17), 0.8 + i * 0.85, 0.08, 1, 1, 1, { seg: 4, glow: true });
  }
  b.add(new THREE.TorusGeometry(R, 0.07, 5, 28, PI), BPL.green, 0, Y0, 0, 0, 0, 0, 1, RISE / R, 1);
  b.add(new THREE.TorusGeometry(R - 0.5, 0.05, 5, 28, PI), BPL.green, 0, Y0, 0, 0, 0, 0, 1, (RISE - 0.35) / (R - 0.5), 1);
  for (let i = 0; i <= 26; i++) { const a = i * PI / 26; b.sph(0.13, cols[i % cols.length], Math.cos(a) * R, Y0 + Math.sin(a) * RISE, 0.08, 1, 1, 1, { seg: 5, glow: true }); }
  for (let i = 1; i < 18; i++) { const a = i * PI / 18; b.sph(0.1, cols[(i + 2) % cols.length], Math.cos(a) * (R - 0.5), Y0 + Math.sin(a) * (RISE - 0.35), 0.08, 1, 1, 1, { seg: 4, glow: true }); }
  // the crown
  const cy = Y0 + RISE + 0.25;
  b.box(2.2, 0.4, 0.15, BPL.gold, 0, cy, 0, 0, 0, 0, { glow: true });
  for (let i = 0; i < 5; i++) { const x = -0.9 + i * 0.45, h = i % 2 ? 0.55 : 0.9; b.cone(0.18, h, BPL.gold, x, cy + 0.2 + h / 2, 0, 0, 0, 0, { seg: 4, glow: true }).sph(0.1, i % 2 ? 0x6ff0ff : 0xff6fae, x, cy + 0.25 + h, 0, 1, 1, 1, { seg: 5, glow: true }); }
  for (let i = 0; i < 4; i++) b.sph(0.08, [0xff4f6a, 0x6ff0ff, 0x9dff6a, 0xff4f6a][i], -0.68 + i * 0.45, cy, 0.1, 1, 1, 1, { seg: 5, glow: true });
  return b.build({ cast: false, receive: false });
});
// A string of coloured bulbs, 20 m long, hanging in a curve between two lamp posts.
const lights20 = () => prefab('lights20', () => {
  const b = new Builder(1), N = 24, cols = BPL.bulbs;
  for (let i = 0; i <= N; i++) {
    const t = i / N, y = -1.6 * t * (1 - t), z = -t * 20;
    if (i < N) { const t2 = (i + 1) / N, y2 = -1.6 * t2 * (1 - t2); b.box(0.015, 0.015, Math.hypot(20 / N, y2 - y), 0x2a2a30, 0, (y + y2) / 2, z - 10 / N, Math.atan2(y2 - y, 20 / N), 0, 0); }
    b.add(new THREE.IcosahedronGeometry(0.115), cols[i % cols.length], 0, y - 0.12, z, 0, i, 0, 1, 1.25, 1, { glow: true, grad: 1 });
  }
  return b.build({ cast: false, receive: false });
});
// The trams: one each way along the prom (see 'tram' in animate). Two cars, named for the animation.
const bpTrams = () => prefab('bpTrams', () => {
  const g = new THREE.Group();
  const car = (col, x) => { const b = new Builder(0.86); tramInto(b, 0, 0, 0, col); const m = b.build({ cast: true, receive: false }); m.position.x = x; return m; };
  const a = car(BPL.green, 7.6); a.name = 'car'; g.add(a);
  const c = car(0xe8508f, 10.6); c.name = 'car2'; g.add(c);
  return g;
});
// A donkey for the rides along the sands.
const bpDonkey = (v) => prefab('bpDonkey' + v, () => {
  const b = new Builder(0.86);
  donkeyInto(b, 0, 0, 0, 1, { saddle: [BPL.red, BPL.blue, 0xe8508f][v], hat: v === 2 ? BPL.red : v === 0 });
  return b.build({ cast: true, receive: false });
});

// Blackpool's lamp-posts: navy and gold with two round lamps, and on top a picture in lights: a star, a fish, an ice cream or a heart, turn and turn about.
let bpLampN = 0;
const bpLamp = () => { const k = bpLampN++ % 4; return prefab('bpLamp' + k, () => {
  const b = new Builder(0.82), N = 0x24407a;
  b.cyl(0.2, 0.26, 0.34, N, 0, 0.17, 0, 0, 0, 0, { seg: 10 }).cyl(0.12, 0.18, 0.5, N, 0, 0.58, 0, 0, 0, 0, { seg: 10 }).tor(0.15, 0.035, BPL.gold, 0, 0.84, 0, PI / 2, 0, 0, { seg: 10, tseg: 4 }).cyl(0.065, 0.09, 2.9, N, 0, 2.2, 0, 0, 0, 0, { seg: 9 }).cyl(0.1, 0.1, 0.07, BPL.gold, 0, 2.3, 0, 0, 0, 0, { seg: 9 });
  hmPole(b, 0.1, 1.1, [BPL.rock, 0xffffff], 6, 3.4, 0, 1.5, 0);
  b.box(1.24, 0.07, 0.07, N, 0, 3.55, 0).sph(0.12, BPL.gold, 0, 3.7, 0, 1, 1, 1, { seg: 8 });
  for (const sx of [-1, 1]) b.tor(0.3, 0.03, BPL.gold, sx * 0.3, 3.5, 0, 0, 0, sx > 0 ? -PI / 2 : PI, { arc: PI / 2, seg: 7, tseg: 4 }).cyl(0.07, 0.1, 0.09, BPL.gold, sx * 0.58, 3.43, 0, 0, 0, 0, { seg: 8 }).sph(0.17, 0xfff1c2, sx * 0.58, 3.25, 0, 1, 1, 1, { seg: 9, glow: true });
  const y = 4.32, ring = (pts, cols, gap = 0.13) => hmBulbs(b, pts.map(([u, v]) => [u, y + v, 0.1]), gap, 0.05, cols);
  if (k === 0) { starInto(b, 0, y, 0, 0.95, 0xffd23f, { glow: true, grad: 0.85 }); bpFaceInto(b, 0, y, 0.12, 0.42); }
  else if (k === 1) { b.sph(0.36, 0x35c8f0, 0.06, y, 0, 1.2, 0.85, 0.35, { seg: 10, glow: true, grad: 0.7 }).cone(0.28, 0.4, 0xff9a3c, -0.5, y, 0, 0, 0, -PI / 2, { seg: 4, glow: true }).cone(0.15, 0.26, 0xff9a3c, 0, y + 0.36, 0, 0, 0, 0, { seg: 4, glow: true }).sph(0.08, 0xffffff, 0.28, y + 0.08, 0.12, 1, 1, 0.5, { seg: 6 }).sph(0.04, BPL.eye, 0.3, y + 0.08, 0.16, 1, 1, 0.5, { seg: 5 }); }
  else if (k === 2) { b.cone(0.26, 0.6, 0xf0b050, 0, y - 0.16, 0, PI, 0, 0, { seg: 8, glow: true, grad: 0.75 }).sph(0.3, 0xff8ab8, 0, y + 0.22, 0, 1, 0.85, 0.8, { seg: 10, glow: true, grad: 0.8 }).sph(0.2, 0xfff4e4, 0, y + 0.46, 0, 1, 0.85, 0.8, { seg: 9, glow: true, grad: 0.85 }).sph(0.08, 0xff3f4f, 0, y + 0.66, 0, 1, 1, 1, { seg: 6, glow: true }); }
  else { for (const sx of [-1, 1]) b.sph(0.27, 0xff4f7f, sx * 0.19, y + 0.12, 0, 1, 1, 0.45, { seg: 10, glow: true, grad: 0.8 }); b.cone(0.42, 0.62, 0xff4f7f, 0, y - 0.24, 0, PI, 0, 0, { seg: 8, glow: true, grad: 0.8 }); ring([[0, 0.12], [-0.22, 0.42], [-0.48, 0.18], [0, -0.58], [0.48, 0.18], [0.22, 0.42], [0, 0.12]], [0xffffff]); }
  return b.build({ cast: true });
}); };

// ---------- zone gateways ----------
const ZONE_NAMES = ['THE PROMENADE', 'GRAND PIER', 'OLD HARBOUR', 'MIDNIGHT FUNFAIR', 'STORM POINT', 'SANDCASTLE BAY', "SMUGGLERS' COVE", 'FROSTY PIER', 'THE SEWERS', 'SPACE PIER', 'CHRISTMAS PIER', 'MARSHMALLOW SHORE', 'SPIRAL BAY', 'SKY-HIGH MOUNTAIN', 'ROLLERCOASTER WORLD', 'THE GLASS TUNNEL', 'CHOCOLATE COAST', 'MOO TOWN', 'LAND OF MIRRORS', 'THE MUSEUM', 'DREAM TIME', 'PIXEL LAND', 'DISCO LAND', 'UPSIDE-DOWN WORLD', 'GIRAFFE WORLD', 'ORCHARD LAND', 'FRIENDLY GHOST WORLD', 'ANCIENT GREECE', 'ANCIENT TIME', 'ANCIENT EGYPT', 'ANCIENT ROME', 'IZZI WORLD', 'PIXEL WORLD', 'BLACKPOOL'];
const gateway = (zone) => prefab('gate' + zone, () => {
  const b = new Builder(0.85), col = [C.coral, 0x2a7a72, C.navy, FUN_PURPLE, 0x3d4a57, 0xff8a3c, 0x245f6b, 0x6fa8dc, 0x4f6a3a, 0x3a2a8a, 0xc23b2e, 0xff7ab8, 0x7a4fe0, 0x4f8f4a, 0xe5383b, 0x1f8fb5, 0x7a4526, 0xc23b2e, 0x6f8fd8, 0x2f7f86, 0x7a5a9a, 0x4fae56, 0xff3fa4, 0x3f8fe0, 0xe0a030, 0xd8324a, 0x6a4aa8, 0x2f6fd8, 0x4f9a48, 0xd89a2a, 0xc8282a, 0xe0483a, 0x2fb8b0, 0xd8323a][zone];
  for (const sx of [-1, 1]) {
    b.box(0.7, 0.9, 0.7, C.white, sx * 4.15, 0.45, 0).box(0.45, 5.4, 0.45, col, sx * 4.15, 3.6, 0).box(0.6, 0.2, 0.6, C.gold, sx * 4.15, 6.3, 0).sph(0.32, C.gold, sx * 4.15, 6.7, 0);
    b.box(0.3, 0.3, 1.6, col, sx * 3.5, 5.2, 0, 0, 0, sx * 0.8);
  }
  b.box(8.6, 1.25, 0.3, col, 0, 5.85, 0).box(8.9, 0.14, 0.42, C.gold, 0, 6.52, 0).box(8.9, 0.14, 0.42, C.gold, 0, 5.2, 0);
  for (let i = 0; i < 15; i++) b.sph(0.11, zone === 3 || zone === 7 || zone === 9 || zone === 10 ? BULBS[i % 4] : zone === 6 ? XTAL[i % 4] : zone === 8 ? (i % 2 ? 0xc8ff9a : SLIME) : i % 2 ? 0xffe27a : 0xffffff, -3.9 + i * 0.557, 6.72, 0.1, 1, 1, 1, { glow: true, seg: 6, grad: 1 });
  const g = new THREE.Group(); g.add(b.build({ cast: true }));
  const s = signMesh(ZONE_NAMES[zone], 7.2, 0.95, '#fff3d6', ['#c4412f', '#17544f', '#22365c', '#4a1f86', '#2c3640', '#c9601c', '#143f4a', '#2f5f96', '#2f4a22', '#2a1a6a', '#1f6b3e', '#b8327e', '#5a2fb0', '#2f6b3a', '#1f4f9a', '#0f5f86', '#4a2412', '#2f7a34', '#3a4a8a', '#4a3a2a', '#3a2a6a', '#1f5a2a', '#5a1a6a', '#1f4a8a', '#7a4a1a', '#2f7a34', '#4a3280', '#1f4fa8', '#2f6a2a', '#1f4a9a', '#8a1f24', '#2f5fa8', '#1f6a66', '#22365c'][zone], '#ffc928');
  s.position.set(0, 5.86, 0.17); if (zone === 23) s.rotation.z = PI;   // (the sign for the Upside-Down World is upside down, of course)
  g.add(s);
  return g;
});

// The lamp-posts and the strings between them in each level: null gives the pier's own green lamp-post and flags.
// (A lamp is a prefab standing at the origin, about 4.5 m tall, slim, its arms along x; a garland hangs from z = 0 to -20, its ends at y = 0 and dipping about 0.5 m.)
const LAMPS = {
  0: null,
  1: lampPearl,
  2: lampMast,
  3: lampStar,
  4: lampGale,
  5: lampBucket,
  6: coveLamp,
  7: frostLamp,
  8: pipeLamp,
  9: planetLamp,
  10: caneLamp,
  11: lollyLamp,
  12: rdCrookLamp,
  13: rdSkiLamp,
  14: rdRideLamp,
  15: null,
  16: rdChocLamp,
  17: rdCowLamp,
  18: mirrorLamp,
  19: null,
  20: dreamLamp,
  21: pixelLamp,
  22: discoLamp,
  23: upsideLamp,
  24: giraffeLamp,
  25: appleLamp,
  26: ghostPost,
  27: greekLamp,
  28: boneLamp,
  29: nileLamp,
  30: romeLamp,
  31: izziLamp,
  32: catLamp,
  33: bpLamp,
};
const GARLANDS = {
  0: null,
  1: swags20,
  2: signals20,
  3: lanterns20,
  4: null,
  5: shells20,
  6: coveString,
  7: woolly20,
  8: sockLine,
  9: starString20,
  10: firSwag20,
  11: sweetString20,
  12: rdWhirlString,
  13: rdWoolString,
  14: rdRideString,
  15: null,
  16: rdSweetString,
  17: rdMooBunting,
  18: mirrorGarland,
  19: null,
  20: dreamGarland,
  21: pixelGarland,
  22: discoGarland,
  23: upsideGarland,
  24: giraffeSwag,
  25: appleSwag,
  26: ghostSwag,
  27: greekSwag,
  28: boneSwag,
  29: nileSwag,
  30: romeGarland,
  31: izziGarland,
  32: catGarland,
  33: lights20,
};

// ---------- populate a chunk ----------
export function zoneName(z) { return ZONE_NAMES[z]; }
// The level's own scenery, then the street that closes in round it (street.js), which only builds where there is room left.
export function populate(group, rawIndex, zone, anim) { populateLevel(group, rawIndex, zone, anim); dressStreet(group, Math.abs(rawIndex), zone); }
function populateLevel(group, rawIndex, zone, anim) {
  const index = Math.abs(rawIndex);
  const rng = makeRng(index * 7919 + 13);
  const L = -DECK_HALF + 0.08, R = DECK_HALF - 0.08;
  const coast = zone === 14 || zone === 15;      // Rollercoaster World has coaster rails and its own frame in place of the pier's, and the Glass Tunnel has its tube
  if (!coast) { if (zone !== 23) place(group, under40(), 0, 0, 0); if (zone !== 19 && zone !== 25 && zone !== 28 && zone !== 30 && zone !== 31 && zone !== 32) place(group, rail40(), L, 0, 0); }
  const open = zone === 0 || zone === 5 || zone === 7 || (zone >= 9 && zone !== 12 && zone !== 18 && zone !== 20 && zone !== 21 && zone !== 22 && zone !== 23 && zone !== 24 && zone !== 26 && zone !== 27 && zone !== 29 && !coast);   // the right-hand side opens onto ground at deck level
  if (!open && zone !== 2 && !coast) place(group, rail40(), R, 0, 0);
  if (zone !== 8 && zone !== 15 && zone !== 19) for (const z of [-10, -30]) {
    const flags = zone !== 4 && zone !== 6, lamp = LAMPS[zone] || pierLamp, garland = GARLANDS[zone] || bunting20;
    place(group, lamp(), -4.05, 0, z, 0, 1.24); if (flags) place(group, garland(), -4.05, 4.86, z);
    if (zone !== 2) { place(group, lamp(), open ? 4.75 : 4.05, 0, z, 0, 1.24); if (flags) place(group, garland(), open ? 4.75 : 4.05, 4.86, z); }
    if (zone === 3 || zone === 10) for (const x of [-4.05, 4.05]) place(group, lightPool(), x * 0.82, 0.03, z);
  }
  // furniture along the shoulders
  const fz = [-4, -16, -24, -36];
  if (zone !== 8 && zone !== 18 && zone !== 19 && !coast) for (const z of fz) {
    const r = rng();
    if (r < 0.4) place(group, bench(), -3.95, 0, z, PI);
    else if (r < 0.55) place(group, lifeRing(), -4.2, 0, z, PI / 2);
    else if (r < 0.7) place(group, telescope(), -4.0, 0, z, -PI / 2);
  }
  if (index > 0 && index % ZONE_CHUNKS === 0) place(group, gateway(zone), 0, 0, -1.5);

  if (zone === 0) {
    place(group, promGround(), 0, 0, 0);
    place(group, backRow(index % 2), 0, 0, 0);
    const patterns = [[8, 12, 10, 10], [10, 8, 12, 10], [12, 10, 8, 10], [10, 10, 12, 8]];
    const pat = patterns[index % 4], byW = { 8: [0, 1, 2], 10: [3, 4, 5], 12: [6, 7, 8] };
    let z = 0, k = index;
    for (const w of pat) { place(group, shop(byW[w][(k++) % 3]), DECK_HALF + 2.9, 0, z - w / 2, -PI / 2); z -= w; }
    for (const pz of [-6, -15, -25, -34]) {
      const r = rng();
      if (r < 0.36) place(group, cafeSet(), 6.0, 0, pz, rng() * 3);
      else if (r < 0.54) place(group, planter(), 5.6, 0, pz, PI / 2);
      else if (r < 0.67) place(group, topiary(), 6.0, 0, pz, PI / 2);
      else if (r < 0.77) place(group, pillarBox(), 5.5, 0, pz, -PI / 2);
    }
    if (index % ZONE_CHUNKS === 2 || index % ZONE_CHUNKS === 5) place(group, bandstand(), -11.5, 0, -21); else place(group, groyne(), -5.5, 0, -8 - rng() * 20);
    if (rng() < 0.7) anim.push({ o: place(group, rowBoat(pick(rng, [C.red, C.teal, C.blue])), -9 - rng() * 8, WATER_Y, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6 });
    if (rng() < 0.6) anim.push({ o: place(group, dinghy(pick(rng, [C.coral, C.yellow, C.white])), -22 - rng() * 25, WATER_Y, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6 });
    if (rng() < 0.5) anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), -14 - rng() * 10, WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6 });
  } else if (zone === 1) {
    for (const z of fz) { const r = rng(); if (r < 0.4) place(group, bench(), 3.95, 0, z, 0); else if (r < 0.55) place(group, lifeRing(), 4.2, 0, z, -PI / 2); else if (r < 0.7) place(group, planter(), 3.95, 0, z, PI / 2); }
    const side = index % 2 ? 1 : -1, kind = index % 4;
    const plat = place(group, pierDeck(0), 0, 0, -20);
    if (side < 0) plat.scale.x = -1;
    const cx = side * (DECK_HALF + 6.5);
    if (kind === 0) { const f = place(group, ferris(), cx + side * 1, 0, -20, 0); anim.push({ o: f, kind: 'wheel' }); }
    else if (kind === 1) place(group, helter2(), cx, 0, -20, side > 0 ? -PI / 2 : PI / 2);
    else if (kind === 2) { const c = place(group, gallopers(0), cx, 0, -20); anim.push({ o: c, kind: 'spin' }); }
    else place(group, pavilion2(), cx + side * 0.8, 0, -20, side > 0 ? 0 : PI);
    place(group, kiosk(pick(rng, [C.red, C.teal, C.blue, C.rose]), pick(rng, ['ICES', 'TICKETS', 'DOUGHNUTS', 'CANDY FLOSS'])), side * (DECK_HALF + 2.2), 0, -20 + (rng() < 0.5 ? -6 : 6), side > 0 ? -PI / 2 : PI / 2);
    if (index % ZONE_CHUNKS === 1 || index % ZONE_CHUNKS === 4) anim.push({ o: place(group, steamer(), -side * 15, WATER_Y, -22, side * 0.12), kind: 'bob', p: rng() * 6, amp: 0.5 });      // the paddle steamer, on the side with no show
    for (const s of [-1, 1]) {
      if (rng() < 0.55) anim.push({ o: place(group, dinghy(pick(rng, [C.coral, C.yellow, C.white, C.aqua])), s * (24 + rng() * 25), WATER_Y, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6 });
      if (rng() < 0.4) anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), s * (10 + rng() * 10) + (s === side ? s * 14 : 0), WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6 });
    }
  } else if (zone === 3) {
    place(group, bulbArch(), 0, 0, -20);
    const side = index % 2 ? 1 : -1, kind = index % 4;
    const plat = place(group, pierDeck(1), 0, 0, -20);
    if (side < 0) plat.scale.x = -1;
    const cx = side * (DECK_HALF + 6.5);
    if (kind === 0) { const f = place(group, nightWheel(), cx + side * 1, 0, -20, 0); anim.push({ o: f, kind: 'wheel' }); }
    else if (kind === 1) place(group, bigTop(), cx + side * 0.4, 0, -20, side > 0 ? 0 : PI);
    else if (kind === 2) { const c = place(group, swingRide(), cx, 0, -20); anim.push({ o: c, kind: 'spin', v: 1.1 }); }
    else { const c = place(group, gallopers(1), cx, 0, -20); anim.push({ o: c, kind: 'spin' }); }
    place(group, prizeStall(index % 3), side * (DECK_HALF + 2.4), 0, -20 + (rng() < 0.5 ? -6.2 : 6.2), side > 0 ? -PI / 2 : PI / 2);
    const co = place(group, nightCoaster(), -side * (DECK_HALF + 8.5), 0, 0);
    anim.push({ o: co, kind: 'train' });
    for (const z of fz) { const r = rng(); if (r < 0.35) place(group, bench(), 3.95, 0, z, 0); else if (r < 0.55) place(group, planter(), 3.95, 0, z, PI / 2); }
  } else if (zone === 4) {
    place(group, seaWall(), 0, 0, 0);
    place(group, cliff(index % 3), DECK_HALF + 3, 0, 0); place(group, cliffPuffins(index % 2), 0, 0, 0);
    for (let k = 0; k < 2; k++) place(group, rocks(), -8.5 - rng() * 6, 0, -6 - k * 20 - rng() * 8, rng() * 6, 1.2 + rng() * 0.5);
    if (index % ZONE_CHUNKS === 1 || index % ZONE_CHUNKS === 6) place(group, lifeboatHouse(), -13.5, 0, -22, 0.35);
    if (index % ZONE_CHUNKS === 4) { const lh = place(group, stormLighthouse(), -36, 0, -20); anim.push({ o: lh, kind: 'spin', v: 0.9 }); }
    else if (index % 4 === 1) place(group, wreck(), -17 - rng() * 6, 0, -12 - rng() * 16, rng() * 6);
    else if (index % 4 === 3) place(group, seaStack(index % 2), -26 - rng() * 12, 0, -rng() * CHUNK, rng() * 6);
    place(group, beacon(), -13 - rng() * 5, 0, -30 - rng() * 8);
    if (rng() < 0.6) anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), -18 - rng() * 12, WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6, amp: 3 });
    if (rng() < 0.5) anim.push({ o: place(group, rowBoat(pick(rng, [C.red, C.teal, C.blue])), -10 - rng() * 5, WATER_Y, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6, amp: 3 });
  } else if (zone === 5) {
    place(group, beachGround(), 0, 0, 0);
    place(group, duneRow(index % 2), 0, 0, 0);
    const k = index % 3, stall = () => kiosk(pick(rng, [C.red, C.teal, C.blue, C.rose]), pick(rng, ['ICES', 'SURF HIRE', 'COLD DRINKS', 'SUN HATS']));
    if (k === 0) { place(group, sandPalace(), 11.6, 0, -12, -1.0); place(group, lifeguardTower(), 9.5, 0, -31, -PI / 2); }
    else if (k === 1) { place(group, stall(), DECK_HALF + 2.6, 0, -9, -PI / 2); place(group, windbreak(), 12.5, 0, -22, 1.2 + rng() * 0.6); place(group, sandTurtle(), 9.6, 0, -32, -0.7); }
    else { place(group, stall(), DECK_HALF + 2.6, 0, -31, -PI / 2); place(group, sandPalace(), 11.2, 0, -18, -0.9, 0.85); place(group, windbreak(), 15, 0, -6, 1.3); }
    for (const z of [-3, -16, -27, -38]) if (rng() < 0.75) place(group, palm(rng() < 0.5 ? 0 : 1), 6.4 + rng() * 1.6, 0, z + rng() * 3, rng() * 6);
    for (let i = 0; i < 2; i++) place(group, parasolSet(pick(rng, [C.red, C.teal, C.yellow, C.blue, C.rose])), 8.5 + rng() * 9, 0, -4 - i * 19 - rng() * 12, rng() * 6);
    place(group, groyne(), -5.5, 0, -8 - rng() * 20);
    if (rng() < 0.8) anim.push({ o: place(group, pedalo(pick(rng, [C.red, C.yellow, C.teal, C.rose])), -9 - rng() * 9, WATER_Y, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6 });
    if (rng() < 0.6) anim.push({ o: place(group, dinghy(pick(rng, [C.coral, C.yellow, C.white])), -22 - rng() * 25, WATER_Y, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6 });
    if (rng() < 0.5) anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), -14 - rng() * 10, WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6 });
  } else if (zone === 6) {
    place(group, coveLedge(index % 2), 0, 0, 0);
    for (const z of [-10, -30]) place(group, coveString(), 0, 4.86, z);      // (roofed levels get no garlands of their own: see above)
    if (index % 2) place(group, smugDen(), DECK_HALF + 3.6, 0, -21);
    place(group, caveWall(index % 3), DECK_HALF + 4.6, 0, 0);
    const lw = place(group, caveWall((index + 1) % 3), -17, 0, 0); lw.scale.x = -1;
    place(group, caveArch(index % 2), 0, 0, -20 + (index % 2) * 6);
    if (!(index % 2)) place(group, treasurePile((index >> 1) % 2), DECK_HALF + 2.5, 0, -10 - rng() * 20, -PI / 2 + (rng() - 0.5) * 0.8);
    for (const z of [-10, -30]) place(group, tealPool(), DECK_HALF + 2.6, 0.06, z + rng() * 6);
    if (index % 3 === 1) anim.push({ o: place(group, lugger(), -10.5, WATER_Y - 0.9, -20, (rng() - 0.5) * 0.2), kind: 'bob', p: rng() * 6, amp: 0.5 });
    else if (rng() < 0.8) anim.push({ o: place(group, rowBoat(pick(rng, [C.red, C.teal, C.blue])), -7.5 - rng() * 4, WATER_Y, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6 });
    for (let i = 0; i < 2; i++) place(group, rocks(), -8 - rng() * 5, 0, -4 - i * 20 - rng() * 10, rng() * 6, 0.9 + rng() * 0.4);
  } else if (zone === 7) {
    place(group, snowGround(), 0, 0, 0);
    place(group, snowHills(index % 2), 0, 0, 0);
    const k = index % 3;
    if (k === 0) { place(group, cabinStall(C.red, 'HOT CHOCOLATE'), DECK_HALF + 3.5, 0, -8, -PI / 2); place(group, icePalace(), DECK_HALF + 8.4, 0, -25); }
    else if (k === 1) { place(group, frozenPond(), 11, 0, -12, rng() * 6); place(group, cabinStall(C.teal, 'MINCE PIES'), DECK_HALF + 3.5, 0, -30, -PI / 2); }
    else { place(group, cabinStall(C.blue, 'SKATE HIRE'), DECK_HALF + 3.5, 0, -20, -PI / 2); place(group, igloo(), 14, 0, -5, -PI / 2 + 0.5); place(group, frozenPond(), 15, 0, -34, rng() * 6, 0.8); }
    for (const z of [-3, -16, -36]) if (rng() < 0.7) place(group, fir(rng() < 0.5 ? 1 : 0), 6.6 + rng() * 1.2 + (rng() < 0.3 ? 10 : 0), 0, z + rng() * 2, rng() * 6);
    for (let i = 0; i < 2; i++) anim.push({ o: place(group, iceFloe((index + i) % 2), -8 - rng() * 12, WATER_Y, -5 - i * 19 - rng() * 10, rng() * 6), kind: 'bob', p: rng() * 6, amp: 0.6 });
    if (index % 2) place(group, iceberg(index % 4 === 1 ? 0 : 1), -32 - rng() * 12, 0, -rng() * CHUNK, rng() * 6);
    if (rng() < 0.5) anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), -16 - rng() * 10, WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6 });
  } else if (zone === 10) {
    place(group, snowGround(), 0, 0, 0);
    place(group, snowHills(index % 2), 0, 0, 0);
    place(group, candyArch(), 0, 0, -20);
    const k = index % 3;
    if (k === 0) {
      place(group, workshop(), DECK_HALF + 6.2, 0, -13, -PI / 2);
      place(group, reindeer(1), 7.4, 0, -27, -PI / 2 - 0.5); place(group, reindeer(0), 9.2, 0, -30.5, -PI / 2 + 0.2, 0.92);
      place(group, presentPile(0), 11, 0, -35, rng() * 6);
    } else if (k === 1) {
      place(group, giantTree(), 12.5, 0, -20, rng() * 6);
      place(group, cabinStall(XG, 'GINGERBREAD'), DECK_HALF + 3.5, 0, -6, -PI / 2);
      place(group, presentPile(1), 7.4, 0, -34, rng() * 6, 0.8);
    } else {
      place(group, gingerHouse(), DECK_HALF + 5.4, 0, -27, -PI / 2);
      place(group, carolStand(), DECK_HALF + 5.2, 0, -9.5);
      place(group, reindeer(0), 7.0, 0, -17.5, -PI / 2 + 0.6);
    }
    if (k !== 1) place(group, fir(1), 16 + rng() * 6, 0, -3 - k * 12 + rng() * 2, rng() * 6, 0.8 + rng() * 0.5);
    anim.push({ o: place(group, iceFloe(index % 2), -8 - rng() * 12, WATER_Y, -5 - rng() * 28, rng() * 6), kind: 'bob', p: rng() * 6, amp: 0.6 });
    if (rng() < 0.75) anim.push({ o: place(group, floatBauble(pick(rng, [XR, XG, 0x2f6fd0, 0x8a4fd0])), -14 - rng() * 14, WATER_Y, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6, amp: 1.2 });
    if (index % 2) place(group, iceberg(index % 4 === 1 ? 0 : 1), -34 - rng() * 12, 0, -rng() * CHUNK, rng() * 6);
  } else if (zone === 11) {
    place(group, sweetGround(), 0, 0, 0);
    place(group, mallowHills(index % 2), 0, 0, 0);
    place(group, rainbowArch(), 0, 0, -20);
    const k = index % 3, stall = (z) => place(group, jarStall(pick(rng, [0xff5a8a, 0x3fb4f0, 0x9a6fe8]), pick(rng, ['FUDGE', 'CANDY FLOSS', 'TOFFEE', 'SHERBET', 'JELLY BEANS'])), DECK_HALF + 2.6, 0, z, -PI / 2);
    if (k === 0) { place(group, cupcakeHouse(), DECK_HALF + 7.5, 0, -13, -PI / 2); place(group, mallowPile(0), 9.5, 0, -31, rng() * 6); }
    else if (k === 1) { stall(-8); place(group, jellyCastle(), 12.5, 0, -24, rng() * 6); place(group, mallowPile(1), 17, 0, -6, rng() * 6, 0.9); place(group, gumMachine(), 7.6, 0, -35); }
    else { place(group, droppedIce(), 11, 0, -12, rng() * 6); stall(-30); place(group, mallowPile(1), 14.5, 0, -33, rng() * 6); }
    for (const z of [-3, -16, -27, -38]) if (rng() < 0.75) place(group, lollyTree(Math.floor(rng() * 5)), 6.3 + rng() * 1.2 + (rng() < 0.3 ? 12 : 0), 0, z + rng() * 2, -PI / 2 + (rng() - 0.5) * 0.8, 0.85 + rng() * 0.3);
    for (let i = 0; i < 2; i++) anim.push({ o: place(group, floatSweet((index + i) % 3), -9 - rng() * 14, WATER_Y + 0.2, -5 - i * 19 - rng() * 10, rng() * 6), kind: 'bob', p: rng() * 6, amp: 1.2 });
    if (rng() < 0.5) anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), -16 - rng() * 10, WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6 });
  } else if (zone === 16) {
    // Chocolate Coast: a chocolate-bar shore beside a sea of melted chocolate
    place(group, chocGround(), 0, 0, 0);
    place(group, chocHills(index % 2), 0, 0, 0);
    if (index % 2 === 0) place(group, eclairArch(), 0, 0, -20);
    const k = index % 3, stall = (z) => place(group, rdMugCafe(), DECK_HALF + 6.6, 0, z, -PI / 2);
    rdOwnRail(group, rdChocRail);
    for (const z of [-6, -20, -34]) place(group, rdSweetBed((index + (z < -10 ? 1 : 0)) % 3), DECK_HALF + 2.8, 0, z);
    if (k === 0) place(group, chocFactory(), DECK_HALF + 9.5, 0, -15, -PI / 2);
    else if (k === 1) { stall(-9); place(group, chocFalls(), 17.5, 0, -25, -PI / 2); }
    else { place(group, chocHouse(), DECK_HALF + 7.5, 0, -12, -PI / 2); stall(-31); }
    for (const z of [-3, -16, -27, -38]) if (rng() < 0.7) place(group, cocoaTree(Math.floor(rng() * 4)), 9.4 + rng() * 1.0 + (k !== 1 && rng() < 0.3 ? 13 : 0), 0, z + rng() * 2, rng() * 6, 0.85 + rng() * 0.3);
    for (let i = 0; i < 2; i++) anim.push({ o: place(group, floatChoc((index + i) % 3), -9 - rng() * 14, WATER_Y + 0.2, -5 - i * 19 - rng() * 10, rng() * 6), kind: 'bob', p: rng() * 6, amp: 1.2 });
  } else if (zone === 17) {
    // Moo Town: a green meadow where the cow people live, and they wave as Robyn runs by
    place(group, mooGround(), 0, 0, 0);
    place(group, mooHills(index % 2), 0, 0, 0);
    if (index % 2 === 0) place(group, ranchArch(), 0, 0, -20);
    rdOwnRail(group, rdRanchRail);
    const k = index % 4, folk = (v, x, z, ry) => anim.push({ o: place(group, cowFolk(v), x, 0, z, ry), kind: 'wave', p: rng() * 6 });
    if (k === 0) { place(group, mooBarn(), DECK_HALF + 9, 0, -16, -PI / 2); folk(0, 6.6, -6, -PI / 2 + 0.5); folk(5, 8.6, -27, -PI / 2 - 0.3); place(group, rdVegPatch(), DECK_HALF + 4.4, 0, -33); }
    else if (k === 1) { place(group, milkBar(), DECK_HALF + 5.4, 0, -13, -PI / 2); folk(2, 6.3, -22, -PI / 2 + 0.4); folk(1, 7.3, -24.5, -PI / 2 + 0.2); place(group, rdTractor(), DECK_HALF + 6.2, 0, -31, -0.35); }
    else if (k === 2) { anim.push({ o: place(group, mooMill(), DECK_HALF + 8, 0, -14, -PI / 2), kind: 'whirl', v: 0.8 }); folk(4, 6.4, -5, -PI / 2 + 0.4); folk(3, 6.8, -36, -PI / 2 - 0.2); place(group, rdDuckPond(), DECK_HALF + 7.6, 0, -28); }
    else { place(group, cowBand(), DECK_HALF + 6.5, 0, -15, -PI / 2); folk(1, 6.4, -27, -PI / 2 - 0.5); folk(2, 7.4, -29, -PI / 2 - 0.3); }
    if (k % 2 === 0) place(group, picket(), DECK_HALF + 3.6, 0, -1);
    for (const z of [-2, -24, -37]) if (rng() < 0.75) place(group, mooTree(Math.floor(rng() * 5)), 14.5 + rng() * 4, 0, z + rng() * 2, rng() * 6, 0.9 + rng() * 0.3);
    if (index % 2) anim.push({ o: place(group, cowBoat(), -9 - rng() * 6, WATER_Y, -8 - rng() * 22, rng() * 6), kind: 'bob', p: rng() * 6 });
    else anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), -14 - rng() * 10, WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6 });
  } else if (zone === 18) {
    // the Land of Mirrors: the sea is a looking-glass, the left side is the mirror image of the right, and everything stands on its own reflection
    place(group, mirrorSet(index % 3), 0, 0, 0);
    if (index % 2 === 0) place(group, mirrorGate(), 0, 0, -20);
    for (const z of [-7, -33]) { place(group, bench(), -3.95, 0, z, PI); place(group, bench(), 3.95, 0, z, 0); }
    for (const sx of [1, -1]) {
      const flip = (o) => { o.scale.x = sx; return o; };
      if (index % 2) anim.push({ o: flip(place(group, ballPost(), sx * 6.9, 0, -20)), kind: 'spin', v: sx * 0.6 });
      if (index % 3 === 0) anim.push({ o: flip(place(group, floatGem(index % 2), sx * 8.2, 0, -29)), kind: 'spin', v: sx * 0.8 });
      else if (index % 3 === 2) anim.push({ o: flip(place(group, glassSwan(), sx * 8.5, WATER_Y, -33)), kind: 'bob', p: index, amp: 0.6 });
    }
  } else if (zone === 19) {
    // the Museum: a great hall of treasures built over the pier, with a different show in every bay
    place(group, museumHall(), 0, 0, 0);
    const k = index % ZONE_CHUNKS, v = index % 4, R = (o, z, x = 8.3) => place(group, o, x, 0, z, -PI / 2), Lf = (o, z, x = 8.3) => place(group, o, -x, 0, z, PI / 2);
    place(group, museumWalls(v, k === 0), 0, 0, 0);
    if (k === 0) place(group, museumFront(), 0, 0, 1.0);
    if (k === ZONE_CHUNKS - 1) place(group, museumFront(), 0, 0, -CHUNK - 1.0, PI);
    if (v === 0) { R(exDino(), -20, 8.2); Lf(exPaintings(0), -20, MUS_W); place(group, exWhale(), -6.6, 8.7, -20); }
    else if (v === 1) { R(exStatues(0), -10); R(exEgypt(), -30, 8.5); anim.push({ o: place(group, exOrrery(), -7.5, 0, -20), kind: 'spin', v: 0.35 }); }
    else if (v === 2) { R(exPaintings(1), -11, MUS_W); R(exPaintings(2), -30, MUS_W); Lf(exStatues(1), -10); Lf(exStatues(2), -30); }
    else { anim.push({ o: place(group, exOrrery(), 7.5, 0, -11), kind: 'spin', v: -0.35 }); R(exStatues(2), -30); Lf(exEgypt(), -11, 8.5); Lf(exPaintings(0), -30, MUS_W); place(group, exWhale(), 6.6, 8.7, -26); }
  } else if (zone === 20) {
    // Dream Time: bedtime above the clouds, where the sheep you count jump their fence and everybody else is fast asleep
    place(group, dreamSet(index % 3), 0, 0, 0);
    if (index % 2 === 0) place(group, dreamArch(), 0, 0, -20);
    if (index % 3 === 0) anim.push({ o: place(group, sheepJump(), -12, 0, -11, PI / 2), kind: 'leap', p: rng() });
    else if (index % 3 === 2) anim.push({ o: place(group, sheepJump(), 12, 0, -10, -PI / 2), kind: 'leap', p: rng() });
    for (let i = 0; i < 2; i++) { const sd = (index + i) % 2 ? 1 : -1; anim.push({ o: place(group, dreamLantern((index + i) % 3), sd * (7.5 + rng() * 3), 1.5 + rng() * 3, -6 - i * 20 - rng() * 8, sd > 0 ? -0.6 : 0.6), kind: 'bob', p: rng() * 6, amp: 2.2 }); }
  } else if (zone === 21) {
    // Pixel Land: everything is built out of blocks, and the whole picture is drawn in big chunky pixels (see main.js)
    place(group, pixelSet(index % 3), 0, 0, 0);
    if (index % 2 === 1) place(group, pixelArch(), 0, 0, -20);
    for (let i = 0; i < 3; i++) { const sd = (index + i) % 2 ? 1 : -1; anim.push({ o: place(group, pixelCloud((index + i) % 3), sd * (9 + rng() * 16), 9 + rng() * 6, -4 - i * 13 - rng() * 5, rng() < 0.5 ? 0 : PI), kind: 'bob', p: rng() * 6, amp: 1.6 }); }
    if (index % 3 === 2) anim.push({ o: place(group, pixelMill(), -12.5, 0, -33, PI / 2 - 0.5), kind: 'whirl', v: 0.9 });
    if (index % 3 === 0) anim.push({ o: place(group, pixelDuck(), -9.5, WATER_Y - 0.1, -10, 0.4), kind: 'bob', p: rng() * 6, amp: 1.2 });
    else if (index % 3 === 1) anim.push({ o: place(group, pixelGem(), 11.5, 0, -10), kind: 'spin', v: 0.9 });
    else { anim.push({ o: place(group, pixelHop(), 10.5, 0, -8, -PI / 2), kind: 'leap', p: rng() }); anim.push({ o: place(group, pixelDuck(), 9, WATER_Y - 0.1, -36, 2.6), kind: 'bob', p: rng() * 6, amp: 1.2 }); }
  } else if (zone === 22) {
    // Disco Land: a night out. Dance floors that flash, dancers in a row, a bear on the decks and a great glitter ball over the pier
    const k = index % 3;
    place(group, discoSet(k), 0, 0, 0);
    if (index % 2 === 0) anim.push({ o: place(group, discoRig(), 0, 0, -20), kind: 'spin', v: 0.5 });
    else for (const z of [-8, -32]) place(group, neonHoop(z < -20 ? 1 : 0), 0, 0, z);
    const floor = (x, z, ry, v) => { anim.push({ o: place(group, danceFloor(), x, 0, z), kind: 'flash', p: 0 }); anim.push({ o: place(group, discoDancers(v), x, 0.12, z, ry), kind: 'groove', p: 0 }); };
    if (k === 0) { floor(10.2, -11, -PI / 2, 0); place(group, djBooth(), -12, 0, -29, PI / 2); }
    else if (k === 1) { floor(-10.2, -13, PI / 2, 1); anim.push({ o: place(group, bigDeck(), 11, 0, -29), kind: 'spin', v: 1.6 }); }
    else floor(-10.2, -30, PI / 2, 0);
    for (let i = 0; i < 2; i++) { const sd = (index + i) % 2 ? 1 : -1; anim.push({ o: place(group, neonFloat((index + i) % 3), sd * (17 + rng() * 6), 6 + rng() * 4, -6 - i * 20 - rng() * 6, sd > 0 ? -0.9 : 0.9), kind: 'bob', p: rng() * 6, amp: 2 }); }
  } else if (zone === 23) {
    // the Upside-Down World: the land hangs overhead in islands, and bunches of balloons hold the pier up
    place(group, upSet(index % 3), 0, 0, 0);
    for (const z of [-10, -30]) for (const sd of [-1, 1]) place(group, liftBalloons((index + (z < -20 ? 1 : 0) + (sd > 0 ? 1 : 0)) % 2), sd * 4.62, 1.05, z);
    const bob = (o, amp = 1) => anim.push({ o, kind: 'bob', p: rng() * 6, amp });
    const side = index % 2 ? 1 : -1;
    bob(hang(group, upIsle((index * 2) % 5), side * 12, UP_H, -12, rng() * 6.28), 1.2);
    bob(hang(group, upIsle((index * 2 + 1) % 5), -side * 13, UP_H + 1.5, -31, rng() * 6.28), 1.2);
    bob(hang(group, upIslet(index % 3), -side * 8.5, UP_H + 3.5, -8, rng() * 6.28), 1.6);
    for (const sd of [-1, 1]) bob(hang(group, upIsle((index + (sd > 0 ? 1 : 3)) % 4), sd * (27 + rng() * 6), UP_H + 7 + rng() * 5, -6 - rng() * 28, rng() * 6.28, 1.7), 1);
    if (index % 3 === 1) hang(group, upPier(), 0, 17.5, -20);
    else bob(hang(group, upIslet((index + 1) % 3), side * 2, 18, -22, rng() * 6.28), 1.6);
  } else if (zone === 24) {
    // Giraffe World: a water hole on the savannah, where everybody is very tall and very interested in Robyn
    const k = index % 3;
    place(group, giraffeSet(k), 0, 0, 0);
    if (index % 2 === 0) place(group, giraffeKiss(), 0, 0, -20);
    const nod = (v, x, y, z, ry, s) => anim.push({ o: place(group, giraffe(v), x, y, z, ry, s), kind: 'nod', p: rng() * 6 });
    // (the ones at y = -4.3 stand in the water right beside the pier, so that their heads come up level with Robyn over the rail)
    if (k === 0) { nod(1, 11.4, -0.45, -11.6, -PI / 2 + 0.25, 1); nod(0, -7.9, -4.3, -10, PI / 2, 1.55); }
    else if (k === 1) { nod(0, -10.6, -0.45, -11.4, PI / 2 - 0.2, 1.05); nod(1, 7.9, -4.3, -34, -PI / 2, 1.55); }
    else nod(1, -7.9, -4.3, -12, PI / 2, 1.55);
    if (k !== 1) anim.push({ o: place(group, giraffeBalloon(), (index % 2 ? 1 : -1) * (20 + rng() * 6), 9 + rng() * 4, -8 - rng() * 24, rng() * 6.28), kind: 'bob', p: rng() * 6, amp: 2.2 });
  } else if (zone === 25) {
    // Orchard Land: the boards run between rows and rows of fruit trees, with grass either side
    const k = index % 3;
    place(group, orchGround(k), 0, 0, 0); place(group, orchSet(k), 0, 0, 0);
    if (index % 2 === 1) place(group, orchArch(), 0, 0, -20);
    if (k === 0) { place(group, fruitStall(), 10.4, 0, -12, -PI / 2); anim.push({ o: place(group, flutter(1), -6.5, 1.3, -14), kind: 'spin', v: 0.9 }); }
    else if (k === 1) { anim.push({ o: place(group, flutter(0), -8.8, 1.3, -11.9), kind: 'spin', v: 2.6 }); anim.push({ o: place(group, oldTree(), 11.5, 0, -27, -PI / 2), kind: 'fall', p: rng() }); }
    else { anim.push({ o: place(group, appleWorm(), 10.0, 3.9, -24, -PI / 2), kind: 'bob', p: rng() * 6, amp: 2 }); anim.push({ o: place(group, flutter(1), 6.6, 1.4, -8), kind: 'spin', v: 0.9 }); }
  } else if (zone === 26) {
    const k = index % 3;
    place(group, ghostSet(k), 0, 0, 0);
    if (index % 2 === 1) place(group, ghostArch(), 0, 0, -20);
    if (k === 0) {
      place(group, ghostHouse(), 15.5, -0.45, -22, -PI / 2);
      anim.push({ o: place(group, ghost(0), -6.4, 1.0, -20, PI / 2, 1.5), kind: 'bob', p: rng() * 6, amp: 2 });
    } else if (k === 1) {
      for (const [x, z, ry, v] of [[-11.6, -16, PI / 2, 2], [-10.2, -18.4, 0.5, 1], [-10, -13.6, 2.3, 3]]) anim.push({ o: place(group, ghost(v), x, 0.5, z, ry, 1.7), kind: 'bob', p: rng() * 6, amp: 1.5 });
    } else {
      anim.push({ o: place(group, bigGhost(), 17.5, -12.8, -22, -PI / 2), kind: 'peek', p: rng(), rise: 10.4 });
      anim.push({ o: place(group, ghostBoat(), -10, WATER_Y + 0.2, -14, PI / 2), kind: 'bob', p: rng() * 6 });
    }
  } else if (zone === 27) {
    const k = index % 3;
    place(group, greekSet(k), 0, 0, 0);
    if (index % 2 === 1) place(group, greekGate(), 0, 0, -20);
    if (k === 0) anim.push({ o: place(group, trireme(), -12.5, WATER_Y + 0.5, -18), kind: 'bob', p: rng() * 6 });
    else if (k === 1) anim.push({ o: place(group, dolphinLeap(), 8.5, WATER_Y - 0.4, -6, PI / 2), kind: 'leap', p: rng() });
    else anim.push({ o: place(group, windmill(), -13.6, -0.45, -22, 0.75), kind: 'whirl', v: 0.8 });
  } else if (zone === 28) {
    const k = index % 3;
    place(group, dinoGround(k), 0, 0, 0); place(group, dinoSet(k), 0, 0, 0);
    if (index % 2 === 1) place(group, stoneGate(), 0, 0, -20);
    if (k === 0) anim.push({ o: place(group, bigLongNeck(), 13.5, 0, -20, PI), kind: 'nod', p: rng() * 6 });
    else if (k === 1) anim.push({ o: place(group, pteroRing(), 30, 17, -20), kind: 'spin', v: 0.45 });
    else anim.push({ o: place(group, bigRex(), 15.5, 0, -22, -PI / 2), kind: 'bob', p: rng() * 6, amp: 1.2 });
  } else if (zone === 29) { const k = index % 3; place(group, egyptSet(k), 0, 0, 0); if (index % 2 === 1) place(group, pylonGate(), 0, 0, -20);
    if (k === 0) anim.push({ o: place(group, felucca(), -12.5, WATER_Y + 0.5, -18), kind: 'bob', p: rng() * 6 });
    else if (k === 1) anim.push({ o: place(group, crocodile(), 9.5, WATER_Y + 0.25, -9, -2.1, 1.3), kind: 'bob', p: rng() * 6, amp: 0.8 });
    else anim.push({ o: place(group, hippo(), -9.5, WATER_Y - 2.6, -14, PI / 2), kind: 'peek', p: rng(), rise: 3.1 });
  } else if (zone === 31) {
    // Izzi World: a sunny dog park, with grass and a white fence either side of the boards
    const k = index % 3;
    place(group, izziSet(k), 0, 0, 0);
    // (not in the last stretch: the Glass Tunnel comes next, and the Sky view camera needs room to dive down into it)
    if (index % 2 === 1 && index % ZONE_CHUNKS !== ZONE_CHUNKS - 1) place(group, boneArch(), 0, 0, -20);
    if (k === 0) { place(group, kennelSign(), 12.2, 4.75, -14, -PI / 2); anim.push({ o: place(group, frisbee(), 0, 0, 0), kind: 'swim', c: [-14, 6.5, -18], r: [6, 0.6, 9], w: 0.9, p: rng() * 6 }); }
    else if (k === 1) anim.push({ o: place(group, ballBalloon(), (index % 2 ? 1 : -1) * (22 + rng() * 6), 10 + rng() * 4, -10 - rng() * 20, rng() * 6.28), kind: 'bob', p: rng() * 6, amp: 2.2 });
    else anim.push({ o: place(group, frisbee(), 0, 0, 0), kind: 'swim', c: [14, 5.5, -26], r: [5, 0.5, 6], w: -1.1, p: rng() * 6 });
  } else if (zone === 33) {
    // Blackpool: the sands and the piers on the left, the trams, the hotels and the great tower on the right
    const j = index % ZONE_CHUNKS, k = index % 3;
    place(group, j === 3 ? blackpoolTower() : blackpoolSet(k), 0, 0, 0);
    anim.push({ o: place(group, bpTrams(), 0, 0, 0), kind: 'tram', p: (index % 2) * CHUNK });
    if (j === 1 || j === 5) { const pier = place(group, bpPier(j === 1 ? 0 : 1), 0, 0, 0); if (j === 1) anim.push({ o: pier, kind: 'wheel' }); }
    if (index % 2 === 1 && j !== ZONE_CHUNKS - 1) place(group, illumArch(), 0, 0, -20);
    if (j === 0 || j === 4) for (let i = 0; i < 3; i++) anim.push({ o: place(group, bpDonkey(i), 0, 0, 0), kind: 'swim', c: [-13, -1.6, -18], r: [3.2, 0, 11], w: 0.14, p: i * 0.42 });
    if (j === 2 || j === 4 || j === 6) anim.push({ o: place(group, lightPicture(j / 2 - 1), -12.5, -1.6, -32, 0.35, 0.85), kind: 'flash', p: j });
    if (j === 3 || j === 6) { const hb = prefab('bpHuts' + j, () => { const b = new Builder(0.86); squareEdges(() => beachHutsInto(b, -8.6, -4, 7, j)); return b.build({ cast: true, receive: true }); }); place(group, hb, 0, 0, 0); }
    if (j === 2) { place(group, windbreak(), -12 - rng() * 4, -1.6, -10 - rng() * 6, 0.3 + rng() * 0.4); place(group, sandcastleBig(), -15 - rng() * 3, -1.6, -28 - rng() * 4, rng() * 6, 0.8); }
    if (rng() < 0.6) anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), -34 - rng() * 12, WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6 });
  } else if (zone === 32) {
    // Pixel World: a cottage garden at golden hour, with grass and a low brick wall either side of the boards
    const k = index % 3;
    place(group, catSet(k), 0, 0, 0);
    // (not in the last stretch: the Glass Tunnel comes next, and the Sky view camera needs room to dive down into it)
    if (index % 2 === 1 && index % ZONE_CHUNKS !== ZONE_CHUNKS - 1) place(group, scratchArch(), 0, 0, -20);
    if (k === 0) { place(group, cottageSign(), 12.95, 4.55, -14, -PI / 2); anim.push({ o: place(group, butterfly(), 0, 0, 0), kind: 'swim', c: [-12, 2.2, -24], r: [3.5, 0.5, 3], w: 1.3, p: rng() * 6 }); }
    else if (k === 1) anim.push({ o: place(group, yarnBalloon(), (index % 2 ? 1 : -1) * (22 + rng() * 6), 10 + rng() * 4, -10 - rng() * 20, rng() * 6.28), kind: 'bob', p: rng() * 6, amp: 2.2 });
    else anim.push({ o: place(group, butterfly(), 0, 0, 0), kind: 'swim', c: [12, 1.8, -10], r: [2.5, 0.4, 3.5], w: -1.5, p: rng() * 6 });
  } else if (zone === 30) { const k = index % 3; place(group, romeSet(k), 0, 0, 0); if (index % 2 === 1) place(group, triumphGate(), 0, 0, -20);
    if (k === 0) anim.push({ o: place(group, legion(), -9.5, 0.13, -15, 0.25), kind: 'bob', p: rng() * 6, amp: 0.7 });
    else if (k === 1) { const o = chariot(); o.scale.setScalar(1.25); group.add(o); anim.push({ o, kind: 'swim', c: [17.5, 0, -20], r: [5.4, 0, 11.5], w: 0.5, p: rng() * 6 }); }
    else anim.push({ o: place(group, waterMill(), -19, 0, -18, 0.5), kind: 'whirl', v: 0.7 });
  } else if (zone === 12) {
    rdOwnRail(group, rdTwistRail); rdOwnRail(group, rdBendUnder, under40);
    for (const z of [-5, -25]) place(group, spiralHoop(((index * 2 + (z < -10 ? 1 : 0)) % 2)), 0, 0, z);
    for (const z of fz) { const r = rng(); if (r < 0.35) place(group, bench(), 3.95, 0, z, 0); else if (r < 0.5) place(group, lifeRing(), 4.2, 0, z, -PI / 2); }
    const side = index % 2 ? 1 : -1, kind = index % 4;
    const plat = place(group, rdTwistDeck(), 0, 0, -20);
    if (side < 0) plat.scale.x = -1;
    const cx = side * (DECK_HALF + 6.5);
    if (kind === 0) place(group, helter(), cx, 0, -20, side > 0 ? PI : 0);
    else if (kind === 1) anim.push({ o: place(group, hypnoTower(), cx, 0, -20, side > 0 ? -0.5 : 0.5), kind: 'whirl', v: side * 0.9 });
    else if (kind === 2) place(group, shellHouse(), cx, 0, -20, side > 0 ? -PI / 2 : PI / 2, 0.8);
    else for (let i = 0; i < 3; i++) anim.push({ o: place(group, pinwheel(i), cx + side * (i - 1) * 2.2, 0, -24 + i * 4.2, side > 0 ? -0.6 : 0.6), kind: 'whirl', v: (i % 2 ? -1 : 1) * (2.2 + i * 0.5) });
    // the great curling waves on the open side, and curly trees at the corners of the platform
    for (const z of [-9, -29]) { const w = place(group, rdBigCurl((index + (z < -20 ? 1 : 0)) % 2), -side * (DECK_HALF + 7.6), WATER_Y - 0.2, z, 0, 1.15); if (side < 0) w.scale.x = -1.15; }
    { const w = place(group, rdCurlGrove(index % 3), side * DECK_HALF, 0, -20); if (side < 0) w.scale.x = -1; }
    place(group, kiosk(pick(rng, [C.rose, C.teal, C.blue, C.red]), pick(rng, ['SPINNING TOPS', 'YO-YOS', 'PINWHEELS', 'SEA SHELLS', 'TWISTY ROCK'])), side * (DECK_HALF + 2.2), 0, -20 + (rng() < 0.5 ? -6 : 6), side > 0 ? -PI / 2 : PI / 2);
    for (const s of [-1, 1]) {
      anim.push({ o: place(group, whirlpool(s === side ? 1 : 0), s * (16 + rng() * 8) + (s === side ? s * 12 : 0), WATER_Y + 0.5, -4 - rng() * 30), kind: 'spin', v: s * (0.8 + rng() * 0.5) });
      place(group, twistSpire((index + (s > 0 ? 1 : 0)) % 3), s * (34 + rng() * 14), 0, -rng() * CHUNK, rng() * 6, 0.8 + rng() * 0.4);
      if (rng() < 0.6) anim.push({ o: place(group, floatShell(rng() < 0.5 ? 1 : 0), s * (8 + rng() * 6) + (s === side ? s * 14 : 0), WATER_Y - 0.3, -rng() * CHUNK, rng() * 6), kind: 'bob', p: rng() * 6, amp: 1.2 });
    }
  } else if (zone === 13) {
    // the level is one great hill, so the middle chunks are the snowy top of the mountain
    const k = index % ZONE_CHUNKS, snowy = k >= 2 && k <= 4 ? 1 : 0, m = index % 3;
    place(group, mountGround(snowy, index % 2), 0, 0, 0);
    place(group, mountPeaks(index % 3), 0, 0, 0);
    rdOwnRail(group, () => rdLogRail(snowy)); place(group, rdLedge(snowy, index % 2), 0, 0, 0);
    if (k % 2 === 0) anim.push({ o: place(group, rdAirBalloon((k / 2) % 3), -19 - (k % 3) * 5, 1 + (k % 4) * 1.5, -22, k), kind: 'bob', p: k, amp: 1.2 });
    if (snowy) place(group, valleyCloud(index % 2), 0, 0, 0);
    anim.push({ o: place(group, cableCar(), 15.2, 0, 0), kind: 'cable' });
    if (k === 3) place(group, summitGate(), 0, 0, -20);
    if (snowy) place(group, rdYetiFamily(), 8.4, 0, m === 0 ? -24 : m === 1 ? -20 : -17.5, -0.35);
    if (m === 0) { place(group, k % 2 ? rdClockHouse() : chalet(), 10.6, 0, -11, k % 2 ? -0.75 : -PI / 2, 0.9); place(group, goatRock(0), 8.2, 0, -31, rng() * 6); }
    else if (m === 1) { place(group, waterfall(), 0, 0, -8); place(group, sheepFlock(0), 9.5, 0, -30, rng() * 6); }
    else { place(group, goatRock(1), 9, 0, -9, rng() * 6); place(group, cabinStall(pick(rng, [C.red, C.teal, C.blue]), pick(rng, ['HOT CHOCOLATE', 'CHEESE', 'WALKING STICKS'])), DECK_HALF + 3.5, 0, -24, -PI / 2); place(group, sheepFlock(1), 12, 0, -35, rng() * 6); }
    // far below, at the foot of the cliff, the sea: rocks in the surf and little boats, set down at sea level whatever the height of the road here
    const drop = (z) => hillHeight(k * CHUNK - z, HILLS[13][0], ZONE_LEN, HILLS[13][1], HILLS[13][2]);
    for (let i = 0; i < 2; i++) { const z = -4 - i * 19 - rng() * 12, h = drop(z); place(group, rocks(), -10 - h * 0.48 - rng() * 4, -h, z, rng() * 6, 1 + rng() * 0.5); }
    for (let i = 0; i < 2; i++) { const z = -rng() * CHUNK, h = drop(z); anim.push({ o: place(group, i ? dinghy(pick(rng, [C.coral, C.yellow, C.white])) : rowBoat(pick(rng, [C.red, C.teal, C.blue])), -16 - h * 0.48 - rng() * 26, WATER_Y - h, z, rng() * 6), kind: 'bob', p: rng() * 6 }); }
    for (const z of [-3, -16, -27, -38]) if (rng() < 0.7) place(group, pineTree(rng() < 0.5 ? 0 : 1, snowy), 6.3 + rng() * 1.2, 0, z + rng() * 2, rng() * 6);
  } else if (zone === 14) {
    place(group, coasterFrame(), 0, 0, 0);
    const k = index % ZONE_CHUNKS, side = index % 2 ? 1 : -1, kind = index % 4;
    if (k % 2 === 1) anim.push({ o: place(group, loopGate(k % 4 === 1 ? 0 : 1), 0, 0, -1), kind: 'whirl', v: k % 4 === 1 ? 2.1 : -2.1 });
    else if (k !== 6) place(group, rdWheeeArch((k >> 1) % 2), 0, -0.85, -20);
    const plat = place(group, sidePlatform(), 0, 0, -20), st = place(group, stilts(), 0, 0, -20);
    if (side < 0) { plat.scale.x = -1; st.scale.x = -1; }
    const cx = side * (DECK_HALF + 6.5);
    if (kind === 0) { const f = place(group, ferris(), cx + side * 1, 0, -20, 0); anim.push({ o: f, kind: 'wheel' }); }
    else if (kind === 1) anim.push({ o: place(group, dropTower(), cx, 0, -20), kind: 'drop', p: rng() });
    else if (kind === 2) { const c = place(group, swingRide(), cx, 0, -20); anim.push({ o: c, kind: 'spin', v: 1.1 }); }
    else { const c = place(group, rdCupRide(), cx + side * 0.6, 0, -20); anim.push({ o: c, kind: 'spin' }); }
    place(group, kiosk(pick(rng, [C.red, C.teal, C.blue, C.rose]), pick(rng, ['TICKETS', 'RIDE PHOTOS', 'CANDY FLOSS', 'HOT DOGS', 'FAST PASS'])), side * (DECK_HALF + 2.2), 0, -20 + (rng() < 0.5 ? -6 : 6), side > 0 ? -PI / 2 : PI / 2);
    const co = place(group, coaster(), -side * (DECK_HALF + 8.5), 0, 0); anim.push({ o: co, kind: 'train' });
    place(group, coasterStilts(), -side * (DECK_HALF + 8.5), 0, 0);
    for (const sx of [-1, 1]) place(group, balloonBunch(sx > 0 ? 1 : 0), sx * 4.58, 0, -20 + sx * 3);
    const drop = (z) => hillHeight(k * CHUNK - z, HILLS[14][0], ZONE_LEN, HILLS[14][1], HILLS[14][2]);
    for (const s of [-1, 1]) { const z = -rng() * CHUNK; anim.push({ o: place(group, s > 0 ? dinghy(pick(rng, [C.coral, C.yellow, C.white])) : pedalo(pick(rng, [C.red, C.yellow, C.teal, C.rose])), s * (28 + rng() * 22), WATER_Y - drop(z), z, rng() * 6), kind: 'bob', p: rng() * 6 }); }
  } else if (zone === 15) {
    // the Glass Tunnel: the tube, the sea bed, and the life of the sea all round it, a little at a time
    const k = index % ZONE_CHUNKS, H = HILLS[15];
    const room = (z) => -hillHeight(k * CHUNK - z, H[0], ZONE_LEN, H[1], H[2]) + WATER_Y - 1.2;   // how far above the road the water reaches there (less a little)
    const side = index % 2 ? 1 : -1;
    const swim = (o, c, r, w, more) => { o.traverse((m) => { m.frustumCulled = false; }); group.add(o); anim.push({ o, kind: 'swim', c, r, w, p: rng() * 6, ...more }); return o; };
    place(group, glassTube(), 0, 0, 0);
    place(group, seaBed(index % 3), 0, 0, 0);
    for (let i = 0; i < 4; i++) {
      const x = (i % 2 ? 1 : -1) * (13 + rng() * 16), z = -rng() * CHUNK, y = BED_Y + bedH(x, z + CHUNK / 2) - 0.2, top = room(z) - y;
      if (top > 3) anim.push({ o: place(group, kelp(Math.floor(rng() * 3)), x, y, z, rng() * 6, Math.min(1.25, top / 9.8)), kind: 'sway', p: rng() * 6 });
    }
    // coral reefs climbing up beside the glass, on alternate sides
    for (const [sx, z] of [[side, -9], [-side, -29]]) if (room(z) - BED_Y > 5) { const m = place(group, rdReef((index + (sx > 0 ? 1 : 0)) % 3), sx * 6.7, BED_Y - 0.3, z); if (sx < 0) m.rotation.y = PI; if (room(z) - BED_Y < 8) m.scale.y = 0.7; }
    if ((k === 1 || k === 5) && room(-20) - BED_Y > 8) { const w = place(group, rdWreck(), -side * 16.5, BED_Y + 0.1, -13, side * 0.9 * PI / 2); w.rotation.z = 0.12; }
    if (k === 2 || k === 4) place(group, rdCastle(), (k === 2 ? side : -side) * 17.5, BED_Y + 0.2, -24, -(k === 2 ? side : -side) * 0.95);
    // little fish in shoals, close to the glass
    for (const sx of [-1, 1]) {
      const z = -6 - rng() * 28, y = 1.2 + rng() * 3.2;
      if (room(z) > y + 2 && rng() < 0.8) swim(fishSchool((index * 2 + (sx > 0 ? 1 : 0)) % 5), [sx * (10.5 + rng() * 4), y, z], [2.5 + rng() * 2, 0.5, 5 + rng() * 5], (0.22 + rng() * 0.14) * (rng() < 0.5 ? 1 : -1));
    }
    // one of the big ones in each deep stretch
    if (k === 1 || k === 5) { if (room(-28) > 5) swim(turtle(), [side * 10.5, 2.6, -24], [2.6, 0.7, 8], 0.2 * side, { flap: 2.4 }); }
    else if (k === 2) {
      swim(shark(0), [0, 9.6, -20], [13, 0.7, 15], 0.17 * side);        // a shark cruising round and round over the glass roof
      for (let i = 0; i < 3; i++) { const j = place(group, jelly(i), -side * (9 + i * 2.6), 2.5 + i * 1.4, -8 - i * 7, 0, 0.9 + i * 0.25); anim.push({ o: j, kind: 'jelly', p: rng() * 6 }); }
    } else if (k === 3) {
      swim(whale(), [side * 62, 9, -20], [8, 1.5, 30], 0.06 * side, { wag: 'z', beat: 1.6 });      // a whale going by, far off in the blue
      swim(mantaRay(), [0, 9.2, -20], [10, 0.6, 14], -0.2 * side, { flap: 1.7 }).scale.setScalar(1.25);
      const boat = place(group, sunkBoat(), -side * 11.5, BED_Y + bedH(-side * 11.5, -10) + 0.05, -14, 0.7 * side); boat.rotation.z = 0.1;
    } else if (k === 4) {
      swim(shark(1), [side * 17, 5.2, -20], [5.5, 1.0, 14], 0.13 * side).scale.setScalar(1.45);   // a spotted whale shark, slow and enormous
      const oc = place(group, octoRock(), side * 8.6, 0, -26, side > 0 ? -PI / 2 : PI / 2); anim.push({ o: oc, kind: 'sway', p: rng() * 6, amp: 0.4 });
    }
    // shafts of sunlight slanting down through the deep water
    if (k >= 2 && k <= 4) for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(SHAFT_GEO, SHAFT); m.position.set((i % 2 ? 1 : -1) * (9 + rng() * 14), 5.5, -6 - i * 13); m.rotation.set(0, rng() * 1.2 - 0.6, 0.32); m.frustumCulled = false; group.add(m); }
  } else if (zone === 8) {
    place(group, sewerShell(), 0, 0, 0);
    place(group, sewerSide(index % 2), 0, 0, 0);
    for (const z of [-10, -30]) { for (const x of [-4.05, 4.05]) place(group, pipeLamp(), x, 0, z, 0, 1.1); place(group, sockLine(), 0, 4.24, z); }
    { const sd = index % 2 ? 1 : -1, st = place(group, ratStreet((index >> 1) % 2), sd * (SEW_W - 1.25), 0, sd > 0 ? -22.5 : -19.5, sd > 0 ? 0 : PI); st.position.y = 0.02; }
    const ls = place(group, sewerSide((index + 1) % 2), 0, 0, 0); ls.scale.x = -1;
    for (const z of [-0.6, -20.6]) place(group, sewerRibs(), 0, 0, z);
    place(group, sewerGrate(), index % 2 ? -2.2 : 2.2, 0, -10 - (index % 3) * 9);
    place(group, signMesh(pick(rng, SEWER_SIGNS), 2.8, 0.75, '#f4d35e', '#1b1f24', '#1b1f24'), -(SEW_W - 0.08), 5.3, -6 - rng() * 28, PI / 2);
    place(group, signMesh(pick(rng, SEWER_SIGNS), 2.8, 0.75, '#f4d35e', '#1b1f24', '#1b1f24'), SEW_W - 0.08, 5.3, -6 - rng() * 28, -PI / 2);
    for (const sd of [-1, 1]) if (rng() < 0.6) anim.push({ o: place(group, rubberDuck(), sd * (5.7 + rng() * 1.4), WATER_Y - 0.1, -rng() * CHUNK, rng() * 6, 0.8), kind: 'bob', p: rng() * 6, amp: 0.8 });
    const k = index % ZONE_CHUNKS;
    if (k === 0) place(group, sewerMouth(), 0, 0, 0.4);
    if (k === ZONE_CHUNKS - 1) place(group, sewerMouth(), 0, 0, -CHUNK - 0.4);
  } else if (zone === 9) {
    place(group, moonGround(), 0, 0, 0);
    place(group, moonHills(index % 2), 0, 0, 0);
    const k = index % 3;
    if (k === 0) { place(group, habDome(), 11.5, 0, -12); place(group, alienGroup(0), 7.2, 0, -27, -PI / 2 - 0.3); place(group, radar(), 17, 0, -33, -0.8); }
    else if (k === 1) { place(group, bigRocket(index % 2), 12.5, 0, -20, PI); place(group, alienGroup(1), 6.9, 0, -8, -PI / 2 + 0.3); }
    else { place(group, saucerCafe(), 12.6, 0, -23); place(group, radar(), 8.6, 0, -7, -0.9); place(group, alienGroup(0), 7.5, 0, -36, -PI / 2); }
    for (let i = 0; i < 3; i++) anim.push({ o: place(group, asteroidFloat((index + i) % 3), -9 - rng() * 22, 1 + rng() * 11, -3 - i * 13 - rng() * 8, rng() * 6, 0.7 + rng() * 0.9), kind: 'bob', p: rng() * 6, amp: 1.6 });
    if (rng() < 0.7) anim.push({ o: place(group, asteroidFloat(index % 3), 16 + rng() * 14, 11 + rng() * 8, -rng() * CHUNK, rng() * 6, 1 + rng()), kind: 'bob', p: rng() * 6, amp: 1.6 });
  } else {
    place(group, quay(), 0, 0, 0);
    const k = index % 3;
    if (k === 0) { place(group, warehouse(pick(rng, [0x7fa8b8, 0x3a9a98, 0x5a86c8]), pick(rng, ['FISH MARKET', 'CHANDLERY', 'ICE WORKS', 'NET LOFT'])), DECK_HALF + 14, 0, -12); place(group, containerPile(index % 2), DECK_HALF + 9, 0, -26, 0.05); }
    else if (k === 1) { place(group, crane(), DECK_HALF + 16.5, 0, -20); place(group, cottages(2), DECK_HALF + 25, 0, -20); place(group, netRack(), DECK_HALF + 4.5, 0, -32); }
    else { place(group, cottages(index % 2), DECK_HALF + 13.4, 0, -24); place(group, netRack(), DECK_HALF + 4.2, 0, -8); place(group, containerPile(index % 2), DECK_HALF + 24, 0, -6, -0.05); }
    for (const z of [-9, -29]) if (rng() < 0.85) anim.push({ o: place(group, trawler(pick(rng, [0x2f6fd0, 0x18a7a0, 0xe5383b, 0x22365c])), -8.6 - rng() * 1.5, WATER_Y - 0.2, z + rng() * 4, PI + (rng() - 0.5) * 0.1), kind: 'bob', p: rng() * 6, amp: 0.6 });
    if (index % ZONE_CHUNKS === 3) place(group, lighthouse(), -34, 0, -20);
    if (rng() < 0.5) anim.push({ o: place(group, buoy(pick(rng, [C.red, C.green])), -20 - rng() * 12, WATER_Y, -rng() * CHUNK), kind: 'bob', p: rng() * 6 });
    if (rng() < 0.5) place(group, rocks(), -24 - rng() * 14, 0, -rng() * CHUNK, rng() * 6);
  }
}

const smoothStep = (x) => x * x * (3 - 2 * x);
export function animate(anim, t, dt) {
  CAUSTIC_U.uT.value = t;
  for (const a of anim) {
    if (a.kind === 'swim') {
      // round and round a long loop (c centre, r radii, w speed and which way), nose first, tail or flippers going
      const g = t * a.w + a.p, o = a.o;
      o.position.set(a.c[0] + Math.cos(g) * a.r[0], a.c[1] + Math.sin(g * 2 + a.p) * a.r[1], a.c[2] + Math.sin(g) * a.r[2]);
      o.rotation.y = Math.atan2(-Math.cos(g) * a.r[2] * a.w, -Math.sin(g) * a.r[0] * a.w);
      if (a.parts === undefined) a.parts = [o.getObjectByName('tail') || null, o.getObjectByName('wl') || null, o.getObjectByName('wr') || null];
      const [tail, wl, wr] = a.parts;
      if (tail) tail.rotation[a.wag || 'y'] = Math.sin(t * (a.beat || 4.5) + a.p) * 0.42;
      if (wl) { const f = Math.sin(t * (a.flap || 2.2) + a.p) * 0.42; wl.rotation.x = -f; wr.rotation.x = f; }
      if (!tail && !wl) o.rotation.y += Math.sin(t * 5 + a.p) * 0.07;
    } else if (a.kind === 'sway') {
      const m = a.amp || 1; a.o.rotation.z = Math.sin(t * 0.8 + a.p) * 0.09 * m; a.o.rotation.x = Math.sin(t * 0.6 + a.p * 1.3) * 0.06 * m;
    } else if (a.kind === 'jelly') {
      const u = Math.sin(t * 2.2 + a.p), s0 = a.s0 || (a.s0 = a.o.scale.x);
      a.o.position.y = (a.baseY ?? (a.baseY = a.o.position.y)) + Math.sin(t * 0.7 + a.p) * 0.9;
      a.o.scale.set(s0 * (1 - u * 0.08), s0 * (1 + u * 0.14), s0 * (1 - u * 0.08));
    } else if (a.kind === 'bob') {
      const amp = a.amp || 1;
      a.o.position.y = (a.baseY ?? (a.baseY = a.o.position.y)) + Math.sin(t * 1.3 + a.p) * 0.18 * amp;
      a.o.rotation.z = Math.sin(t * 1.1 + a.p * 1.7) * 0.07 * amp; a.o.rotation.x = Math.sin(t * 0.9 + a.p) * 0.04 * amp;
    } else if (a.kind === 'peek') {
      // a very big ghost comes slowly up out of the sea, bobs there for a while to say hello, and sinks again
      const u = (t * 0.09 + a.p) % 1, y0 = a.y0 ?? (a.y0 = a.o.position.y);
      const up = u < 0.15 ? smoothStep(u / 0.15) : u < 0.8 ? 1 : u < 0.93 ? 1 - smoothStep((u - 0.8) / 0.13) : 0;
      a.o.position.y = y0 + up * a.rise + Math.sin(t * 1.3) * 0.2 * up; a.o.rotation.z = Math.sin(t * 1.1) * 0.05 * up;
    } else if (a.kind === 'fall') {
      // an apple hangs for a while, drops, lies in the grass, and then there is another one
      const c = a.c || (a.c = a.o.getObjectByName('fall')), y0 = a.y0 ?? (a.y0 = c.position.y), u = (t * 0.22 + a.p) % 1;
      c.position.y = u < 0.6 ? y0 : u < 0.72 ? Math.max(0.24, y0 - (y0 - 0.24) * ((u - 0.6) / 0.12) ** 2) : 0.24;
    } else if (a.kind === 'nod') {
      // a giraffe: the neck sways, and every so often dips for a closer look
      const n = a.n || (a.n = a.o.getObjectByName('neck'));
      if (n) { n.rotation.x = Math.sin(t * 0.8 + a.p) * 0.08 + Math.max(0, Math.sin(t * 0.31 + a.p * 2)) * 0.16; n.rotation.z = Math.sin(t * 0.5 + a.p) * 0.06; }
    } else if (a.kind === 'flash') {
      // a dance floor: its two sets of lit squares take turns
      const A = a.a || (a.a = a.o.getObjectByName('a')), B = a.b || (a.b = a.o.getObjectByName('b')), on = Math.floor(t * 2.1 + a.p) % 2 === 0;
      if (A && B) { A.visible = on; B.visible = !on; }
    } else if (a.kind === 'groove') {
      // dancers: a bounce on every beat and a lean from side to side
      const u = t * 6.6 + a.p; a.o.position.y = (a.baseY ?? (a.baseY = a.o.position.y)) + Math.abs(Math.sin(u)) * 0.24; a.o.rotation.z = Math.sin(u) * 0.06;
    } else if (a.kind === 'leap') {
      // over the fence, then round again
      const c = a.c || (a.c = a.o.getObjectByName('leap')), u = (t * 0.32 + a.p) % 1, by = a.by ?? (a.by = c.position.y);
      c.position.x = -4 + 8 * u; c.position.y = by + Math.sin(u * PI) * 2.6; c.rotation.z = (0.5 - u) * 1.0; c.scale.setScalar(Math.max(0.001, Math.min(1, u * 10, (1 - u) * 10)));
    } else if (a.kind === 'wave') {
      // a friendly wave: the arm swings up and waggles for a couple of seconds, then rests
      const arm = a.arm || (a.arm = a.o.getObjectByName('arm')), u = (t * 0.45 + a.p) % 1.6, up = u < 1 ? Math.sin(u * PI) ** 0.5 : 0;
      if (arm) arm.rotation.z = -2.5 + up * (2.0 + Math.sin(t * 11 + a.p) * 0.3);
    } else if (a.kind === 'spin') {
      const s = a.s || (a.s = a.o.getObjectByName('spin')); if (s) s.rotation.y += dt * (a.v || 0.7);
    } else if (a.kind === 'whirl') {
      const w = a.w || (a.w = a.o.getObjectByName('whirl')); if (w) w.rotation.z += dt * (a.v || 1.5);
    } else if (a.kind === 'cable') {
      const c = a.c || (a.c = [a.o.getObjectByName('car'), a.o.getObjectByName('car2')]), z = (t * 4.5) % CHUNK;
      c[0].position.z = -z; c[1].position.z = z - CHUNK;
    } else if (a.kind === 'drop') {
      // creep to the top, wait a moment, plunge, and bounce a little at the bottom
      const c = a.c || (a.c = a.o.getObjectByName('car')), p = (t * 0.16 + a.p) % 1;
      c.position.y = 2 + 15 * (p < 0.6 ? smoothStep(p / 0.6) : p < 0.7 ? 1 : p < 0.8 ? 1 - ((p - 0.7) / 0.1) ** 2 : 0.04 * Math.abs(Math.sin((p - 0.8) * 40)) * (1 - p) * 5);
    } else if (a.kind === 'train') {
      const tr = a.tr || (a.tr = a.o.getObjectByName('train'));
      const z = -((t * 11) % CHUNK), y = coasterY(z), dy = coasterY(z - 0.5) - y;
      tr.position.set(0, y, z); tr.rotation.x = Math.atan2(dy, 0.5);
    } else if (a.kind === 'tram') {
      // the trams along the prom: one every 80 m on each line. Each stretch shows a tram only while it is in that stretch, and
      // neighbouring stretches are half a lap apart (p), so the tram is handed on from one to the next without a jump.
      const c = a.c || (a.c = [a.o.getObjectByName('car'), a.o.getObjectByName('car2')]), P = CHUNK * 2;
      const u = (t * 5 + a.p) % P, w = (t * 4 + a.p + 31) % P;
      c[0].visible = u < CHUNK; c[0].position.z = -u;
      c[1].visible = w < CHUNK; c[1].position.z = w - CHUNK;
    } else if (a.kind === 'wheel') {
      const w = a.w || (a.w = a.o.getObjectByName('wheel'));
      if (w) { w.rotation.z += dt * 0.22; for (const c of w.children) if (c.name === 'gondola') c.rotation.z = -w.rotation.z; }
    }
  }
}
