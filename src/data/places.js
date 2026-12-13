import { zhongshanSites, toSite } from './zhongshan.js';
// Local metres east/south from the NW corner of tile 14/13598/6651.
// The model anchors use the same OSM snapshot as public/map/nanjing.json.
// Eye and walk are hand-framed camera offsets, not surveyed paths or entrances.
export const places = [
  { name: '新街口', x: -512, z: 177 },
  {
    name: '紫峰大厦',
    x: -574,
    z: -1926,
    id: 'zifeng',
    scale: 3.3,
    radius: 40,
    eye: [-190, 328, 657],
    aim: 210,
    walk: [-65, 149],
    label: 449,
  },
  {
    name: '鸡鸣寺',
    x: 542,
    z: -1962,
    id: 'jiming',
    scale: 1.3,
    radius: 36,
    eye: [-38, 46, 98],
    aim: 23,
    walk: [0, 65],
  },
  {
    name: '鼓楼',
    x: -693,
    z: -1714,
    id: 'gulou',
    scale: 2.2,
    radius: 16,
    eye: [-18, 19, 61],
    aim: 12,
    walk: [0, 35],
  },
  {
    name: '南京博物院',
    x: 3369,
    z: 338,
    id: 'nanbo',
    scale: 2.1,
    radius: 84,
    angle: -0.08,
    eye: [-47, 72, 164],
    aim: 16,
    walk: [-8, 103],
  },
  {
    name: '中华门',
    x: -749,
    z: 3430,
    id: 'citywall',
    scale: 2,
    radius: 40,
    eye: [-43, 72, 130],
    aim: 19,
    walk: [0, 98],
  },
  {
    name: '夫子庙',
    id: 'fuzimiao',
    aliases: ['南京夫子庙', '天下文枢', '棂星门', '大成殿'],
    x: -55,
    z: 2558,
    scale: 1.25,
    angle: -0.04,
    radius: 32,
    bounds: [-25, 25, -56, 1],
    aim: 6,
    eye: [-12, 19, 43],
    walk: [0, 17],
    portrait: [0, 23],
    label: 17,
  },
  {
    name: '雨花台风景区',
    id: 'yuhuatai',
    aliases: ['雨花台烈士陵园', '雨花台烈士纪念碑', '雨花台风景名胜区'],
    // Centre of the 43 m footprint, facing the reflecting pool to the SSE.
    x: -937.25,
    z: 4674.5,
    angle: 0.211,
    scale: 1,
    radius: 19,
    bounds: [-17, 17, -12, 16],
    eye: [-37, 38, 97],
    aim: 18,
    walk: [11, 54],
    label: 47,
  },
  { name: '玄武湖', altitude: 450, x: 1069, z: -3237, guide: 'xuanwu' },
  {
    name: '总统府',
    x: 771,
    z: 54.5,
    id: 'presidential_palace',
    scale: 1,
    angle: -0.033,
    radius: 20,
    bounds: [-19, 19, -40, 6],
    eye: [-13, 13, 39],
    aim: 7,
    walk: [0, 28],
    portrait: [0, 48],
    label: 23,
  },
  { name: '莫愁湖', x: -2447, z: 774 },
  { name: '南京图书馆', x: 594, z: 141 },
  {
    name: '大报恩寺',
    x: -525,
    z: 3823,
    id: 'baoen_temple',
    scale: 1,
    radius: 31,
    eye: [-51, 70, 138],
    aim: 43,
    walk: [0, 86],
    label: 98,
  },
  {
    name: '阅江楼',
    x: -4054,
    z: -5656,
    id: 'yuejiang_tower',
    scale: 1,
    angle: 0.296,
    radius: 57,
    eye: [-26, 59, 112],
    aim: 31,
    walk: [26, 82],
    label: 68,
  },
  { name: '南京城墙博物馆', x: -611, z: 3421 },
  { name: '南京市博物馆', x: -1341, z: 864 },
  {
    name: '侵华日军南京大屠杀遇难同胞纪念馆',
    short: '南京大屠杀遇难同胞纪念馆',
    x: -4460,
    z: 846,
    id: 'memorial',
    scale: 2,
    radius: 65,
    eye: [-70, 85, 158],
    aim: 12,
    walk: [31, 93],
  },
];

// Anchors beyond the original central extract. Only model footprints block pedestrians.
export const south = [
  {
    name: '南京南站',
    id: 'nanzhan',
    x: 821,
    z: 8284,
    scale: 2.8,
    angle: 0.16,
    radius: 201,
    bounds: [-157, 157, -86, 86],
    eye: [-130, 146, 370],
    aim: 33,
    walk: [86, 222],
    portrait: [48, 310],
    label: 88,
  },
  {
    name: '牛首山',
    id: 'niushoushan',
    aliases: ['佛顶宫', '佛顶塔', '牛首山文化旅游区'],
    x: -4509,
    z: 14475,
    scale: 2.6,
    radius: 166,
    eye: [-45, 176, 305],
    aim: 84,
    walk: [10, 253],
    label: 193,
  },
  {
    name: '江宁方山',
    id: 'fangshan',
    aliases: ['方山', '定林寺', '定林寺塔'],
    x: 7900,
    z: 15701,
    scale: 2.4,
    radius: 184,
    eye: [-45, 172, 328],
    aim: 56,
    walk: [13, 231],
    label: 135,
  },
];
export const streetModels = [...places, ...south, ...zhongshanSites].filter((p) => p.id);

export function occupies(p, x, z) {
  if (!p.id) return false;
  const dx = x - p.x,
    dz = z - p.z;
  if (p.blocked) {
    if (Math.abs(dx) > 165 || Math.abs(dz) > 710) return false;
    const { x: u, z: v } = toSite(p, x, z);
    return p.blocked(u, v);
  }
  if (!p.bounds) return Math.hypot(dx, dz) < p.radius;
  const cos = Math.cos(p.angle || 0),
    sin = Math.sin(p.angle || 0);
  const u = dx * cos - dz * sin,
    v = dx * sin + dz * cos;
  const [left, right, back, front] = p.bounds;
  return u >= left && u <= right && v >= back && v <= front;
}

export function bearing(place, location) {
  const dx = place.x - location.x,
    dz = place.z - location.z;
  const distance = Math.hypot(dx, dz);
  return {
    distance,
    yaw: Math.atan2(dx, -dz),
    pitch: Math.atan2((place.aim || 1.72) - 1.72, Math.max(distance, 1)),
  };
}
