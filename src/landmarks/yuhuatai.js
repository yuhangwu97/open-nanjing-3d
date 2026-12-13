import * as THREE from 'three';
import { instances } from '../core/batches.js';

function inscription() {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 1728;
  const c = canvas.getContext('2d');
  c.font = 'bold 164px "Kaiti SC","STKaiti",serif';
  c.textAlign = 'center';
  c.fillStyle = '#ffda85';
  c.shadowColor = '#281909';
  c.shadowBlur = 5;
  for (const [i, ch] of [...'雨花台烈士纪念碑'].entries()) c.fillText(ch, 96, 170 + 208 * i);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 22.5),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  face.position.set(0, 20.6, 2.12);
  return face;
}

// Local +Z faces down the processional axis towards the reflecting pool.
export function createYuhuatai() {
  const site = new THREE.Group();
  const stone = [],
    trees = [];
  const grey = 0x898e91,
    pale = 0xcacac4,
    dark = 0x484f54;
  const box = (x, y, z, w, h, d, color) => stone.push({ x, y, z, w, h, d, color });
  box(0, 0.03, 5, 39, 0.12, 36, pale);
  for (let i = 0; i < 12; i++)
    box(0, 0.23 + i * 0.28, 0, 34 - i * 0.83, 0.28, 31 - i * 0.96, i % 2 ? 0xabaeab : pale);
  box(0, 4.3, 0, 16, 1.7, 12, dark);
  box(0, 5.35, 0, 16.6, 0.4, 12.6, pale);
  box(0, 5.96, 0, 10, 0.85, 8, grey);
  box(0, 21.8, 0, 6, 31, 4.2, 0x646b72);
  for (const sign of [-1, 1]) {
    box(sign * 3.34, 21.8, 0, 0.7, 31, 4.9, grey);
    box(sign * 3.95, 21.3, 0, 0.6, 30, 3.6, pale);
    box(sign * 4.65, 20.3, 0, 0.8, 28, 2.2, grey);
    for (let i = 0; i < 8; i++) box(sign * (3.7 + i * 0.34), 6.6 + i * 0.58, 0, 0.32, 0.78, 5.3, pale);
    // Terraced flanks and paired rows of evergreens.
    for (let row = 0; row < 2; row++)
      for (let j = 0; j < 13; j++) {
        const x = sign * (21 + row * 4),
          z = -10 + j * 5;
        box(x, 1.2, z, 0.45, 2.4, 0.45, 0x564538);
        for (let k = 0; k < 3; k++)
          trees.push({
            x,
            y: 3.8 + k * 1.4,
            z,
            w: 1.95 - k * 0.39,
            h: 5,
            d: 1.95 - k * 0.39,
            color: [0x174a3d, 0x215b43, 0x2c664a][k],
          });
      }
    for (let i = 0; i < 8; i++) {
      box(sign * 14, 1.9 - i * 0.2, 10 + i * 0.8, 1, 0.8, 1, grey);
      box(sign * 14, 2.4 - i * 0.2, 10 + i * 0.8, 1.1, 0.24, 1.1, pale);
    }
  }
  // Faceted cap with a raised central flame and two folded wings.
  const cap = new THREE.Shape();
  cap.moveTo(-5, 35);
  for (const [x, y] of [
    [-5.7, 41],
    [-2.4, 39.8],
    [-1, 42],
    [0, 43],
    [1, 41],
    [2.4, 40],
    [5.7, 41],
    [5, 35],
  ])
    cap.lineTo(x, y);
  cap.closePath();
  const crown = new THREE.Mesh(
    new THREE.ExtrudeGeometry(cap, {
      depth: 5,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 1,
    }),
    new THREE.MeshStandardMaterial({ color: grey }),
  );
  crown.position.z = -2.5;
  site.add(crown, inscription());
  box(0, 34.6, 0, 8.5, 0.45, 5.3, pale);
  for (let j = 0; j < 18; j++) box(0, 0.045, 23.5 + j * 1.6, 15, 0.09, 1.57, j % 2 ? pale : 0xbcbebb);
  // Joints stop at the polished central stone bearing the dedication.
  for (const s of [-1,1]) {
    for (let i=0; i<12; i++) {
      const y=7.8+2.25*i;
      box(s*3.34,y,2.455,.7,.045,.045,dark);
      box(s*4.65,y,1.115,.76,.045,.048,dark);
      box(s*5.06,y,0,.04,.045,2.2,dark);
    }
    box(s*2.88,20.43,2.122,.085,26.9,.055,pale);
    box(s*9.3,.47,36,1.36,.94,32,0x244a37);
    for (let j=0; j<16; j++) box(s*9.3,.98,21+2*j,1.42,.32,1.94,0x386448);
    for (let i=0;i<6;i++) box(s*(.42+i*.73),37.5,2.65,.22,4.32-i*.23,.2,pale);
  }
  for (const y of [4.98,5.81,6.28]) box(0,y,0,y<5 ? 16.42 : 10.4,.14,y<5 ? 12.38 : 8.4,pale);
  instances(site, new THREE.BoxGeometry(), new THREE.MeshStandardMaterial(), stone, true);
  instances(site, new THREE.ConeGeometry(1, 1, 9), new THREE.MeshLambertMaterial(), trees, true);
  return site;
}

// The street map already has the pool in its water mask.
export function createMemorialAxis() {
  const group = new THREE.Group(),
    model = createYuhuatai();
  model.name = 'street-model';
  group.add(model);
  for (const [w, h, d, color] of [
    [36, 0.25, 69, 0xbcc3bf],
    [32, 0.29, 65, 0x448190],
  ]) {
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.2 }),
    );
    pool.position.z = 88;
    group.add(pool);
  }
  return group;
}
