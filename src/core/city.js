import { getPurpleMountainHeight } from './constants.js';
import * as THREE from 'three';
import { tourLayout } from '../data/tour-layout.js';
import { ridgeMargin } from '../data/jiangbei.js';
import { instances } from './batches.js';
import { makeDistricts, seededRandom } from './districts.js';

export function facadeTexture(lit) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = lit ? '#000' : '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 6; col++) {
      if (lit && (row * 11 + col * 3 + row * col) % 7 > 2) continue;
      ctx.fillStyle = lit ? '#ffcd83' : '#476e84';
      ctx.fillRect(6 + col * 20, 4 + row * 16, 15, 9);
    }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function buildCity(scene) {
  const { buildings, trees, lights, groves } = makeDistricts();
  const box = new THREE.BoxGeometry();
  const facade = new THREE.MeshStandardMaterial({
    map: facadeTexture(false),
    emissiveMap: facadeTexture(true),
    emissive: 0xffbf74,
    emissiveIntensity: 0.04,
    roughness: 0.76,
  });
  const stone = new THREE.MeshStandardMaterial({ color: 0xdad4c4 });
  instances(scene, box, facade, buildings, true);
  const roofs = buildings.flatMap(({ x, z, h, w, d }) => [
    { x, z, y: h - 0.17, w: w + 0.5, d: d + 0.5, h: 0.4 },
    { x, z, y: h + 0.5, w: w * 0.5, d: d * 0.55, h: 1.1 },
  ]);
  instances(scene, box, stone, roofs);

  const crowns = new THREE.MeshStandardMaterial({ flatShading: true });
  const foliage = trees.map(([x, z], i) => {
    const size = 1.55 + (i % 7) * 0.2;
    return {
      x,
      z,
      y: size + 1.35,
      w: size,
      h: size * 1.17,
      d: size,
      color: [0x46744e, 0x65894d, 0xe19337, 0xac542b, 0x416e56][i % 5],
    };
  });
  for (const { x, z, size } of groves) {
    const patch = Math.sin(x / 28 + z / 18) + 0.72 * Math.cos(z / 11);
    const color = patch > 1 ? 0xc45e27 : patch > 0.48 ? 0xdfa434 : patch > 0 ? 0x739343 : 0x2f6946;
    foliage.push({ x, z, y: size * 0.75, w: size, h: size * 1.38, d: size, color });
  }
  // Sample the same height field as the observatory and the mountain mesh.
  const random = seededRandom(228);
  for (let i = 0; i < 2600; i++) {
    const x = 388 + random() * 274;
    const z = -262 + random() * 241;
    const ground = getPurpleMountainHeight(x, z);
    if (ground < 2 || (z > -149 && Math.abs(x - 525) < 32)) continue;
    if (Math.hypot(x - 442, z + 148) < 22 || Math.hypot(x - 528, z + 192) < 12) continue;
    const size = 1.8 + (i % 11) * 0.24;
    const color =
      ground > 75 ? 0x2b563d : Math.sin(x / 13 + z / 19) + random() > 1 ? 0xa96127 : 0x446a35;
    foliage.push({ x, z, y: ground + size * 0.45, w: size, h: size * 1.5, d: size, color });
  }
  const canopy = instances(scene, new THREE.IcosahedronGeometry(1), crowns, foliage, true);
  const posts = trees.map(([x, z]) => ({ x, z, y: 1, w: 0.45, h: 2.6, d: 0.45 }));
  for (const [x, z] of lights) posts.push({ x, z, y: 2, w: 0.25, h: 4.6, d: 0.25 });
  instances(scene, box, new THREE.MeshLambertMaterial({ color: 0x51483c }), posts);
  const lamps = new THREE.MeshBasicMaterial({ color: 0xffe5a1 });
  instances(
    scene,
    new THREE.IcosahedronGeometry(1),
    lamps,
    lights.map(([x, z]) => ({ x, z, y: 4.5, w: 0.85, h: 0.85, d: 0.85 })),
  );

  // One translucent batch for street lighting instead of hundreds of lights.
  const texture = document.createElement('canvas');
  texture.width = texture.height = 64;
  const paint = texture.getContext('2d');
  const pool = paint.createRadialGradient(32, 32, 0, 32, 32, 32);
  pool.addColorStop(0, '#ffac47');
  pool.addColorStop(0.45, '#ef982963');
  pool.addColorStop(1, '#ee902200');
  paint.fillStyle = pool;
  paint.fillRect(0, 0, 64, 64);
  const glow = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(texture),
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pools = instances(
    scene,
    new THREE.PlaneGeometry().rotateX(-Math.PI / 2),
    glow,
    lights.map(([x, z]) => ({ x, z, y: 0.39, w: 29, h: 1, d: 29 })),
  );
  pools.visible = false;
  let season;
  return (mode, night) => {
    pools.visible = night > 0.01;
    glow.opacity = 0.76*night;
    facade.emissiveIntensity = 0.04+night*1.51;
    if(season === mode) return;
    season = mode;
    const tint = new THREE.Color();
    foliage.forEach((tree, i) =>
      canopy.setColorAt(
        i,
        tint.set(mode === 'summer' ? [0x417441, 0x648b3c, 0x297457][i % 3] : tree.color),
      ),
    );
    canopy.instanceColor.needsUpdate = true;
  };
}

// Low-poly ridges behind the landmarks, with a tapered footprint at the edges.
export function buildRidges(scene) {
  const geometry = new THREE.PlaneGeometry(2600, 2050, 180, 145);
  geometry.rotateX(-Math.PI / 2);
  const peaks = [
    [-975, -590, 360, 335, 128],
    [-539, -788, 320, 173, 81],
    [74, -866, 678, 116, 93],
    [706, -846, 537, 128, 120],
    [1140, -162, 135, 569, 115],
    [842, 348, 269, 432, 97],
    [-955, 408, 162, 213, 89],
    [414, 883, 315, 108, 75],
    [64, 864, 238, 129, 54],
    [551, -380, 153, 55, 36],
    [699, 24, 43, 135, 39],
  ];
  // Leave a flat apron around each new site, then blend back into the ridges.
  const parcels = Object.values(tourLayout);
  const pos = geometry.attributes.position;
  const colors = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) - 20,
      z = pos.getZ(i) + 45;
    let height = 0;
    for (const [cx, cz, w, d, h] of peaks) {
      const r = Math.hypot((x - cx) / w, (z - cz) / d);
      if (r < 1) height += (1 - r * r) ** 2 * h;
    }
    height *=
      0.86 + 0.16 * Math.sin(x / 28 + z / 50) + 0.1 * Math.sin(z / 21 - x / 13) + 0.07 * Math.cos(z / 8);
    if (height > 0) {
      height *= THREE.MathUtils.smoothstep(ridgeMargin(x, z), 15, 54);
      for (const site of parcels) {
        const margin = Math.max(Math.abs(x - site.x), Math.abs(z - site.z)) - 40 * site.scale;
        if (margin < 54) height *= THREE.MathUtils.smoothstep(margin, 15, 54);
      }
    }
    pos.setXYZ(i, x, height - 1, z);
    const tint = new THREE.Color(0x497354).lerp(new THREE.Color(0x789894), Math.min(1, height / 130));
    colors.push(tint.r, tint.g, tint.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const hills = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
  );
  hills.receiveShadow = true;
  scene.add(hills);
}
