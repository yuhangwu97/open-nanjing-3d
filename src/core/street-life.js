import { market } from '../data/market.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Rejoin the short road pieces split at tile boundaries. Keep the source
// direction (many avenues have two separate carriageways), and only join
// tangents close enough that a bus can follow the bend.
function corridors(segments) {
  const edges = [],
    starts = new Map();
  // A north-south span of 97 km needs distinct keys for each metre.
  const key = (x, z) => Math.round(x) * 131072 + Math.round(z);
  for (const { x, z, w, d, angle } of segments) {
    const length = d - 0.4; // the rendered rectangles overlap by 40 cm
    if (length <= 0) continue;
    const dx = Math.sin(angle),
      dz = Math.cos(angle);
    const a = x - (dx * length) / 2,
      b = z - (dz * length) / 2;
    const edge = { x: a, z: b, w, length, dx, dz, end: key(2 * x - a, 2 * z - b) };
    edges.push(edge);
    const start = key(a, b);
    if (!starts.has(start)) starts.set(start, []);
    starts.get(start).push(edge);
  }
  for (const e of edges) {
    let best = 0.88;
    for (const next of starts.get(e.end) || []) {
      const dot = next.dx * e.dx + next.dz * e.dz;
      if (next.w === e.w && !next.prev && dot > best) {
        e.next = next;
        best = dot;
      }
    }
    if (e.next) e.next.prev = e;
  }
  const result = [];
  function follow(first) {
    const path = [];
    let e = first,
      length = 0;
    while (e && !e.used) {
      e.used = true;
      e.start = length;
      // Interpolate the offset normals at shared endpoints so that people and
      // cars keep their lanes instead of jumping sideways at each seam.
      e.ax = (e.dx + (e.prev?.dx ?? e.dx)) / 2;
      e.az = (e.dz + (e.prev?.dz ?? e.dz)) / 2;
      e.bx = (e.dx + (e.next?.dx ?? e.dx)) / 2;
      e.bz = (e.dz + (e.next?.dz ?? e.dz)) / 2;
      length += e.length;
      path.push(e);
      e = e.next;
    }
    if (length >= 26) result.push({ path, length, w: first.w, loop: e === first });
  }
  for (const e of edges) if (!e.prev) follow(e);
  for (const e of edges) if (!e.used) follow(e);
  return result;
}

// A single instanced geometry per model, with the colours baked into its vertices.
function model(parts) {
  return mergeGeometries(
    parts.map(([color, x, y, z, w, h, d, shape]) => {
      const geometry =
        shape === 'wheel'
          ? new THREE.CylinderGeometry(0.5, 0.5, 1, 10).rotateZ(Math.PI / 2)
          : shape === 'round'
            ? new THREE.SphereGeometry(0.5, 8, 6)
            : new THREE.BoxGeometry();
      if (shape === 'windscreen') {
        const pos = geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          if (pos.getY(i) > 0) {
            pos.setX(i, pos.getX(i) * 0.87);
            pos.setZ(i, pos.getZ(i) * 0.63 - 0.035);
          }
        }
        geometry.computeVertexNormals();
      }
      geometry.scale(w, h, d).translate(x, y, z);
      const rgb = new THREE.Color(color);
      const attribute = new THREE.BufferAttribute(
        new Float32Array(geometry.attributes.position.count * 3),
        3,
      );
      for (let i = 0; i < attribute.count; i++) attribute.setXYZ(i, rgb.r, rgb.g, rgb.b);
      geometry.setAttribute('color', attribute);
      return geometry;
    }),
  );
}

function vehicle(color, bus) {
  const glass = 0x284056,
    dark = 0x263441;
  const width = bus ? 2.35 : 1.84,
    length = bus ? 9.2 : 4.35;
  const body = [
    [color, 0, 0.65, 0, width, 0.85, length],
    [dark, 0, 0.34, 0, width + 0.02, 0.14, length + 0.03],
    [
      glass,
      0,
      bus ? 1.97 : 1.26,
      bus ? 0 : -0.21,
      width - 0.09,
      bus ? 1.86 : 0.55,
      bus ? length - 0.04 : 2.96,
      bus ? undefined : 'windscreen',
    ],
    [
      bus ? 0xf4f3df : color,
      0,
      bus ? 2.97 : 1.54,
      bus ? 0 : -0.27,
      width - (bus ? 0.08 : 0.28),
      0.12,
      bus ? length : 1.99,
    ],
    [0x2461a0, 0, 0.51, -length / 2, 0.46, 0.16, 0.05],
    [dark, 0, 0.63, length / 2, 0.85, 0.24, 0.04],
  ];
  if (bus) {
    body.push([0xecf6e8, 0, 1.29, 0, width, 0.5, length], [0xd2d4cc, 0, 3.12, 0, 1.5, 0.24, 3.6]);
    for (let s = -4; s <= 4; s++) body.push([dark, 0, 2.2, s, width - 0.04, 1.34, 0.08]);
  } else {
    body.push(
      [dark, 0, 1.29, -0.36, width - 0.1, 0.47, 0.11, 'windscreen'],
      [0xb9c2c8, 0, 0.42, -2.18, 1.52, 0.05, 0.04],
      [0xb9c2c8, 0, 0.85, -2.18, 0.91, 0.03, 0.05],
    );
    for (const sign of [-1, 1]) body.push([dark, sign * 0.95, 1.13, 0.77, 0.22, 0.13, 0.18]);
    if (color === 0x42adab) body.push([0xffd157, 0, 1.7, -0.17, 0.56, 0.2, 0.29]);
  }
  for (const side of [-1, 1])
    for (const axle of [-1, 1]) {
      const x = side * (width / 2 - 0.06),
        z = axle * length * 0.31,
        y = bus ? 0.47 : 0.35;
      body.push(
        [0x1f2529, x, y, z, 0.23, 2 * y, 2 * y, 'wheel'],
        [0xadb6bd, x + side * 0.12, y, z, 0.035, 1.13 * y, 1.13 * y, 'wheel'],
      );
    }
  return model(body);
}

function fixtures(length, width) {
  return model(
    [-1, 1].flatMap((s) => [
      [0xfff0b6, s * width, 0.79, length, 0.36, 0.17, 0.07],
      [0xff1008, s * width, 0.79, -length, 0.43, 0.16, 0.07],
    ]),
  );
}

// A dim additive footprint rather than a separate spotlight per vehicle.
function lightPool() {
  const plane = new THREE.PlaneGeometry(4, 7, 8, 10).rotateX(-Math.PI / 2);
  const p = plane.attributes.position;
  const colors = new THREE.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const t = p.getZ(i) / 7 + 0.5,
      glow = Math.max(0, 1 - (p.getX(i) / (0.88 + t)) ** 2) * (1 - t) ** 2;
    colors.setXYZ(i, glow, glow * 0.85, glow * 0.57);
  }
  plane.setAttribute('color', colors);
  return plane;
}

function populate(route, seed) {
  const actors = [];
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const { w, length } = route;
  function lane(vehicle, offset, spacing, direction = 1) {
    const count = Math.max(1, Math.round(length / spacing)),
      phase = random();
    const pace = Math.min(13, w * 0.84);
    for (let i = 0; i < count; i++) {
      const speed = vehicle ? pace : 1.05 + random() * 0.48;
      const sign = vehicle ? direction : random() > 0.5 ? 1 : -1;
      const bus = vehicle && w >= 10 && length > 130 && random() < 0.09;
      actors.push({
        vehicle,
        bus,
        offset: vehicle ? offset : offset + sign * 0.31,
        sign,
        speed,
        rate: speed,
        style: Math.floor(random() * 5),
        s: (length * (i + phase)) / count,
        height: 0.93 + random() * 0.14,
        edge: 0,
      });
    }
  }
  const marketLane = route.path.some(
    (e) => Math.abs(e.x - market.x) < 19 && Math.abs(e.z - market.z) < 78,
  );
  if (marketLane) {
    lane(false, -1.81, 11);
    lane(false, 1.74, 12);
    return actors;
  }
  if (w >= 6 && length >= 72) lane(true, -w * (w >= 10 ? 0.135 : 0.24), w >= 10 ? 46 : 72);
  // Smaller streets such as Lingyuan Road use a single centreline for both lanes.
  if ((w === 6 || w === 8) && length >= 72) lane(true, w * 0.24, 86, -1);
  if (w <= 4) lane(false, 0, 32);
  else {
    lane(false, -w / 2 - 0.92, 35);
    if (w <= 8) lane(false, w / 2 + 0.92, 40);
  }
  return actors;
}

function pose(route, a) {
  const path = route.path;
  while (a.edge > 0 && a.s < path[a.edge].start) a.edge--;
  while (a.edge + 1 < path.length && a.s >= path[a.edge + 1].start) a.edge++;
  const e = path[a.edge],
    along = a.s - e.start,
    t = along / e.length;
  const dx = e.ax + (e.bx - e.ax) * t,
    dz = e.az + (e.bz - e.az) * t;
  a.x = e.x + along * e.dx + a.offset * dz;
  a.z = e.z + along * e.dz - a.offset * dx;
  a.dx = dx * a.sign;
  a.dz = dz * a.sign;
  a.angle = Math.atan2(a.dx, a.dz);
}

// Brake for a slower leader, or yield at a crossing to the closer vehicle.
function advanceCar(car, cars, dt) {
  let speed = car.speed;
  for (const other of cars) {
    const x = other.x - car.x,
      z = other.z - car.z;
    const ahead = x * car.dx + z * car.dz;
    if (ahead <= 0 || ahead > 24 || Math.abs(x) > 27 || Math.abs(z) > 27) continue;
    const gap = (car.bus ? 4.6 : 2.2) + (other.bus ? 4.6 : 2.2) + 1.6;
    const dot = car.dx * other.dx + car.dz * other.dz;
    const lateral = x * car.dz - z * car.dx;
    if (dot > 0.8 && Math.abs(lateral) < 2.2) {
      speed = Math.min(speed, other.rate + (ahead - gap) / 1.1);
    } else if (Math.abs(dot) < 0.8) {
      const along = -lateral / (other.dx * car.dz - other.dz * car.dx);
      const crossing = ahead + dot * along;
      if (along > -gap && along < crossing && crossing - along < gap + 4 && crossing > 0) {
        speed = Math.min(speed, (crossing - gap) / 0.9);
      }
    }
  }
  car.rate = THREE.MathUtils.clamp(speed, Math.max(0, car.rate - dt * 7), car.rate + dt * 3);
}

// The street and riverfront use independent buffers but the same gait and models.
export function crowd(actors, limit = 200) {
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true });
  function batch(name, geometry, count, material = paint) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.name = name;
    mesh.count = 0;
    mesh.castShadow = material === paint;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    actors.add(mesh);
    return mesh;
  }
  const skin = 0xefbb92;
  const people = batch(
    'walkers',
    model([
      [skin, 0, 1.55, 0, 0.19, 0.29, 0.2, 'round'],
      [0x2c2729, 0, 1.65, -0.017, 0.214, 0.15, 0.21, 'round'],
      [skin, 0, 1.395, 0, 0.11, 0.13, 0.11],
      [0x2b3344, 0, 0.85, 0, 0.33, 0.18, 0.21],
    ]),
    limit,
  );
  const shirts = batch('jackets', model([[0xffffff, 0, 1.16, 0, 0.36, 0.51, 0.235]]), limit);
  const arm = batch('arms', model([[0xffffff, 0, -0.235, 0, 0.115, 0.51, 0.145]]), limit * 2);
  const leg = batch('legs', model([[0x2b3344, 0, -0.195, 0, 0.139, 0.41, 0.195]]), limit * 2);
  const shin = batch(
    'shins',
    model([
      [0x2b3344, 0, -0.195, 0, 0.13, 0.4, 0.17],
      [0x241e1b, 0, -0.391, 0.04, 0.145, 0.1, 0.27],
    ]),
    limit * 2,
  );
  const outfits = [0xf9ebd5, 0xb85433, 0x3e6b91, 0xdbac49, 0x3b7a66].map((c) => new THREE.Color(c));
  const root = new THREE.Object3D(),
    local = new THREE.Object3D(),
    matrix = new THREE.Matrix4();
  function add(mesh, x = 0, y = 0, z = 0, angle = 0, tint) {
    local.position.set(x, y, z);
    local.rotation.x = angle;
    local.updateMatrix();
    if (tint) mesh.setColorAt(mesh.count, tint);
    mesh.setMatrixAt(mesh.count++, matrix.multiplyMatrices(root.matrix, local.matrix));
  }
  function walker(a, y = 0.066) {
    if (people.count >= limit) return;
    const phase = a.sign * a.s * 4.38;
    const swing = Math.sin(phase);
    const tint = outfits[a.style];
    root.position.set(a.x, y - 0.012 * swing * swing, a.z);
    root.rotation.y = a.angle;
    root.scale.setScalar(a.scale * a.height);
    root.updateMatrix();
    add(people);
    add(shirts, 0, 0, 0, 0, tint);
    for (const side of [-1, 1]) {
      add(arm, side * 0.234, 1.36, 0, swing * side * 0.4, tint);
      const bend = Math.max(0, side * Math.cos(phase)) * 0.6;
      const hip = -swing * side * 0.43 - bend * 0.5;
      add(leg, side * 0.086, 0.83, 0, hip);
      add(shin, side * 0.086, 0.83 - 0.39 * Math.cos(hip), -0.39 * Math.sin(hip), hip + bend);
    }
  }
  function begin() {
    for (const mesh of actors.children) mesh.count = 0;
  }
  function finish() {
    for (const mesh of actors.children) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  return { begin, walker, finish, batch, root, add };
}

export function streetLife(group, segments, clear, signals, groundAt = () => 0) {
  const routes = corridors(segments);
  const actors = new THREE.Group();
  actors.name = 'street-life';
  actors.visible = false;
  group.add(actors);
  const { begin, walker, finish, batch, root, add } = crowd(actors);
  const light = new THREE.MeshBasicMaterial({ vertexColors: true });
  const glow = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const cars = [0xe8e9e6, 0x234966, 0xb63227, 0x42adab, 0xd6bf8d].map((c) =>
    batch('car', vehicle(c, false), 128),
  );
  const bus = batch('bus', vehicle(0x28a79b, true), 32);
  const lamps = batch('lamps', fixtures(2.18, 0.64), 128, light);
  const busLamps = batch('bus-lamps', fixtures(4.61, 0.88), 32, light);
  const glowPool = batch('headlight-pool', lightPool(), 160, glow);
  let near = [],
    lastX = Infinity,
    lastZ = Infinity;
  const vehicles = [],
    walkers = [];
  return (active, x, z, dt, night) => {
    actors.visible = active;
    if (!active) return;
    if (Math.hypot(x - lastX, z - lastZ) > 55) {
      lastX = x;
      lastZ = z;
      near = [];
      routes.forEach((route, i) => {
        const close = route.path.some(
          (e) =>
            Math.abs(x - e.x - (e.dx * e.length) / 2) < 360 + e.length / 2 &&
            Math.abs(z - e.z - (e.dz * e.length) / 2) < 360 + e.length / 2,
        );
        if (close) {
          route.agents ??= populate(route, i + 1);
          near.push(route);
        } else route.agents = null;
      });
    }
    vehicles.length = walkers.length = 0;
    for (const r of near)
      for (const a of r.agents) {
        a.s = THREE.MathUtils.euclideanModulo(a.s + a.sign * a.rate * dt, r.length);
        pose(r, a);
        const radius = a.vehicle ? 260 : 132;
        a.distance = Math.hypot(x - a.x, z - a.z);
        if (a.distance > radius || !clear(a.x, a.z)) {
          a.rate = a.speed;
          continue;
        }
        const end = r.loop ? Infinity : Math.min(a.s, r.length - a.s);
        const dx = x - a.x,
          dz = z - a.z;
        const sideways = Math.abs(dx * a.dz - dz * a.dx);
        const ahead = Math.abs(dx * a.dx + dz * a.dz);
        const cameraClearance = a.vehicle
          ? Math.max(sideways / (a.bus ? 1.18 : 0.92), ahead / (a.bus ? 4.6 : 2.2))
          : a.distance / 0.35;
        const size = a.bus ? 6 : a.vehicle ? 3 : 0.65;
        a.scale =
          THREE.MathUtils.smoothstep(end, size * 0.56, size * 1.25) *
          THREE.MathUtils.smoothstep(cameraClearance, 0.5, 1.27) *
          THREE.MathUtils.smoothstep(radius - a.distance, 0, 30);
        if (a.scale > 0) (a.vehicle ? vehicles : walkers).push(a);
      }
    begin();
    light.color.setScalar(0.62 + night * 1.9);
    glow.opacity = night * 0.57;
    vehicles.sort((a, b) => a.distance - b.distance);
    walkers.sort((a, b) => a.distance - b.distance);
    for (const a of vehicles) {
      if (a.bus ? bus.count >= 32 : lamps.count >= 128) continue;
      advanceCar(a, vehicles, dt);
      if (signals) a.rate = Math.min(a.rate, signals.limit(a));
      root.position.set(a.x, 0.055 + groundAt(a.x, a.z), a.z);
      root.rotation.y = a.angle;
      root.scale.setScalar(a.scale);
      root.updateMatrix();
      add(a.bus ? bus : cars[a.style]);
      add(a.bus ? busLamps : lamps);
      if (night > 0.005) add(glowPool, 0, 0.052, a.bus ? 8.08 : 5.65);
    }
    for (const a of walkers) walker(a, 0.066 + groundAt(a.x, a.z));
    finish();
    return vehicles[0];
  };
}
