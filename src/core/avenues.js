import * as THREE from 'three';
import { instances } from './batches.js';

// Build one shared set of street furniture near the viewer. X and Z are metres.
export function avenues(group, segments, clear) {
  const unit = new THREE.BoxGeometry();
  const objects = new THREE.Group();
  group.add(objects);
  const treeMat = new THREE.MeshLambertMaterial({ flatShading: true });
  const lightMat = new THREE.MeshLambertMaterial({ color: 0xffe5b2, emissive: 0xffab44 });
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x46585b });
  const laneMat = new THREE.MeshBasicMaterial({ color: 0xeee8d5 });
  const crown = new THREE.IcosahedronGeometry(1, 1);
  let lastX = Infinity,
    lastZ = Infinity,
    lastEntrance;
  return (walking, x, z, night, summer, entrance) => {
    objects.visible = walking;
    if (!walking) return;
    lightMat.emissiveIntensity = night * 3;
    treeMat.color.setHex(summer ? 0x69ab5b : 0xeab458);
    if (entrance === lastEntrance && Math.hypot(lastX - x, lastZ - z) < 80) return;
    lastEntrance = entrance;
    lastX = x;
    lastZ = z;
    for (const obj of objects.children) obj.dispose();
    objects.clear();
    const leaves = [],
      posts = [],
      lamps = [],
      markings = [];
    for (const { x: cx, z: cz, angle, w, d, avenue } of segments) {
      if (avenue || w < 8 || Math.hypot(cx - x, cz - z) > 380 + d / 2) continue;
      const sx = Math.sin(angle),
        sz = Math.cos(angle);
      const count = Math.max(1, Math.floor(d / 14));
      for (let i = 0; i < count; i++) {
        const along = d * ((i + 0.5) / count - 0.5);
        const px = cx + along * sx,
          pz = cz + along * sz;
        if (Math.hypot(px - x, pz - z) > 380) continue;
        for (const side of [-1, 1]) {
          const a = px + sz * side * (w / 2 + 2),
            b = pz - sx * side * (w / 2 + 2);
          if (w >= 10)
            markings.push({
              x: px + (sz * side * w) / 4,
              z: pz - (sx * side * w) / 4,
              y: 0.085,
              angle,
              w: 0.16,
              h: 0.02,
              d: Math.min(5, d * 0.75),
            });
          if (entrance && Math.hypot(a - entrance.x, b - entrance.z) < 7) continue;
          if (d < 8 || !clear(a, b)) continue;
          if (i % 3 === 1) {
            posts.push({ x: a, z: b, y: 3.5, w: 0.19, h: 7, d: 0.19 });
            posts.push({ x: a - sz * side, z: b + sx * side, y: 7, angle, w: 2.25, h: 0.18, d: 0.18 });
            lamps.push({
              x: a - sz * side * 2,
              z: b + sx * side * 2,
              y: 6.86,
              angle,
              w: 1.1,
              h: 0.23,
              d: 0.65,
            });
          } else {
            posts.push({ x: a, z: b, y: 2.4, w: 0.45, h: 4.8, d: 0.45 });
            leaves.push({
              x: a,
              z: b,
              y: 5.5,
              w: 2.55,
              h: 2.85,
              d: 2.45,
              color: i % 2 ? 0xc4d788 : 0xe8af70,
            });
          }
        }
      }
    }
    instances(objects, unit, poleMat, posts, true);
    instances(objects, crown, treeMat, leaves, true);
    instances(objects, unit, lightMat, lamps);
    instances(objects, unit, laneMat, markings);
  };
}
