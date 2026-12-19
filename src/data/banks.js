// All extracts share the same local projection and the same tile epoch.
export const bounds = { west: -22803, east: 26949, north: -58044, south: 39387 };
// Keep the original ground at its native resolution. Each extra panel
// starts at a tile boundary so that roads and water masks meet exactly.
export const originalBounds = { ...bounds, east: 18657, north: -20730 };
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
  {
    id: 'lian_shan', area: 'liuhe', name: '恋山坝上草原',
    aliases: ['练山', '恋山', '练山草甸', '恋山草甸', '坝上草原', '南京六合恋山坝上草原'],
    x: -575, z: -47061, radius: 0, eye: [340, 950, 960], aim: 68, label: 84, walk: [1, 31],
  },
  {
    id: 'guizi_mountain', area: 'liuhe', name: '桂子山石柱林景区',
    aliases: ['桂子山', '石柱林', '桂子山石柱林', '六合国家地质公园', '江苏六合国家地质公园'],
    x: 13967, z: -46551, scale: 1.04, bounds: [-39, 39, -39, 16],
    eye: [-55, 87, 142], aim: 12, label: 28, walk: [0, 46],
  },
  {
    id: 'jinniu_lake', area: 'liuhe', name: '金牛湖风景区',
    aliases: ['金牛湖', '金牛湖景区', '南京金牛湖风景区', '金牛山水库', '金牛湖大坝'],
    x: 17889, z: -47680, radius: 0, eye: [-285, 1480, 1390], aim: 10, label: 35, walk: [-125, -6],
  },
  { name: '金牛湖站', aliases: ['金牛湖地铁站'], x: 16541, z: -47100 },
  { name: '雄州', aliases: ['雄州街道'], x: 4481, z: -32520 },
  { name: '程桥', aliases: ['程桥街道'], x: -5716, z: -37893 },
  { name: '竹镇', aliases: ['竹镇镇'], x: -10237, z: -50992 },
  { name: '冶山', aliases: ['冶山街道'], x: 12100, z: -52304 },
  { name: '八百桥', x: 13587, z: -42836 },
];
export function mergeBanks(...extracts) {
  const merged = {};
  for (const key of ['roads', 'buildings', 'water', 'green', 'names'])
    merged[key] = extracts.flatMap((data) => data[key]);
  return merged;
}
