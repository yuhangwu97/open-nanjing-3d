import * as THREE from 'three';
import { market, stalls, atMarket } from '../data/market.js';
import { instances } from './batches.js';

const ink = 0x392723,
  wood = 0x81462b,
  brass = 0xe1a456,
  ivory = 0xffe5b1,
  slate = 0x334041;
const shopNames = [
  '金陵茶社',
  '秦淮书局',
  '雨花茶行',
  '城南糕团店',
  '梧桐花铺',
  '巷口面馆',
  '乌衣酒家',
  '老城照相馆',
];
const palette = [0x1b5a50, 0x9c3123, 0x294944, 0x8e4131, 0x385960, 0x6f3320, 0xa44325, 0x234b54];
function sign(name, bg) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 160;
  const c = canvas.getContext('2d');
  c.fillStyle = '#' + bg.toString(16).padStart(6, '0');
  c.fillRect(0, 0, 768, 160);
  c.strokeStyle = '#efc77d';
  c.lineWidth = 3;
  for (const edge of [7, 14]) c.strokeRect(edge, edge, 768 - 2 * edge, 160 - 2 * edge);
  c.fillStyle = '#ffedbf';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'bold 93px "Songti SC","Noto Serif CJK SC",serif';
  c.fillText(name.split('').join(' '), 384, 85, 650);
  for (const x of [52, 716]) {
    c.save();
    c.translate(x, 80);
    c.rotate(Math.PI / 4);
    c.fillRect(-9, -9, 18, 18);
    c.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
export function storefronts(parent, surface, clear) {
  const lane = new THREE.Group();
  parent.add(lane);
  lane.position.set(market.x, 0, market.z);
  lane.rotation.y = market.turn;
  const solid = new THREE.MeshLambertMaterial({ emissive: 0x6e361c });
  const glass = new THREE.MeshBasicMaterial();
  const unit = new THREE.BoxGeometry(),
    flat = new THREE.PlaneGeometry(),
    round = new THREE.SphereGeometry(0.5, 12, 9),
    can = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
  const shops = shopNames.map((name, i) => sign(name, palette[i]));
  const batches = new Map();
  function put(geo, mat, x, y, z, w, h, d, color, angle = 0) {
    if (!batches.has(geo)) batches.set(geo, new Map());
    const list = batches.get(geo);
    if (!list.has(mat)) list.set(mat, []);
    list.get(mat).push({ x, y, z, w, h, d, color, angle });
  }
  const box = (...args) => put(unit, solid, ...args),
    lit = (...args) => put(unit, glass, ...args);
  const disc = (x, y, z, r, h, color) => put(can, solid, x, y, z, r, h, r, color);
  const fruit = (x, y, z, r, h, color) => put(round, solid, x, y, z, r, h, r, color);
  function lantern(x, y, z, r) {
    put(round, glass, x, y, z, r, r * 1.22, r, 0xff3915);
    for (const k of [-1, 1]) disc(x, y + k * r * 0.55, z, r * 0.57, 0.07, brass);
    disc(x, y - r * 0.91, z, 0.044, 0.36, 0xee6323);
    lit(x, y - r * 0.81, z, 0.08, 0.07, 0.08, 0xffba37);
  }
  // Paved lane, stone kerbs and strips of alternating paving.
  box(0, 0.049, 0, 48, 0.06, 11, 0x9d9180);
  for (let i = -39; i <= 39; i++) {
    box(i * 0.6, 0.086, 0, 0.575, 0.03, 5.1, i % 3 ? 0xafa38f : 0xc3b6a4);
    for (let s of [-1, 1]) box(i * 0.6, 0.09, s * 2.62, 0.56, 0.06, 0.21, 0x675f53);
  }
  for (const side of [-1, 1]) {
    const face = side < 0 ? 0 : Math.PI;
    for (let i = 0; i < 6; i++) {
      const x = i * 8 - 20,
        k = (i + (side > 0 ? 3 : 0)) % 8,
        h = 6.9 + ((i + side + 2) % 3) * 0.62;
      box(x, h / 2, side * 7.9, 8, h, 5.2, 0xf1dec0);
      box(x, 1.53, side * 5.25, 7.96, 2.94, 0.28, wood);
      for (const u of [-2.57, 0, 2.57]) {
        lit(x + u, 1.68, side * 5.06, 2.32, 2.3, 0.15, 0xffb34e);
        lit(x + u, 5.37, side * 5.23, 1.81, 1.69, 0.19, i % 3 ? 0xffcb77 : 0xf69948);
        for (const j of [-1, 0, 1]) {
          box(x + u + j * 0.69, 5.37, side * 5.1, 0.085, 1.77, 0.12, ink);
          box(x + u + j * 1.07, 1.68, side * 4.96, 0.092, 2.4, 0.13, ink);
        }
        for (const v of [-0.72, 0.36, 0.72]) box(x + u, 5.37 + v, side * 5.09, 1.96, 0.095, 0.13, ink);
      }
      for (const y of [0.48, 2.35, 2.77, 4.3, 6.26]) box(x, y, side * 5.02, 7.98, 0.13, 0.25, ink);
      for (const u of [-3.82, -1.26, 1.26, 3.82])
        box(x + u, 2.09, side * 4.93, 0.2, 4.17, 0.32, 0x782f20);
      for (const y of [4.16, h]) {
        box(x, y, side * 6.85, 8, 0.23, 5.6, slate);
        box(x, y - 0.13, side * 4.04, 8, 0.22, 0.15, 0x272825);
        for (let j = -12; j <= 12; j++)
          box(x + j * 0.315, y + 0.17, side * 4.52, 0.125, 0.16, 1.17, 0x4b5252);
        box(x, y - 0.3, side * 4.13, 7.98, 0.064, 0.09, brass);
      }
      for (const u of [-3.9, 3.9]) {
        box(x + u, h + 0.34, side * 7.8, 0.2, 0.89, 5.55, 0xeee2cb);
        box(x + u, h + 0.82, side * 7.8, 0.34, 0.17, 5.76, slate);
      }
      put(flat, shops[k], x, 3.44, side * 4.81, 4.84, 0.99, 1, undefined, face);
      for (const u of [-3.22, 3.22]) lantern(x + u, 3.37, side * 4.07, 0.68);
      // Pots of bamboo outside the doors.
      disc(x - 3.66, 0.38, side * 4.55, 0.63, 0.64, 0x5a4940);
      for (let j = 0; j < 5; j++)
        fruit(
          x - 3.66 + 0.19 * Math.sin(j * 3),
          0.92,
          side * 4.55 + 0.24 * Math.cos(j * 2),
          0.25,
          0.68 + 0.15 * j,
          j % 2 ? 0x51753c : 0x304c2e,
        );
    }
  }
  for (let i = -2; i <= 2; i++) {
    for (let j = -5; j <= 5; j++) {
      const y = 5.24 + j * j * 0.039;
      box(i * 9, y, j * 0.9, 0.04, 0.05, 1.02, ink);
      if (j % 2 === 0) lantern(i * 9, y - 0.37, j * 0.9, 0.49);
    }
  }
  const steam = [];
  for (const [index, s] of stalls.entries()) {
    const { x, side, color } = s,
      z = 3.47 * side;
    box(x, 0.59, z, 3.22, 0.98, 1.23, wood);
    for (let k = -7; k <= 7; k++)
      box(x + k * 0.208, 0.61, z - 0.63 * side, 0.18, 0.81, 0.075, k % 2 ? 0xb26436 : 0xaa5929);
    box(x, 1.12, z, 3.42, 0.14, 1.44, ivory);
    for (const u of [-1.5, 1.5])
      for (const v of [-0.53, 0.53]) box(x + u, 1.62, z + v, 0.09, 2.99, 0.09, ink);
    for (let j = -7; j <= 7; j++) {
      const c = j % 2 === 0 ? color : 0xffdd9b;
      box(x + j * 0.24, 2.91, z, 0.244, 0.14, 1.91, c);
      box(x + j * 0.24, 2.75, z - 0.94 * side, 0.24, 0.31, 0.09, c);
    }
    put(
      flat,
      sign(s.name, color),
      x,
      2.48,
      z - side * 0.99,
      2.52,
      0.54,
      1,
      undefined,
      side < 0 ? 0 : Math.PI,
    );
    for (const u of [-1.44, 1.44]) lantern(x + u, 2.27, z - 0.77 * side, 0.32);
    // Vendor in apron, cap and sleeves behind the counter.
    fruit(x, 1.55, z + 0.86 * side, 0.56, 0.91, ivory);
    box(x, 1.47, z + 0.63 * side, 0.44, 0.63, 0.12, color);
    fruit(x, 2.1, z + 0.82 * side, 0.42, 0.49, 0xedb489);
    disc(x, 2.28, z + 0.82 * side, 0.49, 0.19, ivory);
    for (const u of [-1, 1]) {
      fruit(x + u * 0.085, 2.11, z + 0.62 * side, 0.044, 0.04, ink);
      fruit(x + u * 0.32, 1.55, z + 0.61 * side, 0.2, 0.47, ivory);
      fruit(x + u * 0.32, 1.35, z + 0.53 * side, 0.18, 0.19, 0xe8a882);
    }
    for (const u of [-1.02, -0.67])
      for (let j = 0; j < 4; j++)
        disc(x + u, 1.22 + j * 0.065, z - side * 0.24, 0.32, 0.09, j % 2 ? ivory : 0x548890);
    for (const n of [0, 1, 2]) {
      disc(x + 1, 1.29 + n * 0.175, z, 0.73, 0.17, 0xe9bb73);
      disc(x + 1, 1.34 + n * 0.175, z, 0.742, 0.044, wood);
    }
    for (let j = 0; j < 7; j++)
      fruit(x + 1 + Math.sin(j * 1.82) * 0.23, 1.76, z + 0.2 * Math.cos(j * 1.82), 0.155, 0.15, ivory);
    const pan = index === 2;
    disc(x, pan ? 1.25 : 1.4, z, 0.93, pan ? 0.13 : 0.44, 0x373936);
    const y = pan ? 1.34 : 1.63;
    disc(x, y, z, 0.845, 0.033, index === 1 ? 0x873317 : 0xc97832);
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4,
        r = 0.105 * Math.sqrt(j);
      if (pan) box(x + Math.sin(a) * r, y + 0.05, z + Math.cos(a) * r, 0.205, 0.09, 0.09, 0xffdf87, a);
      else
        fruit(
          x + Math.sin(a) * r,
          y + 0.033,
          z + Math.cos(a) * r,
          0.118,
          0.09,
          [0xffda86, 0xaa4823, 0xffcf54, 0xffe7d1][j % 4],
        );
    }
    steam.push({ x, y, z });
  }
  for (const [geo, list] of batches)
    for (const [mat, items] of list) instances(lane, geo, mat, items, mat === solid);
  const vapour = new THREE.InstancedMesh(
    round,
    new THREE.MeshBasicMaterial({
      color: 0xfff9f1,
      transparent: true,
      opacity: 0.115,
      depthWrite: false,
    }),
    steam.length * 8,
  );
  vapour.frustumCulled = false;
  lane.add(vapour);
  const transform = new THREE.Object3D();
  const updateShops = neighbourhood(parent, surface, clear, shops, solid, glass);
  let time = 0;
  const update = (active, x, z, night, dt, entrance, yaw) => {
    glass.color.setScalar(0.67 + night * 0.74);
    solid.emissiveIntensity = night * 0.45;
    lane.visible = active && Math.hypot(x - market.x, z - market.z) < 270;
    updateShops(active, x, z, entrance);
    if (!lane.visible) return null;
    time += dt;
    let closest = null,
      dist = Infinity;
    steam.forEach((pot, i) => {
      const stand = atMarket(stalls[i].x, stalls[i].side * 3.45);
      const dx = stand.x - x,
        dz = stand.z - z,
        d = Math.hypot(dx, dz);
      const facing = (dx * Math.sin(yaw) - dz * Math.cos(yaw)) / Math.max(d, 0.01);
      const score = d - 4 * facing;
      if (d < 8 && facing > 0.28 && score < dist) {
        closest = stalls[i];
        dist = score;
      }
      for (let j = 0; j < 8; j++) {
        const t = (time * 0.55 + j / 8) % 1;
        transform.position.set(
          pot.x + Math.sin(i + j * 3 + t * 4) * 0.18,
          pot.y + t * 0.68,
          pot.z + 0.12 * Math.cos(j + t * 2),
        );
        transform.scale.setScalar(0.26 * Math.sin(t * Math.PI));
        transform.updateMatrix();
        vapour.setMatrixAt(i * 8 + j, transform.matrix);
      }
    });
    vapour.instanceMatrix.needsUpdate = true;
    return closest;
  };
  update.inside = updateShops.inside;
  return update;
}

// Populate only the current block. Buildings and carriageways are excluded
// using the ground mask plus true distances to the local centre lines.
function neighbourhood(parent, surface, clear, shops, solid, glass) {
  const block = new THREE.Group();
  parent.add(block);
  const unit = new THREE.BoxGeometry(),
    plane = new THREE.PlaneGeometry();
  const candidates = surface.filter((r) => r.w >= 6 && r.w <= 12 && r.d >= 22 && !r.avenue);
  let lastX = Infinity,
    lastZ = Infinity,
    previous;
  const sites = [];
  const update = (active, x, z, entrance) => {
    block.visible = active;
    if (!active || (Math.hypot(x - lastX, z - lastZ) < 60 && previous === entrance)) return;
    lastX = x;
    lastZ = z;
    previous = entrance;
    for (const obj of block.children) obj.dispose();
    block.clear();
    const signs = shops.map(() => []),
      walls = [],
      windows = [];
    sites.length = 0;
    const around = surface.filter(
      (r) => r.w >= 6 && Math.abs(r.x - x) < 180 + r.d / 2 && Math.abs(r.z - z) < 180 + r.d / 2,
    );
    for (const r of candidates) {
      if (Math.abs(r.x - x) > 155 + r.d / 2 || Math.abs(r.z - z) > 155 + r.d / 2) continue;
      for (const side of [1, -1]) {
        const angle = r.angle + side * Math.PI * 0.5,
          dx = Math.sin(angle),
          dz = Math.cos(angle);
        const d = r.w / 2 + 5.3;
        const count = Math.floor(r.d / 9);
        for (let i = 1; i < count - 1; i++) {
          const u = (i + 0.5 - count * 0.5) * 9;
          const a = r.x + u * dz - d * dx,
            b = r.z - u * dx - d * dz;
          if (
            Math.hypot(a - x, b - z) > 155 ||
            Math.hypot(a - market.x, b - market.z) < 48 ||
            (entrance && Math.hypot(a - entrance.x, b - entrance.z) < 9)
          )
            continue;
          if (!clear(a, b) || !clear(a + dz * 3, b - dx * 3) || !clear(a - dz * 3, b + dx * 3)) continue;
          if (sites.some((p) => Math.hypot(a - p.a, b - p.b) < 8.6)) continue;
          if (
            around.some((q) => {
              const sx = Math.sin(q.angle),
                sz = Math.cos(q.angle);
              const t = THREE.MathUtils.clamp((a - q.x) * sx + (b - q.z) * sz, -q.d / 2, q.d / 2);
              return Math.hypot(a - q.x - t * sx, b - q.z - t * sz) < q.w / 2 + 3.9;
            })
          )
            continue;
          sites.push({ a, b, dx, dz });
          const index = Math.abs(Math.floor(r.x + r.z) + i) % shops.length;
          const at = (u, y, v, w, h, d, color) => ({
            x: a + u * dz + v * dx,
            y,
            z: b - u * dx + v * dz,
            w,
            h,
            d,
            angle,
            color,
          });
          walls.push(
            at(0, 2.32, 0, 8.98, 4.64, 3.8, ivory),
            at(0, 4.54, 0, 9, 0.29, 4.44, slate),
            at(0, 2.99, 2.26, 8.76, 0.18, 1.3, palette[index]),
            at(0, 2.8, 2.87, 8.72, 0.29, 0.1, palette[index]),
          );
          signs[index].push(at(0, 3.77, 1.94, 5.76, 1.18, 1));
          windows.push(at(0, 1.54, 1.93, 8.23, 2.38, 0.1, 0xffbf6a));
          for (let j = -3; j <= 3; j++) walls.push(at(j * 1.36, 1.56, 2, 0.115, 2.58, 0.15, wood));
          for (const level of [0.44, 2.3]) walls.push(at(0, level, 2, 8.25, 0.14, 0.14, wood));
        }
      }
    }
    if (!walls.length) return;
    instances(block, unit, solid, walls, true);
    instances(block, unit, glass, windows);
    signs.forEach((list, i) => {
      if (list.length) instances(block, plane, shops[i], list);
    });
  };
  update.inside = (x, z) =>
    sites.some(
      ({ a, b, dx, dz }) =>
        Math.abs((x - a) * dx + (z - b) * dz) < 2.17 && Math.abs((x - a) * dz - (z - b) * dx) < 4.55,
    );
  return update;
}
