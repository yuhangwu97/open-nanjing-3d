import * as THREE from 'three';
import { craft, inscription } from '../craft.js';
import { arcade, finish, grid, roof } from '../zhongshan/architecture.js';
import { grey, lanterns } from './streetscape.js';
import { temple, templeFloor } from '../../data/sights.js';
import { toSite } from '../../data/zhongshan.js';
import { seededRandom } from '../../core/districts.js';

const saffron = 0xf5b323,
  red = 0x952d18,
  stone = 0xbab4a5;
export function cherries(group, points) {
  const random = seededRandom(7642);
  const colors = [0xf6d7d1, 0xefadbb, 0xffeddb, 0xf2bec4, 0xe8aab5];
  craft(group, ({ line, puff }) => {
    for (const [x, y, z, size] of points) {
      const knot = [x + size * 0.14, y + size * 2.65, z];
      line([x, y - 0.25, z], knot, 0.19 * size, 0x574236);
      for (let j = 0; j < 6; j++) {
        const a = j * 2.4 + z,
          r = size * (1.45 + random() * 1.53);
        const dx = r * Math.cos(a),
          dz = r * Math.sin(a),
          h = y + size * (4.4 + random() * 1.75);
        const end = [x + dx, h, z + dz];
        line(knot, end, 0.089 * size, 0x604034);
        for (let i = 0; i < 5; i++) {
          const u = x + dx + size * 1.26 * Math.sin(i * 2.4),
            v = z + dz + size * 1.26 * Math.cos(i * 2.4);
          const b = size * (0.77 + random() * 0.61);
          puff(
            u,
            h + size * (random() - 0.26),
            v,
            b * 1.51,
            b,
            b * 1.22,
            colors[Math.floor(random() * 5)],
            a,
          );
        }
      }
    }
  });
}

export function mountainGate() {
  const g = new THREE.Group();
  arcade(
    g,
    22.3,
    7.49,
    3.42,
    [
      [-6, 1.54, 2.54],
      [0, 2.19, 3.14],
      [6, 1.54, 2.54],
    ],
    finish(saffron),
  );
  roof(g, 24.7, 6.34, 7.79, 3.04, grey);
  craft(g, ({ block, line }) => {
    for (const [x, r, spring] of [
      [-6, 1.54, 2.54],
      [0, 2.19, 3.14],
      [6, 1.54, 2.54],
    ]) {
      for (const s of [-1, 1]) {
        block(x + s * (r + 0.19), spring / 2, 1.73, 0.34, spring, 0.35, red);
        block(x + s * (r + 0.24), 0.44, 1.8, 0.54, 0.88, 0.48, stone);
      }
      for (let i = 0; i < 24; i++) {
        const point = (t) => [
          x + (r + 0.18) * Math.cos((t * Math.PI) / 24),
          spring + (r + 0.18) * Math.sin((t * Math.PI) / 24),
          1.73,
        ];
        line(point(i), point(i + 1), 0.18, red);
      }
    }
    for (const s of [-1, 1]) {
      block(s * 3.64, 3.56, 1.78, 0.57, 7.1, 0.69, red);
      block(s * 3.64, 6.74, 1.84, 0.97, 0.28, 0.83, 0xeecc73);
      block(s * 13.68, 1.98, 0, 5.17, 3.98, 1.4, saffron);
      block(s * 13.68, 4.06, 0, 5.26, 0.44, 2.13, 0x494748);
      for (let j = 0; j < 8; j++) block(s * (4.43 + j * 0.63), 5.3, 1.76, 0.38, 0.14, 0.15, 0xc8892b);
    }
    block(0, 6.23, 1.94, 6.33, 1.76, 0.33, 0xe6b74c);
  });
  g.add(inscription('古雞鳴寺', 6.07, 1.57, 0, 6.23, 2.13, '#ffe7a0', '#50221d'));
  lanterns(
    g,
    [-9.46, -4.64, 4.64, 9.46].map((x) => [x, 5.73, 2.44, 0.48]),
  )(0.22);
  return g;
}

// Balconies are built around the eight actual faces, leaving open gaps
// between the railings and the recessed timber window bays behind them.
export function towerScreens(group) {
  craft(group, ({ block, line, puff }) => {
    for (let level = 0; level < 7; level++) {
      const r = 4.5 - level * 0.38,
        y = 2.2 + level * 2.75;
      for (let k = 0; k < 8; k++) {
        const a = ((k + 0.5) * Math.PI) / 4;
        const at = (x, h, z) => [
          x * Math.cos(a) + z * Math.sin(a),
          h + y,
          -x * Math.sin(a) + z * Math.cos(a),
        ];
        const put = (x, h, z, w, t, d, c) => block(...at(x, h, z), w, t, d, c, a);
        const front = r * 0.925;
        put(0, 1.41, front, r * 0.525, 1.45, 0.08, 0x572b23);
        put(0, 1.47, front + 0.054, r * 0.409, 1.16, 0.06, 0x292827);
        for (const j of [-2, -1, 0, 1, 2])
          put(j * r * 0.092, 1.46, front + 0.11, 0.053, 1.2, 0.077, red);
        put(0, 1.68, front + 0.13, r * 0.47, 0.062, 0.057, 0xdca74f);
        put(0, 0.75, r * 1.064, 0.879 * r, 0.083, 0.105, red);
        for (let i = -3; i < 4; i++) put(i * r * 0.132, 0.59, r * 1.066, 0.06, 0.41, 0.062, red);
        const u = r * 1.46 * Math.sin((k * Math.PI) / 4),
          v = r * 1.46 * Math.cos((k * Math.PI) / 4);
        line([u, y + 2.61, v], [u, y + 2.14, v], 0.024, 0x775129);
        puff(u, y + 2.09, v, 0.058, 0.15, 0.058, 0xf0af32);
      }
    }
  });
}
export function hillTemple(source, names) {
  const group = new THREE.Group();
  const floor = templeFloor;
  // Use named components only. The illustrated hill and road have different scales.
  for (const [name, h, z, s] of [
    ['pagoda', 17, 0, 1.545],
    ['pilu', 10.59, 45, 1.48],
    ['shanmen', 0, 104, 1],
  ]) {
    const item = source.getObjectByName(name).clone();
    item.position.set(0, h, z);
    item.scale.setScalar(s);
    group.add(item);
  }
  grid(
    group,
    56,
    92,
    (u, v) => {
      const x = (u - 0.5) * 110,
        z = -55 + v * 161;
      return [x, floor(x, z) - 0.25, z];
    },
    finish(0x638145),
  ).castShadow = false;
  for (const [from, to, w] of [
    [-14, 31, 42],
    [53, 68, 40],
    [99, 116, 31],
  ]) {
    grid(
      group,
      1,
      1,
      (u, v) => {
        const x = (u - 0.5) * w,
          z = from + (to - from) * v;
        return [x, floor(x, z), z];
      },
      finish(0xbab2a4, 'stone'),
    ).castShadow = false;
  }
  const petals = [],
    lights = [];
  craft(group, ({ block, line, puff }) => {
    // Stone paving outside the temple continues to the cherry-lined road.
    for (let i = 0; i < 27; i++) {
      block(0, -0.084, 116 + i * 1.17, 12, 0.166, 1.16, i % 2 ? 0xc1b7a3 : 0xbbb2a0);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = side * (9.6 + Math.cos(i) * 1.38),
          z = 112 + 6.95 * i;
        petals.push([x, 0, z, 1.58]);
        block(x, 0.19, z, 2.08, 0.47, 2.06, stone);
        block(6.29 * side, 0.052, z, 0.48, 0.22, 6.94, stone);
      }
    }
    block(0, 8.42, 45, 25, 4.48, 17.23, stone);
    for (let j = 0; j < 11; j++) block(0, 10.106 + j * 0.216, 59 - j * 0.54, 13, 0.245, 0.566, stone);
    for (const [start, end, n] of [
      [68, 99, 62],
      [31, 53, 44],
    ]) {
      const run = (end - start) / n;
      for (let i = 0; i < n; i++) {
        const z = start + run * i;
        const h = floor(0, z);
        block(0, h - 0.38, z + run * 0.5, 11, 0.76, run + 0.008, i % 2 ? 0xb1aaa0 : 0xbcb7a9);
        for (const s of [-1, 1]) {
          block(5.98 * s, h + 1, z + run * 0.5, 1, 3.44, run + 0.013, saffron);
          block(5.98 * s, h + 2.69, z + run * 0.5, 1.44, 0.22, run + 0.024, 0x414847);
          if (i % 5 === 0) {
            block(5.09 * s, h + 0.39, z, 0.32, 1.09, 0.31, stone);
            line(
              [5.09 * s, h + 0.91, z],
              [5.09 * s, floor(0, z + run * 5) + 0.91, z + run * 5],
              0.106,
              stone,
            );
          }
        }
      }
    }
    for (const s of [-1, 1]) {
      const wing = new THREE.Group();
      roof(wing, 20, 11, 5.54, 3.43, grey);
      wing.rotation.y = (-s * Math.PI) / 2;
      wing.position.set(s * 24, 13, 50);
      group.add(wing);
      block(24 * s, 11, 50, 9, 15, 18, saffron);
      for (let j = 0; j < 6; j++) block(19.5 * s, 15.61, 43 + j * 2.69, 0.49, 3.84, 1.85, red);
      for (let i = 0; i < 7; i++) {
        const z = 36 + i * 10,
          h = floor(0, z);
        petals.push([s * 14, h - 0.38, z, 1.26]);
        lights.push([s * 5.1, h + 3.05, z, 0.27]);
      }
      for (let i = 0; i < 42; i++) {
        const z = 103 - i * 3,
          x = 31 * s,
          y = floor(x, z);
        block(x, y + 0.86, z, 1.1, 3.97, 3.1, saffron);
        block(x, y + 2.98, z, 1.4, 0.41, 3.18, 0x434345);
        puff(s * (36 + 7 * Math.sin(i)), y + 1.72, z, 4.2, 5.68, 3.4, i % 3 ? 0x34552d : 0x648137, i);
      }
      for (let x = 17; x < 31; x++) {
        block(x * s, 2, 104, 1.02, 4, 1.46, saffron);
        block(x * s, 4.13, 104, 1.03, 0.35, 1.85, 0x424749);
      }
    }
  });
  // Plant along the mapped bends in 鸡鸣寺路, leaving gaps for the entrances.
  for (const road of names.filter((row) => row[0] === '鸡鸣寺路')) {
    for (let j = 3; j < road.length; j += 2) {
      const dx = road[j] - road[j - 2],
        dz = road[j + 1] - road[j - 1],
        len = Math.hypot(dx, dz);
      for (let t = 4; t < len; t += 8)
        for (const s of [-1, 1]) {
          const p = toSite(
            temple,
            road[j - 2] + (dx * t + dz * s * 6.9) / len,
            road[j - 1] + (dz * t - dx * s * 6.9) / len,
          );
          petals.push([p.x, 0, p.z, 1.34]);
        }
    }
  }
  cherries(group, petals);
  const update = lanterns(group, lights);
  return { group, update };
}
