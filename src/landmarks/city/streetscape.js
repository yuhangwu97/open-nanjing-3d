import * as THREE from 'three';
import { craft, inscription } from '../craft.js';
import { instances } from '../../core/batches.js';
import { roof, finish, mesh } from '../zhongshan/architecture.js';
import { seededRandom } from '../../core/districts.js';
export const grey = { tile: 0x465057, ridge: 0x303f43, wood: 0x723424, band: 0x25574f, edge: 0xd9a557 };
export function lanterns(group, points) {
  const cloth = new THREE.MeshStandardMaterial({ color: 0xc02616, emissive: 0xff5312 });
  const shells = points.map(([x, y, z, r]) => ({ x, y, z, w: r, h: r * 1.28, d: r }));
  instances(group, new THREE.SphereGeometry(1, 10, 7), cloth, shells);
  craft(group, ({ block }) => {
    for (const [x, y, z, r] of points) {
      block(x, y + 1.6 * r, z, 0.039, r, 0.039, 0x593324);
      block(x, y - r * 1.8, z, r * 0.2, r * 1.14, r * 0.2, 0xd6892e);
      for (const s of [1, -1]) block(x, y + s * 1.15 * r, z, r * 0.98, 0.16 * r, r * 0.98, 0xe8b549);
    }
  });
  return (night) => {
    cloth.emissiveIntensity = 0.07 + night * 1.72;
  };
}

// Street runs along local -z. Each shop has its own gable height, bay width,
// timber frame and projecting sign. All walls, rafters and foliage share batches.
export function lane(group, { length = 110, half = 7, start = 4, sides = [-1, 1] } = {}) {
  const random = seededRandom(183);
  const labels = [
    '问渠茶馆',
    '金陵灯彩',
    '云锦',
    '剪纸',
    '箍桶铺',
    '秦淮糕团',
    '书坊',
    '雨花茶',
    '绒花',
    '城南小馆',
  ];
  const points = [];
  const panes = [];
  craft(group, ({ block, line, puff }) => {
    for (const s of sides) {
      const wall = s * half;
      for (let i = 0; i < Math.floor(length / 11); i++) {
        const z = -start - i * 11 - 5.5;
        const h = 5.8 + random() * 2.8;
        const stucco = [0xe7dcc4, 0xd4cdbc, 0xb6ac96, 0xe8decf][i % 4],
          timber = i % 3 === 2 ? 0x54332a : 0x71422b;
        const x = wall + s * 4;
        block(x, h * 0.5, z, 8, h, 10.99, stucco);
        block(x, 0.36, z, 8.29, 0.72, 11, 0x787266);
        // Two pitches, ridge tiles and stepped firewalls raised above the roof.
        block(x, h + 1.96, z, 0.48, 0.35, 11.2, 0x333d42);
        for (const k of [-1, 1])
          for (let j = 0; j < 10; j++) {
            block(
              x + k * (j + 0.5) * 0.51,
              h + 1.87 - j * 0.206,
              z,
              0.562,
              0.28,
              11,
              j % 2 ? 0x455158 : 0x3d494c,
            );
          }
        for (let j = 0; j < 3; j++) {
          block(x, h + 0.39 + j * 0.82, z + 5.42, 9.03 - j * 2.81, 0.9, 0.36, stucco);
          block(x, h + 0.86 + j * 0.82, z + 5.42, 9.48 - j * 2.81, 0.21, 0.56, 0x3e4c51);
        }
        for (let b = -2; b <= 2; b++) {
          const v = z + b * 2.09;
          block(wall, 0.5 * 3.46, v, 0.42, 3.46, 1.96, timber);
          for (const y of [2.03, h - 1.51]) {
            const f = wall - s * 0.23;
            panes.push({
              x: f,
              y,
              z: v,
              w: 0.14,
              h: 1.56,
              d: 1.67,
              color: (b + i) % 3 ? 0x584336 : 0x283739,
            });
            for (let j = -2; j <= 2; j++)
              block(f - 0.106 * s, y, v + j * 0.32, 0.115, 1.66, 0.058, timber);
            for (const dy of [-0.81, 0.39, 0.81])
              block(f - 0.118 * s, y + dy, v, 0.13, 0.088, 1.84, timber);
          }
          block(wall - 0.44 * s, 1.72, v + 1.01, 0.26, 3.55, 0.22, timber);
          for (let k = -1; k <= 1; k++) {
            const zz = v + k * 0.62;
            line([wall, 3.93, zz], [wall - s * 1.28, 3.48, zz], 0.12, 0x465359);
          }
        }
        block(wall - s * 0.72, 3.45, z, 1.44, 0.16, 10.92, 0x352a26);
        for (const dy of [-0.29, 0.29]) block(wall - 0.39 * s, dy + 2.92, z, 0.14, 0.1, 10.84, timber);
        const sign = inscription(
          labels[(2 * i + (s === 1 ? 0 : 1)) % labels.length],
          3.95,
          0.77,
          wall - s * 0.58,
          3,
          z,
          '#ffe6a4',
          i % 2 ? '#34271d' : '#62301f',
        );
        sign.rotation.y = (-s * Math.PI) / 2;
        group.add(sign);
        for (const t of [-1, 1]) points.push([wall - 1.11 * s, 2.84, z + t * 3.91, 0.355]);
        if (i % 2 === 0) {
          const u = wall - 1.89 * s,
            v = z + 2.36;
          block(u, 2.51, v, 0.34, 5.12, 0.31, 0x513b2b);
          for (let j = 0; j < 6; j++) {
            const a = j * 2.4,
              dx = 2 * Math.sin(a),
              dz = 1.83 * Math.cos(a);
            line([u, 3.18, v], [u + dx, 5.4, v + dz], 0.116, 0x553c2d);
            puff(
              u + dx,
              5.96 + random() * 1.56,
              v + dz,
              1.96,
              2.4,
              2.27,
              [0x365637, 0x6d823d, 0x4f6a3b][j % 3],
              j,
            );
          }
          block(u, 0.22, v, 1.34, 0.42, 1.31, 0x958a7b);
        }
      }
    }
  });
  const windows = new THREE.MeshStandardMaterial({ emissive: 0xffb548 });
  instances(group, new THREE.BoxGeometry(), windows, panes);
  const light = lanterns(group, points);
  return (night) => {
    light(night);
    windows.emissiveIntensity = 0.07 + 0.92 * night;
  };
}

export function oldQuarter() {
  const group = new THREE.Group();
  const granite = 0xa6a597,
    trim = 0xcdcabe,
    shadow = 0x746f65,
    ink = 0x332d25;
  const stone = { tile: 0x505551, ridge: 0x5e605c, wood: 0x7c7f76, edge: 0xc7c3b7, band: 0x898b83 };
  const road = new THREE.PlaneGeometry(13.9, 128).rotateX(-Math.PI / 2);
  const uv = road.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 17, uv.getY(i) * 176);
  mesh(group, road, finish(0xb0a699, 'stone'), 0, 0.02, -54).castShadow = false;
  craft(group, ({ block, puff, line }) => {
    for (const s of [1, -1]) {
      for (const u of [3.47, 8.03]) {
        const x = u * s,
          h = u > 5 ? 8.8 : 13;
        block(x, h / 2, 0, 1, h, 1.08, granite);
        for (const [y, w, d] of [
          [0.24, 1.65, 3.84],
          [0.62, 1.42, 3.35],
          [1.02, 1.21, 2.52],
          [h - 0.78, 1.39, 1.37],
          [h, 1.49, 1.43],
        ])
          block(x, y, 0, w, 0.38, d, trim);
        for (const k of [-1, 1]) {
          line([x, 0.84, k * 1.46], [x, 2.56, 0.44 * k], 0.31, granite);
          puff(x, 1.3, k * 1.23, 0.38, 0.52, 0.43, trim);
        }
      }
      const x = s * 3.47;
      block(x, 4.9, 0.56, 0.92, 6.25, 0.16, ink);
      const verse = s > 0 ? '市井里巷尽染六朝烟水气' : '布衣将相共写千古大文章';
      group.add(inscription([verse], 0.66, 5.76, x, 4.92, 0.664, '#eac582'));
      for (const dx of [-0.432, 0.432]) block(x + dx, 4.91, 0.666, 0.035, 6.06, 0.04, 0xbc9353);
      for (let j = 0; j < 114; j++) {
        block(5.54 * s, 0.046, -j, 0.32, 0.055, 0.97, 0x726b62);
        block(5.92 * s, 0.046, -j, 0.13, 0.06, 1, 0x94897a);
      }
    }
    for (const [x, w, y] of [
      [0, 7.52, 12.45],
      [-5.76, 4.95, 8.67],
      [5.76, 4.95, 8.67],
    ]) {
      const main = !x;
      const c = new THREE.Group();
      c.position.x = x;
      group.add(c);
      roof(c, w + 1.87, 3.86, y, main ? 2.04 : 1.44, stone);
      const base = y - (main ? 4.44 : 3.1);
      block(x, (y + base) * 0.5, 0, w, y - base, 0.78, granite);
      for (const dy of [base, base + 0.96, y - 0.88]) {
        block(x, dy, 0, w + 0.28, 0.32, 1.35, trim);
        block(x, dy - 0.25, 0, w + 0.17, 0.16, 1.11, shadow);
      }
      for (let j = -4; j <= 4; j++) {
        const u = x + (j * w) / 10;
        block(u, y - 0.39, 0.55, 0.27, 0.76, 1.32, granite);
        block(u, y - 0.18, 0.78, 0.44, 0.17, 1.56, trim);
        for (const k of [1, -1]) {
          puff(u, base + 0.43, k * 0.42, 0.28, 0.28, 0.11, shadow);
          puff(u, base + 0.43, k * 0.51, 0.18, 0.18, 0.1, trim);
        }
      }
      if (!main)
        for (let j = -3; j <= 3; j++) block(x + j * 0.54, base + 1.62, 0, 0.14, 1.07, 1.11, shadow);
      if (main) {
        block(0, 10.26, 0, 6.8, 2.37, 1.17, shadow);
        block(0, 10.26, 0, 6.48, 2.11, 1.29, trim);
      }
    }
  });
  for (const s of [-1, 1]) {
    const title = inscription('老門東', 5.54, 1.98, 0, 10.29, 0.659 * s, '#332923');
    title.rotation.y = s < 0 ? Math.PI : 0;
    group.add(title);
  }
  const lights = [];
  craft(group, ({ block, line, puff }) => {
    for (const s of [-1, 1]) {
      // Cross-street shopfronts flank the stone arch at the lane mouth.
      for (let i = 0; i < 2; i++) {
        const u = s * (11.48 + i * 7.14),
          h = 7.7 + i;
        block(u, 0.35, -3.75, 7.19, 0.7, 1.5, shadow);
        for (let k = 0; k < 4; k++) {
          block(u, h + 0.71 * k, -3.76, 7.22 - 1.8 * k, 1, 0.7, 0xdcd2bb);
          block(u, h + 0.71 * k + 0.55, -3.76, 7.58 - 1.8 * k, 0.18, 0.98, 0x47494b);
        }
        block(u, 4, -3.9, 7.16, h, 1.24, 0xe2d7c0);
        for (let j = -2; j <= 2; j++) {
          const x = u + 1.28 * j;
          block(x, 2.1, -3.23, 1.21, 3.13, 0.28, 0x674125);
          block(x, 5.75, -3.22, 1.06, 1.75, 0.21, 0x3d352d);
          for (let k = -1; k <= 1; k++) block(x + k * 0.31, 5.75, -3.08, 0.055, 1.91, 0.16, 0x815132);
        }
        block(u, 4.24, -2.65, 7.32, 0.39, 2.13, 0x414444);
        for (let j = -1; j <= 1; j++) lights.push([u + 2.66 * j, 3.37, -1.69, 0.42]);
      }
      for (let i = 0; i < 2; i++) {
        const x = s * (14.7 + i * 6.68),
          z = 2 + i * 2.7;
        block(x, 0.24, z, 1.82, 0.46, 1.89, shadow);
        block(x, 3.79, z, 0.48, 7.55, 0.51, 0x624128);
        for (let k = 0; k < 8; k++) {
          const u = x + Math.cos(k * 2.4) * 2.87,
            v = z + Math.sin(k * 2.4) * 2.68;
          line([x, 4, z], [u, 7, v], 0.13, 0x523927);
          puff(u, 8.71 + Math.cos(k), v, 2.59, 2.71, 2.55, [0x527039, 0x889843, 0x647b37][k % 3], k);
          if (k % 2 === 0) lights.push([u, 5.74, v, 0.34]);
        }
      }
    }
  });
  const shops = lane(group),
    entrance = lanterns(group, lights);
  return {
    group,
    update(night) {
      shops(night);
      entrance(night);
    },
  };
}
