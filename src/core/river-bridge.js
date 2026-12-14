import * as THREE from 'three';
import { instances } from './batches.js';
import { craft } from '../landmarks/craft.js';
import { bridgehead, sculptedPier } from '../landmarks/city/towers.js';
import { deckLevel, southTower, northTower, spans, spanStart } from '../data/bridge.js';

// Follow the carriageway retained in the vector tiles. All offsets here
// are in metres relative to its centre, not the combined bridge centre.
export function riverBridge(parent, route, terrain) {
  const group = new THREE.Group();
  parent.add(group);
  const stone = 0xd8ccb3,
    iron = 0x37535a,
    steel = 0x39535c;
  const parts = [],
    lights = [],
    globes = [];
  function put(list, s, side, y, w, h, d, color) {
    const { x, z, yaw } = route.sample(s, side);
    list.push({ x, z, y: deckLevel(s) + y, w, h, d, angle: -yaw, color });
  }
  function strip(a, b, side, y, w, h, color) {
    const p = route.sample(a, side),
      q = route.sample(b, side);
    const dx = q.x - p.x,
      dz = q.z - p.z,
      dy = deckLevel(b) - deckLevel(a);
    parts.push({
      x: (p.x + q.x) / 2,
      z: (p.z + q.z) / 2,
      angle: Math.atan2(-dx, -dz),
      pitch: Math.atan2(dy, Math.hypot(dx, dz)),
      w,
      h,
      d: Math.hypot(dx, dz, dy) + 0.044,
      y: y + deckLevel(a) + dy / 2,
      color,
    });
  }
  for (let s = 0; s < route.length; s += 6) {
    const end = Math.min(s + 6, route.length);
    if (end > 560 && s < 4610) {
      strip(s, end, -5.2, -0.58, 23.82, 1.24, 0x4b5562);
      strip(s, end, -5.2, 0.071, 0.34, 0.051, 0xe2b957);
      for (const side of [-9.34, -1.06])
        strip(s, Math.min(s + 3.5, end), side, 0.062, 0.17, 0.05, 0xeee7ca);
      for (const side of [-16.98, 6.58]) strip(s, end, side, -0.62, 0.38, 1.15, stone);
    }
    strip(s, end, 4.9, 0.105, 3.72, 0.09, 0xae5744);
    strip(s, end, 3.21, 0.16, 0.12, 0.04, 0xffdea6);
    for (const side of [6.58, -17]) {
      strip(s, end, side, 0.23, 0.32, 0.27, stone);
      for (const y of [0.64, 1.12]) strip(s, end, side, y, 0.11, 0.1, iron);
      for (const offset of [0, 3]) put(parts, s + offset, side, 0.67, 0.17, 1.15, 0.17, stone);
      if (Math.floor((s * 150) / route.length) !== Math.floor(((s - 6) * 150) / route.length)) {
        put(parts, s, side, 3.42, 0.151, 6.84, 0.15, iron);
        put(parts, s, side, 1.11, 0.32, 2.21, 0.31, iron);
        for (const y of [1.97, 2.23, 6.23, 6.48]) put(parts, s, side, y, 0.31, 0.09, 0.31, stone);
        put(parts, s, side, 6.43, 1.72, 0.126, 0.16, iron);
        for (const dx of [-0.81, 0, 0.81]) {
          const y = dx ? 7.13 : 7.65;
          put(parts, s, side + dx, (y + 6.15) / 2, 0.11, y - 6.15, 0.11, iron);
          put(globes, s, side + dx, y, 0.51, 0.85, 0.51);
          for (const d of [-1, 1]) put(globes, s, side + dx + 0.18 * d, y + 0.076, 0.19, 0.62, 0.37);
        }
      }
    }
  }
  for (const s of [southTower, northTower]) {
    for (const side of [11.89, -22.29]) {
      const add = (object, at) => {
        const p = route.sample(at, side);
        object.position.set(p.x, deckLevel(at), p.z);
        object.rotation.y = -p.yaw + (s === northTower ? Math.PI : 0);
        group.add(object);
      };
      add(bridgehead(42, side), s);
      add(sculptedPier(), s + (s === southTower ? -27 : 27));
    }
  }
  // Paired riveted trusses, double track and masonry piers.
  craft(group, ({ line, block, puff }) => {
    const point = (s, side, h) => {
      const p = route.sample(s, side);
      return [p.x, deckLevel(s) + h, p.z];
    };
    for (let s = 1200; s < 3970; s += 10) {
      for (const side of [-10.84, 0.44])
        line(point(s, side, -13.72), point(s + 10, side, -13.72), 0.73, steel);
      for (const offset of [-2.73, 2.73])
        for (const side of [-1, 1]) {
          const u = -5.2 + offset + 0.72 * side;
          line(point(s, u, -12.97), point(s + 10, u, -12.97), 0.086, 0x53656a);
        }
      put(parts, s + 5, -5.2, -13.67, 12.03, 1.21, 10.25, 0x655a4b);
    }
    let start = spanStart;
    function pier(s) {
      const p = route.sample(s, -5.2);
      for (const [y, w, h, d] of [
        [12.94, 18.31, 26.11, 6.53],
        [25.72, 19.18, 2.23, 7.94],
        [2.27, 22.48, 4.75, 9.4],
      ])
        block(p.x, y, p.z, w, h, d, 0x96948c, -p.yaw);
      for (const side of [-1, 1]) puff(...point(s, -5.2 + side * 8.67, -30), 3.72, 15.49, 3.5, 0x938d7c);
    }
    pier(start);
    for (const length of spans) {
      const steps = Math.round(length / 12);
      for (let i = 0; i < steps; i++) {
        const a = start + (length * i) / steps,
          b = start + (length * (i + 1)) / steps;
        for (const side of [-11.4, 1]) {
          line(point(a, side, -1.48), point(b, side, -1.48), 0.55, steel);
          line(point(a, side, -1.55), point(a, side, -13.81), 0.39, steel);
          line(
            point(a, side, i % 2 ? -1.6 : -13.74),
            point(b, side, i % 2 ? -13.74 : -1.6),
            0.43,
            steel,
          );
          line(point(a, side, -6.4), point(a, side + (side > 0 ? 4.86 : -4.86), -1.39), 0.26, steel);
        }
        line(point(a, -16.84, -1.31), point(a, 6.47, -1.31), 0.49, steel);
        for (const side of [6.58, -17]) put(lights, a, side, 0.44, 0.28, 0.19, 0.53);
      }
      start += length;
      pier(start);
    }
    for (const [first, last] of [
      [644, 912],
      [4270, 4544],
    ])
      for (let s = first; s < last; s += 34) {
        const h = deckLevel(s);
        put(parts, s, -5.2, -h / 2, 15.41, h, 1.96, 0xb5ae99);
      }
    // Repeating pale arch ribs distinguish the approaches from the main steel spans.
    for (const [first, last] of [
      [912, spanStart],
      [start, 4270],
    ]) {
      const count = Math.ceil((last - first) / 48);
      for (let j = 0; j < count; j++) {
        const a = first + (j * (last - first)) / count,
          b = a + (last - first) / count;
        const h = deckLevel(a);
        put(parts, a, -5.2, -h / 2, 19.33, h, 3.15, 0xb5ae99);
        for (const side of [-14.5, 4.1]) {
          const pt = (t) => point(a + (b - a) * t, side, -2 - Math.min(h * 0.58, 16) * (2 * t - 1) ** 2);
          for (let k = 0; k < 12; k++) {
            line(pt(k / 12), pt((k + 1) / 12), 0.69, stone);
            if (k % 2 === 0) line(pt(k / 12), point(a + ((b - a) * k) / 12, side, -1), 0.25, stone);
          }
        }
      }
    }
    // Sunflower reliefs alternate with open iron panels along both railings.
    for (let i = 0; i < 101; i++)
      for (const side of [6.58, -17]) {
        const s = spanStart + (i * (start - spanStart)) / 100;
        put(parts, s, side, 0.739, 0.09, 0.63, 1.93, iron);
        const inside = side > 0 ? -0.072 : 0.072;
        if (i % 2 === 0) {
          for (let j = 0; j < 10; j++) {
            const a = (j * Math.PI) / 5;
            puff(
              ...point(s + 0.264 * Math.cos(a), side + inside, 0.734 + 0.23 * Math.sin(a)),
              0.072,
              0.065,
              0.078,
              0xdca747,
            );
          }
          puff(...point(s, side + inside, 0.734), 0.136, 0.156, 0.16, 0xd99b29);
        } else
          for (let j = -3; j <= 3; j++)
            put(
              parts,
              s + j * 0.214,
              side + inside,
              0.64,
              0.043,
              0.43 - 0.068 * Math.abs(j),
              0.108,
              0x98aa98,
            );
      }
  });
  const lightsMat = new THREE.MeshBasicMaterial({ color: 0xffefbb });
  const solid = new THREE.MeshLambertMaterial({ emissive: 0x342523 });
  instances(group, new THREE.BoxGeometry(), solid, parts);
  instances(group, new THREE.BoxGeometry(), lightsMat, lights);
  instances(group, new THREE.SphereGeometry(0.5, 7, 5), lightsMat, globes);
  const ships = shipping(group, route, terrain);
  const train = railway(group, route);
  return {
    route,
    update(x, z, night, dt) {
      group.visible = Math.abs(x + 4300) < 2500 && Math.abs(z + 7600) < 2900;
      if (!group.visible) return;
      ships(dt, night);
      train(dt);
      solid.emissiveIntensity = 0.04 + night * 0.62;
      lightsMat.color.setHex(0xffecc3).multiplyScalar(0.86 + night);
    },
  };
}

function railway(parent, route) {
  const coach = new THREE.Group();
  craft(coach, ({ block }) => {
    block(0, 2.31, 0, 3.16, 3.38, 22.91, 0x224d3c);
    block(0, 4.04, 0, 3.21, 0.36, 22.85, 0xabab9f);
    for (const side of [-1, 1]) {
      block(side * 1.601, 1.93, 0, 0.08, 0.18, 22.88, 0xe6bf57);
      block(0, 0.5, side * 8.54, 3, 0.93, 3.82, 0x333436);
      for (let i = -6; i <= 6; i++) block(side * 1.61, 2.77, i * 1.59, 0.097, 1.07, 1.14, 0x9fb8be);
    }
  });
  const cars = Array.from({ length: 9 }, () => {
    const c = coach.clone();
    parent.add(c);
    return c;
  });
  let s = 1984;
  return (dt) => {
    s = 1370 + ((s - 1370 + 21 * dt) % 2540);
    cars.forEach((c, i) => {
      const at = s - i * 23.64,
        p = route.sample(at, -2.47);
      c.visible = at > 1240 && at < 3850;
      c.rotation.set(Math.atan2(deckLevel(at + 6) - deckLevel(at - 6), 12), -p.yaw, 0, 'YXZ');
      c.position.set(p.x, deckLevel(at) - 12.86, p.z);
    });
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
    return { s, vessel, dir: i % 2 ? -1 : 1 };
  });
  const flecks = [];
  for (let i = 0; i < 3100; i++) {
    const s = 1950 + Math.random() * 1070,
      side = (i % 2 ? -1 : 1) * (22 + Math.random() * 400);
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
