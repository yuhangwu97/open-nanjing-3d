// All extracts share the same local projection and the same tile epoch.
export const bounds = { west: -22803, east: 18657, north: -20730, south: 39387 };
export function inMap(x, z, margin = 0) {
  return (
    x > bounds.west + margin &&
    x < bounds.east - margin &&
    z > bounds.north + margin &&
    z < bounds.south - margin
  );
}
export const northBank = [
  { name: '桥北·弘阳广场', x: -6085, z: -10726 },
  { name: '浦口火车站', aliases: ['浦口火车站旧址', '浦口站', '浦口老站'], guide: 'pukou_station', x: -6406, z: -5892 },
  { name: '江浦·文德路', x: -15341, z: -1575 },
  {
    name: '南京青奥体育公园',
    aliases: ['南京青奥体育馆'],
    guide: 'qingao_arena',
    x: -11691,
    z: -736,
    altitude: 260,
  },
  {
    name: '老山',
    aliases: ['南京老山国家森林公园', '老鹰山', '老鹰山瞭望塔'],
    guide: 'laoshan',
    x: -17847,
    z: -6399,
    altitude: 770,
  },
  { name: '江北新区', x: -9477, z: -4714 },
  { name: '珍珠泉', aliases: ['珍珠泉风景区'], guide: 'pearl_spring', x: -11867, z: -8424, altitude: 315 },
  {
    name: '江北研创园', aliases: ['研创园', '孵鹰大厦', '南京江北新区产业技术研创园'],
    id: 'research_park', x: -13853, z: 677, angle: -0.60, scale: 2.1,
    bounds: [-84, 84, -84, 84], eye: [-87, 222, 208], aim: 34, label: 93,
  },
  {
    name: '南京生物医药谷', aliases: ['医药谷', '生物医药谷', '南京生物医药谷商务中心'],
    id: 'medicine_valley', x: -8855, z: -15748, angle: Math.PI / 2, scale: 2.06,
    bounds: [-83, 83, -83, 83], eye: [223, 186, -80], aim: 33, label: 89,
  },
  {
    name: '象山湖公园', aliases: ['象山湖', '象山湖水库', '象山湖市民公园'],
    id: 'xiangshan_lake', x: -15834, z: -5644, radius: 0, eye: [0, 1240, 585], aim: 1, label: 3,
  },
  { name: '桥北滨江生态公园', x: -5098, z: -7889 },
  { name: '泰山新村', x: -6905, z: -11264 },
  { name: '浦口码头', x: -6278, z: -5815 },
  { name: '大厂', x: -4640, z: -20697 },
  { name: '八卦洲', x: 2804, z: -14409 },
];
export function mergeBanks(...extracts) {
  const merged = {};
  for (const key of ['roads', 'buildings', 'water', 'green', 'names'])
    merged[key] = extracts.flatMap((data) => data[key]);
  return merged;
}
