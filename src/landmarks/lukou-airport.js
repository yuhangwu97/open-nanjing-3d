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

function createAirlinerMesh(liveryColor = 0x2563eb, scale = 1.0) {
  const jet = new THREE.Group();
  // 流线圆柱机身与机鼻
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 12.5, 14), mats.whiteMarble);
  fuselage.rotation.z = Math.PI / 2;
  fuselage.position.y = 1.4;
  fuselage.castShadow = true;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.78, 2.4, 14), mats.whiteMarble);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(7.4, 1.4, 0);
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(0.78, 2.8, 14), mats.whiteMarble);
  tailCone.rotation.z = Math.PI / 2;
  tailCone.position.set(-7.6, 1.55, 0);
  // 驾驶舱深蓝风挡
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.1), mats.qingaoGlassMat);
  cockpit.position.set(6.4, 1.75, 0);
  // 后掠式主机翼与双发涡扇引擎短舱
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 13.8), mats.silverDome);
  mainWing.position.set(0.4, 1.35, 0);
  [-3.4, 3.4].forEach(ez => {
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 1.9, 10), new THREE.MeshStandardMaterial({ color: liveryColor, roughness: 0.3 }));
    engine.rotation.z = Math.PI / 2;
    engine.position.set(1.1, 0.92, ez);
    jet.add(engine);
  });
  // 垂尾与水平尾翼
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.1, 0.22), new THREE.MeshStandardMaterial({ color: liveryColor, roughness: 0.3 }));
  vTail.position.set(-6.8, 3.0, 0);
  vTail.rotation.z = 0.28;
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 4.8), mats.silverDome);
  hTail.position.set(-7.0, 1.6, 0);
  // 机翼尖端红色与绿色航行闪烁灯
  const navL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), mats.runwayRedLight);
  navL.position.set(0.2, 1.5, -6.9);
  const navR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), mats.runwayGreenLight);
  navR.position.set(0.2, 1.5, 6.9);

  jet.add(fuselage, nose, tailCone, cockpit, mainWing, vTail, hTail, navL, navR);
  jet.scale.setScalar(scale);
  return jet;
}

export default {
  id: 'lukou_airport',
  name: '南京禄口国际机场',
  build(scene, ctx) {
    const animatedAirplanes = [];
    let radarDishMesh = null;

    // buildLukouInternationalAirport
      const group = new THREE.Group();
      const { x: AX, z: AZ } = ctx.SPOTS_DB.lukou_airport.pinPos;
      group.scale.setScalar(1.08);
      group.position.set(AX, 0, AZ);

      // 1. 巨型停机坪混凝土地坪 (Apron 185m x 95m)
      const apron = new THREE.Mesh(new THREE.BoxGeometry(195, 0.5, 96), mats.platformInlay);
      apron.position.set(0, 0.25, 0);
      apron.receiveShadow = true;
      group.add(apron);

      // 2. T1（北）与 T2（南）双航站楼展翼双曲金属屋盖 + Y形指廊 + 登机廊桥
      [-14, 16].forEach((tz, tIdx) => {
        const term = new THREE.Group();
        term.position.set(0, 0.5, tz);

        // 主楼通透蓝玻幕墙与外倾Y形树状钢支撑柱
        const glassBody = new THREE.Mesh(new THREE.BoxGeometry(46, 6.8, 14), mats.qingaoGlassMat);
        glassBody.position.y = 3.4;
        term.add(glassBody);

        for (let cx = -21; cx <= 21; cx += 6) {
          [-7.5, 7.5].forEach(cz => {
            const yCol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 7.2, 8), mats.whiteMarble);
            yCol.position.set(cx, 3.6, cz);
            yCol.rotation.x = cz > 0 ? 0.16 : -0.16;
            term.add(yCol);
          });
        }

        // 双曲海鸥翼波浪形银白悬挑大屋盖 (Gull-Wing Curved Roof)
        const roofLift = x => Math.cos((x / 27) * Math.PI) * 1.8 + (x / 27) ** 2 * 3.2;
        const tRoofGeo = new THREE.BoxGeometry(54, 1.1, 20, 24, 2, 10);
        const rPos = tRoofGeo.attributes.position;
        for (let i = 0; i < rPos.count; i++) {
          const vx = rPos.getX(i), vy = rPos.getY(i), vz = rPos.getZ(i);
          const wave = roofLift(vx);
          rPos.setY(i, vy + wave);
        }
        tRoofGeo.computeVertexNormals();
        const tRoof = new THREE.Mesh(tRoofGeo, new THREE.MeshStandardMaterial({color:0xcdd2d3,roughness:.62}));
        tRoof.position.y = 7.4;
        tRoof.castShadow = true;
        term.add(tRoof);

        // 东西两侧延伸指廊与登机廊桥 (Concourses & Boarding Jetbridges)
        [-34, 34].forEach(wx => {
          const concourse = new THREE.Mesh(new THREE.BoxGeometry(26, 4.5, 6.5), mats.zahaWhiteFacade);
          concourse.position.set(wx, 2.25, 0);
          concourse.castShadow = true;
          term.add(concourse);

          // 伸向机坪的透明登机廊桥与停靠客机
          [-6, 6].forEach((bx, bIdx) => {
            const dirZ = tIdx === 0 ? -1 : 1;
            const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 7.5), mats.warmWindowGlow);
            bridge.position.set(wx + bx, 2.8, dirZ * 6.5);
            term.add(bridge);

            if (bIdx === 0) {
              const parkedJet = createAirlinerMesh(tIdx === 0 ? 0xdc2626 : 0x0284c7, 0.72);
              parkedJet.rotation.y = dirZ > 0 ? -Math.PI / 2 : Math.PI / 2;
              parkedJet.position.set(wx + bx + 1.5, 0, dirZ * 13.5);
              term.add(parkedJet);
            }
          });
        });

        craft(term, ({ block, line }) => {
          for (const s of [-1, 1]) {
            for (let i = -15; i <= 15; i++) block(i * 1.48, 3.36, s * 7.13, 0.107, 6.7, 0.19, 0x9daeb3);
            for (const y of [1.2, 3.35, 5.92]) block(0, y, s * 7.18, 46, 0.107, 0.26, 0xcdd3cb);
            for (let x = -21; x <= 21; x += 6) {
              for (const k of [-1, 1])
                line(
                  [x, 4.17, s * 7.5],
                  [x + 2.6 * k, 7 + roofLift(x + 2.6 * k), s * 8.23],
                  0.134,
                  0xc7cec8,
                );
            }
            for (const x of [-34, 34]) {
              block(x, 3.31, s * 3.32, 24, 0.93, 0.13, 0x425665);
              for (let k = -5; k <= 5; k++)
                block(x + k * 2.12, 3.36, s * 3.39, 0.11, 1.15, 0.22, 0xe7e3d4);
            }
          }
          for (let i = -12; i <= 12; i++) {
            const x = i * 2.25;
            block(x, 7.98 + roofLift(x), 0, 0.13, 0.12, 20.06, 0x919fa6);
          }
          const side = tIdx === 0 ? -1 : 1;
          for (const x of [-40, -28, 28, 40]) {
            block(x, 2.11, side * 9.86, 0.42, 4.24, 0.41, 0x73828b);
            for (const z of [4, 6, 8]) block(x, 2.83, side * z, 1.83, 1.7, 0.12, 0xa2a99f);
            block(x + 1.5, 0.053, side * 19.7, 0.14, 0.063, 15.76, 0xffbf36);
            block(x + 1.5, 0.056, side * 12.3, 3.25, 0.056, 0.19, 0xffbf36);
          }
        });
        const name=inscription(tIdx===0?'T1':'T2',6.3,2.41,0,5.02,tIdx===0?-7.55:7.55,'#f6f4de','#223f53');
        if(tIdx===0)name.rotation.y=Math.PI;
        term.add(name);
        group.add(term);
      });

      // 3. 中央综合交通中心 (GTC圆穹顶) 与高耸入云的【禄口机场空管塔台】
      const gtcDome = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.5, 5.2, 24), mats.qingaoGlassMat);
      gtcDome.position.set(0, 2.8, 1);
      group.add(gtcDome);

      const atcTower = new THREE.Group();
      atcTower.position.set(16, 0.5, 1);
      const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.8, 36, 12), mats.whiteMarble);
      towerShaft.position.y = 18;
      towerShaft.castShadow = true;
      const controlCab = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.2, 3.8, 16), mats.qingaoGlassMat);
      controlCab.position.y = 37.5;
      const cabRoof = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.8, 16), mats.whiteMarble);
      cabRoof.position.y = 39.8;
      radarDishMesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.45), mats.goldTrim);
      radarDishMesh.position.y = 41.2;
      atcTower.add(towerShaft, controlCab, cabRoof, radarDishMesh);
      craft(atcTower, ({ ring, line, block }) => {
        ring(0, 35.73, 0, 3.12, 3.12, 0.15, 0xd9dad2);
        ring(0, 36.41, 0, 3.12, 3.12, 0.063, 0xd9dad2);
        for (let j = 0; j < 16; j++) {
          const a = (j * Math.PI) / 8,
            x = Math.cos(a),
            z = Math.sin(a);
          line([x * 2.32, 35.66, z * 2.32], [x * 3.48, 39.38, z * 3.48], 0.064, 0xc0cacc);
          block(x * 3.12, 36, z * 3.12, 0.079, 0.84, 0.079, 0xccd1c7);
        }
      });
      craft(group, ({ block, line }) => {
        for (const s of [-1, 1]) {
          const z = 1 + s * 42.64;
          block(0, 0.556, z, 164, 0.055, 0.21, 0xf9b53f);
          for (let x = -80; x <= 80; x += 5) {
            for (const j of [-1, 1]) block(x, 0.56, z + j * 3.35, 2.5, 0.05, 0.13, 0xf0efdc);
          }
          for (const j of [-1, 1]) line([j * 82, 0.547, z], [j * 92, 0.547, 1 + s * 30], 0.12, 0xf9b53f);
        }
      });
      group.add(atcTower);

      // 4. 南北两条 4F 级平行主跑道 (Runway 06L/24R & 06R/24L)
      [-38, 38].forEach((rz, rIdx) => {
        const runway = new THREE.Mesh(new THREE.BoxGeometry(190, 0.25, 11.5), mats.runwayAsphalt);
        runway.position.set(0, 0.52, rz);
        runway.receiveShadow = true;
        group.add(runway);

        // 跑道白色虚线中线与两端钢琴键着陆标线
        for (let dx = -80; dx <= 80; dx += 10) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 0.45), mats.whiteMarble);
          dash.position.set(dx, 0.66, rz);
          group.add(dash);
        }
        [-88, 88].forEach(endX => {
          for (let pz = -4.2; pz <= 4.2; pz += 1.4) {
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 0.65), mats.whiteMarble);
            stripe.position.set(endX, 0.66, rz + pz);
            group.add(stripe);
          }
        });

        // 跑道两侧发光绿/红助航边灯
        for (let lx = -90; lx <= 90; lx += 12) {
          [-5.6, 5.6].forEach(sideZ => {
            const lightDot = new THREE.Mesh(
              new THREE.SphereGeometry(0.26, 6, 6),
              Math.abs(lx) > 75 ? mats.runwayRedLight : mats.runwayGreenLight
            );
            lightDot.position.set(lx, 0.78, rz + sideZ);
            group.add(lightDot);
          });
        }

        // 动态起飞拉升与进近降落的民航大客机
        const activeJet = createAirlinerMesh(rIdx === 0 ? 0xe11d48 : 0x0284c7, 0.92);
        if (rIdx === 1) activeJet.rotation.y = Math.PI;
        group.add(activeJet);
        animatedAirplanes.push({
          mesh: activeJet,
          rz,
          mode: rIdx === 0 ? 'takeoff' : 'landing',
          phase: rIdx * 0.5
        });
      });

      scene.add(group);
    if (ctx && ctx.addUpdater) {
      ctx.addUpdater((dt, elapsed) => {
      animatedAirplanes.forEach(ap => {
        const u = ((elapsed * 0.11) + ap.phase) % 1.0;
        if (ap.mode === 'takeoff') {
          const x = -92 + u * 210;
          const lift = u < 0.48 ? 0 : Math.pow((u - 0.48) / 0.52, 1.8) * 38;
          const pitch = u < 0.45 ? 0 : Math.min(0.32, (u - 0.45) * 0.85);
          ap.mesh.position.set(x, 0.65 + lift, ap.rz);
          ap.mesh.rotation.z = pitch;
        } else {
          const x = 92 - u * 210;
          const alt = u < 0.52 ? Math.pow((0.52 - u) / 0.52, 1.6) * 34 : 0;
          const pitch = u < 0.50 ? -0.14 : 0;
          ap.mesh.position.set(x, 0.65 + alt, ap.rz);
          ap.mesh.rotation.z = pitch;
        }
      });
      if (radarDishMesh) {
        radarDishMesh.rotation.y = elapsed * 2.2;
      }
    });
  }
  return group;
}
};
