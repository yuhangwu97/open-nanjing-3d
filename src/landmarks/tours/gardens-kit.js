import { BackSide, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from 'three';
import { craft, inscription } from '../craft.js';

const tau = Math.PI * 2;
const surfaces = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.68 });
// Keep doubled water and roof surfaces from casting striped shadows on themselves.
surfaces.shadowSide = BackSide;
const grey = 0x3b4748, ivory = 0xeee3cc, stone = 0xcac2ad, wood = 0x783b2b;

// One indexed mesh per garden for the curved roofs, pools, hills and masonry.
// Each patch has its own normals so a tiled ridge stays sharp against the sky.
function patches(parent) {
  const positions = [], colors = [], faces = [];
  const color = new Color();
  function surface(tint, nu, nv, point) {
    const start = positions.length / 3;
    for (let i = 0; i <= nu; i++) {
      for (let j = 0; j <= nv; j++) {
        const u = i / nu, v = j / nv;
        positions.push(...point(u, v));
        color.set(typeof tint === 'function' ? tint(u, v) : tint);
        colors.push(color.r, color.g, color.b);
        const k = start + i * (nv + 1) + j;
        if (i && j) faces.push(k - nv - 2, k - 1, k, k - nv - 2, k, k - nv - 1);
      }
    }
  }
  function finish() {
    if (!positions.length) return;
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    const mesh = new Mesh(geo, surfaces);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  }
  return { surface, finish };
}

export function garden(build, ground = 0x8ba465) {
  const group = new Group();
  const { surface, finish } = patches(group);
  craft(group, (draw) => {
    const { block, puff, line, bays } = draw;
    block(0, 0, 0, 79, 0.5, 79, ground);

    function tree(x, z, h, tint, y = 0.24) {
      const r = h * 0.32;
      block(x, y + h * 0.28, z, h * 0.055, h * 0.56, h * 0.055, 0x5b4838);
      for (const s of [-1, 1]) {
        line([x, y + h * 0.32, z], [x + s * r * 0.68, y + h * 0.65, z + s], h * 0.018, 0x584137);
        puff(x + s * r * 0.53, y + h * 0.61, z + s * 0.67, r * 0.76, r * 0.8, r, tint, x);
      }
      puff(x, y + h * 0.82, z, r, r, r * 0.91, tint, z);
    }

    function pool(x, z, rx, rz, level = 0.51) {
      function edge(t) {
        const a = tau * t;
        const scale = 0.95 + 0.07 * Math.cos(3 * a) + 0.042 * Math.sin(7 * a);
        return [rx * scale * Math.cos(a), rz * scale * Math.sin(a)];
      }
      surface((u, v) => v === 1 ? 0x82b8a1 : 0x3d9998, 56, 5, (u, v) => {
        const [dx, dz] = edge(u);
        return [x + v * dx, level, z + v * dz];
      });
      for (let i = 0; i < 56; i++) {
        const [dx, dz] = edge(i / 56);
        const [nx, nz] = edge((i + 1) / 56);
        const r = 0.36 + 0.08 * Math.cos(i * 4);
        line([x + dx, level - 0.18, z + dz], [x + nx, level - 0.18, z + nz], r, i % 3 ? 0xa69e81 : 0x878970);
        if (i % 2) {
          const t = 0.34 + 0.35 * (1 + Math.sin(i * 6.8)) / 2;
          block(x + dx * t, level + 0.025, z + dz * t, 0.55 + i % 4 * 0.56, 0.025, 0.095, 0x92d2c2);
        }
      }
    }

    function roof(x, y, z, width, depth, rise, tile = grey, lift = 0.72) {
      const ridge = width * 0.68;
      for (let face = 0; face < 4; face++) {
        const s = face < 2 ? 1 : -1;
        const point = (u, v) => {
          const t = 2 * u - 1;
          const dx = (face % 2 ? 1 : t) * s * (width * (1 - v) + ridge * v) / 2;
          const dz = (face % 2 ? -t : 1) * s * depth * (1 - v) / 2;
          const up = rise * v * (0.5 + v * 0.5) + lift * t ** 6 * (1 - v) ** 3;
          return [x + dx, y + up, z + dz];
        };
        surface(tile, 14, 6, point);
        for (let i = 0; i < 14; i++) line(point(i / 14, 0), point((i + 1) / 14, 0), 0.15, tile);
        for (let i = 0; i < 5; i++) line(point(0, i / 5), point(0, (i + 1) / 5), 0.17, tile);
      }
      block(x, y + rise + 0.12, z, ridge + 0.8, 0.34, 0.46, tile);
      if (lift > 0.1) {
        for (const s of [-1, 1]) {
          line([x + s * ridge / 2, y + rise, z], [x + s * (ridge / 2 + 0.5), y + rise + 0.73, z], 0.17, tile);
        }
      }
    }

    function hall(x, y, z, w, d, name, floors = 1, timber = wood) {
      const h = 5.7;
      block(x, y + 0.38, z, w + 2.2, 0.8, d + 2, stone);
      for (let i = 0; i < floors; i++) {
        const base = y + 0.78 + i * h;
        const inset = i * 1.2;
        const width = w - 2 * inset, depth = d - inset;
        const front = z + depth / 2;
        block(x, base + h / 2, z - 0.4, width, h, depth - 1, ivory);
        const n = width >= 18 ? 5 : 3;
        bays(x, base, front - 0.75, width - 0.7, h - 0.34, n, timber, 0x4b6f6c, 0xbb9663);
        for (let j = 0; j <= n; j++) {
          const px = x + width * (j / n - 0.5);
          block(px, base + h / 2, front + 0.3, 0.37, h, 0.37, timber);
          block(px, base + 0.27, front + 0.3, 0.6, 0.54, 0.6, stone);
          block(px, base + h - 0.52, front + 0.3, 0.76, 0.37, 0.81, timber);
        }
        block(x, base + h - 0.19, z, width + 1.6, 0.44, depth + 1.8, timber);
        if (i) {
          block(x, base + 0.15, front + 0.7, width + 1, 0.28, 1.8, timber);
          block(x, base + 1.3, front + 1.45, width + 1, 0.14, 0.17, timber);
          for (let j = -n * 2; j <= n * 2; j++)
            block(x + (width + 0.8) * j / (4 * n), base + 0.78, front + 1.45, 0.13, 1.12, 0.13, timber);
        }
        const last = i === floors - 1;
        roof(x, base + h, z, width + 3.4, depth + 3.6, last ? depth * 0.34 : 1.3);
        if (last && name) group.add(inscription(name, 4.7, 1.45, x, base + h - 0.94, front + 0.95, '#ffe3a2', '#293730'));
      }
    }

    function pavilion(x, y, z, r, shade = wood) {
      const apex = y + r * 1.16;
      const point = (angle, v) => {
        const t = angle * 6, a = Math.floor(t), u = t - a;
        const A = a * tau / 6, B = (a + 1) * tau / 6;
        const mix = (fn) => fn(A) * (1 - u) + fn(B) * u;
        const h = r * (0.82 * v ** 1.7 + 0.22 * (2 * u - 1) ** 4 * (1 - v) ** 3);
        return [x + r * (1 - v) * mix(Math.cos), apex + h, z + r * (1 - v) * mix(Math.sin)];
      };
      surface(grey, 48, 7, point);
      for (let i = 0; i < 6; i++) {
        const [px, , pz] = point(i / 6, 0.26);
        const [nx, , nz] = point((i + 1) / 6, 0.26);
        block(px, (apex + y) / 2 + 0.3, pz, 0.34, apex - y + 0.6, 0.34, shade);
        line([px, apex, pz], [nx, apex, nz], 0.22, shade);
        for (let j = 0; j < 7; j++) line(point(i / 6, j / 7), point(i / 6, (j + 1) / 7), 0.16, grey);
      }
      puff(x, apex + r * 0.82 + 0.23, z, 0.46, 0.69, 0.46, 0xbf9857);
    }
    build({ ...draw, group, surface, tree, pool, hall, roof, pavilion });
  });
  finish();
  return group;
}
