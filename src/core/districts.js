import { CITY_ROAD_SEGMENTS, YANGTZE_MAIN_CURVE, getYangtzeHalfWidth } from './constants.js';
import { tourLayout } from '../data/tour-layout.js';
import { campusLayout } from '../data/campus-layout.js';
import { ridgeMargin } from '../data/jiangbei.js';

// These are illustration coordinates, not geographic parcels. Reserve space
// for the larger footprints (railway platforms, parks and approach ramps).
const protectedAreas = [
  ...Object.values(tourLayout).map(({ x, z, scale, angle = 0 }) => {
    const half = 41 * scale * (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)));
    return [x, z, half, half];
  }),
  ...Object.values(campusLayout).map(({ x, z, scale }) => [x, z + 18 * scale, 55 * scale, 50 * scale]),
  [-145, -310, 34, 170],
  [-131, -44, 51, 36],
  [-158, 50, 79, 73],
  [-195, 140, 59, 60],
  [-253, 370, 57, 54],
  [105, -133, 52, 54],
  [225, -165, 114, 90],
  [509, -116, 166, 158],
  [545, 82, 66, 61],
  [280, 72, 56, 42],
  [145, 184, 132, 34],
  [-89, 539, 113, 108],
  [28, -146, 38, 42],
  [-53, -228, 35, 35],
  [147, -9, 27, 31],
  [43, 265, 27, 24],
  [9, 320, 16, 41],
  [126, 410, 118, 76],
  [-635, 95, 76, 72],
  [-10, 215, 66, 36],
  [455, 535, 109, 102],
  [239, 675, 110, 75],
  [796, -388, 86, 86],
  [-382, 215, 190, 16],
  [-190, 435, 83, 12],
  [-382, 142, 57, 228],
];

const river = Array.from({ length: 181 }, (_, i) => {
  const u = i / 180;
  const { x, z } = YANGTZE_MAIN_CURVE.getPointAt(u);
  return { x, z, r: getYangtzeHalfWidth(u) };
});

export function onLand(x, z, margin) {
  if (ridgeMargin(x, z) < 1.42 * margin) return false;
  if (
    protectedAreas.some(
      ([cx, cz, w, d]) => Math.abs(x - cx) < w + margin && Math.abs(z - cz) < d + margin,
    )
  )
    return false;
  if (z > 505 && x < -250 && x > -880) return false;
  return !river.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < (p.r + margin) ** 2);
}

export function nearRoad(x, z, margin) {
  return CITY_ROAD_SEGMENTS.some(({ p1, p2 }) => {
    const dx = p2.x - p1.x,
      dz = p2.z - p1.z;
    const t = Math.min(1, Math.max(0, ((x - p1.x) * dx + (z - p1.z) * dz) / (dx * dx + dz * dz)));
    return (x - p1.x - t * dx) ** 2 + (z - p1.z - t * dz) ** 2 < (7 + margin) ** 2;
  });
}

// Use the same blocks and spacing for the ground plan and building placement.
export const blocks = [
  [-112, -152, 12, 8],
  [37, -332, 8, 5],
  [-234, 83, 3, 4],
  [-231, 252, 13, 4],
  [344, 76, 3, 5],
  [300, 309, 2, 3],
  [-754, -323, 7, 9],
  [-740, 186, 6, 6],
  [-97, -688, 15, 5],
  [-525, -516, 10, 5],
  [338, -451, 10, 3],
  [535, 159, 2, 4],
  // Continue the Jiangbei business districts up to the foot of Laoshan.
  [-930, -133, 6, 7],
  [-930, 146, 4, 4],
  [-662, -634, 6, 3],
];
export const blockSize = 38;

export function seededRandom(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

export function makeDistricts() {
  const random = seededRandom(917);
  const buildings = [],
    trees = [],
    lights = [];
  const colors = [0xb5cec9, 0xf0daba, 0xe0e5dc, 0x8faeb5, 0xcebdab];
  for (const [cx, cz, nx, nz] of blocks) {
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = cx + i * blockSize,
          z = cz + j * blockSize;
        if (!onLand(x, z, 18)) continue;
        const peak = Math.exp(-((x - 60) ** 2 + (z - 25) ** 2) / 13000);
        const park = random() < 0.15;
        for (const dx of [-8, 8])
          for (const dz of [-8, 8]) {
            const bx = x + dx,
              bz = z + dz;
            if (nearRoad(bx, bz, 10)) continue;
            if (park || random() < 0.22) {
              for (let t = 0; t < 5; t++) trees.push([bx + random() * 11 - 5, bz + random() * 11 - 5]);
              continue;
            }
            const h = Math.floor(4 + random() * (14 + 42 * peak));
            buildings.push({
              x: bx,
              z: bz,
              y: h / 2 - 0.35,
              w: 8 + random() * 5,
              d: 8 + random() * 5,
              h,
              color: colors[Math.floor(random() * colors.length)],
            });
          }
      }
  }
  for (const { p1, p2 } of CITY_ROAD_SEGMENTS) {
    const len = p1.distanceTo(p2);
    const dx = (p2.x - p1.x) / len,
      dz = (p2.z - p1.z) / len;
    for (let s = 10; s < len - 8; s += 10)
      for (const side of [-1, 1]) {
        const x = p1.x + dx * s + dz * 9.5 * side,
          z = p1.z + dz * s - dx * 9.5 * side;
        if (nearRoad(x, z, 2) || !onLand(x, z, 2)) continue;
        if (s % 30 === 0) lights.push([x, z]);
        else trees.push([x, z]);
      }
  }
  const groves = [];
  for (const [cx, cz, rx, rz] of [
    [-585, 4, 60, 235],
    [-290, -567, 193, 61],
    [-120, 465, 96, 50],
    [291, 448, 72, 88],
    [467, 269, 155, 55],
    [631, 228, 56, 109],
    [287, -339, 98, 50],
    [180, -384, 115, 46],
    [602, -343, 124, 75],
    [-78, -225, 88, 46],
    [-606, 470, 108, 56],
    [26, 596, 60, 121],
    [-128, 683, 72, 131],
    [-715, -468, 128, 71],
    [215, 695, 160, 40],
    [585, 480, 72, 146],
    [-905, -295, 155, 74],
    [-828, 194, 142, 69],
    [-500, -637, 107, 68],
  ]) {
    for (let i = 0; i < (rx * rz) / 32; i++) {
      const a = random() * Math.PI * 2,
        r = Math.sqrt(random());
      const x = cx + Math.cos(a) * rx * r,
        z = cz + Math.sin(a) * rz * r;
      if (!onLand(x, z, 4) || nearRoad(x, z, 4)) continue;
      if (
        blocks.some(
          ([bx, bz, nx, nz]) =>
            x > bx - 20 &&
            x < bx + (nx - 0.5) * blockSize &&
            z > bz - 20 &&
            z < bz + (nz - 0.5) * blockSize,
        )
      )
        continue;
      groves.push({ x, z, size: 2.3 + random() * 3.7 });
    }
  }
  return { buildings, trees, lights, groves };
}
