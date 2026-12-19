import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { craft, inscription } from '../craft.js';
import { finish, grid } from '../zhongshan/architecture.js';

// The forecourt brings the museum, imperial stream and aviation history walls
// together at walking scale. The aircraft are illustrative exhibition models.
export const nuaaTour = {
  overview: { cam: [49, 41, 112], look: [0, 6, 14] },
  views: [
    { label: '航空航天馆正门', cam: [1, 7, 62], look: [0, 8, 17] },
    { label: '机坪与座舱', cam: [-9, 5.8, 45], look: [-22, 2.45, 31] },
    { label: '御河石桥与校名墙', cam: [-6, 5.4, 82], look: [-13, 2, 55] },
    { label: '弧形拱顶与梧桐树廊', cam: [-65, 70, 81], look: [0, 2, 9] },
  ],
  pins: [
    ['南京航空航天馆', 0, 18, 10],
    ['室外机坪', -22, 5, 31],
    ['御河', 12, 0.35, 46],
    ['航空史景墙', 23, 3.5, 55],
  ],
  blocks: [
    [-29, 29, -21, 20], [-42, -28, -13, 15], [28, 42, -13, 15],
    [-31, -13, 24, 38], [14, 30, 25, 38],
    [-55, -5, 43, 49], [5, 55, 43, 49],
    [-29, -5, 57, 60], [8, 39, 54, 56],
  ],
  walk: [0, 39],
  aim: 7.2,
};

const ivory = 0xf1eee3, steel = 0x819aa7, blue = 0x155682, glass = 0x285266;
const stone = 0xc9c5b5, graphite = 0x26323c, terracotta = 0xad5034;

// Section rings describe the varying width and elevation of the fuselage.
// Collect its curved surfaces into a single coloured mesh for both displays.
function displayJet() {
  const jet = new THREE.Group();
  const sections = new THREE.Group();
  const red = 0xcc3622;
  function skin(color, n, m, point) {
    const part = grid(sections, n, m, point, finish(color));
    const rgb = new THREE.Color(color);
    const colors = new Float32Array(part.geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    part.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  function hull(color, rings) {
    skin(color, rings.length - 1, 24, (u, v) => {
      const [z, y, rx, ry] = rings[Math.round(u * (rings.length - 1))];
      const a = v * Math.PI * 2;
      return [rx * Math.sin(a), y + ry * Math.cos(a), z];
    });
  }
  hull(ivory, [
    [-7.4, 2.18, 0.52, 0.52], [-5, 2.18, 0.71, 0.71], [-2, 2.17, 0.96, 0.9],
    [1.5, 2.12, 0.99, 0.96], [3.9, 2.08, 0.87, 0.89], [5.5, 1.97, 0.65, 0.68],
    [6.8, 1.84, 0.36, 0.4], [7.45, 1.78, 0.14, 0.16], [7.65, 1.77, 0, 0],
  ]);
  hull(graphite, [[-7.95, 2.18, 0.42, 0.42], [-7.38, 2.18, 0.55, 0.55], [-7.38, 2.18, 0, 0]]);
  hull(0x183952, [
    [-0.4, 2.94, 0, 0], [0.65, 3.06, 0.55, 0.42], [1.65, 3.13, 0.66, 0.56],
    [2.9, 3.1, 0.62, 0.55], [3.75, 2.98, 0.53, 0.45], [4.83, 2.58, 0, 0],
  ]);
  // Airfoil sections taper from a wide root to a swept, coloured tip.
  for (const side of [-1, 1]) {
    function foil(color, root, tip, reach, sweep, z, y, start, end) {
      skin(color, 2, 16, (u, v) => {
        const t = start + u * (end - start);
        const chord = root + t * (tip - root);
        const a = 2 * Math.PI * v;
        return [
          side * (0.38 + t * reach),
          y + t * 0.32 + 0.045 * chord * Math.sin(a),
          z - sweep * t - chord * (1 - Math.cos(a)) / 2,
        ];
      });
    }
    foil(ivory, 4.6, 1.45, 6.65, 3.95, 1.8, 2, 0, 0.86);
    foil(red, 4.6, 1.45, 6.65, 3.95, 1.8, 2, 0.86, 1);
    foil(ivory, 2.65, 0.86, 3.2, 2.1, -4.1, 2.55, 0, 1);
    skin(red, 2, 12, (u, v) => [
      0.12 * side * (1 - 0.8 * u) * Math.sin(v * Math.PI),
      2.48 + u * 3.33,
      -3.52 - 2.74 * u - (3.8 - 2.72 * u) * v,
    ]);
    for (const [x, z, r] of [[1.71 * side, -0.95, 0.42], [0.16 * side, 4.46, 0.31]]) {
      skin(0x191d23, 8, 14, (u, v) => {
        const d = r * (0.71 + 0.29 * Math.cos(u * 2 * Math.PI));
        return [x + r * 0.31 * Math.sin(u * 2 * Math.PI), r + d * Math.cos(v * 2 * Math.PI), z + d * Math.sin(v * 2 * Math.PI)];
      });
    }
  }
  const surface = new THREE.Mesh(
    mergeGeometries(sections.children.map((part) => part.geometry)),
    new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.42 }),
  );
  surface.castShadow = surface.receiveShadow = true;
  jet.add(surface);
  craft(jet, ({ line, puff, block }) => {
    for (const s of [-1, 1]) {
      line([s * 0.68, 2.23, -5.7], [s * 1.0, 2.26, 1.6], 0.075, blue);
      line([s, 2.26, 1.6], [s * 0.67, 2.15, 5.48], 0.075, blue);
      line([s * 0.97, 2.11, -2.4], [s * 0.91, 2.07, 3.6], 0.037, red);
      puff(s * 0.96, 2.06, 1.66, 0.32, 0.46, 1.34, steel);
      puff(s * 1.03, 2.06, 2.52, 0.26, 0.39, 0.61, graphite);
      line([s * 1.71, 0.42, -0.95], [s * 1.35, 1.96, -0.66], 0.09, steel);
      line([s * 1.56, 1.09, -0.8], [s * 0.6, 1.82, 0.2], 0.055, graphite);
      line([s * 0.42, 4.65, -6.65], [s * 0.04, 4.65, -6.65], 0.02, red);
      puff(s * 1.71, 0.42, -0.95, 0.17, 0.22, 0.22, steel);
      puff(s * 0.16, 0.31, 4.46, 0.13, 0.18, 0.18, steel);
      line([s * 2.3, 2.26, -2.65], [s * 6.9, 2.36, -3.23], 0.022, steel);
      line([s * 0.08, 4.62, -5.24], [s * 0.08, 4.62, -7.31], 0.095, ivory);
    }
    line([0, 0.31, 4.46], [0, 1.67, 4.0], 0.087, steel);
    line([0, 1.77, 7.58], [0, 1.75, 8.46], 0.035, graphite);
    block(0, 3.45, 1.34, 0.06, 0.07, 4.24, steel, 0);
    for (const z of [1.2, 2.9]) {
      const arc = (a) => [Math.cos(a) * 0.64, 3.09 + 0.56 * Math.sin(a), z];
      for (let i = 0; i < 10; i++) line(arc(i * Math.PI / 10), arc((i + 1) * Math.PI / 10), 0.036, steel);
    }
  });
  return jet;
}

function museum(group) {
  const arch = (x) => 8.2 + 9.7 * Math.sqrt(1 - (x / 29.5) ** 2);
  grid(group, 48, 1, (u, v) => {
    const x = (u - 0.5) * 58;
    return [x, arch(x), 21 - 42 * v];
  }, finish(0xb3c9d2));
  for (const s of [-1, 1]) {
    grid(group, 48, 1, (u, v) => {
      const x = (u - 0.5) * 57;
      return [x, 0.22 + (arch(x) - 0.22) * v, s * 19.8];
    }, finish(glass));
  }
  craft(group, ({ block, line }) => {
    block(0, 5.1, 0, 57, 9.9, 39.5, 0xe1ddce);
    for (let i = -14; i <= 14; i++) {
      const x = i * 2;
      const h = arch(x);
      block(x, (h + 0.3) / 2, 19.91, 0.13, h - 0.3, 0.22, ivory);
      block(x, h + 0.04, 0, 0.13, 0.15, 42, steel);
    }
    for (let z = -21; z <= 21; z += 7) {
      for (let i = -24; i < 24; i++) {
        const point = (t) => [t, arch(t) + 0.09, z];
        line(point(i * 29 / 24), point((i + 1) * 29 / 24), z === 21 ? 0.3 : 0.12, ivory);
      }
    }
    for (const y of [1.1, 4.6, 7.2, 10.3, 12.5, 14.7, 16.9]) {
      const span = 59 * Math.sqrt(1 - (Math.max(0, y - 8.2) / 9.7) ** 2);
      block(0, y, 19.98, Math.min(span, 57), 0.16, 0.31, steel);
    }
    for (const side of [-1, 1]) {
      const x = side * 35;
      block(x, 6.5, 0, 14, 12.7, 28, 0xe6dfd0);
      for (const h of [2.65, 6.65, 10.65]) {
        block(x, h, 14.06, 12.4, 2.5, 0.16, glass);
        block(side * 42.06, h, 0, 0.15, 2.5, 26.4, glass);
        for (let j = -6; j <= 6; j++) block(side * 42.2, h, j * 2, 0.24, 2.6, 0.15, ivory);
        for (let j = -3; j <= 3; j++) block(x + j * 2, h, 14.22, 0.18, 2.6, 0.25, ivory);
        block(x, h - 1.35, 14.32, 13, 0.21, 0.65, steel);
      }
      block(x, 13.08, 0, 14.75, 0.52, 28.8, ivory);
      block(x, 13.65, 0, 9, 0.7, 18, steel);
      for (const z of [-6, 0, 6]) {
        block(x, 14.22, z, 4.4, 0.54, 2.9, ivory);
        for (let j = -4; j <= 4; j++) block(x + j * 0.4, 14.5, z, 0.18, 0.11, 2.1, steel);
      }
      for (const x0 of [8, 17, 26]) block(side * x0, 5.4, 20.24, 0.9, 10.4, 0.78, ivory);
      block(side * 7.1, 3.25, 22.6, 0.55, 5, 0.55, steel);
      for (const z of [20.8, 22.9])
        line([side * 7.1, 5.3, z], [side * 7.1, 7.75, 20.1], 0.055, steel);
    }
    for (let i = 0; i < 6; i++) block(0, 0.29 + i * 0.16, 22.8 - i * 0.46, 16, 0.16, 5.8 - i * 0.92, stone);
    block(0, 5.65, 22, 18, 0.42, 5.6, ivory);
    block(0, 5.3, 24.6, 18, 0.42, 0.38, blue);
    for (let i = -3; i <= 3; i++) {
      block(i * 1.6, 2.84, 20.16, 1.47, 3.38, 0.19, 0x142f3d);
      block(i * 1.6 - 0.73, 2.84, 20.32, 0.1, 3.4, 0.13, ivory);
      block(i * 1.6 + 0.48, 2.41, 20.4, 0.075, 0.88, 0.1, steel);
    }
  });
  group.add(inscription('南京航空航天馆', 19.4, 3, 0, 9.25, 20.75, '#f4f3de', '#155580'));
}

function grounds(group) {
  craft(group, ({ block, puff, ring, line }) => {
    block(0, 0.1, 18, 110, 0.2, 100, 0x759459);
    block(0, 0.215, -1, 88, 0.03, 42, stone);
    block(0, 0.217, 31.4, 77, 0.034, 23.2, 0xb1b0a8);
    for (let i = -7; i <= 7; i++) block(i * 5, 0.24, 31.4, 0.046, 0.012, 23.1, 0x848985);
    for (let i = 0; i < 5; i++) block(0, 0.242, 21 + i * 5, 77, 0.012, 0.045, 0x848985);
    for (const side of [-1, 1]) {
      const x = 22 * side;
      ring(x, 0.255, 31, 10, 9.7, 0.067, 0xf6cd66, 56);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const u = x + 10.5 * Math.cos(a), v = 31 + 10.2 * Math.sin(a);
        block(u, 0.61, v, 0.105, 0.74, 0.105, steel);
        line([u, 0.88, v], [x + 10.5 * Math.cos(a + Math.PI / 4), 0.88,
          31 + 10.2 * Math.sin(a + Math.PI / 4)], 0.023, graphite);
      }
    }
    // A short stretch of the channel and the old stone foundations.
    block(0, 0.219, 46, 110, 0.034, 6, 0x418e93);
    block(0, 0.25, 46, 10, 0.1, 6.5, 0xddd5c1);
    block(0, 0.22, 58.5, 14, 0.04, 19, stone);
    for (const z of [42.9, 49.1]) {
      for (const side of [-1, 1]) block(30 * side, 0.36, z, 50, 0.29, 0.56, stone);
    }
    for (const side of [-1, 1]) {
      for (const h of [0.63, 1.18]) block(side * 4.8, h, 46, 0.18, 0.18, 6.8, ivory);
      for (let i = 0; i <= 4; i++) {
        block(side * 4.8, 0.88, 42.6 + i * 1.7, 0.32, 1.28, 0.32, stone);
        block(side * 4.8, 1.51, 42.6 + i * 1.7, 0.45, 0.13, 0.45, ivory);
      }
      for (let i = 0; i < 4; i++) {
        const x = side * (11 + i * 5);
        block(x, 0.47, 51.5, 2.2, 0.55, 2.2, 0xa19a88);
        block(x, 0.84, 51.5, 1.88, 0.24, 1.88, 0xc4bba9);
        ring(x, 1.03, 51.5, 0.73, 0.73, 0.11, stone, 12);
      }
    }
    // A pair of rows of planes frames the apron. Keep the axis open.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const x = side * (i < 5 ? 47 : 41.5);
        const z = -23 + 7.1 * i;
        const h = 7 + 1.6 * Math.sin(i * 1.61);
        block(x, h / 3, z, 0.59, h * 0.66, 0.59, 0x675344);
        for (const s of [-1, 1]) {
          line([x, h * 0.4, z], [x + s * 1.9, h * 0.81, z], 0.21, 0x755d44);
          puff(x + s * 1.85, h * 0.85, z, 2.78, 2.66, 2.7, i % 4 === 1 ? 0xc98635 : 0x648943, i);
        }
        puff(x, h + 1.3, z, 3, 2.65, 3.1, i % 4 === 1 ? 0xdda73e : 0x819943, i * 3.3);
      }
    }
    for (let i = -5; i <= 5; i++) puff(i * 8.6, 5.2, -26, 6, 5.3, 4.8, 0x546e38, i);
    block(-17, 0.41, 58.5, 24.5, 0.46, 2.4, graphite);
    block(-17, 1.96, 58.5, 23.8, 2.85, 1.8, terracotta);
    block(-17, 3.43, 58.5, 24.2, 0.17, 2.1, stone);
    for (let i = 0; i < 6; i++) {
      const x = 10.6 + 5.1 * i;
      block(x, 1.84, 55, 4.7, 3.28, 0.58, 0x92765b);
      block(x, 1.9, 55.3, 4.17, 2.65, 0.12, 0x644c37);
      block(x, 0.33, 55, 5, 0.35, 1.1, stone);
      // Stylised relief of flight over a succession of hill silhouettes.
      for (let j = -6; j <= 6; j++) {
        const h = 0.5 + 0.28 * Math.cos(j + i);
        block(x + j * 0.31, 0.62 + h / 2, 55.39, 0.31, h, 0.09, 0xb18959);
      }
      for (const s of [-1, 1]) line([x, 1.8, 55.45], [x + s * 1.52, 2.44 + i * 0.083, 55.45], 0.09, 0xe5c184);
      line([x, 1.46, 55.45], [x, 2.64, 55.45], 0.081, 0xe5c184);
    }
  });
  group.add(inscription('南京航空航天大学', 19.5, 2.27, -17, 2, 59.43, '#fff0c4'));
}

export function createNuaa() {
  const campus = new THREE.Group();
  grounds(campus);
  museum(campus);
  const jet = displayJet();
  jet.position.set(-22, 0.25, 31);
  jet.rotation.y = 0.86;
  const second = jet.clone();
  second.position.x = 22;
  second.rotation.y = -0.55;
  second.scale.setScalar(0.82);
  campus.add(jet, second);
  return campus;
}
