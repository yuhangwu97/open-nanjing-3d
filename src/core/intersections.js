// Signal timing belongs to the simulation. The two axes never turn green together.
export function phase(seconds, axis) {
  const t = (seconds + axis * 10) % 20;
  return t < 7 ? 'green' : t < 9 ? 'amber' : 'red';
}

// Find intersections in a spatial grid, merging divided carriageways at each junction.
export function junctions(segments) {
  const cells = new Map(),
    nodes = [];
  for (const s of segments) {
    if (s.w < 8 || s.w > 12 || s.avenue) continue;
    const dx = Math.sin(s.angle),
      dz = Math.cos(s.angle);
    const w = (Math.abs(dx) * s.d) / 2 + 1,
      h = (Math.abs(dz) * s.d) / 2 + 1;
    for (let i = Math.floor((s.x - w) / 90); i <= Math.floor((s.x + w) / 90); i++)
      for (let j = Math.floor((s.z - h) / 90); j <= Math.floor((s.z + h) / 90); j++) {
        const key = i * 2048 + j;
        if (!cells.has(key)) cells.set(key, []);
        const cell = cells.get(key);
        for (const b of cell) {
          const cross = dx * b.dz - dz * b.dx;
          if (Math.abs(cross) < 0.78) continue;
          const x = b.x - s.x,
            z = b.z - s.z;
          const aDist = (x * b.dz - z * b.dx) / cross,
            bDist = (x * dz - z * dx) / cross;
          if (Math.abs(aDist) > s.d / 2 + 0.9 || Math.abs(bDist) > b.d / 2 + 0.9) continue;
          const px = s.x + aDist * dx,
            pz = s.z + aDist * dz;
          if (Math.floor(px / 90) !== i || Math.floor(pz / 90) !== j) continue;
          let found = nodes.find((n) => Math.abs(n.x - px) < 28 && Math.abs(n.z - pz) < 28);
          if (!found) {
            found = {
              x: px,
              z: pz,
              angle: s.angle,
              minX: px,
              maxX: px,
              minZ: pz,
              maxZ: pz,
              offset: Math.abs(Math.round(px + pz)) % 20,
            };
            nodes.push(found);
          }
          found.minX = Math.min(px, found.minX);
          found.maxX = Math.max(px, found.maxX);
          found.minZ = Math.min(pz, found.minZ);
          found.maxZ = Math.max(pz, found.maxZ);
          found.x = (found.minX + found.maxX) / 2;
          found.z = (found.minZ + found.maxZ) / 2;
        }
        cell.push({ ...s, dx, dz });
      }
  }
  for (const node of nodes) {
    node.radius = 8 + Math.min(8, Math.max(node.maxX - node.minX, node.maxZ - node.minZ) / 2);
    node.dx = Math.sin(node.angle);
    node.dz = Math.cos(node.angle);
  }
  return nodes;
}

export function signalSpeed(car, nodes, seconds) {
  let limit = Infinity;
  for (const n of nodes) {
    const x = n.x - car.x,
      z = n.z - car.z;
    if (Math.abs(x) > 52 || Math.abs(z) > 52) continue;
    const axis = Math.abs(n.dx * car.dx + n.dz * car.dz) > 0.7 ? 0 : 1;
    const light = phase(seconds + n.offset, axis);
    if (light === 'green' || Math.abs(x * car.dz - z * car.dx) > n.radius) continue;
    const gap = x * car.dx + z * car.dz - n.radius - (car.bus ? 5 : 2.6) - 4;
    if (gap < -0.45 || (light === 'amber' && gap < (car.rate * car.rate) / 10)) continue;
    if (gap < 0.02) return 0;
    limit = Math.min(limit, gap * 1.8, Math.sqrt(10 * gap));
  }
  return limit;
}
