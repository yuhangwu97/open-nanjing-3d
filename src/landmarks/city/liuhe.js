import * as THREE from 'three';
import relief from '../../data/liuhe-relief.json';
import { model } from '../tours/south-shapes.js';
import { meadowDetails, hiker } from '../tours/liuhe-ridges.js';
import { sailboat } from '../tours/jinniu-lake.js';

// SRTM samples are in metres above sea level. Match the edge to the flat
// street plane and keep the clipped reservoir and its narrow dam clear.
function hillside(site, terrain) {
  const lake = site.id === 'jinniu_lake';
  const { x, z, rows, step } = relief[site.id];
  const nx = rows[0].length - 1, nz = rows.length - 1;
  const heights = rows.map((row, j) => row.map((value, i) => {
    const u = x + i * step, v = z + j * step;
    const radius = Math.hypot(i*2/nx - 1, j*2/nz - 1);
    const fade = 1 - THREE.MathUtils.smoothstep(radius, .57, .98 + .02*Math.cos(i*.7+j*.4));
    if (terrain(u, v) === 1 || (lake && u < 17920 && v < -47640)) return 0;
    return Math.max(0, value - (lake ? 23 : 42)) * fade;
  }));
  // Match the two triangles used to draw each cell, including at a crest.
  function height(u, v) {
    const a = (u - x) / step, b = (v - z) / step;
    if (a < 0 || b < 0 || a >= nx || b >= nz) return 0;
    const i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j;
    const p = heights[j], q = heights[j+1];
    return s + t <= 1
      ? (1-s-t)*p[i] + s*p[i+1] + t*q[i]
      : (s+t-1)*q[i+1] + (1-s)*q[i] + (1-t)*p[i+1];
  }
  return { x, z, step, nx, nz, height, heights };
}

// Blend the foot of each slope back into the land cover. Shared vertices
// keep the lighting continuous across the elevation samples.
function slope(hill, lake, terrain) {
  const { x, z, step, nx, nz, heights } = hill;
  const positions = [], indices = [], colors = [];
  const tone = new THREE.Color(), base = new THREE.Color();
  const ridge = new THREE.Color(lake ? 0x56824b : 0xc2bc64);
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const u = x + i*step, v = z + j*step, h = heights[j][i];
      const cover = terrain(u,v);
      const light = .14 * Math.sin(i*.45+j*.57) + .08 * Math.cos(j*.54-i*.2);
      base.set(cover === 3 ? 0x79a979 : cover === 1 ? 0x4096ad : 0xdcd6bd);
      tone.set(lake ? 0x335f46 : 0x739447);
      tone.lerp(ridge, THREE.MathUtils.clamp(h / (lake ? 135 : 68) + light, 0, 1));
      base.lerp(tone, THREE.MathUtils.smoothstep(h, 0, 12));
      colors.push(base.r, base.g, base.b);
      positions.push(u, h - .08, v);
      if (!i || !j) continue;
      const d = j*(nx+1)+i, b = d-nx-1, a = b-1, c = d-1;
      if (h || heights[j-1][i] || heights[j][i-1] || heights[j-1][i-1])
        indices.push(a,c,b, c,d,b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.receiveShadow = true;
  return mesh;
}

function nearPath(paths, u, v, clearance) {
  return paths.some(([px,pz,dx,dz]) => {
    const k = THREE.MathUtils.clamp(((u-px)*dx + (v-pz)*dz)/(dx*dx + dz*dz), 0, 1);
    return (u-px-k*dx)**2 + (v-pz-k*dz)**2 < clearance**2;
  });
}

function landscape(kit, site, hill, roads, terrain) {
  const { x, z, step, nx, nz, height } = hill;
  const { quad, tree, random } = kit;
  const lake = site.id === 'jinniu_lake';
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      for (let t = 0; t < (lake ? 5 : 2); t++) {
        const u = x+(i+random())*step, v = z+(j+random())*step, y = height(u, v);
        if (y < 2 || (!lake && (terrain(u,v) !== 3 || y > 53))) continue;
        if (nearPath(roads, u, v, 10)) continue;
        tree(u, y - .7, v, 3.2 + random()*4);
      }
    }
  }
  // Drape the mapped switchbacks and the illustrated meadow path on the
  // same triangles as the walker's feet. Keep the road's original width.
  function ribbon(px, pz, dx, dz, width, color) {
    const len = Math.hypot(dx, dz), n = Math.ceil(len / 5);
    const edge = (s, i) => {
      const u = px + dx*i/n + s*dz*width/(2*len);
      const v = pz + dz*i/n - s*dx*width/(2*len);
      return [u, height(u, v) + .22, v];
    };
    for (let i = 0; i < n; i++) quad(edge(-1,i), edge(-1,i+1), edge(1,i+1), edge(1,i), color);
  }
  for (const [px,pz,dx,dz,w] of roads) ribbon(px, pz, dx, dz, w, w >= 6 ? 0x687477 : 0xc9b18a);
  if (lake) return;
  const trail = [[-1870,-46927], [-1688,-46889], [-1466,-46732], [-1362,-46792],
    [-1174,-47039], [-1032,-47093], [-814,-47052], [-712,-47021], [site.x-24,site.z-11]];
  trail.slice(1).forEach(([u,v], i) => {
    const [px,pz] = trail[i];
    ribbon(px,pz,u-px,v-pz,3.2,0xe2c28c);
  });
  for (const [u,v] of trail.slice(2)) hiker(kit, u, height(u,v)+.22, v, 0xad3c2d, .2);
}

// The dam supplies its own rails and lighting. Reserve both shoulders as
// well as the roadway so automatic shops and cars cannot fill the lake view.
export function onJinniuDam(x, z) {
  return x >= 17128 && x <= 17912 && Math.abs(z + 47685) < 32;
}

function damAndBoats(kit) {
  const { block, line, puff } = kit;
  // The long straight part of the dam runs between these two road nodes.
  const at = (t, y, offset) => [17149+729*t, y, -47686+2*t+offset];
  block(...at(.5, .09, 0), 730, .15, 8, 0x867d6d, -2/729);
  for (let i = 0; i < 162; i++) {
    for (const side of [-3.7,3.7]) {
      block(...at(i/162,.7,side), .3, 1.4, .3, 0xc2b395);
      for (const h of [.64,1.27]) line(at(i/162,h,side),at((i+1)/162,h,side),.08,0xebe0bf);
    }
    if (i % 6 === 0) {
      block(...at(i/162,3.1,3.5), .24, 6.2, .24, 0x415457);
      puff(...at(i/162,6.3,3.5), .52, .68, .52, 0xffedbe);
    }
  }
  for (const [x,z,c] of [[17160,-48200,0x137c9c],[17380,-47936,0xf6b138],
    [17580,-48170,0xed572d],[17720,-48010,0x13947c],[18060,-48330,0xf4ab29],
    [17840,-47730,0xad4126],[17897,-47780,0x1a88a3]]) {
    sailboat(kit, x, z, 2.25, .43, c);
    kit.ripples(x,.23,z,46,21,26);
  }
}

// Blend the stone forest into the surrounding park, leaving the mapped
// path on its east side and the view from the south unobstructed.
function stoneForest(site, terrain, paths) {
  const patch = model(({ tree, random, triangle, block, puff }) => {
    const edge = i => {
      const a = i * Math.PI / 32;
      const r = 34 + 3*Math.cos(3*a) + 2*Math.sin(8*a);
      return [r*Math.sin(a), .012, r*.74*Math.cos(a)-3];
    };
    for (let i = 0; i < 64; i++) {
      const a = edge(i), b = edge(i+1);
      triangle(a, b, [0,.012,-3], 0x8c9e55);
      if (i % 2 === 0 && Math.abs(a[0]) > 3) puff(a[0], .18, a[2], 1.5, .57, 1.3, 0x769143, i);
    }
    for (let i = 0; i < 420; i++) {
      const x = 236*random()-144, z = 240*random()-125;
      if ((Math.abs(x) < 40 && Math.abs(z) < 37) || (z > 0 && Math.abs(x) < 12)) continue;
      const u = x + site.x, v = z + site.z;
      if (terrain(u,v) !== 3 || nearPath(paths, u, v, 5.5)) continue;
      tree(x,0,z,2 + random()*3.3);
    }
    for (let i = 0; i < 53; i++) {
      block(0,.045,20.3+i,3.2,.075,.98, i%3 ? 0xc6b08d : 0xd8c496);
      if (i%5 === 0) for (const s of [-1,1]) puff(s*2.7,.25,20.3+i,.94,.63,.83,0x708946);
    }
  }, null);
  patch.position.set(site.x,0,site.z);
  return patch;
}

export function liuheHills(group, data, terrain, sites) {
  const forest = sites.find(site => site.id === 'guizi_mountain');
  const paths = [];
  for (const road of data.roads) {
    if (Math.abs(road[1]-forest.x) > 400 || Math.abs(road[2]-forest.z) > 400) continue;
    for (let i = 3; i < road.length; i += 2) {
      const x = road[i-2], z = road[i-1];
      paths.push([x,z,road[i]-x,road[i+1]-z]);
    }
  }
  group.add(stoneForest(forest, terrain, paths));
  const hills = sites.filter(site => relief[site.id]).map(site => {
    const hill = hillside(site, terrain);
    const { x, z, nx, nz, step, height } = hill;
    const roads = [];
    for (const path of data.roads) {
      for (let i = 3; i < path.length; i += 2) {
        const u = path[i-2], v = path[i-1], dx = path[i]-u, dz = path[i+1]-v;
        if (Math.max(v,v+dz) < z || Math.min(v,v+dz) > z+nz*step ||
            Math.max(u,u+dx) < x || Math.min(u,u+dx) > x+nx*step || (!dx && !dz)) continue;
        if (height(u,v) || height(u+dx,v+dz) || height(u+dx/2,v+dz/2)) roads.push([u,v,dx,dz,path[0]]);
      }
    }
    group.add(slope(hill, site.id === 'jinniu_lake', terrain));
    group.add(model(kit => {
      landscape(kit, site, hill, roads, terrain);
      if (site.id === 'jinniu_lake') damAndBoats(kit);
    }, null));
    if (site.id === 'lian_shan') {
      const summit = model(kit => {
        meadowDetails({ ...kit, tri: kit.triangle }, (u,v) => height(site.x+u, site.z+v));
      }, null);
      summit.position.set(site.x,0,site.z);
      group.add(summit);
    }
    return height;
  });
  return (x,z) => {
    if (z > -45500) return 0;
    for (const height of hills) {
      const y = height(x,z);
      if (y) return y;
    }
    return 0;
  };
}
