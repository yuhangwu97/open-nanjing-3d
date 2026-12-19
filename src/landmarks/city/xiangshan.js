import * as THREE from 'three';
import { seededRandom } from '../../core/districts.js';
import { craft } from '../craft.js';

// Keep the actual reservoir outline on the street map. Its anchor lies in
// open water, so the shore can be selected without a fragile polygon index.
function contains(ring, x, z) {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[i + 1], b = ring[j + 1];
    if ((a > z) !== (b > z) && x < ring[i] + (ring[j] - ring[i]) * (z - a) / (b - a)) inside = !inside;
  }
  return inside;
}

// The path node on the south shore is (11,189) in this frame. The deck
// length and the planting are illustrative. Keep the water mask intact.
function boardwalk({ block, line }) {
  const timber = 0x84472d;
  const point = (i, r, h) => [11 + r * Math.sin(i * Math.PI/32), h, 125 + r * Math.cos(i * Math.PI/32)];
  for (let i = 0; i < 64; i++) {
    const [x, y, z] = point(i + .5, 13, 1.1);
    block(x, y, z, 1.63, .6, 6, i % 3 ? 0xd2a171 : 0xc08750, (i + .5)*Math.PI/32);
    for (const r of [10, 16]) {
      if (r === 16 && (i < 2 || i >= 62)) continue;
      if (!(i % 2)) line(point(i, r, 0), point(i, r, 2.55), .16, timber);
      line(point(i, r, 2.5), point(i + 1, r, 2.5), .12, timber);
    }
  }
  for (let i = 0; i < 48; i++) {
    block(11, 1.08-i*.02, 141+i, 6.2, .55, 1.02, i % 2 ? 0xd2a171 : 0xc48b56);
    if (!(i % 3)) for (const x of [8, 14]) block(x, 1.3-i*.01, 141+i, .34, 2.6-i*.02, .34, timber);
  }
  for (const x of [8, 14]) line([x, 2.5, 141], [x, 1.54, 189], .13, timber);
}

export function xiangshanPark(site, data, terrain) {
  const group = new THREE.Group();
  group.position.set(site.x, .12, site.z);
  const reservoir = data.water.find(([ring]) => contains(ring, site.x, site.z));
  if (!reservoir) return group;
  const ring = reservoir[0], random = seededRandom(611);
  const points = [];
  for (let i = 0; i < ring.length; i += 2) {
    points.push(new THREE.Vector2(ring[i] - site.x, site.z - ring[i + 1]));
  }
  const water = new THREE.ShapeGeometry(new THREE.Shape(points)).rotateX(-Math.PI/2);
  // Separate the lake from the map plane even at the high regional camera.
  group.add(new THREE.Mesh(water, new THREE.MeshStandardMaterial({
    color: 0x339e9f, roughness: .43, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  })));
  craft(group, kit => {
    const { block, puff } = kit;
    boardwalk(kit);
    // Follow the mapped footpaths rather than offsetting the water polygon
    // across the two narrow inlets at the north end.
    for (const road of data.roads) {
      if (road[0] > 3) continue;
      for (let i = 3; i < road.length; i += 2) {
        const x = road[i] - site.x, z = road[i+1] - site.z;
        const u = road[i-2] - site.x, v = road[i-1] - site.z;
        if (Math.max(Math.abs(x), Math.abs(u)) > 395 || Math.max(Math.abs(z), Math.abs(v)) > 348) continue;
        block((x+u)/2, .02, (z+v)/2, 2.7, .12, Math.hypot(x-u,z-v)+.65, 0xd8b583, Math.atan2(x-u,z-v));
      }
    }
    for (let i = 1; i < points.length; i++) {
      const a = points[i-1], b = points[i];
      const length = a.distanceTo(b);
      if (!length) continue;
      const dx = (b.x-a.x)/length, dz = (a.y-b.y)/length;
      for (let d = 0; d < length; d += 4.5) {
        const x = a.x + d*dx, z = -a.y + d*dz;
        if (Math.abs(x-11) < 6 && z > 125) continue;
        puff(x, .4, z, 2.5, 1.2, 2.5, random() < .33 ? 0xb3aa87 : 0x88a35a, d);
        for (const offset of [7, 16, 32]) {
          if (offset > 7 && random() < .27) continue;
          const distance = offset * (1 + .9*random()), u = x + distance*dz, v = z - distance*dx;
          if ((Math.abs(u-11) < 7 && v > 125) || terrain(site.x+u, site.z+v) !== 3) continue;
          const r = 2.3 + 3.6*random();
          block(u, r*.6, v, .75, r*1.2, .75, 0x79583b);
          puff(u, r*1.65, v, r, r*1.28, r, [0x468258,0x70954f,0x385e44,0x9ba753,0xbf7338][Math.floor(5*random())], d);
        }
        if (random() < .5) block(x - dz*8, .17, z + dx*8, 3+random()*4, .05, .28, 0x8ad7bc);
      }
    }
  });
  return group;
}
