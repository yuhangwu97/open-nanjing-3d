import * as THREE from 'three';
import { craft, inscription } from '../craft.js';
import { mausoleumGround, flights, rise, stairLevel, monuments } from '../../data/zhongshan.js';
import { entrance, steleHouse, memorialHall } from './halls.js';
import { blue, roof } from './architecture.js';
import { trees, bed } from './garden.js';

function boai() {
  const gate = new THREE.Group();
  craft(gate, ({ block, puff }) => {
    for (const x of [-7.3, -3.3, 3.3, 7.3]) {
      const h = Math.abs(x) > 5 ? 8 : 10.45;
      block(x, h / 2, 0, 0.84, h, 0.84, 0xd9d6c8);
      block(x, 1, 0, 1.17, 2, 1.85, 0xbab8ad);
      for (const side of [-1, 1]) puff(x, 1, side * 1.02, 0.67, 1.16, 1.04, 0xbab8aa);
      for (const y of [2.1, h - 1, h]) block(x, y, 0, 1.19, 0.35, 1.19, 0xede7d6);
      puff(x, h + 0.62, 0, 0.55, 0.85, 0.55, 0xd1cbbc);
    }
    block(0, 6.48, 0, 15, 0.64, 0.63, 0xe1dccc);
    block(0, 7.8, 0, 6.12, 2.09, 0.44, 0xccc5b2);
    block(0, 8.91, 0, 7.16, 0.53, 0.76, 0xf6f0e1);
  });
  gate.add(inscription('博愛', 3.29, 1.42, 0, 7.8, 0.29, '#5b5544', '#e6dfca'));
  for (const s of [-1, 1]) {
    const wing = new THREE.Group();
    roof(wing, 4.7, 2.98, 7.5, 1.08, blue);
    wing.position.x = s * 5.3;
    gate.add(wing);
  }
  roof(gate, 7.79, 3.9, 9.66, 1.71, blue);
  return gate;
}

function platformSculptures(group) {
  const bronze = 0x394538,
    edge = 0x716446;
  craft(group, ({ block, puff, line, ring }) => {
    for (const { z, type } of monuments)
      for (const s of [-1, 1]) {
        const x = 8.23 * s,
          y = stairLevel(z);
        block(x, y + 0.24, z, 2.85, 0.49, 2.8, 0x918a7b);
        block(x, y + 0.56, z, 2.49, 0.19, 2.49, 0xbcb19e);
        if (type === 'ding') {
          for (let i = 0; i < 3; i++) {
            const a = (i * 2 * Math.PI) / 3,
              dx = Math.sin(a),
              dz = Math.cos(a);
            line(
              [x + dx * 0.82, y + 0.63, z + dz * 0.82],
              [x + dx * 0.64, y + 1.74, z + dz * 0.64],
              0.14,
              bronze,
            );
          }
          puff(x, y + 1.98, z, 1.23, 0.99, 1.23, bronze);
          for (const dy of [1.91, 2.39, 2.52]) ring(x, y + dy, z, 1.14, 1.14, 0.08, edge);
          for (const k of [-1, 1]) {
            const u = x + 1.05 * k;
            for (const q of [-1, 1]) block(u, y + 2.78, z + 0.31 * q, 0.18, 0.85, 0.18, bronze);
            block(u, y + 3.18, z, 0.18, 0.19, 0.81, edge);
          }
        } else {
          puff(x, y + 1.56, z, 0.78, 1.08, 0.95, bronze);
          puff(x, y + 2.47, z + 0.49, 0.88, 0.82, 0.87, bronze);
          for (let j = 0; j < 11; j++) {
            const a = (j * 2 * Math.PI) / 11;
            puff(
              x + 0.76 * Math.sin(a),
              y + 2.5 + 0.78 * Math.cos(a),
              z + 0.79,
              0.235,
              0.26,
              0.23,
              bronze,
            );
          }
          puff(x, y + 2.31, z + 1.22, 0.42, 0.31, 0.37, edge);
          for (const k of [-1, 1]) {
            puff(x + k * 0.41, y + 1.37, z + 0.65, 0.25, 0.75, 0.31, bronze);
            puff(x + k * 0.42, y + 0.82, z + 0.85, 0.33, 0.18, 0.39, edge);
            puff(x + k * 0.31, y + 2.65, z + 1.2, 0.1, 0.09, 0.11, edge);
          }
        }
      }
  });
}

export function mausoleumPark() {
  const group = new THREE.Group();
  platformSculptures(group);
  bed(group, mausoleumGround, 248, -165, 700, 0x57743a, 'plain', -0.32);
  bed(group, mausoleumGround, 51, -27, 12, 0xcac4b9, 'stone');
  bed(group, mausoleumGround, 19.65, 679.6, 700, 0xcac4b9, 'stone');
  craft(group, ({ block, line, puff }) => {
    let last = 12;
    for (const f of flights) {
      if (f.top > last)
        bed(
          group,
          mausoleumGround,
          f.top === 670 ? 19.65 : f.top === 29 ? 51 : 23,
          last,
          f.top,
          0xccc7bc,
          'stone',
        );
      for (let i = 0; i < f.count; i++) {
        const z = f.top + (i + 0.5) * f.run;
        const y = stairLevel(z) + rise / 2;
        block(0, y - 0.41, z, 23, 0.82, f.run, i % 3 === 0 ? 0xc6c5bb : 0xc1bfb5);
        block(0, y - 0.102, z + f.run * 0.5, 23, 0.119, 0.012, 0x878375);
        for (let k = -2; k <= 2; k++)
          block(k * 4.35 + (i % 2) * 2, y + 0.003, z, 0.021, 0.008, f.run, 0x948f85);
      }
      last = f.top + f.run * f.count;
    }
    for (const side of [-1, 1]) {
      const x = 11.56 * side;
      // Break the balustrade at the gate and follow each landing.
      for (const [a, b] of [
        [13, 233],
        [245, 268],
      ]) {
        const n = Math.ceil((b - a) / 2);
        for (let j = 0; j <= n; j++) {
          const z = a + (j * (b - a)) / n,
            y = stairLevel(z);
          block(x, y + 0.19, z, 0.56, 2.4, 0.54, 0xc6c2b6);
          block(x, y + 1.34, z, 0.71, 0.17, 0.69, 0xe7e1d3);
          puff(x, y + 1.59, z, 0.284, 0.34, 0.28, 0xd4cfc1);
          if (!j) continue;
          const prev = z - (b - a) / n;
          for (const [dy, r, c] of [
            [0.18, 0.33, 0xb8b5ac],
            [0.76, 0.27, 0xd7d4c7],
            [1.06, 0.109, 0xe8e6d9],
          ]) {
            line([x, stairLevel(prev) + dy, prev], [x, y + dy, z], r, c);
          }
        }
      }
      // Thin pillars on the upper terrace frame the sacrificial hall.
      const u = side * 10.1;
      block(u, 69.068, 19.5, 1.61, 1.16, 1.61, 0xc6bda6);
      block(u, 73.088, 19.5, 0.77, 7.5, 0.77, 0xe1decf);
      for (const y of [69.688, 75.948, 76.988]) block(u, y, 19.5, 1.16, 0.33, 1.16, 0xada997);
      puff(u, 77.638, 19.5, 0.59, 0.74, 0.59, 0xd3cfba);
    }
    puff(0, 76, -14, 12.9, 10.6, 13.9, 0xb3ac9f);
    puff(0, 80, -14, 11.9, 7.1, 12.4, 0x738693);
  });
  for (const [build, z] of [
    [memorialHall, 0],
    [steleHouse, 196],
    [entrance, 239],
    [boai, 665],
  ]) {
    const b = build();
    b.position.set(0, stairLevel(z), z);
    group.add(b);
  }
  trees(group, mausoleumGround, (plant, r) => {
    for (const s of [-1, 1]) {
      for (let z = 13; z < 698; z += 6.4) {
        if (Math.abs(z - 239) > 10) plant(s * (z < 268 ? 15.7 : 13.6), z, 10 + r() * 4, 'cypress');
        plant(s * (24 + r() * 6), z, 14 + r() * 7);
      }
      for (let i = 0; i < 510; i++) {
        const z = -93 + r() * 790;
        plant(s * (31 + r() * (z < 258 ? 77 : 42)), z, 11 + r() * 13, r() < 0.075 ? 'gold' : 'canopy');
      }
      for (let z = -90; z < -31; z += 8) for (let x = 1; x < 30; x += 8) plant(s * x, z, 13 + r() * 6);
    }
  });
  return group;
}
