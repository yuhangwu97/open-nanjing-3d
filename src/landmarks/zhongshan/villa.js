import * as THREE from 'three';
import { craft } from '../craft.js';
import { doubleRoof, jade, finish, grid, mesh } from './architecture.js';
import { trees, bed } from './garden.js';

const cream = 0xe3c88d,
  post = 0x972c1b,
  marble = 0xefe7d7,
  wood = 0x5e3121;
function balcony(group) {
  const y = 4.33,
    z = 12.1;
  craft(group, ({ block, puff, line }) => {
    block(0, y - 0.25, 9.4, 35.8, 0.53, 6.32, marble);
    block(0, y - 0.5, 9.4, 35, 0.12, 6.12, 0x9f8c6a);
    block(0, y + 0.86, z, 35.6, 0.17, 0.28, marble);
    block(0, y + 0.12, z, 35.6, 0.19, 0.26, marble);
    // The phoenix relief is reduced to a crested head, a folded wing and tail.
    for (let j = 0; j < 34; j++) {
      const x = (j - 16.5) * 1.06;
      block(x, y + 0.57, z, 0.22, 1.18, 0.28, marble);
      block(x, y + 1.12, z, 0.32, 0.13, 0.35, 0xd8d0bd);
      puff(x, y + 1.39, z, 0.16, 0.23, 0.135, marble);
      puff(x + 0.084, y + 1.59, z, 0.104, 0.117, 0.13, marble);
      line([x + 0.15, y + 1.58, z], [x + 0.246, y + 1.54, z], 0.04, marble);
      for (let j = 0; j < 3; j++)
        line(
          [x + 0.01, y + 1.39, z + 0.11],
          [x - 0.27 - j * 0.033, y + 1.26 + j * 0.135, z + 0.09],
          0.052,
          0xd4cbb9,
        );
      if (j < 33)
        for (let i = 1; i <= 3; i++) {
          block(x + i * 0.265, y + 0.48, z, 0.087, 0.71, 0.134, marble);
          puff(x + i * 0.265, y + 0.52, z, 0.11, 0.16, 0.095, marble);
        }
    }
  });
}
function car(group) {
  craft(group, ({ block, puff, line }) => {
    const paint = 0x16252a;
    block(0, 0.73, 0, 5.08, 0.75, 1.91, paint);
    block(-0.32, 1.28, 0, 2.9, 0.79, 1.7, paint);
    puff(-0.28, 1.62, 0, 1.68, 0.29, 1.11, paint);
    for (const s of [-1, 1]) {
      block(0, 0.45, s, 5.09, 0.078, 0.14, 0xd0bc92);
      for (const x of [-1.24, -0.41, 0.42]) {
        block(x, 1.37, 0.873 * s, 0.746, 0.46, 0.07, 0x446269);
        block(x, 1.09, 0.922 * s, 0.82, 0.04, 0.03, 0xd1c3a6);
      }
      for (const x of [-1.72, 1.72]) {
        puff(x, 0.9, s * 0.88, 0.96, 0.42, 0.38, paint);
        puff(x, 0.44, s, 0.48, 0.48, 0.24, 0x17171b);
        puff(x, 0.44, s * 1.21, 0.251, 0.251, 0.08, 0xc9bfaa);
      }
      line([2.48, 0.91, s * 0.65], [2.58, 0.91, s * 0.65], 0.171, 0xffefd8);
    }
    for (let i = -5; i <= 5; i++) block(2.55, 0.83, i * 0.085, 0.08, 0.61, 0.034, 0xd9c9a2);
  });
}

export function villa() {
  const group = new THREE.Group();
  balcony(group);
  const sedan = new THREE.Group();
  car(sedan);
  sedan.position.set(-4, 0, 9.36);
  group.add(sedan);
  const column = new THREE.CylinderGeometry(0.264, 0.319, 7.84, 14);
  craft(group, ({ block, bays }) => {
    block(0, 6.35, -1.48, 33.66, 12.7, 16.44, cream);
    for (const s of [-1, 1]) {
      for (const y of [2.35, 6.48, 10.39]) {
        const z = s * 8.23 - 1.48;
        for (let x = -14; x <= 14; x += 4) {
          if (s > 0 && y === 2.35 && Math.abs(x) < 3) continue;
          block(x, y, z, 2.53, 2.77, 0.13, wood);
          block(x, y, z + s * 0.08, 2.31, 2.53, 0.11, 0x334c53);
          for (let i = -1; i <= 1; i++) block(x + i * 0.588, y, z + s * 0.19, 0.076, 2.55, 0.13, wood);
          for (const dy of [-0.49, 0.61]) block(x, y + dy, z + s * 0.19, 2.37, 0.094, 0.11, wood);
          block(x, y - 1.42, z, 2.78, 0.16, 0.69, marble);
        }
        for (let i = -1; i <= 1; i++) {
          const v = i * 4.74 - 1.42;
          block(s * 16.84, y, v, 0.19, 2.77, 2.79, wood);
          block(s * 16.97, y, v, 0.12, 2.53, 2.62, 0x334c53);
          for (const dz of [-0.63, 0, 0.63]) block(s * 17.06, y, v + dz, 0.085, 2.59, 0.084, wood);
          block(s * 17.04, y + 0.45, v, 0.105, 0.087, 2.68, wood);
        }
      }
      block(0, 4.04, -10.82, 11, 0.56, 5.52, marble);
      for (const x of [2.15, 5.12]) block(s * x, 2, -12.34, 0.51, 4, 0.51, post);
    }
    bays(0, 0.13, 6.94, 5.93, 3.57, 4, wood, 0x282928);
    for (const x of [-16, -12, -8, -4, 0, 4, 8, 12, 16]) {
      mesh(group, column, finish(post), x, 8.35, 10.21);
      block(x, 4.56, 10.21, 0.9, 0.55, 0.87, marble);
      block(x, 2.01, 10.21, 0.74, 3.83, 0.71, 0xcead76);
      block(x, 12.02, 10.21, 1.16, 0.38, 1.11, 0x245b5a);
      block(x, 11.8, 10.21, 0.72, 0.12, 0.72, 0xf5b44e);
    }
    for (const y of [0.36, 4.08, 8.36]) block(0, y, -1.48, 34.26, 0.27, 16.92, marble);
  });
  doubleRoof(group, 42.68, 27.82, 12.78, 7.55, jade);
  return group;
}

export function villaPark() {
  const group = villa();
  bed(group, () => 0, 47, -16, 16, 0xbfb9a2, 'stone');
  for (const s of [-1, 1]) {
    bed(group, () => 0, 6.5, Math.min(s * 22, s * 54), Math.max(s * 22, s * 54), 0xbaae98, 'stone');
  }
  craft(group, ({ block, puff }) => {
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 21; i++) {
        const a = i * 0.135 - 1.36;
        const x = s * 14 + Math.sin(a) * 10.3,
          z = 26 + Math.cos(a) * 3;
        puff(x, 0.6, z, 1.68, 0.87, 1.42, i % 3 ? 0x536b35 : 0x677933);
        for (let k = 0; k < 3; k++)
          puff(x + 0.28 * k, 1.23, z + 0.68, 0.18, 0.122, 0.16, i % 4 ? 0xe4a237 : 0xe15336);
      }
      for (let j = 22; j < 55; j += 2) block(3.44 * s, 0.08, j, 0.43, 0.19, 2.01, 0xe4dccc);
    }
  });
  grid(
    group,
    80,
    1,
    (u, v) => {
      const a = 2 * Math.PI * u;
      return [(23 + 7 * v) * Math.sin(a), 0.025, (15 + 7 * v) * Math.cos(a)];
    },
    finish(0x8b8778, 'stone'),
  ).castShadow = false;
  trees(
    group,
    () => 0,
    (plant, r) => {
      for (let i = 0; i < 52; i++) {
        const a = (2 * Math.PI * i) / 52;
        if (Math.abs(Math.sin(a)) > 0.69)
          plant(37 * Math.sin(a), 32 * Math.cos(a), 16 + r() * 7, 'gold');
      }
      for (let i = 0; i < 190; i++) {
        const a = 2 * Math.PI * r(),
          rad = 53 + r() * 31;
        if (Math.abs(Math.sin(a)) < 0.51 && rad < 66) continue;
        plant(rad * Math.sin(a), rad * Math.cos(a), 13 + r() * 8, r() < 0.35 ? 'gold' : 'canopy');
      }
    },
  );
  return group;
}
