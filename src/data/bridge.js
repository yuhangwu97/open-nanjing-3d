// Main span level and approach grades are an illustration. The road, rail
// structures, moving traffic and first-person camera use the same profile.
export const southTower = 1760,
  northTower = 3420;
// Chainage increases towards Pukou. The short span is on the north bank.
export const spans = [...Array(9).fill(160), 128];
export const spanStart = (southTower + northTower - spans.reduce((sum, length) => sum + length, 0)) / 2;
export function deckLevel(s) {
  const f = Math.min(1, Math.max(0, Math.min((s - 560) / 1200, (4610 - s) / 1190)));
  return 42 * f * f * (3 - 2 * f);
}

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
  // Distance along the northbound road and signed offset perpendicular to
  // it. The southbound lane is centred 10.4 metres to its left.
  function project(x, z) {
    if (x < -5600 || x > -3120 || z < -9500 || z > -5750) return;
    let best,
      distance = 21;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      if (z > a.z + 21 || z < b.z - 21) continue;
      const dx = b.x - a.x,
        dz = b.z - a.z,
        d = b.at - a.at;
      const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (d * d)));
      const u = x - a.x - k * dx,
        v = z - a.z - k * dz;
      const gap = Math.hypot(u, v);
      if (gap >= distance) continue;
      distance = gap;
      best = { s: a.at + k * d, side: (v * dx - u * dz) / d };
    }
    return best;
  }
  function onDeck(x, z) {
    const p = project(x, z);
    return !!p && p.side >= -16.95 && p.side <= 6.55;
  }
  function height(x, z) {
    const p = project(x, z);
    return p && p.side >= -17.08 && p.side <= 6.68 ? deckLevel(p.s) : 0;
  }
  function railing(x, z) {
    const p = project(x, z);
    return p && deckLevel(p.s) > 1 && (Math.abs(p.side + 17) < 0.47 || Math.abs(p.side - 6.58) < 0.47);
  }
  return { sample, length, onDeck, project, height, railing };
}
