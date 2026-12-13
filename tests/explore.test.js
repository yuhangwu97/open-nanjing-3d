import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { solarState, advance } from '../src/core/solar.js';
import { places, bearing, occupies } from '../src/data/places.js';
import { SPOTS_DB } from '../src/data/spots.js';
import { ROUTES_DB } from '../src/data/routes.js';
import { LANDMARKS_WISHLIST } from '../src/data/wishlist.js';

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

test('guide entries, thematic routes and street links resolve to known stops', () => {
  const stops = Object.keys(SPOTS_DB);
  assert.deepEqual([...ROUTES_DB.all.stops].sort(), stops.sort());
  for (const route of Object.values(ROUTES_DB)) {
    assert.equal(new Set(route.stops).size, route.stops.length);
    for (const id of route.stops) assert.equal(SPOTS_DB[id]?.id, id);
  }
  for (const p of places) {
    const guide = p.guide || p.id;
    if (guide && guide !== 'gulou') assert.ok(SPOTS_DB[guide], p.name);
  }
  for (const id of ['presidential_palace', 'baoen_temple', 'yuejiang_tower']) {
    assert.equal(LANDMARKS_WISHLIST.find((p) => p.id === id)?.status, 'implemented');
    assert.ok(ROUTES_DB.all.stops.includes(id));
    assert.ok(places.some((p) => p.id === id && p.walk));
  }
});

test('street viewpoints face the landmark and stay outside model footprints', () => {
  for (const place of places.filter((p) => p.id)) {
    assert.ok(occupies(place, place.x, place.z), place.name);
    for (const [x, z] of [place.walk, place.portrait].filter(Boolean)) {
      const loc = { x: place.x + x, z: place.z + z };
      assert.ok(!places.some((p) => occupies(p, loc.x, loc.z)), place.name);
      const { distance, yaw, pitch } = bearing(place, loc);
      assert.ok(Math.abs(x + Math.sin(yaw) * distance) < 1e-6);
      assert.ok(Math.abs(z - Math.cos(yaw) * distance) < 1e-6);
      assert.ok(Math.abs(1.72 + distance * Math.tan(pitch) - place.aim) < 1e-6);
    }
  }
});

test('model anchors match mapped footprints including the Yuhuatai monument', () => {
  const data = JSON.parse(readFileSync(new URL('../public/map/nanjing.json', import.meta.url)));
  for (const [id, height] of [
    ['yuhuatai', 43],
    ['presidential_palace', 13],
    ['baoen_temple', 79],
    ['yuejiang_tower', 26],
  ]) {
    const { x, z } = places.find((p) => p.id === id);
    const contains = ([h, ...ring]) => {
      if (h !== height) return false;
      let hit = false;
      for (let i = 2; i < ring.length; i += 2) {
        const a = ring[i - 1],
          b = ring[i + 1];
        if (a > z !== b > z && x < ring[i - 2] + ((z - a) * (ring[i] - ring[i - 2])) / (b - a))
          hit = !hit;
      }
      return hit;
    };
    assert.ok(data.buildings.some(contains), id);
  }
});
