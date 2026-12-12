import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { streetLife } from '../src/core/street-life.js';

function world(width, clear = () => true) {
  const scene = new Group();
  // Each underlying piece is too short for an independent car route.
  const segments = [-75, -25, 25, 75].map((z) => ({ x: 0, z, angle: 0, d: 50.4, w: width }));
  const tick = streetLife(scene, segments, clear);
  const actors = scene.getObjectByName('street-life');
  const mesh = (name) => actors.getObjectByName(name);
  return { actors, mesh, tick };
}

test('cars follow connected road segments, lights switch with night, and batches survive a teleport', () => {
  const { actors, mesh, tick } = world(12);
  tick(true, 15, 0, 0, 0);
  const lamps = mesh('lamps');
  assert.ok(lamps.count > 1);
  const count = lamps.count;
  const start = lamps.instanceMatrix.array[14];
  assert.equal(mesh('headlight-pool').count, 0);
  tick(true, 15, 0, 0.05, 1);
  assert.ok(lamps.instanceMatrix.array[14] > start);
  assert.equal(mesh('headlight-pool').count, lamps.count + mesh('bus-lamps').count);
  tick(true, 2000, 400, 0, 1);
  assert.ok(actors.children.every((part) => part.count === 0));
  tick(true, 15, 0, 0, 0);
  assert.equal(mesh('lamps'), lamps);
  assert.equal(lamps.count, count);
  tick(false, 15, 0, 0.05, 1);
  assert.equal(actors.visible, false);
});

test('walkers swing their arms and legs, stay outside blocked areas and keep paths car-free', () => {
  const { actors, mesh, tick } = world(2, (x, z) => z > 0);
  tick(true, 10, 0, 0, 0);
  const walkers = mesh('walkers');
  assert.ok(walkers.count > 0);
  assert.equal(mesh('lamps').count + mesh('bus-lamps').count, 0);
  assert.equal(mesh('arms').count, walkers.count * 2);
  assert.equal(mesh('legs').count, walkers.count * 2);
  const before = mesh('arms').instanceMatrix.array[6];
  tick(true, 10, 0, 0.1, 0);
  assert.notEqual(mesh('arms').instanceMatrix.array[6], before);
  for (let i = 0; i < walkers.count; ++i) assert.ok(walkers.instanceMatrix.array[16 * i + 14] > 0);
  for (const part of actors.children) {
    assert.ok(part.isInstancedMesh);
    assert.ok(part.instanceMatrix.array.every(Number.isFinite));
    assert.ok(part.count <= part.instanceMatrix.count);
  }
});

test('narrow roads carry both directions on opposite sides of the centreline', () => {
  const { mesh, tick } = world(8);
  tick(true, 20, 0, 0, 0);
  const lamps = mesh('lamps');
  const directions = new Set();
  for (let i = 0; i < lamps.count; i++) {
    const array = lamps.instanceMatrix.array;
    const along = array[i * 16 + 10],
      offset = array[i * 16 + 12];
    directions.add(Math.sign(along));
    assert.ok(offset * along < 0);
  }
  assert.deepEqual(directions, new Set([1, -1]));
});
