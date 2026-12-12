import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { sampleCruise } from '../src/landmarks/qinhuai.js';
import { lines, stations, nearestStation, planTrip } from '../src/data/metro.js';

test('cruise stays in the channel and turns smoothly across the entire timeline', () => {
  assert.deepEqual(sampleCruise(-1), sampleCruise(0));
  assert.deepEqual(sampleCruise(2), sampleCruise(1));
  let eye, heading;
  for (let i = 0; i <= 1000; i++) {
    const { cam, look } = sampleCruise(i / 1000);
    assert.ok([...cam, ...look].every(Number.isFinite));
    const next = new Vector3(...cam);
    const direction = new Vector3(...look).sub(next);
    assert.ok(next.y > 2 && next.y < 3 && Math.abs(next.z - 201) < 1);
    assert.ok(direction.length() > 1);
    if (eye) {
      assert.ok(next.x > eye.x && next.distanceTo(eye) < 0.12, 'camera jump at ' + i);
      assert.ok(direction.angleTo(heading) < 0.04, 'abrupt turn at ' + i);
    }
    eye = next;
    heading = direction;
  }
});

test('cruise passes under both bridges and faces each featured sight in sequence', () => {
  const sights = [
    [0.2, 123, 201, '文德桥'],
    [0.44, 145, 188.5, '天下文枢'],
    [0.62, 145, 213.8, '双龙照壁'],
    [0.78, 177, 215, '魁光阁'],
    [0.9, 187, 201, '桃叶渡'],
  ];
  for (const [t, x, z, name] of sights) {
    const { cam, look } = sampleCruise(t);
    const direction = new Vector3(look[0] - cam[0], 0, look[2] - cam[2]);
    assert.ok(direction.angleTo(new Vector3(x - cam[0], 0, z - cam[2])) < 0.24, name);
  }
  assert.ok(sampleCruise(0).cam[0] < 123 && sampleCruise(1).cam[0] > 187);
});

test('every ordered metro station pair is connected by consecutive stops and marked transfers', () => {
  const names = Object.keys(stations);
  assert.deepEqual(new Set(lines.flatMap((line) => line.stops)), new Set(names));
  for (const from of names) {
    for (const to of names) {
      const steps = planTrip(from, to);
      if (from === to) {
        assert.deepEqual(steps, []);
        continue;
      }
      let last = from,
        lineId;
      for (const step of steps) {
        assert.equal(step.from, last);
        const stops = lines.find((line) => line.id === step.line.id).stops;
        const index = stops.indexOf(step.from);
        assert.ok(
          index >= 0 && Math.abs(index - stops.indexOf(step.to)) === 1 && stops.includes(step.to),
        );
        assert.equal(step.change, lineId !== undefined && lineId !== step.line.id);
        lineId = step.line.id;
        last = step.to;
      }
      assert.equal(last, to, from + ' → ' + to);
    }
  }
});

test('metro plans direct, single-transfer and two-transfer journeys in boarding order', () => {
  const direct = planTrip('南京站', '夫子庙');
  assert.ok(direct.every((step) => step.line.id === 3 && !step.change));
  assert.deepEqual(
    direct.map((step) => step.to),
    ['南京林业大学·新庄', '鸡鸣寺', '浮桥', '大行宫', '常府街', '夫子庙'],
  );
  // Via 三山街 or 大行宫 both have the same cost. Do not prescribe a tie-break.
  for (const [a, b] of [
    ['新街口', '夫子庙'],
    ['夫子庙', '新街口'],
  ]) {
    const trip = planTrip(a, b);
    assert.equal(trip.length, 3);
    assert.equal(trip.filter((step) => step.change).length, 1);
  }
  const changes = planTrip('珠江路', '花园路').filter((step) => step.change);
  assert.deepEqual(
    changes.map((step) => [step.from, step.line.id]),
    [
      ['鼓楼', 4],
      ['岗子村', 6],
    ],
  );
  // A shorter route through 南京站 and 卡子门 takes an extra transfer.
  const preferred = planTrip('红山动物园', '机场跑道旧址');
  assert.deepEqual(
    preferred.filter((step) => step.change).map((step) => step.from),
    ['安德门'],
  );
  assert.deepEqual(planTrip('未知站', '新街口'), []);
  assert.deepEqual(planTrip('新街口', '未知站'), []);
});

test('nearest station uses both coordinates and matches the station at its own location', () => {
  for (const [name, location] of Object.entries(stations)) assert.equal(nearestStation(location), name);
  assert.equal(nearestStation({ x: -512, z: 177 }), '新街口');
  assert.equal(nearestStation({ x: -70, z: 2274 }), '夫子庙');
});
