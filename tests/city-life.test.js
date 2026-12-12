import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Group } from 'three';
import { mergeBanks, northBank, inMap } from '../src/data/banks.js';
import { stations, planTrip } from '../src/data/metro.js';
import { bridgePath } from '../src/data/bridge.js';
import { stalls, atMarket, occupyMarket, alley } from '../src/data/market.js';
import { cycleSpeed } from '../src/core/bicycle.js';
import { junctions, phase, signalSpeed } from '../src/core/intersections.js';
import { streetLife } from '../src/core/street-life.js';

const snapshot = (name) =>
  JSON.parse(readFileSync(new URL('../public/map/' + name + '.json', import.meta.url)));
const data = mergeBanks(snapshot('nanjing'), snapshot('jiangbei'));

test('both banks have bounded streets, building outlines and land cover', () => {
  const names = new Set(data.names.map((row) => row[0]));
  for (const name of ['中山东路', '箍桶巷', '大桥北路', '江北大道', '浦口大道', '南京长江大桥'])
    assert.ok(names.has(name), name);
  for (const point of [...northBank, ...Object.values(stations)]) assert.ok(inMap(point.x, point.z));
  function validate(row, start) {
    assert.ok(row.length >= 4 + start && (row.length - start) % 2 === 0);
    for (let i = start; i < row.length; i += 2) assert.ok(inMap(row[i], row[i + 1], -0.1));
  }
  for (const key of ['roads', 'names', 'buildings']) for (const row of data[key]) validate(row, 1);
  for (const key of ['green', 'water'])
    for (const rings of data[key]) for (const row of rings) validate(row, 0);
});

test('northbound cycle path stays on the deck across all tile boundaries', () => {
  const path = bridgePath(data.names);
  assert.ok(path.length > 4700 && path.length < 4800);
  let prev = path.sample(0);
  assert.ok(prev.z > -6219);
  for (let s = 1; s <= path.length; s++) {
    const point = path.sample(s);
    assert.ok(point.z < prev.z && Math.hypot(point.x - prev.x, point.z - prev.z) < 1.3);
    assert.ok(path.onDeck(point.x, point.z));
    prev = point;
  }
  const north = stations['长江大桥北'];
  assert.ok(Math.hypot(prev.x - north.x, prev.z - north.z) < 100);
  const river = path.sample(2400, 40);
  assert.equal(path.onDeck(river.x, river.z), false);
  assert.deepEqual(
    planTrip('元通', '文德路').map((s) => s.line.id),
    Array(9).fill(10),
  );
  const transfer = planTrip('夫子庙', '长江大桥北').filter((s) => s.change);
  assert.deepEqual(
    transfer.map((s) => [s.from, s.line.id]),
    [['泰冯路', 'S8']],
  );
});

test('food stalls are solid from either side and keep the lane open', () => {
  assert.equal(new Set(stalls.map((s) => s.name)).size, 6);
  for (const stall of stalls) {
    const { x, z } = atMarket(stall.x, 3.45 * stall.side);
    assert.ok(occupyMarket(x, z));
    assert.ok(Math.abs(alley(x, z).along - stall.x) < 0.01);
  }
  for (let i = -24; i <= 24; i++) {
    const { x, z } = atMarket(i, 0);
    assert.equal(occupyMarket(x, z), false);
  }
});

test('cycling accelerates, coasts, brakes without reversing, and limits sprint speed', () => {
  let v = 0;
  for (let i = 0; i < 250; i++) v = cycleSpeed(v, true, false, false, 0.05);
  assert.ok(v > 7 && v < 9);
  for (let i = 0; i < 250; i++) v = cycleSpeed(v, true, false, true, 0.05);
  assert.ok(v > 10 && v <= 11);
  assert.ok(cycleSpeed(v, false, false, false, 0.05) < v);
  for (let i = 0; i < 40; i++) v = cycleSpeed(v, true, true, true, 0.05);
  assert.equal(v, 0);
});

test('crossing lanes share one junction and wait through the all-red phase', () => {
  const arm = { x: 0, z: 0, d: 160.4, w: 10, angle: 0 };
  const nodes = junctions([arm, { ...arm, x: 6 }, { ...arm, angle: Math.PI / 2 }]);
  assert.equal(nodes.length, 1);
  for (let t = 0; t < 40; t += 0.25) assert.ok(phase(t, 0) === 'red' || phase(t, 1) === 'red');
  assert.equal(phase(7, 0), 'amber');
  assert.equal(phase(9.4, 0), 'red');
  const node = nodes[0];
  const axis = { x: node.x, z: -node.radius - 6.6, dx: 0, dz: 1, rate: 0 };
  assert.equal(signalSpeed(axis, nodes, 2 - node.offset), 0);
  assert.equal(signalSpeed(axis, nodes, 12 - node.offset), Infinity);
  assert.equal(signalSpeed({ ...axis, z: -node.radius - 9, bus: true }, nodes, 2 - node.offset), 0);
});

test('a simulated car stops at the signal and continues when it turns green', () => {
  const group = new Group(),
    nodes = junctions([0, Math.PI / 2].map((angle) => ({ x: 0, z: 0, w: 10, d: 400.4, angle })));
  let clock = 3;
  const tick = streetLife(group, [{ x: 0, z: 0, w: 10, d: 400.4, angle: 0 }], () => true, {
    limit: (car) => signalSpeed(car, nodes, clock),
  });
  function positions() {
    const lamps = group.getObjectByName('lamps');
    return Array.from({ length: lamps.count }, (_, i) => lamps.instanceMatrix.array[i * 16 + 14]);
  }
  for (let i = 0; i < 260; i++) tick(true, 18, 0, 0.05, 0);
  assert.ok(positions().some((z) => Math.abs(z + 14.6) < 0.15));
  clock = 13;
  for (let i = 0; i < 40; i++) tick(true, 18, 0, 0.05, 0);
  assert.ok(positions().some((z) => z > -12 && z < 0));
});
