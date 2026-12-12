import * as THREE from 'three';
import { instances } from './batches.js';
import { seededRandom } from './districts.js';

// Light patches of peeling bark and a five-lobed leaf silhouette.
function texture(draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  draw(canvas.getContext('2d'));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// Lay out the trees in fixed world coordinates along the two mapped pieces of
// Lingyuan Road. Keep each batch small enough for the frustum to reject it.
export function planeTrees(parent, segments, free) {
  const path = segments.filter((s) => s.avenue);
  const trees = new THREE.Group();
  parent.add(trees);
  const random = seededRandom(1929);
  const mottling = seededRandom(28);
  const bark = new THREE.MeshLambertMaterial({
    flatShading: true,
    map: texture((c) => {
      c.fillStyle = '#f7f2df';
      c.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 175; i++) {
        c.fillStyle = ['#aaafa1', '#c6c9b0', '#fffce9', '#7d7f6c'][i % 4];
        c.beginPath();
        c.ellipse(
          mottling() * 128,
          mottling() * 128,
          2 + mottling() * 8,
          2 + mottling() * 13,
          mottling() * 0.5,
          0,
          2 * Math.PI,
        );
        c.fill();
      }
    }),
  });
  const leaves = new THREE.MeshLambertMaterial({ flatShading: true });
  const curbs = new THREE.MeshLambertMaterial();
  const box = new THREE.BoxGeometry();
  const branch = new THREE.CylinderGeometry(0.74, 1, 1, 7);
  const crown = new THREE.IcosahedronGeometry(1);
  const light = new THREE.MeshLambertMaterial({ color: 0xffe1ae, emissive: 0xffae4d });
  const gravel = [],
    posts = [],
    bulbs = [],
    bushes = [],
    groundLeaves = [],
    groups = new Map();
  const up = new THREE.Vector3(0, 1, 0);
  const transform = new THREE.Object3D();
  const direction = new THREE.Vector3();
  for (const { x, z, angle, d } of path) {
    const dx = Math.sin(angle),
      dz = Math.cos(angle);
    const count = Math.max(1, Math.round(d / 8.5));
    for (const side of [-1, 1]) {
      const at = (s, h, u) =>
        new THREE.Vector3(x + s * dx + side * u * dz, h, z + s * dz - side * u * dx);
      for (const [offset, width, y, color] of [
        [6.05, 4, 0, 0xbbad91],
        [4.12, 0.25, 0.085, 0xe1d5b5],
        [8, 0.28, 0.07, 0x8a806b],
      ]) {
        const p = at(0, 0, offset);
        gravel.push({ x: p.x, z: p.z, y, w: width, h: 0.11, d: d + 0.3, angle, color });
      }
      for (let i = 0; i < count; i++) {
        const s = ((i + 0.5) / count - 0.5) * d;
        const root = at(s, 0, 5.9);
        if (!free(root.x, root.z)) continue;
        if (i % 3 === 1) {
          const base = at(s - 2.7, 2.1, 5.25);
          posts.push({ ...base, w: 0.105, h: 4.2, d: 0.105, color: 0x37514a });
          posts.push({ ...base, y: 4.18, w: 0.7, h: 0.13, d: 0.7, angle, color: 0x314a42 });
          bulbs.push({ ...base, y: 3.89, w: 0.38, h: 0.5, d: 0.38, angle });
        }
        for (let n = 0; n < 10; n++) {
          const p = at(s + mottling() * 8 - 4, 0.105, 3.1 + mottling() * 4);
          groundLeaves.push({
            ...p,
            w: 0.085 + mottling() * 0.1,
            d: 0.16,
            h: 0.015,
            angle: mottling() * 6,
            color: [0xf4a541, 0xcd7027, 0xebc74f][n % 3],
          });
        }
        const key = Math.floor(root.x / 145) * 100 + Math.floor(root.z / 145);
        if (!groups.has(key)) groups.set(key, { limbs: [], crowns: [], center: root });
        const { limbs, crowns } = groups.get(key);
        function limb(a, b, r, color) {
          direction.subVectors(b, a);
          transform.position.lerpVectors(a, b, 0.5);
          transform.scale.set(r, direction.length() + 0.12, r);
          transform.quaternion.setFromUnitVectors(up, direction.normalize());
          transform.updateMatrix();
          limbs.push({ matrix: transform.matrix.clone(), color });
        }
        const fork = at(s + random() * 0.4, 3.6 + random() * 1.5, 5.5);
        const elbow = at(s, 1.9, 5.94);
        limb(root, elbow, 0.47, 0xe0d3b7);
        limb(elbow, fork, 0.405, 0xc2ac8f);
        const height = 8.5 + random() * 3.4;
        for (let k = 0; k < 4; k++) {
          const spread = k === 0 ? 1.8 : k === 1 ? 9.5 : 4.3 + random() * 2;
          const end = at(s + (k - 1.5) * 2.4, height + random() * 1.7, spread);
          const joint = at(s + k - 1.5, 6.7 + random(), (spread + 5.5) / 2);
          limb(fork, joint, 0.265, 0xa58f71);
          limb(joint, end, 0.18, 0x8b7c68);
          const twig = at(
            s + (k - 1.5) * 2.9 + mottling(),
            end.y - 0.6,
            spread + 2.5 * (k % 2 ? -1 : 1),
          );
          limb(joint, twig, 0.106, 0x948268);
          crowns.push({ ...twig, w: 1.6, h: 1.45, d: 1.7, color: k % 2 ? 0xf0bc52 : 0xcb682e });
          const shade = random();
          for (let j = 0; j < 4; j++) {
            const a = j * 2.4;
            const r = 1.4 + random() * 1.6;
            crowns.push({
              x: end.x + Math.sin(a) * 2.15,
              z: end.z + Math.cos(a) * 2.15,
              y: end.y + random() * 1.9 - 0.95,
              w: r * 1.35,
              h: r,
              d: r * 1.25,
              angle: a,
              color: shade < 0.2 ? 0xe47639 : shade < 0.55 ? 0xf1a338 : 0xecc74c,
            });
          }
        }
        for (let j = 0; j < 7; j++) {
          const b = at(s + random() * 12 - 6, 1.2 + random() * 4.5, 13 + random() * 25);
          if (!free(b.x, b.z)) continue;
          bushes.push({
            x: b.x,
            z: b.z,
            y: b.y * 0.57,
            w: 1.4 + random() * 3,
            h: b.y * 0.57 + 0.25 + random() * 1.7,
            d: 1.5 + random() * 2.5,
            color: random() > 0.5 ? 0x8fad4a : 0x546839,
          });
        }
      }
    }
  }
  instances(trees, box, curbs, gravel);
  instances(trees, box, curbs, posts);
  instances(trees, box, light, bulbs);
  instances(trees, crown, curbs, bushes);
  const fallen = instances(trees, crown, curbs, groundLeaves);
  const batches = [];
  for (const { limbs, crowns, center } of groups.values()) {
    const trunks = new THREE.InstancedMesh(branch, bark, limbs.length);
    limbs.forEach(({ matrix, color }, i) => {
      trunks.setMatrixAt(i, matrix);
      trunks.setColorAt(i, new THREE.Color(color));
    });
    trunks.castShadow = trunks.receiveShadow = true;
    trees.add(trunks);
    const foliage = instances(trees, crown, leaves, crowns, true);
    batches.push({ foliage, crowns, center, trunks });
  }
  let green = false;
  const tint = new THREE.Color(),
    summerColors = [0x629931, 0x8bb741, 0x40793d, 0x75a447];
  const fall = new THREE.BufferGeometry();
  const points = new Float32Array(3 * 210);
  for (let i = 0; i < points.length; i++) points[i] = random() * (i % 3 === 1 ? 11 : 48);
  const positions = new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage);
  fall.setAttribute('position', positions);
  const leaf = texture((c) => {
    c.fillStyle = '#fff';
    c.fill(
      new Path2D(
        'M 10 53 L 39 60 L 31 14 L 62 43 L 90 2 L 87 50 L 123 45 L 91 79 L 112 92 L 62 95 L 42 125 L 35 121 L 50 92 Z',
      ),
    );
  });
  const litter = new THREE.Points(
    fall,
    new THREE.PointsMaterial({ color: 0xf1a12f, size: 0.017, map: leaf, alphaTest: 0.38 }),
  );
  litter.frustumCulled = false;
  trees.add(litter);
  const wrap = (u, center) => u - 48 * Math.floor((u - center + 24) / 48);
  let wind = 0;
  return (active, x, z, summer, dt, night) => {
    trees.visible = active && x > 3900 && x < 6219 && z > -1850 && z < 850;
    if (!trees.visible) return;
    for (const { center, trunks, foliage } of batches) {
      trunks.visible = foliage.visible = Math.hypot(x - center.x, z - center.z) < 460;
    }
    fallen.visible = !summer;
    light.emissiveIntensity = night * 3;
    leaves.emissive.setHex(summer ? 0x568438 : 0xd88321);
    leaves.emissiveIntensity = 0.27 - 0.215 * night;
    litter.material.color.setHex(0xf1a12f).multiplyScalar(1 - 0.72 * night);
    if (green !== summer) {
      green = summer;
      for (const { foliage, crowns } of batches) {
        crowns.forEach((c, i) =>
          foliage.setColorAt(i, tint.setHex(summer ? summerColors[i % 4] : c.color)),
        );
        foliage.instanceColor.needsUpdate = true;
      }
    }
    litter.visible =
      !summer &&
      path.some((s) => {
        const dx = x - s.x,
          dz = z - s.z;
        const along = THREE.MathUtils.clamp(
          dx * Math.sin(s.angle) + dz * Math.cos(s.angle),
          -s.d / 2,
          s.d / 2,
        );
        return Math.hypot(dx - along * Math.sin(s.angle), dz - along * Math.cos(s.angle)) < 21;
      });
    if (!litter.visible) return;
    wind += dt;
    for (let i = 0; i < points.length; i += 3) {
      if (points[i + 1] <= 0) points[i + 1] = 11;
      points[i + 1] -= dt * (1 + (i % 7) * 0.19);
      points[i] = wrap(points[i] + dt * (1 + Math.sin(i + wind * 2)), x);
      points[i + 2] = wrap(points[i + 2] + dt * Math.cos(i + wind), z);
    }
    positions.needsUpdate = true;
  };
}
