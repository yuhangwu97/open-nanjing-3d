import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Raycaster, Vector3 } from 'three';
import { flights, stepsAt, groundAt, offset, toSite, zhongshanSites } from '../src/data/zhongshan.js';
import { findPlace } from '../src/data/destinations.js';
import { streetModels, occupies } from '../src/data/places.js';
import { mingFort } from '../src/landmarks/zhongshan/ming.js';
import { arcade, finish } from '../src/landmarks/zhongshan/architecture.js';

function world(p, x, z) {
  const [dx, dz] = offset(p, x, z);
  return [p.x + dx, p.z + dz];
}

test('all Zhongshan viewpoints and portrait variants start outside walls, pillars and water', () => {
  for (const p of zhongshanSites) {
    for (const view of p.views) {
      for (const from of [view.from, view.mobile].filter(Boolean)) {
        const point = world(p, ...from);
        assert.ok(!streetModels.some((other) => occupies(other, ...point)), p.name + view.title);
        const local = toSite(p, ...point);
        assert.ok(Math.hypot(local.x - from[0], local.z - from[1]) < 1e-7);
        assert.ok(Number.isFinite(groundAt(...point)));
      }
      for (const alias of view.search || []) assert.equal(findPlace(alias), p);
    }
  }
});

test('hall, pavilion, gate, inner gate and offering hall follow mapped roof centres', () => {
  const sun = findPlace('中山陵'),
    ming = findPlace('明孝陵');
  for (const [p, z, x0, z0] of [
    [sun, 0, 6048.5, -2120.5],
    [sun, 196, 6059.5, -1924.5],
    [sun, 239, 6061.5, -1882],
    [ming, 214, 4758, -1481.5],
    [ming, 258.5, 4756.5, -1437],
  ]) {
    const [x, y] = world(p, 0, z);
    assert.ok(Math.hypot(x - x0, y - z0) < 1.1, p.name);
  }
});

test('the 392 treads and inclined approach form a continuous 70 m ascent', () => {
  const p = findPlace('中山陵');
  assert.equal(flights.length, 13);
  assert.equal(
    flights.reduce((sum, f) => sum + f.count, 0),
    392,
  );
  for (const [z, n] of [
    [700, 0],
    [665, 24],
    [239, 64],
    [196, 93],
    [22, 383],
    [12, 392],
  ])
    assert.equal(stepsAt(z), n);
  let prev = 0;
  for (let i = 7000; i >= 120; i--) {
    const z = i / 10;
    // Walk around the stele in the middle of the pavilion.
    const point = world(p, Math.max(0, 2.6 - Math.max(0, Math.abs(z - 196) - 2) * 0.55), z);
    assert.ok(!occupies(p, ...point), 'blocked at ' + z);
    const h = groundAt(...point);
    assert.ok(h >= prev - 1e-8 && h < prev + 0.05, 'discontinuity at ' + z);
    prev = h;
  }
  assert.ok(Math.abs(prev - 70) < 1e-7);
});

test('the arched tunnel is open through the mesh and follows all 54 steps to the north', () => {
  const p = findPlace('明孝陵');
  for (let i = 0; i <= 54; i++) {
    const z = 15.45 - (i * 30.9) / 54;
    const point = world(p, 0, z);
    assert.ok(!occupies(p, ...point));
    assert.ok(occupies(p, ...world(p, 3.2, z)));
    assert.ok(Math.abs(groundAt(...point) - (8.12 * i) / 54) < 1e-7);
  }
  const fort = mingFort();
  fort.updateMatrixWorld(true);
  const direction = new Vector3(0, 8.12, -30.9).normalize();
  const hits = (x) =>
    new Raycaster(new Vector3(x, 1.72, 15.45), direction, 0, 32).intersectObject(fort, true);
  assert.equal(hits(0).length, 0);
  const wall = new Group();
  arcade(wall, 75.26, 16.25, 30.9, [[0, 2.8, 3.47]], finish(0xffffff), 8.12);
  wall.updateMatrixWorld(true);
  const ray = new Raycaster(new Vector3(4, 1.72, 20), direction);
  assert.ok(ray.intersectObject(wall, true).length > 0);
});
