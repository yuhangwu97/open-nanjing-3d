import { inscription } from '../craft.js';
import { addLakeWater } from './lake-water.js';
import { model, sides, wood } from './south-shapes.js';

const { sin, cos, PI } = Math;
const white = 0xfffbef, rope = 0xdcc397, navy = 0x214562;

// The lake continues beyond the front of the vignette. Hide the back of the
// water plane under the hills. Only the near camera needs the reflected pass.
function lakeEdge(t, offset, y) {
  const r = (39.75 + offset) / Math.max(Math.abs(cos(t)), Math.abs(sin(t)));
  return [r * cos(t), y, r * sin(t)];
}

const hill = n => Math.exp(-n * n);
const bank = x => -6.9 + 1.35 * cos(0.34 * x) + 2 * cos(0.16 * x)
  + 5.8 * hill((x - 10) / 8) + 3.8 * hill((x + 22) / 9);

function headland({ random, quad, triangle, puff, block, line }) {
  const greens = [0x34644a, 0x436f47, 0x6b8d46, 0x87a345, 0x528052];
  // The forest follows the same sampled ridge as the triangle mesh.
  let prev;
  for (let j = 0; j <= 15; j++) {
    const row = [];
    for (let i = 0; i <= 40; i++) {
      const x = (i - 20) * 1.975;
      const z = bank(x) * (1 - j / 15) - 39.5 * j / 15;
      const h = 4 + 13 * hill((x - 15 + 0.6 * j) / 12) + 7 * hill((x + 23) / 11);
      const y = 0.52 + Math.min(1, i / 4, (40 - i) / 4) * sin(PI * j / 15)
        * (h + 1.25 * sin(0.42 * x + 0.7 * j) + random());
      row.push([x, y, z]);
      if (i && j) quad(prev[i - 1], prev[i], row[i], row[i - 1], greens[j % 5]);
      if (j < 2 || j >= 15 || !i || i === 40 || (j > 9 && random() < 0.65)) continue;
      const r = 1.34 + random() * 1.06;
      puff(x, y + 0.8, z, r, r * (0.86 + random() * 0.68), r, greens[Math.floor(random() * 5)], i);
      if (j === 2) {
        block(x, y, z, 0.26, 3, 0.26, 0x69452e);
        puff(x, y - 0.8, z + 1.2, 1.2, 1.16, 1.24, greens[(i + 2) % 5], j);
      }
    }
    prev = row;
  }
  // A continuous plank walk between the marina and the sculpture terrace.
  const path = (x, dz, y) => [x, y, bank(x) + dz];
  const entrance = x => Math.abs(x + 24) < 2.6 || Math.abs(x - 11) < 4.5;
  for (let i = 0; i < 152; i++) {
    const a = i / 2 - 38, b = a + 0.5, z = bank(a);
    quad(path(a, -0.9, 1.39), path(b, -0.9, 1.39), path(b, 1, 1.39), path(a, 1, 1.39),
      i % 2 ? 0xb98756 : 0xca9c6e);
    quad(path(a, 1, 1.39), path(b, 1, 1.39), path(b, 1, 1.1), path(a, 1, 1.1), wood);
    if (i % 4 === 0) block(a, 0.97, z + 0.84, 0.23, 0.88, 0.23, wood);
    if (entrance(a)) continue;
    if (i % 4 === 0) {
      block(a, 1.87, z + 0.88, 0.14, 1.14, 0.14, wood);
      if (!entrance(a + 2)) line(path(a, 0.88, 2.39), path(a + 2, 0.88, 2.39), 0.062, wood);
    }
    const r = 0.4 + random() * 0.48;
    puff(a, 0.68, z + 1.13, r, 0.7 * r, r, i % 2 ? 0x9a9680 : 0x878374, i);
    if (i % 5) continue;
    for (let k = 0; k < 8; k++) {
      const u = a + random() - 0.5, v = z + 1.44 + 0.5 * random();
      triangle([u, 0.63, v], [u + 0.12, 0.63, v + 0.1],
        [u + 0.48 * cos(k), 1.1 + random(), v + 0.3 * sin(k)], k % 2 ? 0x849634 : 0x9fb652);
    }
  }
  block(38, 1.49, bank(38) + 0.88, 0.17, 1.95, 0.17, wood);
}

// A bronze miniature of the lake's herd boy and ox. The child sits astride
// the shoulders, with a broad straw hat and both hands holding the rein.
function sculpture({ group, block, line, puff, triangle }) {
  const gold = 0xe1a540, light = 0xffcf64, bronze = 0xb16a27, dark = 0x603a20;
  block(11, 0.93, -1.14, 8.45, 0.95, 7, 0xc3b69c);
  block(11, 1.55, 0, 6.7, 0.3, 3.67, 0x938572);
  block(11, 2.16, 0, 5.91, 0.92, 3.07, 0x5d5345);
  block(11, 2.73, 0, 6.21, 0.22, 3.33, 0xc8baa1);
  group.add(inscription('金牛湖', 2.9, 0.82, 11, 2.16, 1.55, '#ffd889'));
  puff(11.26, 4.23, 0, 1.77, 0.85, 0.81, gold);
  puff(10.02, 4.34, 0, 0.84, 0.85, 0.87, gold);
  puff(9.41, 4.44, 0.18, 0.7, 0.63, 0.56, gold);
  puff(8.94, 4.19, 0.37, 0.42, 0.33, 0.41, bronze);
  for (const s of sides) {
    puff(9.12, 4.58, 0.18 + s * 0.42, 0.088, 0.088, 0.078, dark);
    puff(9.62, 4.63, 0.18 + s * 0.61, 0.29, 0.1, 0.26, bronze, s);
    const horn = [[9.35, 4.78, 0.18 + 0.23 * s], [9.18, 5.14, 0.18 + 0.77 * s],
      [9.32, 5.3, 0.18 + 1.02 * s], [9.66, 5.48, 0.18 + 1.13 * s]];
    for (let i = 1; i < horn.length; i++) line(horn[i - 1], horn[i], 0.168 - i * 0.036, light);
    for (const end of sides) {
      const x = 11.24 + 1.05 * end, z = s * 0.46, step = x + end * s * 0.28;
      puff(x, 3.94, z, 0.48, 0.69, 0.34, gold);
      line([x, 3.73, z], [step, 2.97, z], 0.17, bronze);
      block(step, 2.93, z, 0.42, 0.18, 0.36, dark);
    }
    const knee = [10.71, 4.85, s * 0.75];
    line([11.29, 5.14, 0], knee, 0.14, bronze);
    line(knee, [10.89, 4.25, s * 0.84], 0.12, light);
    line([11.11, 5.62, s * 0.31], [10.51, 5.37, s * 0.18], 0.09, light);
    line([10.51, 5.37, s * 0.18], [8.96, 4.27, 0.37 + s * 0.36], 0.023, dark);
  }
  line([12.71, 4.48, 0], [13.15, 3.51, 0.32], 0.067, bronze);
  puff(13.15, 3.45, 0.32, 0.14, 0.28, 0.11, bronze);
  puff(11.22, 5.38, 0, 0.34, 0.55, 0.38, bronze);
  puff(11.09, 6.01, 0, 0.31, 0.35, 0.31, light);
  const brim = t => [11.12 + 0.61 * cos(t), 6.19, 0.61 * sin(t)];
  for (let i = 0; i < 12; i++)
    triangle(brim(i * PI / 6), brim((i + 1) * PI / 6), [11.12, 6.61, 0], gold);
}

function pavilion({ block, line, puff, quad, triangle }) {
  const z = bank(20), center = [20, 7.34, z];
  const corner = (i, r, y) => [20 + r * sin((i + 0.5) * PI / 3), y, z + r * cos((i + 0.5) * PI / 3)];
  block(20, 1.04, z, 5.8, 0.81, 5.5, 0xb2a68d);
  for (let i = 0; i < 6; i++) {
    line(corner(i, 2.39, 1.46), corner(i, 2.39, 5.06), 0.17, 0x913d25);
    line(corner(i, 2.39, 4.8), corner(i + 1, 2.39, 4.8), 0.16, 0x823421);
    const edge = corner(i, 3.7, 5.51), hip = corner(i, 2.1, 5.72);
    for (const s of sides) {
      const eave = corner(i + 0.5 * s, 3.15, 4.86), mid = corner(i + 0.5 * s, 1.82, 5.62);
      quad(edge, hip, mid, eave, 0x384f58);
      triangle(hip, mid, center, 0x344551);
      line(edge, eave, 0.075, 0xc29a59);
    }
    line(edge, hip, 0.089, 0x5c7077);
    line(hip, center, 0.089, 0x5c7077);
  }
  puff(20, 7.59, z, 0.31, 0.55, 0.31, 0xebbd5e);
}

function marina({ block, line, puff, triangle }) {
  for (let i = 0; i < 30; i++) {
    const z = -7 + i * 0.5;
    block(-24, 1.22, z, i < 25 ? 4 : 10.5, 0.28, 0.489, i % 3 ? 0xca955f : 0xe3b87c);
  }
  for (const s of sides) {
    block(-24 + s * 1.91, 1, -0.5, 0.16, 0.34, 12.4, wood);
    for (const z of [-4, -1, 2, 5, 7.3]) {
      const x = -24 + s * 1.81;
      block(x, 1.12, z, 0.35, 1.82, 0.35, wood);
      block(x, 2.01, z, 0.39, 0.15, 0.39, white);
      if (z === 2) line([x, 1.8, z], [-24 + 3.8 * s, 1.35, 4.05], 0.034, rope);
    }
    block(-24 + s * 4.84, 1.05, 7.27, 0.42, 1.82, 0.42, wood);
    const x = -24 + s * 1.8;
    line([x, 1.5, -3.9], [x, 7.03, -3.9], 0.064, white);
    triangle([x, 7, -3.9], [x, 5.9, -3.9], [x - 1.74, 6.36, -3.88], s > 0 ? 0xed572d : 0x29a1c3);
  }
  block(-24, 0.95, 7.44, 10.53, 0.53, 0.37, navy);
  block(-22.2, 2.36, 7.27, 0.23, 2.19, 0.23, wood);
  const rim = i => [-22.2 + 0.61 * cos(i * PI / 12), 2.42 + 0.61 * sin(i * PI / 12), 7.48];
  for (let i = 0; i < 24; i++) line(rim(i), rim(i + 1), 0.147, i % 6 < 2 ? white : 0xfe5121);
  for (const x of [-24.34, -23.6]) line([x, 0.55, 7.91], [x, 1.79, 7.91], 0.061, white);
  for (const h of [0.89, 1.24, 1.59]) line([-24.34, h, 7.91], [-23.6, h, 7.91], 0.052, white);
  for (const [x, z, vest] of [[-25.27, 3.7, 0xff7a21], [-24.15, 2.83, 0x429da5]]) {
    for (const s of sides) line([x + s * 0.14, 1.37, z], [x, 2.13, z], 0.104, navy);
    puff(x, 2.48, z, 0.38, 0.49, 0.31, vest);
    puff(x, 3.12, z, 0.254, 0.29, 0.254, 0xf2bd8c);
    puff(x, 3.3, z, 0.31, 0.17, 0.32, white);
    line([x, 2.66, z], [x + 0.46, 2.38, z], 0.094, white);
    line([x - 0.23, 2.68, z], [x - 0.31, 2.16, z + 0.21], 0.094, white);
  }
}

export function sailboat({ quad, triangle, puff, line }, x, z, scale, yaw, accent, moored = false) {
  const c = cos(yaw), s = sin(yaw);
  const p = (u, h, v = 0) => [x + scale * (c*u + s*v), 0.65 + scale*h, z + scale * (c*v - s*u)];
  const spar = (a, b, r, color) => line(a, b, r * scale, color);
  const profiles = [[-3.94, 0.83, 1.03], [-1.7, 1.28, 0.88], [1.2, 1.14, 0.89], [3, 0.65, 1], [4.91, 0, 1.3]];
  for (const d of sides) {
    let last;
    for (const [u, w, h] of profiles) {
      const keel = p(u * 0.87, -0.16, d * 0.54 * w), top = p(u, h, d * w), inner = p(u, h);
      if (last) {
        quad(last.keel, keel, top, last.top, accent);
        quad(last.top, top, inner, last.inner, white);
        spar(last.top, top, 0.075, navy);
      }
      last = { keel, top, inner };
    }
    if (moored) continue;
    // Foam spreads out behind the stern. Keep the tips clear of adjacent hulls.
    for (let i = 0; i < 14; i++) {
      const u = 3.93 - i * 0.84, v = d * (0.2 + i * 0.207);
      triangle(p(u, 0.024, v), p(u - 1.72, 0.02, v + d * 0.26), p(u - 0.9, 0.063, v + d * 0.36),
        i < 7 ? 0xc7f6e9 : 0x80d3d4);
    }
  }
  quad(p(-3.94, 1.03, -0.83), p(-3.94, 1.03, 0.83), p(-3.43, -0.16, 0.45), p(-3.43, -0.16, -0.45), navy);
  spar(p(0, 0.8), p(0, 12.7), 0.07, white);
  spar(p(0, 12.58), p(4.67, 1.29), 0.026, rope);
  spar(p(-4.24, 2.1), p(0, 2.1), 0.08, navy);
  triangle(p(0, 12.68), p(-1.32, 12.28, 0.29), p(0, 12.02), accent);
  // Bow each cloth panel across the wind, keeping the seams on its battens.
  for (const jib of [false, true]) {
    const point = (t, f) => {
      const width = (jib ? 4.11 : -4.07) * (1 - t);
      return p((jib ? 0.25 : -0.11) + width * f,
        jib ? 2 + 8.78 * t - 0.55 * (1 - t) * f : 2.19 + 9.98 * t,
        (1 - t) * sin(PI * f) * 0.63);
    };
    for (let i = 0; i < 6; i++) {
      const a = i / 6, b = (i + 1) / 6;
      const color = i === (jib ? 1 : 3) ? accent : i === 0 ? 0xcee4eb : white;
      for (let j = 0; j < 4; j++) {
        const l = j / 4, r = (j + 1) / 4;
        if (i === 5) triangle(point(a, l), point(a, r), point(b, l), color);
        else quad(point(a, l), point(a, r), point(b, r), point(b, l), color);
      }
      spar(point(a, 1), point(b, 1), 0.027, accent);
    }
  }
  if (moored) return;
  const oval = (y, r, h, color) => puff(...p(-2.16, y, 1.12), r * scale, h * scale, r * scale, color);
  oval(1.48, 0.36, 0.54, 0xfb7627);
  oval(2.14, 0.235, 0.26, 0xf4ba8b);
  oval(2.32, 0.272, 0.14, white);
  spar(p(-2.13, 1.69, 1.1), p(-1.44, 1.46, 0.78), 0.084, white);
  spar(p(-1.44, 1.46, 0.78), p(-3.7, 2.07), 0.022, rope);
}

export function createJinniuLake(ctx) {
  const root = model(kit => {
    headland(kit);
    sculpture(kit);
    pavilion(kit);
    marina(kit);
    for (let i = 0; i < 8; i++) {
      const x = -18 + i * 7, z = 5.75 + 2.88 * sin(i * PI / 7);
      kit.puff(x, 0.92, z, 0.46, 0.55, 0.46, 0xff7123);
      kit.puff(x, 1, z, 0.48, 0.11, 0.48, white);
    }
    sailboat(kit, -20.2, 0.9, 0.67, -PI / 2, 0x20adb0, true);
    sailboat(kit, -27.8, 0.55, 0.73, -PI / 2, 0xffb518, true);
    sailboat(kit, -6, 16, 1.17, 0.21, 0xf04f25);
    sailboat(kit, 16, 12, 0.82, -0.29, 0xf6ba14);
    sailboat(kit, 24, 19, 0.98, 0.43, 0x188fd0);
    sailboat(kit, -23, 20, 0.88, -0.4, 0x165da3);
    sailboat(kit, -15, 30, 0.79, 0.4, 0xffae1a);
    sailboat(kit, 11, 29, 0.69, 0.04, 0xd03b55);
  }, 0x23858d);
  addLakeWater(root, lakeEdge, ctx);
  return root;
}
