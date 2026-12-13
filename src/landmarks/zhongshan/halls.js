import * as THREE from 'three';
import { craft, inscription } from '../craft.js';
import { arcade, mesh, finish, blue, roof, doubleRoof } from './architecture.js';

const stone = 0xe3ddcc,
  trim = 0xbfb9a8,
  bronze = 0x493526,
  gold = 0xc59742;
// A pierced bronze fanlight and two studded leaves in each recessed doorway.
function doors(group, openings, z) {
  craft(group, ({ block, line, puff }) => {
    for (const [x, r, h] of openings) {
      const fan = new THREE.CircleGeometry(r, 36, 0, Math.PI);
      mesh(group, fan, finish(0x2b2925), x, h, z);
      for (let i = 0; i < 17; i++) {
        const a = (i * Math.PI) / 16;
        line([x, h, z + 0.045], [x + r * Math.cos(a), h + r * Math.sin(a), z + 0.045], 0.033, gold);
      }
      for (const side of [-1, 1]) {
        const u = x + r * 0.5 * side;
        block(u, h * 0.5, z - 0.12, r - 0.022, h, 0.26, bronze);
        block(u, h * 0.59, z + 0.04, r * 0.8, h * 0.65, 0.07, 0x232628);
        for (let k = -2; k <= 2; k++)
          block(u + k * r * 0.157, h * 0.59, z + 0.1, 0.038, h * 0.64, 0.066, 0xaa8859);
        for (let k = 0; k < 7; k++) {
          block(u, h * (0.27 + k * 0.106), z + 0.12, r * 0.8, 0.049, 0.07, 0x98794d);
          puff(u + r * 0.403 * side, 0.48 + k * 0.77, z + 0.08, 0.064, 0.064, 0.046, gold);
        }
        puff(x + 0.22 * side, 1.49, z + 0.16, 0.1, 0.14, 0.08, gold);
      }
    }
  });
}
function surrounds(parent, openings, z) {
  craft(parent, ({ line, block }) => {
    for (const [x, r, h] of openings) {
      for (const side of [-1, 1]) {
        block(x + side * (r + 0.25), h / 2, z, 0.48, h, 0.44, trim);
        block(x + side * (r + 0.25), h, z, 0.81, 0.24, 0.64, stone);
      }
      for (let j = 0; j < 26; j++) {
        const point = (t) => [
          x + (r + 0.25) * Math.cos((t * Math.PI) / 26),
          h + (r + 0.25) * Math.sin((t * Math.PI) / 26),
          z,
        ];
        line(point(j), point(j + 1), 0.24, j % 3 ? stone : trim);
      }
    }
  });
}
export function memorialHall() {
  const hall = new THREE.Group();
  const arches = [
    [-7.15, 1.91, 5.6],
    [0, 2.16, 6.65],
    [7.15, 1.91, 5.6],
  ];
  arcade(hall, 28, 14, 22.5, arches, finish(stone, 'stone'));
  doors(hall, arches, 10.65);
  surrounds(hall, arches, 11.28);
  for (const [i, [x, r, h]] of arches.entries()) {
    hall.add(
      inscription(['民族', '民權', '民生'][i], 3.25, 1.52, x, h + r + 1.51, 11.43, '#a27427', '#f3ebd5'),
    );
  }
  hall.add(inscription('天地正氣', 5.67, 1.32, 0, 12.12, 11.54, '#ad772b', '#ded4b8'));
  craft(hall, ({ block }) => {
    for (const x of [-12, -3.64, 3.64, 12]) {
      block(x, 6.55, 11.21, 1.1, 13.1, 0.61, stone);
      for (const y of [0.44, 1.18, 11.76, 12.69]) block(x, y, 11.29, 1.52, 0.42, 0.94, trim);
    }
    for (const s of [-1, 1]) {
      for (let i = -2; i <= 2; i++) {
        const z = i * 4.1;
        block(s * 14.07, 6.22, z, 0.19, 5.41, 2.45, 0x42454a);
        for (let k = -2; k <= 2; k++) block(s * 14.18, 6.22, z + k * 0.44, 0.13, 5.45, 0.085, trim);
        block(s * 14.15, 9.08, z, 0.5, 0.28, 2.93, stone);
      }
      for (const y of [0.48, 1.04, 12.78]) block(s * 14, y, 0, 0.7, 0.33, 22.61, trim);
    }
  });
  doubleRoof(hall, 34.6, 28.2, 13.63, 11.58, blue);
  return hall;
}

export function entrance() {
  const gate = new THREE.Group();
  const openings = [
    [-7.3, 2.06, 4.49],
    [0, 2.46, 5.36],
    [7.3, 2.06, 4.49],
  ];
  arcade(gate, 27, 10.7, 8.8, openings, finish(stone, 'stone'));
  surrounds(gate, openings, 4.46);
  gate.add(inscription('天下為公', 5.5, 1.61, 0, 9.12, 4.63, '#a87522', '#eee5d2'));
  roof(gate, 31.7, 13.1, 10.58, 5.21, blue);
  return gate;
}

export function steleHouse() {
  const pavilion = new THREE.Group();
  craft(pavilion, ({ block }) => {
    for (const x of [-5.3, 5.3])
      for (const z of [-5.3, 5.3]) {
        block(x, 4.82, z, 1.79, 9.64, 1.79, stone);
        for (const y of [0.28, 1.15, 8.31, 9.23]) block(x, y, z, 2.14, 0.39, 2.14, trim);
      }
    block(0, 9.28, 0, 12.46, 1.34, 12.46, stone);
    for (const [y, w, h] of [
      [0.26, 3.32, 0.51],
      [0.72, 2.75, 0.51],
      [3.77, 2.28, 5.71],
      [6.68, 2.33, 0.24],
    ]) {
      block(0, y, 0, w, h, w * 0.69, 0xe0d3bc);
    }
  });
  const lines = ['中華民國十八年六月一日', '中國國民黨葬總理孫先生於此'];
  pavilion.add(inscription(lines, 1.04, 4.94, 0, 3.89, 0.804, '#915d17'));
  doubleRoof(pavilion, 15.2, 15.2, 9.75, 6.64, blue);
  return pavilion;
}
