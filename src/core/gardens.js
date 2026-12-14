import * as THREE from 'three';
import { instances } from './batches.js';
import { seededRandom } from './districts.js';
import { streetModels } from '../data/places.js';

// Reserve a clear approach in front of the camera, including the side arches.
export function clearView(x, z) {
  for (const p of streetModels) {
    if (!p.walk) continue;
    const [dx, dz] = p.portrait || p.walk;
    const t = Math.min(1, Math.max(0, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz)));
    const width = p.id === 'presidential_palace' ? 18 : 12;
    if (Math.hypot(x - p.x - dx * t, z - p.z - dz * t) < width * (1 - t) + 5) return false;
  }
  return true;
}

// Small, stylised forecourts. Distances are local to each landmark, in metres.
const approaches = {
  baoen_temple: [27, 90, 10],
  yuejiang_tower: [47, 88, 8],
  jiming: [0, 0, 0], // The temple builds its own terraced garden.
  presidential_palace: [6, 15, 32],
  nanbo: [58, 106, 18],
};

export function gardens(group, terrain, free) {
  const stone = [],
    leaves = [],
    wood = [],
    lamps = [];
  const random = seededRandom(3816);
  for (const p of streetModels) {
    const approach = approaches[p.id];
    if (!approach) continue;
    const [from, to, width] = approach;
    const angle = p.angle || 0,
      sin = Math.sin(angle),
      cos = Math.cos(angle);
    const at = (u, v) => ({ x: p.x + u * cos + v * sin, z: p.z - u * sin + v * cos, angle });
    for (let i = from; i < to; i++) {
      const pos = at(0, i + 0.5);
      if (terrain(pos.x, pos.z) === 1) continue;
      stone.push({ ...pos, y: 0.028, h: 0.05, w: width, d: 0.98, color: i % 4 ? 0xd5cbb8 : 0xb3ada0 });
      for (const sign of [-1, 1]) {
        const offset = width / 2 + 0.6;
        stone.push({
          ...at(sign * offset, i + 0.5),
          y: 0.08,
          h: 0.16,
          w: 1.14,
          d: 0.996,
          color: 0x9e9789,
        });
        if (i % 6 === 1) {
          const base = at(sign * offset, i);
          stone.push({ ...base, y: 0.43, h: 0.82, w: 0.48, d: 0.48, color: 0x545951 });
          lamps.push({ ...base, y: 0.94, h: 0.22, w: 0.45, d: 0.45 });
          stone.push({ ...base, y: 1.1, h: 0.1, w: 0.6, d: 0.6, color: 0x465252 });
        }
        if (i % 2 === 0)
          leaves.push({
            ...at(sign * (offset + 1.8), i),
            y: 0.4,
            w: 1.2,
            h: 0.66,
            d: 1.6,
            color: 0x688344,
          });
      }
    }
    // Open up the centre and frame the view with two rows of trees.
    for (const sign of [-1, 1])
      for (let v = from; v < to; v += 9) {
        const pos = at(sign * (width / 2 + 7), v);
        if (terrain(pos.x, pos.z) === 0 || terrain(pos.x, pos.z) === 3) tree(pos, 1);
      }
    // Preserve actual road gaps within the green polygons.
    for (let i = 0; i < 1100; i++) {
      const x = p.x + random() * 540 - 270,
        z = p.z + random() * 540 - 270;
      if (
        Math.hypot(x - p.x, z - p.z) < to + 7 ||
        (p.id === 'jiming' && x > 493 && x < 705 && z > -2100 && z < -1730) ||
        terrain(x, z) !== 3 ||
        !free(x, z) ||
        !clearView(x, z)
      )
        continue;
      tree({ x, z }, 0.76 + random() * 0.8);
    }
  }
  function tree(pos, size) {
    wood.push({ ...pos, y: 2.1 * size, w: 0.42 * size, h: 4.2 * size, d: 0.42 * size });
    const color = [0x497548, 0x75934e, 0x31614d, 0x937d3b, 0xb25b27][Math.floor(random() * 5)];
    for (let j = 0; j < 3; j++)
      leaves.push({
        x: pos.x + (j - 1) * 1.42 * size,
        z: pos.z + (j % 2) * size,
        y: (4.1 + (j % 2) * 1.7) * size,
        w: size * 2.2,
        h: size * 2.48,
        d: size * 2.4,
        color,
      });
  }
  const box = new THREE.BoxGeometry();
  instances(group, box, new THREE.MeshLambertMaterial(), stone, true);
  instances(group, box, new THREE.MeshLambertMaterial({ color: 0x5a4334 }), wood, true);
  const foliage = new THREE.MeshLambertMaterial();
  instances(group, new THREE.IcosahedronGeometry(1), foliage, leaves, true);
  const bulbs = new THREE.MeshLambertMaterial({ color: 0xfff2ba, emissive: 0xffac54 });
  instances(group, box, bulbs, lamps);
  return (night, summer) => {
    bulbs.emissiveIntensity = night * 3;
    foliage.color.setHex(summer ? 0x99fd9a : 0xffebcc);
  };
}
