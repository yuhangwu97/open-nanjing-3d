import * as THREE from 'three';
import { instances } from '../../core/batches.js';
import { seededRandom } from '../../core/districts.js';
import { craft, inscription } from '../craft.js';

const sides = [-1, 1];
const stone = 0xc8bca5, edge = 0xeee5cf, reveal = 0x958b79, iron = 0x2b4944;
const gateZ = 5;
export const njustTour = {
  overview: { cam: [5, 10, 50], look: [0, 5.1, 6] },
  views: [
    { label: '二道门与校训', cam: [-9, 4.2, 26], look: [0, 5.2, gateZ] },
    { label: '水杉林下的二月兰', cam: [24, 1.65, 52], look: [20, 1.14, 41] },
    { label: '校名石与二号路', cam: [-6, 3.8, 62], look: [-13, 1.8, 49] },
    { label: '林荫大道鸟瞰', cam: [58, 77, 100], look: [0, 3, 15] },
  ],
  pins: [
    ['二道门', 0, 8.8, gateZ], ['二号路', 3, 0.35, 35],
    ['二月兰花海', 21, 0.7, 40], ['校名石', -14, 3.4, 49],
  ],
  blocks: [
    [-45, 45, -30, -12], [-11, 11, -13, -8], [-20, -8, 47, 51],
    ...sides.flatMap(s => [
      [s * 8.2 - 1, s * 8.2 + 1, 4, 6],
      [s * 32.5 - 19.5, s * 32.5 + 19.5, 4, 6],
    ]),
  ],
  walk: [0, 31],
  aim: 4.6,
};

function secondGate(group, { block, line, puff }) {
  const z = gateZ;
  // Recessed panels, stepped caps, and a broken-key border below the cornice.
  for (const s of sides) {
    for (const main of [true, false]) {
      const x = s * (main ? 8.2 : 13.8), h = main ? 8.6 : 6.1, w = main ? 1.86 : 1.54;
      block(x, h / 2, z, w, h, w, stone);
      for (const [y, width, height, c] of [
        [0.42, 0.45, 0.65, reveal], [0.91, 0.27, 0.33, edge], [1.16, 0.13, 0.15, reveal],
        [h - 1, 0.12, 0.12, reveal], [h - 0.8, 0.27, 0.24, edge],
        [h - 0.24, 0.38, 0.15, reveal], [h, 0.61, 0.31, edge], [h + 0.23, 0.26, 0.16, stone],
      ]) block(x, y, z, w + width, height, w + width, c);
      for (const face of sides) {
        const f = z + face * (w / 2 + 0.025);
        block(x, h / 2, f, w - 0.44, h - 2.9, 0.07, reveal);
        block(x, h / 2, f + face * 0.05, w - 0.64, h - 3.1, 0.08, 0xdaccb1);
        for (let y = 1.8; y < h - 1.6; y += 0.46)
          block(x, y, f + face * 0.1, w - 0.65, 0.025, 0.03, reveal);
        for (const dx of [-0.5, 0, 0.5])
          block(x + dx, h - 0.51, f, 0.26, 0.26, 0.13, reveal, Math.PI / 4);
      }
      if (!main) {
        block(x, h + 0.42, z, 0.64, 0.22, 0.64, iron);
        puff(x, h + 0.91, z, 0.51, 0.51, 0.51, 0xfff4ce);
      }
    }
    block(s * 11, 5.51, z, 4.1, 0.61, 1.35, stone);
    block(s * 11, 5.91, z, 4.4, 0.19, 1.62, edge);
    for (let i = 0; i <= 6; i++) {
      const x = s * (14.9 + i * 6);
      block(x, 1.45, z, 0.73, 2.7, 0.73, stone);
      block(x, 2.81, z, 0.89, 0.2, 0.89, edge);
      if (i === 6) break;
      block(x + s * 3, 0.58, z, 6, 0.78, 0.57, reveal);
      for (const y of [1.13, 2.29]) block(x + s * 3, y, z, 6, 0.09, 0.1, iron);
      for (let j = 1; j < 15; j++) block(x + s * j * 0.4, 1.7, z, 0.06, 1.52, 0.06, iron);
    }
    line([s * 7.31, 4.86, z], [s * 6.15, 6.17, z], 0.23, stone);
  }
  block(0, 6.97, z, 15.4, 1.78, 1.46, edge);
  for (const [y, d, c] of [[6.05, 1.64, reveal], [7.9, 1.68, reveal], [8.12, 1.97, edge]])
    block(0, y, z, 15.8, 0.19, d, c);
  for (let i = -20; i <= 20; i++) block(i * 0.35, 8, z, 0.19, 0.14, 1.81, stone);
  group.add(inscription('团结　献身　求是　创新', 14.2, 1.55, 0, 6.98, z + 0.75, '#ad2620'));
}

// The teaching block closes the view down the avenue. The distances between
// buildings, inscription stone and grove are shortened in both display modes.
function courtyard({ block }) {
  for (const s of sides) {
    for (const [cx, z, count, floors] of [[28, -16, 8, 3], [6, -13, 3, 4]]) {
      const x = cx * s, w = count * 4, h = floors * 3.8 + 1;
      block(x, h / 2, z - 6, w, h, 12, 0xbc8870);
      block(x, 0.63, z - 6, w, 1.16, 12.5, reveal);
      block(x, h, z - 6, w + 0.7, 0.38, 13, edge);
      block(x, h + 0.42, z - 6, w + 0.97, 0.55, 13.3, 0x465054);
      for (let j = 1; j < floors; j++) {
        block(x, j * 3.8 + 0.79, z, w, 0.18, 0.45, stone);
        block(x, j * 3.8 + 0.96, z, w, 0.11, 0.37, 0x8c5744);
      }
      for (let i = 0; i <= count; i++) {
        const u = x + 4 * i - w / 2;
        block(u, h * 0.5, z, 0.47, h, 0.58, 0xb47456);
        block(u, h - 0.42, z, 0.85, 0.35, 0.81, stone);
      }
      for (let i = 0; i < count; i++) {
        const u = x + 4 * (i + 0.5) - w / 2;
        for (let j = 0; j < floors; j++) {
          if (!j && Math.abs(u) < 8) {
            block(u, 2.85, z, 3.12, 3.6, 0.31, stone);
            block(u, 2.85, z + 0.2, 2.85, 3.45, 0.18, 0x553529);
            for (const side of sides) {
              block(u + side * 0.69, 2.72, z + 0.31, 1.18, 1.95, 0.12, 0x30505a);
              block(u + side * 0.69, 4.15, z + 0.31, 1.18, 0.49, 0.12, 0x30505a);
              block(u + side * 0.18, 2.38, z + 0.42, 0.07, 0.58, 0.07, 0xdcaa61);
            }
            continue;
          }
          const y = 2.86 + j * 3.8;
          block(u, y, z, 2.54, 2.49, 0.3, edge);
          block(u, y, z + 0.17, 2.29, 2.28, 0.1, 0x304952);
          for (const dx of [-0.39, 0.39]) block(u + dx, y, z + 0.24, 0.068, 2.3, 0.1, 0xabb9b1);
          block(u, y + 0.57, z + 0.24, 2.28, 0.08, 0.1, edge);
          block(u, y - 1.25, z + 0.16, 2.78, 0.18, 0.5, stone);
        }
      }
    }
  }
  for (let i = 0; i < 5; i++) block(0, 0.25 + 0.17 * i, -11 - i * 0.35, 21 - i * 0.6, 0.34, 4 - i * 0.7, stone);
  for (let i = -2; i <= 2; i++) {
    block(i * 4, 3.8, -10, 0.92, 5.73, 0.99, edge);
    for (const y of [1.33, 6.04]) block(i * 4, y, -10, 1.31, 0.36, 1.3, stone);
  }
  block(0, 6.62, -11.4, 19.6, 0.77, 4.1, stone);
  block(0, 7.12, -11.4, 20.1, 0.24, 4.4, edge);
}

// Four cupped petals share a centre. Reuse one vertex-coloured blossom
// throughout the ground cover instead of creating a mesh for every plant.
function flowers(group, blooms) {
  const points = [], colors = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    const point = (u, v, y) => [u * Math.cos(a) + v * Math.sin(a), y, v * Math.cos(a) - u * Math.sin(a)];
    const base = [0, 0, 0], l = point(-0.38, 0.67, 0.21), r = point(0.38, 0.67, 0.21);
    points.push(...base, ...l, ...r, ...l, ...point(0, 1, 0.35), ...r);
    colors.push(0.6, 0.28, 0.85);
    for (let j = 0; j < 5; j++) colors.push(1, 1, 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  instances(group, geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }), blooms);
}

function grove(group, { block, puff, line }) {
  const random = seededRandom(517);
  const trunks = [], blooms = [];
  const lilacs = [0xa787ec, 0xcaa1ff, 0x9374dd, 0xe3c7ff, 0xa893fa];
  for (const s of sides) {
    block(24 * s, 0.24, 37, 2.7, 0.09, 61, 0xd8c5a2);
    for (let i = 0; i < 8; i++) {
      for (const u of [12, 19.6, 28.7, 36, 43, 50]) {
        const x = s * u + random() * 1.5, z = 10.6 + i * 7.4 + random() * 2.4;
        if (s < 0 && u < 22 && z > 42 && z < 57) continue;
        const h = 13 + random() * 8;
        trunks.push({ x, y: h / 2, z, w: 0.31, h, d: 0.31, color: 0x77533a });
        // Narrow, feathery crowns above a long bare trunk. Stagger the
        // branches and leave openings for sunlight to reach the flowers.
        puff(x, h * 0.78, z, 1.78, h * 0.31, 1.78, 0x649345, i);
        for (let j = 0; j < 12; j++) {
          const a = j * 2.4 + i, t = j / 12;
          const y = h * (0.39 + 0.51 * t);
          const r = (2.64 - t * 1.75) * (0.73 + random() * 0.38);
          const dx = r * Math.cos(a), dz = r * Math.sin(a);
          line([x, y, z], [x + dx, y + 1.3, z + dz], 0.062, 0x634531);
          puff(x + dx * 0.76, y + 1.57, z + dz * 0.76, r * 0.94, 1.08 + random(), r * 0.6,
            [0x567d43, 0x769b40, 0x427955, 0x93af50][j % 4], -a);
        }
      }
    }
    for (let i = 0; i < 510; i++) {
      const u = i < 360 ? 10.7 + random() * 42 : 16 + random() * 16;
      const x = u * s, z = 9 + random() * 56;
      if (Math.abs(u - 24) < 2.42 || (s < 0 && u < 21 && Math.abs(z - 49) < 3)) continue;
      const r = 0.7 + random() * 1.35;
      puff(x, 0.29, z, r, 0.29, r * 0.83, i % 2 ? 0x68934c : 0x598043, i);
      puff(x, 0.42, z, r * 0.85, 0.19, r * 0.68, i % 3 ? 0x849d54 : 0x799951, i);
      for (let k = 0; k < 12; k++) {
        const a = k * 2.4, t = 0.32 + random() * 0.68, size = 0.09 + random() * 0.18;
        const bx = x + r * t * Math.cos(a), bz = z + r * t * Math.sin(a);
        const y = 0.67 - t * 0.17 + random() * 0.19;
        if (s > 0 && Math.abs(u - 24) < 7 && Math.abs(z - 45) < 12) {
          line([bx, 0.2, bz], [bx, y, bz], 0.015, 0x628438);
          puff(bx, y + 0.025, bz, 0.044, 0.042, 0.044, 0xffdf71);
        }
        blooms.push({
          x: bx, z: bz, y,
          w: size, h: size, d: size, angle: a, pitch: random() - 0.5, color: lilacs[(i + k) % 5],
        });
      }
    }
  }
  const bark = new THREE.MeshStandardMaterial();
  instances(group, new THREE.CylinderGeometry(0.32, 1, 1, 7), bark, trunks, true);
  flowers(group, blooms);
}

export function createNjust() {
  const group = new THREE.Group();
  craft(group, (parts) => {
    const { block, puff } = parts;
    block(0, 0, 18, 110, 0.4, 100, 0x739b55);
    block(0, 0.19, 28, 20, 0.12, 80, 0xd4c9ae);
    block(0, 0.24, 28, 13.6, 0.07, 80, 0x80817c);
    for (const s of sides) {
      block(s * 6.8, 0.33, 28, 0.29, 0.2, 80, stone);
      block(s * 6.29, 0.29, 28, 0.095, 0.025, 80, edge);
      for (let z = 13; z < 68; z += 12) {
        block(s * 8.2, 2.3, z, 0.12, 4.3, 0.12, iron);
        block(s * 8.2, 0.71, z, 0.28, 0.95, 0.28, iron);
        block(s * 8.2, 4.4, z, 0.66, 0.15, 0.65, iron);
        puff(s * 8.2, 4.77, z, 0.39, 0.43, 0.39, 0xfffada);
      }
    }
    secondGate(group, parts);
    courtyard(parts);
    grove(group, parts);
    block(-14, 0.49, 49, 12, 0.55, 3.2, stone);
    puff(-14, 1.73, 49, 6.2, 2.03, 1.67, 0x83634a);
    block(-14, 1.89, 50.1, 8.8, 1.64, 0.8, 0x926447);
    group.add(inscription('南京理工大学', 8.35, 1.45, -14, 1.95, 50.68, '#ffdc80'));
  });
  return group;
}
