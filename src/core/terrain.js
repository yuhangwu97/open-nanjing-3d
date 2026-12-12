import * as THREE from 'three';
import { createMasterplanGroundTexture } from './textures.js';

export function buildSandboxTableBase(scene, mats) {
  const baseGroup = new THREE.Group();

  // 1. 沙盘底层深色金属托盘底座（扩展至 2636 x 2086，中心 X = -20, Z = 45，顶面位于 Y = -4.6）
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(2636, 10, 2086), mats.sandboxBase);
  tableBase.position.set(-20, -9.6, 45);
  baseGroup.add(tableBase);

  // 2. 全域沙盘主陆地层 (扩展至 2600 x 2050，顶面精确位于 Y = -0.35)
  const masterGroundTex = createMasterplanGroundTexture();
  const landMat = new THREE.MeshStandardMaterial({
    map: masterGroundTex,
    roughness: 0.88,
    metalness: 0.04,
  });
  const landPlane = new THREE.Mesh(new THREE.BoxGeometry(2600, 4.2, 2050), landMat);
  landPlane.position.set(-20, -2.45, 45);
  landPlane.receiveShadow = true;
  baseGroup.add(landPlane);

  // 3. 沙盘四周外框金属收口边条 (2600 x 2050)
  [
    { x: -20, z: -984, w: 2616, d: 8 },
    { x: -20, z: 1074, w: 2616, d: 8 },
    { x: -1324, z: 45, w: 8, d: 2050 },
    { x: 1284, z: 45, w: 8, d: 2050 },
  ].forEach((b) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(b.w, 4.5, b.d), mats.sandboxRim);
    bar.position.set(b.x, -2.35, b.z);
    baseGroup.add(bar);
  });

  scene.add(baseGroup);
}
