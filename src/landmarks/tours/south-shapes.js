import * as THREE from 'three';
import { craft } from '../craft.js';
import { seededRandom } from '../../core/districts.js';

export const sides = [-1, 1];
export const wood = 0x704029, rail = 0xaa7040, stone = 0xc0b299, lake = 0x429c99;
const rock = [0x928476, 0xa69683, 0x8e8071, 0x9f9585, 0x867b70];
const foliage = [0x4e763c, 0x739544, 0x285c47, 0x426742];
const surface = new THREE.MeshStandardMaterial({
  vertexColors: true, side: THREE.DoubleSide, roughness: 0.91,
});

// Odd-shaped rock faces, roof tiles and ripples share one mesh per location.
// Coordinates are local metres on a compressed 80 x 80 parcel.
export function model(draw, floor = 0x94a263) {
  const group = new THREE.Group(), vertices = [], colors = [];
  const tint = new THREE.Color(), random = seededRandom(1993);
  function triangle(a, b, c, color) {
    vertices.push(...a, ...b, ...c);
    tint.set(color);
    for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
  }
  function quad(a, b, c, d, color) {
    triangle(a, b, c, color);
    triangle(a, c, d, color);
  }
  craft(group, parts => {
    const { block, puff } = parts;
    function tree(x, y, z, size, color = foliage[Math.floor(random() * 4)]) {
      block(x, y + size * 0.66, z, size * 0.19, size * 1.38, size * 0.19, wood);
      puff(x, y + size * 1.75, z, size, size * 1.21, size, color, x);
      puff(x + size * 0.46, y + size * 1.3, z, size * 0.75, size * 0.87, size * 0.74, color, z);
    }
    // A hewn block has broken corners and uneven strata. Taper can be
    // negative for overhangs. Matching ring vertices keep the seams closed.
    function crag(x, y, z, w, h, d, taper = 0.19, strata = 4, palette = rock) {
      const outline = [[-1, -0.75], [-0.78, -1], [0.84, -1], [1, -0.81], [1, 0.65], [0.79, 1], [-0.86, 1], [-1, 0.73]];
      let last;
      for (let j = 0; j <= strata; j++) {
        const t = j / strata, k = 0.5 * (1 - taper * t);
        const ring = outline.map(([u, v]) => [
          x + w * k * (u + 0.05 * (random() - 0.5)),
          y + h * (t + (j && j < strata ? (random() - 0.5) * 0.4 / strata : 0)),
          z + d * k * (v + 0.08 * (random() - 0.5)),
        ]);
        if (j) ring.forEach((p, i) => {
          const n = (i + 1) % ring.length;
          quad(last[i], p, ring[n], last[n], palette[Math.floor(random() * palette.length)]);
          if (j === strata) triangle(p, [x, y + h, z], ring[n], palette[1]);
          if (j === 1) triangle(last[i], last[n], [x, y, z], palette[0]);
        });
        last = ring;
      }
    }
    function ripples(x, y, z, rx, rz, count) {
      for (let i = 0; i < count; i++) {
        const a = random() * 2 * Math.PI, r = Math.sqrt(random());
        const u = x + Math.sin(a) * rx * r, v = z + Math.cos(a) * rz * r;
        const w = 0.32 + random() * 1.1;
        triangle([u - w, y, v], [u, y, v + 0.12], [u + w, y, v - 0.05], i % 4 ? 0x74c1b0 : 0xd1dfc3);
      }
    }
    if (floor !== null) block(0, 0, 0, 79.6, 1, 79.6, floor);
    draw({ ...parts, group, tree, crag, triangle, quad, ripples, random });
  });
  if (vertices.length) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, surface);
    // A single double-sided batch includes the thin water and cliff surfaces.
    // Do not sample their own depth again at grazing angles.
    mesh.castShadow = true;
    group.add(mesh);
  }
  return group;
}

// Shallow, covered wooden boats for both the canal and the marsh.
export function sampan({ block, line, quad }, x, z, roof) {
  block(x, 0.77, z, 2.35, 0.52, 6.8, wood);
  for (const s of sides) {
    line([x + s * 1.13, 1.12, z - 3.7], [x + s * 1.13, 1.12, z + 3.7], 0.13, rail);
    for (const end of sides) {
      block(x + s * 0.92, 1.68, z + end * 1.95, 0.12, 1.6, 0.12, rail);
      line([x + s * 1.15, 1.12, z + end * 3.5], [x, 1.37, z + end * 4.2], 0.13, rail);
    }
  }
  const edge = (i, end) => [x + 1.35 * Math.cos(i), 2.2 + 0.83 * Math.sin(i), z + end * 2.37];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 8, b = (i + 1) * Math.PI / 8;
    quad(edge(a, 1), edge(a, -1), edge(b, -1), edge(b, 1), roof);
    for (const s of sides) line(edge(a, s), edge(b, s), 0.052, wood);
  }
  line([x + 0.38, 1.39, z + 3.35], [x + 2.47, 0.44, z + 5.77], 0.084, wood);
}
