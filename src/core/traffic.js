import * as THREE from 'three';
import { CITY_ROAD_SEGMENTS } from './constants.js';

function buildActorBatches(group, mats, vehicles, pedestrians) {
  const batches = [];
  function batch(name, geometry, material, count, castShadow = false) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.name = name;
    mesh.castShadow = castShadow;
    // A sphere derived from the current poses could cull a later position on the route.
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(mesh);
    batches.push(mesh);
    return mesh;
  }

  const busCount = vehicles.filter((vehicle) => vehicle.isBus).length;
  const carCount = vehicles.length - busCount;
  const paint = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2, metalness: 0.8 });
  const carParts = [
    batch('car bodies', new THREE.BoxGeometry(1.45, 0.58, 3).translate(0, 0.48, 0), paint, carCount),
    batch('car cabins', new THREE.BoxGeometry(1.25, 0.48, 1.65).translate(0, 0.92, -0.15), glass, carCount),
  ];
  const busParts = [
    batch('bus bodies', new THREE.BoxGeometry(1.7, 1.35, 4.6).translate(0, 0.85, 0), paint, busCount, true),
    batch(
      'bus windows',
      new THREE.BoxGeometry(1.76, 0.55, 4.1).translate(0, 1.05, 0),
      mats.warmWindowGlow,
      busCount,
    ),
    batch(
      'bus roof units',
      new THREE.BoxGeometry(1.2, 0.22, 2.4).translate(0, 1.62, 0),
      mats.whiteMarble,
      busCount,
    ),
  ];
  const lightGeometry = new THREE.BoxGeometry(0.28, 0.18, 0.1);
  const lightCount = vehicles.length * 2;
  const headlights = batch('headlights', lightGeometry, new THREE.MeshBasicMaterial({ color: 0xfef08a }), lightCount);
  const taillights = batch('taillights', lightGeometry, new THREE.MeshBasicMaterial({ color: 0xef4444 }), lightCount);
  const lightOffsets = (z) => [-0.48, 0.48].map((x) => new THREE.Matrix4().makeTranslation(x, 0.52, z));
  const carLights = { front: lightOffsets(1.52), rear: lightOffsets(-1.52) };
  const busLights = { front: lightOffsets(2.32), rear: lightOffsets(-2.32) };

  const heads = batch(
    'pedestrian heads',
    new THREE.SphereGeometry(0.28, 8, 8).translate(0, 1.28, 0),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 }),
    pedestrians.length,
  );
  const torsos = batch(
    'pedestrian clothes',
    new THREE.CylinderGeometry(0.24, 0.34, 1.05, 8).translate(0, 0.55, 0),
    new THREE.MeshStandardMaterial({ roughness: 0.6 }),
    pedestrians.length,
  );
  const tint = new THREE.Color();
  let carIndex = 0;
  let busIndex = 0;
  for (const vehicle of vehicles) {
    vehicle.parts = vehicle.isBus ? busParts : carParts;
    vehicle.lights = vehicle.isBus ? busLights : carLights;
    vehicle.bodyIndex = vehicle.isBus ? busIndex++ : carIndex++;
    vehicle.parts[0].setColorAt(vehicle.bodyIndex, tint.setHex(vehicle.color));
  }
  pedestrians.forEach((pedestrian, i) => torsos.setColorAt(i, tint.setHex(pedestrian.color)));

  const lightMatrix = new THREE.Matrix4();
  return (dt, elapsed) => {
    for (let i = 0; i < vehicles.length; i++) {
      const vehicle = vehicles[i];
      const { mesh, parts, bodyIndex, lights } = vehicle;
      vehicle.u = (vehicle.u + vehicle.speed * dt) % 1;
      mesh.position.lerpVectors(vehicle.start, vehicle.end, vehicle.u);
      mesh.updateMatrix();
      for (const part of parts) part.setMatrixAt(bodyIndex, mesh.matrix);
      for (let side = 0; side < 2; side++) {
        const lightIndex = i * 2 + side;
        headlights.setMatrixAt(lightIndex, lightMatrix.multiplyMatrices(mesh.matrix, lights.front[side]));
        taillights.setMatrixAt(lightIndex, lightMatrix.multiplyMatrices(mesh.matrix, lights.rear[side]));
      }
    }
    for (let i = 0; i < pedestrians.length; i++) {
      const pedestrian = pedestrians[i];
      const { mesh } = pedestrian;
      pedestrian.u += pedestrian.dir * pedestrian.speed * dt;
      if (pedestrian.u > 1) { pedestrian.u = 1; pedestrian.dir = -1; }
      if (pedestrian.u < 0) { pedestrian.u = 0; pedestrian.dir = 1; }
      mesh.position.lerpVectors(pedestrian.p1, pedestrian.p2, pedestrian.u);
      mesh.position.y += Math.abs(Math.sin(elapsed * 7.5 + pedestrian.phase)) * 0.18;
      mesh.updateMatrix();
      heads.setMatrixAt(i, mesh.matrix);
      torsos.setMatrixAt(i, mesh.matrix);
    }
    for (const mesh of batches) mesh.instanceMatrix.needsUpdate = true;
  };
}

export function buildCityTrafficAndPedestrians(scene, mats) {
      const animatedCityCars = [];
      const animatedPedestrians = [];
      const trafficGroup = new THREE.Group();

      const roadAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x293548, roughness: 0.85 });
      const sidewalkSlateMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 });
      const doubleYellowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      const laneDashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.65 });

      const dashGeometry = new THREE.BoxGeometry(0.14, 0.18, 4.2);

      // 1. 构建统一的 3D 实体城市路网网格（含中央双黄线柏油机动车道与两侧浅灰人行道）
      CITY_ROAD_SEGMENTS.forEach((seg) => {
        const vec = new THREE.Vector3().subVectors(seg.p2, seg.p1);
        const len = vec.length();
        const mid = new THREE.Vector3().addVectors(seg.p1, seg.p2).multiplyScalar(0.5);
        const rotY = Math.atan2(vec.x, vec.z);

        const roadUnit = new THREE.Group();
        roadUnit.position.set(mid.x, 0, mid.z);
        roadUnit.rotation.y = rotY;

        // 柏油机动车道 (宽 9.4m)
        const asphalt = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.16, len + 2.0), roadAsphaltMat);
        asphalt.position.y = 0.08;
        asphalt.receiveShadow = true;
        roadUnit.add(asphalt);

        // 中央双黄线 (两条平行实线)
        [-0.22, 0.22].forEach(yx => {
          const yLine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, len), doubleYellowMat);
          yLine.position.set(yx, 0.09, 0);
          roadUnit.add(yLine);
        });

        // 机动车道两侧白色虚线分道线
        const count = Math.ceil(len * 0.92 / 10);
        const dashes = new THREE.InstancedMesh(dashGeometry, laneDashMat, count * 2);
        const offset = new THREE.Matrix4();
        for (let i = 0; i < count; i++) {
          const z = -len * 0.46 + i * 10;
          dashes.setMatrixAt(i * 2, offset.makeTranslation(-2.35, 0.09, z));
          dashes.setMatrixAt(i * 2 + 1, offset.makeTranslation(2.35, 0.09, z));
        }
        roadUnit.add(dashes);

        // 两侧抬高式浅灰花岗岩人行道 (宽 2.2m, 位于 X = ±5.8m)
        [-5.8, 5.8].forEach(sx => {
          const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, len + 2.4), sidewalkSlateMat);
          sidewalk.position.set(sx, 0.14, 0);
          sidewalk.receiveShadow = true;
          roadUnit.add(sidewalk);
        });

        trafficGroup.add(roadUnit);
      });

      // 2. 构建精致 3D 城市汽车与公交车模型，100% 严格行驶在 CITY_ROAD_SEGMENTS 机动车道内！
      const carPalette = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xf8fafc, 0x8b5cf6, 0x06b6d4];

      // 将 CITY_ROAD_SEGMENTS 与南京南站二层高架落客车道统一纳入机动车道发车系统
      const allMotorCorridors = [
        ...CITY_ROAD_SEGMENTS.map(s => ({ p1: s.p1.clone().setY(0.16), p2: s.p2.clone().setY(0.16), count: s.carCount, speed: s.speed, laneOffset: 2.35 })),
        { p1: new THREE.Vector3(58, 9.75, 364.6), p2: new THREE.Vector3(194, 9.75, 364.6), count: 6, speed: 18, laneOffset: 1.8 }
      ];

      allMotorCorridors.forEach((cor, cIdx) => {
        const dirVec = cor.p2.clone().sub(cor.p1).normalize();
        const rightVec = new THREE.Vector3(-dirVec.z, 0, dirVec.x);
        const rotFwd = Math.atan2(dirVec.x, dirVec.z);
        const rotBwd = rotFwd + Math.PI;
        const segDist = cor.p1.distanceTo(cor.p2);

        for (let i = 0; i < cor.count; i++) {
          const forward = i % 2 === 0;
          const veh = new THREE.Group();
          const laneShift = rightVec.clone().multiplyScalar(forward ? cor.laneOffset : -cor.laneOffset);
          const startPos = cor.p1.clone().add(laneShift);
          const endPos = cor.p2.clone().add(laneShift);
          veh.rotation.y = forward ? rotFwd : rotBwd;

          animatedCityCars.push({
            mesh: veh,
            isBus: i % 5 === 0,
            color: carPalette[(cIdx + i) % carPalette.length],
            start: forward ? startPos : endPos,
            end: forward ? endPos : startPos,
            u: (i / cor.count + cIdx * 0.13) % 1.0,
            speed: (cor.speed + (i % 3) * 2.5) / segDist
          });
        }
      });

      // 3. 构建全城 3D 行人系统，100% 严格行走在：
      // (A) CITY_ROAD_SEGMENTS 两侧浅灰人行道 (lateral = ±5.8m)
      // (B) 夫子庙 66m 天下文枢大广场 (X = 145, Z = 177.5)
      // (C) 古鸡鸣寺樱花大道人行道
      // (D) 中山陵墓道 (X = 522 / 528, Z = 16 ~ -24)
      // (E) 南京眼步行桥面及青奥步廊 (Z = 140)
      const clothColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0x8b5cf6, 0xf8fafc, 0x06b6d4];
      const pedestrianWalkways = [];

      // (A) 将每一条城市道路两侧的人行道 (offset = ±5.8m, Y = 0.28) 注册为严格的行人步道
      CITY_ROAD_SEGMENTS.forEach((seg) => {
        const dirVec = seg.p2.clone().sub(seg.p1).normalize();
        const rightVec = new THREE.Vector3(-dirVec.z, 0, dirVec.x);
        [-5.8, 5.8].forEach(sideOffset => {
          const shift = rightVec.clone().multiplyScalar(sideOffset);
          pedestrianWalkways.push({
            p1: seg.p1.clone().add(shift).setY(0.28),
            p2: seg.p2.clone().add(shift).setY(0.28),
            count: Math.max(3, Math.floor(seg.pedCount * 0.5))
          });
        });
      });

      // (B) 夫子庙 66m 宽天下文枢礼仪大广场 & 泮池步道 (X = 145, Z = 195)
      pedestrianWalkways.push(
        { p1: new THREE.Vector3(118, 0.95, 177.5), p2: new THREE.Vector3(172, 0.95, 177.5), count: 14 },
        { p1: new THREE.Vector3(138, 0.96, 187.5), p2: new THREE.Vector3(138, 0.96, 168.0), count: 8 },
        { p1: new THREE.Vector3(152, 0.96, 187.5), p2: new THREE.Vector3(152, 0.96, 168.0), count: 8 },
        { p1: new THREE.Vector3(115, 0.85, 189.2), p2: new THREE.Vector3(175, 0.85, 189.2), count: 10 }
      );

      // (C) 古鸡鸣寺樱花大道两侧人行道
      pedestrianWalkways.push(
        { p1: new THREE.Vector3(114.8, 0.35, -151), p2: new THREE.Vector3(114.8, 0.35, -111), count: 8 },
        { p1: new THREE.Vector3(124.2, 0.35, -151), p2: new THREE.Vector3(124.2, 0.35, -111), count: 8 }
      );

      // (D) 中山陵博爱坊广场与墓道 (ZX_OFFSET_X = 525)
      pedestrianWalkways.push(
        { p1: new THREE.Vector3(522.2, 0.25, 15), p2: new THREE.Vector3(522.2, 2.0, -24), count: 10 },
        { p1: new THREE.Vector3(527.8, 0.25, 15), p2: new THREE.Vector3(527.8, 2.0, -24), count: 10 }
      );

      // (E) 南京眼步行桥面与青奥中轴步廊 (Z = 140)
      pedestrianWalkways.push(
        { p1: new THREE.Vector3(-318, 9.3, 140),  p2: new THREE.Vector3(-266, 9.3, 140),  count: 10 },
        { p1: new THREE.Vector3(-242, 0.45, 140), p2: new THREE.Vector3(-198, 0.45, 140), count: 10 }
      );

      pedestrianWalkways.forEach((wk, wIdx) => {
        const dist = wk.p1.distanceTo(wk.p2);
        const dirVec = wk.p2.clone().sub(wk.p1).normalize();
        const rightVec = new THREE.Vector3(-dirVec.z, 0, dirVec.x);
        for (let i = 0; i < wk.count; i++) {
          const ped = new THREE.Group();
          ped.scale.setScalar(1.15);
          const latShift = rightVec.clone().multiplyScalar(((i % 3) - 1) * 0.42);
          animatedPedestrians.push({
            mesh: ped,
            color: clothColors[(wIdx * 3 + i) % clothColors.length],
            p1: wk.p1.clone().add(latShift),
            p2: wk.p2.clone().add(latShift),
            u: (i / wk.count + wIdx * 0.17) % 1.0,
            dir: i % 2 === 0 ? 1 : -1,
            speed: (2.8 + (i % 3) * 0.7) / dist,
            phase: i * 1.1
          });
        }
      });

      const update = buildActorBatches(trafficGroup, mats, animatedCityCars, animatedPedestrians);
      update(0, 0);
      scene.add(trafficGroup);
      return { animatedCityCars, animatedPedestrians, update };
    }

export function setupTraffic(scene, mats, ctx) {
  const { update } = buildCityTrafficAndPedestrians(scene, mats);
  ctx?.addUpdater?.((dt, elapsed) => {
    if (!ctx.streets) update(dt, elapsed);
  });
}
