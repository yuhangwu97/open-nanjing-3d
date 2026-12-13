import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Matrix4, Vector3 } from 'three';
import { craft } from '../src/landmarks/craft.js';

test('landmark rails and roof ribs meet their endpoints in the building frame', () => {
  const parent = new Group();
  const spans = [
    [
      [0, 2, 5],
      [4, 2, 5],
    ],
    [
      [2, 7, 1],
      [2, 0, 1],
    ],
    [
      [-2, 8, 1],
      [0, 5, -4],
    ],
  ];
  craft(parent, ({ line, ring }) => {
    for (const [a, b] of spans) line(a, b, 0.1, 0xe0e0e0);
    ring(3, 2, 1, 5, 7, 0.04, 0x787879, 12);
  });
  const [rails] = parent.children;
  assert.equal(rails.count, spans.length + 12);
  const matrix = new Matrix4();
  const endpoint = (i, end) => {
    rails.getMatrixAt(i, matrix);
    return new Vector3(0, end - 0.5, 0).applyMatrix4(matrix);
  };
  spans.forEach((span, i) =>
    span.forEach((p, j) => {
      assert.ok(endpoint(i, j).distanceTo(new Vector3(...p)) < 1e-5);
    }),
  );
  for (let i = spans.length; i < rails.count; i++) {
    const next = i + 1 === rails.count ? spans.length : i + 1;
    assert.ok(endpoint(i, 1).distanceTo(endpoint(next, 0)) < 1e-5);
  }
  rails.computeBoundingSphere();
  assert.ok(Number.isFinite(rails.boundingSphere.radius));
});
