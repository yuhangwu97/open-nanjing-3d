import { inscription } from '../craft.js';
import { garden } from './gardens-kit.js';

const steel = 0xdde8e5, frame = 0x254457, paving = 0xd5cebd;
const tau = 2 * Math.PI;

// The two L-shaped wings of 孵鹰大厦 rise from open colonnades. Alternate the
// curtain wall and projecting louvres, leaving a glazed slot at each tower end.
function offices({ block, puff, tree }) {
  function curtain(x, z, w, d, bottom, top, glass, slot = 0) {
    const h = top - bottom, y = bottom + h / 2;
    block(x, y, z, w, h, d, glass);
    // Through-bars must stay inside the corners or their long faces hide the glass.
    for (let i = 1.5; i < w; i += 1.5)
      block(x - w / 2 + i, y, z, 0.085, h, d + 0.14, frame);
    for (let j = 1.5; j < d; j += 1.5)
      block(x, y, z - d / 2 + j, w + 0.14, h, 0.085, frame);
    for (let level = bottom; level < top - 0.1; level += 1.1) {
      const inset = level > bottom + 4 && level < top - 4 ? slot : 0;
      block(x - inset / 2, level, z, w + 0.69 - Math.abs(inset), 0.13, d + 0.76, 0x9cb8c0);
    }
    block(x, top, z, w + 0.8, 0.34, d + 0.8, steel);
  }

  function wing(x, z, w, d) {
    for (let i = 2; i < w; i += 5)
      for (let j = 2; j < d; j += 5)
        block(x + i - w / 2, 2.32, z + j - d / 2, 0.72, 4.16, 0.72, 0xaebcbc);
    block(x, 2.37, z, w - 6, 4.26, d - 7, frame);
    curtain(x, z, w, d, 4.4, 13.2, 0x6098b6);
  }

  wing(-23.5, -1, 15, 51);
  wing(-7, -20.5, 18, 12);
  wing(23.5, -8.5, 15, 36);
  wing(18.5, 15.5, 25, 12);
  // The link crosses the rear opening, above the pedestrian route.
  curtain(9, -18, 14, 4.5, 7, 10.3, 0x6096a6);
  for (const s of [-1, 1]) {
    const x = s * 23.5, top = s < 0 ? 39.6 : 41.8;
    curtain(x, -9, 15, 24, 13.3, top, 0x73adcf, s * 3.75);
    block(x, top + 0.38, -9, 14.8, 0.56, 24, 0x3887ab);
    block(x, top + 0.72, -9, 14.9, 0.15, 24.1, steel);
    block(x, top + 1.1, -12, 6, 0.87, 10, 0x718995);
    for (let j = -16; j <= -8; j++)
      block(x, top + 1.59, j, 5.8, 0.12, 0.41, steel);
    // Projecting window bays on the long elevations facing the courtyard.
    const face = x - s * 7.9;
    block(face, 23.1, -12, 1.3, 10.6, 13, steel);
    block(face - s * 0.72, 23.1, -12, 0.22, 9.6, 12, frame);
    for (let i = 0; i < 12; i++)
      block(face - s * 0.9, 23.1, -17.5 + i, 0.22, 9.7, 0.21, 0xbacecc);
  }
  for (const [x, z, w, d] of [[-23.5, 14, 13, 18], [18.5, 15.5, 23, 10], [-7, -20.5, 16, 10]]) {
    block(x, 13.39, z, w, 0.21, d, 0x779758);
    block(x, 13.53, z, w, 0.13, 2, 0xc7ab89);
    for (let i = 1; i < w; i += 3)
      tree(x + i - w / 2, z - d / 2 + 1, 1.9, 0x67934c, 13.5);
    // Short raised beds, with a seat on the side facing the shade.
    for (let i = 3; i < w - 1; i += 6.5) {
      const u = x + i - w / 2, v = z + d / 2 - 1.2;
      block(u, 13.7, v, 4.6, 0.46, 1.45, 0xe2dbca);
      block(u, 13.92, v - 0.84, 3.7, 0.14, 0.52, 0xab7245);
      for (let j = -2; j <= 2; j++) {
        const h = 0.52 + 0.25 * Math.cos(i + j * 2);
        puff(u + j * 0.8, 14.08, v, 0.72, h, 0.74, [0x568343, 0xa7ba58, 0x447350][Math.abs(j)], j);
      }
    }
  }
}

// Curved lattice roof shades over the planted terraces.
function pergola({ line, ring }, x, z, rx, rz) {
  ring(x, 16.4, z, rx, rz, 0.12, steel);
  for (let i = -8; i <= 8; i++) {
    const dx = rx * i / 9, dz = rz * Math.sqrt(1 - (i / 9) ** 2);
    line([x + dx, 16.4, z - dz], [x + dx, 16.4, z + dz], 0.055, steel);
  }
  for (const s of [-1, 1]) {
    const dz = s * rz * 0.6;
    line([x - rx * 0.8, 16.31, z + dz], [x + rx * 0.8, 16.31, z + dz], 0.1, steel);
    for (const dx of [-rx * 0.65, rx * 0.65])
      line([x + dx, 13.45, z + dz], [x + dx, 16.4, z + dz], 0.105, steel);
  }
}

// The panoramic meeting room has an irregular, continuous outline. Sample it
// for the glazing, the white skin and the branching ribs so their edges meet.
function meetingRoom({ block, line, surface }) {
  function contour(u, y, scale = 1) {
    const a = tau * u, r = scale * (1 + 0.17 * Math.cos(3 * a + 0.55) + 0.08 * Math.sin(5 * a));
    return [-9 + 6.7 * r * Math.cos(a), y, 7 + 4.5 * r * Math.sin(a)];
  }
  block(-15, 8.4, 7, 6, 3.6, 3.2, frame);
  for (const dx of [-2, 2]) {
    block(-9 + dx, 3.55, 7, 0.7, 6.6, 0.7, 0x7a8a8c);
    line([-9 + dx, 4.3, 7], [-9 + dx * 1.9, 6.5, 7], 0.28, 0x7a8a8c);
  }
  surface((u, v) => v < 0.5 ? 0x2d6087 : 0x7dbbda, 96, 2,
    (u, v) => contour(u, 6.7 + 3.4 * v, 0.96));
  for (const y of [6.7, 10.1]) {
    surface(steel, 96, 1, (u, v) => contour(u, y + 0.66 * (v - 0.5)));
    surface(y > 8 ? 0x9dafb6 : 0x70848c, 96, 1, (u, v) => contour(u, y + (y > 8 ? 0.33 : -0.33), v));
    surface(steel, 96, 1, (u, v) => contour(u, y + (y > 8 ? -0.33 : 0.33), 0.95 + 0.05 * v));
  }
  for (let i = 0; i < 12; i++) {
    for (const s of [-1, 1])
      surface(steel, 6, 8, (u, v) => {
        const width = 0.048 + 0.07 * (2 * v - 1) ** 4;
        return contour((i + s * v / 2 + (2 * u - 1) * width) / 12, 6.95 + 2.9 * v);
      });
    for (let j = 0; j < 4; j++) {
      const u = (i + j / 4) / 12;
      line(contour(u, 6.9, 0.96), contour(u, 10, 0.96), 0.045, frame);
    }
  }
}

function plaza({ block, surface, tree, group }) {
  // A lowered central court, with two runs of steps and a winding paved spine.
  for (const s of [-1, 1]) {
    block(s * 25, 0.62, 0, 22, 0.78, 63, paving);
    block(0, 0.61, s * 24, 28, 0.76, 15, paving);
    for (let j = 0; j < 3; j++)
      block(0, 0.35 + j * 0.12, s * (15.25 + j * 0.5), 28, 0.2 + j * 0.24, 0.51, 0xc2c1b4);
    for (let j = -5; j <= 5; j++) {
      const tint = [0x427353, 0x64904b, 0x90ab54][(j + 5) % 3];
      tree(s * 37, j * 6.6, 4.2 + Math.cos(j * 3), tint);
      if (s === 1) tree(j * 6, -35, 4.8, tint);
    }
    for (let j = -2; j <= 2; j++) {
      const x = s * 10, z = j * 5.8;
      block(x, 0.36, z, 6, 0.2, 4.6, 0x61894d);
      if (j <= (s > 0 ? 1 : 0)) tree(x, z, 4.1 + 0.54 * j, 0x74993a, 0.45);
      block(x - s * 2.7, 0.67, z, 0.77, 0.44, 3.2, 0xa16543);
    }
  }
  for (const offset of [-4, 0, 4]) {
    const width = offset === 0 ? 5 : 1.5;
    surface(offset === 0 ? paving : 0xb1b699, 42, 1, (u, v) =>
      [2.3 * Math.cos(5 * u) + offset + width * (v - 0.5), 0.31, 30 * u - 15]);
  }
  block(0, 0.56, 35.7, 13, 0.66, 8.4, paving);
  for (let i = 0; i < 8; i++) {
    tree(10 + i * 3.7, 34, 3.3, 0x738d43);
    block(11 + i * 3.7, 0.56, 33.8, 3.1, 0.65, 2.6, 0x608643);
  }
  block(-19, 1.8, 30.7, 22, 2.8, 1.5, frame);
  block(-19, 3.24, 30.7, 22.3, 0.18, 1.7, steel);
  group.add(inscription('南京江北新区产业技术研创园', 21.5, 2.1, -19, 2.12, 31.48, '#fff5d3'));
}

export const researchPark = {
  id: 'research_park', name: '江北研创园', district: '浦口区', icon: '🏙️', height: 43.5,
  badge: '孵鹰大厦 · 空中花园', visit: '入园以园方规定为准',
  aliases: ['江北研创园', '研创园', '南京江北新区产业技术研创园', '南京江北新区研创园', '江北新区研创园', '孵鹰大厦'],
  tags: ['江北新区', '科创园区', '孵鹰大厦', '屋顶花园', '空中连桥', '下沉庭院'],
  description: '团结路上的孵鹰大厦是江北研创园的启动项目。沿下沉庭院望去，两组 L 形楼宇围合出一片绿意，曲线勾勒的全景会议室悬在步道上方。',
  tips: '切到「全景会议室」，找找玻璃外侧的白色分叉支架。再从「屋顶花园」俯看，椭圆花架和弯曲的步道遥相呼应。',
  views: [
    ['研创园全景', [37, 57, 103], [0, 15, 0]],
    ['全景会议室', [0, 7.2, 23], [-7.8, 7.4, 6]],
    ['屋顶花园', [34, 26, 35], [15, 13, 14]],
  ],
  create() {
    return garden(kit => {
      plaza(kit);
      offices(kit);
      meetingRoom(kit);
      pergola(kit, -23.5, 15, 4.3, 5.8);
      pergola(kit, 13, 16.4, 5.4, 3.2);
      pergola(kit, 25, 16.4, 3.7, 3.2);
    }, 0x8fae68);
  },
};
