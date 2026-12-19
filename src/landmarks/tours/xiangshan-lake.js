import { model, sides, wood, rail } from './south-shapes.js';

const tau = Math.PI * 2;
const { sin, cos } = Math;

// The reservoir, edge of the reeds and walking path all follow the same coves.
function shore(t, offset, y) {
  const k = 1 + 0.09 * sin(3 * t + 0.3) + 0.055 * cos(5 * t - 1) + 0.025 * cos(9 * t);
  return [(25 + offset) * k * cos(t) + 2 * sin(t), y, 3 + (17 + offset) * k * sin(t)];
}

function reservoir({ triangle, quad, ripples, line, puff, random }) {
  for (let i = 0; i < 96; i++) {
    const a = tau * i / 96, b = tau * (i + 1) / 96;
    const strip = (r, y, R, Y, shade) =>
      quad(shore(a, r, y), shore(b, r, y), shore(b, R, Y), shore(a, R, Y), shade);
    triangle([0, 0.64, 3], shore(a, -3, 0.64), shore(b, -3, 0.64), 0x338f90);
    strip(-3, 0.64, -0.8, 0.64, 0x479f98);
    strip(-0.8, 0.64, 0, 0.64, 0x71b3a2);
    strip(0, 0.64, 1.15, 0.86, 0xa9af73);
    strip(1.15, 0.86, 3.5, 0.86, i % 3 ? 0xd2ae7e : 0xcda678);
    strip(3.5, 0.86, 4.7, 0.5, 0x8aa65b);
    if (i >= 29 && i <= 33) continue; // Mouth of the timber pier.
    const [x, y, z] = shore(a, 0.24, 0.67);
    if (i % 7 < 3) {
      puff(x, y, z, 0.95, 0.48, 0.69, i % 2 ? 0xb8ad92 : 0x908a76, a);
      for (let j = -2; j <= 2; j++) {
        const h = random() + 0.54;
        line([x, y, z], [x + j * 0.34, y + h, z + 0.26 * sin(j)], 0.047, 0x84903b);
      }
    } else {
      const [u, , v] = shore(a, -0.5, 0.64);
      puff(u, 0.66, v, 0.64, 0.06, 0.4, 0x5e9a5a, i);
      if (i % 2) puff(u, 0.83, v, 0.19, 0.17, 0.2, 0xffb09b);
    }
  }
  ripples(0, 0.69, 3, 19, 13.5, 104);
}

function ridge({ quad, puff, random, block, triangle }) {
  const canopy = [0x466f49, 0x60844a, 0x527845, 0x77904d, 0x365f49];
  // Fold the ridgeline back on itself. Sample the canopy at the actual mesh
  // vertices so it stays rooted even as the grade changes across the valley.
  let row = [];
  for (let j = 0; j <= 12; j++) {
    const next = [];
    for (let i = 0; i <= 34; i++) {
      const x = (i - 17) * 2.3;
      const z = -39.2 + j * (1.65 + 0.51 * (x / 39.1) ** 2);
      const rise = 13 + 4 * cos(x * 0.17 + j * 0.25) + 2.6 * sin(0.35 * x - j * 0.22);
      const envelope = sin(Math.PI * j / 12) * Math.min(1, i / 4, (34 - i) / 4);
      const y = 0.45 + envelope * (rise + (random() - 0.5) * 1.4);
      next.push([x, y, z]);
      if (i && j) quad(row[i - 1], row[i], next[i], next[i - 1], y > 11 ? 0x4e7452 : 0x76934e);
      if (y > 1 && random() < 0.65) {
        const r = Math.min(1.45 + random() * 1.32, 39.8 + z);
        puff(x, y + 0.51, z, r, r * 0.83, r, canopy[Math.floor(random() * canopy.length)], i);
      }
    }
    row = next;
  }

  // Whitewashed houses below the ridge suggest the neighbouring Bulao village.
  for (const [x, z, w, h] of [[-33, -10, 6, 3.4], [-29, -15.5, 5, 4.3], [-22, -15, 6, 3],
    [21, -15.7, 5, 3.2], [27, -13.8, 5.5, 4.8], [31, -8.8, 6.4, 3.5]]) {
    block(x, h / 2 + 0.5, z, w, h, 4, 0xf8ebd0);
    for (const s of sides) {
      const eave = x + s * (w / 2 + 0.52);
      quad([eave, h + 0.46, z - 2.5], [eave, h + 0.46, z + 2.5],
        [x, h + 1.94, z + 2.5], [x, h + 1.94, z - 2.5], 0x39454a);
      const end = z + s * 2;
      triangle([x - w / 2, h + 0.5, end], [x, h + 1.94, end], [x + w / 2, h + 0.5, end], 0xf2e2c1);
      block(x + s * w * 0.3, h * 0.56 + 0.5, z + 2, 0.94, 1.26, 0.15, 0x445353);
    }
    block(x, 1.57, z + 2, 1.18, 2.15, 0.19, wood);
  }
}

function viewingDeck({ quad, line, block }) {
  const point = (i, r, y) => [-9 + r * sin(i * tau / 48), y, 11 + r * cos(i * tau / 48)];
  for (let i = 0; i < 48; i++) {
    const p = (r, y) => point(i, r, y), q = (r, y) => point(i + 1, r, y);
    quad(p(2.65, 1.4), q(2.65, 1.4), q(5.3, 1.4), p(5.3, 1.4), i % 2 ? 0xc89055 : 0xd9a66e);
    for (const r of [2.65, 5.3]) {
      if (r > 5 && (i < 2 || i >= 46)) continue;
      quad(p(r, 1.4), q(r, 1.4), q(r, 1.11), p(r, 1.11), wood);
      if (i % 2 === 0) line(p(r, 0.64), p(r, 2.61), 0.082, wood);
      for (const y of [1.88, 2.53]) line(p(r, y), q(r, y), 0.062, rail);
    }
  }
  for (let i = 0; i < 10; i++) {
    block(-9, 1.27 - i * 0.056, 16.26 + i * 0.47, 2.76, 0.23, 0.48, i % 2 ? 0xd39a5d : 0xc78b52);
  }
  for (const s of sides) {
    const x = -9 + s * 1.37;
    for (let i = 0; i <= 2; i++) {
      line([x, 0.64, 16.12 + i * 2.29], [x, 2.58 - i * 0.26, 16.12 + i * 2.29], 0.085, wood);
    }
    for (const y of [1.88, 2.53]) line([x, y, 16.12], [x, y - 0.52, 20.7], 0.069, rail);
  }
}

function garden({ block, line, puff, tree, random }) {
  block(16, 0.56, 27, 22, 0.21, 4.1, 0xe1c499);
  block(7.1, 0.57, 23.7, 3.1, 0.26, 6.5, 0xe1c499);
  block(24.8, 0.6, 22.2, 3.1, 0.28, 13, 0xe1c499);
  // Wishing tablets suspended on red ribbons between the vine-covered beams.
  for (const s of sides) {
    const z = 27 + s * 1.85;
    block(16, 4.62, z, 16.8, 0.32, 0.28, wood);
    for (let i = 0; i <= 5; i++) {
      const x = 8.5 + 3 * i;
      block(x, 2.54, z, 0.29, 4.02, 0.29, wood);
      block(x, 0.91, z, 0.54, 0.54, 0.54, 0xb0a38c);
      puff(x, 4.99, z, 1.94, 0.64, 1, i % 3 ? 0x6f9341 : 0x87a048);
      if (i === 5) continue;
      block(x + 1.5, 1.19, z, 2.95, 0.17, 0.58, rail);
      for (let j = 1; j <= 5; j++) {
        const u = x + j * 0.5, y = 3.17 + random() * 0.6;
        line([u, 4.56, z], [u, y + 0.25, z], 0.034, 0xb92f25);
        block(u, y, z, 0.38, 0.56, 0.095, j % 2 ? 0xeeb460 : 0xd88145, 0.5 * sin(j));
        block(u, y - 0.46, z, 0.067, 0.39, 0.064, 0xe33d29);
      }
    }
  }
  for (let i = 0; i < 21; i++) block(8.5 + i * 0.75, 4.88, 27, 0.17, 0.23, 5, rail);

  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = -9 + s * (8 - j), z = 25 + j * 2.7, y = 1.07 + j * 0.6;
      block(x, y / 2, z, 12.4 - j * 2, y, 2.77, 0xb69e78);
      block(x, y, z, 12.33 - j * 2, 0.25, 2.54, 0x699245);
      for (let i = 0; i < 17 - j * 3; i++) {
        puff(x - 5.28 + j + i * 0.66, y + 0.27, z + random() * 1.46 - 0.73,
          0.55, 0.41, 0.55, [0xf1ce54, 0xeb8271, 0xf7cfb5][j], i);
      }
    }
  }
  block(-9, 0.61, 29.97, 3.55, 0.26, 19.2, 0xe2c295);
  for (let i = 0; i < 66; i++) {
    const [x, , z] = shore(i * tau / 66, 5.9 + random() * 3.7, 0.5);
    if (z < -6 || (z > 16 && x > -23 && x < 27) || Math.abs(x) > 36) continue;
    tree(x, 0.43, z, 1.35 + random() * 1.25, i % 5 ? undefined : 0xdbaa44);
  }
  for (const x of [-35, -30, -24, -18, -13, -5, 1, 9, 17, 24, 30, 35]) {
    tree(x, 0.5, 34.8 + random() * 2, 1.6 + random() * 0.8, x % 3 ? 0x70914b : 0xca6738);
  }
  for (const x of [-35, -30, -25, 30, 35]) tree(x, 0.5, 27 + random() * 3, 2.67, 0x55834a);
}

export const xiangshanLake = {
  id: 'xiangshan_lake', name: '象山湖公园', district: '浦口区', icon: '🏞️', height: 23,
  badge: '老山南麓 · 环湖栈道',
  aliases: ['象山湖', '江北象山湖', '浦口象山湖', '浦口区象山湖公园', '象山湖市民公园', '南京象山湖公园', '象山湖水库', '象山水库'],
  tags: ['江北新区', '老山', '不老村', '环湖栈道', '祈福长廊', '台地花园', '湖心观景台'],
  description: '老山南麓，象山湖的水面映着林梢，山脚下是不老村。沿环湖栈道走上亲水平台，再去听祈福长廊里的木牌随风轻响。',
  tips: '在「临水望山」里，顺着圆形木栈道望向对岸的白墙灰瓦。切到「祈福长廊」，抬头看藤架下挂着的红绳和木牌。',
  views: [
    ['山湖村落', [20, 52, 87], [0, 2, 2]],
    ['临水望山', [-20, 8.7, 25.5], [-8, 3, 8]],
    ['祈福长廊', [4, 2.68, 27.42], [16, 2.74, 26.66]],
  ],
  create: () => model(kit => {
    ridge(kit);
    reservoir(kit);
    viewingDeck(kit);
    garden(kit);
  }, 0x94aa59),
};
