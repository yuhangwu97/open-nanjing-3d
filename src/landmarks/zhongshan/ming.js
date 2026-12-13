import * as THREE from 'three';
import { craft, inscription } from '../craft.js';
import { mingGround } from '../../data/zhongshan.js';
import { arcade, finish, ochre, doubleRoof, roof } from './architecture.js';
import { bed, trees } from './garden.js';

const red = 0xa83a25,
  limestone = 0xb6afa0;
export function mingFort() {
  const group = new THREE.Group();
  const deck = 16.25;
  arcade(group, 75.26, deck, 30.9, [[0, 2.8, 3.47]], finish(0xb4af9f, 'stone'), 8.12);
  const tower = new THREE.Group();
  tower.position.y = deck;
  group.add(tower);
  for (const s of [-1, 1]) {
    const facade = arcade(
      tower,
      39.45,
      8.76,
      1.43,
      [
        [-10, 1.99, 3.88],
        [0, 2.29, 4.5],
        [10, 1.99, 3.88],
      ],
      finish(red),
    );
    facade.position.z += s * 8.52;
    const flank = arcade(tower, 15.61, 8.76, 1.44, [[0, 1.99, 3.88]], finish(red));
    flank.rotation.y = Math.PI * 0.5;
    flank.position.x = 19 * s - 0.72;
  }
  doubleRoof(tower, 46.4, 24.51, 8.96, 10.17, ochre);
  craft(group, ({ block, line, puff }) => {
    block(0, deck - 0.16, 0, 76.45, 0.34, 31.84, 0x887e69);
    for (const s of [-1, 1]) {
      const x = s * 3.34;
      block(x, 1.76, 15.49, 1.07, 3.52, 0.55, limestone);
      block(x, 3.47, 15.51, 1.42, 0.36, 0.72, 0xc8baa0);
      for (let j = -31; j <= 31; j++) {
        const u = j * 1.18;
        block(u, deck + 0.42, 15.18 * s, 1.16, 0.85, 0.55, 0xb7b1a0);
        block(u, deck + 0.91, 15.18 * s, 1.18, 0.17, 0.72, 0xd9cdb4);
        if (j % 2 === 0) block(u, deck + 0.99, 15.18 * s, 0.43, 1.01, 0.61, 0xbdb298);
      }
      for (let i = -6; i <= 6; i++) block(37 * s, deck + 0.6, i * 2.32, 0.64, 1.15, 2.31, 0xbeb39b);
      for (const u of [-16, -5, 5, 16]) block(u, deck + 4.26, s * 9.28, 0.54, 8.49, 0.51, 0x952f1e);
      block(0, deck + 7.93, 9.41 * s, 39.66, 0.38, 0.59, 0x59301f);
      for (let i = 1; i <= 4; i++)
        block(s * (36.7 + 0.58 * i), i * 0.44, 0, 1.38, 0.91 * i, 31.65, 0x8d816a);
      for (let j = -12; j <= 12; j++) {
        const u = j * 2.91;
        block(u, 15.55, s * 15.56, 0.56, 0.45, 1.52, limestone);
        puff(u, 15.52, s * 16.31, 0.47, 0.33, 0.54, 0xa19882);
      }
    }
    for (let i = 0; i < 23; i++) {
      const point = (j) => [
        3.34 * Math.cos((Math.PI * j) / 23),
        3.47 + 3.34 * Math.sin((Math.PI * j) / 23),
        15.52,
      ];
      line(point(i + 0.032), point(i + 0.968), 0.534, [0xc6bca8, 0xafa794, 0xb8ab92][i % 3]);
    }
    // The top of the passage and its floor rise together towards the tomb.
    for (let i = 0; i < 54; i++) {
      const z = 15.45 - ((i + 0.5) * 30.9) / 54;
      const y = (8.12 * (i + 1)) / 54;
      block(0, y - 0.19, z, 5.61, 0.38, 30.9 / 54, 0xa8a296);
      block(0, y - 0.087, z + 30.9 / 108, 5.62, 0.101, 0.025, 0x675e53);
      for (const s of [-1, 1]) {
        if (i % 6 === 2) block(s * 2.71, y + 0.57, z, 0.22, 0.21, 0.38, 0xf2cb89);
        if (i < 53)
          line([s * 2.54, y + 0.93, z + 0.29], [s * 2.54, y + 1.08, z - 0.29], 0.055, 0x4c392a);
      }
    }
  });
  return group;
}

function innerCourt(group) {
  const gate = arcade(
    group,
    19.77,
    5.29,
    4.7,
    [
      [-5.4, 1.88, 2.6],
      [0, 2.38, 2.43],
      [5.4, 1.88, 2.6],
    ],
    finish(red),
  );
  gate.position.z += 214;
  const entry = new THREE.Group();
  roof(entry, 23.75, 8.3, 5.73, 3.8, ochre);
  entry.position.z = 214;
  group.add(entry);
  const hall = new THREE.Group();
  hall.position.z = 258.5;
  craft(hall, ({ block, line, bays }) => {
    for (let j = 0; j < 7; j++)
      block(0, 0.11 + j * 0.19, 0, 26 - j * 0.87, 0.22, 21.6 - j * 0.92, limestone);
    block(0, 4.47, 0, 17.8, 6.54, 11.4, red);
    bays(0, 1.35, 5.71, 16.61, 5.75, 9, 0x852716, 0x332621);
    for (let x = -9; x <= 9; x += 3) {
      line([x, 1.36, 7.24], [x, 7.85, 7.24], 0.275, red);
      block(x, 1.64, 7.24, 0.83, 0.56, 0.83, limestone);
    }
  });
  roof(hall, 23, 18.2, 8.1, 5.96, ochre);
  hall.add(inscription('孝陵殿', 3.64, 1.18, 0, 6.78, 7.63, '#eece82', '#172523'));
  group.add(hall);
}

export function mingPark() {
  const group = mingFort();
  bed(group, mingGround, 130, -125, -15.45, 0x688048, 'plain', -0.14);
  bed(group, mingGround, 28, -29, -15.45, 0xa99883, 'stone');
  bed(group, mingGround, 53, 15.45, 23, 0xb6aa94, 'stone');
  bed(group, mingGround, 15.6, 23, 319, 0xb8ab95, 'stone');
  bed(group, mingGround, 53, 220, 296, 0xb1a897, 'stone', -0.035);
  innerCourt(group);
  craft(group, ({ block, puff }) => {
    puff(0, 7, -77, 50, 24, 47, 0x505e36);
    for (let i = 0; i < 13; i++)
      for (let j = -10; j <= 10; j++) {
        block(
          j * 2.38 + (i % 2) * 1.19,
          8.12 + 0.26 + i * 0.52,
          -30.1,
          2.367,
          0.505,
          2.09,
          [0xb2a488, 0xb7aa95, 0xb6ad94][(i + j + 12) % 3],
        );
      }
    for (const s of [-1, 1]) {
      block(21 * s, 2.12, 214, 22, 4.23, 1.33, red);
      block(21 * s, 4.32, 214, 22, 0.26, 1.89, 0xe3a742);
      for (let z = 23; z < 208; z += 3.18) {
        block(s * 7.97, 0.67, z, 0.38, 1.4, 0.42, limestone);
        puff(s * 7.97, 1.47, z, 0.23, 0.33, 0.25, 0xd3cab8);
        block(s * 7.97, 0.52, z + 1.59, 0.27, 0.88, 3.18, 0xb0a892);
        block(s * 7.97, 1.01, z + 1.59, 0.34, 0.16, 3.18, 0xd4c9b0);
      }
    }
  });
  group.add(inscription('此山明太祖之墓', 11, 1.92, 0, 11.39, -29, '#603929'));
  trees(group, mingGround, (plant, r) => {
    for (const s of [-1, 1]) {
      for (let z = 26; z < 208; z += 7) plant(13 * s, z, 10 + r() * 4, 'cypress');
      for (let i = 0; i < 311; i++) {
        const z = r() * 409 - 90;
        const inner = Math.abs(z) < 25 ? 45 : z > 211 ? 21 : 17;
        plant((inner + r() * 41) * s, z, r() * 11 + 9, r() < 0.2 ? 'gold' : 'canopy');
      }
    }
  });
  return group;
}
