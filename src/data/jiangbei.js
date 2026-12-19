import { northBank } from './banks.js';

// Work in the street map's east/south metre grid. The atlas exaggerates
// river width at Pukou, then compresses the long journey north to Liuhe.
const sites = Object.fromEntries(northBank.filter(p => p.guide || p.id).map(p => [p.guide || p.id, p]));
// Beyond the northern tile limit. Rounded regional anchors, never used for
// road lookup or walking. Keep the hills west of the lake and north of Pukou.
const liuhe = {
  lian_shan: { x: -2000, z: -46500 },
  guizi_mountain: { x: 13900, z: -46700 },
  jinniu_lake: { x: 17800, z: -48000 },
};

export function northSite(id, scale) {
  const point = sites[id] ?? liuhe[id];
  const arena = sites.qingao_arena;
  const dx = point.x - arena.x;
  const north = arena.z - point.z;
  // Change scale continuously at the old station and the edge of the city.
  const station = arena.z - sites.pukou_station.z;
  const spring = arena.z - sites.pearl_spring.z;
  const outer = arena.z - sites.medicine_valley.z;
  const span = Math.min(north, 0) * .06 + Math.max(0, Math.min(north, station)) * .094
    + Math.max(0, Math.min(north, spring) - station) * .055
    + Math.max(0, Math.min(north, outer) - spring) * .021
    + Math.max(0, north - outer) * .005;
  return {
    x: Math.round(-635 + dx * (dx < 0 ? .056 : .044)),
    z: Math.round(95 - span),
    angle: point.angle || 0,
    scale,
  };
}

// Offset the wide mountain base away from the reservoir, on its NW side.
// Its local positive Z axis follows the ridge towards the southwest.
const mountain = northSite('laoshan', 1);
export const laoshan = { x: mountain.x - 48, z: mountain.z - 55, yaw: -0.96 };
const c = Math.cos(laoshan.yaw), s = Math.sin(laoshan.yaw);
export function onLaoshan(x, y, z) {
  return [laoshan.x + c*x + s*z, y, laoshan.z - s*x + c*z];
}
export function ridgeMargin(x, z) {
  const dx = x - laoshan.x, dz = z - laoshan.z;
  return Math.max(Math.abs(c*dx - s*dz) - 88, Math.abs(s*dx + c*dz) - 259);
}
