import { streetModels } from './data/places.js';
import { citySound } from './core/sound.js';
import { setupCruise } from './ui/cruise.js';
import { setupMetro } from './ui/metro.js';
import { setupFraming } from './ui/framing.js';
import { setBaoenNight } from './landmarks/baoen.js';
import { setupClimate } from './ui/climate.js';
import { setupExplore } from './ui/explore.js';
import { setupPostcards } from './ui/postcards.js';
import { sharedGeos } from './core/geo-builder.js';
import { atlasDetail, batchVegetation } from './core/batches.js';
import { buildCity, buildRidges } from './core/city.js';
import { buildAtlas } from './ui/atlas.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { mats } from './core/materials.js';
import { buildSandboxTableBase } from './core/terrain.js';
import { buildYangtzeRiver } from './core/yangtze.js';
import { setupTraffic } from './core/traffic.js';
import {
  setupLighting,
  setupSkyClouds,
  buildLeafParticles
} from './core/environment.js';

import { SPOTS_DB } from './data/spots.js';
import { ROUTES_DB } from './data/routes.js';
import { loadAllLandmarks } from './landmarks/index.js';

import { setupMapPins } from './ui/pins.js';
import { setupRoutes } from './ui/routes-panel.js';
import { setupGuideDrawer } from './ui/guide-drawer.js';
import { setupWalkthrough } from './ui/walkthrough.js';
import { setupEnvControls } from './ui/env-controls.js';

// ============================================================================
// 1. 初始化 Three.js 场景、相机、渲染器与控制器
// ============================================================================
const container = document.getElementById('canvas-container');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffe3c1);
scene.fog = new THREE.FogExp2(0xffe3c1, 0.00027);

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 1, 4500);
camera.position.set(10, 810, 1180);

const loading = document.getElementById('loading');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (error) {
  const retry = document.createElement('button');
  retry.textContent = '重新加载';
  retry.onclick = () => location.reload();
  loading.setAttribute('role', 'alert');
  loading.textContent = '无法启动三维地图。请确认浏览器支持 WebGL 2，并已开启硬件加速。';
  loading.append(retry);
  throw error;
}
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.maxPolarAngle = Math.PI / 2 - 0.015;
controls.target.set(10, 8, 66);

// ============================================================================
// 2. 动画调度中心与上下文对象 (App Context)
// ============================================================================
const updaters = [];
let camTween = null;
let currentSpotId = 'zhongshan';
let pinsCtrl = null;
let guideCtrl = null;
let routesCtrl = null;
let walkthroughCtrl = null;

const ctx = {
  night: 0,
  cruise: null,
  get streets() {
    return explore.active;
  },
  scene,
  camera,
  renderer,
  controls,
  mats,
  SPOTS_DB,
  ROUTES_DB,
  addUpdater(fn) {
    if (typeof fn === 'function') updaters.push(fn);
  },
  stopTween() {
    camTween = null;
  },
  applyEnvironmentMode(mode) {
    climate.preset(mode);
  }
};

controls.addEventListener('start', () => {
  if (walkthroughCtrl) walkthroughCtrl.setPlaying(false);
  camTween = null;
});

// ============================================================================
// 3. 构建核心环境、地形、水系与交通
// ============================================================================
const { sunLight } = setupLighting(scene, camera);
const performanceMode = document.getElementById('performance-mode');
function applyQuality() {
  const fast = performanceMode.checked;
  sunLight.castShadow = renderer.shadowMap.enabled = !fast;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, fast ? 1 : 2));
}
// Keep the preference on this device. Private browsing may block storage.
const qualityKey = 'open-nanjing-3d:performance';
try {
  performanceMode.checked = localStorage.getItem(qualityKey) === 'on';
} catch { /* Use the default quality. */ }
performanceMode.onchange = () => {
  applyQuality();
  try {
    localStorage.setItem(qualityKey, performanceMode.checked ? 'on' : 'off');
  } catch { /* The current session can still switch quality. */ }
};
applyQuality();
const sandbox=new THREE.Group();
scene.add(sandbox);
buildSandboxTableBase(sandbox, mats);
buildRidges(sandbox);
const setCityMode = buildCity(sandbox);
buildYangtzeRiver(sandbox, mats, ctx);
setupSkyClouds(scene, ctx);
buildLeafParticles(sandbox, ctx);
setupTraffic(sandbox, mats, ctx);
ctx.landmarks=loadAllLandmarks(sandbox, ctx);
// Keep mountain foliage in local coordinates when the same model is reused on the street map.
batchVegetation(ctx.landmarks.fangshan, sharedGeos);
batchVegetation(ctx.landmarks.niushoushan, sharedGeos);
batchVegetation(sandbox, sharedGeos);
const setAtlasDetail = atlasDetail(sandbox, camera);
const climate=setupClimate(ctx,setCityMode);

// ============================================================================
// 5. 相机平滑飞行控制 (Camera Flight Animation)
// ============================================================================
function flyToCamera(targetPos, targetLook) {
  if (walkthroughCtrl) walkthroughCtrl.setPlaying(false);
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...targetPos),
    startLook: controls.target.clone(),
    endLook: new THREE.Vector3(...targetLook),
    startedAt: performance.now()
  };
}

function selectSpotAndOpenGuide(spotId, customViewIdx = -1) {
  currentSpotId = spotId;
  routesCtrl?.resolveSpot(spotId);
  if (guideCtrl) guideCtrl.showSpotGuide(spotId, customViewIdx);
  if (routesCtrl) routesCtrl.setRoutePanelOpen(false);
}

function goToFullSandboxOverview(routeId) {
  if (guideCtrl) guideCtrl.setGuideDrawerOpen(false);
  routesCtrl?.setRoutePanelOpen(Boolean(routeId));
  if (['campus', 'north', 'south', 'garden'].includes(routeId)) {
    // Fit the route between the itinerary and toolbar, including sites at
    // the edges of the table. On phones the itinerary overlays the map.
    const bounds = new THREE.Box3().setFromPoints(ROUTES_DB[routeId].stops.map(id => SPOTS_DB[id].pinPos));
    const center = bounds.getCenter(new THREE.Vector3());
    const span = bounds.getSize(new THREE.Vector3());
    const compact = innerWidth <= 700 || innerHeight <= 550 || innerWidth - 490 < innerHeight * 0.4;
    const left = compact ? 0 : document.getElementById('route-panel').getBoundingClientRect().right;
    const right = compact ? 0 : 94;
    const focal = innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const vertical = (span.z * 0.8 + span.y + 96) / Math.max(240, innerHeight - 236);
    const horizontal = (span.x + 112) / (innerWidth - left - right);
    const distance = THREE.MathUtils.clamp(Math.max(horizontal, vertical) * focal + span.z * 0.32, 550, 3260);
    const x = center.x - (left - right) * distance / (2 * focal);
    flyToCamera([x, distance * 0.78, center.z + distance * 0.63], [x, 6, center.z]);
  } else flyToCamera([10, 890, 1435], [10, 8, 146]);
}

// ============================================================================
// 6. UI 系统绑定与交互
// ============================================================================
buildAtlas(ROUTES_DB);
pinsCtrl = setupMapPins(camera, SPOTS_DB, (spotId, viewIdx) => {
  selectSpotAndOpenGuide(spotId, viewIdx);
});
ctx.updatePinRouteBadges = (stops, all) => pinsCtrl.updatePinRouteBadges(stops, all);

guideCtrl = setupGuideDrawer(SPOTS_DB, (camPos, camLook) => {
  flyToCamera(camPos, camLook);
}, (place, walk) => explore.enter(walk, place), (open) => {
  pinsCtrl?.setPinActive(open ? currentSpotId : null);
  routesCtrl?.setViewingSpot(open);
});

routesCtrl = setupRoutes(
  sandbox,
  SPOTS_DB,
  ROUTES_DB,
  selectSpotAndOpenGuide,
  goToFullSandboxOverview,
  ctx,
  () => guideCtrl.setGuideDrawerOpen(false)
);

walkthroughCtrl = setupWalkthrough(camera, controls, ctx);
const env = setupEnvControls(ctx.applyEnvironmentMode, visible => pinsCtrl.setPinsVisible(visible));
const exitPhoto = setupPostcards(ctx, flyToCamera, env.toggleImmersiveCleanMode, routesCtrl);
document.addEventListener('exit-immersive', exitPhoto);

function stopMotion() {
  walkthroughCtrl.setPlaying(false);
  if (camTween) {
    camera.position.copy(camTween.endPos);
    controls.target.copy(camTween.endLook);
    ctx.stopTween();
  }
}
ctx.sound=citySound(ctx);
const explore=setupExplore(ctx,sandbox,()=>{
  const guideWasOpen = !document.getElementById('guide-drawer').classList.contains('panel-hidden-right');
  stopMotion();
  routesCtrl.setRoutePanelOpen(false);
  guideCtrl.setGuideDrawerOpen(false);
  if (guideWasOpen) return () => {
    guideCtrl.setGuideDrawerOpen(true);
  };
});

const metro = setupMetro(explore);
const cruise = setupCruise(ctx, climate, routesCtrl, explore, stopMotion);
setupFraming(camera);
const overviewBtn = document.getElementById('btn-sandbox-overview');
if (overviewBtn) overviewBtn.addEventListener('click', () => goToFullSandboxOverview());

function stepRouteSpot(delta) {
  const currentRouteId = routesCtrl ? routesCtrl.getCurrentRouteId() : 'all';
  const route = ROUTES_DB[currentRouteId] || ROUTES_DB.all;
  const list = route.stops;
  let idx = list.indexOf(currentSpotId);
  if (idx === -1) idx = 0;
  else idx = (idx + delta + list.length) % list.length;
  selectSpotAndOpenGuide(list[idx]);
}

const prevBtn = document.getElementById('btn-prev-spot');
const nextBtn = document.getElementById('btn-next-spot');
if (prevBtn) prevBtn.addEventListener('click', () => stepRouteSpot(-1));
if (nextBtn) nextBtn.addEventListener('click', () => stepRouteSpot(1));

// 点击画布空白处收起路线面板
let pointerDownPos = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('pointerup', (e) => {
  const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moveDist < 4 && routesCtrl) {
    routesCtrl.setRoutePanelOpen(false);
  }
});

// ============================================================================
// 7. 动画主循环 (60FPS Main Loop)
// ============================================================================
const clock = new THREE.Timer();
clock.connect(document);

function animate() {
  requestAnimationFrame(animate);
  clock.update();
  const dt = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.getElapsed();

  if (metro.active) {
    ctx.sound.update(false);
    metro.update(dt);
    return;
  }
  // Keep the last atlas frame while street geometry is being prepared.
  if (explore.loading) return;
  cruise.update(dt);
  // 执行所有注册的动态更新器
  for (let i = 0; i < updaters.length; i++) {
    updaters[i](dt, elapsed);
  }

  // 更新相机飞行动画
  if (camTween) {
    // Camera flights should finish on time even on a slow GPU.
    const t = Math.min(1, (performance.now() - camTween.startedAt) / 690);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
    controls.target.lerpVectors(camTween.startLook, camTween.endLook, ease);
    if (t >= 1) camTween = null;
  }

  if (!explore.walking && ctx.cruise === null) {
    // Allow upward-looking close-ups while keeping the orbit above ground.
    const elevation = controls.target.y - (explore.active ? 0.05 : 0.5);
    const range = Math.max(camera.position.distanceTo(controls.target), 0.1);
    controls.maxPolarAngle = Math.PI / 2 + Math.asin(THREE.MathUtils.clamp(elevation / range, -0.998, 0.998));
    controls.update();
  }
  const night=climate.tick(dt,explore.active,explore.walking);
  ctx.night = night;
  setBaoenNight(night);
  explore.update(dt,elapsed,night);
  ctx.sound.update(explore.walking || (ctx.cruise !== null && ctx.sailing));
  if (!explore.active && ctx.cruise === null) pinsCtrl.update3DMapPins();
  setAtlasDetail(explore.active);
  renderer.render(scene, camera);
}

// 窗口尺寸自适应
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 初始化默认全览路线并启动主循环
const params = new URLSearchParams(location.search);
const initialSpot = params.get('spot');
const requestedRoute = params.get('route');
const initialRoute = Object.hasOwn(ROUTES_DB, requestedRoute) ? requestedRoute :
  ROUTES_DB.campus.stops.includes(initialSpot) ? 'campus' : 'all';
routesCtrl.rebuild3DRouteSpline(initialRoute);
if (initialRoute === 'night') ctx.applyEnvironmentMode('night');
if (Object.hasOwn(SPOTS_DB, initialSpot)) selectSpotAndOpenGuide(initialSpot, Number(params.get('camera')) - 1);
else goToFullSandboxOverview(initialRoute !== 'all' && !params.has('mode') ? initialRoute : null);
// Deep links should paint the requested camera immediately, even on a slow GPU.
if (initialSpot || requestedRoute || params.has('mode')) stopMotion();
const mode = params.get('mode');
if (mode === 'cruise') cruise.start();
if (mode === 'metro') metro.open();
if (mode === 'avenue') explore.avenue();
if (mode === 'market') explore.market();
if (['center', 'jiangbei', 'liuhe', 'yuhuatai', 'jiangning'].includes(mode)) explore.region(mode, params.get('site'));
if (mode === 'ride') explore.ride();
if (mode === 'walk') {
  const site = streetModels.find(p => p.walk && p.id === params.get('site'));
  explore.enter(true, site, Number(params.get('view')));
}
animate();
loading.remove();

console.log('🌟 Open Nanjing 3D (南京全域景点 3D 沙盘) 初始化成功！欢迎在 GitHub 提交 PR 共建更多金陵地标。');
