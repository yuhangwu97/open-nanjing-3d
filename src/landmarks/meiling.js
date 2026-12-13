import { craft } from './craft.js';
import { villa } from './zhongshan/villa.js';
import * as THREE from 'three';
import { mats, wutongCrownMats, lakeShimmerTex } from '../core/materials.js';
import {
  sharedGeos,
  createChineseRoof,
  createBalustradeSegment,
  createWutongTree,
  createChinesePine,
  createCeremonialCypress,
  createWeepingWillow,
  createCherryTree,
  createRedMapleTree,
  createLushGreenTree,
  createNiushouLushTree,
  createExactBridgeApproachRamp,
  createCurvedTriangularPrism
} from '../core/geo-builder.js';
import {
  ZX_OFFSET_X,
  STAIR_START_Z,
  STAIR_END_Z,
  STAIR_START_Y,
  STAIR_END_Y,
  MEILING_CENTER_Z,
  getAxisElevation,
  getStairHalfWidth,
  getPurpleMountainHeight
} from '../core/constants.js';
import {
  createMingXiaolingPlaqueTexture,
  createJimingPlaqueTexture
} from '../core/textures.js';

export default {
  id: 'meiling',
  name: '美龄宫 · 梧桐宝石项链',
  build(scene, ctx) {
    const group = new THREE.Group();

      // 8.3 【美龄宫 & 法国梧桐宝石项链】 (大幅右移至 X = 545, Z = 82)
      const meiling = new THREE.Group();
      meiling.position.set(545, 0, MEILING_CENTER_Z);

      for (let i = 0; i < 5; i++) {
        const r = 12 + (4 - i) * 2.2;
        const layer = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 2.0, 1.1, 32), mats.grassLand);
        layer.position.y = i * 1.1 + 0.55;
        layer.scale.set(1, 1, 1.15);
        layer.receiveShadow = true;
        meiling.add(layer);
      }

      craft(meiling, ({ block, puff }) => {
        // Start at the terrace, then follow the fall of the five grass layers.
        for (let i = 0; i < 22; i++) {
          const z = 8.42 + i * .86;
          const top = Math.min(7.08 - i * .17, 6.01 - (z - 13.8) * .45);
          block(0, top / 2, z, 4.32, top, .87, 0xbdb6a7);
          for (const s of [-1, 1]) {
            block(s * 2.17, top + .06, z, .28, .57, .87, 0xdbd1bb);
          }
        }
        for (let i = 0; i < 85; i++) {
          const a = i * 2.4,
            r = 12.42 + (i % 9);
          const x = Math.cos(a) * r,
            z = Math.sin(a) * r * 1.15;
          if (Math.abs(x) < 3 && z > 0) continue;
          puff(x, 5.17 - (r - 12) * 0.43, z, 1.59, 1.42, 1.62, [0x4f7136, 0x627935, 0x365735][i % 3], a);
        }
      });
      const treePts = 44;
      for (let i = 0; i < treePts; i++) {
        const theta = (i / treePts) * Math.PI * 2;
        const sinT = Math.sin(theta), cosT = Math.cos(theta);
        const pinch = 0.56 + 0.44 * ((sinT + 1) / 2);
        const rx = 24 * pinch, rz = 28;
        const px = rx * cosT, pz = rz * sinT;

        [0.86, 1.10].forEach((sc, rIdx) => {
          const tree = createWutongTree(0.78 + (i % 3) * 0.05, i + rIdx * 5);
          tree.position.set(px * sc, sc < 1 ? 0.8 : 0, pz * sc);
          meiling.add(tree);
        });
      }

      for (let i = 0; i < 10; i++) {
        const dz = -30 - i * 2.4;
        const spread = 2.6 + i * 1.15;
        [-1, 1].forEach((side, sIdx) => {
          const wt = createWutongTree(0.8, i + sIdx);
          wt.position.set(side * spread, 0, dz);
          meiling.add(wt);
        });
      }

      const palace = villa();
      palace.scale.set(.5, .559, .53);
      palace.position.y = 5.5;
      meiling.add(palace);

      group.add(meiling);

      // -------------------------------------------------------------------------


    scene.add(group);

    return group;
  }
};
