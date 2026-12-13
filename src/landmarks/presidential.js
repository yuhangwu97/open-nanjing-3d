import * as THREE from 'three';
import { instances } from '../core/batches.js';

// The gold lettering on the historic gate reads from right to left.
function inscription() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const c = canvas.getContext('2d');
  c.font = 'bold 166px "STKaiti", "KaiTi", "Songti SC", serif';
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.fillStyle = '#ffcc54';
  c.shadowColor = '#51300e';
  c.shadowBlur = 5;
  c.shadowOffsetY = 6;
  c.shadowOffsetX = 3;
  [...'府統總'].forEach((ch, i) => c.fillText(ch, 128 + i * 256, 96));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 2),
    new THREE.MeshBasicMaterial({ map, alphaTest: 0.35 }),
  );
  mesh.position.set(0, 11.13, 3.18);
  return mesh;
}

// Gate centre at ground level, in metres. The Changjiang Road elevation faces +Z.
// Dimensions and architectural references:
// https://dfz.nanjing.gov.cn/gzdt/202511/t20251117_5691522.html
// https://szb.xdplus.cn/xdkb/pc/content/202412/12/content_53828.html
export function createPresidential() {
  const group = new THREE.Group();
  group.name = 'presidential';
  const stone = 0xcabfa8,
    trim = 0xe7dfcc,
    shadow = 0x9f937f;
  const iron = 0x252729,
    bronze = 0xb39355,
    tile = 0x49525b;
  const boxes = [],
    columns = [],
    rounds = [],
    trees = [];
  const box = (x, y, z, w, h, d, color) => boxes.push({ x, y, z, w, h, d, color });
  const round = (x, y, z, w, h, d, color) => rounds.push({ x, y, z, w, h, d, color });
  const solid = new THREE.MeshLambertMaterial();
  const extrude = (shapes, depth, z, color) => {
    const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 12 });
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color }));
    mesh.position.z = z;
    mesh.receiveShadow = mesh.castShadow = true;
    group.add(mesh);
  };

  // Three arched south openings, rectangular on the courtyard side.
  const face = new THREE.Shape();
  face.moveTo(-13.4, 0);
  const mouldings = [];
  let edge = -13.4;
  for (const x of [-7.5, 0, 7.5]) {
    const r = x === 0 ? 2.465 : 1.8;
    const top = x === 0 ? 6.4 : 5.4;
    const spring = top - r;
    face.lineTo(x - r, 0);
    face.absarc(x, spring, r, Math.PI, 0, true);
    face.lineTo(x + r, 0);
    box((edge + x - r) / 2, 4.25, -0.4, x - r - edge, 8.5, 4.7, stone);
    box(x, (8.5 + top) / 2, -0.4, r * 2, 8.5 - top, 4.7, stone);
    edge = x + r;
    const rim = new THREE.Shape();
    rim.absarc(x, spring, r + 0.32, 0, Math.PI, false);
    rim.absarc(x, spring, r, Math.PI, 0, true);
    rim.closePath();
    mouldings.push(rim);
    box(x, top + 0.19, 2.95, 0.51, 0.73, 0.35, trim);
    for (const side of [-1, 1]) {
      box(x + side * (r + 0.16), spring / 2, 2.84, 0.32, spring, 0.2, trim);
      box(x + side * (r + 0.16), spring, 2.9, 0.56, 0.18, 0.38, trim);
    }
    // Openwork ironwork follows each individual arch.
    const n = x === 0 ? 10 : 8;
    for (let i = -n; i <= n; i++) {
      const dx = (i * r) / (n + 0.5);
      const h = spring + Math.sqrt(r * r - dx * dx);
      box(x + dx, h / 2, 2.2, i === 0 ? 0.14 : 0.067, h, 0.1, iron);
      round(x + dx, spring - 0.28, 2.28, 0.055, 0.08, 0.055, bronze);
    }
    for (const y of [0.27, 0.85, spring - 0.52, spring]) box(x, y, 2.23, 2 * r, 0.085, 0.12, iron);
    for (const side of [-1, 1]) round(x + side * 0.25, 1.53, 2.32, 0.12, 0.12, 0.06, bronze);
  }
  box((edge + 13.4) / 2, 4.25, -0.4, 13.4 - edge, 8.5, 4.7, stone);
  face.lineTo(13.4, 0);
  face.lineTo(13.4, 8.5);
  face.lineTo(-13.4, 8.5);
  face.closePath();
  extrude(face, 0.8, 1.95, stone);
  extrude(mouldings, 0.24, 2.74, trim);

  // Eight engaged Ionic columns in four pairs. Volutes project out of the capitals.
  for (const x of [-11, -4, 4, 11]) {
    box(x, 0.56, 2.96, 2.68, 1.12, 0.97, stone);
    box(x, 0.18, 2.97, 2.89, 0.36, 1.15, shadow);
    box(x, 1.17, 2.97, 2.8, 0.2, 1.1, trim);
    for (const offset of [-0.68, 0.68]) {
      const a = x + offset;
      columns.push({ x: a, y: 4.66, z: 2.82, w: 0.83, h: 6.52, d: 0.83, color: trim });
      for (const y of [1.4, 7.88]) box(a, y, 2.88, 1, 0.23, 0.94, trim);
      for (const s of [-1, 1]) round(a + s * 0.39, 8.04, 3.24, 0.21, 0.2, 0.18, stone);
      box(a, 8.28, 2.88, 1.28, 0.28, 1.24, trim);
    }
  }
  box(0, 8.55, 0.32, 27.2, 0.32, 6.55, shadow);
  box(0, 8.98, 0.32, 27.62, 0.56, 6.72, trim);
  box(0, 9.34, 0.32, 28, 0.17, 6.96, shadow);
  box(0, 9.52, 0.32, 28.25, 0.21, 7.16, trim);
  // Stepped parapet, hollow roof terrace and central flagstaff.
  for (const [w, y, h] of [
    [26.8, 10.16, 1.1],
    [19.8, 11.33, 1.24],
    [12.5, 12.52, 1.14],
    [6, 13.355, 0.53],
  ]) {
    box(0, y, 2.5, w, h, 0.63, stone);
    box(0, y + h / 2, 2.5, w + 0.3, 0.2, 0.95, trim);
  }
  box(0, 11.13, 2.94, 9, 2.52, 0.34, stone);
  box(0, 10.13, -2.57, 26.8, 1.04, 0.38, stone);
  for (const s of [-1, 1]) box(13.24 * s, 10.13, 0, 0.32, 1.04, 5, stone);
  box(0, 10.62, 0, 1.24, 2, 1.24, shadow);
  columns.push({ x: 0, y: 16.25, z: 0, w: 0.15, h: 9.26, d: 0.15, color: 0x808489 });
  round(0, 20.94, 0, 0.14, 0.14, 0.14, bronze);
  // The parapet is punctuated by shallow stone frames either side of the name.
  for (const side of [-1,1]) {
    for (let i=0; i<16; i++) box(side*(4.85+i*.51),9.21,3.73,.25,.23,.22,shadow);
    for (let i=0; i<3; i++) {
      const x=side*(14.33+i*1.56);
      box(x,2.05,.36,1.13,1.65,.11,shadow);
      box(x,2.05,.43,.94,1.44,.09,stone);
      box(x,3.05,.48,1.25,.13,.31,trim);
    }
    for (let i=0; i<6; i++) {
      const x=side*(5.4+i*1.3);
      box(x,10.04,2.86,.96,.56,.12,shadow);
      box(x,10.04,2.95,.8,.42,.1,trim);
    }
    box(side*15.99,.26,0,5.1,.52,.92,shadow);
  }
  group.add(inscription());

  // The two stone lions, then a short section of the tree-lined central court.
  box(0, 0.05, -16.9, 37, 0.1, 45.8, 0xc7c2b7);
  for (const side of [-1, 1]) {
    const x = side * 10.6;
    box(x, 0.63, 4.68, 1.34, 1.15, 1.57, shadow);
    for (const y of [0.22, 1.21]) box(x, y, 4.68, 1.51, 0.24, 1.74, stone);
    round(x, 1.88, 4.52, 0.53, 0.72, 0.59, shadow);
    round(x, 2.52, 4.78, 0.57, 0.54, 0.48, shadow);
    round(x, 2.49, 5.05, 0.43, 0.4, 0.34, stone);
    round(x, 2.42, 5.34, 0.21, 0.16, 0.14, shadow);
    for (const s of [-1, 1]) {
      round(x + s * 0.32, 1.6, 5.06, 0.19, 0.45, 0.22, stone);
      round(x + s * 0.2, 2.59, 5.34, 0.055, 0.045, 0.05, iron);
      round(x + s * 0.39, 2.86, 4.91, 0.15, 0.14, 0.14, stone);
    }
    box(side * 15.95, 1.75, 0, 5.1, 3.5, 0.65, trim);
    box(side * 15.95, 3.65, 0, 5.1, 0.31, 1.1, tile);
    box(side * 18, 1.75, -20, 0.54, 3.5, 39.2, trim);
    box(side * 18, 3.65, -20, 1, 0.31, 39.2, tile);
    box(side * 11, 0.18, -22, 11, 0.22, 34, 0x7b975b);
    for (const z of [-10, -21, -32]) {
      const tx = side * 11;
      box(tx, 2, z, 0.52, 4, 0.52, 0x745843);
      for (let i = 0; i < 4; i++) {
        const r = 4.4 - i * 0.74;
        trees.push({ x: tx, y: 5 + i * 2.27, z, w: r, h: 5, d: r, color: i % 2 ? 0x397452 : 0x2c6148 });
      }
    }
  }
  instances(group, new THREE.BoxGeometry(), solid, boxes, true);
  instances(group, new THREE.CylinderGeometry(0.45, 0.5, 1, 16), solid, columns, true);
  instances(group, new THREE.IcosahedronGeometry(1), solid, rounds, true);
  instances(group, new THREE.ConeGeometry(1, 1, 10), solid, trees, true);
  return group;
}
