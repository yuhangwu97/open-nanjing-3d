import * as THREE from 'three';
import { seededRandom } from '../../core/districts.js';
import { craft, inscription } from '../craft.js';
import { basalt, meadowDetails } from './liuhe-ridges.js';
import { createJinniuLake } from './jinniu-lake.js';

const sides = [-1, 1];
const tau = Math.PI * 2;
const foliage = [0x375f43, 0x43704b, 0x69944b, 0x8eaa54, 0x466d39];
const faceMaterial = new THREE.MeshStandardMaterial({
  flatShading: true, vertexColors: true, side: THREE.DoubleSide,
});

// Each 80 × 80 vignette uses the same three craft batches and a single
// coloured triangle mesh for bespoke surfaces (rocks, roofs, sails).
function model(draw) {
  return () => {
    const group = new THREE.Group();
    const random = seededRandom(841);
    const positions = [], colors = [], tint = new THREE.Color();
    function tri(a, b, c, color) {
      positions.push(...a, ...b, ...c);
      tint.set(color);
      for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
    }
    function quad(a, b, c, d, color) {
      tri(a, b, c, color);
      tri(c, d, a, color);
    }
    craft(group, (kit) => {
      const { block, puff } = kit;
      function tree(x, y, z, r, shade = foliage[Math.floor(random() * foliage.length)]) {
        block(x, y + r, z, r * 0.24, r * 2, r * 0.24, 0x604332);
        puff(x, y + r * 1.85, z, r, r * 1.3, r, shade, random() * tau);
        puff(x + r * 0.6, y + r * 1.43, z + r * 0.3, r * 0.75, r * 0.88, r * 0.69, shade);
      }
      // Keep the water and paths just above the streets in the atlas.
      const base = (color) => block(0, 0.1, 0, 79.8, 1, 79.8, color);
      draw({ ...kit, group, random, tri, quad, tree, base });
    });
    if (positions.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, faceMaterial);
      mesh.receiveShadow = mesh.castShadow = true;
      group.add(mesh);
    }
    return group;
  };
}

function ripples({ block, random }, color) {
  for (let i = 0; i < 90; i++)
    block(74 * random() - 37, 0.616, 74 * random() - 37, 0.6 + 3 * random(), 0.025, 0.12, color);
}

function rail({ block, line }, points, color) {
  points.forEach(([x, y, z], i) => {
    block(x, y + 0.73, z, 0.29, 1.55, 0.29, color);
    if (i === 0) return;
    const [u, v, w] = points[i - 1];
    for (const h of [0.61, 1.38]) line([u, v + h, w], [x, y + h, z], 0.1, color);
  });
}

function yanziji(kit) {
  const { group, base, block, line, puff, quad, tri, random, tree } = kit;
  base(0x459da6);
  ripples(kit, 0x80c8bc);
  const rock = [0x8f4b39, 0xb6664a, 0x985039, 0xc17956, 0x713e35];
  // Asymmetric strata leave a steep prow on the river side and a forested
  // saddle on the landward side. The last ring is the balustrade terrace.
  const rings = [[-0.4, 21, 30, -6], [5, 19, 28, -6], [14, 17, 23, -4], [18, 13, 17, -3]];
  const count = 35;
  let prev;
  for (const [y, rx, rz, cz] of rings) {
    const points = Array.from({ length: count }, (_, i) => {
      const a = i * tau / count;
      const r = 1 + Math.sin(5 * a) * 0.06 + 0.09 * random();
      const elevation = y === 5 || y === 14 ? y + 2 * random() : y;
      return [Math.sin(a) * r * rx, elevation, cz + Math.cos(a) * r * rz];
    });
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      if (prev) quad(prev[i], prev[j], points[j], points[i], rock[i % rock.length]);
      if (y === 18) tri(points[i], points[j], [0, 18, 0], 0x838854);
    }
    prev = points;
  }
  for (let i = 0; i < 43; i++) {
    const a = i * 2.4;
    const x = 20 * Math.sin(a), z = -6 + 29 * Math.cos(a);
    puff(x, 0.9, z, 1.2 + 2 * random(), 1 + 2.7 * random(), 2.2, rock[i % 5], a);
  }
  for (let i = 0; i < 30; i++) {
    const x = (i % 2 ? 1 : -1) * (3 + random() * 7);
    tree(x, 17, -13 + 10 * random(), 1.6 + 1.5 * random());
  }
  rail(kit, Array.from({ length: 13 }, (_, i) => {
    const a = (i - 6) * 0.23;
    return [11 * Math.sin(a), 18, 11 * Math.cos(a)];
  }), 0xd8c8aa);
  block(0, 18.13, -3, 4.6, 0.3, 29, 0xbdae92);
  block(0, 18.4, 2, 9, 0.8, 9, 0xdac7a2);
  block(0, 19, 2, 3, 0.55, 1.8, 0x8b8173);
  block(0, 21.25, 2, 2.06, 4, 0.78, 0xbeb6a2);
  group.add(inscription(['燕子矶'], 1.1, 3.4, 0, 21.25, 2.41, '#433534'));
  for (let i = 0; i < 6; i++) {
    const point = (j, r, y) => [r * Math.sin(tau * (j + 0.5) / 6), y, 2 + r * Math.cos(tau * (j + 0.5) / 6)];
    line(point(i, 3.8, 18.8), point(i, 3.8, 24.2), 0.23, 0x942f20);
    line(point(i, 3.8, 24), point(i + 1, 3.8, 24), 0.23, 0x81271f);
    const a = point(i, 5.8, 25.1), b = point(i, 2.9, 25.65);
    const center = [0, 28.6, 2];
    for (const step of [-0.5, 0.5]) {
      const mid = point(i + step, 4.95, 24.25), top = point(i + step, 2.53, 25.55);
      quad(a, mid, top, b, 0x344b51);
      tri(b, top, center, 0x3a5056);
      line(a, mid, 0.12, 0xb3915d);
    }
    line(a, b, 0.13, 0xb39669);
    line(b, center, 0.13, 0xb39669);
  }
  puff(0, 28.9, 2, 0.53, 0.97, 0.53, 0xd3aa56);
  // A low river barge gives the vertical face a scale reference.
  block(-20, 1.09, 28, 17, 1, 4, 0x233e4e);
  block(-25, 2.35, 28, 3.9, 1.9, 3.7, 0xf6f0de);
  block(-25, 3, 28, 4.1, 0.48, 3.82, 0x345668);
  for (let i = 0; i < 4; i++) block(-21 + i * 2.6, 2.15, 28, 2.5, 1.35, 3.4, i % 2 ? 0xb95937 : 0x59919a);
}

function pukou({ group, base, block, line, puff, quad, tri, tree, random }) {
  const cream = 0xf2d5a0, dark = 0x433933, trim = 0xf9efd3, iron = 0x486576;
  base(0x96a067);
  block(0, 0.68, 4, 79, 0.22, 47, 0xb0a594);
  for (let i = 0; i < 40; i++) tree(66 * random() - 33, 0.6, -34 + 11 * random(), 2.6 + 1.65 * random());
  for (const s of sides) {
    for (let i = 0; i < 9; i++) tree(34 * s, 0.6, 34 - i * 1.8, 2.8);
  }
  // Ochre masonry, tall casements, window sills and a pitched tile roof.
  function hall(x, w, h, z, columns) {
    block(x, 0.8 + h / 2, z - 6, w, h, 12, cream);
    block(x, 1.28, z - 6, w + 0.4, 1, 12.35, 0x988578);
    block(x, h + 0.75, z - 6, w + 1, 0.55, 13.2, trim);
    for (const s of sides) {
      const a = x - (w / 2 + 0.9), b = x + (w / 2 + 0.9), ridge = z - 6;
      quad([a,h+1,ridge+7*s],[b,h+1,ridge+7*s],[b,h+4,ridge],[a,h+4,ridge],0xa3412b);
      const end = x + w * s / 2;
      tri([end,h+1,ridge+7],[end,h+1,ridge-7],[end,h+4,ridge],cream);
      for (let i = a; i <= b; i += 0.95)
        line([i, h + 1, ridge + 7 * s], [i, h + 4, ridge], 0.05, 0xc46038);
      block(end - s * 0.48, 0.8 + h / 2, z + 0.06, 0.7, h, 0.4, trim);
    }
    for (let i = 0; i < columns; i++) {
      const u = x + (i - (columns - 1) / 2) * (w - 2) / columns;
      for (const v of [3.5, h - 1.3]) {
        block(u, v, z + 0.1, 2.13, 2.96, 0.22, dark);
        block(u, v, z + 0.24, 1.83, 2.72, 0.14, 0x60818a);
        block(u, v, z + 0.34, 0.14, 2.7, 0.13, trim);
        block(u, v + 0.34, z + 0.34, 1.83, 0.12, 0.13, trim);
        block(u, v - 1.56, z + 0.18, 2.55, 0.21, 0.61, trim);
      }
    }
  }
  for (const s of sides) hall(18 * s, 20, 8.6, -9, 5);
  hall(0, 16.1, 11.8, -7, 4);
  block(0, 3.7, -6.46, 7.4, 6, 0.54, dark);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 1.76;
    block(x, 3.98, -6.16, 1.66, 4.88, 0.09, 0x855338);
    block(x, 2.12, -6.08, 1.31, 0.77, 0.1, 0x653928);
    for (const s of sides) {
      for (const y of [3.52, 4.94, 6])
        block(x + s * 0.37, y, -6.08, 0.61, y === 6 ? 0.6 : 1.29, 0.1, 0x44595d);
    }
    block(x + (i % 2 ? -0.59 : 0.59), 2.8, -5.98, 0.065, 0.69, 0.12, 0xb59651);
  }
  group.add(inscription('浦口站', 7, 1.8, 0, 7.87, -6.38, '#24363b', '#f3edd6'));
  block(0, 1.09, 0.8, 78, 0.62, 14.5, 0xd8c7ac);
  block(0, 1.41, 7.3, 77.9, 0.04, 0.36, 0xd5a43f);
  // The blue twin posts carry curved ribs all the way to the hall.
  for (let i = 0; i < 5; i++) {
    const z = -6 + i * 3;
    for (const s of sides) {
      for (const x of [3.1, 3.59]) block(x * s, 3.36, z, 0.23, 4.1, 0.25, iron);
      block(3.35 * s, 1.87, z, 0.94, 0.95, 0.64, iron);
    }
    const arch = (j, v) => [3.7 * Math.cos(Math.PI * j / 12), 5.4 + 1.9 * Math.sin(Math.PI * j / 12), v];
    for (let j = 0; j < 12; j++) {
      line(arch(j, z), arch(j + 1, z), 0.16, iron);
      if (i < 4) quad(arch(j,z),arch(j+1,z),arch(j+1,z+3),arch(j,z+3),0x829aa6);
    }
  }
  for (const z of [11.2, 19]) {
    block(0, 0.84, z, 79, 0.12, 5.5, 0x90877d);
    for (let x = -38; x <= 38; x += 1.24) block(x, 0.94, z, 0.38, 0.15, 3.6, 0x5b4130);
    for (const s of sides) block(0, 1.12, z + s * 1.1, 79, 0.24, 0.21, 0x574e4a);
  }
  for (const x of [6, 26]) {
    block(x, 4.27, 19, 19.3, 4.08, 4.6, 0x214f3a);
    block(x, 6.36, 19, 19.6, 0.55, 4.79, 0x67746c);
    for (const y of [3.74, 5.83]) block(x, y, 19, 19.35, 0.17, 4.69, 0xedc35e);
    for (let i = -4; i <= 4; i++) {
      block(x + i * 1.92, 4.92, 19, 1.41, 1.35, 4.68, 0xb4cecb);
      block(x + i * 1.92, 5.24, 19, 1.43, 0.09, 4.72, 0x486156);
    }
    for (const offset of [-7.6, -5.6, 5.6, 7.6])
      for (const s of sides) puff(x + offset, 1.91, 19 + s * 1.1, 0.87, 0.87, 0.36, 0x282a29);
  }
  // The platform camera sees the end of the carriage head-on.
  block(-3.76, 4.26, 19, 0.26, 4, 2.08, 0x292f2d);
  block(-3.92, 4.29, 19, 0.12, 3.58, 1.59, 0x39674c);
  block(-4, 5.03, 19, 0.07, 1.23, 1.18, 0xacc5bc);
  block(-4.06, 2.29, 19, 0.91, 0.3, 1.89, 0x333537);
  for (const s of sides) {
    puff(-3.74, 3.49, 19 + s * 1.71, 0.18, 0.23, 0.23, 0xbd351f);
    block(-3.78, 4.59, 19 + s * 1.25, 0.12, 1.4, 0.11, 0xd1c8ad);
  }
}

// Sample the ground once per grid vertex. The same height functions place
// the trees, flowers and footpath on the ridges, including between peaks.
function terrain({ quad }, height, palette) {
  const row = z => Array.from({ length: 33 }, (_, i) => {
    const x = (i - 16) * 2.45;
    const edge = i === 0 || i === 32 || Math.abs(z) > 39;
    return [x, edge ? 0.24 : height(x, z), z];
  });
  let last = row(-39.2);
  for (let j = 1; j <= 32; j++) {
    const points = row((j - 16) * 2.45);
    for (let i = 0; i < 32; i++) {
      const [x, y, z] = points[i];
      const band = 0.5 + 0.19 * Math.sin(x / 6 + z / 5) + 0.17 * Math.cos(z / 7) + Math.sin(y * 2) * 0.12;
      quad(last[i], points[i], points[i + 1], last[i + 1], palette[Math.floor(band * palette.length)]);
    }
    last = points;
  }
}
function peak(x, z, rx, rz) {
  return Math.exp(-((x / rx) ** 2 + (z / rz) ** 2));
}
function lakeshore(kit, height, color, glitter) {
  const { base, tree, random } = kit;
  base(color);
  ripples(kit, glitter);
  terrain(kit, height, foliage);
  for (let i = 0; i < 230; i++) {
    const x = 69 * random() - 34.5, z = 69 * random() - 34.5;
    const y = height(x, z);
    if (y > 1.5) tree(x, y - 0.54, z, 1.2 + random() * 1.2);
  }
}
function jetty({ block }, x, z, length) {
  for (let i = 0; i < length; i++) {
    block(x, 1.18, z + i, 4.8, 0.32, 0.95, i % 2 ? 0xac7549 : 0xc28e55);
    if (i % 3 === 0) for (const s of sides) block(x + 2.3 * s, 1.1, z + i, 0.42, 1.85, 0.42, 0x71442e);
  }
}

function pearlSpring(kit) {
  const { group, line, puff, ring, block } = kit;
  const height = (x, z) => 11 * peak(x + 16, z + 21, 16, 10) + 8 * peak(x - 18, z + 22, 19, 11)
    + 5 * peak(x + 30, z - 1, 6, 21) + 6 * peak(x - 30, z, 6, 25) - 0.78;
  lakeshore(kit, height, 0x2a9792, 0x66c9c0);
  // Pearl spring and Mirror Lake share the frame, joined by a low rock rim.
  for (let i = 0; i < 34; i++) {
    const a = tau * i / 34;
    const x = -11 + 11 * Math.sin(a), z = 6 + 9 * Math.cos(a);
    const r = 1.4 + 0.34 * Math.sin(4 * a);
    puff(x, 0.92, z, r, r * 0.9, r, i % 3 ? 0xbab59c : 0x8a9186, a);
    if (i % 3 === 0 && z < 8) puff(x, 1.93, z, 1.2, 0.92, 1.29, 0x92ae54);
  }
  puff(-11, 0.64, 6, 10.7, 0.32, 8.6, 0x56c9b2);
  for (const [x, z] of [[-12,5], [-8,6], [-14,8]]) {
    for (let i = 0; i < 9; i++) {
      const r = 0.33 - i * 0.024;
      puff(x + Math.sin(i * 2) * 0.59, 0.97 + i * 0.15, z + Math.cos(i) * 0.49, r, r, r, 0xe3fff5);
    }
    ring(x, 1, z, 1.7, 1.24, 0.048, 0xe9ffff, 18);
  }
  puff(-11, 2.67, -2.6, 4.13, 3.46, 1.63, 0x908678);
  group.add(inscription('珍珠泉', 5.2, 1.6, -11, 3.24, -0.93, '#b63326'));
  jetty(kit, 12, -8, 17);
  for (const [x, z] of [[7, 4], [17, 1], [11, 18], [24, 23]]) {
    for (let i = -5; i <= 5; i++) {
      const u = x + i * 0.36;
      line([u, 0.97, z - 4], [u, 0.97, z + 4], 0.17, i % 2 ? 0xe5b954 : 0xd8a947);
      line([u, 0.97, z + 4], [u, 1.52, z + 4.88], 0.17, 0xe5b954);
    }
    for (const s of sides) {
      block(x, 1.2, z + 3.58 * s, 4.1, 0.17, 0.25, 0x8b5329);
      block(x, 1.47, z + 1.3 * s, 3.21, 0.63, 0.8, 0x98562d);
    }
    line([x - 1.6, 1.3, z + 2], [x - 1.2, 2, z - 3.9], 0.11, 0x64482f);
  }
}

function meadow(kit) {
  const { base } = kit;
  const hills = (x, z) => 11 * peak(x + 22, z + 12, 12, 15)
    + 13 * peak(x - 5, z + 18, 17, 15) + 8 * peak(x - 21, z - 9, 16, 13)
    + 3 * peak(x + 4, z - 9, 17, 23) + 0.62;
  base(0x91a74c);
  terrain(kit, hills, [0xc3bc5d, 0xafbb53, 0x94af48, 0x9cae4e, 0xb6b855]);
  meadowDetails(kit, hills);
}

function hongshan(kit) {
  const { group, base, block, puff, line, random, tree } = kit;
  base(0x8fad61);
  for (let i = 0; i < 84; i++) {
    const x = 67 * random() - 33;
    tree(x, 0.6, -17 - random() * 17, 2.1 + random() * 2.42);
  }
  for (const s of sides)
    for (let i = 0; i < 13; i++) tree(s * (29 + 5 * random()), 0.6, -13 + i * 3.7, 3.4);
  // A timber lookout faces a naturalistic play yard with cross logs.
  for (const x of [-15, 15]) {
    block(x, 4.8, -14, 25, 8.4, 6, 0xc19b70);
    block(x, 9.23, -14, 27, 0.55, 8, 0x3e6046);
    for (let i = -5; i <= 5; i++) {
      block(x + i * 2.18, 4.9, -10.79, 1.8, 4.95, 0.43, 0x364e48);
      block(x + i * 2.18, 4.9, -10.49, 0.12, 4.95, 0.14, 0xad754d);
    }
  }
  block(0, 5.5, -11, 13, 10, 5, 0x76503c);
  block(0, 10.57, -11, 14.5, 0.48, 6.4, 0x486935);
  group.add(inscription('大熊猫馆', 10.6, 2.69, 0, 8.23, -8.47, '#fff1bb'));
  for (const x of [-14, -8, 8, 14])
    for (const z of [-3, 3]) block(x, 3.1, z, 0.9, 5.1, 0.9, 0x6a4128);
  for (const s of sides) {
    for (let j = -5; j <= 5; j++)
      line([7 * s, 5.89, j * 0.69], [15 * s, 5.89, j * 0.69], 0.33, j % 2 ? 0xac7547 : 0x935836);
    line([9 * s, 5.51, 0], [16 * s, 1.04, 7], 0.49, 0x714426);
    for (let i = 0; i < 14; i++) {
      const x = s * (18 + 8 * random()), z = -7 + random() * 16, h = 6 + random() * 5;
      line([x, 0.6, z], [x + s, h, z], 0.12, 0x88a439);
      for (let j = 0; j < 6; j++)
        puff(x + s + Math.sin(j), h - j * 0.74, z + Math.cos(j), 1.7, 0.35, 0.62, j % 2 ? 0x4d7c39 : 0x62983e, j);
    }
  }
  const black = 0x242426, white = 0xfff5dc;
  function panda(x, y, z, size) {
    function part(dx, dy, dz, w, h, d, color) {
      puff(x + dx * size, y + dy * size, z + dz * size, size * w, size * h, size * d, color);
    }
    part(0, 1.37, 0, 1.32, 1.57, 1.11, white);
    part(0, 2.22, 0.1, 1.39, 0.75, 1.12, black);
    part(0, 3.04, 0.41, 1.41, 1.19, 1.15, white);
    for (const s of sides) {
      part(s * 0.96, 3.97, 0.32, 0.47, 0.46, 0.36, black);
      part(s * 0.56, 3.06, 1.41, 0.34, 0.42, 0.17, black);
      part(s * 0.49, 3.17, 1.57, 0.079, 0.079, 0.067, white);
      part(s * 1.06, 1.84, 0.86, 0.51, 0.69, 0.49, black);
      part(s * 0.97, 0.58, 0.93, 0.65, 0.62, 0.86, black);
    }
    part(0, 2.65, 1.48, 0.56, 0.41, 0.33, white);
    part(0, 2.79, 1.78, 0.24, 0.16, 0.13, black);
    line([x - 1.7*size, y + 1.3*size, z + 1.38*size], [x + 2.1*size, y + 2.56*size, z + 1.3*size], 0.09 * size, 0x99b346);
    for (const s of sides) {
      part(1.99, 2.52 + s * 0.16, 1.31, 0.35, 0.091, 0.13, 0x689536);
      part(s * 0.5, 3.13, 1.6, 0.072, 0.09, 0.046, 0x201b18);
    }
  }
  panda(-5, 0.65, 9.8, 1.85);
  panda(11, 6.28, 0, 1.23);
  for (let i = 0; i < 43; i++) {
    const x = 52 * random() - 26, z = 12 + random() * 4;
    if (Math.abs(x + 5) > 6) puff(x, 0.93, z, 1.22, 0.78, 1.04, i % 4 ? 0x70873c : 0x82816d);
  }
  block(0, 0.89, 25, 57, 0.63, 10, 0xd8b37b);
  rail(kit, Array.from({length: 19}, (_, i) => [(i-9)*3, 1.2, 20.5]), 0x6c4a2f);
}

export const north = [
  {
    id: 'yanziji', name: '燕子矶公园', district: '栖霞区', icon: '⛰️', height: 30,
    badge: '临江峭壁 · 御碑亭', aliases: ['燕子矶', '燕矶夕照', '幕燕滨江·燕子矶公园'], tags: ['幕燕滨江', '幕府山', '长江', '御碑亭'],
    description: '从船边向上看，红褐色的岩壁从江面陡然升起。登上矶顶，亭中石碑上刻着乾隆题写的“燕子矶”。',
    views: [
      ['燕矶临流', [-42, 40, 68], [0, 10, 2]],
      ['御碑亭', [0, 22.7, 22], [0, 23.8, 2]],
      ['舟边望崖', [-34, 5, 38], [-3, 12.7, 4]],
    ], create: model(yanziji),
  },
  {
    id: 'pukou_station', name: '浦口火车站旧址', district: '浦口区', icon: '🚂', height: 16,
    badge: '风雨廊 · 背影月台', aliases: ['浦口火车站', '浦口站', '浦口站(旧址)', '浦口火车站街区', '浦口老火车站'], tags: ['津浦铁路', '朱自清', '绿皮火车', '背影'],
    description: '走近米黄色的老站房，双柱拱廊一跨接着一跨。切换到轨道边，沿着月台回望朱自清笔下的送别之地。',
    views: [
      ['津浦老站', [-38, 37, 58], [0, 4, 0]],
      ['双柱风雨廊', [0, 3.4, 16], [0, 4.85, -3]],
      ['背影月台', [-22, 4.8, 11.6], [9, 3.2, 13]],
    ], create: model(pukou),
  },
  {
    id: 'pearl_spring', name: '珍珠泉风景区', district: '浦口区', icon: '💧', height: 16,
    badge: '泉眼涌珠 · 镜山湖', aliases: ['珍珠泉', '珍珠泉风景名胜区', '南京珍珠泉风景区', '珍珠泉旅游度假区'], tags: ['晴雨泉', '喜客泉', '竹筏', '老山'],
    description: '靠近石围的泉眼，细小气泡在碧水上散成一圈圈涟漪。另一边是镜山湖，竹排停在木码头两侧。',
    views: [
      ['泉湖相映', [16, 43, 58], [0, 3, 0]],
      ['泉眼涌珠', [-9, 7, 19], [-11, 1.2, 4]],
      ['镜山湖竹筏', [24, 9, 27], [11, 1.7, 9]],
    ], create: model(pearlSpring),
  },
  {
    id: 'jinniu_lake', name: '金牛湖风景区', district: '六合区', icon: '⛵', height: 19,
    badge: '金牛山 · 湖上扬帆', aliases: ['金牛湖', '金牛湖景区', '南京金牛湖风景区', '金牛山水库'],
    tags: ['青奥', '帆船', '奥帆基地', '金牛山', '金牛牧童', '放牧亭'],
    description: '金牛山环抱着一弯碧水。西岸的帆船越过浮标，船尾划出白浪。沿湖岸向东，金牛背上的牧童和岸边的亭子渐渐映入眼帘。',
    tips: '从「湖上扬帆」看风鼓起船帆，到「帆船码头」找救生圈和系船缆绳，再切到「金牛牧童」细看湖边雕塑。',
    views: [
      ['金牛湖山色', [-22, 46, 80], [0, 4, 3]],
      ['湖上扬帆', [1, 8.4, 40], [-6, 7.9, 16]],
      ['帆船码头', [-13, 7.3, 15], [-23, 3.2, 0.25]],
      ['金牛牧童', [5, 5.1, 14.7], [11, 3.6, 0.45]],
    ], create: createJinniuLake,
  },
  {
    id: 'lian_shan', name: '恋山坝上草原', district: '六合区', icon: '🌾', height: 15,
    badge: '三峰草甸 · 山脊小径', aliases: ['恋山', '练山', '练山草甸', '恋山草甸', '南京六合恋山坝上草原'], tags: ['程桥', '坝上草原', '南京小呼伦贝尔', '露营'],
    description: '从恋山木牌旁踏上土径，草穗间露出灰褐色的石头。越过营地，沿着连起三座山头的小路，能看见远处背包客的身影。',
    tips: '从「恋山花径」沿小路望向山坡，再切到「山脊小径」看三峰之间的鞍部。',
    views: [
      ['三峰草甸', [39, 41, 61], [0, 4, -1]],
      ['草坡营地', [-11, 7.8, 27], [-10, 4.8, 11]],
      ['山脊小径', [12, 17, 3], [-5, 11, -14]],
      ['恋山花径', [4.3, 4.1, 32], [4.7, 3.27, 21]],
    ], create: model(meadow),
  },
  {
    id: 'guizi_mountain', name: '桂子山石柱林景区', district: '六合区', icon: '🪨', height: 26,
    badge: '玄武岩 · 柱状节理', aliases: ['桂子山', '桂子山石柱林', '石柱林'], tags: ['火山', '玄武岩', '地质公园', '冶山'],
    description: '玄武岩熔岩冷却时收缩开裂，形成了五棱、六棱的石柱。站在水潭旁的栈道上仰看石壁，石柱间还夹着横向的裂缝。',
    tips: '在「石林小课堂」看示意图，再切换「多边形柱顶」，找一找哪几根岩柱有五条边。',
    views: [
      ['玄武岩石壁', [38, 32, 53], [0, 10, -7]],
      ['栈道仰望', [-8, 3.8, 18], [-4, 12, -9]],
      ['多边形柱顶', [9, 35, -5], [5, 14, -11]],
      ['石林小课堂', [12.2, 3.7, 22.5], [11, 2.41, 10.2]],
    ],
    create: model(({ base, group }) => {
      // Keep the square display base in the atlas only. The street map
      // supplies a curved clearing, a path and the actual park perimeter.
      base(0x829452);
      const forest = model(basalt)();
      forest.name = 'street-model';
      group.add(forest);
    }),
  },
  {
    id: 'hongshan_zoo', name: '南京市红山森林动物园', district: '玄武区', icon: '🐼', height: 15,
    badge: '大熊猫馆 · 林间栖架', aliases: ['红山', '红山动物园', '红山森林动物园', '南京红山森林动物园', '红山森林动物园-熊猫馆'], tags: ['大熊猫', '林间栖架', '竹林', '动物园'],
    description: '走到大熊猫馆前的观察台，看看竹丛和原木搭成的活动场。草地上的大熊猫抱着竹子，另一只坐在高处的木架上。',
    views: [
      ['大熊猫馆', [-25, 25, 51], [0, 4.2, 0]],
      ['抱竹进食', [-1, 5.1, 26], [-5, 4.45, 10]],
      ['林间栖架', [17, 10, 14], [11, 8.1, 0]],
    ], create: model(hongshan),
  },
];
