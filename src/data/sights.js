import { site, toSite, zhongshanSites, groundAt } from './zhongshan.js';
import { campusSites } from './campuses.js';

// Local z points out of the front entrance. The west lake gate and the
// riverside viewpoints use the street projection directly, in metres.
export const westGate = { x: -146, z: -3043, angle: -1.38 };
export const eastGate = { x: -132, z: 3386.5, angle: Math.PI - 0.197 };
export const temple = { x: 540.5, z: -1992.5, angle: 0.172 };
export const islands = [
  { title: '环洲', x: 153, z: -3095, type: 'willow' },
  { title: '樱洲', x: 410, z: -3175, type: 'cherry' },
  { title: '梁洲', x: 462, z: -3865, type: 'hall' },
  { title: '菱洲', x: 841, z: -2699, type: 'pier' },
  { title: '翠洲', x: 995, z: -3641, type: 'pine' },
];
const clamp = (t) => Math.max(0, Math.min(1, t));
export function templeFloor(x, z) {
  // Two stair runs with a level forecourt in front of the main hall.
  const h = 10 * clamp((99 - z) / 31) + 7 * clamp((53 - z) / 22);
  return h * clamp((z + 55) / 32) * clamp((55 - Math.abs(x)) / 23);
}
const confucius = site('fuzimiao', '夫子庙', -24, 2586, 0.669, {
  aliases: ['南京夫子庙', '天下文枢'],
  short: '夫子庙',
  radius: 19,
  eye: [-48, 56, 129],
  aim: 7,
  label: 24,
  views: [
    { title: '天下文枢', search: ['天下文枢'], from: [-1, 39], mobile: [0, 44], look: [0, 5, 22] },
    { title: '棂星门', search: ['棂星门'], from: [10.2, 10], look: [0, 5, -7] },
    { title: '大成殿', search: ['大成殿'], from: [12, -20], look: [0, 10, -46] },
    { title: '双龙照壁', search: ['双龙照壁', '双龙戏珠', '大照壁'], from: [-3, 39], look: [9, 5, 103] },
    { title: '泮池', search: ['泮池'], from: [35, 35], look: [-3, 5, 80] },
  ],
  clears: (x, z) =>
    (Math.abs(x) < 53 && z > -77 && z < 45) || (Math.abs(x - 11) < 90 && z > 98 && z < 124),
  blocked(x, z) {
    const a = Math.abs(x);
    if (z >= -62 && z < -30 && a < 21) return true;
    if (Math.abs(z - 22) < 1.06 && [2.625, 7.25].some((k) => Math.abs(a - k) < 0.97)) return true;
    if (Math.abs(z + 5.5) < 0.91 && [2, 6, 10].some((k) => Math.abs(a - k) < 0.8)) return true;
    if ((a < 4.55 && Math.abs(z + 22) < 4.6) || (a < 2 && Math.abs(z + 14.25) < 2)) return true;
    if (Math.abs(x - 11) < 56 && Math.abs(z - 103) < 1.55) return true;
    if (Math.abs(x - 11) >= 56 && Math.abs(x - 11) < 89 && z > 103 && z < 112) return true;
    if (a > 24 && a < 32 && z < -9 && z > -47) return true;
    return x >= -23.8 && x <= 55 && z > 46.8 && z < 100;
  },
});
// The ground texture samples several metres per pixel. Keep the actual
// stone apron and the wooden landing accessible right up to the water.
export function onQuay(x, z) {
  if (Math.abs(x - confucius.x) > 72 || Math.abs(z - confucius.z) > 72) return false;
  const p = toSite(confucius, x, z);
  return p.x >= -23.8 && p.x <= 42 && p.z >= 25 && p.z <= 44 + (p.x + 24) * 0.048;
}
const mendong = site('laomendong', '老门东牌坊', eastGate.x, eastGate.z, eastGate.angle, {
  aliases: ['老门东', '门东历史文化街区'],
  short: '老门东',
  radius: 6,
  eye: [-21, 24, 51],
  aim: 8,
  label: 21,
  views: [
    { title: '老门东', from: [0, 24], mobile: [0, 34], look: [0, 7.7, 0] },
    { title: '石柱楹联', from: [-5.6, 9.6], mobile: [-4, 15], look: [-1.1, 6.3, 0] },
    { title: '箍桶巷', search: ['箍桶巷'], from: [1, -9], look: [0.6, 3.7, -52] },
    { title: '巷口回望', from: [-1.5, -32], look: [0, 7, 0] },
  ],
  clears: (x, z) => Math.abs(x) < 18 && z >= -116 && z < 4,
  blocked(x, z) {
    const a = Math.abs(x);
    if (Math.abs(z) < 2.1 && [3.47, 8.03].some((k) => Math.abs(a - k) < 1)) return true;
    return z < -3 && z > -116 && a > 6.55 && a < 16;
  },
});
const jiming = site('jiming', '鸡鸣寺', temple.x, temple.z, temple.angle, {
  aliases: ['古鸡鸣寺'],
  radius: 10,
  eye: [-69, 77, 197],
  aim: 25,
  label: 66,
  views: [
    { title: '古鸡鸣寺', from: [1, 143], look: [0, 11, 101] },
    { title: '毗卢宝殿', search: ['毗卢宝殿'], from: [-1, 66], look: [0, 16, 45] },
    { title: '药师佛塔', search: ['药师佛塔'], from: [21, 30], look: [0, 36, 0] },
    { title: '樱花道', search: ['鸡鸣寺樱花大道'], from: [55.6, 115.5], look: [104, 6.6, 40] },
  ],
  clears: (x, z) => Math.abs(x) < 32 && z >= -16 && z < 112,
  blocked(x, z) {
    const a = Math.abs(x);
    if (Math.hypot(x, z) < 10 || (a < 13.3 && Math.abs(z - 45) < 9)) return true;
    if (Math.abs(z - 104) < 2.6 && a < 30) return a > 1.74 && Math.abs(a - 6) > 1.18;
    if (z > 68 && z < 100 && a > 5.27 && a < 15) return true;
    return a > 18 && a < 30 && z > 39 && z < 60;
  },
});
export const causewayLength = 303;
const lakeX = 1069,
  lakeZ = -3237;
const pier = islands.find((i) => i.type === 'pier');
const alongPier = (z) => Math.abs(z - pier.z - 14) < 19.5;
const gateView = (x, z) => [x - lakeX, z - lakeZ];
export function onLakePath(x, z) {
  if (x < -210 || x > 870 || z < -3200 || z > -2650) return false;
  const p = toSite(westGate, x, z);
  return (
    (Math.abs(p.x) < 6.7 && p.z >= -causewayLength && p.z <= 28) ||
    (Math.abs(x - pier.x) < 3.11 && alongPier(z))
  );
}
export const lake = site('xuanwu', '玄武湖', lakeX, lakeZ, 0, {
  aliases: ['玄武湖公园'],
  radius: 1,
  eye: [-720, 1840, 1340],
  aim: 4,
  label: 50,
  views: [
    {
      title: '玄武门',
      search: ['玄武门'],
      from: gateView(-189, -3035),
      mobile: gateView(-207, -3032),
      look: [westGate.x - lakeX, 8, westGate.z - lakeZ],
    },
    ...islands.map(({ title, x, z }) => ({
      title,
      from: [x - lakeX, z - lakeZ + 29],
      look: [x - lakeX, 5, z - lakeZ],
    })),
  ],
  clears(x, z) {
    const local = toSite(westGate, x + lakeX, z + lakeZ);
    return (
      (Math.abs(local.x) < 118 && Math.abs(local.z) < 30) ||
      islands.some((i) => Math.abs(i.x - lakeX - x) < 19 && Math.abs(i.z - lakeZ - z) < 36)
    );
  },
  blocked(x, z) {
    const local = toSite(westGate, x + lakeX, z + lakeZ);
    const a = Math.abs(local.x);
    if (local.z < -8 && local.z > -causewayLength && Math.abs(a - 7.1) < 0.48) return true;
    if (Math.abs(Math.abs(x + lakeX - pier.x) - 3.36) < 0.34 && alongPier(z + lakeZ)) return true;
    if (a < 115 && Math.abs(local.z) < 6.55) return a > 3.1 && Math.abs(a - 10.6) > 2.59;
    return islands.some(
      (i) => i.type === 'hall' && Math.abs(i.x - lakeX - x) < 6.55 && Math.abs(i.z - lakeZ - z) < 5.75,
    );
  },
});
const bridge = site('bridge', '南京长江大桥', -3630, -7425.45, 1.033, {
  aliases: ['南京长江大桥南堡', '长江大桥'],
  radius: 1,
  eye: [305, 161, 179],
  aim: 39,
  label: 83,
  views: [
    { title: '南桥头堡', search: ['南桥头堡'], from: [8.85, 43], mobile: [7.73, 84], look: [0, 53, 0] },
    { title: '玉兰灯', from: [8.75, -43], look: [11.55, 47, -52] },
    { title: '江面远眺', from: [9.4, -750], look: [182, 5, -855] },
    { title: '江边看桥', from: [98, -65], look: [0, 31, -169] },
    {
      title: '北桥头堡',
      search: ['北桥头堡', '南京长江大桥北堡'],
      from: [8.5, -1612],
      mobile: [7, -1579],
      look: [0, 54, -1659],
    },
  ],
  blocked: () => false,
  clears: () => false,
});
export const citySights = [confucius, mendong, lake, jiming, bridge];
export const walkSites = [...zhongshanSites, ...citySights, ...campusSites];
export function parkHeight(x, z) {
  if (Math.abs(x - temple.x) < 82 && Math.abs(z - temple.z) < 120) {
    const local = toSite(temple, x, z);
    return templeFloor(local.x, local.z);
  }
  return groundAt(x, z);
}
