import * as THREE from 'three';
import { instances } from '../core/batches.js';
import { mats } from '../core/materials.js';
import { createGlazedRoofTileTexture } from '../core/textures.js';
import { plaque } from './details.js';

// All roof planes share one mesh. Each section describes a rectangular ring,
// from the turned-up eaves to the next terrace or the gabled ridge.
function tiledRoofs(group) {
  const positions = [],
    uvs = [],
    colors = [],
    indices = [];
  const gold = new THREE.Color(0xffb12d);
  const green = new THREE.Color(0x148c71);
  const timber = new THREE.Color(0x76221a);
  function roof(x, y, z, w, d, rise, gable = false) {
    const capW = gable ? w * 0.61 : w - 6;
    const capD = gable ? d * 0.55 : d - 6;
    const lift = Math.min(1.95, d * 0.085);
    const shoulder = gable ? rise * 0.32 : rise;
    const rings = [
      // width, depth, height, corner lift, material for the next strip
      [w - 0.2, d - 0.2, -0.57, lift, timber],
      [w, d, -0.25, lift, gold],
      [w, d, 0, lift, green],
      [w - 1.95, d - 1.95, 0.12, lift * 0.62, gold],
      [(w + capW) / 2, (d + capD) / 2, shoulder * 0.27, lift * 0.21, gold],
      [capW, capD, shoulder, 0, gold],
    ];
    if (gable) rings.push([capW, 0, rise, 0]);
    const n = 12;
    for (let side = 0; side < 4; side++) {
      const sign = side < 2 ? 1 : -1;
      for (let row = 0; row < rings.length - 1; row++) {
        const end = gable && row === rings.length - 2 && side % 2;
        const color = end ? timber : rings[row][4];
        const offset = positions.length / 3;
        for (let i = 0; i <= n; i++) {
          const u = (2 * i) / n - 1;
          for (const [width, depth, h, up] of [rings[row], rings[row + 1]]) {
            const dx = (side % 2 ? 1 : u) * width * sign * 0.5;
            const dz = (side % 2 ? -u : 1) * depth * sign * 0.5;
            positions.push(x + dx, y + h + up * u ** 6, z + dz);
            uvs.push((side % 2 ? dz : dx) / 15, h / 6);
            colors.push(color.r, color.g, color.b);
          }
          const k = offset + 2 * i;
          if (i) indices.push(k - 2, k, k - 1, k, k + 1, k - 1);
        }
      }
    }
  }
  function finish() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const material = new THREE.MeshLambertMaterial({
      vertexColors: true,
      map: createGlazedRoofTileTexture('#ffffff', '#a3a3a3'),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return { roof, finish };
}

export function createYuejiang() {
  const group = new THREE.Group();
  group.name = '阅江楼';
  const { roof, finish } = tiledRoofs(group);
  const boxes = [],
    windows = [],
    posts = [];
  const red = 0xa12419,
    blue = 0x12576a,
    ocher = 0xffbf4c,
    stone = 0xece3d1;
  function box(x, y, z, w, h, d, color) {
    boxes.push({ x, y, z, w, h, d, color });
  }

  function gallery(x, y, z, w, d, h) {
    windows.push({ x, y: y + h / 2, z, w: w - 3.3, h, d: d - 3.3 });
    box(x, y + 0.12, z, w + 1.8, 0.44, d + 1.8, red);
    box(x, y + 0.38, z, w + 1.9, 0.12, d + 1.9, ocher);
    box(x, y + h - 0.7, z, w + 0.8, 0.68, d + 0.8, blue);
    box(x, y + h - 0.28, z, w + 1, 0.22, d + 1, ocher);
    for (let side = 0; side < 4; side++) {
      const sign = side < 2 ? 1 : -1;
      const span = side % 2 ? d : w;
      const count = span > 14 ? 5 : 3;
      function along(u, offset, height, width, thick, depth, color) {
        if (side % 2) box(x + sign * (w / 2 + offset), y + height, z + u, depth, thick, width, color);
        else box(x + u, y + height, z + sign * (d / 2 + offset), width, thick, depth, color);
      }
      for (let i = 0; i <= count; i++) {
        const u = (i / count - 0.5) * span;
        if (!(side % 2) || (i > 0 && i < count)) {
          const px = side % 2 ? x + (sign * w) / 2 : x + u;
          const pz = side % 2 ? z + u : z + (sign * d) / 2;
          posts.push({ x: px, y: y + h / 2, z: pz, w: 0.56, h, d: 0.56 });
        }
        // Stepped bracket clusters under the eave.
        along(u, 0.55, h - 0.96, 0.86, 0.28, 0.6, red);
        along(u, 0.72, h - 0.68, 1.4, 0.24, 0.75, ocher);
        along(u, 0.88, h - 0.43, 1.85, 0.26, 1, blue);
      }
      // Leave the ground-level portico open to the stairs.
      if (y < 3) continue;
      along(0, 0.72, 1.35, span + 1.55, 0.18, 0.2, red);
      along(0, 0.72, 0.75, span + 1.55, 0.16, 0.2, red);
      for (let i = 0; i <= count * 3; i++)
        along((i / (count * 3) - 0.5) * (span + 1.44), 0.72, 0.9, 0.14, 1.1, 0.14, red);
    }
  }

  function crown(x, y, z, w, d, h) {
    roof(x, y, z, w, d, h, true);
    const ridge = w * 0.61;
    box(x, y + h, z, ridge + 0.5, 0.64, 0.65, ocher);
    for (const sign of [-1, 1]) {
      const end = x + sign * ridge * 0.5;
      box(end, y + h + 0.35, z, 0.75, 1.32, 0.8, ocher);
      box(end - sign * 0.23, y + h + 1.07, z, 1.12, 0.34, 0.78, ocher);
      // Fan of painted studs on the triangular gable ends.
      box(end, y + h * 0.32, z, 0.38, 0.3, d * 0.55, blue);
      for (let i = -3; i <= 3; i++) {
        const height = h * (0.64 - Math.abs(i) * 0.16);
        box(end, y + h * 0.32 + height / 2, z + i * d * 0.066, 0.24, height, 0.16, ocher);
      }
    }
  }

  // L-shaped stone plinth, eastern galleries and the projecting entrance.
  box(10.5, 0.95, 0, 50, 1.9, 27, 0xafa999);
  box(10.5, 1.82, 0, 50.8, 0.36, 27.6, stone);
  box(0, 1, 16.9, 16, 2, 6.4, stone);
  for (let i = 0; i < 10; i++)
    box(0, 0.1 * (10 - i), 20.2 + i * 0.34, 11.5, 0.2 * (10 - i), 0.36, stone);

  gallery(22.5, 2, 0, 21.5, 18, 6.4);
  roof(22.5, 8.4, 0, 26.5, 23, 2.75);
  gallery(22.5, 11.2, 0, 20, 15.5, 5.8);
  crown(22.5, 17, 0, 25, 21, 5.5);
  gallery(14.7, 19.8, 0, 10, 11, 4.7);
  crown(14.7, 24.5, 0, 15, 16, 4.6);
  gallery(0, 2, 15.3, 13.5, 7.6, 6.7);
  crown(0, 8.7, 15.3, 18, 12, 4.7);
  box(0, 4.9, 17.52, 4, 5, 0.25, 0x661516);
  const lanterns = [];
  for (const sign of [-1, 1]) {
    box(0.94 * sign, 4.88, 17.66, 1.78, 4.8, 0.12, red);
    box(0.34 * sign, 4.5, 17.78, 0.26, 0.38, 0.15, ocher);
    for (const offset of [2.7, 6.25]) {
      const x = sign * offset;
      box(x, 6.96, 19.65, 0.1, 2.42, 0.1, ocher);
      lanterns.push({ x, y: 6.73, z: 19.65, w: 0.49, h: 0.67, d: 0.49 });
    }
  }

  // Four exterior storeys with intervening concealed floors.
  for (let i = 0; i < 4; i++) {
    const y = 2 + i * 9;
    const w = 21 - 2 * i;
    gallery(0, y, 0, w, w, 6.5);
    roof(0, y + 6.5, 0, w + 6, w + 6, 2.5);
  }
  gallery(0, 38, 0, 13, 12, 4);
  crown(0, 42, 0, 20.5, 18.5, 8.7);
  const tablet = plaque('閱江樓', 8, 3.5, 0, 32.65, 8.77, '#112955', '#ffdc72');
  const rear = tablet.clone();
  rear.rotation.y = Math.PI;
  rear.position.z *= -1;
  // Carved parapets follow the podium without closing the staircase.
  for (const [start,end,z] of [[-14.4,-8,13.36],[8,35.2,13.36],[-14.4,35.2,-13.36]]) {
    const n=Math.ceil((end-start)/2.35);
    for (let i=0;i<=n;i++) {
      const x=start+(end-start)*i/n;
      box(x,2.83,z,.34,1.66,.34,stone);
      box(x,3.71,z,.45,.24,.45,stone);
    }
    for(const y of [2.25,2.66,3.28]) box((start+end)/2,y,z,end-start,.16,.22,stone);
  }
  for(const side of [-1,1]) {
    for(let i=0;i<5;i++) {
      box(side*7.8,2.77,13.3+i*1.65,.33,1.55,.33,stone);
      box(side*7.8,3.61,13.3+i*1.65,.42,.21,.42,stone);
    }
    for(const y of [2.38,3.22]) box(side*7.8,y,16.61,.24,.22,6.7,stone);
  }
  group.add(tablet, rear);
  finish();
  const cube = new THREE.BoxGeometry();
  instances(group, cube, new THREE.MeshLambertMaterial(), boxes, true);
  instances(group, cube, mats.ancientLatticeMat, windows, true);
  instances(group, new THREE.SphereGeometry(1, 8, 5), mats.redLantern, lanterns);
  instances(group, new THREE.CylinderGeometry(0.47, 0.5, 1, 8), mats.vermilionRed, posts, true);
  return group;
}
