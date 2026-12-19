import { inscription } from '../craft.js';
import { model, sides, wood, rail, stone, lake } from './south-shapes.js';

const tile = 0x38464d, blue = 0x127890, red = 0x953e2a;
function lantern({ block, puff }, x, y, z) {
  puff(x, y, z, 0.41, 0.55, 0.41, 0xea4623);
  for (const s of sides) block(x, y + s * 0.45, z, 0.42, 0.14, 0.42, 0xdbad56);
  block(x, y - 0.65, z, 0.12, 0.45, 0.12, 0xf79727);
}

function blueRoof({ quad, line, triangle }, x, y, z, w, d, h) {
  // Two slopes meet the gable at the shoulder. Only the outer corners lift.
  const ridge = 0x57b6bc;
  for (const s of sides) {
    const eave = t => [x + w * t / 2, y + Math.abs(t) ** 5 * d * 0.085, z + s * d / 2];
    const hip = t => [x + w * t * 0.33, y + h * 0.29, z + s * d * 0.27];
    const peak = t => [x + w * t * 0.33, y + h, z];
    for (let j = -12; j < 12; j++) {
      const a = j / 12, b = (j + 1) / 12;
      quad(eave(a), eave(b), hip(b), hip(a), blue);
      quad(hip(a), hip(b), peak(b), peak(a), 0x186b81);
      line(eave(a), eave(b), 0.11, ridge);
      line(eave(a), hip(a), 0.056, 0x2895a8);
      line(hip(a), peak(a), 0.053, 0x2d90a4);
    }
    const end = a => [x + s * w / 2, y + Math.abs(a) ** 5 * d * 0.085, z + a * d / 2];
    const cap = a => [x + s * w * 0.33, y + h * 0.29, z + a * d * 0.27];
    for (let j = -4; j < 4; j++) {
      const a = j / 4, b = (j + 1) / 4;
      quad(end(a), end(b), cap(b), cap(a), blue);
      line(end(a), end(b), 0.11, ridge);
    }
    triangle(cap(1), cap(-1), peak(s), red);
    for (const t of sides) {
      line(end(t), cap(t), 0.15, ridge);
      line(cap(t), peak(s), 0.14, ridge);
    }
    line(peak(s), [x + s * w * 0.36, y + h + 0.65, z], 0.15, ridge);
  }
  line([x - w * 0.33, y + h, z], [x + w * 0.33, y + h, z], 0.2, ridge);
}

export function jinlingTown() {
  return model(site => {
    const { group, block, puff, bays, tree, ripples, line } = site;
    // Raised Wenxin Hall at the back and four storeys of Lingxiao Terrace
    // across the water. The distance between the two has been compressed.
    function hall(x, y, z, w, d, h, n) {
      block(x, y + h / 2, z, w, h, d, red);
      const face = z + d / 2;
      bays(x, y, face, w - 1, h, n, red, 0x332326, 0xe6b662);
      for (let i = 0; i <= n; i++) {
        const u = x + w * (i / n - 0.5);
        block(u, y + h / 2, face + 1.1, 0.42, h, 0.42, red);
        block(u, y + h - 0.49, face + 1.1, 0.92, 0.3, 0.84, 0x326469);
        if (i % 2 === 0) lantern(site, u, y + h - 1.3, face + 1.8);
      }
      for (const s of sides) block(x, y + h - 0.12, z + s * (d / 2 + 1), w + 2.3, 0.48, 0.95, red);
      blueRoof(site, x, y + h, z, w + 5, d + 5, Math.min(5.7, w * 0.23));
    }
    block(-8, 2.25, -16, 37, 3.8, 21, stone);
    for (let i = 0; i < 14; i++) block(-8, 0.61 + i * 0.26, 1 - i * 0.5, 12, 0.29, 0.58, 0xded2b9);
    for (const s of sides) {
      const x = -8 + s * 6.1;
      line([x, 0.45, 1.2], [x, 4.08, -5.72], 0.38, stone);
      line([x, 1.82, 1.2], [x, 5.48, -5.72], 0.16, 0xf0e2c4);
      for (let i = 0; i <= 7; i++) block(x, 1.15 + i * 0.52, 1 - i, 0.32, 1.68, 0.32, stone);
    }
    hall(-8, 4.14, -16, 29, 14, 7.7, 7);
    group.add(inscription('文心馆', 5.7, 1.85, -8, 10.33, -7.61, '#ffe5a0', '#163d4c'));
    block(24, 0.59, 3, 18, 0.5, 18, stone);
    for (let i = 0; i < 4; i++) {
      const w = 15 - 1.9 * i, y = 1 + 5.4 * i;
      block(24, y - 0.21, 3, w + 1.4, 0.6, w + 0.8, i ? red : stone);
      hall(24, y, 3, w, w - 1, 4.85, 3);
    }
    block(-6, 0.61, 20, 34, 0.2, 27, lake);
    ripples(-6, 0.74, 20, 15, 12, 65);
    for (const s of sides) {
      const x = -6 + s * 18;
      block(x, 0.73, 20, 2.1, 0.53, 30, stone);
      block(x, 1.89, 20, 0.2, 0.15, 30, red);
      for (let j = 0; j <= 12; j++) block(x, 1.4, 5 + j * 2.5, 0.25, 1.53, 0.25, stone);
      for (let j = 0; j < 4; j++) puff(x + s * 3.2, 1.1, 10 + j * 6, 2.6, 2.7, 2.35, 0x757568, j);
      for (let j = 0; j < 9; j++) tree(34 * s, 0.48, j * 8 - 32, 2.65, j % 3 ? 0x53763e : 0xe68c58);
    }
    block(-6, 0.76, 5, 39, 0.55, 4, stone);
    block(-6, 0.76, 34, 39, 0.55, 3, stone);
    for (let i = 0; i < 16; i++) tree(i * 4 - 30, 0.48, -33, 2 + (i % 4) * 0.38);
  });
}

export function gaochunStreet() {
  return model(site => {
    const { group, block, tree, quad, line } = site;
    // The pink middle band is laid crosswise, with longer blue-grey flags
    // running down the edges. Widen the lane for a camera beneath the eaves.
    block(0, 0.56, 0, 10, 0.17, 79.5, 0x796d60);
    for (let j = -32; j <= 32; j++)
      block(0, 0.655, j * 1.21, 3.1, 0.11, 1.15, j % 3 ? 0xc68d72 : 0xcf9f86);
    for (const s of sides) {
      for (let j = -12; j <= 12; j++)
        for (let k = 0; k < 3; k++) block(s * (2 + k), 0.65, j * 3.12, 0.95, 0.11, 3.07, k === 1 ? 0xaab1ab : 0x969e9f);
      for (let i = 0; i < 7; i++) {
        const z = 21 - 8 * i, h = 6.2 + ((i + s + 2) % 3) * 0.78, x = s * 11.5;
        block(x, h / 2 + 0.4, z, 14, h, 7.98, i % 2 ? 0xefe5ce : 0xf9f5e7);
        block(x, 1, z, 14.3, 0.94, 8, 0x858277);
        for (const face of sides) {
          const a = x + face * 8.5, r = h + 3.5;
          quad([a, h, z + 4], [a, h, z - 4], [x, r, z - 4], [x, r, z + 4], tile);
          for (let j = -5; j <= 5; j++)
            line([a, h + 0.02, z + j * 0.69], [x, r + 0.03, z + j * 0.69], 0.074, 0x59615e);
          // Stepped party wall over the gable at the end of every shop.
          for (let k = 0; k < 3; k++) {
            const u = x + face * (1.25 + 2.4 * k), v = r + 1 - k;
            block(u, (v + 0.4) / 2, z + 3.97, 2.5, v - 0.4, 0.49, 0xf5ecd9);
            block(u, v, z + 3.97, 2.72, 0.25, 0.79, tile);
          }
        }
        const front = s * 4.36;
        block(front, 2.17, z, 0.38, 3.08, 7.76, wood);
        block(front, 4.09, z, 2.52, 0.19, 7.96, tile);
        block(front, 3.87, z, 1.87, 0.25, 7.96, rail);
        block(front, h - 0.17, z, 2.54, 0.35, 8, wood);
        for (const dz of [-2.43, 0, 2.43]) {
          block(s * 4.13, 2.23, z + dz, 0.17, 2.67, 2.19, 0x3b271e);
          block(s * 4.3, 5.1, z + dz, 0.34, 1.57, 1.81, wood);
          for (let j = -2; j <= 2; j++)
            block(s * 4.1, 5.12, z + dz + j * 0.3, 0.12, 1.27, 0.17, 0x3c4840);
          block(s * 4.02, 5.28, z + dz, 0.13, 0.1, 1.81, rail);
        }
        for (const dz of [-3.36, 3.36]) {
          block(s * 3.62, 2.37, z + dz, 0.24, 3.76, 0.24, wood);
          lantern(site, s * 3.04, 3.44, z + dz * 0.62);
        }
        // Open-front display tables and awning supports alternate along the lane.
        if (i % 2 === 0) {
          block(s * 3.6, 1.26, z, 1.46, 1.15, 4.75, rail);
          for (let j = 0; j < 5; j++)
            block(s * 3.59, 1.99, z + 0.87 * (j - 2), 1.15, 0.29, 0.77, j % 2 ? 0xc88135 : 0xa84029);
        }
        tree(s * 24, 0.5, z, 3.05 + i % 2);
      }
    }
    // A street sign and shop banners indicate scale along the receding shopfronts.
    for (const [x, z, t] of [[-3.06, 15, '茶'], [3.06, 8, '布'], [-3.06, 0, '酒']]) {
      block(x, 5.19, z, 1.52, 1.87, 0.13, wood);
      group.add(inscription(t, 1.35, 1.61, x, 5.2, z + 0.08, '#ffe8aa', '#6f251b'));
    }
    for (const x of [-4, 4]) block(x, 4.45, 28, 0.78, 8.3, 0.78, wood);
    block(0, 7.74, 28, 10.6, 1.83, 1.1, wood);
    group.add(inscription('高淳老街', 5.32, 1.48, 0, 7.74, 28.58, '#ffe2a4', '#4d2a1b'));
    for (const s of sides) {
      quad([-6, 8.69, 28 + s * 1.9], [6, 8.69, 28 + s * 1.9], [5, 10.2, 28], [-5, 10.2, 28], tile);
      lantern(site, s * 3.24, 6.19, 28);
    }
    for (let i = -4; i <= 4; i++) tree(i * 4.3, 0.48, -35, 2.58);
  }, 0x989968);
}
