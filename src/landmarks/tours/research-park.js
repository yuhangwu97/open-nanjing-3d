import { inscription } from '../craft.js';
import { garden } from './gardens-kit.js';

const steel = 0xdde8e5, frame = 0x254457, paving = 0xd5cebd;
const tau = 2 * Math.PI;
const panes = [0x2e5064, 0x376077, 0x457491, 0x5288a3, 0x619bb5, 0x75accb, 0x8dbfd5, 0xb6d8e1];

// Tint each wall in a single indexed patch. Broad sky streaks span several
// floors while the neighbouring columns reflect different amounts of light.
function glazing({ surface }, x, z, w, d, bottom, top, tint) {
  const h = top - bottom;
  for (const alongX of [true, false]) {
    const length = alongX ? w : d;
    const bays = Math.ceil(length / 1.5);
    for (const s of [-1, 1]) {
      surface((u, v) => {
        const sky = 1.3 * Math.sin(11 * u - 4 * v + x) + 0.75 * Math.cos(29 * u + z + s);
        const seam = Math.cos(u * bays * Math.PI) * 0.65;
        const tone = Math.round(tint + 2.6 * v + sky + seam);
        return panes[Math.min(panes.length - 1, Math.max(0, tone))];
      }, bays, Math.ceil(h / 1.1), (u, v) => alongX
        ? [x + w * (u - 0.5), bottom + v * h, z + s * d / 2]
        : [x + s * w / 2, bottom + v * h, z + d * (u - 0.5)]);
    }
  }
}

// The two L-shaped wings of 孵鹰大厦 rise from open colonnades. Alternate the
// curtain wall and projecting louvres, leaving a glazed slot at each tower end.
function offices(kit) {
  const { block, line } = kit;
  function curtain(x, z, w, d, bottom, top, tint, slot = 0) {
    const h = top - bottom, y = bottom + h / 2;
    glazing(kit, x, z, w, d, bottom, top, tint);
    // Through-bars must stay inside the corners or their long faces hide the glass.
    for (let i = 1.5; i < w; i += 1.5)
      block(x - w / 2 + i, y, z, 0.085, h, d + 0.14, frame);
    for (let j = 1.5; j < d; j += 1.5)
      block(x, y, z - d / 2 + j, w + 0.14, h, 0.085, frame);
    for (let level = bottom, row = 0; level < top - 0.1; level += 1.1, row++) {
      const inset = level > bottom + 4 && level < top - 4 ? slot : 0;
      const lip = row % 2 ? 0.42 : 0.76;
      block(x - inset / 2, level, z, w + lip - Math.abs(inset), 0.12, d + lip, 0x9cb8c0);
      if (row % 2 === 0)
        block(x, level + 0.17, z, w + 0.1, 0.18, d + 0.1, 0x325365);
    }
    block(x, bottom - 0.1, z, w, 0.19, d, 0x819397);
    block(x, top, z, w + 0.8, 0.34, d + 0.8, steel);
  }

  function wing(x, z, w, d) {
    for (let i = 2; i < w; i += 5)
      for (let j = 2; j < d; j += 5)
        block(x + i - w / 2, 2.32, z + j - d / 2, 0.72, 4.16, 0.72, 0xaebcbc);
    glazing(kit, x, z, w - 6, d - 7, 0.24, 4.4, 0.5);
    for (let j = 1; j < d - 7; j += 2)
      block(x, 2.4, z - (d - 7) / 2 + j, w - 5.8, 4.1, 0.09, frame);
    curtain(x, z, w, d, 4.4, 13.2, 2);
  }

  wing(-23.5, -1, 15, 51);
  wing(-7, -20.5, 18, 12);
  wing(23.5, -8.5, 15, 36);
  wing(18.5, 15.5, 25, 12);
  // The link crosses the rear opening, above the pedestrian route.
  curtain(9, -18, 14, 4.5, 7, 10.3, 3.2);
  for (const z of [-15.28, -20.72]) {
    for (let i = 0; i < 8; i++) {
      const x = 2 + 1.75 * i;
      line([x, i % 2 ? 10.3 : 7, z], [x + 1.75, i % 2 ? 7 : 10.3, z], 0.08, steel);
    }
    block(9, 6.85, z, 14, 0.24, 0.36, 0xdee1d7);
  }
  for (const s of [-1, 1]) {
    const x = s * 23.5, top = s < 0 ? 39.6 : 41.8;
    curtain(x, -9, 15, 24, 13.3, top, 3, s * 3.75);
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
}

// Alternate layers of evergreen shrubs, lighter foliage and low flower spikes.
function border({ block, puff }, x, y, z, w, accent) {
  block(x, y + 0.2, z, w, 0.42, 1.45, 0xe2dbca);
  block(x, y + 0.41, z, w - 0.22, 0.11, 1.25, 0x574c35);
  const n = Math.ceil(w / 0.74);
  for (let i = 0; i < n; i++) {
    const px = x + w * ((i + 0.5) / n - 0.5);
    const h = 0.42 + 0.21 * Math.cos(i * 1.7 + x);
    puff(px, y + 0.57, z - 0.27, 0.63, h, 0.54, i % 2 ? 0x35694c : 0x628845, i);
    puff(px, y + 0.51, z + 0.33, 0.54, 0.34, 0.42, i % 3 ? 0x8ea64a : 0xbdc868, -i);
    puff(px - 0.13, y + 0.85, z + 0.39, 0.24, 0.16, 0.23, accent, i);
    puff(px + 0.14, y + 0.81, z + 0.25, 0.14, 0.21, 0.16, 0xffecd5);
  }
}

function rail({ block }, x, z, w, d) {
  const length = w + d;
  for (const y of [13.74, 14.39])
    block(x, y, z, w || 0.07, 0.065, d || 0.07, 0x78979c);
  const n = Math.ceil(length / 2.25);
  for (let i = 0; i <= n; i++) {
    const t = i / n - 0.5;
    block(x + w * t, 13.88, z + d * t, 0.064, 1.1, 0.064, 0x647f88);
  }
}

function terraces(kit) {
  const { block, tree } = kit;
  for (const [x, z, w, d] of [[-23.5, 14, 13, 18], [18.5, 15.5, 23, 10], [-7, -20.5, 16, 10]]) {
    block(x, 13.39, z, w, 0.21, d, 0x779758);
    block(x, 13.53, z, w, 0.13, 2, 0xcda986);
    block(x, 13.54, z - d / 2 + 1.08, w - 0.8, 0.23, 1.5, 0x537037);
    for (let i = 1; i < w; i += 3)
      tree(x + i - w / 2, z - d / 2 + 1, 2.2 + 0.45 * Math.sin(i), 0x67934c, 13.62);
    const beds = w > 20 ? 3 : 2;
    for (let i = 0; i < beds; i++) {
      const u = x + w * ((i + 0.5) / beds - 0.5), v = z + d / 2 - 0.95;
      border(kit, u, 13.48, v, w / beds - 1.3, i % 2 ? 0xffba57 : 0xf58177);
    }
    rail(kit, x, z + d / 2 + 0.5, w + 1, 0);
    for (const s of [-1, 1]) rail(kit, x + s * (w + 1) / 2, z, 0, d + 1);
  }
  // Set the roof access back from the middle of the two pergolas.
  block(23.5, 13.57, 6.7, 13, 0.41, 4.8, 0x7b9855);
  glazing(kit, 23.5, 5.2, 6.3, 3.4, 13.65, 16.35, 1.6);
  block(23.5, 16.38, 5.2, 6.9, 0.15, 3.95, steel);
  for (let i = -3; i <= 3; i++)
    block(23.5 + i, 15, 6.93, 0.08, 2.65, 0.12, frame);
  for (const s of [-1, 1]) border(kit, 23.5 + s * 4.25, 13.74, 8.1, 4, 0xdba3cf);
  block(23.5, 13.76, 8.7, 3, 0.12, 3.5, 0xc7b69a);
}

// Curved lattice roof shades over the planted terraces.
function pergola({ block, line, ring, surface }, x, z, rx, rz) {
  // A slatted deck, a pair of benches and a pedestal table under each canopy.
  const length = rx * 1.52, depth = Math.min(3.8, rz * 1.14);
  for (let i = 0; i < 12; i++)
    block(x, 13.6, z + depth * ((i + 0.5) / 12 - 0.5), length, 0.12, depth / 12 - 0.02,
      i % 2 ? 0xb47d52 : 0xbe895c);
  for (const s of [-1, 1]) {
    const px = x + s * 1.36;
    for (const dz of [-0.78, 0.78]) block(px, 13.87, z + dz, 0.52, 0.43, 0.13, frame);
    block(px, 14.12, z, 0.68, 0.13, 2.08, 0xe5c591);
    block(px + s * 0.33, 14.35, z, 0.11, 0.54, 2.08, 0xb8794a);
  }
  block(x, 14, z, 0.24, 0.72, 0.24, frame);
  surface(0xf6e5c8, 20, 1, (u, v) => [x + Math.cos(tau * u) * v * 0.68, 14.4, z + Math.sin(tau * u) * v * 0.68]);
  ring(x, 14.35, z, 0.66, 0.66, 0.05, 0xc6af8f, 20);
  ring(x, 16.4, z, rx, rz, 0.12, steel);
  for (let i = -8; i <= 8; i++) {
    const dx = rx * i / 9, dz = rz * Math.sqrt(1 - (i / 9) ** 2);
    line([x + dx, 16.4, z - dz], [x + dx, 16.4, z + dz], 0.055, steel);
  }
  for (let i = -2; i <= 2; i++) {
    const dz = rz * i / 4, dx = rx * Math.sqrt(1 - (i / 4) ** 2);
    line([x - dx, 16.34, z + dz], [x + dx, 16.34, z + dz], 0.045, steel);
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
  surface((u, v) => {
    const reflection = 3.1 + 1.15 * Math.sin(tau * 4 * u) + Math.cos(tau * 13 * u);
    return panes[Math.round(reflection + 1.6 * v)];
  }, 96, 5,
    (u, v) => contour(u, 6.7 + 3.4 * v, 0.96));
  for (const y of [6.7, 10.1]) {
    surface(steel, 96, 1, (u, v) => contour(u, y + 0.66 * (v - 0.5)));
    surface(0xc9a366, 96, 1, (u, v) => contour(u, y + 0.08 * v, 1.006));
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

// Recessed double doors sit behind the pilotis. The entrance slab extends
// beyond them to anchor the suspended glass canopy and broad stone steps.
function entrance({ block, line }, x, z) {
  block(x, 1.25, z + 1.75, 9.4, 0.54, 3.5, 0xb4bcb4);
  for (let i = 0; i < 3; i++)
    block(x, 1.05 + i * 0.056, z + 4.55 - 0.42 * i, 9.3, 0.15 + 0.11 * i, 0.44, paving);
  block(x, 2.92, z + 0.09, 8, 2.8, 0.2, 0x38536a);
  for (let i = -3; i <= 3; i++) {
    const glass = Math.abs(i) <= 1 ? 0x6c9daa : 0x507a8b;
    block(x + i * 1.14, 2.71, z + 0.23, 1.06, 2.32, 0.09, glass);
  }
  for (const s of [-1, 1]) {
    block(x + s * 0.15, 2.68, z + 0.34, 0.05, 0.74, 0.1, 0xe4dfc4);
    const dx = x + s * 4.9;
    block(dx, 1.28, z + 2.34, 0.36, 0.59, 4.6, steel);
    line([dx, 2.3, z + 0.6], [dx, 2.3, z + 3.3], 0.055, frame);
    line([dx, 2.3, z + 3.3], [dx, 1.88, z + 4.64], 0.055, frame);
    for (const dz of [0.6, 3.3]) block(dx, 1.9, z + dz, 0.09, 0.81, 0.09, frame);
    line([dx, 6.38, z + 3.56], [dx, 4.15, z + 5.65], 0.06, steel);
  }
  block(x, 4.08, z + 2.86, 11.2, 0.12, 5.72, 0x74a5b3);
  for (let i = -4; i <= 4; i++)
    block(x + i * 1.35, 4.15, z + 2.89, 0.11, 0.21, 5.78, steel);
  block(x, 4.08, z + 5.79, 11.36, 0.24, 0.18, steel);
}

function gateway(kit) {
  const { block, group } = kit;
  entrance(kit, -23.5, 21);
  entrance(kit, 18.5, 18);
  // Stone plinth and a narrow brass cap on the sign facing the approach.
  block(-17, 0.74, 30.7, 23.4, 1.02, 2.23, 0xafa999);
  block(-17, 2.27, 30.7, 22, 2.72, 1.5, 0x324d5d);
  block(-17, 3.67, 30.7, 22.3, 0.13, 1.7, 0xceb678);
  block(-17, 1.37, 31.47, 21.9, 0.07, 0.1, 0xb09c6a);
  group.add(inscription('南京江北新区产业技术研创园', 21.5, 2.1, -17, 2.47, 31.5, '#fff5d3'));
  for (const x of [-25.1, -17, -8.9]) border(kit, x, 0.25, 32.7, 7.3, 0xe6997c);
  // Square-jointed approach, with two dark stone inlays continuing to the court.
  for (let z = 17; z < 31.5; z += 1.45)
    block(0, 1.015, z, 68, 0.018, 0.035, 0xa59e8e);
  for (let x = -32; x <= 32; x += 2)
    block(x, 1.016, 24.45, 0.035, 0.018, 14, 0xada897);
  for (const s of [-1, 1]) {
    block(s * 5, 1.03, 24, 0.24, 0.03, 15, 0x778789);
    block(s * 5, 0.9, 35.7, 0.24, 0.03, 8.4, 0x778789);
    for (const z of [18.5, 24.5, 29.5, 36]) {
      const x = s * 5.7;
      block(x, 1.39, z, 0.24, 1.02, 0.24, frame);
      block(x, 2.08, z, 0.21, 0.39, 0.21, 0xffe2ac);
      block(x, 2.3, z, 0.26, 0.07, 0.26, frame);
    }
  }
}

function plaza(kit) {
  const { block, surface, tree } = kit;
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
      const seat = x - s * 2.74;
      for (const dz of [-1.2, 1.2]) block(seat, 0.63, z + dz, 0.77, 0.44, 0.22, frame);
      for (let i = -1; i <= 1; i++)
        block(seat + i * 0.26, 0.9, z, 0.22, 0.14, 3.2, 0xab6a47);
      if (s > 0 || j < 1) border(kit, x, 0.45, z + 1.45, 3.5, 0xffc768);
    }
  }
  for (const offset of [-4, 0, 4]) {
    const width = offset === 0 ? 5 : 1.5;
    const strip = (u, v) => [2.3 * Math.cos(5 * u) + offset + width * (v - 0.5), 0.31, 30 * u - 15];
    surface(offset === 0 ? paving : 0xb1b699, 42, 1, strip);
    for (let i = 0; i <= 20; i++) {
      const [x, y, z] = strip(i / 20, 0.5);
      block(x, y + 0.01, z, width, 0.016, 0.04, 0x9e9f8e);
      if (offset && i % 4 === 2) {
        block(x, 0.68, z, 0.19, 0.75, 0.19, frame);
        block(x, 1.16, z, 0.14, 0.29, 0.14, 0xffefbd);
      }
    }
  }
  block(0, 0.56, 35.7, 13, 0.66, 8.4, paving);
  for (let i = 0; i < 8; i++) {
    tree(10 + i * 3.7, 34, 3.3, 0x738d43);
    block(11 + i * 3.7, 0.56, 33.8, 3.1, 0.65, 2.6, 0x608643);
  }
  gateway(kit);
}

export const researchPark = {
  id: 'research_park', name: '江北研创园', district: '浦口区', icon: '🏙️', height: 43.5,
  badge: '孵鹰大厦 · 空中花园', visit: '入园以园方规定为准',
  aliases: ['江北研创园', '研创园', '南京江北新区产业技术研创园', '南京江北新区研创园', '江北新区研创园', '孵鹰大厦', '研创园孵鹰大厦', '江北新区研创园孵鹰大厦', '团结路99号'],
  tags: ['江北新区', '科创园区', '孵鹰大厦', '屋顶花园', '空中连桥', '下沉庭院', '全景会议室', '园区入口'],
  description: '团结路上的孵鹰大厦是江北研创园的启动项目。沿下沉庭院望去，两组 L 形楼宇围合出一片绿意，曲线勾勒的全景会议室悬在步道上方。',
  tips: '从「园区入口」的花池望向庭院，找找悬在半空的全景会议室。切到「屋顶花园」，俯看椭圆格栅下的木平台和两侧花境。',
  views: [
    ['研创园全景', [37, 57, 103], [0, 15, 0]],
    ['全景会议室', [0, 7.2, 23], [-7.8, 7.4, 6]],
    ['屋顶花园', [33, 23.5, 32], [18, 14.25, 15.4]],
    ['园区入口', [-14.8, 7.8, 56.8], [-13.2, 5, 22]],
  ],
  create() {
    return garden(kit => {
      plaza(kit);
      offices(kit);
      terraces(kit);
      meetingRoom(kit);
      pergola(kit, -23.5, 15, 4.3, 5.8);
      pergola(kit, 13, 16.4, 5.4, 3.2);
      pergola(kit, 25, 16.4, 3.7, 3.2);
    }, 0x8fae68);
  },
};
