// Use the northbound carriageway in the street snapshot. Its fragments are
// split across four tiles. Keep the heading continuous at each seam.
export function bridgePath(names) {
  const parts = names
    .filter((l) => l[0] === '南京长江大桥' && l[2] > l.at(-1))
    .sort((a, b) => b[2] - a[2]);
  const points = [];
  let length = 0;
  for (const part of parts) {
    for (let i = 1; i < part.length; i += 2) {
      const x = part[i],
        z = part[i + 1],
        prev = points.at(-1);
      if (prev) {
        const d = Math.hypot(x - prev.x, z - prev.z);
        if (!d) continue;
        length += d;
      }
      points.push({ x, z, at: length });
    }
  }
  function position(s) {
    const i = points.findIndex((p) => p.at > s);
    if (i === -1) return points.at(-1);
    if (!i) return points[0];
    const a = points[i - 1],
      b = points[i],
      k = (s - a.at) / (b.at - a.at);
    return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
  }
  function sample(s, offset = 4.6) {
    const { x, z } = position(s),
      p = position(s - 11),
      q = position(s + 11);
    const yaw = Math.atan2(q.x - p.x, p.z - q.z);
    return { x: x + offset * Math.cos(yaw), z: z + offset * Math.sin(yaw), yaw };
  }
  // Near the edge of a water pixel the 7 m mask can cover a whole bike
  // lane. Resolve these points against the actual 14 m road instead.
  function onDeck(x, z) {
    if (x < -5570 || x > -3155 || z < -9490 || z > -5775) return false;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      if (z > a.z + 7 || z < b.z - 7) continue;
      const dx = b.x - a.x,
        dz = b.z - a.z;
      const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
      if (Math.hypot(x - a.x - k * dx, z - a.z - k * dz) < 6.55) return true;
    }
    return false;
  }
  return { sample, length, onDeck };
}
