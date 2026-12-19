import { Vector3 } from 'three';
import { site, toSite } from './zhongshan.js';
import { campusLayout } from './campus-layout.js';
import { createNju, njuTour } from '../landmarks/campuses/nju.js';
import { createSeu, seuTour } from '../landmarks/campuses/seu.js';
import { createNuaa, nuaaTour } from '../landmarks/campuses/nuaa.js';
import { createNjust, njustTour } from '../landmarks/campuses/njust.js';

// Street anchors are aligned to the offline building footprints and avenues.
// Inside each site we use the same compact local frame as the illustrated atlas.
export const campuses = [
  {
    id: 'nju', school: '南京大学', campus: '鼓楼', landmark: '北大楼', short: '南大',
    create: createNju, tour: njuTour, street: [-795, -1528, 0.146],
    aliases: ['南大鼓楼', '金陵大学旧址', '南京大学北大楼'],
    badge: '十字脊 · 南草坪', bestTime: '夏日清晨',
    highlights: [
      '<b>北大楼</b>　从南草坪沿中轴仰望，红星立在五层方塔顶端。转到侧上方，能看清两道屋脊交叉的位置。',
      '<b>青砖红窗</b>　靠近门廊，顺着窗台看爬山虎绕过砖墙和栏杆。东西两座配楼围合出草坪。',
    ],
    tips: '切到「红星与十字脊」看瓦面，再到「街面漫游」沿南草坪走近阳台。',
    walks: [
      { title: '门廊', from: [8, 24], look: [2, 5.4, 8], search: ['北大楼门廊', '爬山虎'] },
      { title: '南草坪', from: [-18, 42], look: [4, 7.8, 9], search: ['南草坪'] },
    ],
  },
  {
    id: 'seu', school: '东南大学', campus: '四牌楼', landmark: '大礼堂', short: '东大',
    create: createSeu, tour: seuTour, street: [460, -1416, -0.066],
    aliases: ['东大四牌楼', '东南大学大礼堂', '中央大学旧址', '东大礼堂'],
    badge: '青铜穹顶 · 涌泉池', bestTime: '晴日午后',
    highlights: [
      '<b>大礼堂</b>　沿着四根爱奥尼柱向上看，柱头两侧是成对的涡卷。山花背后，铜屋面的肋条向八角窗亭收拢。',
      '<b>南门中轴</b>　从校名方匾下走进校园，绕过涌泉池，正前方就是柱廊。',
    ],
    tips: '在「四牌楼南门」看校名方匾，再到涌泉池畔回望大礼堂。',
    walks: [
      { title: '涌泉池', from: [-8.5, 51], look: [0, 4, 38], search: ['涌泉池', '百年涌泉池'] },
      { title: '南门', from: [0, 75], look: [0, 4.8, 60], search: ['四牌楼南门', '东大南门'] },
    ],
  },
  {
    id: 'nuaa', school: '南京航空航天大学', campus: '明故宫', landmark: '航空航天馆', short: '南航',
    create: createNuaa, tour: nuaaTour, street: [2932, 762, -0.15],
    aliases: ['南航明故宫', '南京航空航天馆', '南航航空航天馆', '飞机', '航空史景墙'],
    badge: '拱顶展馆 · 室外机坪', bestTime: '晴天上午',
    highlights: [
      '<b>航空航天馆</b>　从御河石桥望过去，拱形屋顶跨过展厅。沿机坪靠近，可以看到展示机的座舱、机翼和起落架。',
      '<b>明故宫校区</b>　桥两侧分别是校名墙和航空史景墙，梧桐树廊沿展馆展开。展示机造型为示意。',
    ],
    tips: '在「机坪与座舱」绕机观察，再从高处看拱顶和展馆两翼。展馆开放信息以馆方公告为准。',
    walks: [
      { title: '机坪', from: [-12, 40], look: [-22, 2.5, 31], search: ['机坪', '展示机', '座舱'] },
      { title: '御河石桥', from: [2, 60], look: [-1, 2, 44], search: ['御河', '御河石桥'] },
    ],
  },
  {
    id: 'njust', school: '南京理工大学', campus: '孝陵卫', landmark: '二道门', short: '南理工',
    create: createNjust, tour: njustTour, street: [6344, 1608, Math.PI],
    aliases: ['南理工孝陵卫', '南京理工大学南京校区', '南理工二道门', '二月兰花海'],
    badge: '二号路 · 水杉林', bestTime: '春季花期',
    highlights: [
      '<b>二道门</b>　沿二号路走向门楼，可以读到横梁上的「团结　献身　求是　创新」。两侧门柱的石材和檐口逐层出挑。',
      '<b>水杉林</b>　走进树下的小径，贴近地面看成片紫色二月兰。抬起视线，笔直的水杉在路旁排开。',
    ],
    tips: '选「水杉林下的二月兰」看花，再切到街面，沿小路走回二号路。',
    walks: [
      { title: '二月兰', from: [24, 52], look: [20, 1.2, 37], search: ['二月兰', '水杉林'] },
      { title: '校名石', from: [-8, 61], look: [-14, 1.9, 49], search: ['校名石', '二号路'] },
    ],
  },
];

export const campusSpots = {};
export const campusPins = [];
export const campusSites = [];
for (const entry of campuses) {
  const { id, school, campus, short, landmark, tour, street, badge, bestTime, highlights, tips } = entry;
  const { x, z, scale } = campusLayout[id];
  const project = ([u, y, v]) => [x + u * scale, y * scale, z + v * scale];
  const camera = ({ cam, look, ...details }) => ({ ...details, cam: project(cam), look: project(look) });
  const aliases = [
    school, short, id, id.toUpperCase(), campus + '校区', school + campus + '校区',
    school + landmark, short + landmark, school + campus + '校区' + landmark, ...entry.aliases,
  ];
  campusSpots[id] = {
    id, name: school + ' · ' + campus + '校区' + landmark, school, campus, landmark, icon: '🎓', badge, aliases,
    tags: ['金陵学府', '校园', ...aliases, ...tour.pins.map(([name]) => name)],
    pinPos: new Vector3(x, tour.pins[0][2] * scale + 4, z),
    routeNodePos: new Vector3(x, tour.pins[0][2] * scale + 2, z),
    defaultCam: camera(tour.overview), subViews: tour.views.map(camera),
    duration: '云游约 5 分钟', ticket: '入校以校方公告为准', bestTime, highlights, tips,
  };
  for (const [name, ...point] of tour.pins) campusPins.push([id, name, ...project(point)]);
  campusSites.push(site(id, school + campus + '校区', ...street, {
    aliases, short, radius: 26, eye: tour.overview.cam, aim: tour.aim, label: tour.pins[0][2] + 2,
    views: [
      { title: landmark, from: tour.walk, look: [0, tour.aim, 0], search: [landmark, short + landmark] },
      ...entry.walks,
    ],
    blocks: tour.blocks,
    blocked: (u, v) => tour.blocks.some(([l, r, b, f]) => u >= l && u <= r && v >= b && v <= f),
    // Buildings straddling the edge also need clearing, otherwise walking
    // falls back to a nearby road even when the chosen path looks open.
    clears: (u, v, halfWidth = 0, halfDepth = 0) =>
      Math.abs(u) <= 55 + halfWidth && Math.abs(v - 18) <= 50 + halfDepth,
  }));
}

export function onCampus(x, z) {
  return campusSites.some(p => {
    if (Math.abs(x - p.x) > 88 || Math.abs(z - p.z) > 88) return false;
    const local = toSite(p, x, z);
    return p.clears(local.x, local.z);
  });
}
