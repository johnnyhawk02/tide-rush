// Modelling kit: builds detailed low-poly models out of primitives and merges each
// model into a single vertex-coloured mesh, so detail costs almost nothing to draw.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WATER_Y } from './config.js';

// ---------- world bend ----------
// The whole world curves down and away ahead of Robyn (she always stands at z = 0, and the ground is flat for the first few
// metres in front of her, so nothing about the play area changes). It is done in the vertex shader of every material:
// built-in materials through the shared project_vertex chunk, custom shaders by calling bendWorld().
// Shadows are untouched because the shadow camera is orthographic.
// Materials with the define FAR_BEND (the far coastline, sails, lightning) are set down on the curved sea horizon instead,
// and NO_BEND leaves a material alone.
export const BEND_K = 0.0012, BEND_START = 6;
// The spiral world also twists everything ahead of Robyn around a line that runs up the middle of the track, so the pier
// corkscrews away into the distance. TWIST.value is (turn in radians per metre, height of the line, sideways curve: the
// rollercoaster level uses that to swing the road ahead to the left and right); it is zero
// everywhere else. The twist grows gently from nothing at Robyn's feet, so the lanes right in front of her stay level.
export const TWIST = { value: new THREE.Vector3(0, 3, 0) }, TWIST_SOFT = 34;
// The mountain and rollercoaster levels are real hills: the road rises and falls with the distance along it, and everything
// standing on it goes up and down with it (the sea and the far coast stay where they are, far below). HILL.value is
// (height in metres, how far Robyn is into the hill, the hill's length, the height of the road under Robyn) and
// HILL_SHAPE.value is (number of dips, how deep they are: 0 for one smooth mountain). hillHeight() is the same sum for the camera.
export const HILL = { value: new THREE.Vector4(0, 0, 280, 0) }, HILL_SHAPE = { value: new THREE.Vector2(1, 0) };
export function hillHeight(s, A = HILL.value.x, L = HILL.value.z, n = HILL_SHAPE.value.x, dip = HILL_SHAPE.value.y) {
  const u = Math.max(0, Math.min(1, s / L)) * Math.PI * 2;
  return A * 0.5 * (1 - Math.cos(u)) * (1 - dip * 0.5 * (1 - Math.cos(u * n)));
}
const TWIST_DECL = `
#ifndef TWIST_DECL
#define TWIST_DECL
uniform vec3 uTwist;
uniform vec4 uHill;
uniform vec2 uHillB;
float hillAt( float s ) { float hu = clamp( s / uHill.z, 0.0, 1.0 ) * 6.2831853; return uHill.x * 0.5 * ( 1.0 - cos( hu ) ) * ( 1.0 - uHillB.y * 0.5 * ( 1.0 - cos( hu * uHillB.x ) ) ); }
#endif
`;
const HILL_BODY = (p) => `if ( uHill.x != 0.0 ) ${p}.y += hillAt( uHill.y - ${p}.z ) - uHill.w;`;
const TWIST_BODY = (p, d) => `if ( uTwist.x != 0.0 ) { float twA = uTwist.x * ${d} * ${d} / ( ${d} + ${TWIST_SOFT.toFixed(1)} ); float twC = cos( twA ), twS = sin( twA ); vec2 twP = vec2( ${p}.x, ${p}.y - uTwist.y ); ${p}.x = twC * twP.x - twS * twP.y; ${p}.y = twS * twP.x + twC * twP.y + uTwist.y; } if ( uTwist.z != 0.0 ) ${p}.x += uTwist.z * ${d} * ${d} / ( 1.0 + ${d} / 140.0 );`;
export const BEND_GLSL = `${TWIST_DECL}
vec4 bendWorld(vec4 wp){ float bz = max(0.0, -wp.z - ${BEND_START.toFixed(1)}); ${TWIST_BODY('wp', 'bz')} ${HILL_BODY('wp')} wp.y -= ${BEND_K} * bz * bz; return wp; }
// the sea and other things that stay at sea level while the road climbs
vec4 bendSea(vec4 wp){ float bz = max(0.0, -wp.z - ${BEND_START.toFixed(1)}); ${TWIST_BODY('wp', 'bz')} wp.y -= uHill.w + ${BEND_K} * bz * bz; return wp; }
`;
THREE.ShaderChunk.common = TWIST_DECL + THREE.ShaderChunk.common;
// every material shares the one twist uniform
export const addTwist = (shader) => { shader.uniforms.uTwist = TWIST; shader.uniforms.uHill = HILL; shader.uniforms.uHillB = HILL_SHAPE; };
// The finish on the scenery's plain (Lambert) materials, added to every one of them here:
// x: a soft contact shadow where walls, posts, benches and props stand on the boards (anything near the deck's height that
//    does not face straight up), so things sit on the ground instead of floating on it;
// y: a faint light from the sky around the edges of things seen side-on, which shows their shape against the background.
export const FINISH = { value: new THREE.Vector2(0.42, 0.32) };
const FINISH_V_DECL = 'varying float vGroundH;\n';
const FINISH_V_BODY = `{
  vec4 groundP = vec4( transformed, 1.0 );
  #ifdef USE_BATCHING
    groundP = batchingMatrix * groundP;
  #endif
  #ifdef USE_INSTANCING
    groundP = instanceMatrix * groundP;
  #endif
  vGroundH = ( modelMatrix * groundP ).y;
}
`;
const FINISH_F_DECL = 'varying float vGroundH;\nuniform vec2 uFinish;\n';
const FINISH_F_BODY = `
  {
    vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
    float notUp = 1.0 - max( dot( normal, upV ), 0.0 );
    float nearDeck = smoothstep( -0.35, -0.02, vGroundH ) * ( 1.0 - smoothstep( 0.0, 0.6, vGroundH ) );
    float contact = 1.0 - uFinish.x * nearDeck * notUp;
    reflectedLight.indirectDiffuse *= contact;
    reflectedLight.directDiffuse *= mix( 1.0, contact, 0.55 );
    float edge = pow( 1.0 - saturate( abs( dot( normal, normalize( vViewPosition ) ) ) ), 3.0 ) * notUp;
    reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * edge * uFinish.y;
  }
`;
function addFinish(shader) {
  if (!/#define (LAMBERT|PHONG)/.test(shader.fragmentShader) || !shader.vertexShader.includes('#include <project_vertex>')) return;
  shader.uniforms.uFinish = FINISH;
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + FINISH_V_DECL).replace('#include <project_vertex>', FINISH_V_BODY + '#include <project_vertex>');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + FINISH_F_DECL).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + FINISH_F_BODY);
}
THREE.Material.prototype.onBeforeCompile = (shader) => { addTwist(shader); addFinish(shader); };
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', `
mvPosition = modelMatrix * mvPosition;
#ifndef NO_BEND
if ( ! isOrthographic ) {
  float bendZ = max( 0.0, - mvPosition.z - ${BEND_START.toFixed(1)} );
  ${TWIST_BODY('mvPosition', 'bendZ')}
  #ifdef FAR_BEND
    mvPosition.y -= uHill.w;
    float bendH = max( 0.5, cameraPosition.y - ( ${WATER_Y.toFixed(2)} ) );
    float bendS = max( 1.0, ${BEND_START.toFixed(1)} + cameraPosition.z );
    float bendU = sqrt( bendS * bendS + bendH / ${BEND_K} ) - bendS;
    mvPosition.y += bendH - 2.0 * ${BEND_K} * bendU * max( 0.0, cameraPosition.z - mvPosition.z );
  #else
    ${HILL_BODY('mvPosition')}
    mvPosition.y -= ${BEND_K} * bendZ * bendZ;
  #endif
}
#endif
mvPosition = viewMatrix * mvPosition;`);
if (!THREE.ShaderChunk.project_vertex.includes('bendZ')) console.warn('world bend: shader chunk was not patched');

// Split any triangle that is longer than "step" along z, so long flat things (the deck, rails, sea walls) follow the bend
// instead of cutting straight across it. Short triangles are left alone.
export function sliceZ(g, step = 8) {
  const pos = g.attributes.position;
  if (!pos || !g.index) return g;
  const idx = g.index.array, pa = pos.array;
  let long = false;
  for (let i = 0; i < idx.length && !long; i += 3) {
    const a = pa[idx[i] * 3 + 2], b = pa[idx[i + 1] * 3 + 2], c = pa[idx[i + 2] * 3 + 2];
    if (Math.max(a, b, c) - Math.min(a, b, c) > step) long = true;
  }
  if (!long) return g;
  const names = Object.keys(g.attributes), size = names.map((n) => g.attributes[n].itemSize), data = names.map((n) => Array.from(g.attributes[n].array));
  const P = data[names.indexOf('position')], out = [];
  let count = pos.count;
  const Z = (i) => P[i * 3 + 2];
  const mix = (i, j, zp) => {
    const t = (zp - Z(i)) / (Z(j) - Z(i));
    for (let a = 0; a < data.length; a++) { const d = data[a], s = size[a]; for (let k = 0; k < s; k++) d.push(d[i * s + k] + (d[j * s + k] - d[i * s + k]) * t); }
    return count++;
  };
  const tri = (a, b, c) => {
    const za = Z(a), zb = Z(b), zc = Z(c), lo = Math.min(za, zb, zc), hi = Math.max(za, zb, zc);
    if (hi - lo <= step) { out.push(a, b, c); return; }
    let p = Math.round((lo + hi) / 2 / step) * step;
    if (!(p > lo + 0.01 && p < hi - 0.01)) p = (lo + hi) / 2;
    const v = [a, b, c], s = [za, zb, zc].map((z) => (z > p + 1e-4 ? 1 : z < p - 1e-4 ? -1 : 0));
    const zi = s.indexOf(0);
    if (zi >= 0) {   // the plane passes through one corner: two pieces
      const v0 = v[zi], v1 = v[(zi + 1) % 3], v2 = v[(zi + 2) % 3], q = mix(v1, v2, p);
      tri(v0, v1, q); tri(v0, q, v2);
    } else {         // one corner on its own side: a triangle and a quad
      const li = s[0] !== s[1] && s[0] !== s[2] ? 0 : s[1] !== s[0] && s[1] !== s[2] ? 1 : 2;
      const v0 = v[li], v1 = v[(li + 1) % 3], v2 = v[(li + 2) % 3], q1 = mix(v0, v1, p), q2 = mix(v2, v0, p);
      tri(v0, q1, q2); tri(q1, v1, v2); tri(q1, v2, q2);
    }
  };
  for (let i = 0; i < idx.length; i += 3) tri(idx[i], idx[i + 1], idx[i + 2]);
  const ng = new THREE.BufferGeometry();
  names.forEach((n, a) => ng.setAttribute(n, new THREE.BufferAttribute(new Float32Array(data[a]), size[a])));
  ng.setIndex(count > 65535 ? new THREE.Uint32BufferAttribute(out, 1) : new THREE.Uint16BufferAttribute(out, 1));
  g.dispose();
  return ng;
}

export const C = {
  wood: 0xb98f5e, woodLight: 0xd3ab78, woodDark: 0x7b5a3c, woodDeep: 0x4d3927,
  white: 0xf6f1e7, cream: 0xfff1cf, iron: 0x2c3640, steel: 0x8a96a3, stone: 0xa7a9a6, stoneDark: 0x7d8185,
  red: 0xe5383b, coral: 0xff7a66, orange: 0xff9a3c, yellow: 0xffc928, gold: 0xffb400,
  teal: 0x18a7a0, aqua: 0x7fd9d2, mint: 0xa8e6cf, sky: 0x6cc4f0, blue: 0x2f6fd0, navy: 0x22365c,
  pink: 0xff9ec4, rose: 0xf06292, lilac: 0xb9a3e3, green: 0x4caf6a, leaf: 0x3d8b4f,
  sand: 0xe9d3a1, slate: 0x56606d, brick: 0xc0694b, glass: 0x9fd3e8, glassDark: 0x35576e,
  rope: 0xd8bd8a, black: 0x1b1f24, rubber: 0x23272c, skin: 0xf5c7a3,
};

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];

export const MAT = {
  solid: new THREE.MeshLambertMaterial({ vertexColors: true }),
  double: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
  glossy: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.0 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
  // the obstacles: painted wood, metal and plastic with a soft sheen that catches the sun on their rounded edges
  sheen: new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x242424, shininess: 34 }),
};

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion();
const _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();

// Flat-shaded geometry from a list of triangles: [[x,y,z],[x,y,z],[x,y,z]] each.
export function flatGeo(tris) {
  const pos = new Float32Array(tris.length * 9);
  tris.forEach((t, i) => { for (let k = 0; k < 3; k++) pos.set(t[k], i * 9 + k * 3); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tris.length * 6), 2));
  g.computeVertexNormals();
  return g;
}
// Quad helper for flatGeo (a,b,c,d counter-clockwise seen from outside).
export const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];

// Triangular prism: base w wide on x at y=0, apex at y=h, extruded d along z (centred).
export function prismGeo(w, h, d) {
  const x = w / 2, z = d / 2;
  const A = [-x, 0, z], B = [x, 0, z], T = [0, h, z], A2 = [-x, 0, -z], B2 = [x, 0, -z], T2 = [0, h, -z];
  return flatGeo([[A, B, T], [B2, A2, T2], ...quad(B, B2, T2, T), ...quad(A2, A, T, T2), ...quad(A, A2, B2, B)]);
}

// ---------- softened edges ----------
// Real things never have razor edges, and a soft edge catching the light is most of what makes a model look finished
// instead of built from blocks. Builder.box and Builder.cyl therefore round off their edges with a narrow chamfer whose
// normals bend from one face to the next, so it shades like a rounded edge for 32 more triangles a box.
// BEVEL.on turns it off everywhere; { sharp: true } on a piece keeps that piece square (Pixel World's pixels).
// The chamfer is a small share of the piece's thinnest side, capped, and left out on very thin or tiny pieces.
export const BEVEL = { on: true, share: 0.14, max: 0.05, min: 0.009 };
// Build something with square edges everywhere (Pixel Land, where the whole picture is drawn in chunky pixels anyway).
export function squareEdges(fn) { const was = BEVEL.on; BEVEL.on = false; try { return fn(); } finally { BEVEL.on = was; } }
export const bevelSize = (thin) => { const r = Math.min(BEVEL.max, thin * BEVEL.share); return r >= BEVEL.min ? r : 0; };
export function bevelBoxGeo(w, h, d, r) {
  const hx = w / 2, hy = h / 2, hz = d / 2, P = [], N = [], I = [];
  const v = (x, y, z, nx, ny, nz) => { P.push(x, y, z); N.push(nx, ny, nz); return P.length / 3 - 1; };
  const face = (a, b, c, dd) => { I.push(a, b, c, a, c, dd); };
  // inner extents: each face is inset by r along its other two axes
  const ix = hx - r, iy = hy - r, iz = hz - r, ext = [hx, hy, hz], inn = [ix, iy, iz];
  // a point on the face whose normal is axis a (sign s), at the inset corner (u, v signs on the other two axes)
  const pt = (a, s, su, sv) => { const p = [0, 0, 0], o = [(a + 1) % 3, (a + 2) % 3]; p[a] = s * ext[a]; p[o[0]] = su * inn[o[0]]; p[o[1]] = sv * inn[o[1]]; return p; };
  const nrm = (a, s) => { const n = [0, 0, 0]; n[a] = s; return n; };
  const V = (p, n) => v(p[0], p[1], p[2], n[0], n[1], n[2]);
  // six faces
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
    const n = nrm(a, s), q = [V(pt(a, s, -1, -1), n), V(pt(a, s, 1, -1), n), V(pt(a, s, 1, 1), n), V(pt(a, s, -1, 1), n)];
    if (s > 0) face(q[0], q[1], q[2], q[3]); else face(q[0], q[3], q[2], q[1]);
  }
  // twelve edge strips, between the faces of axes a and b
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();
  const strip = (pa, na, pb, nb, pc, nc, pd, nd, out) => {
    // orient so the triangles face outward (out = a point direction away from the box centre)
    tmp.fromArray(pb).sub(tmp3.fromArray(pa)); tmp2.fromArray(pc).sub(tmp3.fromArray(pa));
    const flip = tmp.cross(tmp2).dot(tmp3.fromArray(out)) < 0;
    const i0 = V(pa, na), i1 = V(pb, nb), i2 = V(pc, nc), i3 = V(pd, nd);
    if (flip) face(i0, i3, i2, i1); else face(i0, i1, i2, i3);
  };
  for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3, c = (a + 2) % 3;
    for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
      // edge along axis c, where face a (sign sa) meets face b (sign sb)
      const pA = (sc) => { const p = [0, 0, 0]; p[a] = sa * ext[a]; p[b] = sb * inn[b]; p[c] = sc * inn[c]; return p; };
      const pB = (sc) => { const p = [0, 0, 0]; p[a] = sa * inn[a]; p[b] = sb * ext[b]; p[c] = sc * inn[c]; return p; };
      const out = [0, 0, 0]; out[a] = sa; out[b] = sb;
      strip(pA(-1), nrm(a, sa), pB(-1), nrm(b, sb), pB(1), nrm(b, sb), pA(1), nrm(a, sa), out);
    }
  }
  // eight corner triangles
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const pa = [sx * hx, sy * iy, sz * iz], pb = [sx * ix, sy * hy, sz * iz], pc = [sx * ix, sy * iy, sz * hz];
    tmp.fromArray(pb).sub(tmp3.fromArray(pa)); tmp2.fromArray(pc).sub(tmp3.fromArray(pa));
    const i0 = V(pa, [sx, 0, 0]), i1 = V(pb, [0, sy, 0]), i2 = V(pc, [0, 0, sz]);
    if (tmp.cross(tmp2).dot(tmp3.set(sx, sy, sz)) < 0) I.push(i0, i2, i1); else I.push(i0, i1, i2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
  g.setIndex(I);
  return g;
}
// A rock: a ball of twenty-odd faces pushed in and out a little at each corner, so it reads as a chunky, chiselled stone
// instead of a regular solid. The same corner always moves the same way, so the faces stay joined; each face is flat.
export function rockGeo(r) {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position;
  const h = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (h(Math.round(x / r * 100), Math.round(y / r * 100), Math.round(z / r * 100)) - 0.5) * 0.26;
    p.setXYZ(i, x * k, y * k * (y > 0 ? 0.92 : 1), z * k);
  }
  g.computeVertexNormals();
  return g;
}

// A cylinder (or a tapered one) whose two rims are rounded off by r, built like CylinderGeometry: centred, along y.
export function bevelCylGeo(rt, rb, h, seg, r) {
  const P = [], N = [], I = [], hy = h / 2, slope = (rb - rt) / h, k = 1 / Math.hypot(1, slope);
  // rings, bottom to top: [radius, y, normal y, side normal?]
  const rings = [[0, -hy, -1, 0], [rb - r, -hy, -1, 0], [rb - slope * r, -hy + r, slope * k, 1], [rt + slope * r, hy - r, slope * k, 1], [rt - r, hy, 1, 0], [0, hy, 1, 0]];
  for (const [rad, y, ny, side] of rings) for (let i = 0; i <= seg; i++) {
    const t = (i / seg) * Math.PI * 2, sx = Math.sin(t), cz = Math.cos(t);
    P.push(rad * sx, y, rad * cz);
    if (side) N.push(sx * k, ny, cz * k); else N.push(0, ny, 0);
  }
  const row = seg + 1;
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < seg; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    if (j === 0) I.push(a, d, c); else if (j === rings.length - 2) I.push(a, b, d); else I.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
  g.setIndex(I);
  return g;
}

// Paint a geometry with a colour function so that where the colour changes (a stripe, a check, a band) the edge is clean
// and straight instead of smeared across a triangle: a triangle whose corners disagree is cut along the line where the
// colour changes (found by halving along its sides), and each piece takes the colour of its own side. Gentle gradients
// are left as they are. Returns a non-indexed geometry (position, normal, uv) and the colour of each of its corners.
const CRISP_DEPTH = 10, CRISP_DIFF = 0.1, _cc = new THREE.Color();
function crispen(g, fn) {
  const pos = g.attributes.position, nor = g.attributes.normal, idx = g.index ? g.index.array : null;
  const tri = idx ? idx.length / 3 : pos.count / 3;
  const colAt = (p) => { _cc.set(fn(p[0], p[1], p[2])); return [_cc.r, _cc.g, _cc.b]; };
  const P = [], N = [], B = [];
  const far = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) > CRISP_DIFF;
  const lerp = (a, b, t) => { const p = a.p.map((v, k) => v + (b.p[k] - v) * t), n = a.n.map((v, k) => v + (b.n[k] - v) * t), l = Math.hypot(...n) || 1; return { p, n: n.map((v) => v / l) }; };
  // the colour a little way in from a corner, so a corner that sits on an edge between colours takes its piece's side
  const inner = (v, m) => colAt(v.p.map((x, k) => x + (m[k] - x) * 0.02));
  // where along a to b the colour first stops matching a's
  const cut = (a, b) => { const ca = colAt(a.p); let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (far(colAt(lerp(a, b, m).p), ca)) hi = m; else lo = m; } return lerp(a, b, (lo + hi) / 2); };
  let budget = tri * 3 + 400;
  const emit = (vs) => { const m = [0, 1, 2].map((k) => (vs[0].p[k] + vs[1].p[k] + vs[2].p[k]) / 3); for (const v of vs) { P.push(...v.p); N.push(...v.n); B.push(...inner(v, m)); } };
  const go = (a, b, c, depth) => {
    const m = [0, 1, 2].map((k) => (a.p[k] + b.p[k] + c.p[k]) / 3), ca = inner(a, m), cb = inner(b, m), cc = inner(c, m), cm = colAt(m);
    if ((!far(ca, cb) && !far(cb, cc) && !far(ca, cc) && !far(ca, cm)) || depth >= CRISP_DEPTH || --budget < 0) { emit([a, b, c]); return; }
    // the odd corner out: the one whose colour differs from both others (or from the middle)
    let o = [a, b, c], cs = [ca, cb, cc];
    let k = !far(cb, cc) && far(ca, cb) ? 0 : !far(ca, cc) && far(cb, ca) ? 1 : !far(ca, cb) && far(cc, ca) ? 2 : (far(ca, cm) ? 0 : far(cb, cm) ? 1 : 2);
    const v0 = o[k], v1 = o[(k + 1) % 3], v2 = o[(k + 2) % 3];
    const p1 = cut(v0, v1), p2 = cut(v0, v2);
    go(v0, p1, p2, depth + 1); go(p1, v1, v2, depth + 1); go(p1, v2, p2, depth + 1);
  };
  const vert = (i) => ({ p: [pos.getX(i), pos.getY(i), pos.getZ(i)], n: [nor.getX(i), nor.getY(i), nor.getZ(i)] });
  for (let t = 0; t < tri; t++) go(vert(idx ? idx[t * 3] : t * 3), vert(idx ? idx[t * 3 + 1] : t * 3 + 1), vert(idx ? idx[t * 3 + 2] : t * 3 + 2), 0);
  // a busy pattern (mottling, fine streaks) would need too many pieces: keep its soft painting instead
  if (P.length / 9 > tri * 3 + 120) return { g, base: null };
  const out = new THREE.BufferGeometry(), n = P.length / 3;
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
  const ix = new Array(n); for (let i = 0; i < n; i++) ix[i] = i; out.setIndex(ix);
  g.dispose();
  return { g: out, base: new Float32Array(B) };
}

export class Builder {
  constructor(grad = 0.82) {
    this.solid = []; this.glowParts = []; this.grad = grad; this.detail = 1;
    this.cur = new THREE.Matrix4(); this.stack = [];
  }
  // Run fn with everything it adds placed relative to (x,y,z) and rotated by ry (and optionally scaled).
  at(x, y, z, ry, fn, scale = 1) {
    this.stack.push(this.cur.clone());
    _e.set(0, ry || 0, 0); _q.setFromEuler(_e);
    _m.compose(_p.set(x, y, z), _q, _s.set(scale, scale, scale));
    this.cur.multiply(_m);
    fn(this);
    this.cur.copy(this.stack.pop());
    return this;
  }
  // Run fn, then turn everything it added upside down (a half turn about the z axis), so that what fn put at the origin ends up
  // at (x, y, z): something fn builds standing on the ground, h high, stands on its head on the ground when y = h.
  flip(x, y, z, fn) {
    const n0 = this.solid.length, g0 = this.glowParts.length;
    fn(this);
    const M = this.cur.clone().multiply(new THREE.Matrix4().makeRotationZ(Math.PI).setPosition(x, y, z)).multiply(this.cur.clone().invert());
    for (let i = n0; i < this.solid.length; i++) this.solid[i].applyMatrix4(M);
    for (let i = g0; i < this.glowParts.length; i++) this.glowParts[i].applyMatrix4(M);
    return this;
  }
  add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, o) {
    if (g.type === 'DodecahedronGeometry' && BEVEL.on) { const r = g.parameters.radius; g.dispose(); g = rockGeo(r); }
    if (!g.index) {
      const n = g.attributes.position.count, idx = new Array(n);
      for (let i = 0; i < n; i++) idx[i] = i;
      g.setIndex(idx);
    }
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
    _e.set(rx, ry, rz); _q.setFromEuler(_e);
    _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
    _m.premultiply(this.cur);
    g.applyMatrix4(_m);
    const fn = typeof color === 'function' ? color : null;
    // patterns painted by position (stripes, checks, bands) get clean edges instead of colours smeared across a triangle
    let base = null;
    if (fn && fn.length < 4) ({ g, base } = crispen(g, fn));
    const pos = g.attributes.position, n = pos.count, arr = new Float32Array(n * 3);
    const grad = o && o.grad !== undefined ? o.grad : this.grad;
    let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) { const v = pos.getY(i); if (v < y0) y0 = v; if (v > y1) y1 = v; }
    const span = Math.max(1e-4, y1 - y0);
    if (!fn) _c.set(color);
    for (let i = 0; i < n; i++) {
      if (base) _c.setRGB(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]);
      else if (fn) _c.set(fn(pos.getX(i), pos.getY(i), pos.getZ(i), i));
      const k = grad + (1 - grad) * ((pos.getY(i) - y0) / span);
      arr[i * 3] = _c.r * k; arr[i * 3 + 1] = _c.g * k; arr[i * 3 + 2] = _c.b * k;
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    (o && o.glow ? this.glowParts : this.solid).push(g);
    return this;
  }
  box(w, h, d, c, x, y, z, rx, ry, rz, o) {
    const r = BEVEL.on && !(o && o.sharp) ? bevelSize(Math.min(w, h, d) * this.scaleNow()) / this.scaleNow() : 0;
    return this.add(r ? bevelBoxGeo(w, h, d, r) : new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz, 1, 1, 1, o);
  }
  cyl(rt, rb, h, c, x, y, z, rx, ry, rz, o) {
    const seg = this.sg((o && o.seg) || 12), sc = this.scaleNow();
    // rims are rounded only on closed cylinders that are wide at both ends (not cones or thin rods)
    const r = BEVEL.on && !(o && (o.sharp || o.open)) && Math.min(rt, rb) * sc > 0.05 ? bevelSize(Math.min(h, 2 * Math.min(rt, rb)) * sc) / sc : 0;
    return this.add(r ? bevelCylGeo(rt, rb, h, seg, Math.min(r, Math.min(rt, rb) * 0.4)) : new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!(o && o.open)), c, x, y, z, rx, ry, rz, 1, 1, 1, o);
  }
  // Round pieces get more sides when the model is seen close up (detail > 1). Pieces with only a few sides on purpose
  // (hexagons, gems, faceted rocks) keep them.
  sg(n, from = 8) { return n >= from ? Math.round(n * this.detail) : n; }
  // the scale the pieces are being added at (Builder.at can scale a whole sub-model)
  scaleNow() { return Math.cbrt(Math.abs(this.cur.determinant())) || 1; }
  sph(r, c, x, y, z, sx = 1, sy = 1, sz = 1, o) {
    const seg = this.sg((o && o.seg) || 12);
    return this.add(new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.7))), c, x, y, z, 0, 0, 0, sx, sy, sz, o);
  }
  // Partial sphere: top dome by default (theta 0..thetaLen).
  dome(r, c, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, o) {
    const seg = this.sg((o && o.seg) || 14);
    const g = new THREE.SphereGeometry(r, seg, 8, 0, Math.PI * 2, (o && o.t0) || 0, (o && o.tl) || Math.PI / 2);
    return this.add(g, c, x, y, z, rx, ry, rz, sx, sy, sz, o);
  }
  cone(r, h, c, x, y, z, rx, ry, rz, o) { return this.add(new THREE.ConeGeometry(r, h, this.sg((o && o.seg) || 12)), c, x, y, z, rx, ry, rz, 1, 1, 1, o); }
  cap(r, len, c, x, y, z, rx, ry, rz, o) { return this.add(new THREE.CapsuleGeometry(r, len, 4, this.sg((o && o.seg) || 10)), c, x, y, z, rx, ry, rz, 1, 1, 1, o); }
  tor(r, tube, c, x, y, z, rx, ry, rz, o) {
    return this.add(new THREE.TorusGeometry(r, tube, this.sg((o && o.tseg) || 6, 6), this.sg((o && o.seg) || 16), (o && o.arc) || Math.PI * 2), c, x, y, z, rx, ry, rz, 1, 1, 1, o);
  }
  prism(w, h, d, c, x, y, z, ry, o) { return this.add(prismGeo(w, h, d), c, x, y, z, 0, ry || 0, 0, 1, 1, 1, o); }
  flat(tris, c, x, y, z, rx, ry, rz, o) { return this.add(flatGeo(tris), c, x, y, z, rx, ry, rz, 1, 1, 1, o); }

  build(o = {}) {
    const out = [];
    if (this.solid.length) {
      const m = new THREE.Mesh(sliceZ(mergeGeometries(this.solid)), o.material || MAT.solid);
      m.castShadow = !!o.cast; m.receiveShadow = o.receive !== false;
      out.push(m);
    }
    if (this.glowParts.length) out.push(new THREE.Mesh(sliceZ(mergeGeometries(this.glowParts)), MAT.glow));
    this.solid.forEach((g) => g.dispose()); this.glowParts.forEach((g) => g.dispose());
    this.solid = []; this.glowParts = [];
    if (out.length === 1) return out[0];
    const grp = new THREE.Group();
    out.forEach((m) => grp.add(m));
    return grp;
  }
}

// ---------- canvas textures ----------
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export let MAX_ANISO = 4;
export function setMaxAniso(v) { MAX_ANISO = Math.min(8, v || 1); }

// Deck planks. One tile covers 4.4 m across (u) and 4 m along the walk (v): 16 planks.
export function plankTexture() {
  // One tile is two lanes wide (4.4 m) and 4 m long: 16 rows of boards. Each lane has its own run of boards, cut at the lane
  // seams (u = 0.25 and 0.75), and down each seam runs a painted iron strip with rivets, so the three lanes read at a glance
  // and their lines race away to the horizon. Lane middles (u = 0, 0.5, 1) carry a worn, paler running line.
  const S = 1024, cv = canvas(S, S), g = cv.getContext('2d');
  const rng = makeRng(77);
  const n = 16, ph = S / n, seam = [0.25, 0.75], strip = 15;
  for (let i = 0; i < n; i++) {
    const y = i * ph;
    // two boards per row, each spanning one lane between the seams (the second wraps round the edge of the tile)
    for (const [u0, u1] of [[0.25, 0.75], [0.75, 1.25]]) {
      const l = 52 + rng() * 14, hue = 26 + rng() * 9, sat = 30 + rng() * 10;
      const x0 = u0 * S, w = (u1 - u0) * S;
      const paint = (x, wd, style) => { g.fillStyle = style; g.fillRect(x, y, wd, ph); if (x + wd > S) g.fillRect(x - S, y, wd, ph); };
      paint(x0, w, `hsl(${hue} ${sat}% ${l}%)`);
      // a soft bow of light across each board, so it looks rounded rather than printed
      const gr = g.createLinearGradient(0, y, 0, y + ph);
      gr.addColorStop(0, 'rgba(255,238,205,0.20)'); gr.addColorStop(0.35, 'rgba(255,238,205,0.05)'); gr.addColorStop(1, 'rgba(60,32,12,0.20)');
      paint(x0, w, gr);
      // grain streaks
      for (let k = 0; k < 30; k++) {
        const yy = y + 4 + rng() * (ph - 8), x = x0 + rng() * w, len = 50 + rng() * 220;
        g.strokeStyle = `hsla(${hue} ${sat}% ${l + (rng() < 0.55 ? -11 : 8)}% / ${0.25 + rng() * 0.35})`;
        g.lineWidth = 1 + rng() * 1.2;
        const x1 = Math.min(x + len, x0 + w);
        for (const sh of [0, -S]) { g.beginPath(); g.moveTo(x + sh, yy); g.quadraticCurveTo((x + x1) / 2 + sh, yy + (rng() - 0.5) * 3, x1 + sh, yy + (rng() - 0.5) * 2); g.stroke(); }
      }
      // a knot now and then
      if (rng() < 0.3) { const kx = x0 + 30 + rng() * (w - 60), ky = y + ph * (0.3 + rng() * 0.4); g.fillStyle = `hsla(${hue - 4} ${sat}% ${l - 22}% / 0.55)`; g.beginPath(); g.ellipse(kx % S, ky, 7, 3.5, 0, 0, 7); g.fill(); }
      // a butt joint part-way along some boards
      if (rng() < 0.45) { const j = x0 + w * (0.3 + rng() * 0.4); g.fillStyle = 'rgba(40,24,12,0.6)'; g.fillRect(j % S, y, 3, ph); g.fillStyle = 'rgba(255,236,200,0.18)'; g.fillRect((j + 3) % S, y, 2, ph); }
    }
    // the dark line between rows of boards, with a lit leading edge
    g.fillStyle = 'rgba(34,20,10,0.9)'; g.fillRect(0, y, S, 4);
    g.fillStyle = 'rgba(255,240,210,0.22)'; g.fillRect(0, y + 4, S, 2.5);
    // two nails at each end of each board, beside the seams
    for (const u of seam) for (const dx of [-strip - 14, strip + 14]) {
      g.fillStyle = 'rgba(40,32,28,0.85)';
      for (const dy of [0.3, 0.7]) { g.beginPath(); g.arc(u * S + dx, y + ph * dy, 3, 0, 7); g.fill(); }
    }
  }
  // worn running lines down the middle of each lane
  for (const u of [0.0, 0.5, 1.0]) {
    const gr = g.createLinearGradient(u * S - 150, 0, u * S + 150, 0);
    gr.addColorStop(0, 'rgba(255,236,200,0)'); gr.addColorStop(0.5, 'rgba(255,236,200,0.17)'); gr.addColorStop(1, 'rgba(255,236,200,0)');
    g.fillStyle = gr; g.fillRect(u * S - 150, 0, 300, S);
  }
  // the iron strips down the lane seams: painted pier green, a bright top edge, a shadow either side, and a rivet every board
  for (const u of seam) {
    const cx = u * S;
    g.fillStyle = 'rgba(30,18,8,0.45)'; g.fillRect(cx - strip - 6, 0, strip * 2 + 12, S);
    const gr = g.createLinearGradient(cx - strip, 0, cx + strip, 0);
    gr.addColorStop(0, '#0f4a45'); gr.addColorStop(0.3, '#2c8a7c'); gr.addColorStop(0.5, '#45a897'); gr.addColorStop(0.75, '#1d6b62'); gr.addColorStop(1, '#0b3a36');
    g.fillStyle = gr; g.fillRect(cx - strip, 0, strip * 2, S);
    g.fillStyle = 'rgba(210,255,240,0.35)'; g.fillRect(cx - strip * 0.35, 0, 3, S);
    for (let i = 0; i < n; i++) {
      const ry = i * ph + ph / 2;
      g.fillStyle = 'rgba(5,30,28,0.7)'; g.beginPath(); g.arc(cx + 1, ry + 1.5, 6, 0, 7); g.fill();
      g.fillStyle = '#5cc2ae'; g.beginPath(); g.arc(cx, ry, 5, 0, 7); g.fill();
      g.fillStyle = 'rgba(235,255,248,0.8)'; g.beginPath(); g.arc(cx - 1.5, ry - 1.5, 1.8, 0, 7); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAX_ANISO;
  return t;
}

// Old brickwork for the sewers. One tile is 4 m wide and 4 m high: 8 bricks by 16 courses, with moss and damp streaks.
export function brickTexture() {
  const S = 512, cv = canvas(S, S), g = cv.getContext('2d'), rng = makeRng(91);
  g.fillStyle = '#3b382f'; g.fillRect(0, 0, S, S);
  const rows = 16, cols = 8, bh = S / rows, bw = S / cols;
  for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
    const x = c * bw + (r % 2) * bw / 2, y = r * bh, mossy = rng() < 0.15;
    g.fillStyle = mossy ? `hsl(${95 + rng() * 30} 30% ${27 + rng() * 10}%)` : `hsl(${14 + rng() * 16} ${30 + rng() * 14}% ${32 + rng() * 15}%)`;
    g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
    g.fillStyle = 'rgba(255,232,200,0.1)'; g.fillRect(x + 2, y + 2, bw - 4, 2);
    g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x + 2, y + bh - 5, bw - 4, 3);
    for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(${rng() < 0.5 ? '0,0,0' : '255,235,210'},0.07)`; g.fillRect(x + 4 + rng() * (bw - 18), y + 4 + rng() * (bh - 12), 4 + rng() * 10, 2 + rng() * 4); }
  }
  for (let i = 0; i < 12; i++) {
    const x = rng() * S, w = 10 + rng() * 30, gr = g.createLinearGradient(0, 0, 0, S);
    gr.addColorStop(0, 'rgba(24,52,28,0)'); gr.addColorStop(0.5, `rgba(24,${52 + rng() * 30},28,0.3)`); gr.addColorStop(1, 'rgba(24,52,28,0)');
    g.fillStyle = gr; g.fillRect(x, 0, w, S);
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAX_ANISO;
  return t;
}

export function signTexture(text, bg = '#1c3b5a', fg = '#fff3d6', border = '#ffc928') {
  const cv = canvas(512, 128), g = cv.getContext('2d');
  g.fillStyle = border; g.fillRect(0, 0, 512, 128);
  g.fillStyle = bg; g.fillRect(8, 8, 496, 112);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 84;
  do { g.font = `${size}px "Lilita One", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif`; size -= 4; } while (g.measureText(text).width > 460 && size > 20);
  g.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAX_ANISO;
  return t;
}
const signMats = new Map();
export function signMesh(text, w, h, bg, fg, border) {
  const key = [text, bg, fg, border].join('|');
  if (!signMats.has(key)) signMats.set(key, new THREE.MeshLambertMaterial({ map: signTexture(text, bg, fg, border) }));
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMats.get(key));
}

export function puffTexture() {
  const cv = canvas(128, 128), g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
