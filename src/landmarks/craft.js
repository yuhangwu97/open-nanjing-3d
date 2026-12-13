import * as THREE from 'three';
import { instances } from '../core/batches.js';

// Collect parts in the local frame of one building. Street copies retain the same detail.
const box = new THREE.BoxGeometry();
const crown = new THREE.IcosahedronGeometry(1);
const finish = new THREE.MeshStandardMaterial({ roughness: 0.84 });
export function craft(parent, draw) {
  const blocks = [],
    leaves = [],
    rods = [];
  function block(x, y, z, w, h, d, color, angle = 0) {
    blocks.push({ x, y, z, w, h, d, color, angle });
  }
  function puff(x, y, z, w, h, d, color, angle = 0) {
    leaves.push({ x, y, z, w, h, d, color, angle });
  }
  function line(a, b, r, color) {
    rods.push({ a, b, r, color });
  }
  function ring(x, y, z, rx, rz, r, color, n = 32) {
    const point = (i) => [
      x + rx * Math.sin((i * 2 * Math.PI) / n),
      y,
      z + rz * Math.cos((i * 2 * Math.PI) / n),
    ];
    for (let i = 0; i < n; i++) line(point(i), point(i + 1), r, color);
  }
  // Recessed panes, wooden leaves and projecting tie beams.
  function bays(x, floor, z, width, height, count, wood = 0x782f20, glass = 0x302629, trim = 0xd5ad67) {
    const span = width / count;
    for (let i = 0; i < count; i++) {
      const u = x - width / 2 + (i + 0.5) * span;
      block(u, floor + height * 0.48, z, span * 0.92, height * 0.96, 0.16, wood);
      block(u, floor + height * 0.58, z + 0.095, span * 0.78, height * 0.61, 0.06, glass);
      for (let j = -2; j <= 2; j++)
        block(u + j * span * 0.13, floor + height * 0.58, z + 0.15, 0.057, height * 0.62, 0.08, wood);
      for (const t of [0.27, 0.72, 0.88])
        block(u, floor + t * height, z + 0.16, span * 0.79, 0.075, 0.07, trim);
      block(u, floor + height * 0.14, z + 0.12, span * 0.052, height * 0.27, 0.07, trim);
    }
    for (let i = 0; i <= count; i++) {
      const u = x - width / 2 + i * span;
      block(u, floor + height * 0.5, z + 0.2, 0.23, height, 0.27, wood);
      block(u, floor + height - 0.26, z + 0.24, 0.46, 0.18, 0.43, trim);
      block(u, floor + height - 0.12, z + 0.27, 0.75, 0.13, 0.54, wood);
      block(u, floor + 0.14, z + 0.21, 0.39, 0.28, 0.4, 0xafa18c);
    }
    block(x, floor + height, z + 0.22, width + 0.45, 0.18, 0.49, wood);
  }
  draw({ block, puff, line, ring, bays });
  if (blocks.length) instances(parent, box, finish, blocks);
  if (leaves.length) instances(parent, crown, finish, leaves);
  if (!rods.length) return;
  const mesh = new THREE.InstancedMesh(box, finish, rods.length);
  const tint = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0),
    delta = new THREE.Vector3(),
    part = new THREE.Object3D();
  rods.forEach(({ a, b, r, color }, i) => {
    part.position.fromArray(a);
    delta.fromArray(b).sub(part.position);
    part.position.addScaledVector(delta, 0.5);
    part.scale.set(2 * r, delta.length(), 2 * r);
    part.quaternion.setFromUnitVectors(up, delta.normalize());
    part.updateMatrix();
    mesh.setMatrixAt(i, part.matrix);
    mesh.setColorAt(i, tint.set(color));
  });
  mesh.receiveShadow = true;
  parent.add(mesh);
}

// Re-sample the path at ground level, even between switchbacks.
export function contourPath(parent, points, height, width, color) {
  const path = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const samples = path.getSpacedPoints(Math.ceil(path.getLength() / 1.3));
  const xyz = [],
    indices = [];
  samples.forEach(({ x, z }, i) => {
    const dir = path.getTangentAt(i / (samples.length - 1));
    for (const s of [-0.5, 0.5]) {
      const u = x + dir.z * s * width,
        v = z - dir.x * s * width;
      xyz.push(u, height(u, v), v);
    }
    const k = i * 2;
    if (i) indices.push(k - 2, k, k - 1, k, k + 1, k - 1);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  parent.add(
    new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide })),
  );
}

export function forest(parent, rx, rz, height, palette, count) {
  craft(parent, ({ puff, block }) => {
    let seed = 179;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < count; i++) {
      const x = rx * (2 * random() - 1),
        z = rz * (2 * random() - 1);
      const y = height(x, z);
      if (y == null || y < 1) continue;
      const r = 1.35 + random() * 1.65;
      const band = (Math.sin(x * 0.13 + z * 0.09) + Math.sin(z * 0.12 - x * 0.16) + 2) / 4;
      const color = palette[Math.floor((band * 0.6 + random() * 0.4) * palette.length)];
      block(x, y, z, 0.36, r * 2, 0.36, 0x554336);
      puff(x, y + r * 0.86, z, r, r * 1.37, r, color, i);
      puff(x + r * 0.68, y + r * 0.67, z + r * 0.48, 0.78 * r, r, 0.86 * r, color, -i);
    }
  });
}

// A plain stone or metal inscription. Transparent lettering also works on roof signs.
export function inscription(text, w, h, x, y, z, ink, ground) {
  const canvas = document.createElement('canvas');
  // An array describes vertical columns in traditional right-to-left order.
  const vertical = Array.isArray(text);
  const rows = vertical ? Math.max(...text.map((line) => line.length)) : 1;
  canvas.height = vertical ? rows * 72 : 128;
  canvas.width = Math.ceil((canvas.height * w) / h);
  const ctx = canvas.getContext('2d');
  if (ground) {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.font = 'bold 104px "STKaiti", "KaiTi", "PingFang SC", serif';
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (vertical) {
    const col = canvas.width / text.length;
    ctx.font = 'bold 64px "STKaiti", "KaiTi", "PingFang SC", serif';
    text.forEach((line, i) => {
      const x = canvas.width - (i + 0.5) * col;
      [...line].forEach((ch, j) => ctx.fillText(ch, x, j * 72 + 36, col));
    });
  } else ctx.fillText(text, canvas.width / 2, 66, canvas.width * 0.94);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, transparent: !ground }),
  );
  sign.position.set(x, y, z);
  return sign;
}
