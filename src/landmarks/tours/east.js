import { Group, Mesh, MeshStandardMaterial, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { craft } from '../craft.js';
import { plaque } from '../details.js';

const tau = 2 * Math.PI;
const pine = 0x315f4a, jade = 0x468478, stone = 0xd7c8ac, tile = 0x404c52, wood = 0x933f2d;
const white = 0xf6efdb, glass = 0x293f48;
function solid(parent, geometry, color, x, y, z) {
  const part = new Mesh(geometry, new MeshStandardMaterial({ color, roughness: 0.76 }));
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function grove({ block, puff }, x, z, h, color = pine, floor = 0.2) {
  block(x, floor + h * 0.32, z, 0.52, h * 0.64, 0.52, 0x615342);
  for (let i = 0; i < 3; i++) {
    const r = h * (0.32 - i * 0.065);
    puff(x, floor + h * (0.5 + 0.18 * i), z, r, h * 0.21, r, color, i + x);
  }
}

// A strip of adjacent tangent blocks, measured clockwise from the front.
function arc({ block }, cx, cz, y, r, h, d, color, sweep, count) {
  const step = sweep / count;
  for (let i = 0; i < count; i++) {
    const a = (i + 0.5) * step - sweep / 2;
    block(cx + r * Math.sin(a), y, cz + r * Math.cos(a),
      (2 * Math.abs(r) + d) * Math.tan(step / 2), h, d, color, a);
  }
}

function linggu() {
  const root = new Group();
  craft(root, kit => {
    const { block, puff, line } = kit;
    block(0, -0.24, 0, 79, 0.88, 79, 0x729454);
    block(0, 0.26, 8, 10, 0.18, 63, 0xc4b697);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 11; j++) {
        grove(kit, side * (28 + 5 * Math.cos(j)), 6.7 * j - 34, 7 + (j % 5), j % 3 ? pine : 0x759842);
        if (j < 5) grove(kit, side * 16, j * 6 - 34, 10 + (j % 4));
      }
    }
    for (let i = 0; i < 14; i++) {
      grove(kit, -33 + i * 5.1, -35 + Math.sin(i), 8 + i % 6, i % 4 ? pine : jade);
      for (const s of [-1, 1]) {
        const x = s * (23 + 7 * Math.cos(i));
        puff(x, 0.94, -31 + i * 5, 2.7, 1.5, 3.6, i % 2 ? 0x4b7a3a : 0x83a43b);
      }
    }
    // Nine octagonal galleries. The balcony rails and upturned corners share the craft batch.
    const tx = 0, tz = -20;
    for (let i = 0; i < 3; i++) arc(kit, tx, tz, 0.55 + i * 0.6, 5, 0.65, 9 - i, stone, tau, 8);
    for (let tier = 0; tier < 9; tier++) {
      const floor = 2 + tier * 4.2, r = 6.4 - tier * 0.34;
      block(tx, floor + 1.8, tz, r * 1.12, 3.8, r * 1.12, 0x928878);
      arc(kit, tx, tz, floor + 1.8, 0.69 * r, 3.8, 0.48, 0xd1c2a8, tau, 8);
      arc(kit, tx, tz, floor + 0.16, 0.85 * r, 0.32, r * 0.45, white, tau, 8);
      arc(kit, tx, tz, floor + 1.09, r, 0.16, 0.17, stone, tau, 8);
      for (let k = 0; k < 8; k++) {
        const a = k * tau / 8;
        const point = (angle, dist, y) => [Math.sin(angle) * dist, floor + y, tz + Math.cos(angle) * dist];
        block(...point(a + tau / 16, 0.7 * r + 0.26, 1.68), 1.2, 2.7, 0.2, glass, a + tau / 16);
        block(...point(a, r, 1.9), 0.33, 3.7, 0.33, stone, a);
        for (let j = 0; j < 4; j++) {
          const t = a + j * tau / 32;
          block(...point(t, r / Math.cos(t - a - tau / 16), 0.61), 0.13, 0.96, 0.13, white);
        }
        line(point(a, r * 0.66, 4.5), point(a, r * 1.28, 4.02), 0.13, tile);
        puff(...point(a, r * 1.27, 4.05), 0.17, 0.28, 0.17, 0xc4a367);
      }
      for (let j = 0; j < 4; j++)
        arc(kit, tx, tz, floor + 3.54 + j * 0.23, r * (1.07 - 0.114 * j), 0.31, r * 0.18, jade, tau, 8);
    }
    for (let i = 0; i < 6; i++) arc(kit, tx, tz, 40 + 0.43 * i, 2.73 - i * 0.45, 0.53, 1.0, jade, tau, 8);
    block(0, 43.45, tz, 0.38, 3.4, 0.38, 0x996731);
    puff(0, 44.8, tz, 0.52, 0.75, 0.52, 0xdca351);

    // Brick hall, recessed gate vaults and two layers of eaves.
    block(0, 0.62, 13, 42, 0.84, 21, stone);
    block(0, 5.3, 13, 37, 8.6, 15, 0x928c7b);
    for (const x of [-14, -7, 0, 7, 14]) {
      block(x, 3.09, 20.57, 4.45, 4.15, 0.19, 0x273135);
      for (let i = 0; i < 17; i++) {
        const a = Math.PI * i / 16;
        const v = Math.cos(a), u = Math.sin(a);
        line([x, 5, 20.57], [x + 2.17 * v, 5 + 2.17 * u, 20.57], 0.23, 0x273135);
        line([x + 2.33 * v, 5 + 2.33 * u, 20.8], [x + 2.74 * v, 5 + 2.74 * u, 20.8], 0.2, stone);
      }
      for (const s of [-1, 1]) block(x + 2.52 * s, 3.02, 20.7, 0.55, 4, 0.53, stone);
    }
    block(0, 10.2, 13, 32, 3, 11, 0xada490);
    for (let i = 0; i < 6; i++) {
      block(0, 9.12 + i * 0.25, 13, 41 - i, 0.34, 18 - 1.4 * i, tile);
      block(0, 11.45 + i * 0.5, 13, 36 - i * 2, 0.6, 15 - i * 2.6, tile);
    }
    block(0, 14.6, 13, 27, 0.87, 0.87, tile);
    for (let i = 0; i < 4; i++) block(0, 0.42 + i * 0.18, 26 - i * 0.77, 12, 0.28, 0.87, stone);
  });
  root.add(plaque('无梁殿', 5.1, 1.38, 0, 8.31, 20.94));
  return root;
}

function observatory() {
  const root = new Group();
  const bronze = 0x5a775e;
  craft(root, kit => {
    const { block, line, puff, ring } = kit;
    block(0, -11, 0, 75, 22.8, 54, 0x958775);
    block(0, 0.55, 0, 76, 0.7, 55, 0xdfd1b9);
    for (const x of [-28, 28]) grove(kit, x, 17, 10, pine, 0.9);
    for (let i = 0; i < 6; i++) block(2, 1 + i * 0.27, 11 - i * 1.03, 14, 0.37, 1.16, stone);
    block(2, 1.65, -8, 31, 1.6, 27, stone);
    for (const [x, z, r] of [[-23, -7, 8.3], [2, -8, 12], [26, -8, 7.2]]) {
      const y = r * 1.37;
      solid(root, new CylinderGeometry(r, r * 1.03, y, 36), 0xe7dacc, x, y / 2 + 1, z);
      solid(root, new SphereGeometry(r, 44, 20, 0, tau, 0, Math.PI / 2), 0xf1f3f6, x, y + 1, z);
      ring(x, y + 1, z, r, r, 0.39, tile, 40);
      ring(x, y - 0.2, z, r + 0.35, r + 0.35, 0.3, white, 40);
      for (let i = 0; i < 20; i++) {
        const a = i * tau / 20;
        block(x + r * Math.sin(a), y * 0.62, z + r * Math.cos(a), 1.32, r * 0.33, 0.58, glass, a);
      }
      // Zenith slit, including its two raised runners.
      const point = (a, offset) => [x + offset, 1 + y + Math.sin(a) * r, z + Math.cos(a) * r];
      for (let i = 0; i < 18; i++) {
        for (const dx of [-1, 0, 1]) line(point(i * 0.115, dx), point((i + 1) * 0.115, dx),
          dx === 0 ? 0.88 : 0.27, dx === 0 ? tile : 0xc2c9cb);
      }
    }
    const gx = -13, gz = 16;
    block(gx, 1.6, gz, 15, 1.4, 13, 0xb2a590);
    for (const d of [-1, 1]) for (const s of [-1, 1]) {
      block(gx + d * 4, 5.4, gz + s * 4, 0.77, 6.4, 0.77, bronze);
      puff(gx + d * 4, 8.66, gz + s * 4, 0.8, 0.95, 0.8, 0x987932);
    }
    line([gx, 4.8, gz - 4.6], [gx, 13, gz + 4.6], 0.31, 0x97743a);
    for (const [radius, pitch, yaw] of [[6.4, Math.PI/2, 0], [5.5, 0, 0], [5.2, 0, Math.PI/2], [4.7, 0.73, 0], [4.1, -0.86, 0]]) {
      const ringMesh = solid(root, new TorusGeometry(radius, 0.27, 6, 48), bronze, gx, 8.8, gz);
      ringMesh.rotation.set(pitch, yaw, 0);
    }
  });
  return root;
}

function musicStage() {
  const root = new Group();
  craft(root, kit => {
    const { block, line, puff } = kit;
    block(0, -0.3, 0, 79, 1, 79, 0x90ab60);
    // Six radial wedges, split by a walk into the twelve pieces of lawn.
    const origin = -9;
    for (let i = 0; i < 24; i++) {
      const radius = 14 + i;
      arc(kit, 0, origin, 0.18 + i * 0.099, radius, 0.29 + i * 0.198, 1.04,
        i === 11 || i > 21 ? stone : i % 2 ? 0x8aae54 : 0x91b757, Math.PI, 48);
    }
    for (let i = -3; i <= 3; i++) {
      const a = i * Math.PI / 6;
      for (let j = 0; j < 24; j++) {
        const r = 14 + j;
        block(Math.sin(a) * r, 0.42 + j * 0.198, origin + Math.cos(a) * r, 1.15, 0.25, 1.04, stone, a);
      }
    }
    for (let i = 0; i < 3; i++) arc(kit, 0, origin, 0.55 + 0.36 * i, 4.7, 0.76 + i * 0.36, 8.6 - i * 1.18, white, Math.PI, 32);
    arc(kit, 0, origin, 0.3, 11.1, 0.12, 4.1, 0x419c9b, Math.PI, 52);
    block(0, 1, -12.5, 21, 2, 7, stone);
    arc(kit, 0, -7, 6.04, -10, 11.75, 1.45, 0xe8d8bd, 2.36, 28);
    for (const y of [2.15, 10.7, 11.8]) arc(kit, 0, -7, y, -10, 0.45, 2.4, 0xbfaa87, 2.36, 28);
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.19;
      block(9.2 * Math.sin(a), 6.5, -7 - 9.2 * Math.cos(a), 0.4, 8.9, 0.45, white, -a);
    }
    for (let i = 0; i < 23; i++) {
      const a = (i / 22 - 0.5) * Math.PI;
      for (const r of [34, 37]) block(r * Math.sin(a), 8.1, origin + r * Math.cos(a), 0.6, 6.8, 0.6, white);
      block(35.5 * Math.sin(a), 11.52, origin + 35.5 * Math.cos(a), 0.56, 0.42, 6, wood, a);
      puff(35.5 * Math.sin(a), 11.9, origin + 35.5 * Math.cos(a), 4, 0.86, 2.6, jade, a);
      puff(34 * Math.sin(a), 11.15, origin + 34 * Math.cos(a), 1.7, 0.93, 1.1, 0xb394c2, a);
    }
    for (const r of [34, 37]) arc(kit, 0, origin, 11.3, r, 0.44, 0.45, tile, Math.PI, 44);
    for (let i = 0; i < 26; i++) grove(kit, -34 + (i * 19) % 69, -24 - (i % 3) * 5, 9 + i % 6, i % 4 ? pine : jade);
    for (let i = 0; i < 15; i++) {
      const x = 8 * Math.cos(i * 1.6), y = 3 + i * 0.47, z = 3 + i % 7;
      puff(x, y, z, 0.18, 0.18, 0.44, white);
      puff(x, y + 0.12, z + 0.32, 0.15, 0.15, 0.18, white);
      puff(x, y + 0.1, z + 0.49, 0.055, 0.046, 0.1, 0xd88e43);
      for (const s of [-1, 1]) {
        const bend = y + 0.19 + 0.2 * Math.sin(i);
        line([x, y, z], [x + s * 0.4, bend, z], 0.106, white);
        line([x + s * 0.4, bend, z], [x + s * 0.92, y + 0.41 * Math.sin(i), z - 0.21], 0.078, white);
      }
    }
  });
  return root;
}

function pipa() {
  const root = new Group();
  craft(root, kit => {
    const { block, puff, line } = kit;
    block(0, -0.15, 0, 79, 0.7, 79, 0x638e52);
    // Two basins separated by a tree-lined embankment.
    for (const [x, z, width, depth] of [[-17, 4, 16, 26], [17, -1, 16, 30]]) {
      solid(root, new CylinderGeometry(1, 1, 0.2, 44), 0x44999a, x, 0.33, z).scale.set(width, 1, depth);
      for (let i = 0; i < 40; i++) {
        const a = i * tau / 40;
        const u = x + (width - 1.1) * Math.sin(a), v = z + (depth - 1) * Math.cos(a);
        puff(u, 0.64, v, 2.5, 0.6 + 0.4 * Math.sin(i), 1.7, i % 3 ? 0x7eab56 : 0xada27e, a);
        if (v < 0) continue;
        for (let j = 0; j < 5; j++) {
          const lx = x + (u - x) * (0.67 + 0.042 * j);
          const lz = z + (v - z) * (0.8 + 0.08 * Math.cos(j + i));
          puff(lx, 0.5, lz, 0.74, 0.08, 0.68, 0x67aa69);
          if ((j + i) % 4 === 1) puff(lx, 0.8, lz, 0.34, 0.47, 0.34, 0xffb0bf);
        }
      }
    }
    block(0, 0.39, 1, 3.35, 0.34, 76, stone);
    for (let i = -5; i <= 5; i++) {
      grove(kit, i % 2 ? 3 : -3, 5 * i, 10 + (i + 6) % 4, i % 3 ? 0xb65926 : 0xec9339);
      for (const x of [-36, 36]) grove(kit, x, i * 6, 10 + i % 3, i % 4 ? pine : 0x8e9f4e);
    }
    block(0, 5.1, -32, 79, 10, 8, 0x827e71);
    for (let i = 0; i < 11; i++) {
      for (let j = 0; j < 27; j++) {
        block(j * 2.9 - 38 + 1.4 * (i % 2), 0.55 + i * 0.9, -28, 2.85, 0.84, 0.26,
          [0x868679, 0x878778, 0x797b70, 0x919186][(j * 3 + i * 11) % 4]);
      }
    }
    for (const z of [-35, -28]) {
      block(0, 10.7, z, 79, 1.3, 1.2, 0x777672);
      for (let x = -38; x <= 38; x += 3.8) block(x, 11.8, z, 2.2, 1.1, 1.2, 0xa29b8d);
    }
    // Water lilies near the end of the viewing pier.
    for (let i = 0; i < 43; i++) {
      const x = -15 + Math.sin(i * 1.4) * 7, z = 8 + Math.cos(i * 0.88) * 8;
      puff(x, 0.51, z, 0.95, 0.083, 0.85, i % 3 ? 0x689343 : 0x8db869);
      if (i % 4 === 2) {
        for (let j = 0; j < 6; j++)
          puff(x + 0.25 * Math.sin(j), 0.87, z + 0.25 * Math.cos(j), 0.2, 0.38, 0.2, 0xe890ab);
        puff(x, 1.1, z, 0.26, 0.15, 0.26, 0xfbe490);
      }
    }
    // Low timber viewing pier above the lotus bed.
    for (let i = 0; i < 18; i++) block(-16, 1.07, 20 + i, 5.9, 0.3, 0.95, 0xab7e53);
    for (const x of [-18.7, -13.3]) {
      for (let z = 20; z <= 37; z += 3.4) block(x, 1.8, z, 0.24, 3.1, 0.24, wood);
      line([x, 3.3, 19.9], [x, 3.3, 37], 0.15, wood);
    }
  });
  return root;
}

function weaving() {
  const root = new Group();
  craft(root, kit => {
    const { block, puff, bays, line } = kit;
    block(0, -0.2, 0, 78, 0.8, 78, stone);
    const roof = (x, z, y, w, d) => {
      for (let i = 0; i < 8; i++)
        block(x, y + i * 0.46, z, w - i * 1.22, 0.51, d * (1 - i / 8), tile);
      for (const s of [-1, 1]) {
        line([x + s * (w / 2 - 4.6), y + 3.5, z], [x + s * w / 2, y + 0.6, z + d / 2], 0.23, 0x232f36);
      }
    };
    // Enclosed courtyard with raised gardens above the flanking galleries.
    for (const s of [-1, 1]) {
      const x = 27 * s;
      block(x, 4.4, -1, 21, 8.5, 60, white);
      block(x, 8.7, -1, 22, 0.6, 61, tile);
      block(x, 9.2, -1, 20, 0.6, 58, 0x809c5b);
      for (let i = 0; i < 11; i++) {
        block(x - s * 10.6, 4.7, -25 + i * 5, 0.25, 4.4, 3.9, glass);
        block(x - s * 10.9, 4.7, -27.5 + i * 5, 0.38, 6.2, 0.5, wood);
      }
      for (let i = 0; i < 9; i++) grove(kit, x + 5 * Math.sin(i), 4 * i - 17, 5 + i % 4, i % 2 ? pine : jade, 9.45);
      block(x, 11.6, -22, 11, 4.5, 9, wood);
      bays(x, 10, -17.4, 11.4, 4.1, 4);
      roof(x, -22, 14.2, 15, 13);
      block(x, 4.8, 29.15, 19, 3.6, 0.3, glass);
      for (let j = -4; j <= 4; j++) block(x + j * 2.1, 4.8, 29.5, 0.24, 3.8, 0.32, stone);
      for (let i = 0; i < 4; i++) {
        const px = s * (10 + i * 1.4);
        puff(px, 1.71, 12 + i, 2.2, 2.35, 2.2, 0x628747);
      }
    }
    block(0, 6, -26, 35, 12, 12, white);
    block(0, 1.2, -14, 29, 2, 16, 0xa59681);
    block(0, 6, -19, 24, 8, 2, wood);
    bays(0, 2.2, -17.8, 21, 7.8, 8);
    for (const x of [-12, -8, 8, 12]) {
      block(x, 6.5, -8, 0.8, 8.9, 0.8, wood);
      block(x, 2.5, -8, 1.25, 1.1, 1.25, stone);
      block(x, 10.3, -8, 2.6, 0.68, 1.6, 0xd1a057);
    }
    block(0, 11, -8, 26, 1.22, 1.1, wood);
    roof(0, -14, 11.7, 32, 18);
    for (let i = 0; i < 5; i++) block(0, 0.49 + i * 0.37, -2 - i, 15, 0.48, 1.1, stone);
    block(0, 0.26, 23, 26, 0.18, 14, 0x609893);
    block(0, 0.54, 23, 6.2, 0.44, 15, 0xe0ceb1);
  });
  root.add(plaque('曹府戏苑', 7, 2, 0, 10.2, -7.32));
  root.add(plaque('江宁织造博物馆', 14, 2.2, 27, 7.6, 29.87, '#f3e7d3', '#302f2b'));
  return root;
}

export const east = [
  {
    id: 'linggu_temple', name: '灵谷景区', district: '玄武区', icon: '🏯', height: 45,
    aliases: ['灵谷寺', '灵谷公园', '南京灵谷寺'], badge: '无梁殿 · 灵谷塔',
    tags: ['钟山', '砖拱', '九层八面'], create: linggu,
    description: '顺着松林间的石径看无梁殿。殿内以砖券承重，正面的五道拱门连成一排。抬高视角，能看到后方灵谷塔的九层八角回廊。',
    views: [
      ['松林殿塔', [43, 46, 96], [0, 16, -1]],
      ['无梁殿五券', [-10, 8, 53], [0, 6, 18]],
      ['灵谷塔回廊', [25, 40, 16], [0, 30, -20]],
    ],
  },
  {
    id: 'zijin_observatory', name: '紫金山天文台科普园区', district: '玄武区', icon: '🔭', height: 31,
    aliases: ['紫金山天文台', '紫台', '南京天文台'], badge: '观测圆顶 · 浑仪',
    tags: ['钟山', '天文观测', '古天文仪器', '浑天仪'], create: observatory,
    description: '山脊上，白色观测圆顶开着细长的缝隙。前方的浑仪用交叠的金属环表示天球上的不同坐标圈。',
    views: [
      ['山脊观测台', [-39, 43, 83], [0, 10, 0]],
      ['天文圆顶', [22, 26, 36], [2, 16, -8]],
      ['古代浑仪', [-25, 13, 32], [-13, 8, 16]],
    ],
  },
  {
    id: 'music_stage', name: '中山陵音乐台', district: '玄武区', icon: '🎵', height: 15,
    aliases: ['音乐台', '钟山音乐台', '南京音乐台'], badge: '回音壁 · 月牙池',
    tags: ['钟山', '紫藤', '白鸽', '扇形草坪'], create: musicStage,
    description: '从上空看，步道把草坪分成十二块扇形。沿草坡向下，白鸽掠过月牙池，台后的弧形大壁朝观众席展开。',
    views: [
      ['扇形草坪与回廊', [0, 78, 53], [0, 1, 0]],
      ['月牙池与回音壁', [0, 7.5, 17], [0, 5, -10]],
      ['紫藤廊下', [-2, 6, -3], [17, 8, 19]],
    ],
  },
  {
    id: 'pipa_lake', name: '琵琶湖', district: '玄武区', icon: '🪷', height: 15,
    aliases: ['前湖', '琵琶湖公园', '南京琵琶湖'], badge: '姊妹湖 · 明城墙',
    tags: ['钟山', '前湖', '荷叶', '水杉'], create: pipa,
    description: '琵琶湖和前湖都是明城墙边的湖泊。沿木栈道看荷花贴水，升高后可以对照树冠、湖岸和城墙的轮廓。',
    views: [
      ['琵琶湖与前湖', [28, 80, 84], [0, 2, 0]],
      ['荷塘栈道', [-16, 3.7, 31], [-15, 2, 6]],
      ['水杉与城墙', [19, 9, 9], [0, 6, -17]],
    ],
  },
  {
    id: 'jiangning_weaving_museum', name: '江宁织造博物馆', district: '玄武区', icon: '🧵', height: 19,
    aliases: ['江宁织造府', '织造博物馆', '织造府'], badge: '曹府戏苑 · 屋顶花园',
    tags: ['长江路', '曹雪芹', '红楼梦', '云锦', '戏台'], create: weaving,
    description: '从长江路一侧望进去，白墙围合出水院。抬高视线，屋顶花园藏着传统亭屋。近看戏台的木柱和格扇窗。',
    views: [
      ['花园与水院', [27, 54, 95], [0, 6, 0]],
      ['曹府戏苑', [2, 6.5, 16], [0, 7, -12]],
      ['屋顶花园', [13, 18, 12], [27, 12, -17]],
    ],
  },
];
