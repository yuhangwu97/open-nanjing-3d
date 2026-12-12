import * as THREE from 'three';
import { instances } from './batches.js';
import { bridgePath } from '../data/bridge.js';

// A low-poly interpretation of the two bridgeheads and the riverside path.
export function riverBridge(parent, names, terrain) {
  const route = bridgePath(names);
  const stone = 0xe9ce9e,
    red = 0xbb251b,
    iron = 0x31505a,
    trim = 0x9f5533;
  const parts = [],
    lights = [],
    globes = [];
  function put(list, s, side, y, w, h, d, color) {
    const { x, z, yaw } = route.sample(s, side);
    list.push({ x, z, y, w, h, d, angle: -yaw, color });
  }
  // Consecutive rail sections share endpoints even on the curved approaches.
  function strip(a, b, side, y, w, h, color) {
    const p = route.sample(a, side),
      q = route.sample(b, side);
    const dx = q.x - p.x,
      dz = q.z - p.z;
    parts.push({
      x: (p.x + q.x) / 2,
      z: (p.z + q.z) / 2,
      angle: Math.atan2(dx, dz),
      w,
      h,
      d: Math.hypot(dx, dz) + 0.06,
      y,
      color,
    });
  }
  for (let s = 0; s < route.length; s += 6) {
    const end = Math.min(s + 6, route.length);
    strip(s, end, 4.9, 0.105, 3.72, 0.09, 0xae5744);
    strip(s, end, 3.21, 0.16, 0.12, 0.04, 0xffdea6);
    for (const side of [6.58, -17]) {
      strip(s, end, side, 0.23, 0.32, 0.27, stone);
      for (const y of [0.64, 1.05]) strip(s, end, side, y, 0.11, 0.1, iron);
      for (const offset of [0, 3]) put(parts, s + offset, side, 0.67, 0.17, 1.15, 0.17, stone);
      if (s % 30 === 0) {
        put(parts, s, side, 3.25, 0.14, 6.5, 0.14, iron);
        put(parts, s, side, 1.03, 0.27, 2, 0.27, iron);
        put(parts, s, side, 6.4, 1.66, 0.11, 0.13, iron);
        for (const dx of [-0.72, 0, 0.72]) {
          const y = dx ? 6.84 : 7.36;
          put(parts, s, side + dx, (y + 6.05) / 2, 0.13, y - 6.05, 0.13, iron);
          put(globes, s, side + dx, y, 0.53, 0.66, 0.53);
        }
      }
    }
  }
  for (const s of [1760, 3420]) {
    for (const side of [10.6, -20.8]) {
      put(parts, s, side, 10, 7.6, 20, 9, stone);
      for (const dir of [1, -1]) {
        put(parts, s + dir * 4.56, side, 11, 4.8, 17, 0.26, trim);
        for (let j = -2; j <= 2; j++) put(parts, s + dir * 4.78, side + j, 11, 0.41, 16, 0.25, stone);
      }
      for (const y of [1.5, 19.6, 21.4, 23]) {
        put(parts, s, side, y, 8.6, 0.72, 9.86, stone);
        put(parts, s, side, y - 0.46, 8.3, 0.24, 9.8, trim);
      }
      for (const y of [20.55, 22.26]) {
        put(parts, s, side, y, 8.1, 1.2, 9.3, iron);
        for (let j = -3; j <= 3; j++) put(lights, s + 4.68, side + j, y, 0.76, 0.81, 0.1);
      }
      for (let j = -1; j <= 1; j++) {
        const h = 9 - 2 * Math.abs(j);
        put(parts, s, side + j * 2.4, 23 + h / 2, 0.17, h, 0.17, red);
        for (let k = 0; k < 8; k++)
          put(
            parts,
            s - k * 0.46,
            side + j * 2.4 + Math.sin(k) * 0.23 + k * 0.49,
            21 + h + 0.2 * Math.sin(k),
            0.68,
            3.84,
            0.76,
            red,
          );
      }
    }
  }
  const group = new THREE.Group();
  parent.add(group);
  const lightsMat = new THREE.MeshBasicMaterial({ color: 0xffefbb });
  const solid = new THREE.MeshLambertMaterial({ emissive: 0x342523 });
  instances(group, new THREE.BoxGeometry(), solid, parts);
  instances(group, new THREE.BoxGeometry(), lightsMat, lights);
  instances(group, new THREE.SphereGeometry(0.5, 8, 6), lightsMat, globes);
  const ships = shipping(group, route, terrain);
  return {
    route,
    update(x, z, night, dt) {
      group.visible = Math.abs(x + 4300) < 2500 && Math.abs(z + 7600) < 2900;
      if (group.visible) ships(dt, night);
      solid.emissiveIntensity = 0.04 + night * 0.62;
      lightsMat.color.setHex(0xffecc3).multiplyScalar(0.86 + night);
    },
  };
}

// Keep wakes, hulls and glints inside the mapped main channel. A barge
// disappears under the deck before its counterpart emerges downstream.
function shipping(group, route, terrain) {
  const steel = new THREE.MeshLambertMaterial(),
    foam = new THREE.MeshBasicMaterial({ color: 0xd7eee6 });
  const box = new THREE.BoxGeometry();
  const ships = [2250, 2410, 2600, 2780].map((s, i) => {
    const vessel = new THREE.Group();
    group.add(vessel);
    const hull = [];
    const part = (x, y, z, w, h, d, color) => hull.push({ x, y, z, w, h, d, color });
    part(0, 0.9, 0, 10, 1.8, 53, 0x8e3a27);
    part(0, 2, 0, 10.2, 1.8, 52, 0x1c3546);
    part(0, 4, -19, 8, 3, 9, 0xe8d6b4);
    part(0, 5.8, -19, 8.5, 1.6, 8, 0x204556);
    part(0, 6.8, -19, 9, 0.52, 8.8, 0xf9eac6);
    part(0, 8, -19, 0.32, 5, 0.32, 0xede9d7);
    for (let j = 0; j < 6; j++)
      for (let k = -1; k <= 1; k++)
        part(
          k * 3.1,
          4,
          j * 6.1 - 10,
          3,
          2.65,
          5.98,
          [0xbb4d31, 0x39767b, 0xe49b47, 0x426081][(i + j + k + 5) % 4],
        );
    instances(vessel, box, steel, hull);
    instances(
      vessel,
      box,
      foam,
      [-1, 1].map((dir) => ({
        x: dir * 7,
        y: 0.08,
        z: -29,
        w: 1.4,
        h: 0.09,
        d: 26,
        angle: -0.16 * dir,
      })),
    );
    return { s, vessel, dir: i % 2 ? 1 : -1 };
  });
  const flecks = [];
  for (let i = 0; i < 3100; i++) {
    const s = 1950 + Math.random() * 1070,
      side = (i % 2 ? 1 : -1) * (22 + Math.random() * 400);
    const p = route.sample(s, side);
    if (terrain(p.x, p.z) === 1)
      flecks.push({ ...p, y: 0.048, angle: -p.yaw, w: 0.4 + Math.random() * 4, h: 0.07, d: 0.28 });
  }
  const sparkle = new THREE.MeshBasicMaterial({
    color: 0x92dfed,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const glints = instances(group, box, sparkle, flecks);
  let time = 0;
  return (dt, night) => {
    time += dt;
    glints.position.x = Math.sin(time * 0.33) * 2;
    glints.position.z = Math.sin(time * 0.44) * 1.6;
    sparkle.opacity = (0.33 + 0.11 * Math.sin(time * 2)) * (1 - night * 0.76);
    foam.color.setScalar(0.82 - night * 0.68);
    ships.forEach(({ s, vessel, dir }, i) => {
      const offset = ((time * (3.6 + 0.25 * i) + [530, 160, 660, 310][i]) % 900) - 450;
      const { x, z, yaw } = route.sample(s, offset * dir);
      const gap = Math.abs(offset);
      vessel.visible = gap > 54 && terrain(x, z) === 1;
      vessel.position.set(x, Math.sin(i + time) * 0.08, z);
      vessel.rotation.y = -yaw + dir * Math.PI * 0.5;
      vessel.scale.setScalar(Math.min(1, (450 - gap) / 46, (gap - 54) / 40));
    });
  };
}
