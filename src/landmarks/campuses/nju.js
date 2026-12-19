import * as THREE from 'three';
import { seededRandom } from '../../core/districts.js';
import { craft, inscription } from '../craft.js';
import { finish, grid, mesh, roof } from '../zhongshan/architecture.js';
import { trees } from '../zhongshan/garden.js';

// Gulou North Building. Local +Z faces the lawn. The side courts are shortened
// to fit the atlas, keeping the tower, door and south path on the same axis.
export const njuTour = {
  overview: { cam: [19, 18, 82], look: [0, 10, 8] },
  views: [
    { label: '南草坪中轴', cam: [0, 3.1, 61], look: [0, 12.8, 8] },
    { label: '红星与十字脊', cam: [13, 31, 28], look: [0, 23, 4] },
    { label: '青砖与爬山虎', cam: [15, 5.5, 23], look: [8, 6.2, 8] },
    { label: '金陵苑鸟瞰', cam: [-53, 79, 106], look: [0, 4, 14] },
  ],
  pins: [
    ['北大楼', 0, 27.8, 4],
    ['南草坪', -14, 0.4, 39],
    ['东大楼', 44, 13, 33],
    ['西大楼', -44, 13, 33],
  ],
  blocks: [
    [-33, 33, -7, 7],
    [-6, 6, 7, 16.2],
    [-51, -37, 15, 53],
    [37, 51, 15, 53],
  ],
  walk: [0, 48],
  aim: 11,
};

const slate = { tile: 0x51595b, ridge: 0x303a3f, wood: 0x712f25, band: 0x284d4f, edge: 0x929487 };
const marble = 0xdacdb5, red = 0x922f21, sill = 0xb6ad9c, trim = 0x633028;
const sides = [-1, 1];

// Use a common brick size across every facade, including the narrow tower returns.
function masonry(parent, width, height, depth, z = 0) {
  const geo = new THREE.BoxGeometry(width, height, depth);
  const { uv, normal, position } = geo.attributes;
  for (let i = 0; i < uv.count; i++) {
    const u = normal.getX(i) ? position.getZ(i) : position.getX(i);
    uv.setXY(i, u * 2.5, position.getY(i) * 3.3);
  }
  mesh(parent, geo, finish(0xa7a79d, 'stone'), 0, height / 2, z);
}

function sash(block, x, y, z, sign, width = 1.52, height = 2.5) {
  const pane = (dy, offset, w, h, d, color) => block(x, y + dy, z + sign * offset, w, h, d, color);
  pane(0, 0.04, width + 0.23, height + 0.22, 0.15, trim);
  pane(0, 0.13, width, height, 0.055, 0x395762);
  pane(0, 0.18, 0.075, height, 0.07, red);
  for (const k of [-1, 0, 1]) pane(k * height / 4, 0.18, width, k ? 0.06 : 0.12, 0.08, red);
  pane(-height / 2 - 0.16, 0.1, width + 0.47, 0.16, 0.44, sill);
  pane(height / 2 + 0.19, 0.06, width + 0.38, 0.21, 0.21, 0xaaa291);
}

// Four gables meet along the diagonals. Each pair of roof slopes shares
// its valley with the next pair, leaving no flat seam across the crown.
function crossRoof(tower) {
  roof(tower, 15.6, 15.6, 22.2, 4.6, slate, true);
  const height = (u) => 23.7 + 3.5 * (1 - u) ** 1.32;
  for (let k = 0; k < 4; k++) {
    const face = new THREE.Group();
    face.rotation.y = k * Math.PI / 2;
    tower.add(face);
    for (const sign of sides) {
      grid(face, 14, 2, (u, v) => {
        const x = 4.4 * u, z = x + (5.5 - x) * v;
        return [sign * x, height(u), z, z, x];
      }, finish(slate.tile, 'tile'));
      grid(face, 14, 1, (u, v) =>
        [sign * 4.4 * u, 23.35 + (height(u) - 23.35) * v, 5.18],
      finish(0x773329));
    }
  }
  craft(tower, ({ block, line, puff }) => {
    block(0, 22.98, 0, 9, 1.74, 9, slate.wood);
    for (const sign of sides) {
      for (const swap of [false, true]) {
        const point = (x, y, z) => swap ? [z * sign, y, x] : [x, y, z * sign];
        line(point(0, 27.36, 0), point(0, 27.36, 5.65), 0.2, slate.ridge);
        line(point(0, 27.3, 5.4), point(0, 28.13, 6.07), 0.23, slate.ridge);
        puff(...point(0, 28.17, 6.06), 0.3, 0.32, 0.31, slate.ridge);
        line(point(0, 28.2, 6.07), point(0, 28.1, 5.54), 0.12, slate.edge);
        for (const side of sides) {
          const rim = (i) => point(side * 4.4 * i / 12, height(i / 12) + 0.08, 5.52);
          for (let i = 0; i < 12; i++) line(rim(i), rim(i + 1), 0.13, slate.edge);
        }
        for (let i = -3; i <= 3; i++)
          line(point(i * 1.61, 20.8, 5.55), point(i * 1.61, 22.1, 7.42), 0.145, trim);
      }
    }
  });
  const star = new THREE.Shape();
  for (let i = 0; i <= 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? 0.49 : 1.23;
    if (i === 0) star.moveTo(0, r);
    else star.lineTo(Math.sin(a) * r, Math.cos(a) * r);
  }
  const badge = new THREE.ExtrudeGeometry(star, { depth: 0.15, bevelEnabled: false });
  mesh(tower, badge, new THREE.MeshBasicMaterial({ color: 0xef321d }), 0, 25, 5.24);
}

function northTower(parent) {
  const tower = new THREE.Group();
  tower.position.z = 4;
  parent.add(tower);
  masonry(tower, 11.6, 22.2, 11.6);
  crossRoof(tower);
  // The top floor has three sash windows and a shallow marble balcony on each face.
  const balcony = new THREE.Group();
  craft(balcony, ({ block }) => {
    for (const x of [-2.56, 0, 2.56]) sash(block, x, 19.19, 5.8, 1, 1.61, 3.17);
    block(0, 17.36, 6.16, 8.44, 0.33, 1.22, marble);
    block(0, 18.25, 6.65, 8.42, 0.16, 0.23, marble);
    for (let i = -12; i <= 12; i++) {
      const w = i % 4 ? 0.095 : 0.23;
      block(i * 0.338, 17.85, 6.65, w, 0.8, w, marble);
    }
  });
  for (let i = 0; i < 4; i++) {
    const front = balcony.clone();
    front.rotation.y = Math.PI * i / 2;
    tower.add(front);
  }
  craft(tower, ({ block, line, puff }) => {
    for (const y of [1.4, 5.94, 16.93, 21.41]) block(0, y, 0, 12, 0.22, 12, sill);
    for (const y of [8.18, 11.72, 15]) {
      for (const x of [-2.58, 0, 2.58]) sash(block, x, y, 5.8, 1, 1.43, 2.58);
      for (const sign of sides)
        block(sign * 5.38, y, 5.91, 0.57, 3.55, 0.36, 0x777771);
    }
    block(0, 3.26, 5.87, 5.06, 4.05, 0.3, 0x412521);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.14;
      block(x, 3.27, 6.06, 1.09, 3.62, 0.16, red);
      block(x, 3.82, 6.16, 0.87, 2.08, 0.07, 0x233033);
      for (let j = -2; j <= 2; j++) block(x, 3.83 + j * 0.36, 6.22, 0.91, 0.047, 0.07, trim);
      block(x, 3.82, 6.23, 0.058, 2.08, 0.075, trim);
    }
    block(0, 5.65, 7.42, 8.7, 0.5, 3.45, trim);
    block(0, 5.99, 7.42, 9.06, 0.24, 3.76, slate.ridge);
    block(0, 1.37, 7.48, 8.7, 0.37, 3.52, sill);
    for (let j = 0; j < 8; j++) {
      const h = 1.36 - 0.17 * j;
      block(0, 0.2 + h / 2, 9.4 + j * 0.36, 7.68, h, 0.38, 0xc7bca5);
    }
    for (const sign of sides) {
      for (const x of [2.73, 3.76]) {
        block(sign * x, 3.43, 8.47, 0.38, 4, 0.38, red);
        block(sign * x, 1.76, 8.47, 0.63, 0.5, 0.63, marble);
        block(sign * x, 5.23, 8.47, 0.82, 0.35, 0.61, slate.band);
      }
      line([sign * 3.83, 2, 9.02], [sign * 3.83, 0.68, 12.16], 0.23, marble);
      puff(sign * 2.64, 4.68, 8.97, 0.28, 0.4, 0.28, 0xd34d22);
    }
  });
  tower.add(inscription('南京大学', 3.8, 0.83, 0, 5.49, 9.19, '#edce89', '#352622'));
}

// The tendrils follow the brick piers. Clusters thin towards each tip,
// and the window openings are kept clear instead of covering the facade.
function ivy({ line, puff }, random, x, z, height, width) {
  const green = [0x315331, 0x456133, 0x62803b, 0x819141, 0x804531];
  const count = Math.ceil(height * 1.6);
  let last = [x, 0.25, z];
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const u = x + (Math.sin(t * 11 + x) + random() * 0.67) * width * 0.21;
    const y = height * t;
    const next = [u, y, z + 0.025];
    line(last, next, 0.044, 0x59402a);
    last = next;
    for (const sign of sides) {
      const r = width * (0.44 + random() * 0.41) * (1.1 - 0.52 * t);
      puff(u + sign * 0.38 * r, y, z + 0.08, r, 0.55, 0.205, green[Math.floor(random() * 4.25)]);
      puff(u + sign * r, y + 0.31, z + 0.1, r * 0.38, 0.26, 0.13, green[Math.floor(random() * 4)]);
    }
  }
}

function academicHall(parent, main) {
  const hall = new THREE.Group();
  parent.add(hall);
  const width = main ? 66 : 38, h = main ? 12.7 : 9.9;
  masonry(hall, width, h, 14);
  roof(hall, width + 4.2, 17.6, h, main ? 4.45 : 3.85, slate);
  const random = seededRandom(1919);
  craft(hall, (tools) => {
    const { block } = tools;
    block(0, 0.65, 0, width + 0.7, 1.3, 14.65, 0x79796e);
    for (const y of [1.26, h - 0.95]) block(0, y, 0, width + 0.7, 0.22, 14.55, sill);
    for (const sign of sides) {
      for (const side of sides) {
        const floors = main ? [2.71, 6.55, 10.33] : [3.16, 7.23];
        for (let i = 0; i < (main ? 8 : 5); i++) {
          const x = side * ((main ? 8.4 : 3.35) + i * 3.19);
          for (const y of floors) sash(block, x, y, sign * 7, sign, 1.6, main ? 2.23 : 2.76);
          if (sign > 0 && main && (i !== 3 && i !== 5))
            ivy(tools, random, x - side * 1.61, 7.12, 5.8 + random() * 6.3, 0.83);
        }
        for (const y of floors) {
          for (const z of [1.61, 4.63]) {
            block(side * width / 2, y, sign * z, 0.2, 2.48, 1.76, trim);
            block(side * (width / 2 + 0.11), y, sign * z, 0.09, 2.23, 1.53, 0x293e3f);
            block(side * (width / 2 + 0.17), y, sign * z, 0.08, 0.1, 1.53, red);
            block(side * (width / 2 + 0.17), y, sign * z, 0.08, 2.23, 0.08, red);
          }
        }
      }
      if (main) {
        ivy(tools, random, sign * 4.75, 10.03, sign > 0 ? 16.6 : 14.85, 1.04);
        for (let i = 0; i < 2; i++)
          ivy(tools, random, sign * (1.26 + i * 0.12), 9.93, 10.9 + i * 4.62, 0.43);
      } else {
        block(0, 2.38, sign * 7, 3.78, 4.48, 0.26, trim);
        block(0, 2.37, sign * 7.16, 3.38, 4.23, 0.15, red);
        block(0, 4.63, sign * 7.64, 4.76, 0.28, 1.7, slate.tile);
        sash(block, 0, 7.24, sign * 7, sign, 2.22, 2.73);
      }
    }
    if (main) {
      for (const x of [-4.8, -1.6, 1.6, 4.8])
        for (const y of [2.71, 6.55, 10.33]) sash(block, x, y, -7, -1);
    }
  });
  return hall;
}

function lawn(group) {
  const random = seededRandom(1902);
  craft(group, ({ block, puff, line }) => {
    block(0, 0, 18, 110, 0.4, 100, 0x708d43);
    block(0, 0.2, 13.16, 78, 0.055, 8.2, 0xab9c85);
    block(0, 0.205, 41.8, 4.9, 0.09, 52.4, 0xc1b296);
    for (let i = 0; i < 43; i++) block(0, 0.251, 16.4 + i * 1.2, 4.9, 0.016, 0.033, 0x897f6d);
    for (const sign of sides) {
      block(sign * 30, 0.2, 40, 4.8, 0.075, 56, 0xbdaa8b);
      block(sign * 15, 0.215, 63.4, 28, 0.05, 3.3, 0xbfb194);
      block(sign * 34, 0.22, 34, 7, 0.07, 4.8, 0xc2b49e);
      for (const x of [2.58, 27.53]) {
        block(sign * x, 0.255, 39.49, 0.19, 0.12, 43.95, 0xd4ceb4);
        for (let j = 0; j < 30; j++) {
          const z = j * 1.47 + 18.3;
          puff(sign * (x === 2.58 ? 3.19 : 26.89), 0.44, z, 0.72, 0.43 + random() * 0.13, 1.06,
            j % 3 ? 0x416333 : 0x56783c);
        }
      }
      for (let j = 0; j < 16; j++) {
        const x = sign * (5.36 + j * 1.33);
        puff(x, 0.62, 17.84, 1.06, 0.53, 0.85, 0x446732);
        for (let i = 0; i < 5; i++) {
          puff(x + random() - 0.5, 1.1, 17.63 + random() * 0.76, 0.21, 0.17, 0.18,
            j % 4 < 2 ? 0xcd4132 : 0xe6ab35);
        }
      }
      for (const z of [22, 38, 54]) {
        const x = sign * 5.17;
        block(x, 0.61, z, 0.41, 0.85, 0.41, 0x393a32);
        block(x, 2.14, z, 0.136, 3.58, 0.136, 0x273131);
        for (const d of sides) {
          line([x, 3.32, z], [x + d * 0.62, 3.8, z], 0.063, 0x263934);
          puff(x + d * 0.62, 4.03, z, 0.253, 0.31, 0.253, 0xffedc2);
        }
        puff(x, 4.24, z, 0.305, 0.385, 0.305, 0xfff4d6);
      }
    }
  });
  trees(group, () => 0.2, (plant, rand) => {
    for (const sign of sides) {
      for (let i = 0; i < 7; i++) {
        const z = 21 + i * 6.25;
        plant(sign * 24.4, z, 8 + 4 * rand(), i % 3 === 0 ? 'gold' : 'canopy');
        plant(sign * 34.5, z + 2, 8.5, 'cypress');
      }
      for (let i = 0; i < 6; i++) plant(sign * (9 + i * 4.25), 8.6, 3.9 + rand() * 3.5, 'cypress');
      for (let i = 0; i < 9; i++) plant(sign * (38 + rand() * 12), -24 + i * 4.3, 11 + rand() * 6);
    }
    for (let i = -7; i <= 7; i++) plant(i * 6.28, -20 - rand() * 6, 12 + rand() * 4);
  });
}

export function createNju() {
  const group = new THREE.Group();
  lawn(group);
  academicHall(group, true);
  northTower(group);
  const east = academicHall(group, false);
  east.position.set(44, 0, 34);
  east.rotation.y = -Math.PI / 2;
  const west = east.clone();
  west.position.x = -44;
  west.rotation.y = Math.PI / 2;
  group.add(west);
  return group;
}
