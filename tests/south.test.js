import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bounds, inMap, mergeBanks } from '../src/data/banks.js';
import { areas, destinations, findPlace } from '../src/data/destinations.js';
import { SPOTS_DB } from '../src/data/spots.js';
import { occupies, streetModels } from '../src/data/places.js';
import { planTrip } from '../src/data/metro.js';
import { labelLayout } from '../src/ui/label-layout.js';

const snapshot = (name) =>
  JSON.parse(readFileSync(new URL('../public/map/' + name + '.json', import.meta.url)));
const south = snapshot('south');

test('southern extract extends the old rectangle without duplicating inner streets', () => {
  for (const key of ['names', 'roads', 'buildings', 'green', 'water']) {
    const lines = ['green', 'water'].includes(key)
      ? south[key].flat()
      : south[key].map((row) => row.slice(1));
    assert.ok(lines.length);
    for (const line of lines) {
      assert.ok(line.length >= 4 && line.length % 2 === 0);
      for (let i = 0; i < line.length; i += 2) {
        const x = line[i],
          z = line[i + 1];
        assert.ok(inMap(x, z, -0.1));
        assert.ok(x >= 6219 || z >= 8292);
      }
    }
  }
  const names = new Set(
    mergeBanks(snapshot('nanjing'), snapshot('jiangbei'), south).names.map((row) => row[0]),
  );
  for (const name of [
    '雨花南路',
    '软件大道',
    '双龙大道',
    '将军大道',
    '上元大街',
    '诚信大道',
    '方山十八盘',
    '浦口大道',
  ])
    assert.ok(names.has(name), name);
  assert.notEqual(bounds.east - bounds.west, bounds.south - bounds.north);
});

test('each guide resolves to a named location in the street projection', () => {
  for (const id of Object.keys(SPOTS_DB)) {
    assert.equal(destinations.filter((p) => (p.guide || p.id) === id).length, 1, id);
  }
  for (const place of destinations) {
    assert.ok(inMap(place.x, place.z), place.name);
    for (const query of [place.name, ...(place.aliases || [])])
      assert.equal(findPlace(query), place, query);
  }
  for (const area of Object.values(areas)) assert.ok(inMap(area.x, area.z));
  for (const p of streetModels) {
    for (const [dx, dz] of [p.walk, p.portrait].filter(Boolean)) {
      assert.ok(inMap(p.x + dx, p.z + dz));
      assert.ok(!streetModels.some((q) => occupies(q, p.x + dx, p.z + dz)), p.name);
    }
  }
});

test('the atlas and street map agree on the axes of the southern sites and Hexi', () => {
  for (const [axis, order] of [
    [
      'z',
      [
        'presidential_palace',
        'nanbo',
        'fuzimiao',
        'citywall',
        'baoen_temple',
        'yuhuatai',
        'nanzhan',
        'niushoushan',
        'lukou_airport',
      ],
    ],
    ['x', ['niushoushan', 'yuhuatai', 'nanzhan', 'fangshan']],
    ['z', ['memorial', 'aoti', 'qingao', 'yuzui']],
  ]) {
    for (let i = 1; i < order.length; i++) {
      const a = order[i - 1],
        b = order[i];
      const street = (id) => destinations.find((p) => (p.guide || p.id) === id);
      assert.ok(street(a)[axis] < street(b)[axis], a + ' < ' + b);
      assert.ok(SPOTS_DB[a].pinPos[axis] < SPOTS_DB[b].pinPos[axis], a + ' < ' + b);
    }
  }
});

test('a collision gives the second label a separate slot within the phone viewport', () => {
  const boxes = [];
  const place = labelLayout(390, 844, 100, 140, boxes);
  for (const [x, y] of [
    [60, 170],
    [62, 174],
    [389, 402],
    [4, 402],
  ])
    assert.ok(place(x, y, 98, 30));
  assert.equal(place(-1, 120, 98, 30), undefined);
  for (const [i, a] of boxes.entries()) {
    assert.ok(a.left >= 0 && a.right <= 390 && a.top >= 100 && a.bottom <= 704);
    for (const b of boxes.slice(i + 1))
      assert.ok(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top);
  }
});

test('Nanjing South connects the airport, Baijiahu and Tiexinqiao corridors', () => {
  for (const [to, line, count] of [
    ['百家湖', 1, 4],
    ['铁心桥', 'S3', 2],
    ['禄口机场', 'S1', 7],
    ['九龙湖', 3, 4],
  ]) {
    const steps = planTrip('南京南站', to);
    assert.equal(steps.length, count, to);
    assert.ok(steps.every((s) => s.line.id === line && !s.change));
  }
});
