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
  id: 'qingao_arena',
  name: '南京青奥体育馆',
  build(scene, ctx) {

    // buildQingaoSportsParkArena
      const group = new THREE.Group();
      const GX = -635, GZ = 95;
      group.scale.setScalar(1.15);
      group.position.set(GX, 0, GZ);

      // 1. 滨江青奥体育公园景观大底座与S形二层流线云端连廊
      const parkBase = new THREE.Mesh(new THREE.CylinderGeometry(42, 45, 1.0, 40), mats.platformInlay);
      parkBase.scale.set(1.25, 1, 0.85);
      parkBase.position.y = 0.5;
      parkBase.receiveShadow = true;
      group.add(parkBase);

      // S形流线高架云端平台 (Connecting Skywalk)
      const sCurvePts = [
        new THREE.Vector3(-28, 3.8, 10),
        new THREE.Vector3(-8, 4.2, 12),
        new THREE.Vector3(8, 4.2, -6),
        new THREE.Vector3(26, 3.8, -8)
      ];
      const sBridge = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sCurvePts), 36, 3.5, 8, false),
        mats.zahaWhiteFacade
      );
      sBridge.scale.set(1, 0.22, 1);
      group.add(sBridge);

      // 2. 东馆：2.1万座【南京青奥体育馆（“江鸥展翅”流线双曲巨构）】(X = 16, Z = 2)
      const arenaGroup = new THREE.Group();
      arenaGroup.position.set(16, 1.0, 2);

      // 内部深蓝发光玻璃幕墙核心与横向银白流线百叶环带
      const glassCore = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 12.5, 9.5, 36), mats.qingaoGlassMat);
      glassCore.scale.set(1.28, 1, 0.92);
      glassCore.position.y = 4.8;
      arenaGroup.add(glassCore);

      for (let b = 1; b <= 4; b++) {
        const louverRing = new THREE.Mesh(
          new THREE.CylinderGeometry(14.8 + b * 0.2, 14.4 + b * 0.2, 0.55, 36, 1, true),
          b % 2 === 0 ? mats.zahaWhiteFacade : mats.magnoliaLamp
        );
        louverRing.scale.set(1.3, 1, 0.94);
        louverRing.position.y = b * 1.9;
        arenaGroup.add(louverRing);
      }

      // 灵魂结构：“江鸥展翅”双曲波浪银白金属屋盖（两侧如海鸥双翼高高扬起，前端向南悬挑出尖锐鸥喙）
      const wingRoofGeo = new THREE.SphereGeometry(17.5, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const wPos = wingRoofGeo.attributes.position;
      for (let i = 0; i < wPos.count; i++) {
        let vx = wPos.getX(i) * 1.38;
        let vy = wPos.getY(i) * 0.52;
        let vz = wPos.getZ(i) * 1.05;
        // 东西双翼向上掀起 (Gull-wing lift)，南北方向呈S流线起伏并在南端悬挑成鸥喙
        const wingLift = Math.pow(Math.abs(vx) / 22, 1.6) * 5.8 - Math.cos((vz / 18) * Math.PI) * 1.6;
        if (vz > 8) {
          vx *= (1 - (vz - 8) * 0.035); // 南端收拢成海鸥喙尖
          vy += (vz - 8) * 0.25;
        }
        wPos.setXYZ(i, vx, vy + 7.2 + wingLift * 0.55, vz);
      }
      wingRoofGeo.computeVertexNormals();
      const gullRoof = new THREE.Mesh(wingRoofGeo,
        new THREE.MeshStandardMaterial({color:0xcdd5da,metalness:.18,roughness:.58,side:THREE.DoubleSide}));
      gullRoof.castShadow = true;
      arenaGroup.add(gullRoof);
      // The original wireframe exposed all triangulation. Follow the cladding seams only.
      craft(arenaGroup, ({ block, line, ring }) => {
        const { widthSegments: cols, heightSegments: rows } = wingRoofGeo.parameters;
        const pt = (i, j) => new THREE.Vector3().fromBufferAttribute(wPos, j * (cols + 1) + i).toArray();
        for (let i = 0; i < cols; i++) {
          for (let j = 1; j <= rows; j++) {
            if (i % 2 === 0) line(pt(i, j - 1), pt(i, j), 0.053, 0xf2f1eb);
            if (j % 4 === 0) line(pt(i, j), pt(i + 1, j), 0.048, 0x94a6aa);
          }
          const a = (2 * Math.PI * i) / cols;
          const base = [Math.sin(a) * 16.52, 0.28, Math.cos(a) * 11.86];
          for (const s of [-1, 1]) {
            const b = a + (s * Math.PI) / cols;
            line(base, [Math.sin(b) * 18.62, 8.28, Math.cos(b) * 13.48], 0.079, 0xcbd1d2);
          }
        }
        for (let i = 0; i < 9; i++)
          block(0, -0.89 + i * 0.12, 17.36 - i * 0.52, 16, 0.18, 0.58, 0xc0bdb4);
        ring(0, 0.12, 0, 16.9, 12.28, 0.15, 0xd4cfc6, 48);
      });
      group.add(arenaGroup);

      // 3. 西场：1.8万座【青奥体育场（半敞口月牙形海浪看台与绿茵跑道）】(X = -20, Z = -4)
      const stadiumGroup = new THREE.Group();
      stadiumGroup.position.set(-20, 1.0, -4);

      const turf = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 0.3, 32), mats.aotiTurfMat);
      turf.scale.set(1.2, 1, 0.85);
      turf.position.y = 0.25;
      const blueTrack = new THREE.Mesh(new THREE.RingGeometry(9.0, 13.2, 36), mats.qingaoGlassMat);
      blueTrack.rotation.x = -Math.PI / 2;
      blueTrack.scale.set(1.2, 0.85, 1);
      blueTrack.position.y = 0.28;
      stadiumGroup.add(turf, blueTrack);

      // C字形海浪悬挑白玉屋盖
      // A thin rising crescent opens toward the playing field.
      craft(stadiumGroup, ({ line, block, ring }) => {
        const white = 0xebeade;
        for (let i = 0; i < 6; i++)
          ring(0, 0.43, 0, 11.65 + i * 0.78, 8.21 + i * 0.55, 0.028, 0x91b6bf, 54);
        ring(0, 0.45, 0, 1.64, 1.64, 0.044, white);
        block(0, 0.46, 0, 0.089, 0.048, 9.44, white);
        for (const s of [-1, 1]) {
          block(0, 0.46, s * 4.7, 16.6, 0.049, 0.088, white);
          block(s * 8.3, 0.46, 0, 0.089, 0.049, 9.44, white);
          block(s * 6.25, 0.46, 0, 0.089, 0.049, 4.4, white);
          for (const t of [-1, 1]) block(s * 7.25, 0.46, t * 2.2, 2, 0.049, 0.089, white);
        }
        const edge = (i, r, y) => {
          const a = (i / 40 - 0.5) * Math.PI * 1.29;
          return [r * 1.2 * Math.sin(a), y + Math.cos(a) * 1.48, -r * 0.85 * Math.cos(a)];
        };
        for (let i = 0; i < 40; i++) {
          for (let j = 0; j < 7; j++) {
            const r = 11.5 + j * 0.78;
            line(edge(i, r, 4.8), edge(i + 1, r, 4.8), 0.46, 0xd3dbdb);
          }
          if (i % 2 === 0) {
            const [x, , z] = edge(i, 14.5, 0);
            line(edge(i, 15.8, 4.8), [x, 0, z], 0.14, 0x9caaaa);
          }
          for (let k = 0; k < 3; k++) {
            const seat = (j) =>
              [...edge(j, 13.4 + k * 0.6, 0)].map((v, c) => (c === 1 ? 0.72 + k * 0.49 : v));
            line(seat(i), seat(i + 1), 0.38, k === 1 ? 0x6fa5ba : 0x40668b);
          }
        }
      });
      group.add(stadiumGroup);
      scene.add(group);
    return group;
  }
};
