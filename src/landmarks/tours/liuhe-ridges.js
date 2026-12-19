import { contourPath, inscription } from '../craft.js';

const tau = 2 * Math.PI;
const sides = [-1, 1];

// A trail walker sets the scale of both the meadow and the rock face.
export function hiker({ puff, line, block }, x, y, z, jacket, stride = 0) {
  const at = (u, h, v) => [x + u, y + h, z + v];
  for (const s of sides) {
    const step = s * stride;
    line(at(0.11 * s, 0.83, 0), at(0.14 * s, 0.09, step), 0.081, 0x344147);
    puff(...at(0.14 * s, 0.08, step - 0.05), 0.12, 0.09, 0.21, 0x412e22);
    line(at(0.19 * s, 1.26, 0), at(0.29 * s, 0.81, -step), 0.08, jacket);
    puff(...at(0.29 * s, 0.8, -step), 0.09, 0.10, 0.09, 0xdba07b);
  }
  puff(...at(0, 1.07, 0), 0.32, 0.45, 0.22, jacket);
  puff(...at(0, 1.57, -0.04), 0.2, 0.23, 0.21, 0xc68760);
  puff(...at(0, 1.72, -0.04), 0.37, 0.055, 0.36, 0xe5bd73);
  puff(...at(0, 1.77, -0.04), 0.24, 0.12, 0.23, 0xf9db98);
  block(...at(0, 1.13, 0.21), 0.4, 0.55, 0.22, 0x314d49);
  block(...at(0, 1.06, 0.34), 0.33, 0.22, 0.05, 0x62817a);
}

function tent({ line, tri, quad, block }, ground, x, z, color) {
  const point = (i, radius, lift) => {
    const a = tau * (i - 0.5) / 10;
    const u = x + radius * Math.sin(a), v = z + radius * Math.cos(a);
    return [u, ground(u, v) + lift, v];
  };
  const y = ground(x, z);
  const peak = [x, y + 4.08, z];
  // Bell tent with a raised canvas hem, sewn panels, tension cords and stakes.
  for (let i = 0; i < 10; i++) {
    const a = point(i, 3, 0.89), b = point(i + 1, 3, 0.89);
    quad(point(i, 3.22, -0.16), point(i + 1, 3.22, -0.16), b, a, i ? color : 0x51382c);
    tri(a, b, peak, i ? color : 0x51382c);
    line(a, peak, 0.032, 0xfff3d7);
    line(a, b, 0.043, 0x7d5036);
    const anchor = point(i, 4.14, 0.12);
    line(a, anchor, 0.022, 0xfff3d7);
    block(...anchor, 0.09, 0.36, 0.09, 0x5e422d);
  }
  const inner = s => [x + 0.69 * s, y + 2.24, z + 1.7];
  const outer = s => [x + 1.79 * s, y + 1.85, z + 4.55];
  quad(inner(-1), inner(1), outer(1), outer(-1), color);
  for (const s of sides) {
    const [u, , v] = outer(s);
    line(outer(s), [u, ground(u, v) - 0.06, v], 0.051, 0x493831);
    line(outer(s), inner(s), 0.036, 0xfff3d7);
    line(inner(s), point(s > 0 ? 1 : 0, 3.22, 0), 0.05, 0xfff3d7);
  }
  line(outer(-1), outer(1), 0.05, 0x65452c);
  // A sagging string of bunting under the awning.
  const knot = t => [x + t * 1.76, y + 1.59 + 0.24 * t * t, z + 4.58];
  for (let i = -4; i < 4; i++) {
    const a = knot(i / 4), b = knot((i + 1) / 4);
    line(a, b, 0.015, 0xffebbd);
    tri(a, b, [a[0] + 0.22, a[1] - 0.33, a[2]], [0xe17246, 0xffedbb, 0x477776, 0xf2b23d][(i + 4) % 4]);
  }
}

function camp(kit, ground) {
  const { block, line, puff } = kit;
  tent(kit, ground, -8, 10, 0xe0a34b);
  tent(kit, ground, -17, 9, 0x698171);
  tent(kit, ground, 19, 9, 0xf2d9a1);
  const x = -10.25, z = 16, y = ground(x, z);
  for (let i = -2; i <= 2; i++) block(x, y + 0.56, z + i * 0.15, 1.66, 0.09, 0.14, 0xc18e56);
  for (const s of sides) {
    for (const side of sides) {
      const u = x + s * 0.62;
      line([u, y + 0.54, z + side * 0.31], [u, ground(u, z - side * 0.31), z - side * 0.31], 0.034, 0x514336);
    }
    const u = x + s * 1.36;
    block(u, ground(u, z) + 0.21, z, 0.46, 0.44, 0.5, 0x725033);
    block(u, ground(u, z) + 0.44, z, 0.56, 0.07, 0.59, 0xc09a61);
    puff(x + s * 0.54, y + 0.69, z, 0.1, 0.11, 0.1, 0xf6e8cc);
  }
  block(x, y + 0.81, z, 0.19, 0.43, 0.19, 0x527574);
  block(x, y + 1.04, z, 0.19, 0.07, 0.19, 0xdad3b4);
}

export function meadowDetails(kit, ground) {
  const { group, tri, puff, block, random, tree } = kit;
  const pathX = z => 3.2 + 3.2 * Math.sin((z - 6) * 0.21);
  const crestZ = x => -15.2 - 0.23 * (x + 8) + 1.2 * Math.sin((x - 6) * 0.32);
  const trail = [];
  for (let z = 34; z >= -18; z -= 2) trail.push([pathX(z), z]);
  for (let x = 4; x >= -24; x -= 2) trail.push([x, crestZ(x)]);
  contourPath(group, trail, (x, z) => ground(x, z) + 0.17, 1.56, 0xe3c698);
  camp(kit, ground);
  // A few stones emerge from the thin soil. Grass blades and seed heads share
  // the terrain's mesh, bending in the same direction along the open ridges.
  for (let i = 0; i < 1590; i++) {
    const x = i < 1320 ? 72 * random() - 36 : -3 + random() * 15;
    const z = i < 1320 ? 67 * random() - 33 : 16 + random() * 13;
    if ((z >= -19 && Math.abs(pathX(z) - x) < 1.22) ||
        (x >= -25 && x < 7 && Math.abs(crestZ(x) - z) < 1.18) ||
        (x > -21 && x < -4 && z > 5 && z < 17) ||
        (x > 15 && x < 23 && z > 5 && z < 14)) continue;
    const y = ground(x, z);
    if (i % 13 === 0) {
      const s = 0.37 + random() * 0.78;
      puff(x, y - 0.08, z, s, s * 0.59, s * 0.77, i % 2 ? 0xa19372 : 0x867669, x);
      puff(x + 0.81 * s, y - 0.04, z + 0.24, s * 0.6, s * 0.32, s * 0.56, 0xc0af90, z);
      continue;
    }
    const h = 0.32 + random() * 0.7;
    for (let k = -1; k <= 1; k++) {
      const u = x + k * 0.13, v = z + k * 0.09;
      tri([u - 0.12, y - 0.13, v], [u + 0.13, y - 0.13, v + 0.08],
        [u + (0.35 + k * 0.51) * h, y + h * (1 - 0.25 * Math.abs(k)), v - 0.1],
        [0x718d3a, 0xbac258, 0x8fa445][k + 1]);
    }
    if (i % 4 === 0) {
      tri([x + 0.18 * h, y + 0.57 * h, z - 0.08], [x + 0.55 * h, y + 1.24 * h, z - 0.1],
        [x + 0.42 * h, y + 0.84 * h, z - 0.14], 0xf1d583);
    } else if (i % 7 === 0) {
      puff(x + 0.32 * h, y + h, z - 0.1, 0.17, 0.14, 0.17, i % 2 ? 0xfff2c7 : 0xf2b934);
    }
  }
  for (let i = 0; i < 36; i++) {
    const x = 67 * random() - 33.5, z = -31 - random() * 5;
    tree(x, ground(x, z) - 0.35, z, 1.34 + random());
  }
  const y = ground(5.3, 22);
  for (const s of sides) block(5.3 + s * 0.91, y + 0.98, 22, 0.17, 2.4, 0.17, 0x966737);
  block(5.3, y + 1.57, 22, 2.75, 1.16, 0.18, 0xf4e7c7);
  block(5.3, y + 2.2, 22, 2.9, 0.14, 0.36, 0x855531);
  group.add(inscription('恋山', 2.1, 1.05, 5.3, y + 1.57, 22.11, '#a63723'));
  for (const [x, z, coat] of [
    [pathX(12), 12, 0xd65534], [pathX(-5), -5, 0x276b76],
    [-7, crestZ(-7), 0xd7522f], [-9, crestZ(-9), 0x4d7775],
  ]) hiker(kit, x, ground(x, z) + 0.16, z, coat, 0.19);
}

const rock = [0x625d59, 0x787372, 0x504d51, 0x766c62, 0x595559, 0x827368];
const caps = [0xafa08c, 0x998f83, 0x827b76, 0xb29b81];

function column({ tri, quad, random }, x, z, height, radius, facets, lean) {
  const shade = rock[Math.floor(random() * rock.length)];
  const cap = caps[Math.floor(random() * caps.length)];
  const tilt = random() * tau;
  const top = [x + lean, height, z - height * 0.055];
  const rim = Math.min(0.12, height * 0.05);
  const vertices = Array.from({ length: facets }, (_, i) => {
    const angle = tau * i / facets;
    const u = radius * Math.sin(angle), v = radius * Math.cos(angle);
    const y = height + radius * Math.sin(angle + tilt) * 0.18;
    return {
      foot: [x + u, 0.54, z + v],
      side: [top[0] + u, y - rim, top[2] + v],
      edge: [top[0] + u * 0.87, y, top[2] + v * 0.87],
    };
  });
  for (let i = 0; i < facets; i++) {
    const a = vertices[i], b = vertices[(i + 1) % facets];
    quad(a.foot, b.foot, b.side, a.side, shade);
    quad(a.side, b.side, b.edge, a.edge, cap);
    tri(a.edge, b.edge, top, cap);
  }
  // Intermittent cross joints on the two outward facets, cut at a slight slant.
  for (let h = 2 + random() * 4; h < height - 1; h += 3 + random() * 4) {
    const joint = (index, offset) => {
      const { foot, side } = vertices[(index + facets) % facets];
      const t = (h + tilt * index * 0.049 + offset - foot[1]) / (side[1] - foot[1]);
      return [foot[0] + (side[0] - foot[0]) * t, h + tilt * index * 0.049 + offset,
        foot[2] + (side[2] - foot[2]) * t + 0.012];
    };
    for (const i of [-1, 0])
      quad(joint(i, 0), joint(i + 1, 0), joint(i + 1, 0.08), joint(i, 0.035), 0x332f30);
  }
}

function cliff(kit) {
  const { quad, tri, random, tree, puff } = kit;
  const wall = x => -10 + x * x * 0.007 + Math.sin(x * 0.26) * 1.33;
  const summit = x => 21.5 + 1.85 * Math.sin(0.18 * x) + Math.cos(0.42 * x) - x * x * 0.004;
  // The green crest rolls down behind the cliff. A dark core closes the
  // narrow gaps between the hexagonal columns from oblique viewpoints.
  const profile = x => [
    [x, 0.45, wall(x) - 2.86], [x, summit(x) - 0.9, wall(x) - 4.14],
    [x, summit(x) - 2.5, -24.6], [x, 0.5, -38.7],
  ];
  const colors = [0x393632, 0x728545, 0x687c42];
  for (let x = -30; x < 30; x++) {
    const a = profile(x), b = profile(x + 1);
    colors.forEach((color, j) => quad(a[j], b[j], b[j + 1], a[j + 1], color));
    if (x % 2 === 0) {
      tree(x, summit(x) - 2.42, wall(x) - 6 - random() * 6, 1.3 + random());
      puff(x, summit(x) - 1.1, wall(x) - 4.9, 1.95, 1.6, 2, 0x809048, x);
    }
  }
  for (const s of sides) {
    const [a, b, c, d] = profile(s * 30);
    tri(a, b, c, 0x716353);
    tri(a, c, d, 0x5f6746);
  }
  for (let row = 0; row < 5; row++) {
    for (let i = -30; i <= 30; i++) {
      const x = i + (row % 2) / 2;
      const z = wall(x) + (row - 4) * 0.87;
      const h = summit(x) + random() * 2.7 - row * row * (0.75 + random() * 0.47);
      const lean = Math.sin(x / 6) * 0.044 * Math.max(h, 1.5);
      const facets = row === 4 && i % 4 === 0 ? 5 : 6;
      column(kit, x, z, Math.max(h, 1.5), 0.566, facets, lean);
    }
  }
  for (let i = 0; i < 125; i++) {
    const x = 61 * random() - 30.5, z = wall(x) + 0.6 + 3.4 * random();
    const s = 0.33 + 0.91 * random();
    puff(x, 0.62, z, s, s * 0.83, s * 1.02, rock[i % 6], i);
    if (i % 3 === 0) puff(x, 0.84, z + 0.45, s, s * 0.52, s, 0x718341, x);
  }
}

function pool({ tri, quad, puff, block, random }) {
  const center = [-15, 0.65, 3];
  const bank = (i, r, y) => {
    const a = i * tau / 40;
    const radius = r * (1 + 0.1 * Math.sin(3 * a) + 0.063 * Math.cos(5 * a));
    return [-15 + 10.1 * radius * Math.sin(a), y, 3 + 5.23 * radius * Math.cos(a)];
  };
  for (let i = 0; i < 40; i++) {
    const a = bank(i, 0.86, 0.65), b = bank(i + 1, 0.86, 0.65);
    tri(center, a, b, 0x337e79);
    quad(a, b, bank(i + 1, 1, 0.65), bank(i, 1, 0.65), 0x5fa892);
    puff(...bank(i, 1, 0.68), 1.03, 0.28 + random() * 0.39, 0.96, i % 2 ? 0x877765 : 0xa0917e, i);
    block(...bank(i, random() * 0.75, 0.677), 0.47 + random(), 0.025, 0.065, 0x90bdae);
  }
}

function geologyPanel({ group, block, line, quad }) {
  // A pictorial field guide pairs a section through the columns with an
  // overhead honeycomb. Keep the printed title on a single sign texture.
  const x = 11, z = 10.2;
  const frame = 0x5a3f2c;
  for (const s of sides) block(x + s * 1.39, 2.08, z, 0.17, 2.98, 0.21, frame);
  block(x, 2.73, z, 3.52, 1.86, 0.18, frame);
  block(x, 2.73, z + 0.1, 3.33, 1.67, 0.051, 0xf7edcf);
  block(x, 3.69, z, 3.81, 0.13, 0.61, 0x396453);
  group.add(inscription('玄武岩柱状节理', 2.89, 0.43, x, 3.28, z + 0.142, '#34483b'));
  for (let i = -3; i <= 3; i++) {
    const h = 0.58 + 0.25 * Math.cos(i * 0.95);
    block(x - 0.69 + i * 0.21, 2.08 + h / 2, z + 0.16, 0.188, h, 0.065, rock[(i + 3) % rock.length]);
  }
  for (let i = -1; i < 6; i++) {
    const u = x + 0.88 + (i < 0 ? 0 : 0.33 * Math.cos(i * tau / 6));
    const y = 2.5 + (i < 0 ? 0 : 0.33 * Math.sin(i * tau / 6));
    const point = j => [u + 0.182 * Math.sin(j * tau / 6), y + 0.182 * Math.cos(j * tau / 6), z + 0.145];
    for (let j = 0; j < 6; j += 2)
      quad([u, y, z + 0.145], point(j), point(j + 1), point(j + 2), i < 0 ? 0xb3673a : 0x658178);
  }
  line([x + 0.19, 2.94, z + 0.15], [x + 0.19, 2.04, z + 0.15], 0.016, 0x938669);
}

export function basalt(kit) {
  const { base, tree, block, random, line, puff } = kit;
  base(0x829452);
  cliff(kit);
  pool(kit);
  // An interpretation stop interrupts the handrail of the viewing platform.
  for (let i = -53; i <= 53; i++) {
    block(i * 0.55, 0.92, 13, 0.53, 0.59, 5, i % 2 ? 0xad855c : 0xb68c61);
    if (i % 4 || i === 20) continue;
    const x = i * 0.55;
    block(x, 1.93, 10.7, 0.19, 1.55, 0.19, 0x68422b);
    block(x, 2.76, 10.7, 0.28, 0.13, 0.28, 0x412f24);
    if (i === -52 || i === 24) continue;
    for (const h of [1.63, 2.54]) line([x - 2.2, h, 10.7], [x, h, 10.7], 0.069, 0x644633);
  }
  geologyPanel(kit);
  for (const s of sides) {
    for (let i = 0; i < 24; i++) tree(s * (32 + 3.9 * random()), 0.6, -23 + i * 2.38, 2 + random());
    for (let i = 0; i < 17; i++) {
      const x = s * (12 + 14 * random()), z = 21 + random() * 12;
      puff(x, 0.89, z, 1.41, 0.68, 1.21, i % 2 ? 0x50753e : 0x6c9345, i);
    }
  }
  block(0, 0.66, 17.47, 66, 0.14, 4, 0xae5240);
  for (const s of sides) block(0, 0.74, 17.47 + 1.91 * s, 66, 0.035, 0.12, 0xf4dba6);
  hiker(kit, -1.1, 1.22, 11.52, 0xc54530);
  hiker(kit, 0, 1.22, 11.72, 0x40787a);
  hiker(kit, 8.39, 1.22, 12.09, 0xdb8c2b);
  hiker(kit, 19, 0.73, 17.27, 0xde6336, 0.18);
}
