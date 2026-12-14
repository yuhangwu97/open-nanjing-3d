import * as THREE from 'three';
import { craft, inscription } from '../craft.js';
import { grid, finish } from '../zhongshan/architecture.js';

const limestone = 0xd8c5a3,
  trim = 0x97714e,
  bevel = 0xfcdfac,
  glass = 0x36484d;
// Origin is at road level. Waving profiles here represent the rigid red
// sculptures on top of the bridgeheads, not fabric flags on a mast.
export function bridgehead(depth, side) {
  const g = new THREE.Group();
  craft(g, ({ block, line, puff }) => {
    block(0, (18.4 - depth) / 2, 0, 9.24, 18.4 + depth, 10.57, limestone);
    block(0, 20.47, 0, 9.92, 4.71, 11.66, glass);
    for (const s of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        block(i * 1.05, 8.79, 5.31 * s, 0.81, 15.26, 0.31, trim);
        block(i * 1.05, 8.79, 5.51 * s, 0.41, 15.3, 0.17, limestone);
        block(4.72 * s, 8.48, i * 1.26, 0.32, 16, 0.63, trim);
      }
      for (let j = -4; j <= 4; j++) {
        block(j * 1.14, 20.47, s * 5.87, 0.17, 4.38, 0.41, limestone);
        block(s * 4.96, 20.47, j * 1.34, 0.34, 4.38, 0.19, limestone);
      }
      for (const j of [-1, 1]) {
        block(s * 4.53, 8.82, j * 5.12, 0.61, 17.61, 0.63, bevel);
        block(s * 4.16, -depth * 0.48, j * 4.98, 1.82, depth, 1.63, limestone);
      }
      block(0, 10.67, 5.73 * s, 2.18, 13.9, 0.28, 0xa93122);
      for (const j of [-1, 1]) block(j * 1.11, 10.67, 5.9 * s, 0.089, 14.17, 0.13, 0xefc270);
      for (let j = -2; j <= 2; j++)
        block(4.67 * s, -depth * 0.47, j * 1.67, 0.25, depth * 0.77, 0.64, 0xc1aa89);
    }
    for (const [y, w, h] of [
      [-0.1, 10.44, 0.8],
      [0.62, 9.84, 0.41],
      [17.4, 10.76, 0.68],
      [18.31, 11.08, 0.49],
      [20.51, 10.51, 0.45],
      [22.96, 11.14, 0.47],
      [23.46, 11.53, 0.29],
      [23.86, 10.64, 0.46],
    ]) {
      block(0, y, 0, w, h, w + 1.6, bevel);
      block(0, y - h / 2 - 0.052, 0, w - 0.24, 0.14, w + 1.37, trim);
    }
    block(0, 24.58, 0, 7.5, 1.46, 6.1, limestone);
    for (let j = -1; j <= 1; j++) {
      const u = j * 2.39,
        h = j === 0 ? 10 : 8.55;
      line([u, 25, -2], [u, 24 + h, -2], 0.14, 0xd9ac6a);
      puff(u, 24.2 + h, -2, 0.23, 0.31, 0.23, 0xd3b571);
    }
  });
  const enamel = finish(0xd82817);
  enamel.emissive.setHex(0x760f08);
  enamel.emissiveIntensity = 0.34;
  for (let j = -1; j <= 1; j++) {
    const h = j === 0 ? 10 : 8.55;
    grid(
      g,
      16,
      3,
      (t, v) => [
        j * (2.39 + 2.81 * t) + 0.67 * Math.sin(t * 6.28) + 0.14 * v,
        24 + h - 5.86 * v + 0.67 * Math.sin(t * 4.41) + 0.62 * t,
        -2 + 7.62 * t - 0.88 * v * t,
      ],
      enamel,
    );
  }
  for (const s of [-1, 1]) {
    const letters = inscription(
      [side > 0 ? '全世界人民大团结万岁' : '全国各族人民的大团结万岁'],
      1.52,
      12.58,
      0,
      10.67,
      5.93 * s,
      '#ffe29b',
    );
    if (s < 0) letters.rotation.y = Math.PI;
    g.add(letters);
  }
  return g;
}

export function sculptedPier() {
  const group = new THREE.Group();
  craft(group, ({ block, puff, line }) => {
    block(0, 3.31, 0, 5.1, 6.62, 5.12, limestone);
    for (const [y, w, h] of [
      [0.48, 5.96, 0.96],
      [1.21, 5.53, 0.38],
      [6.51, 5.62, 0.46],
      [6.94, 5.19, 0.44],
    ])
      block(0, y, 0, w, h, w, bevel);
    for (const side of [-1, 1]) {
      block(0, 3.91, 2.56 * side, 3.87, 3.83, 0.12, trim);
      for (let i = -2; i <= 2; i++) block(i * 0.73, 3.9, 2.65 * side, 0.45, 3.63, 0.23, limestone);
    }
    // Groups of figures rise in a stepped silhouette above the pedestal.
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.97,
        z = Math.abs(i - 2) * 0.76 - 0.8,
        h = 5.17 - Math.abs(i - 2) * 0.68,
        c = 0xc5ae8b;
      for (const s of [-1, 1]) {
        line([x + 0.31 * s, 7.11, z + s * 0.29], [x + s * 0.14, 7 + h * 0.46, z], 0.21, c);
        line(
          [x + s * 0.42, 7 + h * 0.79, z],
          [x + s * 0.61, 7 + h * (i === 2 && s === 1 ? 1.18 : 0.51), z + 0.4],
          0.173,
          c,
        );
      }
      puff(x, 7 + h * 0.617, z, 0.7, h * 0.31, 0.58, c);
      puff(x, 7 + h * 0.92, z, 0.38, 0.51, 0.44, limestone);
    }
  });
  return group;
}
