import * as THREE from 'three';
import { mats, wutongCrownMats } from './materials.js';
import { autumnGolds } from './constants.js';
import { laoshan } from '../data/jiangbei.js';

let hemiLight, sunLight, cloudMatGlobal, leafMat, skyDomeMat, nightStarsMat;
const nightPointLights = [];
const summerGreens = [0x15803d, 0x16a34a, 0x166534, 0x14532d];

export function setupLighting(scene,camera) {
  // 渐变天空穹顶（支持金秋/翠夏/金陵夜景平滑过渡）
  skyDomeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      direction: {value:new THREE.Vector3()},
      intensity: {value:1},
      topColor: { value: new THREE.Color(0x3b82f6) },
      bottomColor: { value: new THREE.Color(0xffe3c1) }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = vec4(position + cameraPosition, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 direction;
      uniform float intensity;
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos-cameraPosition);
        float h = clamp(dir.y, 0.0, 1.0);
        float alignment = max(dot(dir, direction),0.0);
        float sun = smoothstep(0.9993,0.9995,alignment) + 0.6*pow(alignment,55.0);
        gl_FragColor = vec4(mix(bottomColor, topColor, pow(h, 0.55))+vec3(1.,.76,.43)*sun*intensity, 1.0);
        #include <colorspace_fragment>
      }
    `
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(2800, 24, 16), skyDomeMat);
  // The first-person bicycle is attached to the camera.
  scene.add(camera);
  scene.add(skyDome);
  skyDome.renderOrder=-100;
  skyDome.frustumCulled=false;

  // 夜景星空粒子层
  const starCount = 650;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = (i * 2.3999632) % (Math.PI * 2);
    const phi = Math.acos(0.15 + ((i * 17) % 100) / 120);
    const r = 2100;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  nightStarsMat = new THREE.PointsMaterial({ color: 0xf8fafc, size: 4.5, transparent: true, opacity: 0.0, depthWrite: false });
  const stars=new THREE.Points(starGeo,nightStarsMat);
  scene.add(stars);
  stars.frustumCulled=false;
  stars.onBeforeRender=()=>{stars.matrixWorld.setPosition(camera.position)};

    hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x365314, 0.8);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    sunLight.position.set(-940, 820, 470);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 2600;
    const sb = 1050;
    sunLight.shadow.camera.left = -sb;
    sunLight.shadow.camera.right = sb;
    sunLight.shadow.camera.top = sb;
    sunLight.shadow.camera.bottom = -sb;
    sunLight.shadow.bias = -0.00015;
    sunLight.shadow.normalBias = 0.4;
    scene.add(sunLight, sunLight.target);

    // 夜景专属点光源组
    nightPointLights.length = 0;
    function addNightGlowLight(x, y, z, colorHex, distance = 110, intensity = 0) {
      const pl = new THREE.PointLight(colorHex, intensity, distance);
      pl.position.set(x, y, z);
      pl.visible = false;
      scene.add(pl);
      nightPointLights.push(pl);
    }
    addNightGlowLight(145, 16, 195, 0xff7700, 140, 0);    // 夫子庙秦淮河与天下文枢大广场暖橙灯火
    addNightGlowLight(205, 42, 545, 0xfbbf24, 155, 0);    // 牛首山佛顶宫金顶圣光
    addNightGlowLight(-145, 36, -315, 0xfef08a, 150, 0);  // 长江大桥玉兰花灯
    addNightGlowLight(-145, 28, -5, 0xf43f5e, 135, 0);    // 南京奥体中心双红拱夜景（右移至 X=-145）
    addNightGlowLight(-195, 52, 140, 0x38bdf8, 155, 0);   // 南京青奥双塔霓虹
    addNightGlowLight(-292, 25, 140, 0x38bdf8, 130, 0);   // 南京眼步行桥与江心洲霓虹
    addNightGlowLight(-382, 42, 215, 0xe0f2fe, 145, 0);   // 长江五桥独柱索塔景观灯
    addNightGlowLight(-265, 28, 374, 0xfef08a, 125, 0);   // 鱼嘴湿地灯塔航标灯
    addNightGlowLight(395, 18, 165, 0xfbbf24, 135, 0);    // 南京博物院老大殿暖光
    addNightGlowLight(28, 98, -146, 0x38bdf8, 185, 0);     // 紫峰大厦450米蓝宝石玻璃蓝点光源
    addNightGlowLight(105, 32, -133, 0xfbbf24, 135, 0);   // 古鸡鸣寺药师佛塔暖金佛光
    addNightGlowLight(225, 22, -165, 0x38bdf8, 155, 0);   // 玄武湖五洲夜景（右移至 X=225,Z=-165）
    addNightGlowLight(395, 24, -14, 0xfbbf24, 140, 0);    // 明孝陵方城明楼暖金灯火
    addNightGlowLight(790, 48, -415, 0xf97316, 165, 0);   // 栖霞山太虚亭与古栖霞寺红枫暖光
    addNightGlowLight(0, 30, 365, 0xfbbf24, 175, 0);      // 南京南站C位平挑金色屋檐暖金灯火
    addNightGlowLight(-635, 30, 95, 0x38bdf8, 145, 0);    // 南京青奥体育馆江鸥展翅流光
    addNightGlowLight(-10, 20, 215, 0xf59e0b, 130, 0);    // 南京城墙·中华门瓮城亮化
    addNightGlowLight(laoshan.x, 72, laoshan.z, 0x34d399, 165, 0); // 老山
    addNightGlowLight(455, 38, 405, 0xfbbf24, 140, 0);    // 方山定林寺斜塔暖光
    addNightGlowLight(-315, 25, 620, 0x60a5fa, 180, 0);   // 南京禄口国际机场T1/T2与助航灯

  return { hemiLight, sunLight, nightPointLights };
}

export function buildLeafParticles(scene, ctx) {
    // ============================================================================
    // 12. 全局金陵深秋落叶粒子系统与构建函数统一调用
    // ============================================================================
    const LEAF_COUNT = 1600;
    const leafGeo = new THREE.BufferGeometry();
    const leafPosArr = new Float32Array(LEAF_COUNT * 3);
    const leafColArr = new Float32Array(LEAF_COUNT * 3);
    const leafVel = [];

    const leafPalette = [
      new THREE.Color(0xf59e0b),
      new THREE.Color(0xd97706),
      new THREE.Color(0xfbbf24),
      new THREE.Color(0xea580c)
    ];

    for (let i = 0; i < LEAF_COUNT; i++) {
      leafPosArr[i * 3] = (Math.random() - 0.5) * 660;
      leafPosArr[i * 3 + 1] = Math.random() * 88 + 2;
      leafPosArr[i * 3 + 2] = (Math.random() - 0.5) * 600;

      const c = leafPalette[i % leafPalette.length];
      leafColArr[i * 3] = c.r;
      leafColArr[i * 3 + 1] = c.g;
      leafColArr[i * 3 + 2] = c.b;

      leafVel.push({
        vy: 0.06 + Math.random() * 0.08,
        freq: 1.1 + Math.random() * 1.8,
        amp: 0.04 + Math.random() * 0.06,
        phase: Math.random() * Math.PI * 2
      });
    }

    leafGeo.setAttribute('position', new THREE.BufferAttribute(leafPosArr, 3));
    leafGeo.setAttribute('color', new THREE.BufferAttribute(leafColArr, 3));

    leafMat = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.88
    });

    const leafParticles = new THREE.Points(leafGeo, leafMat);
    scene.add(leafParticles);

  if (ctx && ctx.addUpdater) {
    ctx.addUpdater((dt, elapsed) => {
      if (ctx.streets) return;
      leafParticles.visible = leafMat.opacity > 0;
      if (!leafParticles.visible) return;
      const step = dt * 60;
      const pos = leafGeo.attributes.position.array;
      for (let i = 0; i < LEAF_COUNT; i++) {
        const idx = i * 3;
        const v = leafVel[i];
        pos[idx] += Math.sin(elapsed * v.freq + v.phase) * v.amp * step;
        pos[idx + 1] -= v.vy * step;
        pos[idx + 2] += Math.cos(elapsed * v.freq * 0.8 + v.phase) * v.amp * 0.7 * step;
        if (pos[idx + 1] < 0.5) {
          pos[idx + 1] = 85 + Math.random() * 15;
          pos[idx] = (Math.random() - 0.5) * 660;
        }
      }
      leafGeo.attributes.position.needsUpdate = true;
    });
  }

  return { leafMat, leafParticles };
}

    // ============================================================================
export function buildSkyClouds(scene) {
      const animatedClouds = [];
      const cloudGroup = new THREE.Group();
      cloudMatGlobal = new THREE.MeshStandardMaterial({
        color: 0xfffbeb,
        roughness: 0.90,
        metalness: 0.0,
        transparent: true,
        opacity: 0.88,
        emissive: new THREE.Color(0xffe3c1),
        emissiveIntensity: 0.25
      });
      const cloudBellyMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.95,
        metalness: 0.0,
        transparent: true,
        opacity: 0.78,
        emissive: new THREE.Color(0xcbd5e1),
        emissiveIntensity: 0.12
      });

      const puffGeo = new THREE.IcosahedronGeometry(1.0, 2);

      // 确定性伪随机发生器，生成完全打破网格排列、错落有致、忽大忽小、忽高忽低的 28 团自然体积云！
      function seededRand(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
        return x - Math.floor(x);
      }

      // 28 朵高低错落、大小悬殊的云团配置（涵盖低空山间云雾 Y=118、中空积云 Y=155~195、高空巨型云团 Y=215~265）
      const irregularClouds = [
        // 远山与江面低空轻云小絮 (Small low-altitude wisps)
        { x: -720, y: 122, z: -180, sc: 0.52, stretchX: 1.4, puffs: 5, speed: 4.2 },
        { x: -585, y: 116, z: 65,   sc: 0.48, stretchX: 1.5, puffs: 4, speed: 3.9 },
        { x: 295,  y: 126, z: -175, sc: 0.58, stretchX: 1.3, puffs: 5, speed: 4.0 },
        { x: 355,  y: 118, z: -140, sc: 0.45, stretchX: 1.6, puffs: 4, speed: 4.5 },
        { x: -285, y: 132, z: 295,  sc: 0.55, stretchX: 1.3, puffs: 5, speed: 3.8 },
        { x: 155,  y: 128, z: 455,  sc: 0.62, stretchX: 1.2, puffs: 6, speed: 3.7 },
        // 中空蓬松积云群 (Medium cumulus clouds at varied heights & irregular positions)
        { x: -810, y: 168, z: -380, sc: 1.18, stretchX: 1.1, puffs: 8, speed: 2.8 },
        { x: -490, y: 152, z: -290, sc: 0.92, stretchX: 1.3, puffs: 7, speed: 3.2 },
        { x: -165, y: 184, z: -340, sc: 1.35, stretchX: 1.0, puffs: 9, speed: 2.6 },
        { x: 75,   y: 148, z: -215, sc: 0.85, stretchX: 1.4, puffs: 6, speed: 3.4 },
        { x: 445,  y: 174, z: -310, sc: 1.28, stretchX: 1.1, puffs: 8, speed: 2.9 },
        { x: -415, y: 192, z: -45,  sc: 1.12, stretchX: 1.2, puffs: 7, speed: 3.0 },
        { x: -85,  y: 162, z: -95,  sc: 0.78, stretchX: 1.5, puffs: 6, speed: 3.6 },
        { x: 215,  y: 198, z: 35,   sc: 1.42, stretchX: 1.0, puffs: 9, speed: 2.5 },
        { x: 530,  y: 158, z: 115,  sc: 0.96, stretchX: 1.3, puffs: 7, speed: 3.1 },
        { x: -690, y: 186, z: 265,  sc: 1.24, stretchX: 1.1, puffs: 8, speed: 2.7 },
        { x: -115, y: 154, z: 210,  sc: 0.72, stretchX: 1.4, puffs: 5, speed: 3.7 },
        { x: 265,  y: 176, z: 285,  sc: 1.15, stretchX: 1.2, puffs: 8, speed: 2.9 },
        { x: -420, y: 164, z: 485,  sc: 1.05, stretchX: 1.2, puffs: 7, speed: 3.2 },
        { x: 35,   y: 188, z: 540,  sc: 1.32, stretchX: 1.1, puffs: 8, speed: 2.6 },
        // 高空巨型层积云团与砧状云海 (Large high-altitude majestic cloud banks)
        { x: -640, y: 242, z: -155, sc: 2.15, stretchX: 1.35, puffs: 11, speed: 1.9 },
        { x: -240, y: 258, z: -185, sc: 2.45, stretchX: 1.45, puffs: 12, speed: 1.7 },
        { x: 185,  y: 235, z: -265, sc: 1.95, stretchX: 1.25, puffs: 10, speed: 2.1 },
        { x: -510, y: 228, z: 145,  sc: 1.88, stretchX: 1.30, puffs: 10, speed: 2.2 },
        { x: -15,  y: 262, z: 95,   sc: 2.35, stretchX: 1.40, puffs: 12, speed: 1.8 },
        { x: 420,  y: 248, z: 195,  sc: 2.10, stretchX: 1.30, puffs: 11, speed: 2.0 },
        { x: -215, y: 238, z: 420,  sc: 1.92, stretchX: 1.25, puffs: 10, speed: 2.1 },
        { x: 340,  y: 252, z: 495,  sc: 2.25, stretchX: 1.38, puffs: 11, speed: 1.85 }
      ];

      irregularClouds.forEach((cfg, idx) => {
        const cloud = new THREE.Group();
        for (let p = 0; p < cfg.puffs; p++) {
          const r1 = seededRand(idx * 31 + p * 7);
          const r2 = seededRand(idx * 47 + p * 13);
          const r3 = seededRand(idx * 73 + p * 19);
          const angle = (p / cfg.puffs) * Math.PI * 2 + r1 * 1.2;
          const dist = p === 0 ? 0 : (6 + r2 * 14);
          const px = Math.cos(angle) * dist * cfg.stretchX;
          const pz = Math.sin(angle) * dist * 0.78;
          const py = p === 0 ? 2.2 : (r3 - 0.42) * 5.8;

          const rx = (p === 0 ? 15 : 8 + r1 * 8) * (1 + (cfg.stretchX - 1) * 0.35);
          const ry = (p === 0 ? 7.5 : 4.2 + r2 * 4.5);
          const rz = (p === 0 ? 12 : 7 + r3 * 6.5);

          // 上层受光亮白云团
          const topPuff = new THREE.Mesh(puffGeo, cloudMatGlobal);
          topPuff.position.set(px, py, pz);
          topPuff.scale.set(rx, ry, rz);
          topPuff.rotation.set(r1 * 0.5, r2 * Math.PI, r3 * 0.4);
          cloud.add(topPuff);

          // 底部暗部体积阴影层，让每朵云富有立体明暗体积感
          if (p % 2 === 0) {
            const bellyPuff = new THREE.Mesh(puffGeo, cloudBellyMat);
            bellyPuff.position.set(px + 1.2, py - ry * 0.38, pz + 0.8);
            bellyPuff.scale.set(rx * 0.92, ry * 0.65, rz * 0.90);
            cloud.add(bellyPuff);
          }
        }

        cloud.scale.setScalar(cfg.sc);
        cloud.rotation.y = (seededRand(idx * 19) - 0.5) * 0.65;
        cloud.position.set(cfg.x, cfg.y, cfg.z);
        cloudGroup.add(cloud);
        animatedClouds.push({ mesh: cloud, baseY: cfg.y, speed: cfg.speed, phase: idx * 1.3 });
      });

      scene.add(cloudGroup);
      return { cloudMat: cloudMatGlobal, animatedClouds };
    }

export function setupSkyClouds(scene, ctx) {
  const result = buildSkyClouds(scene);
  if (result && result.cloudMat) cloudMatGlobal = result.cloudMat;
  if (ctx && ctx.addUpdater && result && result.animatedClouds) {
    ctx.addUpdater((dt, elapsed) => {
      result.animatedClouds.forEach(cl => {
        cl.mesh.visible = ctx.camera.position.y < 460;
        cl.mesh.position.x += cl.speed * dt;
        cl.mesh.position.y = cl.baseY + Math.sin(elapsed * 0.45 + cl.phase) * 1.2;
        if (cl.mesh.position.x > 760) cl.mesh.position.x = -760;
      });
    });
  }
  return result;
}

const illumination = {
  redLantern:[0.6,2.5],warmWindowGlow:[0.35,1.9],magnoliaLamp:[0.45,2.6],
  usnisaGoldCanopy:[0.28,1.45],usnisaGoldWire:[0.35,1.8],aotiCrimsonArch:[0.3,1.6],
  qingaoGlassMat:[0.35,1.5],zifengGlassMat:[0.48,1.45],cbdGlassMat:[0.42,1.35],
  ancientLatticeMat:[0.18,1.25],jimingWallMat:[0.22,1.15],zahaWhiteFacade:[0,0.45],
  goldTrim:[0,0.9],zifengFinMat:[0,1.1],zifengCrownGlow:[0.4,2.6],yangtzeWater:[0.25,0.06]
};
const tint = new THREE.Color();
export function shadeScene(scene, solar, season, cloud, mist, streets, focus, close) {
  const {east,height,daylight:day,twilight} = solar;
  const night=1-day, summer=season==='summer';
  const sky=skyDomeMat.uniforms;
  sky.direction.value.set(east,height,0.32).normalize();
  sky.intensity.value=day*(1-cloud);
  sky.topColor.value.setHex(0x040b23).lerp(tint.setHex(summer?0x317ad7:0x519aca),day)
    .lerp(tint.setHex(0x687985),cloud*day);
  sky.bottomColor.value.setHex(0x1b3354).lerp(tint.setHex(summer?0xdbeafe:0xffeed6),day)
    .lerp(tint.setHex(0xff905b),twilight*(1-cloud)).lerp(tint.setHex(0xb9c6ce),cloud*day);
  scene.background.copy(sky.bottomColor.value);
  scene.fog.color.copy(scene.background);
  scene.fog.density=(streets&&!close ? .000032 : .00027)+mist;
  nightStarsMat.opacity=night*(1-cloud);
  nightStarsMat.visible = nightStarsMat.opacity > 0;
  // Concentrate the shadow map around the subject at street level.
  const shadow = sunLight.shadow;
  const extent = close ? (streets ? 48 : 180) : 1050;
  if (shadow.camera.right !== extent) {
    shadow.camera.left = shadow.camera.bottom = -extent;
    shadow.camera.right = shadow.camera.top = extent;
    shadow.camera.updateProjectionMatrix();
    shadow.normalBias = extent * 0.00038;
    shadow.bias = -extent * 0.00000014;
  }
  if (close || streets) sunLight.target.position.copy(focus);
  else sunLight.target.position.set(0,0,0);
  sunLight.position.set(east,Math.max(.16,height),.32).setLength(1360).add(sunLight.target.position);
  sunLight.color.setHex(0x779bee).lerp(tint.setHex(0xfff6df),day).lerp(tint.setHex(0xff9354),twilight*.85);
  sunLight.intensity=(.42+day*1.3)*(1-cloud*.74);
  hemiLight.intensity=.36+day*.49+cloud*day*.2;
  cloudMatGlobal.color.copy(scene.background);
  cloudMatGlobal.emissive.copy(scene.background).multiplyScalar(.35);
  cloudMatGlobal.opacity=.36+day*.45+cloud*.15;
  leafMat.opacity=summer?0:.65*(1-cloud);
  wutongCrownMats.forEach((m,i)=>m.color.setHex((summer?summerGreens:autumnGolds)[i]));
  for(const [key,[a,b]] of Object.entries(illumination))mats[key].emissiveIntensity=a+(b-a)*night;
  for(const light of nightPointLights){
    light.visible=!streets && night>.01;
    light.intensity=night*2.9;
  }
}
