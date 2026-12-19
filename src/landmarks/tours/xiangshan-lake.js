import * as THREE from 'three';
import { inscription } from '../craft.js';
import { addLakeWater } from './lake-water.js';
import { model, sides, wood, rail } from './south-shapes.js';

const tau = Math.PI * 2;
const { sin, cos } = Math;
const slate = 0x38444b, brass = 0xe1b05b;

// The reservoir, edge of the reeds and walking path all follow the same coves.
function shore(t, offset, y) {
  const k = 1 + 0.09 * sin(3 * t + 0.3) + 0.055 * cos(5 * t - 1) + 0.025 * cos(9 * t);
  return [(25 + offset) * k * cos(t) + 2 * sin(t), y, 3 + (17 + offset) * k * sin(t)];
}

function blossom({ triangle, puff }, x, y, z, r, color) {
  for (let i = 0; i < 6; i++) {
    const a = i * tau / 6 + x;
    const tip = (angle) => [x + r * cos(angle), y + r * (0.65 + 0.32 * sin(a)), z + r * sin(angle)];
    triangle([x, y, z], tip(a - 0.45), tip(a + 0.45), color);
  }
  puff(x, y + 0.38 * r, z, r * 0.38, r * 0.47, r * 0.38, 0xffcb4c);
}

function reservoir(kit) {
  const { quad, triangle, puff, line, random } = kit;
  const stones = [0xa59f86, 0xb8b398, 0x777d6f, 0x867b68];
  for (let i = 0; i < 96; i++) {
    const a = tau * i / 96, b = tau * (i + 1) / 96;
    const strip = (r, y, R, Y, shade, t = a, u = b) =>
      quad(shore(t, r, y), shore(u, r, y), shore(u, R, Y), shore(t, R, Y), shade);
    strip(0, 0.64, 1.15, 0.86, 0x929e63);
    strip(1.15, 0.86, 1.31, 0.86, wood);
    strip(3.34, 0.86, 3.5, 0.86, wood);
    strip(3.5, 0.86, 4.7, 0.5, 0x8aa65b);
    for (let j = 0; j < 4; j++) {
      const t = a + (b - a) * j / 4, u = t + (b - a) / 4;
      strip(1.31, 0.86, 3.34, 0.86, [0xd2ae7e, 0xc79665, 0xcfa475][(i + j) % 3], t, u - 0.001);
      strip(1.31, 0.86, 3.34, 0.86, 0x815539, u - 0.001, u);
    }
    if (i >= 29 && i <= 33) continue; // Mouth of the timber pier.
    const [x, y, z] = shore(a, 0.28, 0.66);
    for (let j = 0; j < 2; j++) {
      const [u, , v] = shore(a + j * 0.032, random() * 0.62, y);
      const r = 0.26 + random() * 0.6;
      puff(u, y, v, r * 0.87, r * 0.67, r + 0.25, stones[(i + j) % 4], -a);
    }
    // Rushes fan out in uneven clumps between the stones.
    if (sin(7 * a) + cos(13 * a) > -0.45) {
      for (let j = 0; j < 9; j++) {
        const h = random() * 1.16 + 0.36, t = j * 2.4;
        const u = x + 0.22 * cos(t), v = z + 0.22 * sin(t);
        triangle([u - 0.1, y, v + 0.04], [u + 0.1, y, v - 0.04],
          [u + 0.59 * cos(t), y + h, v + 0.55 * sin(t)], j % 2 ? 0x729045 : 0xadb13c);
      }
      if (i % 2) {
        line([x, y, z], [x + 0.15, 2, z], 0.024, 0x687937);
        puff(x + 0.15, 2, z, 0.08, 0.28, 0.08, 0x99552d);
      }
    }
    if (cos(a * 8) > 0.32 || (i > 52 && i < 62)) {
      for (let j = 0; j < 3; j++) {
        const [u, , v] = shore(a + j * 0.02, -0.7 - random() * 1.65, 0.64);
        puff(u, 0.698, v, 0.54, 0.074, 0.41, j % 2 ? 0x478456 : 0x659951, i);
        if (!j) blossom(kit, u, 0.77, v, 0.32, i % 2 ? 0xffadc4 : 0xfff1df);
      }
    }
  }
}

function ridge({ quad, puff, random, block }) {
  const canopy = [0x466f49, 0x60844a, 0x527845, 0x77904d, 0x365f49];
  // Easier grades at the foot, a denser, unbroken canopy on the steeper face.
  // Every trunk starts below its own terrain vertex, including on the skyline.
  let row = [];
  for (let j = 0; j <= 16; j++) {
    const next = [];
    for (let i = 0; i <= 40; i++) {
      const x = (i - 20) * 1.96 + (i && i < 40 ? random() - 0.5 : 0);
      const toe = -20.4 + Math.max(0, x - 8) * 0.45;
      const z = -39.2 + j * (toe + 39.2) / 16;
      const rise = 12.6 + 4 * cos(x * 0.17 + j * 0.18) + 2.6 * sin(0.35 * x - j * 0.17);
      const envelope = sin(Math.PI * j / 16) * Math.min(1, i / 5, (40 - i) / 5);
      const y = 0.45 + envelope * (rise + (random() - 0.5) * 1.6);
      next.push([x, y, z]);
      if (i && j) quad(row[i - 1], row[i], next[i], next[i - 1], y > 11 ? 0x3b644a : 0x55783e);
      if (y > 0.61 && (j > 6 || random() < 0.4)) {
        const r = Math.min(1.3 + random() * 1.18, 39.8 + z, 39.8 - Math.abs(x));
        const height = 0.89 + random() * 0.54;
        block(x, y, z, 0.19, 2.4, 0.19, 0x573f2b);
        puff(x, y + r * 0.44, z, r, r * height, r, canopy[Math.floor(random() * canopy.length)], i);
        if (j > 10) puff(x + 0.47, y - 0.25, z + 0.64, r * 0.71, r, r * 0.64, canopy[i % 5], j);
      }
    }
    row = next;
  }
}

// A compressed cluster on the western side of the lake. Side windows face the
// water as well as the lane, so the village reads from both low viewpoints.
function village({ quad, triangle, line, block, puff, tree }) {
  const houses = [[-33.8, -8.7, 6.5, 3.4], [-31, -16.2, 6, 4.3], [-24.6, -14.5, 5.8, 3.1],
    [-18.8, -18, 5.1, 3.65], [-33.6, -2.5, 5.4, 3.15]];
  for (const [x, z, w, h] of houses) {
    const peak = h + 1.93, front = z + 2, tile = 0x53626a;
    block(x, h / 2 + 0.5, z, w, h, 4, 0xfff5de);
    block(x, 0.77, z, w + 0.17, 0.58, 4.17, 0x847e72);
    block(x, 0.65, front + 0.35, 2.15, 0.34, 0.91, 0xc2b097);
    block(x, 1.94, front, 1.43, 2.28, 0.22, wood);
    block(x, 2.04, front + 0.12, 0.065, 2.25, 0.06, 0xb6834a);
    block(x, 3.07, front + 0.18, 1.94, 0.17, 0.55, slate);
    block(x, peak, z, 0.23, 0.22, 5.33, 0x27343c);
    for (const s of sides) {
      const eave = x + s * (w / 2 + 0.45), end = z + s * 2;
      triangle([x - w / 2, h + 0.5, end], [x, peak, end], [x + w / 2, h + 0.5, end], 0xf5e7ce);
      quad([eave, h + 0.36, z - 2.53], [eave, h + 0.36, z + 2.53],
        [x, peak, z + 2.53], [x, peak, z - 2.53], slate);
      for (let j = -6; j <= 6; j++) {
        const v = z + j * 0.42;
        line([x, peak + 0.024, v], [eave, h + 0.39, v], j % 6 ? 0.035 : 0.095, tile);
      }
      block(eave, h + 0.3, z, 0.16, 0.19, 5.22, 0x263138);
      const u = x + s * w * 0.315, side = x + w / 2;
      block(u, 2.14, front, 1.08, 1.42, 0.15, 0x30474a);
      block(side, 2.09, z + s, 0.15, 1.31, 1.06, 0x30474a);
      for (const t of [-0.5, 0, 0.5]) {
        block(u + t, 2.14, front + 0.09, 0.084, 1.44, 0.086, wood);
        block(side + 0.09, 2.09, z + s + t, 0.078, 1.33, 0.086, wood);
      }
      for (const y of [1.41, 2.42, 2.84]) {
        block(u, y, front + 0.1, 1.26, 0.085, 0.17, wood);
        block(side + 0.1, y, z + s, 0.16, 0.085, 1.16, wood);
      }
      puff(x + 0.84 * s, 2.81, front + 0.36, 0.18, 0.24, 0.18, 0xdb4931);
    }
    // A low, open fence leaves the centre of each courtyard accessible.
    for (const s of sides) {
      const v = front + 1.34, u = x + s * (w / 4 + 0.51);
      block(u, 1.06, v, w / 2 - 0.75, 0.092, 0.1, rail);
      for (let i = 0; i < 5; i++) block(u + i * 0.38 - 0.76, 0.93, v, 0.13, 0.93, 0.14, rail);
    }
  }
  for (const [x, z] of [[-36, -14], [-28, -12.6], [-23, -18.3], [-15, -19], [-30, -4.3]]) {
    tree(x, 0.46, z, 2.03, 0x668341);
    puff(x, 0.83, z + 0.35, 1.37, 0.77, 0.81, 0x82983e);
  }
  for (const [x, z, n] of [[-24.6, -11.32, 8], [-18.8, -14.86, 4], [-33.6, 0.69, 5]]) {
    for (let i = 0; i < n; i++) {
      block(x + 0.15 * sin(i), 0.53, z + i * 0.6, 1.34, 0.13, 0.53, i % 2 ? 0xc6b8a2 : 0xb4a892);
      for (const s of sides) puff(x + s * 1.2, 0.68, z + i * 0.6, 0.49, 0.42, 0.61, 0x6f8f47);
    }
  }
}

function viewingDeck({ quad, line, block }) {
  const point = (i, r, y) => [-9 + r * sin(i * tau / 48), y, 11 + r * cos(i * tau / 48)];
  for (let i = 0; i < 48; i++) {
    const p = (r, y) => point(i, r, y), q = (r, y) => point(i + 1, r, y);
    const plank = (a, b, color) => quad(point(a, 2.65, 1.4), point(b, 2.65, 1.4),
      point(b, 5.3, 1.4), point(a, 5.3, 1.4), color);
    plank(i, i + 0.48, i % 3 ? 0xc89055 : 0xd9a66e);
    plank(i + 0.48, i + 0.52, wood);
    plank(i + 0.52, i + 0.96, 0xd6a061);
    plank(i + 0.96, i + 1, wood);
    for (const r of [2.65, 5.3]) {
      if (r > 5 && (i < 2 || i >= 46)) continue;
      quad(p(r, 1.4), q(r, 1.4), q(r, 1.11), p(r, 1.11), wood);
      if (i % 2 === 0) {
        const [x, , z] = p(r, 0);
        block(x, 1.62, z, 0.18, 1.98, 0.18, wood, i * tau / 48);
        block(x, 2.61, z, 0.22, 0.08, 0.22, brass, i * tau / 48);
        if (r > 5) {
          line(p(r, 1.56), point(i + 2, r, 2.33), 0.037, wood);
          line(p(r, 2.33), point(i + 2, r, 1.56), 0.037, wood);
        }
      }
      line(p(r, 1.56), q(r, 1.56), 0.051, rail);
      line(p(r, 2.49), q(r, 2.49), 0.079, rail);
    }
  }
  for (let i = 0; i < 16; i++) {
    block(-9, 1.284 - i * 0.035, 16.19 + i * 0.294, 2.76, 0.23, 0.287, i % 2 ? 0xd39a5d : 0xc78b52);
  }
  for (const s of sides) {
    const x = -9 + s * 1.37;
    for (let i = 0; i <= 2; i++) {
      line([x, 0.64, 16.12 + i * 2.29], [x, 2.58 - i * 0.26, 16.12 + i * 2.29], 0.085, wood);
      block(x, 2.61 - i * 0.26, 16.12 + i * 2.29, 0.23, 0.08, 0.23, brass);
    }
    for (const y of [1.56, 2.49]) line([x, y, 16.12], [x, y - 0.52, 20.7], 0.069, rail);
    for (let i = 1; i < 10; i++) {
      const y = 1.54 - i * 0.052, z = 16.12 + i * 0.458;
      line([x, y, z], [x, y + 0.95, z], 0.036, wood);
    }
  }
}

// inscription() lays out vertical columns right-to-left. Each plaque gets one
// of those columns, with all the different wishes sharing a single mesh.
function tabletLetters(group, tablets) {
  const words = ['平安', '如意', '康宁', '长乐', '吉祥', '顺遂', '团圆', '美满'];
  const { material } = inscription(words, words.length, 2, 0, 0, 0, '#6a2312');
  const vertices = [], uv = [], indices = [];
  tablets.forEach(([x, y, z, angle], i) => {
    const u = 1 - (i % words.length) / words.length, v = u - 1 / words.length;
    const k = i * 4;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      vertices.push(x + a * 0.164 * cos(angle) + 0.065 * sin(angle), y + b * 0.32,
        z - a * 0.164 * sin(angle) + 0.065 * cos(angle));
    }
    uv.push(v, 0, u, 0, u, 1, v, 1);
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  group.add(new THREE.Mesh(geometry, material));
}

function pergola({ group, quad, block, puff, line, random }) {
  const tablets = [];
  const sign = inscription('祈福长廊', 2.47, 0.68, 8.32, 4.1, 27, '#ffdb8b', '#562b21');
  sign.rotation.y = -Math.PI / 2;
  group.add(sign);
  block(8.46, 4.1, 27, 0.22, 0.8, 2.62, brass);
  block(8.5, 4.61, 27, 0.41, 0.33, 4.63, wood);

  block(16, 0.56, 27, 22, 0.21, 4.1, 0x987555);
  for (let i = 0; i < 24; i++) {
    block(5.46 + i * 0.915, 0.665, 27, 0.897, 0.072, 3.57, i % 3 ? 0xe1c499 : 0xd9bb91);
  }
  block(7.1, 0.57, 23.7, 3.1, 0.25, 6.5, 0xe1c499);
  block(24.8, 0.6, 22.2, 3.1, 0.28, 13, 0xe1c499);
  for (const s of sides) {
    const z = 27 + s * 1.85;
    block(16, 4.62, z, 16.8, 0.32, 0.28, wood);
    block(16, 4.44, z, 16.8, 0.07, 0.29, rail);
    for (let i = 0; i <= 5; i++) {
      const x = 8.5 + 3 * i;
      block(x, 2.54, z, 0.29, 4.02, 0.29, wood);
      block(x, 0.91, z, 0.54, 0.54, 0.54, 0xb0a38c);
      block(x, 1.18, z, 0.45, 0.14, 0.45, 0x8d7e69);
      line([x, 3.84, z], [x, 4.76, z - s * 0.76], 0.083, rail);
      puff(x, 5, z, 1.94, 0.72, 1, i % 3 ? 0x6f9341 : 0x87a048);
      if (i === 5) continue;
      for (const dz of [-0.19, 0, 0.19]) block(x + 1.5, 1.28, z + dz, 2.95, 0.14, 0.17, rail);
      for (let j = 0; j < 4; j++) {
        const u = x + 0.49 + j * 0.67, y = 2.98 + random() * 0.52;
        const angle = (s < 0 ? 0 : Math.PI) + s * (0.64 + random() * 0.45);
        const red = j % 2 ? 0xc82b20 : 0xe43825;
        line([u, 4.47, z], [u, y + 0.36, z], 0.034, red);
        block(u, y, z, 0.47, 0.81, 0.1, j % 2 ? 0xffcc83 : 0xe9ac63, angle);
        tablets.push([u, y, z, angle]);
        puff(u, y - 0.42, z, 0.088, 0.09, 0.088, brass);
        for (const t of sides) {
          const d = t * (0.068 + random() * 0.12), h = y - 0.89 - random() * 0.35;
          quad([u, y - 0.42, z], [u, y - 0.42, z + 0.073],
            [u + d, h, z + 0.128], [u + d, h + 0.055, z + 0.022], red);
        }
        puff(u, 4.98, z - s * random(), 0.72, 0.31, 0.72, j % 2 ? 0x52773f : 0x77933f);
      }
      // Vines turn down around the columns, leaving the aisle and sightline free.
      for (let j = 0; j < 7; j++) {
        const v = z - s * 0.18;
        puff(x - 0.15 + 0.13 * sin(j * 2), 4.68 - j * 0.16, v,
          0.2, 0.17, 0.14, j % 2 ? 0x638545 : 0x89a754, j);
      }
    }
  }
  for (let i = 0; i < 21; i++) block(8.5 + i * 0.75, 4.88, 27, 0.17, 0.23, 5, rail);
  tabletLetters(group, tablets);
}

function garden(kit) {
  const { block, puff, tree, random } = kit;
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = -9 + s * (8 - j), z = 25 + j * 2.7, y = 1.07 + j * 0.6;
      block(x, y / 2, z, 12.4 - j * 2, y, 2.77, 0xb69e78);
      block(x, y, z, 12.55 - j * 2, 0.19, 2.79, 0xead6aa);
      block(x, y + 0.07, z, 12.18 - j * 2, 0.25, 2.44, 0x699245);
      for (let i = 0; i < 17 - j * 3; i++) {
        const u = x - 5.28 + j + i * 0.66, v = z + random() * 1.28 - 0.64;
        puff(u, y + 0.31, v, 0.62, 0.41, 0.58, 0x638039, i);
        blossom(kit, u, y + 0.59, v, 0.45, [0xffcf54, 0xfb8071, 0xffe3dd][j]);
      }
    }
  }
  block(-9, 0.61, 29.97, 3.55, 0.26, 19.2, 0xe2c295);
  for (let i = 0; i < 22; i++) block(-9, 0.75, 21 + i * 0.86, 3.35, 0.053, 0.818, 0xd5b98f);

  // Vary the height of the lawn near the parcel edge and interplant the path.
  for (const [x, z, w, d] of [[-34, 15, 4.9, 8], [-29, 30, 9, 8], [32, 23, 7, 11],
    [27, -9, 6, 5], [33, -4, 6, 9], [17, 34, 15, 4], [-1, 36, 6, 3]]) {
    puff(x, 0.41, z, w, 1.43, d, 0x819d52);
    for (let i = 0; i < 9; i++) {
      const a = tau * i / 9;
      puff(x + w * 0.73 * cos(a), 0.83, z + d * 0.74 * sin(a),
        1.64, 0.5 + random(), 1.51, i % 3 ? 0x709043 : 0x99ad56, a);
    }
  }
  for (let i = 0; i < 80; i++) {
    const [x, , z] = shore(i * tau / 80, 5.9 + random() * 3.7, 0.5);
    if ((x < -13 && z < -1) || z < -19 || (z > 16 && x > -23 && x < 27) || Math.abs(x) > 36) continue;
    tree(x, 0.43, z, 1.35 + random() * 1.25, i % 5 ? undefined : 0xdbaa44);
    puff(x, 0.83, z, 1.6, 0.77, 1.35, 0x789440);
  }
  for (let i = 0; i < 36; i++) {
    const x = -36 + i * 2;
    if (Math.abs(x + 9) < 2.5) continue;
    const z = 33.8 + random() * 3;
    tree(x, 0.5, z, 1.56 + random() * 1.06, i % 5 ? 0x70914b : 0xca6738);
    puff(x, 0.9, z - 1, 1.98, 1.1, 1.7, 0x6e8637, i);
  }
  for (const x of [-35, -30, -25, 30, 32, 35]) tree(x, 0.5, 26 + random() * 3, 2.67, 0x55834a);
  for (const s of sides) {
    for (let i = 0; i < 21; i++) {
      const x = 8.5 + i * 0.75, z = 27 + s * (2.74 + random() * 0.57);
      puff(x, 0.81, z, 1.1, 0.57, 0.73, i % 2 ? 0x709141 : 0x8fa547);
      blossom(kit, x, 1.26, z, 0.27, i % 3 ? 0xffabb7 : 0xfff8d8);
    }
  }
}

export const xiangshanLake = {
  id: 'xiangshan_lake', name: '象山湖公园', district: '浦口区', icon: '🏞️', height: 23,
  badge: '老山南麓 · 花岸人家',
  aliases: ['象山湖', '江北象山湖', '浦口象山湖', '浦口区象山湖公园', '象山湖市民公园', '南京象山湖公园', '象山湖水库', '象山水库', '象山湖环湖栈道', '象山湖祈福长廊'],
  tags: ['江北新区', '老山', '不老村', '环湖栈道', '祈福长廊', '台地花园', '湖心观景台'],
  description: '老山南麓，象山湖西侧的不老村掩映在树林间。沿环湖栈道走上亲水平台，再去听祈福长廊里的木牌随风轻响。',
  tips: '从「临水望山」看圆形栈台和老山倒影。进「祈福长廊」读红绳下的心愿，再到「花岸人家」看水草花丛后的白墙黛瓦。',
  views: [
    ['山湖村落', [20, 52, 87], [0, 2, 2]],
    ['临水望山', [-3, 7.3, 28], [-11.2, 4.1, 6]],
    ['祈福长廊', [3.7, 2.95, 27.42], [16, 3, 26.66]],
    ['花岸人家', [-12.3, 2.72, -0.44], [-24.6, 2.76, -13.5]],
  ],
  create(ctx) {
    const root = model(kit => {
      ridge(kit);
      village(kit);
      reservoir(kit);
      viewingDeck(kit);
      pergola(kit);
      garden(kit);
    }, 0x94aa59);
    addLakeWater(root, shore, ctx);
    return root;
  },
};
