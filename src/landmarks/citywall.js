import { craft, inscription } from './craft.js';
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
  id: 'citywall',
  name: '南京城墙 · 中华门瓮城',
  build(scene, ctx) {

    // buildMingCityWallZhonghuamen
      const group = new THREE.Group();
      const WX = -10, WZ = 215;
      group.position.set(WX, 0, WZ);

      // 1. 南侧外立面（Z = +14.5）面向城外外秦淮河护城河（Z = +23）与长干桥
      const moatWater = new THREE.Mesh(new THREE.BoxGeometry(114, 0.45, 11), mats.qinhuaiWater);
      moatWater.position.set(0, -0.02, 23);
      moatWater.name = 'illustrated-moat';
      group.add(moatWater);

      const changganBridge = new THREE.Group();
      changganBridge.name = 'illustrated-bridge';
      // The existing Changgan crossing has a continuous roadway, with
      // pavements and railings above eight short spans. Depth is compressed.
      craft(changganBridge, ({ block }) => {
        block(0, 1.44, 23.5, 8.8, 0.49, 13.5, 0x94938c);
        block(0, 1.73, 23.5, 6.26, 0.11, 13.5, 0x4e5558);
        for (let i = 1; i < 8; i++) block(0, 0.63, 16.75 + (i * 13.5) / 8, 8.3, 1.26, 0.31, 0x88847a);
        for (const side of [-1, 1]) {
          block(side * 3.78, 1.79, 23.5, 1.27, 0.23, 13.5, 0xcac5b6);
          for (let i = 0; i < 10; i++)
            block(side * 4.12, 2.41, 16.9 + i * 1.46, 0.18, 1.09, 0.19, 0xddd5c5);
          for (const y of [2.25, 2.93]) block(side * 4.12, y, 23.5, 0.18, 0.15, 13.32, 0xc4bda9);
        }
        for (let i = 0; i < 5; i++) block(0, 1.799, 18 + i * 2.72, 0.069, 0.025, 1.41, 0xeee6cc);
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(8.81, 0.34, 8.7), mats.asphaltRoad);
        ramp.rotation.x = 0.2;
        ramp.position.set(0, 0.765, 34.43);
        changganBridge.add(ramp);
      });
      group.add(changganBridge);

      // 2. 中华门瓮城朝向修正（“瓮城在城墙里面”）：
      // 南侧最外立面城墙 (Z = +14.5) 与东西两翼环城明城墙齐平；
      // 三道内瓮城院落、四重券门、27个藏兵洞与左右登城马道全部朝北（-Z，城内方向）延伸！
      const wallH = 11.5;
      [-17.5, 17.5].forEach(sideX => {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, wallH, 32), mats.ancientBrickMat);
        sideWall.position.set(sideX, wallH / 2, 0);
        sideWall.castShadow = true;
        sideWall.receiveShadow = true;
        group.add(sideWall);
      });

      // 由南（城外侧主城门 Z=+14.5）向北（城内侧内瓮城门 Z=+5.0 -> -4.5 -> -14.0）依次贯穿四道城门横墙
      [14.5, 5.0, -4.5, -14.0].forEach((gz, gIdx) => {
        // gIdx === 0 (Z = +14.5) 为南侧面向护城河的主城门厚城台 (厚 5.6m)
        const thickness = gIdx === 0 ? 5.6 : 3.2;
        // The barrel vault cuts through each wall so all four openings line up.
        const face = new THREE.Shape();
        face.moveTo(-17.5,0);
        face.lineTo(-2.3,0);
        face.lineTo(-2.3,4.4);
        face.absarc(0,4.4,2.3,Math.PI,0,true);
        face.lineTo(2.3,0);
        face.lineTo(17.5,0);
        face.lineTo(17.5,wallH);
        face.lineTo(-17.5,wallH);
        face.closePath();
        const geometry = new THREE.ExtrudeGeometry(face, {depth:thickness, bevelEnabled:false});
        const gateWall = new THREE.Mesh(geometry, mats.ancientBrickMat);
        gateWall.position.z = gz - thickness/2;
        gateWall.castShadow = gateWall.receiveShadow = true;
        group.add(gateWall);
        for (const side of [-1,1]) {
          const z = gz+side*thickness/2;
          const rim = new THREE.Mesh(new THREE.TorusGeometry(2.46,.19,6,32,Math.PI),mats.platformInlay);
          rim.position.set(0,4.4,z);
          group.add(rim);
        }
      });

      // 3. 城墙顶部环绕一圈的【凹凸雉堞垛口 (Crenellated Battlements)】
      for (let bx = -18.5; bx <= 18.5; bx += 2.6) {
        [-16.2, 16.2].forEach(bz => {
          const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 0.8), mats.mingBrick);
          merlon.position.set(bx, wallH + 0.65, bz);
          group.add(merlon);
        });
      }
      for (let bz = -14; bz <= 14; bz += 2.6) {
        [-19.2, 19.2].forEach(bx => {
          const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.35, 1.4), mats.mingBrick);
          merlon.position.set(bx, wallH + 0.65, bz);
          group.add(merlon);
        });
      }

      // 4. 东西两翼环城明城墙（与南侧外立面 Z = +14.5 齐平！）与城内北侧左右对称宽阔斜坡【登城马道】（Z = -11.5）
      [-1, 1].forEach(side => {
        const horseRamp = new THREE.Mesh(new THREE.BoxGeometry(24, 3.5, 6.5), mats.ancientBrickMat);
        horseRamp.position.set(side * 29, 5.6, -11.5);
        horseRamp.rotation.z = -side * 0.34;
        horseRamp.castShadow = true;
        group.add(horseRamp);

        // 与南侧外立面 (Z = +14.5) 齐平延伸的环城明城墙，凸显“瓮城在城墙里面（北侧城内）”的防御格局
        const wingWall = new THREE.Mesh(new THREE.BoxGeometry(38, 9.5, 4.8), mats.mingBrick);
        wingWall.position.set(side * 38, 4.75, 14.5);
        wingWall.name = 'wing';
        wingWall.castShadow = true;
        group.add(wingWall);
        for (let mx = 21; mx <= 56; mx += 3.2) {
          const wMerlon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 0.85), mats.ancientBrickMat);
          wMerlon.name = 'wing';
          wMerlon.position.set(side * mx, 10.1, 16.5);
          group.add(wMerlon);
        }
      });

      // The present-day gate has an open terrace. Thirteen vaults face the inner
      // courtyard, and seven run along each ramp.
      group.add(inscription('門 華 中', 6,1.65,0,8.6,17.45,'#3d352c','#c8bea4'));
      craft(group, ({ block, line }) => {
        const stone = 0x8f897c;
        const niche = (x, y, z, side = 0) => {
          const shell = (u, v, w, h, col, depth) =>
            side
              ? block(x - side * depth, y + v, z + u, 0.12, h, w, col)
              : block(x + u, y + v, z - depth, w, h, 0.12, col);
          shell(0, 1.23, 2.76, 2.46, stone, 0.04);
          shell(0, 1.23, 2.28, 2.46, 0x1c2020, 0.11);
          for (let i = -6; i <= 6; i++) {
            const dy = Math.sqrt(1.23 ** 2 - (i * 0.19) ** 2);
            shell(i * 0.19, 2.4 + dy / 2, 0.21, dy, 0x202324, 0.11);
            shell(i * 0.19, 2.4 + dy, 0.23, 0.22, stone, 0.18);
          }
        };
        for (let i = -3; i <= 3; i++) {
          niche(i * 4.1, 7.05, 11.7);
          if (i) niche(i * 4.42, 0.08, 11.7);
        }
        block(0, 6.96, 11.22, 33, 0.28, 1.25, stone);
        for (const side of [-1, 1]) {
          for (let i = -3; i <= 3; i++) niche(side * 15.4, 0.1, i * 3.82, side);
          block(side * 2.48, 2.2, 17.34, 0.35, 4.4, 0.3, stone);
          for (let i = 0; i < 17; i++) {
            const y = 0.55 + i * 0.57;
            const inner = y < 7 ? 2.75 : 0;
            const span = (17.5 - inner) / 9;
            for (let k = 0; k < 9; k++) {
              const x = inner + span * (k + 0.5);
              const tint = [0x666660, 0x696964, 0x5a5e5b, 0x656761, 0x565853][(k * 7 + i * i) % 5];
              block(side * x, y, 17.32, span - 0.017, 0.658, 0.076, tint);
            }
          }
        }
        block(0, 10.72, 17.3, 35.4, 0.32, 0.49, stone);
        for (let i = 0; i < 21; i++) {
          const theta = ((i + 0.5) * Math.PI) / 21;
          const pt = (r) => [r * Math.cos(theta), 4.4 + r * Math.sin(theta), 17.45];
          line(pt(2.32), pt(2.86), 0.165, i % 2 ? 0x9a9182 : 0xb3a898);
        }
      });
      scene.add(group);
    return group;
  }
};
