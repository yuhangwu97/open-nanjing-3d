// Metres in the local frame of each building. Local +z points towards its front.
// The street view, the stair mesh and the pedestrian floor share these profiles.
const clamp = (t) => Math.min(1, Math.max(0, t));
const fade = (t) => {
  const k = clamp(t);
  return 1 - k * k * (3 - 2 * k);
};
export function toSite(p, x, z) {
  const u = x - p.x,
    v = z - p.z,
    s = Math.sin(p.angle),
    c = Math.cos(p.angle);
  return { x: u * c - v * s, z: u * s + v * c };
}
export function offset(p, x, z) {
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle);
  return [x * c + z * s, z * c - x * s];
}

// Survey anchors place the hall, pavilion and gate at 0, 196 and 239 m.
// Counts run downhill from the hall. Individual runs, risers and the slope
// of the tree-lined approach are estimates, constrained to 70 m in total.
function upperFlights() {
  let top = 29;
  return [54, 42, 30, 31, 31, 31, 31, 40].map((count) => {
    const flight = { top, count, run: 0.38 };
    top += count * flight.run + 6;
    return flight;
  });
}
export const flights = [
  { top: 12, count: 9, run: 0.4 },
  ...upperFlights(),
  { top: 210, count: 29, run: 0.39 },
  { top: 245, count: 20, run: 0.4 },
  { top: 260, count: 20, run: 0.4 },
  { top: 670, count: 24, run: 0.4 },
];
// Paired lions on platform seven, bronze tripods on platform six.
export const monuments = [
  { type: 'lion', z: flights[4].top - 3 },
  { type: 'ding', z: flights[5].top - 3 },
];
export const rise = 0.168;
const approachRise = 70 - 392 * rise;
export function stepsAt(z) {
  let count = 392;
  for (const f of flights) {
    if (z <= f.top) break;
    count -= Math.min(f.count, (z - f.top) / f.run);
  }
  return count;
}
export function stairLevel(z) {
  return stepsAt(z) * rise + approachRise * fade((z - 268) / 397);
}
export function mausoleumGround(x, z) {
  return stairLevel(z) * fade((-z - 27) / 138) * fade((Math.abs(x) - 32) / 92);
}
export function mingGround(x, z) {
  // 54 treads from south to north through the vaulted passage.
  if (Math.abs(x) < 2.85 && z >= -15.45 && z <= 15.45) return 8.12 * clamp((15.45 - z) / 30.9);
  return 8.12 * fade((z + 15.45) / 15.45) * fade((-z - 36) / 36) * fade((Math.abs(x) - 40) / 20);
}
export const sectorRadius = 47;
export const seatStart = 15.5;
export function stageGround(x, z) {
  const r = Math.hypot(x, z);
  return clamp((r - seatStart) / 29) * 5.25 * fade((r - 49) / 11) * fade(-z / 7);
}
export function site(id, name, x, z, angle, params) {
  const p = { id, name, x, z, angle, scale: 1, ...params };
  p.aliases = [...new Set([...p.aliases, ...p.views.flatMap((v) => v.search || [])])];
  p.walk = offset(p, ...p.views[0].from);
  p.portrait = offset(p, ...(p.views[0].mobile || p.views[0].from));
  const [dx, y, dz] = params.eye;
  const [ex, ez] = offset(p, dx, dz);
  p.eye = [ex, y, ez];
  return p;
}

export const zhongshanSites = [
  site('zhongshan', '中山陵', 6048.5, -2120.5, 0.055, {
    aliases: ['中山陵园'],
    radius: 19,
    bounds: [-18, 18, -31, 11.5],
    eye: [-49, 124, 191],
    aim: 64,
    label: 100,
    views: [
      { title: '石阶', from: [0, 88], look: [0, 81, 0] },
      {
        title: '博爱坊',
        search: ['博爱坊', '博爱牌坊'],
        from: [-1, 685],
        mobile: [0, 695],
        look: [0, 9.7, 665],
      },
      { title: '陵门', search: ['中山陵陵门'], from: [0, 281], mobile: [0, 287], look: [0, 15, 239] },
      { title: '碑亭', search: ['中山陵碑亭'], from: [2, 210], mobile: [1, 218], look: [0, 22, 196] },
      { title: '祭堂', search: ['中山陵祭堂'], from: [-1, 28], mobile: [-1, 36], look: [0, 80, 5] },
      { title: '回望', from: [-3, 29.5], look: [0, 32, 181] },
    ],
    floor: mausoleumGround,
    within: [-124, 124, -165, 700],
    blocked(x, z) {
      const a = Math.abs(x);
      if (Math.abs(z - 665) < 1.95 && (Math.abs(a - 3.3) < 0.98 || Math.abs(a - 7.3) < 0.98))
        return true;
      if (Math.abs(a - 8.23) < 1.58 && monuments.some((m) => Math.abs(m.z - z) < 1.64)) return true;
      if (z < 12 && z > -32 && a < 15) return true;
      if (Math.abs(a - 10.1) < 1.1 && Math.abs(z - 19.5) < 1.1) return true;
      if (z >= 12 && z <= 268 && a >= 12.2 && a <= 45) return true;
      if (Math.abs(z - 196) < 6.8)
        return (a < 1.55 && Math.abs(z - 196) < 1.6) || (a > 3.6 && a < 7.2 && Math.abs(z - 196) > 3.6);
      if (Math.abs(z - 239) < 4.7) return a > 1.87 && Math.abs(a - 7.3) > 1.64 && a < 14;
      return z > 268 && z < 667 && a > 9.7 && a < 13.3;
    },
  }),
  site('mingxiaoling', '明孝陵', 4759, -1695.5, -0.009, {
    aliases: ['方城明楼', '明孝陵明楼'],
    radius: 20,
    bounds: [-38, 38, -15.5, 15.5],
    eye: [-43, 41, 99],
    aim: 17,
    label: 40,
    views: [
      { title: '方城明楼', from: [-2, 54], mobile: [0, 84], look: [0, 16, 0] },
      { title: '券洞', search: ['明孝陵券洞'], from: [0, 26], look: [0, 6, 0] },
      { title: '题刻', search: ['此山明太祖之墓'], from: [0, -16.8], look: [0, 12, -31] },
      {
        title: '孝陵殿',
        search: ['孝陵殿', '明孝陵享殿'],
        from: [-2, 291],
        mobile: [-2, 300],
        look: [0, 8, 258.5],
      },
    ],
    floor: mingGround,
    within: [-65, 65, -125, 400],
    blocked(x, z) {
      if (Math.abs(z) < 15.65 && Math.abs(x) < 38.1) return Math.abs(x) > 2.49;
      if (z < -29 && (Math.hypot(x, z + 74) < 45 || (Math.abs(x) < 25 && z > -31.4))) return true;
      if (Math.abs(z - 258.5) < 10.7 && Math.abs(x) < 14.4) return true;
      if (Math.abs(z - 214) < 2.8 && Math.abs(x) < 30)
        return Math.abs(x) > 2.3 && Math.abs(Math.abs(x) - 5.4) > 1.45;
      return z >= 23 && z < 212 && Math.abs(x) > 7.9 && Math.abs(x) < 12.8;
    },
  }),
  site('meiling', '美龄宫', 5404.5, -261.5, -0.069, {
    aliases: ['国民政府主席官邸', '小红山官邸'],
    radius: 16,
    bounds: [-19.8, 19.8, -12.5, 13.1],
    within: [-65, 65, -65, 65],
    eye: [13, 30, 63],
    aim: 8.3,
    label: 23,
    views: [
      { title: '南阳台', from: [-3, 36], mobile: [-2, 61], look: [0, 8, 0] },
      { title: '凤凰栏板', from: [9, 19], look: [4, 8, 10] },
      { title: '北门廊', from: [-8, -39], look: [0, 6, -4] },
    ],
  }),
  site('music', '中山陵音乐台', 6237, -1337, 2.65, {
    aliases: ['音乐台', '钟山音乐台'],
    radius: 13,
    bounds: [-13, 13, -13, 13],
    eye: [-23, 41, 77],
    aim: 3.2,
    label: 15,
    views: [
      { title: '半月池', from: [0, 24], mobile: [0, 31], look: [0, 5, -6] },
      { title: '弧形照壁', from: [-9, 14], mobile: [-11, 17], look: [0, 7, -8] },
      { title: '紫藤廊', search: ['音乐台紫藤廊'], from: [0, 46.72], look: [-22, 6.6, 42.85] },
    ],
    floor: stageGround,
    within: [-61, 61, -25, 61],
    blocked(x, z) {
      const r = Math.hypot(x, z);
      if (r < 13.4 || (Math.abs(x) < 13.6 && z < 0.15 && z > -13.25)) return true;
      if (z < 0 || Math.min(Math.abs(r - 45), Math.abs(r - 48.5)) > 0.5) return false;
      const span = Math.PI / 36;
      const a = Math.atan2(x, z);
      return Math.abs(a - Math.round(a / span) * span) * r < 0.5;
    },
  }),
];

export function siteAt(x, z) {
  for (const p of zhongshanSites) {
    if (!p.within || Math.abs(x - p.x) > 165 || Math.abs(z - p.z) > 710) continue;
    const local = toSite(p, x, z);
    const [l, r, b, f] = p.within;
    if (local.x >= l && local.x <= r && local.z >= b && local.z <= f) return { p, ...local };
  }
}
export function groundAt(x, z) {
  const site = siteAt(x, z);
  return site?.p.floor?.(site.x, site.z) ?? 0;
}
