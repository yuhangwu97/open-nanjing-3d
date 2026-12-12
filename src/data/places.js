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
  { name: '夫子庙', x: -70, z: 2274, guide: 'fuzimiao' },
  { name: '玄武湖', x: 1069, z: -3237, guide: 'xuanwu' },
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

export function occupies(p, x, z) {
  if (!p.id) return false;
  const dx = x - p.x,
    dz = z - p.z;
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
