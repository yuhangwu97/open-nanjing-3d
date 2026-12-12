import * as THREE from 'three';
import { mats } from '../core/materials.js';
import { createMingXiaolingPlaqueTexture } from '../core/textures.js';

export function plaque(text, width, height, x, y, z, background = '#132f53', ink = '#f1cb78') {
  const map = createMingXiaolingPlaqueTexture(text, background, ink);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map }),
  );
  mesh.position.set(x, y, z);
  return mesh;
}

function pipe(parent, coords, radius, mat) {
  const curve = new THREE.CatmullRomCurve3(coords.map((c) => new THREE.Vector3(...c)));
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve, coords.length * 4, radius, 6, false), mat));
}

const roofTile = mats.darkGreyTile.clone();
roofTile.side = THREE.DoubleSide;

// Eight concave roof facets with raised hip ridges and hanging bells.
export function pagodaTier(parent, r, base, h, top) {
  const vertices = [],
    indices = [],
    uv = [];
  const sides = 8,
    segments = 8,
    rows = 5;
  const y = base + h - 0.5;
  for (let i = 0; i <= sides * segments; i++) {
    const angle = (i / (sides * segments)) * Math.PI * 2;
    const edge = (i % segments) / segments - 0.5;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      const radius =
        (r * THREE.MathUtils.lerp(top ? 0.05 : 0.63, 1.46, t) * Math.cos(Math.PI / 8)) /
        Math.cos((edge * Math.PI) / 4);
      const lift = (1 - t) ** 2 * (top ? 1.85 : 1.04) + 0.58 * t * t * (2 * edge) ** 4;
      vertices.push(Math.sin(angle) * radius, y + lift, Math.cos(angle) * radius);
      uv.push(i / segments, t);
      const k = i * (rows + 1) + j;
      if (i && j) indices.push(k - rows - 2, k, k - 1, k - rows - 2, k - rows - 1, k);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const roof = new THREE.Mesh(geo, roofTile);
  roof.castShadow = true;
  parent.add(roof);
  const cornice = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 1.31, r * 1.25, 0.16, 8),
    mats.vermilionRed,
  );
  cornice.position.y = y - 0.05;
  parent.add(cornice);
  const bellGeo = new THREE.CylinderGeometry(0.055, 0.16, 0.29, 8);
  const pillarGeo = new THREE.CylinderGeometry(0.105, 0.12, h - 0.42, 8);
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const x = Math.sin(angle),
      z = Math.cos(angle);
    const bell = new THREE.Mesh(bellGeo, mats.goldTrim);
    bell.position.set(x * r * 1.46, y + 0.27, z * r * 1.46);
    const post = new THREE.Mesh(pillarGeo, mats.vermilionRed);
    post.position.set(x * r, base + h / 2, z * r);
    parent.add(post, bell);
    pipe(
      parent,
      [
        [x * r * (top ? 0.05 : 0.63), y + (top ? 1.85 : 1.04), z * r * (top ? 0.05 : 0.63)],
        [x * r * 1.12, y + 0.34, z * r * 1.12],
        [x * r * 1.46, y + 0.58, z * r * 1.46],
      ],
      0.065,
      mats.mingStoneBase,
    );
  }
}

export function dragonWall(parent) {
  const relief = mats.goldTrim.clone();
  relief.metalness = 0.22;
  relief.emissiveIntensity = 0.72;
  for (const side of [-1, 1]) {
    const stroke = (points, r) =>
      pipe(
        parent,
        points.map(([x, y]) => [x * side, y, -1.07]),
        r,
        relief,
      );
    stroke(
      [
        [2.7, 4.6],
        [5.4, 6.2],
        [8.2, 3.6],
        [11, 2.3],
        [13, 5.5],
        [16, 5.8],
        [19, 3.6],
        [21.7, 4.8],
      ],
      0.46,
    );
    stroke(
      [
        [3.7, 5.1],
        [4.9, 6.7],
        [6.7, 6.8],
      ],
      0.14,
    );
    stroke(
      [
        [3.6, 4.5],
        [2.4, 3.7],
        [4.7, 3.2],
        [5.3, 2.4],
      ],
      0.11,
    );
    for (const [x, y] of [
      [7, 4.7],
      [14, 5.9],
    ]) {
      stroke(
        [
          [x, y],
          [x - 1, y - 1.8],
          [x - 2.4, y - 1.7],
        ],
        0.21,
      );
      for (const dy of [-0.5, 0, 0.5])
        stroke(
          [
            [x - 2.4, y - 1.7],
            [x - 3.1, y - 1.8 + dy],
          ],
          0.095,
        );
    }
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 8), relief);
    head.scale.x = 1.36;
    head.position.set(side * 3.35, 4.65, -1.12);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17), mats.darkDoor);
    eye.position.set(side * 3.05, 4.89, -1.88);
    parent.add(head, eye);
    for (let i = 0; i < 8; i++) {
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 8), mats.redLantern);
      lantern.scale.y = 1.28;
      lantern.position.set(side * (2 + i * 3), 7.16, -1.35);
      parent.add(lantern);
    }
  }
}

export function gateArch(parent, x) {
  const shape = new THREE.Shape();
  shape.moveTo(-1.52, 5.81);
  shape.lineTo(-1.52, 4.1);
  shape.absarc(0, 4.1, 1.52, Math.PI, 0, true);
  shape.lineTo(1.52, 5.81);
  shape.closePath();
  const arch = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 6, bevelEnabled: false }),
    mats.whiteMarble,
  );
  arch.position.set(x, 0, -3);
  parent.add(arch);
}
