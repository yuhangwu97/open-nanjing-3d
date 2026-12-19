export const SCALE = 0.15;

export function closest(lines, x, z, allow = () => true) {
  let best = null,
    distance = Infinity;
  for (const line of lines) {
    for (let i = 3; i < line.length; i += 2) {
      const a = line[i - 2],
        b = line[i - 1],
        dx = line[i] - a,
        dz = line[i + 1] - b;
      const len = dx * dx + dz * dz;
      if (!len) continue;
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / len));
      const px = a + t * dx,
        pz = b + t * dz,
        d = (px - x) ** 2 + (pz - z) ** 2;
      if (d < distance && allow(px, pz)) {
        distance = d;
        best = { x: px, z: pz, yaw: Math.atan2(dx, -dz), label: line[0], distance: Math.sqrt(d) };
      }
    }
  }
  return best;
}
