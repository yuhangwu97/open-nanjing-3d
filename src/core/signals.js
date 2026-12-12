import * as THREE from 'three';
import { instances } from './batches.js';

import { junctions, phase, signalSpeed } from './intersections.js';
export function trafficSignals(parent, surface) {
  const all = junctions(surface);
  const group = new THREE.Group();
  parent.add(group);
  const box = new THREE.BoxGeometry(),
    bulb = new THREE.SphereGeometry(0.232, 12, 8);
  const mat = new THREE.MeshLambertMaterial();
  const enamel = new THREE.MeshBasicMaterial();
  const lit = new THREE.MeshBasicMaterial({ toneMapped: false });
  const colors = {
    red: new THREE.Color(0xff3333),
    amber: new THREE.Color(0xffb900),
    green: new THREE.Color(0x25ff99),
  };
  const dim = new THREE.Color(0x384443);
  let lastX = Infinity,
    lastZ = Infinity,
    local = [],
    lamps,
    items,
    seconds = 0;
  function rebuild(x, z) {
    lastX = x;
    lastZ = z;
    local = all.filter((n) => Math.abs(n.x - x) < 245 && Math.abs(n.z - z) < 245);
    for (const m of group.children) m.dispose();
    group.clear();
    items = [];
    const poles = [],
      stripes = [];
    for (const n of local) {
      for (let i = 0; i < 4; i++) {
        const angle = n.angle + (i * Math.PI) / 2,
          dx = Math.sin(angle),
          dz = Math.cos(angle);
        const at = (u, y, v) => ({ x: n.x + dz * u + dx * v, z: n.z - dx * u + dz * v, y, angle });
        const put = (u, y, v, w, h, d, color = 0x243638) =>
          poles.push({ ...at(u, y, v), w, h, d, color });
        const r = n.radius;
        // Lights face incoming traffic from the far side of the crosswalk.
        put(r, 3, -r, 0.2, 6, 0.2);
        put(r * 0.64, 6, -r, r * 0.76, 0.18, 0.18);
        put(r * 0.37, 5.7, -r, 1.93, 0.73, 0.34, 0x112224);
        put(r * 0.37, 6.1, -r + 0.12, 2.04, 0.08, 0.63);
        // Near-side repeater at cyclist eye level, on the adjoining pole.
        put(r, 2.89, r + 0.15, 0.62, 1.72, 0.32, 0x102022);
        for (const [index, name] of ['red', 'amber', 'green'].entries()) {
          items.push({
            ...at(r, 3.42 - index * 0.53, r + 0.33),
            w: 0.94,
            h: 0.94,
            d: 0.42,
            n,
            axis: i % 2,
            name,
            color: dim,
          });
          items.push({
            ...at(r * 0.37 + (index - 1) * 0.59, 5.7, -r + 0.18),
            w: 1,
            h: 1,
            d: 0.36,
            n,
            axis: i % 2,
            name,
            color: dim,
          });
        }
        for (let j = -r + 0.5; j < r; j += 1.24)
          stripes.push({ ...at(j, 0.108, r + 1.55), w: 0.52, h: 0.016, d: 2.9, color: 0xece9d6 });
        stripes.push({ ...at(r / 2, 0.11, r + 3.95), w: r, h: 0.016, d: 0.33, color: 0xf6f2dc });
      }
    }
    if (!items.length) return;
    instances(group, box, mat, poles, true);
    instances(group, box, enamel, stripes);
    lamps = instances(group, bulb, lit, items);
  }
  return {
    limit(car) {
      return signalSpeed(car, local, seconds);
    },
    clear(x, z) {
      return !local.some((n) => Math.abs(n.x - x) < n.radius + 5 && Math.abs(n.z - z) < n.radius + 5);
    },
    update(active, x, z, dt) {
      group.visible = active;
      if (!active) return;
      const previous = Math.floor(seconds);
      seconds += dt;
      if (Math.hypot(x - lastX, z - lastZ) > 70) rebuild(x, z);
      else if (previous === Math.floor(seconds)) return;
      if (!items.length) return;
      items.forEach(({ n, axis, name }, i) =>
        lamps.setColorAt(i, phase(seconds + n.offset, axis) === name ? colors[name] : dim),
      );
      lamps.instanceColor.needsUpdate = true;
    },
  };
}
