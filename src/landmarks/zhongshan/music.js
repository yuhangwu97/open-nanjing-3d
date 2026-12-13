import * as THREE from 'three';
import { craft } from '../craft.js';
import { stageGround, sectorRadius, seatStart } from '../../data/zhongshan.js';
import { seededRandom } from '../../core/districts.js';
import { trees } from './garden.js';
import { grid, finish } from './architecture.js';

const stone = 0xe4d7bb,
  coping = 0xfff4e2;
const xy = (a, r) => [r * Math.sin(a), r * Math.cos(a)];
function terraces(group) {
  function band(r0, r1, color, dy, lo = -Math.PI / 2, hi = Math.PI / 2, pattern = 'plain') {
    grid(
      group,
      64,
      1,
      (u, v) => {
        const [x, z] = xy(lo + (hi - lo) * u, r0 + (r1 - r0) * v);
        return [x, stageGround(x, z) + dy, z];
      },
      finish(color, pattern),
    ).castShadow = false;
  }
  for (const sign of [-1, 1]) {
    grid(
      group,
      42,
      8,
      (u, v) => {
        const x = sign * 60 * u,
          z = -7 * v;
        return [x, stageGround(x, z), z];
      },
      finish(0x718341),
    ).castShadow = false;
  }
  band(0, seatStart, 0xc4b896, 0);
  band(seatStart, 44.5, 0x83983d, 0);
  band(44.5, 49, 0xc6b99b, 0);
  band(49, 60, 0x657c3a, 0);
  for (let i = -6; i <= 6; i++) {
    const a = (i * Math.PI) / 12;
    band(seatStart, 44.5, 0xd7cfb4, 0.026, a - 0.019, a + 0.019, 'stone');
  }
  for (let j = 1; j <= 3; j++) {
    const r = seatStart + j * 7.2;
    band(r - 0.46, r + 0.46, 0xd7cfb4, 0.052, undefined, undefined, 'stone');
  }
  const rand = seededRandom(183);
  craft(group, ({ line, puff, block }) => {
    for (let i = 0; i <= 36; i++) {
      const a = (i * Math.PI) / 36 - Math.PI / 2;
      for (const r of [sectorRadius - 2, sectorRadius + 1.5]) {
        const [x, z] = xy(a, r);
        block(x, 7.06, z, 0.39, 3.8, 0.39, coping, a);
        block(x, 5.51, z, 0.62, 0.52, 0.6, stone, a);
        block(x, 8.68, z, 0.61, 0.38, 0.64, stone, a);
        const [u, v] = xy(a + Math.PI / 36, r);
        if (i < 36) line([x, 8.99, z], [u, 8.99, v], 0.2, stone);
      }
      if (i === 36) continue;
      for (let k = 0; k < 5; k++) {
        const t = a + (k * Math.PI) / 180;
        const [x, z] = xy(t, sectorRadius);
        block(x, 9.2, z, 0.21, 0.17, 5.63, 0xc2b594, t);
        puff(x, 9.46, z, 1.7, 0.74, 2.9, rand() < 0.4 ? 0x567839 : 0x749244, t);
        for (let j = 0; j < 4; j++) {
          const [u, v] = xy(t + rand() * 0.02, 44 + rand() * 1.2);
          puff(u, 8.97, v, 0.18, 0.28 + rand() * 0.63, 0.22, rand() > 0.56 ? 0x9f81bf : 0xd3afe3);
        }
      }
    }
  });
}

function stage(group) {
  // The sound reflector curves around the performer, with a stepped fret border.
  const wall = (x) => -10.82 + x * x * 0.046;
  const radius = 12.67;
  const lip = (x) => 0.35 + 4.42 * Math.sqrt(Math.max(0, 1 - (x / 9.46) ** 2));
  grid(
    group,
    96,
    1,
    (u, v) => {
      const x = 18.92 * (u - 0.5);
      return [x, 2.83, v * lip(x)];
    },
    finish(0xad8563),
  ).castShadow = false;
  craft(group, ({ block, line, puff }) => {
    for (let i = -41; i <= 41; i++) {
      const x = i * 0.201,
        z = wall(x);
      block(x, 7.41, z, 0.31, 9.52, 0.56, stone, -Math.atan(0.092 * x));
      for (const [y, d, col] of [
        [3.49, 0.74, 0xa09279],
        [9.82, 0.25, 0xb69e74],
        [11.49, 0.29, 0xb39c73],
        [12.01, 0.32, coping],
      ]) {
        block(x, y, z, 0.31, d, 1.09, col, -Math.atan(0.092 * x));
      }
    }
    for (let i = -35; i <= 35; i++) {
      const x = i * 0.22,
        z = wall(x);
      const h = 1.92 * Math.max(0, 1 - (x / 7.5) ** 2);
      block(x, 11.85 + h * 0.5, z, 0.34, h + 0.1, 0.67, stone, -Math.atan(0.092 * x));
      block(x, 12.17 + h, z, 0.37, 0.44, 1.25, coping, -Math.atan(0.092 * x));
    }
    for (let i = -9; i <= 9; i++) {
      const x = i * 0.867,
        z = wall(x) + 0.38;
      block(x, 10.66, z, 0.65, 0.72, 0.26, coping, -Math.atan(0.092 * x));
      block(x, 10.66, z + 0.124, 0.34, 0.41, 0.17, 0xb19e7b, -Math.atan(0.092 * x));
      block(x, 10.61, z + 0.21, 0.19, 0.16, 0.081, coping);
    }
    for (const x of [-5.7, 0, 5.7]) {
      const z = wall(x) + 0.43;
      puff(x, 8.17, z, 0.79, 0.83, 0.72, 0xd0a665);
      puff(x, 8, z + 0.58, 0.48, 0.35, 0.44, 0xcbb176);
      for (const s of [-1, 1]) {
        line([x + 0.31 * s, 8.6, z], [x + 0.7 * s, 9.19, z + 0.28], 0.122, 0xc8a860);
        puff(x + s * 0.29, 8.34, z + 0.61, 0.099, 0.084, 0.098, 0x5c543b);
      }
    }
    for (const s of [-1, 1]) {
      block(s * 8.23, 7.41, -7.57, 1.07, 9.52, 1.11, 0xc7b48d);
      block(s * 8.23, 12.04, -7.57, 1.59, 0.51, 1.71, coping);
      for (let j = 0; j < 14; j++)
        block(s * 10.41, 1.375 - j * 0.096, -6.54 + j * 0.46, 2.37, 2.75 - j * 0.193, 0.47, 0xad9c83);
    }
    block(0, 1.33, -5.41, 18.91, 2.65, 11.47, 0xb39e7c);
    for (let i = 0; i < 34; i++)
      block(0, 2.74, -10.92 + i * 0.34, 19, 0.18, 0.337, i % 3 ? 0xa78161 : 0xa6866b);
    for (let i = 0; i < 64; i++) {
      const x = 9.46 * Math.cos((i * Math.PI) / 64),
        u = 9.46 * Math.cos(((i + 1) * Math.PI) / 64);
      for (const [y, r, col] of [
        [1.13, 1.13, i % 2 ? 0xad9672 : 0xbcaa8d],
        [2.48, 0.21, 0x846a50],
        [2.75, 0.08, coping],
      ]) {
        const dz = lip(u) - lip(x);
        block(
          (u + x) / 2,
          y,
          (lip(x) + lip(u)) / 2,
          Math.hypot(x - u, dz) + 0.01,
          r * 2,
          0.22,
          col,
          Math.atan2(dz, x - u),
        );
      }
    }
    for (let j = 0; j < 64; j++) {
      const point = (i) => [...xy((i * Math.PI) / 64 - Math.PI / 2, radius)];
      const [x, z] = point(j),
        [u, v] = point(j + 1);
      line([x, 0.21, z], [u, 0.21, v], 0.26, stone);
      line([x, 0.49, z], [u, 0.49, v], 0.32, coping);
    }
  });
  // Crescent pool between the convex stage apron and the curved bank.
  const edge = (x) => 5.92 * (1 - (x / radius) ** 2);
  grid(
    group,
    72,
    1,
    (u, v) => {
      const x = radius * (2 * u - 1),
        z = edge(x);
      return [x, 0.2, z + v * (Math.sqrt(Math.max(0, radius ** 2 - x ** 2)) - z)];
    },
    finish(0x438f93),
  ).castShadow = false;
  grid(
    group,
    64,
    1,
    (u, v) => {
      const x = radius * (2 * u - 1);
      return [x, 0.42, edge(x) * v];
    },
    finish(0xcbb594, 'stone'),
  ).castShadow = false;
  craft(group, ({ line, puff }) => {
    const r = seededRandom(43);
    for (let i = 0; i < 64; i++) {
      const x = radius * (i / 32 - 1),
        u = x + radius / 32;
      line([x, 0.34, edge(x)], [u, 0.34, edge(u)], 0.22, 0xc4ad89);
      if (i % 3 === 0) continue;
      const a = (r() - 0.5) * 2.74;
      const [q, z] = xy(a, radius - 1 - r() * 1.22);
      puff(q, 0.237, z, 0.3, 0.041, 0.23, 0x739f59, a);
      if (r() < 0.19) puff(q, 0.32, z, 0.145, 0.159, 0.136, 0xffcac7);
    }
  });
}

export function musicPark() {
  const group = new THREE.Group();
  terraces(group);
  stage(group);
  trees(group, stageGround, (plant, r) => {
    for (let i = 0; i < 125; i++) {
      const a = Math.PI * (r() - 0.5),
        rad = 52 + r() * 14;
      plant(...xy(a, rad), 11 + r() * 9);
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 11; j++) plant(side * (18 + j * 3.6), -9 - r() * 8, 11 + r() * 8);
    }
    for (let i = 0; i < 164; i++) plant((r() - 0.5) * 96, -25 - r() * 28, 13 + r() * 15);
  });
  const rand = seededRandom(971);
  // Perched along the edge of the pool.
  craft(group, ({ puff, line }) => {
    for (let i = 0; i < 30; i++) {
      const t = (rand() - 0.5) * 2.68;
      const [x, z] = xy(t, 12.67);
      const y = 1.01,
        side = rand() < 0.5 ? -1 : 1;
      puff(x, y, z, 0.23, 0.137, 0.12, 0xf9f5ee);
      puff(x + side * 0.15, y + 0.135, z, 0.091, 0.111, 0.096, 0xfdfbf5);
      puff(x + side * 0.249, y + 0.13, z, 0.052, 0.026, 0.027, 0xac7547);
      line([x, y, z], [x - 0.33 * side, y + 0.083, z], 0.052, 0xe5ded2);
    }
  });
  return group;
}

// A small flock circles above the apron. One batch for the bodies and two
// for the articulated wings keep the animation independent of the bird count.
export function doveFlight(group) {
  const count = 16;
  const material = new THREE.MeshStandardMaterial({ color: 0xfffdf5, side: THREE.DoubleSide });
  const wing = new THREE.BufferGeometry();
  wing.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [0, 0, -0.1, 0, 0, 0.13, 0.23, 0, 0.15, 0.27, 0, -0.11, 0.5, -0.075, -0.175, 0.39, -0.03, 0.038],
      3,
    ),
  );
  wing.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 5, 3, 5, 4]);
  wing.computeVertexNormals();
  const torso = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), material, count * 2);
  const wings = new THREE.InstancedMesh(wing, material, count);
  // Reflect the other wing in vertex space (negative instance scales break culling).
  const right = wing.clone().scale(-1, 1, 1);
  const rightWings = new THREE.InstancedMesh(right, material, count);
  for (const part of [torso, wings, rightWings]) {
    group.add(part);
    part.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 7, 6), 19);
  }
  const frame = new THREE.Object3D(),
    local = new THREE.Object3D(),
    matrix = new THREE.Matrix4();
  let time = 0;
  return (dt) => {
    time += dt;
    for (let i = 0; i < count; i++) {
      const a = i * 2.39 + time * (0.53 + 0.021 * (i % 6)),
        rx = 7 + (i % 5),
        rz = 4 + (i % 4);
      frame.position.set(
        rx * Math.sin(a),
        6.6 + Math.sin(a * 2 + i) * 1.65 + (i % 4),
        5.6 + rz * Math.cos(a),
      );
      frame.rotation.set(0, Math.atan2(rx * Math.cos(a), -rz * Math.sin(a)), 0.24, 'YXZ');
      frame.updateMatrix();
      const add = (batch, index, z, y, w, h, d, angle = 0) => {
        local.position.set(0, y, z);
        local.rotation.z = angle;
        local.scale.set(w, h, d);
        local.updateMatrix();
        batch.setMatrixAt(index, matrix.multiplyMatrices(frame.matrix, local.matrix));
      };
      const flap = 0.34 + 0.79 * Math.sin(29 * time + i * 3.62);
      add(torso, i * 2, 0, 0, 0.104, 0.106, 0.265);
      add(torso, i * 2 + 1, 0.216, 0.052, 0.073, 0.08, 0.084);
      add(wings, i, 0, 0.06, 1, 1, 1, flap);
      add(rightWings, i, 0, 0.06, 1, 1, 1, -flap);
    }
    for (const batch of [torso, wings, rightWings]) batch.instanceMatrix.needsUpdate = true;
  };
}
