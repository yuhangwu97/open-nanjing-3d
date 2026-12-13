import * as THREE from 'three';
import { craft } from '../craft.js';

// UVs are in local metres. Tile and stone patterns are generated once, shared
// across both scenes and mipmapped for the distant aerial view.
const materials = new Map();
export function finish(color, pattern = 'plain') {
  const key = color + pattern;
  if (materials.has(key)) return materials.get(key);
  const m = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    roughness: pattern === 'tile' ? 0.46 : 0.84,
  });
  if (pattern === 'stone') m.shadowSide = THREE.BackSide;
  if (pattern !== 'plain') {
    const n = 128,
      bytes = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = (x + y * n) * 4;
        let shade;
        if (pattern === 'tile') {
          const arc = Math.cos((x / 32) * 2 * Math.PI),
            lip = y % 32;
          shade =
            (arc > 0.28 ? 222 + 30 * arc : 209 + 14 * arc) * (lip < 2 ? 0.68 : lip === 2 ? 1.13 : 1);
        } else {
          const row = Math.floor(y / 32),
            u = (x + (row % 2) * 32) % 128;
          shade =
            u % 64 < 1 || y % 32 < 1
              ? 156
              : 225 + ((row * 13 + Math.floor(u / 64) * 23) % 22) + 8 * Math.sin(x * y * 71);
        }
        bytes[i] = bytes[i + 1] = bytes[i + 2] = Math.min(255, shade);
        bytes[i + 3] = 255;
      }
    const map = new THREE.DataTexture(bytes, n, n);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.setScalar(pattern === 'tile' ? 1.15 : 0.37);
    map.generateMipmaps = true;
    map.magFilter = THREE.LinearFilter;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.anisotropy = 4;
    map.needsUpdate = true;
    m.map = map;
  }
  materials.set(key, m);
  return m;
}
export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(x, y, z);
  item.castShadow = item.receiveShadow = true;
  parent.add(item);
  return item;
}
// Sample a curved surface. The callback may override the texture coordinates.
export function grid(parent, nu, nv, point, material) {
  const vertices = [],
    uv = [],
    faces = [];
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const [x, y, z, u = x, v = z] = point(i / nu, j / nv);
      vertices.push(x, y, z);
      uv.push(u, v);
      const k = i * (nv + 1) + j;
      if (i && j) faces.push(k - nv - 2, k - 1, k, k - nv - 2, k, k - nv - 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(faces);
  g.computeVertexNormals();
  return mesh(parent, g, material);
}

// Arched cut-outs are part of the wall profile. All openings reach the other
// side, including the central sloping vault of Fangcheng.
export function arcade(parent, w, h, d, openings, material, slope = 0) {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  for (const [x, r, spring] of openings) {
    shape.lineTo(x - r, 0);
    shape.lineTo(x - r, spring);
    shape.absarc(x, spring, r, Math.PI, 0, true);
    shape.lineTo(x + r, 0);
  }
  shape.lineTo(w / 2, 0);
  shape.lineTo(w / 2, h);
  shape.lineTo(-w / 2, h);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 15 });
  if (slope) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) < h - 0.01) pos.setY(i, pos.getY(i) + (1 - pos.getZ(i) / d) * slope);
    }
    geo.computeVertexNormals();
  }
  return mesh(parent, geo, material, 0, 0, -d / 2);
}

export const blue = { tile: 0x285fa6, ridge: 0x204881, wood: 0x555d64, band: 0xcac3ae, edge: 0x81a5b7 };
export const ochre = { tile: 0xe2a044, ridge: 0xc77820, wood: 0x68251d, band: 0x204843, edge: 0xf0bb6b };
export const jade = { tile: 0x208462, ridge: 0x145845, wood: 0x712b1c, band: 0x286374, edge: 0xedae53 };

// 歇山顶。上檐有山花与正脊，下檐沿四面连续出挑。瓦垄坐标沿坡向展开。
export function roof(parent, w, d, y, h, palette, apron = false) {
  const { tile, ridge, wood, band, edge } = palette;
  const surface = finish(tile, 'tile');
  const eave = Math.min(0.97, d * 0.052);
  const cut = apron ? 0.77 : 0.56;
  const width = w / 2,
    depth = d / 2;
  const hx = width * 0.7;
  // Outer rim at t=0. The upper side slope ends below a vertical gable.
  const hip = (t) => width - (width - hx) * Math.min(1, t / cut);
  const inset = (t) => depth * (1 - t);
  const lift = (s, t) =>
    y + h * (t * 0.52 + t * t * 0.48) + eave * Math.pow(Math.abs(s), 5) * (1 - t) ** 3;
  const limit = apron ? 0.48 : 1;
  const end = apron ? limit : cut;
  for (const side of [-1, 1]) {
    grid(
      parent,
      36,
      12,
      (u, v) => {
        const s = u * 2 - 1,
          t = v * limit;
        return [s * hip(t), lift(s, t), side * inset(t), s * hip(t), t * depth];
      },
      surface,
    );
    grid(
      parent,
      26,
      10,
      (u, v) => {
        const s = u * 2 - 1,
          t = v * end;
        return [side * hip(t), lift(s, t), s * inset(t), s * inset(t), t * width * 0.62];
      },
      surface,
    );
    if (!apron)
      grid(
        parent,
        16,
        2,
        (u, v) => {
          const z = (u * 2 - 1) * inset(cut);
          return [
            side * (hx - 0.05),
            THREE.MathUtils.lerp(lift(1, cut) - 0.2, lift(1, 1 - Math.abs(z) / depth), v),
            z,
          ];
        },
        finish(wood),
      );
  }
  craft(parent, ({ block, line, puff }) => {
    const trace = (n, at, r, c) => {
      for (let j = 0; j < n; j++) line(at(j / n), at((j + 1) / n), r, c);
    };
    if (!apron) {
      block(0, y + h + 0.13, 0, hx * 2 + 0.7, 0.48, 0.52, ridge);
      block(0, y + h + 0.42, 0, hx * 2 + 0.88, 0.16, 0.47, edge);
    }
    for (const s of [-1, 1]) {
      for (const [delta, r, col] of [
        [-0.14, 0.153, wood],
        [0.032, 0.075, ridge],
      ]) {
        trace(28, (t) => [(t * 2 - 1) * width, lift(t * 2 - 1, 0) + delta, s * depth], r, col);
        trace(20, (t) => [s * width, lift(t * 2 - 1, 0) + delta, (t * 2 - 1) * depth], r, col);
      }
      if (!apron) {
        line([s * hx, y + h, 0], [s * (hx + 0.76), y + h + 1.13, 0], 0.29, ridge);
        puff(s * (hx + 0.75), y + h + 1.15, 0, 0.37, 0.41, 0.36, ridge);
        line([s * (hx + 0.63), y + h + 1.12, 0], [s * (hx - 0.04), y + h + 0.87, 0], 0.13, edge);
      }
      for (const q of [-1, 1]) {
        trace(
          13,
          (v) => {
            const t = v * limit;
            return [s * hip(t), lift(1, t) + 0.107, q * inset(t)];
          },
          0.154,
          ridge,
        );
        if (!apron)
          for (let i = 0; i < 5; i++) {
            const t = 0.048 + i * 0.052;
            puff(s * hip(t), lift(1, t) + 0.36, q * inset(t), 0.12, 0.21, 0.14, edge);
          }
      }
    }
    const x = width * 0.83,
      z = depth * 0.8;
    block(0, y - 0.34, 0, 2 * x, 0.54, 2 * z, band);
    block(0, y - 0.61, 0, 2 * x + 0.22, 0.09, 2 * z + 0.22, edge);
    block(0, y - 0.035, 0, 2 * x + 0.61, 0.16, 2 * z + 0.65, wood);
    for (const sign of [-1, 1]) {
      const count = Math.floor(w * 0.85);
      for (let j = 0; j < count; j++) {
        const u = (j / (count - 1) - 0.5) * 1.96 * x;
        block(u, y - 0.36, sign * z, 0.37, 0.49, 0.54, wood);
        block(u, y - 0.17, sign * (z + 0.19), 0.76, 0.13, 0.63, edge);
        line([u, y - 0.32, sign * z], [u, y - 0.055, sign * (depth - 0.24)], 0.095, wood);
      }
    }
  });
}

export function doubleRoof(parent, w, d, y, h, palette) {
  const lower = h * 0.29;
  roof(parent, w, d, y, lower / 0.37, palette, true);
  craft(parent, ({ block }) => {
    block(0, y + lower * 0.56, 0, w * 0.776, lower * 1.12, d * 0.6, palette.wood);
    block(0, y + lower * 0.86, 0, w * 0.79, 0.45, d * 0.62, palette.band);
  });
  roof(parent, w * 0.895, d * 0.785, y + lower, h - lower, palette);
}
