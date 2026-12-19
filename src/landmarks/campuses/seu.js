import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { craft, inscription } from '../craft.js';
import { finish, grid, mesh } from '../zhongshan/architecture.js';
import { trees } from '../zhongshan/garden.js';

const stone = 0xc5b9a4, pale = 0xe5dac3, joint = 0x8e826e, glass = 0x29454c;
const copper = 0x458b7e, seam = 0x205952, wood = 0x834632;
const tau = Math.PI * 2;

// +Z faces the southern entrance. The long campus axis is shortened for the atlas.
export const seuTour = {
  overview: { cam: [-35, 35, 102], look: [0, 10, 10] },
  views: [
    { label: '大礼堂与涌泉池', cam: [0, 3.55, 58], look: [0, 12.5, 7] },
    { label: '爱奥尼柱廊与山花', cam: [-10, 8.1, 39], look: [0, 11, 18] },
    { label: '青铜穹顶与窗亭', cam: [32, 36, 26], look: [0, 23, -3] },
    { label: '四牌楼南门', cam: [3, 3.2, 79], look: [0, 4.9, 60] },
  ],
  pins: [
    ['青铜穹顶', 0, 33, -3],
    ['爱奥尼柱廊', -8.7, 13.9, 19.4],
    ['涌泉池', 0, 2.4, 43],
    ['四牌楼南门', 0, 8.8, 60],
  ],
  blocks: [
    [-18, 18, -20.5, 15.4], [-11.4, 11.4, 15.4, 23],
    [-40, -18, -12, 9], [18, 40, -12, 9], [-7, 7, 36, 50], [-4.1, 4.1, 50, 51.1],
    ...[-8.7, -3.5, 3.5, 8.7].map(x => [x - 0.85, x + 0.85, 59, 61]),
    [-55, -9, 59.5, 60.5], [9, 55, 59.5, 60.5],
  ],
  walk: [0, 33.5],
  aim: 13.5,
};

// Cast-metal roof panels rise from a circular drum to a glazed octagonal lantern.
function dome(group, { block, line }, band) {
  const radius = 17.2;
  band(0, 0.25, -3, 16, radius, stone);
  band(0, 15.8, -3, 0.55, 17.7, pale);
  band(0, 16.35, -3, 3.05, 16.8, stone);
  band(0, 19.4, -3, 0.6, 17.65, seam);
  band(0, 20, -3, 0.58, 17.8, copper);
  const at = (a, t) => {
    const r = radius * Math.cos(t * 1.285);
    return [r * Math.sin(a), 20.5 + 9.1 * Math.sin(t * 1.285), -3 + r * Math.cos(a)];
  };
  grid(group, 96, 16, (u, v) => at(u * tau, v), finish(copper));
  for (let i = 0; i < 32; i++) {
    const a = i * tau / 32;
    for (let j = 0; j < 12; j++) line(at(a, j / 12), at(a, (j + 1) / 12), 0.087, seam);
    for (const [r, w, h, c] of [[16.79, 2.03, 2.52, pale], [16.91, 1.65, 2.17, glass], [17, 0.1, 2.1, stone]])
      block(r * Math.sin(a), 17.82, r * Math.cos(a) - 3, w, h, 0.16, c, a);
    if (Math.cos(a) < 0 || Math.abs(Math.sin(a)) > 0.69) {
      for (const y of [3, 8.2, 13.1]) {
        block(17.2 * Math.sin(a), y, 17.2 * Math.cos(a) - 3, 1.9, 3.3, 0.28, pale, a);
        block(17.35 * Math.sin(a), y, 17.35 * Math.cos(a) - 3, 1.55, 3, 0.09, glass, a);
      }
    }
  }
  band(0, 29, -3, 0.45, 5.7, wood, 5.7, 8);
  band(0, 29.42, -3, 2.32, 5.32, glass, 5.32, 8);
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8;
    for (const offset of [-1.99, -0.7, 0.7]) {
      block(5 * Math.sin(a) + offset * Math.cos(a), 30.6,
        5 * Math.cos(a) - offset * Math.sin(a) - 3, 0.18, 2.4, 0.23, wood, a);
    }
  }
  band(0, 31.73, -3, 0.4, 5.94, wood, 5.94, 8);
  band(0, 32.12, -3, 1.65, 6.13, 0x466762, 0.43, 8);
  band(0, 33.75, -3, 0.32, 0.5, seam);
  line([0, 34, -3], [0, 38.25, -3], 0.067, 0x454b47);
}

function facade(group, { block, line, puff }, band) {
  // Recessed window frames with projecting lintels and stone sills.
  function windowBay(x, y, z, width, h, face = 1) {
    block(x, y, z, width + 0.43, h + 0.45, 0.23, joint);
    block(x, y, z + face * 0.14, width, h, 0.13, glass);
    for (const q of [-1, 0, 1]) {
      block(x + q * width / 4, y, z + face * 0.22, 0.057, h, 0.085, stone);
      block(x, y + q * h / 4, z + face * 0.22, width, 0.053, 0.085, stone);
    }
    for (const dy of [-1, 1])
      block(x, y + dy * (h / 2 + 0.22), z + face * 0.15, width + 0.68, 0.21, 0.53, pale);
  }
  for (const s of [-1, 1]) {
    const x = s * 27.5;
    block(x, 7, -1.5, 25, 13.6, 21, stone);
    for (const y of [0.83, 5.08, 9.29, 13.71])
      block(x, y, -1.5, 25.58, 0.34, 21.7, y < 1 ? joint : pale);
    block(x, 14.08, -1.5, 24.82, 0.52, 20.92, 0x676862);
    for (let i = 0; i < 6; i++) {
      const u = s * (17.7 + i * 3.94);
      for (const y of [3.03, 7.26, 11.46]) {
        windowBay(u, y, 9, 2.07, 2.7);
        windowBay(u, y, -12, 2.07, 2.7, -1);
      }
      block(u + s * 1.96, 7, 9.16, 0.58, 13.4, 0.62, 0xd7cbb7);
    }
    for (const y of [3.04, 7.24, 11.5]) {
      for (const z of [-9, -4, 1, 6]) {
        block(s * 40.03, y, z, 0.12, 2.7, 2.2, glass);
        block(s * 40.12, y, z, 0.16, 2.7, 0.09, pale);
        block(s * 40.12, y, z, 0.16, 0.1, 2.2, pale);
      }
    }
  }
  // The elevated Ionic portico stands above a sheltered, street-level entrance.
  block(0, 8.05, 10, 34, 15.85, 10, stone);
  for (const y of [0.84, 5.16, 15.91]) block(0, y, 10, 34.65, 0.36, 10.75, pale);
  for (const s of [-1, 1]) {
    for (const x of [12, 15.4]) {
      windowBay(s * x, 2.85, 15.1, 1.52, 2.28);
      windowBay(s * x, 10.6, 15.1, 1.82, 6.17);
    }
    block(s * 8.26, 2.51, 17.51, 4.62, 4.6, 5.49, joint);
    for (let j = 0; j < 8; j++)
      block(s * 8.26, 0.48 + j * 0.582, 17.53, 4.73, 0.552, 5.6, j % 2 ? 0xb6a48a : stone);
    for (const y of [1.65, 4.3, 14.8]) block(s * 8.26, y, 17.55, 4.88, 0.18, 5.77, pale);
    block(s * 8.3, 3.4, 20.47, 0.26, 0.67, 0.22, 0x393e3c);
    puff(s * 8.3, 3.54, 20.62, 0.15, 0.24, 0.14, 0xfde4a7);
  }
  for (const x of [-5.78, 0, 5.78]) {
    for (const y of [8.08, 13.1]) windowBay(x, y, 15.15, 2.09, y < 10 ? 2.97 : 2.13);
  }
  for (const x of [-3.66, 0, 3.66]) {
    block(x, 2.57, 15.32, 2.71, 3.74, 0.28, 0x534938);
    for (const sign of [-1, 1])
      block(x + sign * 0.59, 2.99, 15.49, 1.02, 2.41, 0.09, glass);
  }
  for (let j = 0; j < 5; j++)
    block(0, 0.31 + j * 0.115, 18.8, 11.81, 0.19, 8.3 - j * 0.84, pale);
  block(0, 5.06, 17.4, 21.42, 0.65, 6.36, pale);
  for (const x of [-8.67, -2.89, 2.89, 8.67]) {
    block(x, 5.52, 19.42, 1.8, 0.28, 1.8, pale);
    band(x, 5.64, 19.42, 0.31, 0.87, pale, 0.73);
    band(x, 5.91, 19.42, 8.45, 0.7, 0xdaceba, 0.57);
    band(x, 14.3, 19.42, 0.33, 0.62, pale, 0.86);
    block(x, 14.82, 19.42, 1.83, 0.46, 1.68, pale);
    // Twin scrolls on the capitals, winding toward recessed eyes.
    for (const s of [-1, 1]) {
      function curl(t) {
        const a = t * Math.PI * 3, r = 0.35 - t * 0.29;
        return [x + s * (0.66 + r * Math.sin(a)), 14.69 + r * Math.cos(a), 20.32];
      }
      for (let i = 0; i < 18; i++) line(curl(i / 18), curl((i + 1) / 18), 0.041, joint);
    }
  }
  for (const [y, w, h, c] of [[15.13, 21, 0.29, pale], [15.89, 20.62, 1.26, stone], [16.69, 21.69, 0.41, pale]])
    block(0, y, 17.65, w, h, 6.31, c);
  const pediment = new THREE.Shape();
  pediment.moveTo(-11, 16.84);
  pediment.lineTo(0, 20.04);
  pediment.lineTo(11, 16.84);
  pediment.closePath();
  mesh(group, new THREE.ExtrudeGeometry(pediment, { depth: 6.6, bevelEnabled: false }), finish(stone), 0, 0, 14.1);
  for (const s of [-1, 1]) {
    const roof = new THREE.BoxGeometry(11.83, 0.19, 7.03);
    roof.rotateZ(-s * Math.atan2(3.26, 11.29));
    mesh(group, roof, finish(0x65736d), s * 5.65, 18.63, 17.37);
    for (const [dy, r, c] of [[0, 0.26, pale], [-0.37, 0.09, joint], [0.34, 0.109, seam]])
      line([0, 20.04 + dy, 20.91], [s * 11.29, 16.78 + dy, 20.91], r, c);
  }
  for (let i = -24; i <= 24; i++) block(i * 0.43, 16.41, 20.83, 0.22, 0.23, 0.27, pale);
}

// Four fluted square piers, individual black plaques and red lanterns, after the south gate.
function gate(group, { block, puff, line }) {
  const ochre = 0xd5bf93;
  for (const x of [-8.7, -3.5, 3.5, 8.7]) {
    block(x, 3.34, 60, 1.35, 6.3, 1.66, ochre);
    for (const y of [0.56, 1.08, 6.22]) block(x, y, 60, 1.71, y < 1 ? 0.68 : 0.19, 1.97, pale);
    for (const sign of [-1, 1])
      for (let k = -2; k <= 2; k++) block(x + k * 0.21, 3.64, 60 + sign * 0.85, 0.12, 4.96, 0.09, pale);
  }
  block(0, 7.11, 60, 19.31, 1.77, 2.06, ochre);
  block(0, 8.07, 60, 19.83, 0.36, 2.39, pale);
  block(0, 8.43, 60, 18.82, 0.48, 1.91, ochre);
  block(0, 8.75, 60, 12.4, 0.3, 1.86, ochre);
  const letters = [...'东南大学'];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 3.49;
    group.add(inscription(letters[i], 1.23, 1.34, x, 7.13, 61.043, '#f1cd72', '#182b29'));
    const u = [-6.1, -1.58, 1.58, 6.1][i];
    line([u, 6.3, 60], [u, 4.22, 60], 0.036, 0xd99c3f);
    puff(u, 5.16, 60, 0.69, 0.55, 0.63, 0xb92c1d);
    for (const y of [4.66, 5.66]) block(u, y, 60, 0.41, 0.112, 0.41, 0xf4b94f);
  }
  for (const s of [-1, 1]) {
    block(32 * s, 1.57, 60, 45.7, 2.72, 0.58, ochre);
    block(32 * s, 3, 60, 45.7, 0.19, 0.81, pale);
    for (let i = 0; i < 11; i++) {
      const u = s * (11.7 + 4.25 * i);
      block(u, 1.86, 60, 0.88, 3.32, 0.86, pale);
      block(u, 3.54, 60, 1.03, 0.18, 1.03, stone);
    }
  }
}

function plaza({ block, line, ring, puff }, band) {
  block(0, 0.09, 18, 110, 0.18, 100, 0x83915e);
  block(0, 0.18, 38, 25.5, 0.092, 60, 0xb8afa1);
  block(0, 0.18, 17, 89, 0.11, 12.6, 0xbfb5a2);
  for (const s of [-1, 1]) {
    block(12.84 * s, 0.21, 45.75, 0.24, 0.18, 44, pale);
    for (let j = 0; j < 6; j++) {
      const u = s * (2.08 + j * 1.88);
      block(u, 0.232, 42, 0.044, 0.016, 51, 0x9a9287);
    }
    for (let j = 0; j < 2; j++) {
      const z = 29 + 19 * j;
      block(s * 29, 0.205, z, 27.6, 0.08, 9.6, 0x729058);
      block(s * 29, 0.235, z, 24.4, 0.065, 6.9, 0x89a45f);
    }
    block(s * 31, 0.197, 38.5, 36, 0.086, 3.7, 0xc3b9a5);
    for (let j = 0; j < 25; j++) {
      const x = s * (13 + j * 0.93);
      puff(x, 0.71, 24, 0.91, 0.7, 1.39, j % 2 ? 0x35643d : 0x48723a);
      for (let k = 0; k < 3; k++)
        puff(x + s * k * 0.19, 1.1 - 0.19 * k, 24.52 + 0.18 * k, 0.25, 0.24, 0.22,
          j % 5 ? 0xd64d4a : 0xf88d70);
    }
  }
  for (let j = 0; j < 23; j++) block(0, 0.235, 22.8 + j * 2, 25.4, 0.012, 0.04, 0x999383);
  // Centennial fountain. Low stepped granite rim, water surface and a shallow bronze bowl.
  band(0, 0.24, 43, 0.17, 7.8, pale);
  band(0, 0.41, 43, 0.34, 7.28, joint);
  band(0, 0.74, 43, 0.13, 7.34, pale);
  band(0, 0.86, 43, 0.032, 6.91, 0x549398);
  for (const r of [1.36, 1.95, 3.5, 5.4]) ring(0, 0.9, 43, r, r, 0.024, 0x95c4b6, 40);
  band(0, 0.89, 43, 0.87, 0.72, 0x545740, 0.43);
  band(0, 1.75, 43, 0.76, 0.44, 0x746d45, 3.11);
  band(0, 2.5, 43, 0.11, 3.12, 0xb9975e);
  band(0, 2.61, 43, 0.025, 3.02, 0x8ac0bf);
  const iron = 0x33423b;
  for (let i = -2; i <= 2; i++) {
    const x = i * 2;
    block(x, 0.82, 51, 0.089, 1.25, 0.089, iron);
    puff(x, 1.51, 51, 0.105, 0.14, 0.105, iron);
    if (i === 2) break;
    for (const y of [0.41, 1.28]) {
      block(x + 1, y, 51, 2, 0.055, 0.055, iron);
      line([x, y, 51], [x + 2, 1.69 - y, 51], 0.018, iron);
    }
  }
}

export function createSeu() {
  const group = new THREE.Group();
  const rounds = new Map();
  // Group identical finishes into a handful of draw calls, including the column mouldings.
  function band(x, y, z, h, bottom, color, top = bottom, sides = 48) {
    if (!rounds.has(color)) rounds.set(color, []);
    const cylinder = new THREE.CylinderGeometry(top, bottom, h, sides, 1, false, -Math.PI / sides);
    rounds.get(color).push(cylinder.translate(x, y + h / 2, z));
  }
  craft(group, (parts) => {
    dome(group, parts, band);
    facade(group, parts, band);
    gate(group, parts);
    plaza(parts, band);
  });
  for (const [color, shapes] of rounds) mesh(group, mergeGeometries(shapes), finish(color));
  trees(group, () => 0.19, (plant, random) => {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 5; j++)
        plant(s * 16, 28 + j * 7.3, 11 + random() * 3.5, j === 2 ? 'gold' : 'canopy');
      for (let j = 0; j < 9; j++) plant(s * 46, -21 + j * 9.5, 12 + random() * 4);
      for (let j = 0; j < 5; j++) plant(s * (5 + j * 9), -24, 14.5 + random() * 4);
      for (const x of [23, 33, 42]) plant(s * x, 55, 11 + random() * 3);
    }
  });
  group.name = '四牌楼大礼堂';
  return group;
}
