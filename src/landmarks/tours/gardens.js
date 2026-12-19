import { inscription } from '../craft.js';
import { arcade, finish } from '../zhongshan/architecture.js';
import { garden } from './gardens-kit.js';

const stone = 0xc4b99f, ivory = 0xf6efdc, tile = 0x3b4649;
const greens = [0x466942, 0x73984e, 0x275d49, 0x5f843d];

// A winding border of trees frames the more open sightlines in the foreground.
function grove({ tree }, positions) {
  positions.forEach(([x, z, h, tint], i) => tree(x, z, h || 9 + i % 4, tint ?? greens[i % greens.length]));
}

function lotus({ puff, line }, x, z, size = 1) {
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const u = size * Math.cos(a), v = size * Math.sin(a);
    puff(x + u * 1.3, 0.62, z + v * 1.3, 0.96 * size, 0.09, 0.8 * size, i % 2 ? 0x75af55 : 0x4e9455, a);
    line([x, 0.72, z], [x + u * 0.82, 0.72 + size * 0.65, z + v * 0.82], size * 0.18, i % 2 ? 0xfa91a7 : 0xffc6be);
  }
  puff(x, 0.72 + size * 0.47, z, size * 0.55, size * 0.43, size * 0.55, 0xffce46);
}

function rockery({ puff }, x, z, h) {
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    const radius = h * (1 - i / 10);
    const size = h * (0.23 + (i % 3) * 0.05);
    puff(x + Math.cos(a) * radius * 0.68, h * i / 14, z + Math.sin(a) * radius * 0.49,
      size, size * 1.39, size * 0.84, [0x777b77, 0x9c9d8d, 0xb1ad9a][i % 3], a);
  }
  puff(x + h * 0.17, h * 0.8, z, h * 0.19, h * 0.24, h * 0.25, 0x4b7046, x);
}

// Perforations go through the limestone, preserving the silhouettes in side views.
function lakeStone({ surface, puff }, x, z) {
  for (const [dx, y, width, h, lean] of [[0, 2.4, 1.4, 2, -0.48], [-0.7, 5.2, 1.15, 1.62, 0.35]]) {
    surface(0xa9a995, 24, 8, (u, v) => {
      const a = u * 2 * Math.PI, b = v * 2 * Math.PI;
      const thickness = 0.58 + Math.sin(a * 3) * 0.13 + Math.cos(a * 5) * 0.09;
      return [
        x + dx + Math.sin(a) * (width + thickness * Math.cos(b)) + lean * Math.cos(a),
        y + Math.cos(a) * (h + thickness * Math.cos(b)),
        z + thickness * Math.sin(b) + Math.sin(a * 2) * 0.23,
      ];
    });
  }
  puff(x - 1.3, 7, z, 1.72, 1.45, 0.94, 0x969789);
  puff(x + 1, 0.8, z + 0.15, 2.15, 0.88, 1.25, 0x838375);
}

function zhanyuan(g) {
  const { block, tree, hall, pool, roof, pavilion } = g;
  // Jingmiao Hall separates the wide northern pond from the gourd-shaped one.
  pool(-2, -16, 22, 12);
  pool(0, 11, 17, 7);
  pool(1, 20, 8.5, 6, 0.535);
  hall(0, 0.33, 0, 23, 10, '静妙堂', 1, 0x5f3c2c);
  block(0, 0.69, 6.4, 13, 0.76, 2.6, stone);
  for (const [x, z, h] of [[-16,-28,10], [-6,-30,13], [9,-28,9], [-23,-6,11], [-24,7,8],
    [-15,24,11], [-6,28,9], [5,30,7], [15,24,8]]) rockery(g, x, z, h);
  block(-25, 1.33, 14, 10, 2.3, 10, stone);
  pavilion(-25, 2.45, 14, 5.7);
  // Covered east walk and repeated openings in its whitewashed outer wall.
  block(28, 2.26, -1, 0.7, 4.4, 59, ivory);
  block(25.9, 0.45, -1, 5.3, 0.54, 59, stone);
  for (let i = -5; i <= 5; i++) {
    block(23.65, 2.36, -1 + i * 5.7, 0.35, 4.3, 0.35, 0x52362b);
    block(27.6, 2.65, -1 + i * 5.7, 0.18, 1.7, 1.7, 0x465141);
  }
  block(25.8, 4.55, -1, 6.6, 0.51, 60, tile);
  block(25.8, 5.01, -1, 4.3, 0.53, 60, tile);
  block(25.8, 5.48, -1, 1.5, 0.54, 60, tile);
  roof(25.8, 5.58, 15, 10, 9, 2.4);
  tree(-16, 6, 10, 0xa45129);
  tree(17, -4, 13, 0x628344);
  lakeStone(g, 13.4, 10);
  for (const x of [-19, 18]) block(x, 0.3, 15, 2.3, 0.2, 24, stone);
  grove(g, [[-30,-26], [-33,-16], [-32,-3], [-34,8], [-31,25], [0,-34], [20,-31], [34,-25], [34,-10], [34,4], [34,19], [24,31]]);
  lotus(g, -8, 12);
}

function bailuzhou(g) {
  const { group, block, line, puff, hall, pavilion, pool } = g;
  pool(0, 1, 34, 33);
  // Masonry arches extend all the way through the bridge. The balustrade follows the steps.
  const bridge = arcade(group, 44, 5.8, 4.8, [[-14.5, 3.6, 0.8], [0, 4.5, 1.07], [14.5, 3.6, 0.8]], finish(0xc4b9a7, 'stone'));
  bridge.position.set(0, 0.29, 4.6);
  const deck = (i) => Math.abs(i) <= 16 ? 7.6 - 1.3 * (i / 16) ** 2 : 0.4 + (26 - Math.abs(i)) * 0.59;
  for (let i = -26; i <= 26; i++) {
    const x = i * 1.33, y = deck(i);
    const floor = Math.abs(i) < 17 ? 6 : 0.23;
    block(x, floor + (y - floor) / 2, 7, 1.34, Math.max(0.1, y - floor), 5.1, 0xe5dac1);
    if (i % 2) continue;
    for (const z of [4.57, 9.43]) {
      block(x, y + 0.68, z, 0.35, 1.6, 0.35, ivory);
      puff(x, y + 1.56, z, 0.28, 0.28, 0.28, ivory);
      if (i > -26) {
        line([x - 2.66, deck(i - 2) + 1.18, z], [x, y + 1.18, z], 0.11, ivory);
        line([x - 2.66, deck(i - 2) + 0.62, z], [x, y + 0.62, z], 0.09, ivory);
      }
    }
  }
  block(3, 0.59, -21, 29, 1.1, 16, 0x839867);
  hall(3, 1.05, -19, 17, 9, '春在阁', 2);
  block(-23, 0.63, -12, 10, 1, 10, stone);
  pavilion(-23, 1.1, -12, 6);
  grove(g, [[-31,-19], [-25,-28], [-13,-32], [0,-34], [15,-31], [23,-24], [30,-15], [34,-3], [-33,0], [-33,17], [30,19]]);
  for (const [x, z, size] of [[-14,16,1.7], [-8,22,2], [16,15,2], [11,21,1.2], [2,28,1.3], [-20,-2,1.2]])
    lotus(g, x, z, size);
  // Long-legged egret lanterns at the eastern end of the bridge.
  for (const [x, z, h] of [[9, 17, 4.1], [13, 20, 3.3]]) {
    for (const dx of [-0.4, 0.4]) line([x + dx, 0.52, z], [x + dx, h, z], 0.07, 0x4b4238);
    puff(x, h, z, 1.9, 0.86, 0.86, ivory);
    line([x - 1.1, h, z], [x - 1.9, h + 1, z], 0.18, ivory);
    line([x - 1.9, h + 1, z], [x - 1.65, h + 2.6, z], 0.18, ivory);
    puff(x - 1.85, h + 2.6, z, 0.53, 0.34, 0.32, ivory);
    puff(x - 2, h + 2.66, z + 0.29, 0.07, 0.07, 0.07, tile);
    line([x - 2.26, h + 2.6, z], [x - 3.5, h + 2.45, z], 0.11, 0xec9918);
  }
}

function yuyuan(g) {
  const { block, line, tree, hall, pool, surface } = g;
  pool(5, -1, 23, 14);
  hall(7, 0.29, -21, 22, 10, '铭泽堂', 1, 0x49332b);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const h = 8.7 + 1.4 * j;
      block(7 + s * 11, h / 2, -21, 0.7, h, 10 - j * 3, ivory);
      block(7 + s * 11, h, -21, 0.87, 0.33, 10.5 - j * 3, tile);
    }
  }
  for (const [x, z, h] of [[-17,-13,7], [-24,-4,8], [26,-11,9], [29,1,7]]) rockery(g, x, z, h);
  // A true round opening in the garden wall frames the plum blossom and the pond.
  const r = 3.7, cy = 3.44;
  for (const side of [-1, 1]) {
    block(side * 16, 4, 19, 32 - 2 * r, 7.8, 0.74, ivory);
    surface(ivory, 32, 1, (u, v) => {
      const a = u * Math.PI;
      return [r * Math.cos(a), (cy + side * r * Math.sin(a)) * (1 - v) + (4 + side * 3.9) * v, 19.37];
    });
    for (let i = 0; i < 32; i++) {
      const at = (j) => [r * Math.cos(j * Math.PI / 32), cy + side * r * Math.sin(j * Math.PI / 32), 19.39];
      line(at(i), at(i + 1), 0.24, tile);
    }
    for (const x of [11 * side, 22 * side]) {
      block(x, 4, 19.4, 4.3, 3.6, 0.24, tile);
      for (let i = -2; i <= 2; i++) {
        block(x + i * 0.68, 4, 19.57, 0.1, 3.6, 0.1, stone);
        block(x, 4 + i * 0.57, 19.57, 4.3, 0.1, 0.1, stone);
      }
    }
  }
  block(0, 8, 19, 57, 0.54, 1.3, tile);
  block(0, 0.32, 25, 6.4, 0.18, 25.5, stone);
  tree(-5.8, 11, 8.6, 0xe78b99);
  tree(10, 12, 8, 0xf4b5af);
  grove(g, [[-32,-29],[-22,-27],[-9,-31],[18,-31],[27,-27],[34,-15],[34,3],[33,15],[-30,9],[-34,-9],[20,25,10,0xf2a9b6],[-21,26,7,0xe998a6]]);
  lotus(g, -1, 6);
  lotus(g, 15, 2);
}

function yihe(g) {
  const { group, block, puff, line, roof } = g;
  block(0, 0.29, 0, 19, 0.11, 79, stone);
  block(0, 0.33, 0, 10, 0.12, 79, 0x656e70);
  for (let z = -36; z < 39; z += 5) block(0, 0.41, z, 0.15, 0.06, 2.5, 0xe2c67b);
  for (const s of [-1, 1]) {
    for (let row = -1; row <= 1; row++) {
      const z = row * 25;
      const x = 24 * s;
      const terracotta = (row === 0) === (s > 0);
      const wall = terracotta ? 0xe1bd85 : 0xf0daaa;
      const h = terracotta ? 11.2 : 9.3;
      block(x, h / 2 + 0.3, z, 16, h, 15, wall);
      roof(x, h + 0.3, z, 18.3, 17, 4.2, terracotta ? 0xb0563b : tile, 0);
      block(x + 5 * s, h + 2.5, z + 3, 1.6, 5.9, 1.8, 0x995e43);
      block(x + 5 * s, h + 5.42, z + 3, 1.87, 0.36, 2, tile);
      for (let i = -1; i <= 1; i++) {
        for (const y of [h * 0.3, h * 0.77]) {
          block(x + i * 5, y, z + 7.54, 2.35, 2.6, 0.15, 0x3a4d54);
          block(x + i * 5, y, z + 7.7, 0.12, 2.6, 0.16, ivory);
          block(x + i * 5, y + 0.6, z + 7.7, 2.4, 0.12, 0.16, ivory);
          block(x + i * 5, y - 1.35, z + 7.7, 2.86, 0.22, 0.48, ivory);
          block(s * 15.95, y, z + i * 5, 0.22, 2.64, 2.5, 0x31444c);
          block(s * 15.79, y, z + i * 5, 0.14, 2.64, 0.12, ivory);
          block(s * 15.79, y + 0.6, z + i * 5, 0.14, 0.14, 2.54, ivory);
          block(s * 15.77, y - 1.38, z + i * 5, 0.44, 0.23, 2.94, ivory);
        }
      }
      // Projecting balconies, shallow porches and the warm boundary walls.
      block(14.5 * s, h * 0.53, z, 3.6, 0.4, 8.4, ivory);
      block(13 * s, h * 0.53 + 1.48, z, 0.28, 0.23, 8.3, ivory);
      for (let i = -5; i <= 5; i++)
        block(13 * s, h * 0.53 + 0.79, z + i * 0.8, 0.16, 1.38, 0.16, tile);
      for (const q of [-1, 1]) {
        block(13 * s, h * 0.27, z + q * 3.8, 0.54, h * 0.54, 0.54, ivory);
        block(9.4 * s, 1.78, z + q * 7.38, 0.61, 3.1, 10.25, 0xe6b859);
        block(9.4 * s, 3.38, z + q * 7.38, 0.89, 0.16, 10.25, 0x736553);
        block(9.4 * s, 2.02, z + q * 2.3, 1.04, 3.7, 1.1, 0xe9c97b);
        block(9.4 * s, 3.97, z + q * 2.3, 1.3, 0.31, 1.35, tile);
      }
      for (let j = -6; j <= 6; j++) block(9.4 * s, 1.72, z + j * 0.28, 0.09, 2.7, 0.1, tile);
      block(9.4 * s, 2.85, z, 0.13, 0.12, 4.5, tile);
      block(9.4 * s, 0.72, z, 0.13, 0.12, 4.5, tile);
    }
    for (let i = -3; i <= 3; i++) {
      const z = 9.5 * i + 4 * s;
      const x = 6.2 * s;
      block(x, 3.5, z, 0.77, 6.6, 0.76, 0x776852);
      for (const q of [-1, 1]) {
        const tx = x - s * (2 + 1.83 * q);
        line([x, 5.3, z], [tx, 11.2, z + 2.4 * q], 0.22, 0x635140);
        puff(tx, 12.6 + q, z + 2.4 * q, 4.7, 3.5, 4.4, [0x949d43, 0xd69d3b, 0x668743][(i + 3) % 3], i);
      }
    }
  }
  block(-4.88, 2.51, 17, 0.17, 4.75, 0.16, 0x283e39);
  block(-4.88, 4.7, 17, 3.6, 1.1, 0.13, 0x1c5147);
  group.add(inscription('颐和路', 3.5, 1, -4.88, 4.7, 17.08, '#fffceb', '#1c5147'));
}

function qingliang(g) {
  const { group, hall, block, tree, surface, puff } = g;
  const height = (z) => 0.28 + 0.32 * Math.max(0, Math.min(37.5, 19.5 - z));
  surface(0x809449, 1, 32, (u, v) => {
    const z = (v - 0.5) * 78;
    return [(0.5 - u) * 78, height(z), z];
  });
  block(0, 6.2, -28.5, 78, 12, 21, 0x758749);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 16; j++) {
      const z = 18 - j * 2.25;
      block(38.8 * s, height(z) / 2, z, 0.4, height(z), 2.26, 0x758749);
    }
  }
  hall(0, 12.25, -26, 17, 9, '扫叶楼', 2, 0x4c3025);
  for (let i = 0; i < 50; i++) {
    const z = 19.5 - i * 0.75;
    block(0, height(z) + 0.03, z, 5.9, 0.41, 0.78, i % 2 ? stone : 0xb6a88c);
    for (const s of [-1, 1]) {
      block(s * 3.28, height(z) + 0.16, z, 0.68, 0.58, 0.8, 0xb2a895);
      if (i % 5 === 0) block(s * 3.28, height(z) + 0.75, z, 0.55, 1.79, 0.61, stone);
    }
    if (i % 3 === 0) puff(Math.sin(i * 9) * 2.64, height(z) + 0.26, z, 0.26, 0.04, 0.14, 0xf1bd42, i);
  }
  block(0, 0.39, 29.5, 13, 0.19, 19, stone);
  const gate = arcade(group, 20, 6.7, 1.45, [[-6.6, 1.91, 2.06], [0, 2.8, 2.32], [6.6, 1.91, 2.06]], finish(ivory, 'stone'));
  gate.position.set(0, 0.3, 25.25);
  block(0, 7.03, 26, 21, 0.47, 2.2, tile);
  block(0, 7.65, 26, 9.4, 1.37, 1.56, ivory);
  block(0, 8.37, 26, 10.2, 0.42, 2.2, tile);
  group.add(inscription('清凉山', 4.65, 1.37, 0, 6.36, 26.76, '#263632', '#f7f1dc'));
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      for (let i = -3; i <= 3; i++) {
        const z = 9.2 * i + (j % 2 ? 3.2 : -1.5);
        const x = (9 + 7.2 * j) * s;
        if ((i === -3 || i === 3) && j === 0) continue;
        const hue = [0xcb9236, 0xe8b42e, 0xdda932, 0xf2ce42, 0xdcc730, 0x80934a][(i * 7 + 21 + 5 * j) % 6];
        tree(x, z, 8.7 + Math.sin(x + z) * 2, hue, height(z) - 0.14);
      }
    }
  }
}

function mochou(g) {
  const { block, line, puff, hall, pool, pavilion } = g;
  pool(2, 4, 34, 29);
  hall(-7, 0.38, -22, 19, 11, '胜棋楼', 2);
  block(-7, 0.8, -14.5, 24, 0.64, 3.4, stone);
  // Two bends take the timber walkway past the lotus beds to the island.
  for (const [x, z, w, d] of [[2,-5,3,17], [11,2,18,3], [18.5,8,3,12]]) {
    block(x, 1.39, z, w, 0.51, d, 0x996b46);
    for (const s of [-1, 1]) {
      if (w > d) block(x, 2.82, z + s * 1.33, w - 2.2, 0.17, 0.2, 0x72372c);
      else block(x + s * 1.33, 2.82, z, 0.2, 0.17, d - 1.6, 0x72372c);
    }
    for (let j = -3; j <= 3; j++) {
      const dx = w > d ? w * j / 7 : 0;
      const dz = w > d ? 0 : d * j / 7;
      for (const s of [-1, 1]) {
        const px = x + dx + (w > d ? 0 : s * 1.33);
        const pz = z + dz + (w > d ? s * 1.33 : 0);
        block(px, 1.5, pz, 0.21, 2.64, 0.21, 0x783e2d);
      }
    }
  }
  block(18.5, 0.92, 17, 10.1, 1.43, 10.1, stone);
  pavilion(18.5, 1.62, 17, 6.15);
  for (let i = 0; i < 10; i++) lotus(g, -17 + 4.4 * Math.cos(i * 2.2), 2.9 * i - 4, 0.8 + i % 2 * 0.32);
  for (const [x, z] of [[-31,10],[32,1],[-26,-11],[24,-19]]) {
    line([x, 0.3, z], [x + 1, 8, z], 0.33, 0x6c573e);
    for (let j = 0; j < 16; j++) {
      const a = j * Math.PI / 8;
      const u = x + 4 * Math.cos(a), v = z + 4 * Math.sin(a);
      puff(u, 8.43, v, 2.3, 1.5, 2.1, 0x78ad50, j);
      line([u, 8.35, v], [u + 0.42, 2.6 + j % 3, v], 0.12, 0x8aae52);
    }
    puff(x, 8.7, z, 4.7, 2.4, 4.1, 0x689940);
  }
  for (let i = 0; i < 8; i++) {
    g.tree(-31 + i * 8.5, -32 + Math.cos(i), 7 + i % 3, i % 2 ? 0xf1b2b3 : 0xe6818d);
  }
  grove(g, [[-32,-24],[-34,0],[-32,22],[-22,29,8,0xefadb3],[30,-9],[33,13],[30,26,7,0xe3949b]]);
}

function theatre({ group, block, puff, line, surface, tree }) {
  const tau = 2 * Math.PI;
  const water = 0x5eaaab;
  const radius = 35.1;
  const centre = -2.8;
  surface(0xddceb6, 80, 1, (u, v) =>
    [radius * v * Math.cos(u * tau), 2.92, centre + radius * v * Math.sin(u * tau)]);
  surface(0x455b61, 80, 1, (u, v) =>
    [(32 + v * 3) * Math.cos(u * tau), 0.24 + 2.68 * v, centre + (32 + v * 3) * Math.sin(u * tau)]);
  for (let i = 0; i < 10; i++) {
    const height = 2.89 - 0.26 * i;
    block(0, height / 2, 30.4 + i * 0.94, 25 + i * 0.81, height, 0.99, stone);
  }
  for (const side of [-1, 1]) {
    block(side * 25, 0.29, 31, 12, 0.3, 13, water);
    for (let i = -3; i <= 3; i++) tree(36 * side, i * 10, 5.7 + i % 2, 0x56815a);
  }

  // The four shells flare out at the eaves. The darker glazed ribbon cuts
  // diagonally across each titanium shell and rises towards the plaza.
  function drop(x, z, rx, rz, height, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const point = (u, k, y) => {
      const a = tau * u;
      const dx = rx * k * Math.cos(a) * (1 - 0.18 * Math.sin(a));
      const dz = rz * k * Math.sin(a);
      return [x + dx * c + dz * s, y, z - dx * s + dz * c];
    };
    const eaves = (u) => 2.92 + height * (0.9 - 0.11 * Math.sin(u * tau));
    const ribbon = (u, v) => {
      const t = 0.45 + 0.21 * Math.sin(u * tau + 1.2) + v * 0.26;
      return point(u, 0.79 + 0.21 * t, 2.92 + (eaves(u) - 2.92) * t);
    };
    const outer = (u, v) => point(u, 0.785 + v * 0.21, 2.92 + (eaves(u) - 2.92) * v);
    surface((u, v) => v < 0.25 ? 0x51616b : 0xc4ae92, 64, 5, (u, v) => outer(1 - u, v));
    surface(0x638a97, 64, 2, (u, v) => ribbon(1 - u, v));
    for (let i = 0; i < 64; i++) {
      const u = i / 64, next = (i + 1) / 64;
      line(ribbon(u, 0), ribbon(u, 1), 0.048, 0xc6d3d6);
      line(ribbon(u, 1), ribbon(next, 1), 0.095, 0xefdeae);
      line(outer(u, 0), outer(u, 0.22), 0.071, 0xe2e0cb);
      const cap = (t, v) => point(t, 1 - v, eaves(t) * (1 - v) + (3.06 + height) * v + Math.sin(v * Math.PI) * 0.86);
      const metal = [0xd5b992, 0xdcc3a2, 0xdbc09c, 0xc9b398][Math.floor(i / 2) % 4];
      surface(metal, 1, 5, (t, v) => cap((i + 1 - t) / 64, v));
      line(cap(u, 0), cap(next, 0), 0.17, 0xf3ddaa);
    }
  }
  drop(-14.4, -15.5, 12, 13.7, 13.4, 0.56);
  drop(13.7, -15.8, 11.8, 13.8, 12.6, -0.57);
  drop(-14.4, 10.6, 12.5, 12.6, 10.1, 2.46);
  drop(13.7, 10.8, 10.8, 11.2, 9.1, -2.45);
  block(0, 3.87, 24.2, 10.2, 1.91, 0.68, 0xe7deca);
  for (const x of [-5.8, 5.8]) puff(x, 3.4, 24, 1.4, 0.56, 1.65, 0x67914c);
  group.add(inscription('江苏大剧院', 9.5, 1.74, 0, 3.9, 24.6, '#9b5028'));
}

export const gardens = [
  {
    id: 'zhanyuan', name: '瞻园', district: '秦淮区', icon: '🪨', height: 15,
    badge: '静妙堂 · 太湖石', aliases: ['南京瞻园', '太平天国历史博物馆', '金陵第一园'],
    tags: ['瞻园路', '静妙堂', '太湖石', '假山', '古典园林'],
    description: '静妙堂隔开南北两池。沿东侧长廊望过去，层层湖石之间露出一座小亭。',
    views: [
      ['双池与静妙堂', [38, 65, 76], [0, 1, 0]],
      ['隔水望静妙堂', [4, 5.8, 24], [0, 4.6, 1]],
      ['北池叠石', [-4, 6.7, -7], [-4, 4.8, -28]],
    ],
    create: () => garden(zhanyuan),
  },
  {
    id: 'bailuzhou_park', name: '白鹭洲公园', district: '秦淮区', icon: '🏮', height: 17,
    badge: '春在阁 · 水上花灯', aliases: ['白鹭洲', '东园', '南京白鹭洲公园'],
    tags: ['秦淮灯会', '石拱桥', '春在阁', '花灯', '白鹭洲公园'],
    description: '水面把园子分成一片片小洲，桥把它们连了起来。镜头降到荷花灯旁，透过桥洞看水岸。',
    views: [
      ['洲岛与园桥', [37, 57, 81], [0, 2, 0]],
      ['荷花灯与石桥', [3, 5.2, 35], [2, 3.7, 7]],
      ['桥头望春在阁', [2, 10, 8], [3, 8.2, -20]],
    ],
    create: () => garden(bailuzhou),
  },
  {
    id: 'yuyuan', name: '愚园', district: '秦淮区', icon: '🌸', height: 14,
    badge: '愚湖 · 粉墙花窗', aliases: ['南京愚园', '胡家花园', '胡园'],
    tags: ['老门西', '愚湖', '铭泽堂', '美人梅', '马头墙'],
    description: '老门西的胡家花园以水石见长。月洞门把梅枝、愚湖和远处的马头墙框进同一幅画里。',
    views: [
      ['胡家花园', [-32, 61, 77], [0, 2, 0]],
      ['月洞门框景', [-1, 3, 31], [1, 3.9, 6]],
      ['愚湖与铭泽堂', [-7, 5, 4], [7, 5, -21]],
    ],
    create: () => garden(yuyuan),
  },
  {
    id: 'yihe_road', name: '颐和路历史文化街区', district: '鼓楼区', icon: '🍂', height: 18,
    badge: '梧桐树影 · 民国公馆', aliases: ['颐和路', '颐和路民国公馆区', '颐和路公馆区'],
    tags: ['民国建筑', '公馆', '鹅黄院墙', '法国梧桐', '颐和路街区'],
    description: '沿着梧桐树下的鹅黄院墙往前走，铁门后的公馆露出长窗、阳台和不同颜色的坡屋顶。',
    views: [
      ['公馆屋顶与林荫道', [39, 64, 76], [0, 4, 0]],
      ['梧桐树下', [1.7, 3.3, 34], [0, 5, -10]],
      ['黄墙后的阳台', [-4.5, 5.2, -1], [16, 6, 0]],
    ],
    create: () => garden(yihe),
  },
  {
    id: 'qingliangshan', name: '清凉山公园', district: '鼓楼区', icon: '🍁', height: 29,
    badge: '扫叶楼 · 银杏谷', aliases: ['清凉山', '清凉山银杏谷', '清凉山景区'],
    tags: ['扫叶楼', '银杏谷', '龚贤', '秋景', '石阶'],
    description: '从三拱山门进园，顺着石阶看银杏从黄绿变成金色。林木深处的扫叶楼与画家龚贤有关。',
    views: [
      ['山门与银杏林', [30, 45, 90], [0, 10, -4]],
      ['三拱山门', [0, 4.7, 44], [0, 4.3, 25]],
      ['银杏夹道看扫叶楼', [1, 9, 6], [0, 17.7, -24]],
    ],
    create: () => garden(qingliang, 0x879046),
  },
  {
    id: 'mochou_lake', name: '莫愁湖公园', district: '建邺区', icon: '🪷', height: 17,
    badge: '胜棋楼 · 海棠柳岸', aliases: ['莫愁湖', '莫愁湖景区', '南京莫愁湖公园'],
    tags: ['胜棋楼', '湖心亭', '海棠', '荷花', '垂柳'],
    description: '岸边的胜棋楼有两层，楼名与朱元璋、徐达对弈的传说有关。沿着曲桥向湖心望去，亭檐从柳丝后探出。',
    views: [
      ['海棠环湖', [-37, 57, 81], [0, 3, 0]],
      ['水岸胜棋楼', [-14, 7.2, 7], [-7, 7.6, -22]],
      ['曲桥与湖心亭', [-5, 4, 26], [17, 6.1, 15]],
    ],
    create: () => garden(mochou),
  },
  {
    id: 'jiangsu_grand_theatre', name: '江苏大剧院', district: '建邺区', icon: '🎭', height: 18,
    badge: '荷叶平台 · 水滴剧场', aliases: ['江苏省大剧院', '南京江苏大剧院', '省大剧院'],
    tags: ['河西', '歌剧厅', '水滴', '玻璃飘带', '文化艺术'],
    description: '四颗大小不一的水滴落在荷叶形平台上。贴近外墙看，弯曲的玻璃带从金属表面斜斜掠过。',
    views: [
      ['荷叶上的四颗水滴', [32, 78, 69], [0, 3, 0]],
      ['水滴剧场入口', [1, 7.5, 43], [0, 7.6, -7]],
      ['弧面玻璃飘带', [-20, 7.5, 37], [-13.5, 8.4, 10.5]],
    ],
    create: () => garden(theatre, 0x88a86c),
  },
];
