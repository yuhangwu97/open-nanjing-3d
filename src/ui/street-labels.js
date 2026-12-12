import { northBank } from '../data/banks.js';
import { Vector3, Matrix4 } from 'three';
import { places } from '../data/places.js';
import { SCALE } from '../core/streets.js';

export function streetLabels(names, locate) {
  const root = document.getElementById('street-labels');
  const items = [];
  function add(place, road) {
    const node = document.createElement(road ? 'span' : 'button');
    node.textContent = place.name;
    if (!road) node.onclick = () => locate(place.name);
    root.append(node);
    items.push({
      node,
      x: place.x,
      z: place.z,
      road,
      y: place.label || (place.id ? 48 : 2),
    });
  }
  for (const p of [...places, ...northBank]) add(p, false);
  const longest = new Map();
  for (const [name, ...line] of names) {
    let len = 0;
    for (let i = 2; i < line.length; i += 2)
      len += Math.hypot(line[i] - line[i - 2], line[i + 1] - line[i - 1]);
    if (len < 210 || len < (longest.get(name)?.len ?? 0)) continue;
    const i = Math.floor(line.length / 4) * 2;
    longest.set(name, { name, len, x: line[i], z: line[i + 1] });
  }
  for (const p of [...longest.values()].sort((a, b) => b.len - a.len)) add(p, true);
  const proj = new Matrix4(),
    prev = new Matrix4(),
    point = new Vector3();
  let width;
  return (camera) => {
    camera.updateMatrixWorld();
    proj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (prev.equals(proj) && width === innerWidth) return;
    width = innerWidth;
    prev.copy(proj);
    const taken = [];
    for (const item of items) {
      const { node, road } = item;
      point.set(item.x * SCALE, item.y * SCALE, item.z * SCALE).applyMatrix4(proj);
      const x = ((point.x + 1) * innerWidth) / 2,
        y = ((1 - point.y) * innerHeight) / 2;
      node.hidden =
        camera.position.y < 56 ||
        Math.abs(point.z) > 1 ||
        x < 63 ||
        x > innerWidth - 63 ||
        y < 110 ||
        y > innerHeight - 81 ||
        (road && camera.position.y > 840) ||
        taken.some((other) => Math.abs(x - other.x) < 116 && Math.abs(y - other.y) < 48);
      if (node.hidden) continue;
      taken.push({ x, y });
      node.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-100%)';
    }
  };
}
