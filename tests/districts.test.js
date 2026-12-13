import { CITY_ROAD_SEGMENTS } from '../src/core/constants.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Ray, Vector3 } from 'three';
import { makeDistricts, nearRoad, onLand } from '../src/core/districts.js';
import { SPOTS_DB } from '../src/data/spots.js';

const layout = makeDistricts();

test('districts are reproducible and leave room for roads and landmarks', () => {
  assert.ok(layout.buildings.length > 0);
  assert.deepEqual(layout, makeDistricts());
  for (const { x, z, w, d } of layout.buildings) {
    const margin = Math.hypot(w, d) / 2;
    assert.ok(!nearRoad(x, z, margin), 'Road clearance at ' + [x, z]);
    assert.ok(onLand(x, z, margin), 'Landmark or water clearance at ' + [x, z]);
  }
});

test('buildings leave all default and secondary landmark sightlines clear', () => {
  const boxes = layout.buildings.map(({ x, z, y, w, h, d }) =>
    new Box3().setFromCenterAndSize(new Vector3(x, y, z), new Vector3(w + 6, h + 6, d + 6)),
  );
  const hit = new Vector3();
  for (const spot of Object.values(SPOTS_DB)) {
    for (const { cam, look } of [spot.defaultCam, ...spot.subViews]) {
      const eye = new Vector3(...cam);
      const target = new Vector3(...look);
      const ray = new Ray(eye, target.clone().sub(eye).normalize());
      const distance = eye.distanceTo(target);
      for (const box of boxes) {
        if (ray.intersectBox(box, hit) && hit.distanceTo(eye) < distance) {
          assert.fail(spot.name + ' blocked from ' + cam + ' at ' + hit.toArray());
        }
      }
    }
  }
});

test('city traffic clears the Zhonghua Gate courtyards, ramps and moat', () => {
  const bounds = [
    new Box3(new Vector3(-52, -1, 198), new Vector3(32, 1, 231)),
    new Box3(new Vector3(-67, -1, 227), new Vector3(47, 1, 244)),
  ];
  for (const region of bounds) {
    region.expandByScalar(6);
    for (const { p1, p2 } of CITY_ROAD_SEGMENTS) {
      const ray = new Ray(p1, p2.clone().sub(p1).normalize());
      const hit = ray.intersectBox(region, new Vector3());
      assert.ok(!region.containsPoint(p1) && (!hit || p1.distanceTo(hit) > p1.distanceTo(p2)));
    }
  }
});
