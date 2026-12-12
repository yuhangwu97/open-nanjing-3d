import * as THREE from 'three';
import { lines, stationLabel } from '../data/metro.js';

// One movable, illustrative street entrance. The nearest clear space alongside
// a mapped road is used, not a numbered exit or a navigation coordinate.
export function stationEntrance(group, free) {
  const entrance = new THREE.Group();
  entrance.visible = false;
  group.add(entrance);
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.73), new THREE.MeshBasicMaterial({ map }));
  sign.position.set(0, 3.4, 1.95);
  entrance.add(sign);
  const frame = new THREE.MeshStandardMaterial({ color: 0x37515c });
  const glass = new THREE.MeshPhongMaterial({ color: 0x7faeb7, opacity: 0.54, transparent: true });
  const stone = new THREE.MeshLambertMaterial({ color: 0xadaea4 });
  const unit = new THREE.BoxGeometry();
  function box(x, y, z, w, h, d, mat) {
    const mesh = new THREE.Mesh(unit, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    entrance.add(mesh);
  }
  box(0, 3.4, 0, 5.9, 0.77, 3.8, frame);
  box(0, 1.5, -1.71, 5.45, 3, 0.1, glass);
  box(0, 0.08, 0, 5.7, 0.16, 3.7, stone);
  for (const side of [-1, 1]) {
    for (const z of [-1.68, 0, 1.68]) box(2.7 * side, 1.5, z, 0.16, 3, 0.16, frame);
    box(2.7 * side, 1.5, 0, 0.1, 3, 3.4, glass);
    box(2.7 * side, 0.39, 0, 0.4, 0.78, 3.7, stone);
    box(1.5 * side, 0.65, 0, 0.11, 1.3, 2.7, frame);
  }
  // Prefer a long sightline and a site where the shelter fits on all sides.
  function site(point) {
    let best;
    for (const reverse of [0, Math.PI]) {
      const heading = point.yaw + reverse;
      let sight = 0;
      for (let t = 3; t <= 54; t += 3) {
        if (!free(point.x + Math.sin(heading) * t, point.z - Math.cos(heading) * t)) break;
        sight = t;
      }
      for (const side of [1, -1]) {
        for (const distance of [15, 19, 11]) {
          const yaw = heading + side * 0.6;
          const dx = Math.sin(yaw),
            dz = -Math.cos(yaw);
          const x = point.x + dx * distance,
            z = point.z + dz * distance;
          if (!free(x, z)) continue;
          let score = sight - Math.abs(distance - 15);
          for (const u of [-2.9, 0, 2.9]) {
            for (const v of [-2, 0, 2]) {
              if (!free(x + u * dz + v * dx, z - u * dx + v * dz)) score -= 70;
            }
          }
          if (!best || best.score < score) best = { x, z, heading, side, score };
        }
      }
    }
    return best;
  }
  return function display(name, point, aspect) {
    entrance.visible = false;
    if (!name) return;
    const location = site(point);
    if (!location) return;
    const { x, z, heading, side } = location;
    const c = canvas.getContext('2d');
    c.fillStyle = '#073d5a';
    c.fillRect(0, 0, 1024, 128);
    c.fillStyle = 'white';
    c.font = 'bold 68px sans-serif';
    c.fillText(stationLabel(name), 28, 86, 640);
    const routes = lines.filter((l) => l.stops.includes(name));
    for (const [i, line] of routes.entries()) {
      const x0 = 944 - i * 122;
      c.fillStyle = line.color;
      c.fillRect(x0 - 50, 14, 100, 100);
      c.fillStyle = 'white';
      c.font = 'bold 66px sans-serif';
      c.textAlign = 'center';
      c.fillText(line.id, x0, 88);
      c.textAlign = 'start';
    }
    map.needsUpdate = true;
    entrance.position.set(x, 0.06, z);
    entrance.rotation.y = Math.atan2(point.x - x, point.z - z);
    entrance.visible = true;
    return { x, z, yaw: heading + side * (aspect < 0.85 ? 0.53 : 0.14) };
  };
}
