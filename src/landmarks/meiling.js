import { craft } from './craft.js';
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

      const palace = new THREE.Group();
      const pTerr = new THREE.Mesh(new THREE.BoxGeometry(20, 1.6, 16), mats.whiteMarble);
      pTerr.position.y = 0.8;
      for (let bx = -9.5; bx <= 9.5; bx += 2.375) {
        [-7.6, 7.6].forEach(bz => {
          if (bz > 0 && Math.abs(bx) < 2.17) return;
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.2, 0.42), mats.whiteMarble);
          post.position.set(bx, 1.6, bz);
          palace.add(post);
        });
      }
      const pBody = new THREE.Mesh(new THREE.BoxGeometry(14, 5.8, 10), mats.palaceCream);
      pBody.position.y = 4.4;
      pBody.castShadow = true;
      for (let cx = -6; cx <= 6; cx += 3) {
        const rCol = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 5.8, 8), mats.vermilionRed);
        rCol.position.set(cx, 4.4, 5.1);
        palace.add(rCol);
      }
      const mRoof1 = createChineseRoof(18, 13.5, 2.3, mats.greenGlaze, false);
      mRoof1.position.y = 7.3;
      const mRoof2 = createChineseRoof(14, 10.2, 3.1, mats.greenGlaze, true);
      mRoof2.position.y = 9.5;

      const buick = new THREE.Group();
      const carBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.5), mats.cypressNeedles);
      carBody.position.y = 0.55;
      const carCab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 1.3), mats.greenGlaze);
      carCab.position.y = 1.15;
      buick.add(carBody, carCab);
      buick.position.set(0, 1.6, 6.2);

      // Two rows of timber windows continue around the sides of the villa.
      craft(palace, ({ block }) => {
        for (const s of [-1, 1]) {
          for (const y of [2.87, 5.67]) {
            for (const x of [-4.5, -1.5, 1.5, 4.5]) {
              block(x, y, s * 5.045, 1.93, 1.9, 0.14, 0x365058);
              for (const dx of [-0.82, 0, 0.82]) block(x + dx, y, s * 5.135, 0.09, 1.93, 0.14, 0x653c2b);
              block(x, y + 0.37, s * 5.15, 1.88, 0.085, 0.13, 0xceb78e);
            }
            for (const z of [-3, 0, 3]) {
              block(s * 7.06, y, z, 0.14, 1.84, 1.84, 0x35525a);
              block(s * 7.15, y, z, 0.14, 1.84, 0.085, 0xceb78e);
              block(s * 7.16, y + 0.34, z, 0.14, 0.09, 1.91, 0xceb78e);
            }
          }
          for (let i = -15; i <= 15; i++) {
            if (s > 0 && Math.abs(i) < 4) continue;
            block(i * 0.59, 2.11, s * 7.61, 0.13, 1.08, 0.13, 0xe9dec1);
          }
          if (s < 0) block(0, 2.66, -7.61, 19.6, 0.17, 0.23, 0xf3e7cf);
          else for (const x of [-6, 6]) block(x, 2.66, 7.61, 7.44, 0.17, 0.23, 0xf3e7cf);
          block(0, 4.21, s * 5.22, 14.15, 0.21, 0.83, 0xe3d4b4);
        }
        block(0, 4.12, 5.93, 12.67, 0.29, 1.78, 0xe1d8c2);
        block(0, 5.27, 6.74, 12.6, 0.16, 0.2, 0xf8e8cf);
        for (let i = -12; i <= 12; i++) block(i * 0.51, 4.74, 6.74, 0.146, 1.16, 0.15, 0xe3d8c8);
        for (let i = -15; i <= 15; i++)
          block(i * 0.47, 7.15, 5.49, 0.28, 0.38, 0.81, i % 2 ? 0x315f4b : 0x548877);
      });
      craft(buick, ({ block }) => {
        for (const s of [-1, 1]) {
          for (const x of [-1.02, 1.02]) {
            const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 16), mats.darkDoor);
            tire.rotation.x = Math.PI / 2;
            tire.position.set(x, 0.35, 0.73 * s);
            buick.add(tire);
            block(x, 0.35, 0.86 * s, 0.23, 0.23, 0.07, 0xcabea7);
          }
          for (const x of [-0.41, 0.41]) block(x, 1.21, 0.665 * s, 0.73, 0.44, 0.066, 0x40626b);
        }
      });
      palace.add(pTerr, pBody, mRoof1, mRoof2, buick);
      palace.position.y = 5.5;
      meiling.add(palace);

      group.add(meiling);

      // -------------------------------------------------------------------------


    scene.add(group);

    return group;
  }
};
