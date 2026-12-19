import { inscription } from '../craft.js';
import { model, sides } from './south-shapes.js';

const pearl = 0xede9d9, bronze = 0xc29a64, steel = 0x294c61;
const glass = [0x39657e, 0x497f9a, 0x65a1b4, 0x81bcc8, 0x9ed3d9];
const reflection = [0x498594, 0x6195ac, 0x86c0ce, 0xabe0e5, 0xc2e9e7];
const frame = 0x17374b, brass = 0xe5c284;
const podiumRoof = 7;

// Project the trims on the inside of each curved shopfront towards the water.
function arcade({ line, quad, block, puff }, edge, side, count) {
  for (let i = 0; i < count; i++) {
    const at = (u, y, offset = 0.16) => {
      const [x, , z] = edge((i + u) / count, 0);
      return [x - side * offset, y, z];
    };
    const shop = Math.floor(i / 3);
    const fabric = [0x28696c, 0xbb6644, 0x518089, 0xc68547][shop % 4];
    const inside = i % 3 === 1;
    for (const y of [0.77, 3.03, 4.5, 6.4])
      line(at(0, y), at(1, y), y < 1 ? 0.1 : 0.045, frame);
    line(at(0.5, 3.88), at(0.5, 6.9), 0.045, bronze);
    if (inside) {
      line(at(0.5, 0.65), at(0.5, 3), 0.045, steel);
      for (const u of [0.4, 0.6]) line(at(u, 1.45, 0.22), at(u, 2.08, 0.22), 0.039, brass);
    } else {
      quad(at(0.08, 0.93), at(0.91, 0.93), at(0.91, 1.38), at(0.08, 1.38), bronze);
      line(at(0.12, 2.52), at(0.88, 2.52), 0.045, 0xffe4ad);
    }
    if (i < 8) continue;
    const depth = shop % 2 ? 0.95 : 0.71;
    quad(at(0, 3.57), at(1, 3.57), at(1, 3.2, depth), at(0, 3.2, depth), fabric);
    line(at(0, 3.2, depth), at(1, 3.2, depth), 0.065, brass);
    if (inside) {
      const [x,,z] = at(0.5, 0, depth - 0.22);
      block(x, 2.98, z, 0.048, 0.53, 0.048, steel);
      puff(x, 2.7, z, 0.17, 0.22, 0.17, 0xffecbe);
    }
    // Planter strip and stainless rail along the second-storey balcony.
    line(at(0, 3.87, 0.32), at(1, 3.87, 0.32), 0.16, pearl);
    line(at(0, 4.62, 0.48), at(1, 4.62, 0.48), 0.035, brass);
    line(at(0, 3.84, 0.48), at(0, 4.62, 0.48), 0.032, steel);
    if (!inside) {
      puff(...at(0.5, 4.08, 0.39), 0.4, 0.3, 1.08, i % 2 ? 0x689451 : 0x548568);
      puff(...at(0.69, 4.3, 0.44), 0.24, 0.13, 0.29, 0xffaa8e);
    }
  }
}

// The business centre has straight street elevations and two opposing sails.
// Sample both the roof and the curtain wall from the same edge so the curved
// parapet meets every bay, even where the upper storeys project over the plaza.
function wing(kit, side) {
  const { block, line, quad, tree, group } = kit;
  const left = side < 0;
  const levels = left ? 18 : 15;
  const top = podiumRoof + levels * 1.85;
  const front = left ? 13 : 7;
  const across = (u, v, t) => {
    const inner = 12.6 + 3.3 * Math.sin(Math.PI * v) - 2.35 * t;
    return [side * (inner + (27 - inner) * u), podiumRoof + (top - podiumRoof) * t, front - 30 * (1 - v)];
  };
  const base = (u, v, t) => {
    const inner = 11.8 - 4.4 * Math.sin(Math.PI * v);
    return [side * (inner + (31 - inner) * u), 0.6 + (podiumRoof - 0.6) * t, 18 - 46 * (1 - v)];
  };

  function shell(point, bays, floors) {
    const tower = floors > 2;
    for (let i = 0; i < bays; i++) {
      const v = i / bays, w = (i + 1) / bays;
      quad(point(0, v, 1), point(1, v, 1), point(1, w, 1), point(0, w, 1), tower ? 0x91a5ae : 0xd4c9b5);
    }
    function facade(edge, count, curved, street = false) {
      if (!tower && curved) arcade(kit, edge, side, count);
      for (let i = 0; i <= count; i++) {
        const a = i / count, b = (i + 1) / count;
        const trim = !tower ? pearl : curved && i % 3 === 0 ? 0xade3df : frame;
        line(edge(a, 0), edge(a, 1), tower ? 0.049 : 0.15, trim);
        if (tower && curved) {
          const fin = (t, d) => {
            const [x, y, z] = edge(a, t);
            return [x - side * d, y, z + d * 0.48];
          };
          const lip = 0.12 + 0.19 * a;
          quad(fin(0, 0), fin(0, lip), fin(1, lip + 0.1), fin(1, 0), i % 4 ? 0x86adbb : brass);
          line(fin(0, lip), fin(1, lip + 0.1), 0.033, i % 4 ? 0xcbe7e3 : pearl);
        }
        if (i === count) break;
        for (let j = 0; j < floors; j++) {
          const p = j / floors, q = (j + 1) / floors;
          if (tower) {
            const tint = Math.floor(3.5 * p + 0.55 + 0.48 * Math.cos(i * 1.7));
            if (curved || street) {
              // Fold the sky band diagonally into the pane above the spandrel.
              // These adjoining pieces replace the flat pane, avoiding overlays.
              const sill = p + 0.18 / floors;
              const light = (i * 13 + j * 7) % 37 === 2 && j < floors - 1;
              const low = p + (0.52 + 0.19 * Math.cos(i + j * 0.43)) / floors;
              const high = low + 0.18 / floors;
              quad(edge(a, p), edge(b, p), edge(b, sill), edge(a, sill), i % 3 ? steel : 0x42697a);
              quad(edge(a, sill), edge(b, sill), edge(b, high), edge(a, low), light ? 0xe9c88d : glass[tint]);
              quad(edge(a, low), edge(b, high), edge(b, q), edge(a, q), reflection[tint]);
            } else {
              quad(edge(a, p), edge(b, p), edge(b, q), edge(a, q), glass[tint]);
            }
          } else {
            const shop = i % 3 === 1 ? 0x33566a : j ? 0x74a3ad : i % 2 ? 0xd99c5d : 0xf6d292;
            quad(edge(a, p), edge(b, p), edge(b, q), edge(a, q), shop);
          }
          if (curved || i === 0) {
            const end = curved ? b : 1;
            line(edge(a, q), edge(end, q), tower ? 0.065 : 0.29, tower ? steel : pearl);
            if (!tower) line(edge(a, q - 0.065), edge(end, q - 0.065), 0.1, bronze);
          }
        }
      }
    }
    for (const edge of [0, 1]) {
      facade((v, t) => point(edge, v, t), bays, edge === 0);
      facade((u, t) => point(u, edge, t), tower ? 8 : 13, false, edge === 1);
    }
  }
  shell(base, 24, 2);
  shell(across, 16, levels);

  // Horizontal projecting shades terminate at the sloping ends of the sails.
  for (let j = 1; j <= levels; j++) {
    const y = podiumRoof + 1.85 * j, width = 14.4 + 2.35 * j / levels;
    for (const z of [front + 0.21, front - 30.21]) {
      block(side * (27 - width / 2), y, z, width + 0.4, 0.17, 0.8, j % 4 ? pearl : bronze);
      block(side * (27 - width / 2), y - 0.12, z, width, 0.1, 0.62, frame);
    }
  }
  block(side * 21, top + 0.49, front - 15, 6.2, 1, 12.5, 0x638192);
  block(side * 21, top + 1.03, front - 15, 6.6, 0.14, 12.9, pearl);
  for (let z = front - 20; z <= front - 10; z += 2)
    block(side * 21, top + 1.15, z, 5.7, 0.12, 1.5, 0x3c6277);
  for (let i = 0; i < 16; i++) {
    const [x,,z] = across(0, i / 16, 1);
    const [u,,v] = across(0, (i + 1) / 16, 1);
    line([x, top + 0.43, z], [u, top + 0.43, v], 0.066, pearl);
    line([x, top, z], [x, top + 0.43, z], 0.049, steel);
  }
  block(side * 27, top + 0.22, front - 15, 0.14, 0.44, 30, steel);
  if (left) {
    block(-23, top - 0.93, front + 0.1, 5.9, 1.55, 0.12, frame);
    group.add(inscription('BPV', 5.7, 1.67, -23, top - 0.93, front + 0.19, '#fff9df'));
  }

  // Set the garden back behind the metal fins on the two-storey podium.
  block(side * 21.5, podiumRoof + 0.18, 15.6, 16.4, 0.45, 2.5, 0x709050);
  for (let i = 0; i < 6; i++) tree(side * (14.5 + i * 2.8), 7.3, 15.6, 0.8 + (i % 3) * 0.18);
  for (let i = 0; i < 24; i++) {
    const x = side * (12.1 + 0.8 * i);
    const tilt = side * (0.3 + 0.48 * Math.sin(i * 0.34));
    block(x, 5.62, 18.28, 0.19, 3.64, 0.74, pearl, tilt);
    block(x + 0.38 * Math.sin(tilt), 5.62, 18.28 + 0.38 * Math.cos(tilt), 0.15, 3.59, 0.045, bronze, tilt);
  }
  block(side * 18, 3.42, 19, 9.2, 0.23, 2.6, steel);
  block(side * 18, 3.57, 20.3, 9.36, 0.13, 0.15, brass);
  block(side * 18, 2, 18.19, 5, 2.76, 0.24, frame);
  for (let i = 0; i < 4; i++) {
    const x = side * (16.2 + i * 1.2);
    block(x, 1.93, 18.34, 1.11, 2.51, 0.09, i === 0 || i === 3 ? 0x75a6ab : 0x3d7081);
    block(x, 2.84, 18.41, 1.16, 0.07, 0.08, brass);
  }
  for (const x of [17.85, 18.15]) block(x * side, 1.72, 18.46, 0.055, 0.83, 0.09, brass);
  for (let i = 0; i < 14; i++) block(side * (13.88 + 0.63 * i), 3.28, 19.18, 0.15, 0.09, 2.06, bronze);
  for (const x of [14, 22]) block(x * side, 2, 20, 0.16, 2.9, 0.16, bronze);
  if (left) {
    block(-18, 3.93, 20.26, 5.6, 0.82, 0.21, frame);
    group.add(inscription('商务中心', 5.2, 0.9, -18, 3.93, 20.39, '#ffe6b3'));
  }
}

// The upper gallery meets the glass lift above the reflecting pool.
function gallery({ block, line, quad, triangle, puff, ring }) {
  const segments = 24;
  const rim = (i, y, r) => {
    const a = i * 2 * Math.PI / segments;
    return [r * Math.sin(a), y, -5 + r * Math.cos(a)];
  };
  for (let i = 0; i < segments; i++) {
    const band = (low, high, r, R, color) =>
      quad(rim(i, low, r), rim(i + 1, low, r), rim(i + 1, high, R), rim(i, high, R), color);
    band(0.74, 1.04, 2.91, 2.91, steel);
    band(1.04, 1.04, 2.91, 2.18, pearl);
    for (const y of [1.04, 3.85]) {
      band(y, y + 0.46, 2.18, 2.18, frame);
      band(y + 0.46, y + 2.77, 2.18, 2.18, [0x89bcc0, 0xbee0d9, 0xf4d597, 0xeab877][i % 4]);
    }
    band(3.55, 3.82, 2.18, 2.56, bronze);
    band(3.82, 3.86, 2.56, 2.18, pearl);
    band(6.62, 7.09, 2.18, 3.08, i % 2 ? pearl : brass);
    triangle(rim(i, 7.09, 3.08), rim(i + 1, 7.09, 3.08), [0, 7.75, -5], i % 2 ? 0x619ca3 : 0x88c0be);
    line(rim(i, 1.04, 2.18), rim(i, 6.64, 2.18), 0.035, steel);
    if (i % 2 === 0) {
      line(rim(i, 4.18, 2.22), rim(i + 1, 6.5, 2.24), 0.047, brass);
      line(rim(i + 1, 6.5, 2.24), rim(i + 2, 4.18, 2.22), 0.047, brass);
    }
  }
  ring(0, 7.09, -5, 3.08, 3.08, 0.09, bronze, segments);
  // A stone landing at water level, with two doors under a projecting hood.
  block(0, 0.89, -5, 11.8, 0.31, 2.24, pearl);
  block(0, 2.22, -2.86, 2.19, 2.36, 0.19, frame);
  block(0, 3.43, -2.74, 2.62, 0.12, 0.81, bronze);
  for (const side of sides) {
    block(side * 0.49, 2.1, -2.74, 0.91, 2.08, 0.08, 0x42788a);
    block(side * 0.11, 2, -2.68, 0.055, 0.63, 0.071, brass);
    block(side * 5.1, 3.73, -5, 6.1, 0.29, 2.2, pearl);
    block(side * 5.1, 3.54, -3.91, 6, 0.12, 0.14, bronze);
    block(side * 5.1, 4.75, -3.91, 6, 0.081, 0.085, brass);
    block(side * 5.5, 2.25, -5, 0.32, 2.85, 0.32, steel);
    for (let i = 0; i < 7; i++) {
      const x = side * (2.1 + i * 0.91);
      block(x, 4.27, -3.91, 0.055, 0.96, 0.055, frame);
      puff(x, 4, -3.91, 0.61, 0.28, 0.32, i % 2 ? 0x679442 : 0x3d7958);
      puff(x - 0.15, 4.2, -3.79, 0.23, 0.16, 0.19, 0xf9947b);
    }
  }
}

function fountain({ line, ring, puff }, side, z, height) {
  const x = side * (z > 8 ? 2.36 : 2.91);
  const jet = t => [x * (1 - 0.78 * t), 0.86 + 4 * height * t * (1 - t), z + 0.9 * t];
  line([x, 0.74, z], jet(0), 0.15, bronze);
  ring(x, 0.81, z, 0.41, 0.41, 0.036, 0x9de2de, 10);
  for (let i = 0; i < 9; i++) {
    line(jet(i / 9), jet((i + 1) / 9), 0.052 - i * 0.002, i % 3 ? 0xb0eaf9 : 0xefffff);
    if (i > 4) {
      const [u, y, v] = jet(i / 9);
      puff(u + side * 0.12, y - 0.13, v + 0.06, 0.04, 0.09, 0.05, 0xeaf9fb);
    }
  }
  const [u,,v] = jet(1);
  puff(u, 0.83, v, 0.25, 0.12, 0.26, 0xdbf7f4);
  ring(u, 0.79, v, 0.53, 0.47, 0.032, 0xbceae3, 12);
}

// Petals dip between the three tips of the cantilevered shade.
function shade({ block, line, triangle, quad }, side, z) {
  const x = side * 6.2, y = z ? 5.74 : 6.42;
  const rim = (i, t) => {
    const a = i * Math.PI / 12, lobe = Math.cos(3 * a);
    const r = t * (2.71 + 0.7 * lobe);
    return [x - side * r * Math.cos(a), y + 0.72 * lobe * t * t, z + r * Math.sin(a)];
  };
  block(x, (y + 0.6) / 2, z, 0.15, y - 0.6, 0.15, steel);
  block(x, 0.78, z, 0.36, 0.36, 0.36, bronze);
  for (let i = 0; i < 24; i++) {
    const fabric = z ? 0xfff2d5 : 0xbbe2de;
    triangle([x, y, z], rim(i, 0.56), rim(i + 1, 0.56), fabric);
    quad(rim(i, 0.56), rim(i + 1, 0.56), rim(i + 1, 1), rim(i, 1), i % 8 < 4 ? pearl : fabric);
    line(rim(i, 1), rim(i + 1, 1), 0.046, bronze);
    if (i % 4 === 0) line([x, y - 0.83, z], rim(i, 1), 0.055, steel);
  }
}

function courtyard(kit) {
  const { triangle, quad, ripples, ring } = kit;
  const rim = (i, t, y) => [4.6 * t * Math.sin(i * Math.PI / 20), y, 3 + 13 * t * Math.cos(i * Math.PI / 20)];
  for (let i = 0; i < 40; i++) {
    triangle([0, 0.75, 3], rim(i, 0.86, 0.75), rim(i + 1, 0.86, 0.75), 0x3696a2);
    quad(rim(i, 0.86, 0.75), rim(i + 1, 0.86, 0.75), rim(i + 1, 1, 0.75), rim(i, 1, 0.75), 0x62bcb7);
    quad(rim(i, 1, 0.82), rim(i + 1, 1, 0.82), rim(i + 1, 1.12, 0.66), rim(i, 1.12, 0.66), i % 2 ? 0xc59b6c : 0xdcb58a);
  }
  ring(0, 0.76, 3, 4.6, 13, 0.14, pearl, 40);
  ripples(0, 0.77, 5, 3.55, 9, 52);
  gallery(kit);
  for (const side of sides) {
    for (const z of [0, 5, 10]) fountain(kit, side, z, z === 5 ? 1.89 : 1.2);
    for (const z of [0, 11]) shade(kit, side, z);
  }
}

function walker({ line, puff }, x, z, jacket, step) {
  const skin = 0xe3ad80, navy = 0x263c48;
  for (const s of sides) {
    const u = x + s * 0.12;
    line([u, 1.42, z], [u, 0.73, z + s * step], 0.078, navy);
    puff(u, 0.696, z + s * step, 0.11, 0.079, 0.17, frame);
    line([x + s * 0.2, 1.84, z], [x + s * 0.27, 1.37, z - s * step], 0.069, jacket);
    puff(x + s * 0.27, 1.33, z - s * step, 0.076, 0.1, 0.08, skin);
  }
  puff(x, 1.64, z, 0.31, 0.46, 0.21, jacket);
  puff(x, 2.15, z, 0.19, 0.24, 0.19, skin);
  puff(x, 2.26, z - 0.032, 0.21, 0.16, 0.21, 0x44312d);
}

function entrance({ group, block, line, puff, random }) {
  block(-21, 0.97, 25.9, 17.6, 0.69, 2.26, frame);
  block(-21, 2.51, 25.9, 17, 2.49, 1.28, 0xf2e8d0);
  block(-21, 3.83, 25.9, 17.24, 0.15, 1.54, bronze);
  block(-21, 1.34, 26.58, 17, 0.12, 0.12, brass);
  block(-27.93, 2.54, 26.55, 2.79, 2.41, 0.12, steel);
  const mark = (i, r) => [-27.93 + r * Math.sin(i * Math.PI / 3), 2.56 + r * Math.cos(i * Math.PI / 3), 26.68];
  for (let i = 0; i < 6; i++) {
    line(mark(i, 0.9), mark(i + 1, 0.9), 0.066, brass);
    line(mark(i, 0.48), mark(i + 2, 0.48), 0.038, pearl);
  }
  group.add(inscription('南京生物医药谷', 13.53, 2.21, -19.55, 2.55, 26.59, '#184d5c'));
  for (let i = 0; i < 3; i++) {
    block(-21, 0.75, 27.29 + i * 0.44, 17.96 + i * 0.36, 0.5 - i * 0.1, 0.47, i % 2 ? 0x938775 : 0xc4b49b);
  }
  // Low, staggered drifts of planting leave the stone lettering legible.
  for (let i = 0; i < 36; i++) {
    const x = -30.2 + i * 0.52, z = 29.41 + 0.78 * Math.sin(i * 0.34);
    puff(x, 0.88, z, 0.77, 0.44, 0.71, i % 3 ? 0x487a43 : 0x90aa52);
    for (let j = 0; j < 3; j++) {
      const a = x + random() * 0.51, h = 1.03 + random() * 0.45;
      puff(a, h, z + j * 0.16, 0.18, 0.14, 0.18, [0xffc46e, 0xf28a76, 0xfff0ca][j]);
    }
  }
}

function plaza(kit) {
  const { block, tree, puff, random } = kit;
  block(0, 0.54, 0, 70, 0.13, 64, 0xe0d7c3);
  block(0, 0.54, 35.85, 22, 0.13, 7.7, 0xe0d7c3);
  for (let z = -30; z <= 30; z += 3) block(0, 0.61, z, 70, 0.02, 0.07, 0xb1ab9b);
  for (let x = -32; x <= 32; x += 2) block(x, 0.61, 0, 0.036, 0.014, 64, 0xbdb29f);
  for (const side of sides) {
    wing(kit, side);
    block(side * 8, 0.63, 26.5, 0.49, 0.04, 26, bronze);
    block(side * 25, 0.69, 23.5, 20, 0.22, 2.6, 0x94ad68);
    for (let i = 0; i < 6; i++) tree(side * (16.2 + i * 3.46), 0.8, 23.5, 1.5 + random() * 0.75);
    for (let i = 0; i < 12; i++) tree(side * 37, 0.5, -34 + i * 6, 1.4 + random() * 1.2);
    for (let i = 0; i < 9; i++) tree(side * (4 + i * 4), 0.5, -36, 1.2 + random());
    for (let i = 0; i < 28; i++) {
      const x = side * (13 + i * 0.87), z = 34 + 1.1 * Math.cos(i * 0.35);
      puff(x, 0.67, z, 1.1, 0.52, 1.16, i % 3 ? 0x527c46 : 0x96ac55, i);
      puff(x, 1.04, z, 0.38, 0.22, 0.46, i % 4 ? 0xffb070 : 0xffddd6);
    }
    for (const z of [19, 26, 30]) {
      block(side * 9.5, 1.9, z, 0.14, 2.55, 0.14, steel);
      block(side * 9.5, 3.22, z, 0.37, 0.64, 0.37, 0xffe8aa);
      block(side * 9.5, 3.58, z, 0.52, 0.11, 0.52, steel);
    }
    for (const z of [-7, 5, 16]) {
      for (const d of [-1, 1]) block(side * 5.65, 0.86, z + d, 0.7, 0.5, 0.24, steel);
      for (let i = 0; i < 4; i++) block(side * (5.29 + 0.24 * i), 1.15, z, 0.2, 0.15, 2.9, 0xb87446);
      block(side * 6.04, 1.44, z, 0.12, 0.51, 2.92, 0xa55e34);
      block(side * 5.65, 0.91, z + 2, 0.97, 0.62, 0.91, 0x9b8373);
      puff(side * 5.65, 1.35, z + 2, 0.67, 0.52, 0.58, 0x618e46);
      for (let i = -1; i <= 1; i++) puff(side * 5.65 + i * 0.27, 1.75, z + 2, 0.19, 0.14, 0.19, 0xffb083);
    }
  }
  courtyard(kit);
  entrance(kit);
  walker(kit, -5.8, 2.3, 0xe29262, 0.19);
  walker(kit, 7.5, 12.3, 0x476975, 0.22);
  walker(kit, 8.4, 12.5, 0xe7c176, 0.16);
  walker(kit, -10.95, 24, 0x339681, 0.23);
}

export const medicineValley = {
  id: 'medicine_valley', name: '南京生物医药谷', district: '浦口区', icon: '🏙️', height: 42,
  badge: '风帆双塔 · 水景广场', visit: '入园以园方规定为准',
  aliases: ['江北医药谷', '江北生物医药谷', '南京江北新区生物医药谷', '医药谷', '生物医药谷', '南京生物医药谷商务中心', '生物医药谷商务中心', '南京医药谷', '医药谷商务中心', 'BPV'],
  tags: ['江北新区', '星火北路', '商务中心', '双塔', '玻璃幕墙', '水景广场'],
  description: '南京生物医药谷商务中心的两座塔楼一前一后，像两面迎风卷起的帆。沿广场向里走，弧形裙房环抱着步道和水池。',
  tips: '在「花带迎宾」看题牌与树阵，转到「水畔步道」沿喷泉望向二层连廊。仰看「弧面玻璃帆」，留意金属竖鳍随楼面转折的光影。',
  views: [
    ['药谷双帆', [32, 51, 96], [0, 15, -1]],
    ['弧面玻璃帆', [10, 13, 38], [-17, 30, 5]],
    ['水畔步道', [3, 5.8, 22], [0, 4.4, 0]],
    ['花带迎宾', [-13, 3.8, 44.5], [-19.5, 4.81, 28.5]],
  ],
  create: () => model(plaza, 0x91a969),
};
