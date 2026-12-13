import { InstancedMesh, Object3D, Color } from 'three';
import { sharedGeos } from './geo-builder.js';

// Only opt in scenery primitives. Vehicles, boats and custom landmark meshes
// must stay in their own parent coordinate systems.
export function batchVegetation(scene) {
  const { trunkCyl, branchCyl, wutongPuff, pinePad, cypressTier, willowStrand } = sharedGeos;
  const primitives = new Set([trunkCyl, branchCyl, wutongPuff, pinePad, cypressTier, willowStrand]);
  const buckets = new Map();
  scene.updateMatrixWorld(true);
  const inverse = scene.matrixWorld.clone().invert();
  const local = inverse.clone();
  scene.traverseVisible((mesh) => {
    if (!mesh.isMesh || mesh.isInstancedMesh || !primitives.has(mesh.geometry)) return;
    const x = mesh.matrixWorld.elements[12],
      z = mesh.matrixWorld.elements[14];
    const key = [
      Math.floor(x / 300),
      Math.floor(z / 300),
      mesh.geometry.id,
      mesh.material.id,
      mesh.castShadow,
      mesh.receiveShadow,
    ].join('/');
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(mesh);
  });
  for (const items of buckets.values()) {
    if (items.length < 4) continue;
    const first = items[0];
    const batch = new InstancedMesh(first.geometry, first.material, items.length);
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    items.forEach((mesh, i) => {
      batch.setMatrixAt(i, local.multiplyMatrices(inverse, mesh.matrixWorld));
      mesh.removeFromParent();
    });
    scene.add(batch);
  }
}

export function instances(scene, geometry, material, items, shadows = false) {
  const mesh = new InstancedMesh(geometry, material, items.length);
  const tint = new Color();
  const transform = new Object3D();
  items.forEach(({ x, y, z, w, h, d, angle = 0, color }, i) => {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.y = angle;
    transform.updateMatrix();
    mesh.setMatrixAt(i, transform.matrix);
    if (color !== undefined) mesh.setColorAt(i, tint.set(color));
  });
  mesh.castShadow = shadows;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}
