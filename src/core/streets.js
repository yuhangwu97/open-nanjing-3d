import { bridgePath } from '../data/bridge.js';
import { lakeScene } from '../landmarks/city/lake.js';
import { xiangshanPark } from '../landmarks/city/xiangshan.js';
import { liuheHills, onJinniuDam } from '../landmarks/city/liuhe.js';
import { qinhuaiBank } from '../landmarks/city/qinhuai-bank.js';
import { oldQuarter } from '../landmarks/city/streetscape.js';
import { hillTemple } from '../landmarks/city/temple.js';
import { parkHeight, onQuay, onLakePath } from '../data/sights.js';
import { mausoleumPark } from '../landmarks/zhongshan/park.js';
import { mingPark } from '../landmarks/zhongshan/ming.js';
import { villaPark } from '../landmarks/zhongshan/villa.js';
import { musicPark, doveFlight } from '../landmarks/zhongshan/music.js';
import { toSite } from '../data/zhongshan.js';
import { riverBridge } from './river-bridge.js';
import { storefronts } from './market.js';
import { occupyMarket, market } from '../data/market.js';
import { trafficSignals } from './signals.js';
import { bounds, inMap, originalBounds } from '../data/banks.js';
import { planeTrees } from './wutong.js';
import { streetLife } from './street-life.js';
import { stationEntrance } from './station.js';
import { gardens, clearView } from './gardens.js';
import { streetModels, occupies } from '../data/places.js';
import { onCampus } from '../data/campuses.js';
import { avenues } from './avenues.js';
import * as THREE from 'three';
import { facadeTexture } from './city.js';
import { instances } from './batches.js';
import { closest, SCALE } from './street-coordinates.js';

export { closest, SCALE };
function polygons(ctx, data, fill, seamWidth = 0) {
  // Only seal pairs of matching clipped edges. Expanding every polygon
  // would cover narrow roads and change the wet/dry shoreline mask.
  const edges = new Set();
  const joins = new Path2D();
  ctx.fillStyle = fill;
  for (const rings of data) {
    ctx.beginPath();
    for (const points of rings) {
      // Rings in the tiles omit the closing vertex. Start at the last
      // one so that the join check also sees the closing segment.
      ctx.moveTo(points.at(-2), points.at(-1));
      for (let i = 0; i < points.length; i += 2) {
        const x = points[i],
          z = points[i + 1],
          a = points.at(i - 2),
          b = points.at(i - 1);
        ctx.lineTo(x, z);
        if (!seamWidth || (a !== x && b !== z) || Math.abs(x - a) + Math.abs(z - b) < 40) continue;
        const key =
          x === a
            ? [x, Math.min(z, b), x, Math.max(z, b)].join()
            : [Math.min(x, a), z, Math.max(x, a), z].join();
        if (edges.has(key)) {
          joins.moveTo(a, b);
          joins.lineTo(x, z);
        } else edges.add(key);
      }
      ctx.closePath();
    }
    ctx.fill('evenodd');
  }
  if (seamWidth) {
    ctx.strokeStyle = fill;
    ctx.lineWidth = seamWidth;
    ctx.stroke(joins);
  }
}

async function ground(base, group, data, route, progress) {
  // Preserve central-city shoreline and walking masks. Extending one
  // 4096px texture across 97 km would wash out small bridges downtown.
  const { east, north } = originalBounds;
  const sheets = [
    { area: originalBounds, cols: 4096, rows: 4096 },
    { area: { ...bounds, south: north }, cols: 3072, rows: 2304 },
    { area: { ...bounds, west: east, north }, cols: 512, rows: 3712 },
  ].map(sheet => ({ ...sheet, roads: [], water: [], green: [] }));
  const sheetAt = (x, z) => sheets[z < north ? 1 : x > east ? 2 : 0];
  // Geometries are clipped to tile edges. Pick a vertex off the seams,
  // including for segments whose first point lies on a panel boundary.
  function assign(key, item, coords, start) {
    for (let i = start; i < coords.length; i += 2) {
      const x = coords[i], z = coords[i + 1];
      if ((x !== east && z !== north) || i === coords.length - 2) {
        sheetAt(x, z)[key].push(item);
        return;
      }
    }
  }
  for (const road of data.roads) assign('roads', road, road, 1);
  for (const key of ['water', 'green']) for (const polygon of data[key]) assign(key, polygon, polygon[0], 0);
  const avenueStarts = data.names.filter((line) => line[0] === '陵园路');
  const surface = [];
  for (const [index, sheet] of sheets.entries()) {
    await progress('正在绘制道路和水系 ' + (index + 1) + '/' + sheets.length + '…');
    sheet.sample = groundSheet(base, group, sheet, route, avenueStarts, surface);
    delete sheet.roads;
    delete sheet.water;
    delete sheet.green;
  }
  return { surface, terrain: (x, z) => sheetAt(x, z).sample(x, z) };
}

function groundSheet(base, group, data, route, avenueStarts, surface) {
  const { cols, rows, area: { west, east, north, south } } = data;
  const width = east - west, depth = south - north;
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.scale(cols / width, rows / depth);
  c.translate(-west, -north);
  c.fillStyle = '#dcd6bd';
  c.fillRect(west, north, width, depth);
  polygons(c, data.green, '#79a979');
  polygons(c, data.water, '#4096ad', 2 * Math.max(width / cols, depth / rows));
  c.lineJoin = c.lineCap = 'round';
  const first = surface.length, stripes = [];
  for (const line of data.roads) {
    const avenue = line[0] === 8 && avenueStarts.some((a) => a[1] === line[1] && a[2] === line[2]);
    const w = line[0];
    c.beginPath();
    c.moveTo(line[1], line[2]);
    for (let i = 3; i < line.length; i += 2) {
      const x = line[i],
        z = line[i + 1],
        dx = x - line[i - 2],
        dz = z - line[i - 1];
      const len = Math.hypot(dx, dz);
      if (!len) continue;
      const elevated = route.height(x - dx / 2, z - dz / 2) > 1 && w >= 6;
      if (elevated) c.moveTo(x, z);
      else c.lineTo(x, z);
      const road = {
        avenue,
        x: x - dx / 2,
        z: z - dz / 2,
        y: 0.04,
        angle: Math.atan2(dx, dz),
        w,
        h: 1,
        d: len + 0.4,
      };
      surface.push({ ...road, elevated, color: w >= 10 ? 0x465464 : w >= 6 ? 0x697678 : 0xbab49e });
      if (!elevated && w >= 8) stripes.push({ ...road, y: 0.09, w: 0.26, d: len });
    }
    c.strokeStyle = w >= 10 ? '#4d5b62' : w >= 6 ? '#6d797c' : '#bdb8a5';
    c.lineWidth = Math.max(w, 3);
    c.stroke();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth)
      .rotateX(-Math.PI / 2)
      .translate((west + east) / 2, 0, (north + south) / 2),
    new THREE.MeshLambertMaterial({ map }),
  );
  ground.receiveShadow = true;
  base.add(ground);
  const plane = new THREE.PlaneGeometry().rotateX(-Math.PI / 2);
  const roadMat = new THREE.MeshLambertMaterial({
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  // Split the large road network into spatial batches for street-level culling.
  function drawRoads(parent, geo, material, rows) {
    const buckets = new Map();
    for (const row of rows) {
      const key = Math.floor(row.x / 1750) * 100 + Math.floor(row.z / 1750);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(row);
    }
    for (const batch of buckets.values()) instances(parent, geo, material, batch);
  }
  drawRoads(
    group,
    plane,
    roadMat,
    surface.slice(first).filter((r) => !r.elevated),
  );
  drawRoads(
    group,
    plane,
    new THREE.MeshBasicMaterial({
      color: 0xf6cf83,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    stripes,
  );
  // Read water from the finished map so that bridges stay traversable.
  const rgb = c.getImageData(0, 0, cols, rows).data;
  const mask = new Uint8Array(cols * rows);
  for (let i = 0; i < mask.length; i++) {
    const r = rgb[i * 4],
      b = rgb[i * 4 + 2];
    mask[i] = b - r > 55 ? 1 : r < 115 && b > r ? 2 : rgb[i * 4 + 1] - r > 28 ? 3 : 0;
  }
  return (x, z) => mask[Math.floor((z - north) * rows / depth) * cols + Math.floor((x - west) * cols / width)];
}

const parks = { zhongshan: mausoleumPark, mingxiaoling: mingPark, meiling: villaPark, music: musicPark };

// A mapped building can occupy a passage which is traversable in the new model.
// Clear those footprints independently of pedestrian collision checks.
function replacesBuilding(p, x, z, halfWidth, halfDepth) {
  if (p.clears) {
    if (Math.abs(x - p.x) > 1500 || Math.abs(z - p.z) > 900) return false;
    const local = toSite(p, x, z);
    if (p.blocks) {
      const c = Math.abs(Math.cos(p.angle)), s = Math.abs(Math.sin(p.angle));
      return p.clears(local.x, local.z, halfWidth * c + halfDepth * s, halfWidth * s + halfDepth * c);
    }
    return p.clears(local.x, local.z);
  }
  if (!parks[p.id]) return occupies(p, x, z);
  if (Math.abs(x - p.x) > 80 || Math.abs(z - p.z) > 680) return false;
  const { x: u, z: v } = toSite(p, x, z);
  if (p.id === 'zhongshan')
    return (Math.abs(u) < 17 && v > -32 && v < 261) || (Math.abs(u) < 9 && Math.abs(v - 665) < 4);
  if (p.id === 'mingxiaoling')
    return (Math.abs(u) < 39 && Math.abs(v) < 16) || (Math.abs(u) < 15 && v > 210 && v < 270);
  return occupies(p, x, z);
}

function buildings(group, data, terrain) {
  const map = facadeTexture(false),
    lit = facadeTexture(true);
  for (const tex of [map, lit]) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const walls = new THREE.MeshLambertMaterial({
    map,
    vertexColors: true,
    emissiveMap: lit,
    emissive: 0xffc572,
    side: THREE.DoubleSide,
  });
  const roof = new THREE.MeshLambertMaterial({ color: 0xd3d0c1, side: THREE.DoubleSide });
  const cells = new Map();
  const chunks = new Map();
  const colors = [0xb3cad5, 0xf8e3ce, 0xe5dbc7, 0xa9babb, 0xf9efdc].map((v) => new THREE.Color(v));
  for (const line of data) {
    const pts = [];
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    for (let i = 1; i < line.length; i += 2) {
      const x = line[i],
        z = line[i + 1];
      if (pts.length && x === pts.at(-1).x && z === pts.at(-1).y) continue;
      pts.push(new THREE.Vector2(x, z));
      minX = Math.min(x, minX);
      maxX = Math.max(x, maxX);
      minZ = Math.min(z, minZ);
      maxZ = Math.max(z, maxZ);
    }
    if (pts.length < 3) continue;
    const cx = (minX + maxX) / 2,
      cz = (minZ + maxZ) / 2;
    // Reserve the illustrated shopfronts along the market lane.
    if (minX < market.x + 14 && maxX > market.x - 14 && minZ < market.z + 27 && maxZ > market.z - 27)
      continue;
    // Some long low station footprints are mapped above surface roads.
    if (
      line[0] <= 8 &&
      Math.max(maxX - minX, maxZ - minZ) > 80 &&
      (terrain(cx, cz) === 2 ||
        Math.max(maxX - minX, maxZ - minZ) > 10 * Math.min(maxX - minX, maxZ - minZ))
    )
      continue;
    if (
      streetModels.some(
        (p) =>
          p.id &&
          (replacesBuilding(p, cx, cz, (maxX - minX) / 2, (maxZ - minZ) / 2) ||
            Math.hypot(
              p.x - THREE.MathUtils.clamp(p.x, minX, maxX),
              p.z - THREE.MathUtils.clamp(p.z, minZ, maxZ),
            ) < p.radius),
      )
    )
      continue;
    const chunk = Math.floor(minX / 800) * 256 + Math.floor(minZ / 800);
    if (!chunks.has(chunk)) chunks.set(chunk, { vertices: [], uv: [], tints: [], tops: [] });
    const { vertices, uv, tints, tops } = chunks.get(chunk);
    const height = line[0],
      color = colors[Math.abs(minX + minZ) % colors.length];
    for (const face of THREE.ShapeUtils.triangulateShape(pts, [])) {
      for (const j of face) tops.push(pts[j].x, height, pts[j].y);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length];
      const u = a.distanceTo(b) / 17,
        v = height / 26;
      vertices.push(
        a.x,
        0,
        a.y,
        b.x,
        0,
        b.y,
        a.x,
        height,
        a.y,
        b.x,
        0,
        b.y,
        b.x,
        height,
        b.y,
        a.x,
        height,
        a.y,
      );
      uv.push(0, 0, u, 0, 0, v, u, 0, u, v, 0, v);
      for (let j = 0; j < 6; j++) tints.push(color.r, color.g, color.b);
    }
    for (let i = Math.floor(minX / 50); i <= Math.floor(maxX / 50); i++)
      for (let j = Math.floor(minZ / 50); j <= Math.floor(maxZ / 50); j++) {
        const key = i * 2048 + j;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(pts);
      }
  }
  for (const { vertices, uv, tints, tops } of chunks.values()) {
    for (const [positions, material] of [
      [vertices, walls],
      [tops, roof],
    ]) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      if (material === walls) {
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
  }
  return {
    walls,
    inside(x, z) {
      const nearby = cells.get(Math.floor(x / 50) * 2048 + Math.floor(z / 50));
      return nearby?.some((ring) => {
        let hit = false;
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const a = ring[i],
            b = ring[j];
          if (a.y > z !== b.y > z && x < ((b.x - a.x) * (z - a.y)) / (b.y - a.y) + a.x) hit = !hit;
        }
        return hit;
      });
    },
  };
}

export async function makeStreets(data, landmarks, progress = () => {}) {
  const base = new THREE.Group();
  base.scale.setScalar(SCALE);
  const group = new THREE.Group();
  base.add(group);
  const route = bridgePath(data.names);
  const { terrain, surface } = await ground(base, group, data, route, progress);
  await progress('正在生成山地和街区…');
  const hillHeight = liuheHills(group, data, terrain, streetModels);
  const { walls, inside } = buildings(group, data.buildings, terrain);
  await progress('正在布置地标…');
  const siteUpdates = [];
  const custom = {
    xuanwu: lakeScene,
    fuzimiao: qinhuaiBank,
    laomendong: oldQuarter,
    jiming: hillTemple,
  };
  let flock;
  for (const p of streetModels) {
    if (p.id === 'lian_shan' || p.id === 'jinniu_lake') continue;
    if (p.id === 'xiangshan_lake') {
      group.add(xiangshanPark(p, data, terrain));
      continue;
    }
    if (custom[p.id]) {
      const { group: model, update } = custom[p.id](landmarks[p.id], data.names, terrain);
      model.position.set(p.x, 0.15, p.z);
      model.rotation.y = p.angle;
      group.add(model);
      if (update) siteUpdates.push({ p, update });
      continue;
    }
    if (p.id === 'bridge') continue;
    if (parks[p.id]) {
      const model = parks[p.id]();
      model.position.set(p.x, 0.15, p.z);
      model.rotation.y = p.angle;
      if (p.id === 'music') {
        const fly = doveFlight(model);
        flock = (x, z, dt) => {
          if (Math.hypot(x - p.x, z - p.z) < 220) fly(dt);
        };
        fly(0);
      }
      group.add(model);
      continue;
    }
    const source = p.id === 'gulou' ? landmarks.zifeng.getObjectByName('gulou') : landmarks[p.id];
    if (!source) continue;
    const model = (source.getObjectByName('street-model') || source).clone();
    // A distant atlas batch may have reduced its visible count. The copy has
    // independent transforms and no atlas distance callback.
    if (p.id === 'research_park' || p.id === 'medicine_valley' || p.id === 'guizi_mountain') {
      model.traverse(mesh => {
        if (mesh.isInstancedMesh) mesh.count = mesh.instanceMatrix.count;
      });
    }
    if (p.id === 'zifeng') model.getObjectByName('gulou')?.removeFromParent();
    if (p.id === 'citywall') {
      model.getObjectByName('illustrated-moat')?.removeFromParent();
      model.getObjectByName('illustrated-bridge')?.removeFromParent();
      for (const child of [...model.children]) if (child.name === 'wing') child.removeFromParent();
    }
    model.position.set(p.x, 0.15, p.z);
    model.scale.setScalar(p.scale);
    // Hide the atlas plinth just under the park, leaving the pond above it.
    if (p.id === 'guizi_mountain') model.position.y = -.61 * p.scale;
    if (p.angle) model.rotation.y = p.angle;
    if (p.id === 'zifeng') model.scale.set(1.8, p.scale, 1.8);
    if (p.id === 'citywall') model.scale.set(1.45, 2, 2);
    if (p.id === 'memorial') model.scale.set(1.65, 2, 1.8);
    group.add(model);
  }
  const bridge = riverBridge(group, route, terrain);
  const groundAt = (x, z) => hillHeight(x, z) || route.height(x, z) || parkHeight(x, z);
  const free = (x, z) =>
    inMap(x, z, 3) &&
    (terrain(x, z) !== 1 || bridge.route.onDeck(x, z) || onQuay(x, z) || onLakePath(x, z) || onCampus(x, z)) &&
    !route.railing(x, z) &&
    !inside(x, z) &&
    !occupyMarket(x, z) &&
    !streetModels.some((p) => occupies(p, x, z));
  const displayEntrance = stationEntrance(group, free);
  let entrance;
  function station(...args) {
    entrance = displayEntrance(...args);
    return entrance?.yaw;
  }
  // Campus grounds supply their own avenues and planting, including over the
  // street extract's small waterways. Keep generated street furniture outside.
  const outside = (x, z) => !onJinniuDam(x, z) && !onCampus(x, z) && free(x, z);
  const canopy = planeTrees(group, surface, outside);
  await progress('正在连接路口与车道…');
  const signals = trafficSignals(group, surface);
  const traffic = streetLife(group, surface, outside, signals, groundAt);
  const plantings = gardens(group, terrain, outside);
  const shops = storefronts(
    group,
    surface,
    (x, z) => terrain(x, z) === 0 && outside(x, z) && signals.clear(x, z) && clearView(x, z),
  );
  const passable = (x, z) => free(x, z) && !shops.inside(x, z);
  const streetscape = avenues(
    group,
    surface,
    (x, z) => terrain(x, z) === 0 && outside(x, z) && clearView(x, z) && signals.clear(x, z),
  );
  let nearestCar;
  function detail(walking, x, z, night, summer, dt, yaw, altitude) {
    // At the full network scale a lane is less than one pixel wide. The
    // three base maps already contain the roads, lakes and vegetation.
    group.visible = walking || altitude < 6000;
    if (!group.visible) {
      nearestCar = null;
      return;
    }
    for (const { p, update } of siteUpdates) if (Math.hypot(x - p.x, z - p.z) < 2100) update(night, dt);
    flock?.(x, z, dt);
    bridge.update(x, z, night, dt);
    plantings(night, summer);
    signals.update(walking, x, z, dt);
    nearestCar = traffic(walking, x, z, dt, night);
    canopy(walking, x, z, summer, dt, night);
    streetscape(walking, x, z, night, summer, entrance);
    return shops(walking, x, z, night, dt, entrance, yaw);
  }
  const landing = (x, z) =>
    closest(
      data.roads,
      x,
      z,
      (a, b) => passable(a, b) && free(a + 1, b) && free(a - 1, b) && free(a, b + 1) && free(a, b - 1),
    );
  return {
    get car() {
      return nearestCar;
    },
    groundAt,
    terrain,
    bridge: bridge.route,
    group: base,
    station,
    walls,
    free: passable,
    roads: data.roads,
    names: data.names,
    landing,
    detail,
  };
}
