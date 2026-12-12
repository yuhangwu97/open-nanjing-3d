import * as THREE from 'three';
import { instances } from '../core/batches.js';
import { seededRandom } from '../core/districts.js';

// A compressed hillside leaves room for the level paths on the street layer.
export function lionHill(tower) {
  const group = new THREE.Group();
  tower.position.y = 12;
  group.add(tower);
  const hill = new THREE.Mesh(
    new THREE.CylinderGeometry(31, 48, 12.5, 20),
    new THREE.MeshLambertMaterial({ color: 0x607949, flatShading: true }),
  );
  hill.position.set(8, 5.75, 3);
  hill.scale.z = 0.89;
  hill.receiveShadow = true;
  group.add(hill);
  const trees = [],
    stairs = [];
  const random = seededRandom(172);
  for (let i = 0; i < 175; i++) {
    const angle = random() * 2 * Math.PI;
    const r = 32 + 16 * random();
    const x = 8 + r * Math.cos(angle),
      z = 3 + 0.89 * r * Math.sin(angle);
    if (Math.abs(x) < 8 && z > 0) continue;
    const size = 1.8 + random() * 2;
    trees.push({
      x,
      z,
      y: (48 - r) * 0.73 + 0.6,
      w: size,
      h: size * 1.45,
      d: size,
      color: [0x244b37, 0x4f7544, 0x829447, 0xbb6a32][i % 4],
    });
  }
  for (let i = 0; i < 40; i++) {
    const h = (i + 1) * 0.3;
    stairs.push({
      x: 0,
      z: 49 - i * 0.49,
      y: h / 2,
      w: 8,
      h,
      d: 0.5,
      color: i % 2 ? 0xb8b2a9 : 0xe1d9c8,
    });
  }
  stairs.push({ x: 0, z: 26.1, y: 6.01, w: 8, h: 12.02, d: 7.5 });
  instances(group, new THREE.BoxGeometry(), new THREE.MeshLambertMaterial({ color: 0xfffcf1 }), stairs);
  instances(group, new THREE.IcosahedronGeometry(1), new THREE.MeshLambertMaterial(), trees, true);
  return group;
}
