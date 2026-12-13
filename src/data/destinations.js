import { places, south } from './places.js';
import { northBank } from './banks.js';

// Points and water labels share the projection of the road extracts. A guide links
// to an illustrated view, while an id in places.js denotes a walkable 3D site.
const city = [
  { name: '长江', x: -6750, z: -3520, altitude: 1730, water: true },
  { name: '秦淮河', aliases: ['内秦淮河'], x: -55, z: 2647, altitude: 175, water: true },
  {
    name: '南京长江五桥',
    x: -12114,
    z: 3784,
    aliases: ['南京江心洲长江大桥'],
    guide: 'fifthbridge',
    altitude: 670,
  },
  { name: '美龄宫', x: 5403, z: -259, guide: 'meiling', aliases: ['国民政府主席官邸'] },
  { name: '栖霞山', x: 15927, z: -12050, guide: 'qixiashan', aliases: ['栖霞寺'], altitude: 440 },
  { name: '千佛岩', x: 16119, z: -12086 },
  { name: '中山植物园', x: 4161, z: -1380 },
  { name: '紫金山天文台入口', x: 3760, z: -2501 },
  { name: '江南贡院', x: 123, z: 2476 },
  { name: '夫子庙画舫码头', x: 24, z: 2606 },
  { name: '老门东牌坊', x: -131, z: 3392 },
  { name: '白鹭洲公园', x: 525, z: 2883 },
  { name: '六朝博物馆', x: 953, z: 61 },
  { name: '江宁织造博物馆', x: 453, z: 76 },
  { name: '玄武门登城口', x: -194, z: -3090 },
  { name: '环洲', x: 184, z: -3195 },
  { name: '樱洲', x: 413, z: -3174 },
  { name: '梁洲', x: 455, z: -3771 },
  { name: '菱洲', x: 839, z: -2686 },
  { name: '翠洲', x: 1008, z: -3640 },
  { name: '南京站', x: 680, z: -4994 },
  { name: '中山陵', x: 6048, z: -2120, guide: 'zhongshan', altitude: 220 },
  { name: '中山陵音乐台', x: 6237, z: -1337 },
  { name: '明孝陵', x: 4756, z: -1432, guide: 'mingxiaoling', altitude: 220 },
  { name: '紫霞湖', x: 5204, z: -1881 },
  { name: '灵谷寺', x: 7428, z: -1374 },
  { name: '南京奥体中心', x: -6078, z: 3865, guide: 'aoti', altitude: 215 },
  { name: '南京眼步行桥', x: -8142, z: 5371, guide: 'qingao', altitude: 265 },
  { name: '鱼嘴湿地公园', x: -11345, z: 7328, guide: 'yuzui', altitude: 310 },
  { name: '江心洲', x: -8641, z: 2039, altitude: 830 },
  { name: '大胜关大桥', x: -12121, z: 8376, altitude: 480 },
];
const southern = [
  {
    name: '南京禄口国际机场',
    x: 7971,
    z: 34759,
    guide: 'lukou_airport',
    aliases: ['禄口机场', '南京机场'],
    altitude: 660,
  },
  { name: '空港新城江宁', x: 9283, z: 33947, altitude: 225 },
  { name: '南京科技馆', x: -496, z: 6383 },
  { name: '花神庙', x: -728, z: 7015 },
  { name: '郑和湖', x: -5618, z: 15223 },
  { name: '东南大学九龙湖校区', aliases: ['东大九龙湖校区'], x: 2965, z: 17366 },
  { name: '北殉难处烈士就义群雕', x: -947, z: 4532 },
  { name: '倒影池', x: -886.5, z: 4911, water: true },
  { name: '雨花台烈士纪念馆', x: -874, z: 5118 },
  { name: '雨花石博物馆', x: -716, z: 4743 },
  { name: '雨花茶博物院', x: -1067, z: 5103 },
  { name: '花神湖', x: -268, z: 6189 },
  { name: '铁心桥', x: -2371, z: 8769, altitude: 280 },
  { name: '板桥', x: -12287, z: 13518, altitude: 380 },
  { name: '莲花湖公园', x: -12709, z: 15041, altitude: 270 },
  { name: '东山', x: 5136, z: 9982, altitude: 360 },
  { name: '百家湖', x: 2460, z: 11904, altitude: 295 },
  { name: '九龙湖', x: 3359, z: 15341, altitude: 355 },
  { name: '佛顶寺', x: -3824, z: 14869 },
  { name: '郑和墓史料陈列馆', x: -5355, z: 15119 },
  { name: '中国药科大学', x: 11719, z: 16076 },
  { name: '秣陵', x: 4945, z: 23634, altitude: 380 },
];
export const destinations = [...places, ...south, ...city, ...northBank, ...southern];
export const areas = {
  center: { name: '主城', x: -550, z: -70, height: 1650, span: 1050 },
  jiangbei: { name: '江北', x: -8130, z: -7500, height: 1600, span: 1450 },
  yuhuatai: { name: '雨花台', x: -3040, z: 7250, height: 1390, span: 1680 },
  jiangning: { name: '江宁', x: 1750, z: 13800, height: 2410, span: 2550 },
};
export function findPlace(query, exactRoad = false) {
  const match = (p) => p.name === query || p.aliases?.includes(query) || p.short === query;
  return (
    destinations.find(match) ||
    (!exactRoad &&
      query.length > 1 &&
      destinations.find((p) => p.name.includes(query) || query.includes(p.name)))
  );
}
