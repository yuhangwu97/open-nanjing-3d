// Local +x follows the straight section of 箍桶巷 north from 小西湖.
const turn = Math.atan2(131, 20);
const cs = Math.cos(turn),
  sn = Math.sin(turn);
export const market = { x: -60, z: 3043, turn };
export function alley(x, z) {
  const dx = x - market.x,
    dz = z - market.z;
  return { along: dx * cs - dz * sn, across: dx * sn + dz * cs };
}
export function atMarket(along, across) {
  return { x: market.x + along * cs + across * sn, z: market.z - along * sn + across * cs };
}
export function occupyMarket(x, z) {
  if (Math.abs(z - market.z) > 32 || Math.abs(x - market.x) > 18) return false;
  const { along, across } = alley(x, z);
  return (
    Math.abs(along) < 24 &&
    ((Math.abs(across) > 5.2 && Math.abs(across) < 10.5) ||
      stalls.some((s) => Math.abs(s.x - along) < 1.82 && Math.abs(across - 3.45 * s.side) < 0.82))
  );
}
export const stalls = [
  {
    x: -15,
    side: 1,
    name: '桂花糖芋苗',
    detail: '红糖水裹着绵软的芋苗，起锅时点一点糖桂花。',
    color: 0x98612b,
  },
  {
    x: -6,
    side: -1,
    name: '鸭血粉丝汤',
    detail: '粉丝在热鸭汤里烫开，加鸭血、鸭肠和油豆腐，最后撒一撮香菜。',
    color: 0xb03321,
  },
  {
    x: 1,
    side: 1,
    name: '牛肉锅贴',
    detail: '细长的面皮包住牛肉馅，贴着平底锅煎出一层焦脆的金黄底。',
    color: 0xa93623,
  },
  {
    x: 6,
    side: -1,
    name: '梅花糕',
    detail: '梅花形模具里先浇面糊、添豆沙，再铺上小元宵和果仁。',
    color: 0x984253,
  },
  {
    x: 15,
    side: 1,
    name: '糖粥藕',
    detail: '糯米塞进藕孔里，和红糖慢炖，切片后浇上稠稠的糖粥。',
    color: 0x903e2c,
  },
  {
    x: 17,
    side: -1,
    name: '蟹黄汤包',
    detail: '笼屉掀开，薄皮里兜着热汤。轻轻提起，先在边上咬一个小口。',
    color: 0x206453,
  },
];
