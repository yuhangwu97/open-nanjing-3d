import * as THREE from 'three';
import { craft, inscription } from '../craft.js';
import { arcade, finish, roof, doubleRoof } from '../zhongshan/architecture.js';
import { grey, lanterns } from './streetscape.js';
import { cherries } from './temple.js';
import { islands, westGate, causewayLength, lake } from '../../data/sights.js';
import { seededRandom } from '../../core/districts.js';

export function lakeGate() {
  const group = new THREE.Group();
  const arches = [
    [-10.6, 2.89, 3.84],
    [0, 3.59, 4.21],
    [10.6, 2.89, 3.84],
  ];
  arcade(group, 40.6, 11.62, 12.47, arches, finish(0x81817a, 'stone'));
  const tower = new THREE.Group();
  tower.position.y = 11.62;
  group.add(tower);
  doubleRoof(tower, 29.56, 15.28, 6.64, 7.11, grey);
  craft(group, ({ block, line, bays }) => {
    for (const [x, r, h] of arches) {
      for (const s of [-1, 1]) {
        for (const d of [-1, 1]) block(x + (r + 0.43) * d, h * 0.5, 6.23 * s, 0.86, h, 0.37, 0x978e7b);
        for (let j = 0; j < 31; j++) {
          const point = (i) => [
            x + Math.cos((i * Math.PI) / 31) * (r + 0.43),
            h + Math.sin((i * Math.PI) / 31) * (r + 0.43),
            s * 6.26,
          ];
          line(point(j + 0.027), point(j + 0.973), 0.423, j % 2 ? 0xada499 : 0xa69c90);
        }
      }
    }
    block(0, 14.66, 0, 21.87, 6.21, 9.82, 0x812b1e);
    bays(0, 11.81, 4.92, 21.41, 5.53, 9);
    for (const s of [-1, 1]) {
      block(0, 11.47, 6.21 * s, 41.4, 0.46, 0.76, 0xa59882);
      for (let x = -19; x < 20; x += 2) block(x, 12.14, 6.06 * s, 1.17, 1.26, 0.73, 0x898675);
      for (let i = -3; i <= 3; i++) block(i * 3.77, 14.82, s * 5.33, 0.51, 6.31, 0.49, 0xa03823);
      block(0, 9.65, 6.31 * s, 6.33, 1.9, 0.21, 0xc9b694);
    }
  });
  for (const s of [-1, 1]) {
    const plaque = inscription('玄武門', 5.03, 1.67, 0, 9.69, s * 6.45, '#3c3224');
    if (s < 0) plaque.rotation.y = Math.PI;
    group.add(plaque);
  }
  lanterns(
    group,
    [-9, -6, -3, 0, 3, 6, 9].map((x) => [x, 16.61, 6, 0.44]),
  )(0.13);
  return group;
}

function lakesideHall() {
  const g = new THREE.Group();
  craft(g, ({ block, bays }) => {
    block(0, 0.36, 0, 14.16, 0.73, 13.4, 0xc9c5ae);
    for (let i = 0; i < 2; i++) {
      const y = 5.07 * i,
        w = 11.4 - i * 2;
      block(0, 2.89 + y, 0, w, 4.55, w * 0.85, 0xa04a28);
      bays(0, 0.72 + y, w * 0.43, w - 0.2, 4.43, 5);
      for (const s of [-1, 1]) {
        block(s * (w / 2 + 0.32), y + 2.88, 5, 0.39, 4.68, 0.39, 0x8a2919);
        block(0, 5.18 + y, 0, w + 2.28, 0.33, w + 1.82, 0x82341b);
      }
    }
  });
  roof(g, 16.51, 15.79, 5.53, 4.32, grey, true);
  roof(g, 14.44, 13.18, 10.51, 5.27, grey);
  g.add(inscription('览胜楼', 3.22, 1.02, 0, 9.39, 5.21, '#f8d791', '#153e3c'));
  return g;
}

function swanBoat() {
  const g = new THREE.Group();
  craft(g, ({ puff, line, block }) => {
    puff(0, 0.31, 0, 1.54, 0.76, 2.84, 0xfff2da);
    block(0, 1, 0, 2.31, 0.26, 2.12, 0xd69f42);
    for (const s of [-1, 1]) {
      puff(s * 0.94, 0.82, 0, 0.69, 0.73, 1.94, 0xfff9ee);
      for (let j = 0; j < 4; j++) puff(s * 1.52, 0.87, -1 + j * 0.49, 0.153, 0.39, 0.58, 0xe8d3b5);
    }
    line([0, 0.44, 2.04], [0, 1.58, 2.54], 0.26, 0xf9ecd1);
    line([0, 1.57, 2.55], [0, 2.33, 2.36], 0.22, 0xf9ecd1);
    puff(0, 2.43, 2.59, 0.46, 0.44, 0.66, 0xfff4dd);
    puff(0, 2.35, 3.13, 0.27, 0.174, 0.448, 0xe38b23);
    for (const s of [-1, 1]) puff(0.34 * s, 2.56, 2.86, 0.092, 0.087, 0.082, 0x172b31);
  });
  return g;
}

function lakeGarden(g, terrain) {
  const rand = seededRandom(989);
  craft(g, ({ block, line, puff }) => {
    for (const { x, z, type } of islands) {
      block(x, 0.006, z + 12, 5, 0.093, 45, 0xcdbf99);
      for (let i = -11; i <= 10; i++) block(x, 0.053, z + 12 + i * 2, 5, 0.02, 0.045, 0x8b816f);
      if (type === 'hall') {
        const hall = lakesideHall();
        hall.position.set(x, 0, z);
        g.add(hall);
        for (let j = 0; j < 380; j++) {
          const side = j % 2 ? 1 : -1;
          const u = x + side * (3.46 + rand() * 7.81),
            v = z + 9 + rand() * 12;
          puff(u, 0.39, v, 0.71, 0.57, 0.56, 0x587834);
          puff(u, 0.78, v, 0.42, 0.43, 0.42, [0xeea137, 0xeac251, 0xe1783a, 0xffefc8][j % 4]);
        }
      } else if (type === 'cherry') {
        const row = [];
        for (const s of [-1, 1])
          for (let i = -6; i < 7; i++)
            row.push([x + s * (4.42 + rand()), 0, z + i * 6.35, 0.93 + rand() * 0.42]);
        cherries(g, row);
      } else if (type === 'willow') {
        for (const s of [-1, 1])
          for (let i = -5; i <= 5; i++) {
            const u = x + s * (5.63 + rand()),
              v = z + 7 * i;
            if (terrain(u, v) === 1) continue;
            line([u, 0, v], [u + s, 5.42, v], 0.26, 0x61422a);
            for (let j = 0; j < 20; j++) {
              const a = 2.4 * j,
                dx = Math.cos(a),
                dz = Math.sin(a),
                r = 3 + rand();
              const px = u + s + dx * r,
                pz = v + dz * r;
              puff(
                u + s + dx * 2.39,
                6.09,
                v + dz * 2.4,
                2.12,
                1 + rand(),
                2.3,
                j % 3 ? 0x7d9b38 : 0x95ad49,
                a,
              );
              line(
                [px, 6.25, pz],
                [px + dx * 0.72, 1.28 + rand() * 2, pz + dz * 0.69],
                0.12,
                j % 2 ? 0xb4bf55 : 0x8da543,
              );
            }
          }
      } else if (type === 'pine') {
        for (const s of [-1, 1])
          for (let j = -6; j < 7; j++) {
            const u = x + s * (6 + rand() * 4),
              v = z + j * 6,
              h = 10 + rand() * 9;
            block(u, h / 2, v, 0.6, h, 0.62, 0x715139);
            for (let i = 0; i < 9; i++) {
              const r = 4 - i * 0.26;
              puff(
                u + 1.4 * Math.sin(3 * i),
                h * (0.48 + 0.064 * i),
                v + Math.cos(4 * i),
                r,
                1.37,
                r,
                j % 2 ? 0x355832 : 0x2d5239,
                i,
              );
            }
          }
      } else {
        // A small timber landing and a waterside pavilion at the end of the walk.
        const shelter = new THREE.Group();
        shelter.position.set(x, 0, z - 6);
        roof(shelter, 8.96, 7.67, 4.59, 3.4, grey);
        g.add(shelter);
        block(x, 0.041, z - 6, 8.5, 0.49, 7.39, 0x80532e);
        for (const s of [-1, 1]) {
          for (const d of [-1, 1]) {
            block(x + 3.22 * s, 2.4, z - 6 + 2.54 * d, 0.26, 4.44, 0.26, 0x7f3222);
            block(x + 3.22 * s, 0.49, z - 6 + 2.54 * d, 0.46, 0.61, 0.46, 0x8f8264);
          }
          block(x + s * 2.67, 0.81, z - 6, 0.66, 0.22, 5.13, 0xac6932);
        }
        for (let j = 0; j < 39; j++) {
          block(x, 0.13, z + j - 5, 7, 0.18, 0.965, 0x9a7249);
          for (const s of [-1, 1]) {
            if (j % 3 === 0) block(x + 3.36 * s, 0.58, z + j - 5, 0.25, 1.41, 0.22, 0x714e38);
            block(x + 3.36 * s, 1.25, z + j - 5, 0.18, 0.15, 1.05, 0xb28e64);
          }
        }
      }
    }
    for (let i = 0; i < 4200; i++) {
      const x = -50 + rand() * 1310,
        z = -3990 + rand() * 1330;
      if (terrain(x, z) !== 3 || islands.some((p) => Math.hypot(x - p.x, z - p.z) < 48)) continue;
      const h = 8 + rand() * 9;
      block(x, 0.36 * h, z, 0.67, 0.74 * h, 0.67, 0x68533a);
      puff(
        x,
        h * 0.76,
        z,
        0.46 * h,
        0.56 * h,
        0.43 * h,
        [0x416538, 0x567a40, 0x557446, 0x728540, 0xad8135][i % 5],
        i,
      );
    }
    for (let i = 0; i < 1700; i++) {
      const x = 846 + (rand() - 0.5) * 93,
        z = -2687 + (rand() - 0.5) * 95;
      if (terrain(x, z) !== 1) continue;
      puff(x, -0.015, z, 0.63, 0.065, 0.49, 0x579550, i);
      if (i % 5 === 0) puff(x, 0.17, z, 0.23, 0.29, 0.21, 0xed99af);
    }
  });
}

export function lakeScene(source, names, terrain) {
  const group = new THREE.Group();
  const g = new THREE.Group();
  g.position.set(-lake.x, 0, -lake.z);
  group.add(g);
  const gate = lakeGate();
  gate.rotation.y = westGate.angle;
  gate.position.set(westGate.x, 0, westGate.z);
  g.add(gate);
  craft(gate, ({ block, line, puff }) => {
    block(0, -0.022, (42 - causewayLength) / 2, 15, 0.125, causewayLength + 42, 0xb2aa97);
    for (const s of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const x = s * (19 + j * 7.45),
          z = 16 + (j % 3) * 4,
          h = 13 + 2 * Math.cos(j);
        block(x, h * 0.36, z, 0.73, h * 0.72, 0.77, 0x594630);
        for (let k = 0; k < 10; k++) {
          const r = 5.1 - k * 0.31;
          puff(
            x + Math.cos(k * 2.47) * 1.77,
            h * (0.43 + k * 0.061),
            z + Math.sin(k * 2.47) * 1.46,
            r,
            1.66,
            r,
            k % 2 ? 0x465e32 : 0x385533,
            k,
          );
        }
      }
      block(67.65 * s, 5.45, 0, 94.84, 10.94, 11.81, 0x76756c);
      for (let i = 0; i < 46; i++) block(s * (21 + i * 2.04), 11.63, 5.74, 1.14, 1.5, 0.68, 0x868276);
      for (let j = 0; j < (causewayLength - 8) / 3.03; j++) {
        const v = -8 - j * 3.03,
          u = 7.1 * s;
        block(u, 0.61, v, 0.35, 1.47, 0.34, 0xd4c8ae);
        block(u, 1.06, v - 1.51, 0.19, 0.22, 3.06, 0xd5c9ad);
        if (j % 5 === 0) {
          line([u, 0, v], [u, 4.04, v], 0.117, 0x363d3e);
          puff(u, 4.27, v, 0.4, 0.53, 0.38, 0xffe8b5);
        }
      }
    }
  });
  lakeGarden(g, terrain);
  const boats = [];
  for (const [x, z] of [
    [887, -2673],
    [797, -2676],
    [25, -3125],
    [-15, -3009],
    [382, -3557],
    [792, -3603],
  ]) {
    const boat = swanBoat();
    g.add(boat);
    boats.push({ boat, x, z });
  }
  let time = 0;
  return {
    group,
    update(night, dt) {
      time += dt;
      for (const [i, { boat, x, z }] of boats.entries()) {
        const a = time * 0.084 + i;
        boat.position.set(x + Math.sin(a) * 12, 0.033 * Math.sin(time * 2 + i), z + Math.cos(a) * 8);
        boat.rotation.y = Math.atan2(12 * Math.cos(a), -8 * Math.sin(a));
        boat.visible = terrain(boat.position.x, boat.position.z) === 1;
      }
    },
  };
}
export function atlasLake(g) {
  const gate = lakeGate();
  gate.scale.set(0.43, 0.65, 0.51);
  gate.rotation.y = Math.PI / 2;
  gate.position.set(-55, 0, -4);
  g.add(gate);
  const bloom = [];
  for (let i = 0; i < 15; i++)
    bloom.push([-5 + 5.94 * Math.cos(i * 0.42), 1.72, 2 + 4.2 * Math.sin(i * 0.42), 0.42]);
  cherries(g, bloom);
  craft(g, ({ line, block }) => {
    for (const s of [-1, 1])
      for (let i = 0; i < 14; i++) {
        const z = 5.3 + i * 0.65,
          x = -5 + s * 0.84;
        block(-5, 1.89, z, 1.94, 0.19, 0.66, 0xbeb294);
        line([x, 2.42, z], [x, 2.42, z + 0.65], 0.075, 0x853a25);
        if (i % 2 === 0) block(x, 2.18, z, 0.12, 0.61, 0.12, 0x873b28);
      }
  });
}
