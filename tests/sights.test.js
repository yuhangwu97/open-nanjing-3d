import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  citySights,
  westGate,
  causewayLength,
  onLakePath,
  onQuay,
  islands,
  parkHeight,
} from '../src/data/sights.js';
import { bridgePath, deckLevel, spans, spanStart, southTower, northTower } from '../src/data/bridge.js';
import { offset } from '../src/data/zhongshan.js';
import { findPlace } from '../src/data/destinations.js';
import { streetModels, occupies } from '../src/data/places.js';

const load = (name) =>
  JSON.parse(readFileSync(new URL('../public/map/' + name + '.json', import.meta.url)));
const city = load('nanjing');
const route = bridgePath([...city.names, ...load('jiangbei').names]);
function world(p, x, z) {
  const [dx, dz] = offset(p, x, z);
  return [p.x + dx, p.z + dz];
}

test('all 24 city views and portrait variants have a clear landing and resolve from search', () => {
  assert.equal(citySights.length, 5);
  assert.equal(citySights.flatMap((p) => p.views).length, 24);
  for (const site of citySights) {
    assert.equal(findPlace(site.name), site);
    for (const v of site.views) {
      for (const from of [v.from, v.mobile].filter(Boolean)) {
        const point = world(site, ...from);
        assert.ok(!streetModels.some((p) => occupies(p, ...point)), v.title);
        if (site.id === 'bridge') {
          const elevated = v.title !== '江边看桥';
          assert.equal(route.onDeck(...point), elevated, v.title);
          assert.ok(!route.railing(...point));
          assert.equal(route.height(...point) > 40, elevated, v.title);
        }
      }
      for (const alias of v.search || []) assert.equal(findPlace(alias), site);
    }
  }
  for (const island of islands) {
    const place = findPlace(island.title);
    assert.equal(place.site.views[place.view].title, island.title);
    assert.deepEqual(world(place.site, ...place.site.views[place.view].from), [island.x, island.z + 29]);
  }
});

test('the stone arch and pagoda coincide with their mapped footprints', () => {
  for (const [name, height, sides] of [
    ['老门东', 20, 4],
    ['药师佛塔', 45, 8],
  ]) {
    const p = findPlace(name);
    const row = city.buildings.find(
      (a) => a[0] === height && a.length === 3 + 2 * sides && Math.hypot(a[1] - p.x, a[2] - p.z) < 11,
    );
    assert.ok(row, name);
    for (const [i, coord] of [
      [1, p.x],
      [2, p.z],
    ]) {
      const axis = row.slice(i).filter((_, j) => j % 2 === 0);
      assert.equal((Math.min(...axis) + Math.max(...axis)) / 2, coord);
    }
  }
});

test('walk through the three openings at Xuanwu and Jiming, and climb the two terraces', () => {
  const lake = findPlace('玄武湖'),
    temple = findPlace('鸡鸣寺');
  for (const side of [-1, 0, 1]) {
    for (let depth = -6; depth <= 6; depth++) {
      assert.ok(!occupies(lake, ...world(westGate, 10.6 * side, depth)));
    }
    // The temple gate is thinner. The stair walls start behind its two side doors.
    for (let depth = -3; depth <= 3; depth++) {
      assert.ok(!occupies(temple, ...world(temple, 6 * side, 104 + depth)));
    }
  }
  assert.ok(occupies(lake, ...world(westGate, 5, 0)));
  assert.ok(occupies(temple, ...world(temple, 3, 104)));
  assert.ok(occupies(temple, ...world(temple, 6, 98)));
  for (let z = 0; z >= -causewayLength; z--) {
    const point = world(westGate, 0, z);
    assert.ok(onLakePath(...point), String(z));
    assert.ok(!occupies(lake, ...point));
  }
  assert.ok(!onLakePath(...world(westGate, 12, -60)));
  for (const [z, height] of [
    [104, 0],
    [68, 10],
    [60, 10],
    [31, 17],
    [0, 17],
  ])
    assert.ok(Math.abs(parkHeight(...world(temple, 0, z)) - height) < 1e-6);
  for (let z = 143; z > 55; z--) assert.ok(!occupies(temple, ...world(temple, 0, z)));
});

test('the quay is accessible from both cameras and stops at the Qinhuai river', () => {
  const p = findPlace('夫子庙');
  for (const from of [p.views[0].from, p.views[0].mobile, p.views[3].from, p.views[4].from])
    assert.ok(onQuay(...world(p, ...from)));
  assert.ok(!onQuay(...world(p, 0, 52)));
  assert.ok(occupies(p, ...world(p, 0, 52)));
  for (const x of [0, 5, -5]) assert.ok(!occupies(p, ...world(p, x, 22)));
  assert.ok(occupies(p, ...world(p, 2.625, 22)));
});

test('the cycle path stays on the shared deck across map seams, with the short span at Pukou', () => {
  assert.deepEqual(spans, [...Array(9).fill(160), 128]);
  assert.equal(spanStart + spans.reduce((a, b) => a + b), 3374);
  assert.equal(deckLevel(0), 0);
  assert.equal(deckLevel(route.length), 0);
  for (const s of [southTower, northTower]) {
    assert.equal(deckLevel(s), 42);
    for (const edge of [-17, 6.58]) {
      const { x, z } = route.sample(s, edge);
      assert.ok(route.railing(x, z));
    }
  }
  let last = 0;
  for (let s = 0; s < route.length; s++) {
    const { x, z } = route.sample(s);
    assert.ok(route.onDeck(x, z) && !route.railing(x, z), String(s));
    assert.ok(Math.abs(route.project(x, z).s - s) < 1.1);
    const h = route.height(x, z);
    assert.ok(Math.abs(h - last) < 0.08, String(s));
    last = h;
  }
});
