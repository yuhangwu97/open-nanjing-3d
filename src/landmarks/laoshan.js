import { craft, contourPath, forest } from './craft.js';
import { laoshan } from '../data/jiangbei.js';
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
  id: 'laoshan',
  name: '南京老山国家森林公园',
  build(scene, ctx) {

    // buildLaoshanForestPark
      const group = new THREE.Group();
      group.position.set(laoshan.x, 0, laoshan.z);
      group.rotation.y = laoshan.yaw;

      // 0. 老山国家森林公园超大型生态林地台座 (176m x 518m)
      const laoshanBaseRim = new THREE.Mesh(new THREE.BoxGeometry(176, 0.7, 518), mats.platformInlay);
      laoshanBaseRim.position.set(0, 0.35, 0);
      laoshanBaseRim.receiveShadow = true;
      const laoshanBasePad = new THREE.Mesh(
        new THREE.BoxGeometry(168, 1.1, 510),
        new THREE.MeshStandardMaterial({ color: 0x1f5624, roughness: 0.85 })
      );
      laoshanBasePad.position.set(0, 0.55, 0);
      laoshanBasePad.receiveShadow = true;
      group.add(laoshanBaseRim, laoshanBasePad);

      // 老山山脊采用示意地形，保留东西两侧的林间公路和村舍。
      const tGeo = new THREE.PlaneGeometry(148, 490, 52, 128);
      tGeo.rotateX(-Math.PI / 2);
      const pos = tGeo.attributes.position;
      const cols = new Float32Array(pos.count * 3);
      const cBase = new THREE.Color(0x1b3b1e);
      const cMid = new THREE.Color(0x15803d);
      const cRidge = new THREE.Color(0x4d7c0f);
      const cRock = new THREE.Color(0x64748b);
      const cAutumn = new THREE.Color(0xd97706);

      // 9座主次交错的雄伟山峰群（天花山、老鹰山、狮子岭、平山、大刺山最高峰、龙洞山、胡家山、天井山、横山）
      const stripPeaks = [
        { x: -10, z: -195, h: 52, rx: 32, rz: 42 },
        { x: 14,  z: -140, h: 60, rx: 35, rz: 44 },
        { x: -12, z: -85,  h: 66, rx: 36, rz: 46 },
        { x: -4,  z: -32,  h: 78, rx: 40, rz: 50 }, // 老鹰山瞭望塔
        { x: 18,  z: 8,    h: 58, rx: 32, rz: 40 }, // 东翼副峰
        { x: 6,   z: 35,   h: 68, rx: 38, rz: 46 }, // 南侧山脊
        { x: -8,  z: 92,   h: 62, rx: 36, rz: 44 }, // 狮子岭（兜率寺）
        { x: 10,  z: 148,  h: 56, rx: 34, rz: 42 },
        { x: -4,  z: 198,  h: 46, rx: 30, rz: 38 }
      ];

      function calcLaoshanStripH(vx, vz) {
        let h = 0;
        const spineX = Math.sin(vz * 0.018) * 11.0;
        const distFromSpine = Math.abs(vx - spineX);
        const endTaper = Math.sin(THREE.MathUtils.clamp((vz + 238) / 476, 0, 1) * Math.PI);
        h += 32 * endTaper * Math.exp(-(distFromSpine * distFromSpine) / (2 * 28 * 28));

        for (let k = 0; k < stripPeaks.length; k++) {
          const pk = stripPeaks[k];
          const d = Math.hypot((vx - pk.x) / pk.rx, (vz - pk.z) / pk.rz);
          h += pk.h * 0.68 * Math.exp(-(d * d) * 1.12);
        }

        if (h > 2.5) {
          h += (Math.sin(vx * 0.11 + vz * 0.06) * 3.6 + Math.cos(vz * 0.09 - vx * 0.08) * 2.8) * Math.min(1, h / 24);
        }
        // A shallow terrace under the temple prevents the hillside from
        // cutting through its front wall and courtyard.
        const edge = Math.max(Math.abs(vx + 8) - 10, Math.abs(vz - 94) - 10);
        return THREE.MathUtils.lerp(68, Math.max(0, h), THREE.MathUtils.smoothstep(edge, 0, 7));
      }

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vz = pos.getZ(i);
        const rawY = calcLaoshanStripH(vx, vz);
        const vy = rawY < 1.2 ? 1.18 : rawY + 1.15;
        pos.setY(i, vy);
        const c = new THREE.Color().copy(cBase).lerp(vy > 42 ? cRidge : cMid, Math.min(1, vy / 68));
        if (vy > 58) c.lerp(cRock, Math.min(0.65, (vy - 58) / 28));
        if (Math.sin(vx * 0.10 + vz * 0.08) > 0.38 && vy < 40) c.lerp(cAutumn, 0.45);
        cols[i * 3] = c.r;
        cols[i * 3 + 1] = c.g;
        cols[i * 3 + 2] = c.b;
      }
      tGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      tGeo.computeVertexNormals();
      const mountain = new THREE.Mesh(
        tGeo,
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
      );
      mountain.castShadow = true;
      mountain.receiveShadow = true;
      group.add(mountain);

      // 喀斯特山崖巨石簇
      const rock = new THREE.MeshStandardMaterial({color:0x777663,flatShading:true});
      [[-18, -45, 7.5], [22, -25, 6.8], [-16, 48, 7.0], [18, 85, 6.2], [-12, -135, 6.5]].forEach(([rx, rz, rs]) => {
        const ry = calcLaoshanStripH(rx, rz) + 1.15;
        const crag = new THREE.Mesh(new THREE.DodecahedronGeometry(rs), rock);
        crag.scale.set(1.26, .4, .69);
        crag.rotation.set(.18,rz,.27);
        crag.position.set(rx, ry - 2.7, rz);
        group.add(crag);
      });

      // 老鹰山瞭望塔。五层围栏式六面塔，各层外围是连续的观景廊。
      const lookout = new THREE.Group();
      lookout.position.set(-4, calcLaoshanStripH(-4,-32) + .4, -32);
      const concrete = new THREE.MeshStandardMaterial({color:0xd6d0be});
      const slab = (bottom,top,y,h,material=concrete) => {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,h,6), material);
        mesh.position.y = y;
        mesh.castShadow = mesh.receiveShadow = true;
        lookout.add(mesh);
      };
      slab(7.45,6.44,.08,2.12);
      slab(2.38,2.07,9.4,17.2);
      craft(lookout, ({ block, ring, line }) => {
        const rail = 0x983f2e;
        for (let i = 0; i < 5; i++) {
          const y = 1.25 + i * 3.58;
          slab(4.45, 4.82, y, 0.46);
          ring(0, y + 1.36, 0, 4.64, 4.64, 0.092, rail, 6);
          ring(0, y + 0.73, 0, 4.64, 4.64, 0.05, rail, 6);
          for (let j = 0; j < 6; j++) {
            const a = (j * Math.PI) / 3,
              b = a + Math.PI / 3;
            const corner = (angle, r, h) => [Math.sin(angle) * r, h, Math.cos(angle) * r];
            line(corner(a, 3.86, y + 0.16), corner(a, 3.86, y + 3.5), 0.174, 0xe5deca);
            const left = corner(a, 4.64, 0),
              right = corner(b, 4.64, 0);
            for (let k = 0; k < 6; k++) {
              const interp = (t) => THREE.MathUtils.lerp(left[t], right[t], k / 6);
              block(interp(0), y + 0.78, interp(2), 0.066, 1.19, 0.066, rail, a);
            }
            const angle = (a + b) / 2;
            const r = (2.38 - i * 0.06) * 0.87;
            block(Math.sin(angle) * r, y + 1.89, Math.cos(angle) * r, 1.27, 1.91, 0.22, 0x364649, angle);
          }
        }
      });
      slab(5.35,5.35,19.14,.35);
      slab(5.38,.58,20.2,1.87,mats.darkGreyTile);
      slab(.26,.12,21.8,1.52,mats.bridgeSteel);
      group.add(lookout);

      // 3. 狮子岭千年古刹【兜率寺】（三进红墙金瓦禅院，Z = 92）
      const templeH = calcLaoshanStripH(-8, 92) + 1.15;
      const temple = new THREE.Group();
      temple.position.set(-8, templeH + 0.06, 92);
      const tWall = new THREE.Mesh(new THREE.BoxGeometry(15, 4.4, 11), mats.vermilionRed);
      tWall.position.y = 2.2;
      const tRoof = createChineseRoof(18.0, 13.5, 2.8, mats.imperialYellowGlaze, true);
      tRoof.position.y = 4.4;
      temple.add(tWall, tRoof);
      group.add(temple);

      // 4. 林间八角亭 (Z = 35) 与 东麓网红美丽乡村【不老村白墙黛瓦村落 & 老山石牌坊】(X = 52, Z = 15)
      const pavH = calcLaoshanStripH(6, 35) + 1.15;
      const eaglePav = new THREE.Group();
      eaglePav.position.set(6, pavH - 0.6, 35);
      const epCol = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 3.8, 8), mats.vermilionRed);
      epCol.position.y = 1.9;
      const epRoof = createChineseRoof(7.2, 7.2, 2.3, mats.goldTrim, true);
      epRoof.position.y = 3.8;
      eaglePav.add(epCol, epRoof);
      group.add(eaglePav);

      // 东麓山脚【不老村】江南院落与【老山国家森林公园】迎宾石牌坊
      [-25, 0, 25].forEach((vz, idx) => {
        const cottage = new THREE.Group();
        cottage.position.set(54, 1.1, vz);
        const cBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.2, 6.5), mats.whiteMarble);
        cBody.position.y = 2.1;
        const cRoof = createChineseRoof(10.2, 8.0, 1.9, mats.darkGreyTile, false);
        cRoof.position.y = 4.2;
        cottage.add(cBody, cRoof);
        group.add(cottage);
      });

      // 5. 纵贯整条老山东坡的【七珍线彩虹森林盘山公路】（长 420 单位）
      // Keep the lane on the east slope and reserve a sightline through the trees.
      const lane = z => 38 + 9 * Math.sin(z * 0.064) + 4 * Math.sin(z * 0.14);
      const bends = Array.from({length: 83}, (_, i) => i * 5 - 205);
      contourPath(group, bends.map(z => [lane(z), z]), (x,z) => calcLaoshanStripH(x,z) + 1.65, 3.2, 0xc3af8b);
      forest(group, 60, 224, (x,z) => {
        if (Math.abs(x-lane(z)) < 3.4 || Math.hypot(x+4,z+32) < 9 ||
            Math.hypot(x+8,z-92) < 10 || Math.hypot(x-6,z-35)<5) return;
        return calcLaoshanStripH(x,z) + .85;
      }, [0x173f30,0x315c39,0x47733a,0x608440,0x919542], 3720);
      craft(temple, ({ bays, block, line }) => {
        block(0, 0, 1, 17, 0.36, 14.8, 0xc3b7a3);
        bays(0, 0.2, 5.55, 14, 4, 5);
        for (let i = 0; i < 4; i++) block(0, 0.14 - i*0.04, 8.6 + i*0.45, 6.5, 0.13, 0.46, 0xd5cab0);
        for (const side of [-1, 1]) {
          for (let j = 0; j <= 4; j++) block(side*(3.1+j*1.3), .7, 8.1, .22, 1.2, .22, 0xe2d7bf);
          for (const y of [.5, 1.1]) line([side*3.1,y,8.1], [side*8.3,y,8.1], .08, 0xe2d7bf);
        }
      });
      for (let t = 0; t < 180; t++) {
        const tz = -220 + ((t * 31) % 440);
        const tx = ((t * 19) % 88) - 44;
        const ty = calcLaoshanStripH(tx, tz) + 1.15;
        if (ty < 3.0 || ty > 64 || Math.abs(tx-lane(tz)) < 3.4 || Math.hypot(tx+8,tz-92)<13) continue;
        const tree = t % 3 === 0 ? createWutongTree(1.05, t) : createChinesePine(1.15, t);
        tree.position.set(tx, ty - 0.2, tz);
        group.add(tree);
      }

      scene.add(group);
    return group;
  }
};
