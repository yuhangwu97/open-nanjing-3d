import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { solarState, advance } from '../src/core/solar.js';
import { places } from '../src/data/places.js';

test('solar cycle wraps without a lighting jump and changes direction', () => {
  assert.equal(advance(1434, 1, 1), 6);
  assert.equal(advance(0, 30, 4), 0);
  assert.equal(solarState(720).daylight, 1);
  assert.equal(solarState(0).daylight, 0);
  assert.ok(solarState(360).east > 0 && solarState(1080).east < 0);
  for (let m = 0; m < 1440; m++) {
    const state = solarState(m),
      next = solarState((m + 1) % 1440);
    for (const key of Object.keys(state)) assert.ok(Math.abs(state[key] - next[key]) < 0.03);
  }
});

test('offline street snapshot has bounded geometry and named roads', () => {
  const data = JSON.parse(readFileSync(new URL('../public/map/nanjing.json', import.meta.url)));
  const bounded = (n) => Number.isFinite(n) && Math.abs(n) <= 6219;
  for (const row of [...data.names, ...data.roads, ...data.buildings]) {
    assert.ok(row.length >= 5 && row.length % 2 === 1 && row.slice(1).every(bounded));
  }
  for (const name of ['中山东路', '北京东路', '太平南路'])
    assert.ok(data.names.some((line) => line[0] === name));
  assert.ok(places.every((p) => bounded(p.x) && bounded(p.z)));
});
