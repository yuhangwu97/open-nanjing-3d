import { inscription } from '../craft.js';
import { model, sides } from './south-shapes.js';

const pearl = 0xede9d9, bronze = 0xc29a64, steel = 0x294c61;
const glass = [0x3c687e, 0x437990, 0x528da4, 0x69a5b3, 0x83b6c2];
const podiumRoof = 7;

// The business centre has straight street elevations and two opposing sails.
// Sample both the roof and the curtain wall from the same edge so the curved
// parapet meets every bay, even where the upper storeys project over the plaza.
function wing({ block, line, quad, tree, group }, side) {
  const left = side < 0;
  const levels = left ? 18 : 15;
  const top = podiumRoof + levels * 1.85;
  const front = left ? 13 : 7;
  const across = (u, v, t) => {
    const inner = 12.6 + 3.3 * Math.sin(Math.PI * v) - 2.35 * t;
    return [side * (inner + (27 - inner) * u), podiumRoof + (top - podiumRoof) * t, front - 30 * (1 - v)];
  };
  const base = (u, v, t) => {
    const inner = 11.8 - 4.4 * Math.sin(Math.PI * v);
    return [side * (inner + (31 - inner) * u), 0.6 + (podiumRoof - 0.6) * t, 18 - 46 * (1 - v)];
  };

  function shell(point, bays, floors) {
    const tower = floors > 2;
    for (let i = 0; i < bays; i++) {
      const v = i / bays, w = (i + 1) / bays;
      quad(point(0, v, 1), point(1, v, 1), point(1, w, 1), point(0, w, 1), tower ? 0x91a5ae : 0xd4c9b5);
    }
    function facade(edge, count, curved) {
      for (let i = 0; i <= count; i++) {
        const a = i / count, b = (i + 1) / count;
        const trim = !tower ? pearl : curved && i % 3 === 0 ? 0xade3df : steel;
        line(edge(a, 0), edge(a, 1), tower ? 0.067 : 0.15, trim);
        if (i === count) break;
        for (let j = 0; j < floors; j++) {
          const p = j / floors, q = (j + 1) / floors;
          const tint = Math.floor(3.5 * p + 0.55 + 0.48 * Math.cos(i * 1.7));
          const shop = (i + j) % 4 === 0 ? 0x518190 : j ? 0xd4bd91 : 0xefbe78;
          quad(edge(a, p), edge(b, p), edge(b, q), edge(a, q), tower ? glass[tint] : shop);
          if (curved || i === 0) {
            const end = curved ? b : 1;
            line(edge(a, q), edge(end, q), tower ? 0.065 : 0.29, tower ? steel : pearl);
            if (!tower) line(edge(a, q - 0.065), edge(end, q - 0.065), 0.1, bronze);
          }
        }
      }
    }
    for (const edge of [0, 1]) {
      facade((v, t) => point(edge, v, t), bays, edge === 0);
      facade((u, t) => point(u, edge, t), tower ? 8 : 13, false);
    }
  }
  shell(base, 24, 2);
  shell(across, 16, levels);

  // Horizontal projecting shades terminate at the sloping ends of the sails.
  for (let j = 1; j <= levels; j++) {
    const y = podiumRoof + 1.85 * j, width = 14.4 + 2.35 * j / levels;
    for (const z of [front + 0.21, front - 30.21]) {
      block(side * (27 - width / 2), y, z, width + 0.4, 0.17, 0.8, j % 4 ? pearl : bronze);
    }
  }
  block(side * 21, top + 0.49, front - 15, 6.2, 1, 12.5, 0x638192);
  block(side * 21, top + 1.03, front - 15, 6.6, 0.14, 12.9, pearl);
  for (let z = front - 20; z <= front - 10; z += 2)
    block(side * 21, top + 1.15, z, 5.7, 0.12, 1.5, 0x3c6277);
  if (left) group.add(inscription('BPV', 5.7, 1.76, -23, top - 0.93, front + 0.1, '#fff9df'));

  // Set the garden back behind the metal fins on the two-storey podium.
  block(side * 21.5, podiumRoof + 0.18, 15.6, 16.4, 0.45, 2.5, 0x709050);
  for (let i = 0; i < 6; i++) tree(side * (14.5 + i * 2.8), 7.3, 15.6, 0.8 + (i % 3) * 0.18);
  for (let i = 0; i < 24; i++) {
    const x = side * (12.1 + 0.8 * i);
    block(x, 5.62, 18.28, 0.19, 3.64, 0.56, pearl, side * 0.32);
  }
  block(side * 18, 3.42, 19, 9.2, 0.23, 2.6, steel);
  for (const x of [14, 22]) block(x * side, 2, 20, 0.16, 2.9, 0.16, bronze);
}

function courtyard({ block, line, ring, triangle, quad, ripples }) {
  // The warm cylindrical pavilion and three-lobed textile shades echo the
  // pedestrian courtyard in the designers' BPV Business Center case study.
  const count = 32;
  for (let i = 0; i < count; i++) {
    const point = (k, rx, rz, y, z) => {
      const angle = k * 2 * Math.PI / count;
      return [rx * Math.sin(angle), y, z + rz * Math.cos(angle)];
    };
    triangle([0, 0.75, 3], point(i, 4.6, 13, 0.75, 3), point(i + 1, 4.6, 13, 0.75, 3), 0x399997);
    const lantern = (k, y) => point(k, 2.3, 2.3, y, -5);
    quad(lantern(i, 0.75), lantern(i + 1, 0.75), lantern(i + 1, 8), lantern(i, 8), i % 4 ? 0xf2cd8e : 0xffedc4);
    triangle([0, 8, -5], lantern(i, 8), lantern(i + 1, 8), pearl);
    if (i % 2 === 0) line(lantern(i, 0.75), lantern(i, 8), 0.054, steel);
  }
  for (const y of [0.93, 4.1, 7.99]) ring(0, y, -5, 2.3, 2.3, 0.095, bronze);
  ring(0, 0.77, 3, 4.6, 13, 0.19, pearl);
  ripples(0, 0.77, 5, 3.55, 9, 38);
  for (const z of [1, 5, 9]) {
    for (const side of sides) {
      const x = side * 1.8;
      const h = z === 5 ? 2.4 : 1.4;
      ring(x, 0.8, z, 0.64, 0.64, 0.047, 0xb6e8df, 12);
      line([x, 0.8, z], [x, h, z], 0.065, 0xb6e8df);
    }
  }
  for (const side of sides) {
    for (const z of [0, 11]) {
      const x = side * 6.2, y = z ? 7.3 : 8.5;
      block(x, y / 2 + 0.27, z, 0.18, y - 0.4, 0.18, steel);
      const rim = i => {
        const a = i * Math.PI / 12, r = 2.9 + 0.84 * Math.cos(3 * a);
        return [x - side * r * Math.cos(a), y + 0.5 * Math.cos(3 * a), z + r * Math.sin(a)];
      };
      for (let i = 0; i < 24; i++) {
        triangle([x, y - 0.2, z], rim(i), rim(i + 1), z ? 0xf8f0d5 : 0xbbe2de);
        if (i % 8 === 0) line([x, y - 0.48, z], rim(i), 0.068, bronze);
      }
    }
  }
}

function plaza(kit) {
  const { group, block, tree, puff, random } = kit;
  block(0, 0.54, 0, 70, 0.13, 64, 0xe0d7c3);
  block(0, 0.54, 35.85, 22, 0.13, 7.7, 0xe0d7c3);
  for (let z = -30; z <= 30; z += 3) block(0, 0.61, z, 70, 0.02, 0.09, 0xb1ab9b);
  for (const side of sides) {
    wing(kit, side);
    block(side * 8, 0.63, 26.5, 0.49, 0.04, 26, bronze);
    block(side * 26, 0.69, 26.5, 18, 0.22, 6, 0x94ad68);
    for (let i = 0; i < 5; i++) tree(side * (19 + i * 3.5), 0.8, 26, 1.4 + random() * 0.75);
    for (let i = 0; i < 12; i++) tree(side * 37, 0.5, -34 + i * 6, 1.4 + random() * 1.2);
    for (let i = 0; i < 9; i++) tree(side * (4 + i * 4), 0.5, -36, 1.2 + random());
    for (let i = 0; i < 28; i++) {
      const x = side * (13 + i * 0.87), z = 34 + 1.1 * Math.cos(i * 0.35);
      puff(x, 0.82, z, 1.1, 0.73, 1.16, i % 3 ? 0x527c46 : 0x96ac55, i);
      puff(x, 1.4, z, 0.38, 0.31, 0.46, i % 4 ? 0xffb070 : 0xffddd6);
    }
    for (const z of [19, 26, 30]) {
      block(side * 9.5, 1.9, z, 0.14, 2.55, 0.14, steel);
      block(side * 9.5, 3.22, z, 0.37, 0.64, 0.37, 0xffe8aa);
      block(side * 9.5, 3.58, z, 0.52, 0.11, 0.52, steel);
    }
    for (const z of [-7, 5, 16]) {
      for (const d of [-1, 1]) block(side * 5.65, 0.86, z + d, 0.7, 0.5, 0.24, steel);
      for (let i = 0; i < 4; i++) block(side * (5.29 + 0.24 * i), 1.15, z, 0.2, 0.15, 2.9, 0xb87446);
    }
  }
  courtyard(kit);
  block(-21, 0.95, 30.6, 20.6, 0.65, 2.2, steel);
  block(-21, 2.55, 30.6, 19.7, 2.7, 1.25, 0xf2e8d0);
  block(-21, 3.93, 30.6, 19.9, 0.12, 1.46, bronze);
  group.add(inscription('南京生物医药谷', 18.3, 2.5, -21, 2.54, 31.26, '#184d5c'));
}

export const medicineValley = {
  id: 'medicine_valley', name: '南京生物医药谷', district: '浦口区', icon: '🏙️', height: 42,
  badge: '风帆双塔 · 水景广场', visit: '入园以园方规定为准',
  aliases: ['江北医药谷', '江北生物医药谷', '南京江北新区生物医药谷', '医药谷', '生物医药谷', '南京生物医药谷商务中心', '生物医药谷商务中心'],
  tags: ['江北新区', '星火北路', '商务中心', '双塔'],
  description: '南京生物医药谷商务中心的两座塔楼一前一后，像两面迎风卷起的帆。沿广场向里走，弧形裙房环抱着步道和水池。',
  tips: '从「弧面玻璃帆」仰看楼顶，沿着横向线条找出幕墙弯曲的地方。转到「水畔步道」，看看水池两侧的三瓣遮阳篷。',
  views: [
    ['药谷双帆', [32, 51, 96], [0, 15, -1]],
    ['弧面玻璃帆', [10, 13, 38], [-17, 30, 5]],
    ['水畔步道', [3, 5.8, 22], [0, 4.4, 0]],
  ],
  create: () => model(plaza, 0x91a969),
};
