import { Color, Matrix4, Vector3 } from 'three';

// At city scale skip fine latticework, handrails and individual blooms. Move
// the large silhouettes to the front of each batch once. Changing only the
// instance count avoids duplicating geometry or allocating during a flight.
export function tourModel(create, scale, ctx) {
  const root = create(ctx);
  const part = new Matrix4(), swap = new Matrix4(), size = new Vector3();
  const color = new Color(), other = new Color();
  const range = Math.max(360, 400 * scale);
  root.traverse(mesh => {
    if (!mesh.isInstancedMesh || !mesh.instanceColor || mesh.count < 60) return;
    const total = mesh.count;
    let large = 0;
    for (let i = 0; i < total; i++) {
      mesh.getMatrixAt(i, part);
      size.setFromMatrixScale(part);
      const { x, y, z } = size;
      if (Math.max(x*y, y*z, z*x) < 3 && Math.max(x, y, z) < 6) continue;
      if (i !== large) {
        mesh.getMatrixAt(large, swap);
        mesh.getColorAt(i, color);
        mesh.getColorAt(large, other);
        mesh.setMatrixAt(large, part);
        mesh.setColorAt(large, color);
        mesh.setMatrixAt(i, swap);
        mesh.setColorAt(i, other);
      }
      large++;
    }
    if (large === total) return;
    mesh.onBeforeRender = (_renderer, _scene, camera) => {
      mesh.count = camera.position.distanceToSquared(root.position) < range * range ? total : large;
    };
  });
  return root;
}
