import * as THREE from 'three';
import { craft, inscription } from '../craft.js';
import { grey, lanterns, lane } from './streetscape.js';
import { finish, mesh, roof } from '../zhongshan/architecture.js';
import { instances } from '../../core/batches.js';

// Keep the water-facing relief shallow. Raised scales follow the changing
// tangent of the dragon, with a darker edge below each row.
export function carvedDragons(parent) {
  const scales = [],
    beads = [];
  craft(parent, ({ puff, line }) => {
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3(
        [
          [3.1, 4.6],
          [5.5, 6],
          [8.2, 3.6],
          [11, 2.3],
          [13, 5.5],
          [16, 5.8],
          [19, 3.6],
          [21.7, 4.8],
        ].map(([x, y]) => new THREE.Vector3(x * s, y, -1.07)),
      );
      for (let j = 0; j < 96; j++) {
        const t = (j + 0.5) / 96,
          p = curve.getPointAt(t),
          dir = curve.getTangentAt(t);
        for (let k = -1; k <= 1; k++) {
          const v = k * 0.293;
          scales.push({
            x: p.x - v * dir.y * s,
            y: p.y + v * dir.x * s,
            z: -1.55 + Math.abs(k) * 0.095,
            w: 0.176,
            h: 0.143,
            d: 0.086,
            color: (j + k) % 2 ? 0xf6b33e : 0xffda65,
          });
        }
        if (j % 2 === 0) {
          const side = s * Math.sign(dir.x);
          const a = [p.x - dir.y * 0.37 * side, p.y + dir.x * 0.37 * side, -1.21];
          line(a, [a[0] + 0.25 * s, a[1] + 0.29, -1.23], 0.069, 0xffba42);
        }
      }
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5;
        const x = (3.9 + 0.53 * Math.cos(angle)) * s,
          y = 4.92 + 0.6 * Math.sin(angle);
        line([x, y, -1.23], [x + s * 0.8, y + Math.sin(angle) * 0.32, -1.38], 0.133, 0xe4962d);
      }
      puff(2.58 * s, 4.42, -1.53, 0.62, 0.31, 0.49, 0xffca62);
      puff(2.29 * s, 4.57, -1.72, 0.23, 0.18, 0.32, 0xeb9f35);
      line([2.4 * s, 4.02, -1.76], [3.43 * s, 3.97, -1.54], 0.083, 0xffc654);
      for (const x of [2.39, 2.72, 2.94])
        line([x * s, 4.3, -1.86], [x * s, 4.1, -1.82], 0.044, 0xfff1bc);
      line([2.74 * s, 5.04, -1.78], [3.63 * s, 5.48, -1.79], 0.096, 0xffda66);
      for (const [x, y] of [
        [8.5, 6.11],
        [16.6, 2.08],
        [20, 5.69],
        [6.9, 1.49],
      ]) {
        for (let k = 0; k < 3; k++)
          puff((x + k * 0.49) * s, y + Math.sin(k * 2) * 0.22, -0.91, 0.59, 0.27, 0.15, 0xd9882c);
      }
    }
    for (let j = 0; j < 18; j++) {
      const a = (j * Math.PI) / 9;
      beads.push({
        x: 1.54 * Math.cos(a),
        y: 4.1 + 1.54 * Math.sin(a),
        z: -1.27,
        w: 0.105,
        h: 0.105,
        d: 0.11,
        color: 0xffdb6a,
      });
    }
  });
  const gold = new THREE.MeshStandardMaterial({
    emissive: 0xd57514,
    emissiveIntensity: 0.42,
    roughness: 0.46,
  });
  instances(parent, new THREE.SphereGeometry(1, 7, 5), gold, [...scales, ...beads]);
}

export function gateStonework(parent) {
  craft(parent, ({ block, puff, line }) => {
    for (const x of [-8, -4.8, -1.6, 1.6, 4.8, 8]) {
      for (const [y, w, h] of [
        [0.24, 1.16, 0.49],
        [0.7, 0.84, 0.24],
        [3.6, 0.98, 0.22],
        [5.22, 0.94, 0.24],
        [6.37, 0.91, 0.18],
      ])
        block(x, y, 0, w, h, w, 0xd6cec0);
      puff(x, 6.89, 0, 0.42, 0.48, 0.4, 0xc3c1ac);
      for (const s of [-1, 1]) {
        line([x, 1.75, 0.24 * s], [x, 0.54, 1.09 * s], 0.22, 0xb5af9f);
        block(x, 0.39, 0.92 * s, 0.62, 0.71, 0.48, 0xccc8b5);
      }
    }
    for (const x of [-6.4, -3.2, 3.2, 6.4])
      for (let i = -3; i <= 3; i++) block(x + i * 0.334, 2.28, 0, 0.086, 2.81, 0.17, 0x962d1f);
    for (const u of [-1, 1]) {
      for (const y of [0.7, 2.96, 3.49]) block(u * 4.83, y, 0, 6.26, 0.14, 0.34, 0x8e281d);
      for (let j = 0; j < 10; j++) block(u * (1.82 + j * 0.63), 4.4, 0.43, 0.39, 0.6, 0.06, 0x344e48);
    }
    for (const y of [3.88, 5]) block(0, y, 0, 17.66, 0.125, 1.07, 0xc5a667);
  });
}

function boat() {
  const group = new THREE.Group();
  craft(group, ({ block, line, puff }) => {
    block(0, 0.67, 0, 12.6, 1.08, 3.44, 0x582917);
    block(0, 1.15, 0, 13, 0.13, 3.61, 0xe4ab46);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++)
        block(s * (6.48 + i * 0.41), 0.67 + i * 0.11, 0, 0.47, 1.1, 3.37 - i * 0.49, 0x5a2819);
      for (let x = -5; x <= 5; x++) {
        block(x, 2.19, s * 1.49, 0.14, 2.11, 0.14, 0x8e2814);
        if (x < 5) block(x + 0.5, 2.19, s * 1.42, 0.97, 1.72, 0.13, 0x8a7961);
        puff(x, 3.12, s * 1.92, 0.19, 0.25, 0.185, 0xe14618);
      }
      for (let j = 0; j < 6; j++)
        line(
          [-5.6, 3.31 + 0.135 * j, s * (1.98 - 0.33 * j)],
          [5.6, 3.31 + 0.135 * j, s * (1.98 - 0.33 * j)],
          0.192,
          0x43444a,
        );
    }
  });
  return group;
}

export function qinhuaiBank(source) {
  const group = new THREE.Group();
  const court = source.getObjectByName('street-model').clone();
  court.scale.setScalar(1.25);
  court.position.set(0, -1.02, 22);
  const hall = court.getObjectByName('great-hall');
  hall.position.z = -54;
  for (const name of ['confucius', 'burner']) {
    const part = court.getObjectByName(name);
    part.position.z -= 24.2;
  }
  group.add(court);
  const wall = source.getObjectByName('dragon-screen').clone();
  wall.scale.set(110 / 48, 1.1, 1.27);
  wall.position.set(11, 0, 103);
  group.add(wall);
  const surface = new THREE.PlaneGeometry(83, 105).rotateX(-Math.PI * 0.5);
  const uv = surface.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 96, uv.getY(i) * 119);
  mesh(group, surface, finish(0xbfb7a6, 'stone'), 0, -0.04, -12).castShadow = false;
  const points = [];
  const shops = [];
  for (const side of [-1, 1]) {
    const row = new THREE.Group();
    row.position.set(11 + 56 * side, 0, 104);
    row.rotation.y = (-side * Math.PI) / 2;
    group.add(row);
    shops.push(lane(row, { length: 33, half: 0, start: 0, sides: [side] }));
  }
  craft(group, ({ block, line, puff }) => {
    block(11, 0.24, 104.56, 178, 0.66, 8.92, 0x8f8c7d);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = s * (18.6 + i * 9),
          z = 32 - 6 * (i % 2);
        block(x, 0.27, z, 2.91, 0.63, 2.83, 0xbcb29c);
        line([x, 0, z], [x, 6, z], 0.32, 0x5b3722);
        for (let j = 0; j < 12; j++) {
          const u = x + Math.cos(j * 2.4) * 3,
            v = z + Math.sin(j * 2.4) * 3;
          line([x, 3.74, z], [u, 6.66, v], 0.13, 0x5b3928);
          puff(u, 7.6 + Math.cos(j), v, 2.73, 2.24, 2.89, j % 2 ? 0x667c35 : 0x899947, j);
          if (j % 3 === 0) points.push([u, 4.74, v, 0.41]);
        }
      }
    block(0, -0.09, 33, 86, 0.24, 21, 0xd3c9b0);
    block(12, -0.13, 43.92, 78, 0.29, 5.9, 0xbfb59c);
    for (const s of [-1, 1]) {
      const wing = new THREE.Group();
      roof(wing, 38, 9.6, 6, 3, grey);
      wing.rotation.y = (-s * Math.PI) / 2;
      wing.position.set(s * 28, 0, -28);
      group.add(wing);
      block(s * 28, 2.92, -28, 7.11, 5.99, 36, 0x923420);
      for (let i = 0; i < 13; i++) {
        const z = -11 - i * 2.8;
        block(s * 24.26, 2.91, z, 0.23, 4.7, 2.3, 0x37281f);
        block(s * 23.6, 2.98, z - 1.37, 0.29, 5.99, 0.31, 0x912e1f);
        if (i % 2 === 0) points.push([s * 23.4, 4.22, z, 0.39]);
      }
      for (let j = 0; j < 7; j++) {
        const x = s * (7.35 + j * 1.81);
        block(x, 2.32, -33.21, 0.28, 1.34, 0.28, 0xd5cbb5);
        puff(x, 3.07, -33.21, 0.2, 0.27, 0.2, 0xeee1c9);
        if (j) for (const y of [2.07, 2.77]) block(x - s * 0.905, y, -33.21, 1.83, 0.16, 0.19, 0xcdc6b8);
      }
      for (let i = 0; i < 4; i++) {
        const x = s * (2 + i * 4.06);
        block(x, 6.62, -35.04, 0.49, 9.87, 0.51, 0xb03c24);
        block(x, 2.03, -35.04, 0.78, 0.63, 0.79, 0xc9c0b1);
        points.push([x, 9.42, -34.09, 0.56]);
      }
      line([s * 7.14, 0.25, -28.34], [s * 7.14, 2, -33.25], 0.23, 0xc4baa7);
      block(s * 7.14, 0.61, -28.34, 0.48, 1.21, 0.48, 0xe4d9c4);
      for (let j = 0; j < 7; j++) {
        block(s * 22, 2.25, 6 - j * 6, 0.18, 4.51, 0.18, 0x492f1d);
        points.push([s * 22, 4.69, 6 - j * 6, 0.52]);
      }
    }
    for (let j = 0; j < 10; j++) block(0, 0.09 + j * 0.173, -28.55 - j * 0.48, 14, 0.18, 0.49, 0xdad3c2);
    // White carved quay, low enough to look over from the pedestrian path.
    for (let i = 0; i < 42; i++) {
      if (i > 24 && i < 31) continue;
      const x = -24 + i * 1.9,
        z = 44 + (x + 24) * 0.048;
      block(x, 0.53, z, 0.28, 1.16, 0.29, 0xc3b9a3);
      puff(x, 1.23, z, 0.19, 0.23, 0.19, 0xe9ddbe);
      if (i) for (const y of [0.26, 0.89]) line([x - 1.9, y, z - 0.091], [x, y, z], 0.082, 0xddd0b2);
    }
    for (let i = 0; i < 39; i++) points.push([-42 + i * 2.76, 8.48, 101.04, 0.39]);
    for (const s of [-1, 1])
      for (let i = 0; i < 12; i++) block(11 + s * (i * 4.53 + 2.2), 0.56, 101, 4.54, 1.18, 2, 0x837666);
    block(28, 0.19, 47, 25, 0.76, 8, 0x816044);
  });
  const quay = inscription('秦淮画舫', 5.51, 1.16, 28, 3.31, 43.21, '#ffdf96', '#331d10');
  quay.rotation.y = Math.PI;
  group.add(quay);
  craft(group, ({ block }) => {
    for (const side of [-1, 1]) block(28 + side * 2.66, 1.86, 43.36, 0.21, 3.8, 0.24, 0x713224);
    block(28, 4.02, 43.46, 6.61, 0.33, 1.05, 0x4b4a45);
  });
  const vessel = boat();
  group.add(vessel);
  const lamps = lanterns(group, points);
  let time = 0;
  return {
    group,
    update(night, dt) {
      time += dt;
      vessel.position.set(
        10 + Math.sin(time * 0.091) * 30,
        0.03 + Math.sin(time) * 0.067,
        66 + Math.cos(time * 0.091) * 8,
      );
      vessel.rotation.y = Math.atan2(8 * Math.sin(time * 0.091), 30 * Math.cos(time * 0.091));
      for (const update of shops) update(night);
      lamps(night);
    },
  };
}
