// Both extracts share the same local projection and the same tile epoch.
export const bounds = { west: -22803, east: 6219, north: -20730, south: 8292 };
export function inMap(x, z, margin = 0) {
  return (
    x > bounds.west + margin &&
    x < bounds.east - margin &&
    z > bounds.north + margin &&
    z < bounds.south - margin
  );
}
export const northBank = [
  { name: '南京长江大桥', x: -4211, z: -7778 },
  { name: '桥北·弘阳广场', x: -6085, z: -10726 },
  { name: '浦口火车站', x: -6406, z: -5892 },
  { name: '江浦·文德路', x: -15341, z: -1575 },
  { name: '江北新区', x: -9477, z: -4714 },
  { name: '珍珠泉', x: -11867, z: -8424 },
  { name: '桥北滨江生态公园', x: -5098, z: -7889 },
  { name: '泰山新村', x: -6905, z: -11264 },
  { name: '浦口码头', x: -6278, z: -5815 },
  { name: '大厂', x: -4640, z: -20697 },
  { name: '八卦洲', x: 2804, z: -14409 },
];
export function mergeBanks(core, outer) {
  const merged = {};
  for (const key of ['roads', 'buildings', 'water', 'green', 'names'])
    merged[key] = core[key].concat(outer[key]);
  return merged;
}
