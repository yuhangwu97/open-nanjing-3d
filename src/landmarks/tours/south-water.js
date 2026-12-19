import { model, sides, wood, stone, lake, sampan } from './south-shapes.js';

const iron = 0x40535a, concrete = 0xd0cbba, yellow = 0xf9b928;
export function shijiuBridge() {
  return model(({ block, line, quad, ripples }) => {
    ripples(0, 0.543, 0, 38, 38, 190);
    for (let j = -4; j <= 4; j++) {
      const x = j * 9;
      for (const z of [-5.8, 0, 5.8]) {
        block(x, 3.38, z, 1.24, 5.86, 1.88, concrete);
        block(x, 0.89, z, 1.88, 0.94, 2.63, 0x807d72);
        block(x, 5.91, z, 1.66, 0.8, 4.85, concrete);
        for (const s of sides)
          line([x, 4.4, z], [x, 6.09, z + s * 2.15], 0.41, concrete);
      }
    }
    // Road decks flank the railway. Golden livery on this S9 train
    // echoes the colour of the rapeseed fields around Gaochun.
    block(0, 6.6, 0, 79.7, 0.78, 16.9, concrete);
    for (const s of sides) {
      block(0, 7.02, s * 5.67, 79.6, 0.16, 5.33, 0x555a5d);
      for (const z of [3.1, 8.29]) {
        block(0, 7.29, s * z, 79.6, 0.41, 0.18, concrete);
        block(0, 7.65, s * z, 79.6, 0.11, 0.14, iron);
        for (let x = -39; x <= 39; x += 3) block(x, 7.5, s * z, 0.09, 0.47, 0.12, iron);
      }
      for (let x = -39; x <= 39; x += 3) block(x, 7.13, 5.7 * s, 1.53, 0.03, 0.08, 0xfff6d8);
      block(0, 7.21, s * 1.48, 79.6, 0.56, 2.86, 0x8e9490);
      for (const z of [0.93, 2.03]) block(0, 7.56, s * z, 79.6, 0.16, 0.15, iron);
      for (let x = -34; x <= 37; x += 14) {
        block(x, 9.92, 2.8 * s, 0.13, 5.3, 0.16, iron);
        line([x, 12.49, 2.8 * s], [x, 12.21, 0.92 * s], 0.065, iron);
        line([x, 11.5, 2.8 * s], [x, 12.26, 1.58 * s], 0.063, iron);
      }
      block(0, 12.16, 1.57 * s, 79.6, 0.043, 0.047, iron);
    }
    for (const x of [-12, 0, 12]) {
      const z = 1.48;
      block(x, 8.94, z, 11.85, 2.19, 2.26, 0xf6eee1);
      block(x, 9.98, z, 11.77, 0.29, 2.35, yellow);
      block(x, 10.29, z, 7.96, 0.43, 1.35, 0xd2ccc1);
      for (const s of sides) {
        block(x, 8.24, z + s * 1.14, 11.8, 0.52, 0.07, yellow);
        for (let i = -4; i <= 4; i++) {
          block(x + i * 1.23, 9.16, z + s * 1.15, 1.09, 0.84, 0.07, 0x213c4d);
          if (Math.abs(i) === 3) block(x + i * 1.23, 8.92, z + s * 1.19, 0.05, 1.92, 0.05, iron);
        }
      }
      for (const dx of [-4, -3, 3, 4]) block(x + dx, 7.83, z, 0.53, 0.43, 2.24, iron);
    }
    for (const s of sides) {
      const a = s * 17.92, b = s * 18.94;
      block(a + s * 0.49, 8.3, 1.48, 1.07, 0.85, 2.18, yellow);
      quad([a, 10, 0.38], [a, 10, 2.58], [b, 8.65, 2.58], [b, 8.65, 0.38], 0x284253);
      for (const side of sides) line([a, 10, 1.48 + side * 1.1], [b, 8.59, 1.48 + side * 1.1], 0.14, yellow);
    }
    for (const [x, z, color] of [[-25, 6.8, 0xb63826], [-10, -5, 0x296f78], [14, -6.7, 0xf6f1da], [28, 4.7, 0xc37627]]) {
      block(x, 7.47, z, 3.2, 0.55, 1.27, color);
      block(x, 7.99, z, 1.86, 0.55, 1.18, iron);
      block(x, 8.26, z, 1.88, 0.11, 1.18, color);
    }
  }, 0x4999ae);
}

function lotus({ puff, triangle, line }, x, z, h) {
  line([x, 0.52, z], [x, h, z], 0.055, 0x4d7733);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const tip = (t, r, y) => [x + r * Math.cos(t), y, z + r * Math.sin(t)];
    const base = [x, h - 0.21, z], end = tip(a, 0.63, h + 0.39);
    const p = tip(a + 0.65, 0.44, h + 0.04), q = tip(a - 0.65, 0.44, h + 0.04);
    const left = tip(a + 0.34, 0.59, h + 0.29);
    const right = tip(a - 0.34, 0.59, h + 0.29);
    triangle(base, p, left, 0xf992a9);
    triangle(base, left, end, 0xffb9c9);
    triangle(base, end, right, 0xffd3cf);
    triangle(base, right, q, 0xffccd2);
  }
  puff(x, h + 0.14, z, 0.29, 0.19, 0.29, 0xffcd45);
}

export function guchengLake() {
  return model(site => {
    const { puff, block, line, ripples, random } = site;
    ripples(0, 0.55, 0, 38, 38, 126);
    // Raised tree-lined causeway with a branch into the lotus pond.
    block(0, 0.77, -19, 79.4, 0.69, 12, 0x8eab51);
    block(0, 1.14, -19, 79.4, 0.17, 5, stone);
    for (let i = -10; i <= 10; i++) {
      for (const z of [-23, -15]) {
        if (i === 0 && z === -15) continue;
        const h = 8 + 3 * random(), x = i * 3.65;
        block(x, h / 2 + 1, z, 0.45, h, 0.45, wood);
        for (let j = 0; j < 4; j++) {
          const r = 2.2 - 0.43 * j;
          puff(x, 1 + h * (0.43 + j * 0.17), z, r, 2.46, r, i % 4 ? 0x347047 : 0x7b9d3e, i);
        }
      }
    }
    for (let i = 0; i < 49; i++) {
      const z = i - 13;
      block(0, 1.21, z, 3.88, 0.29, 0.93, 0xae7950);
      if (i % 3 === 0) for (const s of sides) block(s * 1.84, 1.53, z, 0.23, 2.37, 0.23, wood);
    }
    for (const x of [-1.84, 1.84]) for (const h of [1.96, 2.53]) block(x, h, 11, 0.13, 0.13, 48, wood);
    for (let i = 0; i < 228; i++) {
      const x = -4 - random() * 30, z = 11 + random() * 43 - 21.5;
      puff(x, 0.64, z, 1.05, 0.1, 0.88, i % 2 ? 0x579745 : 0x82ae46, i);
      if (i % 5 === 0) lotus(site, x, z, 1.37 + random());
    }
    for (const [x, z] of [[-5, 12], [-6, 15], [-7, 13]]) lotus(site, x, z, 1.85);
    sampan(site, 10, 1.7, 0x393f3f);
    for (let j = 0; j < 80; j++) {
      const x = 25 + random() * 11, z = random() * 44 - 11;
      puff(x, 0.59, z, 1.65, 0.69, 1.77, 0x89a448, j);
      for (let k = -1;k <= 1;k++) line([x, 1, z], [x + k * 0.34, 2 + random() * 1.2, z + 0.47], 0.075, 0xb9b64e);
    }
    // White birds foraging in the shallows, with folded black flight feathers.
    for (const [x, z] of [[19, 10], [21, 14], [23, 9]]) {
      for (const s of sides) {
        line([x + 0.24 * s, 0.5, z], [x + 0.24 * s, 1.94, z], 0.05, 0xb63723);
        puff(x + 0.24 * s, 2.07, z - 0.13, 0.28, 0.38, 0.89, 0x2a3238);
      }
      puff(x, 2.1, z, 0.47, 0.51, 0.86, 0xfffbe6);
      line([x, 2.18, z + 0.51], [x - 0.27, 3.43, z + 0.59], 0.13, 0xfffbe6);
      puff(x - 0.3, 3.38, z + 0.66, 0.27, 0.22, 0.24, 0xfffbe6);
      line([x - 0.4, 3.38, z + 0.76], [x - 1.13, 3.24, z + 1.15], 0.061, 0x25272b);
    }
  }, lake);
}
