import { drawPark } from './park-map.js';
import { citySights, westGate } from '../data/sights.js';
import { campusSites } from '../data/campuses.js';
import { offset, toSite, zhongshanSites, siteAt, stepsAt } from '../data/zhongshan.js';
import { setupRide } from './ride.js';
import { atMarket } from '../data/market.js';
import { bounds, inMap, mergeBanks, northBank } from '../data/banks.js';
import { areas, destinations, findPlace } from '../data/destinations.js';
import { setMode } from './mode.js';
import { stations, stationLabel } from '../data/metro.js';
import { places, bearing } from '../data/places.js';
import * as THREE from 'three';
import { closest, SCALE } from '../core/street-coordinates.js';

const el = (id) => document.getElementById(id);
const center = places[0];

export function setupExplore(ctx, sandbox, prepare) {
  const { scene, camera, controls, renderer } = ctx;
  const canvas = renderer.domElement;
  const input = el('street-name'),
    status = el('street-status');
  const keys = new Set(),
    pad = new Map();
  const ray = new THREE.Raycaster(),
    floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let world,
    pending,
    active = false,
    walking = false,
    previous;
  let yaw = 0,
    pitch = 0,
    drag,
    step = 0,
    currentName = '',
    lastUpdate = -1;
  const loc = { ...center };
  const cycle = setupRide(
    camera,
    (point) => {
      loc.x = point.x;
      loc.z = point.z;
      yaw = point.yaw;
      pitch = -0.03;
      lastUpdate = -1;
    },
    () => ctx.sound.bell(),
  );
  let nearby = [],
    nearbyNames = [],
    mapDirty = true,
    mapX = Infinity,
    mapZ = Infinity;
  const map = el('mini-map').getContext('2d');
  const arrow = el('mini-arrow');
  const target = el('walk-target'),
    direction = el('bearing');
  const hint = el('street-hint'),
    land = el('street-land');
  const defaultHint = '点击地图落地 · 拖动旋转 · 右键平移';
  let selected,
    exitName,
    streetMode = null;
  const excursion = el('station-trip');
  function showStreets(show) {
    scene.remove(show ? sandbox : world.group);
    scene.add(show ? world.group : sandbox);
  }
  function pauseForCruise() {
    if (!walking) return;
    cycle.hide();
    reset();
    active = walking = false;
    showStreets(false);
    document.body.classList.remove('streets', 'walking');
    return () => {
      active = walking = true;
      showStreets(true);
      controls.enabled = false;
      document.body.classList.add('streets', 'walking');
    };
  }
  let viewIndex = 0;
  const views = el('site-views');
  function destination() {
    if (selected?.id === 'lian_shan') {
      const { x, z } = selected;
      return { x, z, aim: world.groundAt(x,z) + 1.6 - world.groundAt(loc.x, loc.z) };
    }
    if (!selected?.views) return selected;
    const [x, height, z] = selected.views[viewIndex].look;
    const [dx, dz] = offset(selected, x, z);
    return { x: selected.x + dx, z: selected.z + dz, aim: height - world.groundAt(loc.x, loc.z) };
  }
  function showViews(place) {
    views.replaceChildren();
    views.hidden = !place?.views;
    if (views.hidden) return;
    const group = campusSites.includes(place) ? campusSites : citySights.includes(place) ? citySights : zhongshanSites;
    const items = walking ? place.views : group;
    items.forEach((item, index) => {
      const b = document.createElement('button');
      b.textContent = item.title || item.short || (item.id === 'bridge' ? '长江大桥' : item.name);
      b.setAttribute('aria-pressed', walking ? index === viewIndex : item === place);
      b.onclick = () => {
        if (walking) walkTo(place, index);
        else {
          input.value = item.name;
          aerial(item.x, item.z, 100, item);
        }
      };
      views.append(b);
    });
  }
  function focus(place) {
    showViews(place);
    selected = place;
    target.hidden = !place?.walk;
    el('destination').textContent = place?.views?.[viewIndex]?.title || place?.name || '';
    hint.textContent = place ? place.name : defaultHint;
    land.textContent = place?.walk ? '街面漫游' : '从中心漫游';
  }
  function faceTarget() {
    if (!selected?.walk) return;
    const view = bearing(destination(), loc);
    yaw = view.yaw;
    pitch = view.pitch;
  }
  target.onclick = faceTarget;

  function load() {
    const controller = new AbortController();
    pending = Promise.all([
      import('../core/streets.js'),
      import('./street-labels.js'),
      Promise.all(
        ['nanjing', 'jiangbei', 'south', 'liuhe'].map(async (name) => {
          const r = await fetch('./map/' + name + '.json', { signal: controller.signal });
          if (!r.ok) throw Error('map ' + r.status);
          return r.json();
        }),
      ),
    ])
      .then(async ([{ makeStreets }, { streetLabels }, extracts]) => {
        const data = mergeBanks(...extracts);
        const nextWorld = await makeStreets(data, ctx.landmarks, async message => {
          status.textContent = message;
          await new Promise(resolve => setTimeout(resolve, 0));
        });
        const options = document.createDocumentFragment();
        for (const name of new Set([
          ...Object.values(areas).map((area) => area.name),
          ...destinations.flatMap((p) => [p.name, ...(p.aliases || [])]),
          ...nextWorld.names.map((l) => l[0]),
        ])) {
          const option = document.createElement('option');
          option.value = name;
          options.append(option);
        }
        nextWorld.labels = streetLabels(data.names, (name) => {
          input.value = name;
          el('street-search').requestSubmit();
        });
        el('street-options').replaceChildren(options);
        world = nextWorld;
      })
      .catch((err) => {
        controller.abort();
        throw err;
      })
      .finally(() => (pending = null));
    return pending;
  }
  function lens(fov, near) {
    camera.far = active ? (walking ? 3200 : 48000) : 4500;
    camera.fov = fov;
    camera.near = near;
    camera.updateProjectionMatrix();
  }
  function aerial(x, z, altitude, place) {
    if (streetMode) setMode(null);
    const site = northBank.includes(place) && (place.guide || place.id);
    streetMode = site ? place.area || 'jiangbei' : null;
    markArea(streetMode);
    if (site) setMode(streetMode, site);
    world.station(null);
    walking = false;
    focus(place);
    cycle.hide();
    keys.clear();
    pad.clear();
    drag = null;
    document.body.classList.remove('walking');
    lens(44, place?.eye ? 0.08 : 0.5);
    controls.enabled = true;
    controls.minDistance = place?.eye ? 2 : 23;
    controls.maxDistance = 42000;
    controls.target.set(x * SCALE, 0, z * SCALE);
    camera.position.set(x * SCALE, altitude, z * SCALE + altitude * 0.52);
    if (place?.eye) {
      const [dx, height, dz] = place.eye;
      const wide = Math.min(1.7, Math.max(1, 0.88 / camera.aspect));
      controls.target.y = place.aim * SCALE;
      camera.position
        .set(dx, height - place.aim, dz)
        .multiplyScalar(SCALE * wide)
        .add(controls.target);
    }
    controls.update();
  }
  async function enter(startWalking, place, index = 0) {
    if (active || pending) return;
    status.hidden = false;
    status.textContent = '正在加载南京路网…';
    try {
      if (!world) await load();
    } catch (err) {
      console.error(err);
      status.textContent = '路网加载失败，请重试';
      return;
    }
    status.hidden = true;
    if (document.body.matches('.immersive-clean,.cruising')) return;
    const restoreGuide = prepare();
    previous = {
      restoreGuide,
      position: camera.position.clone(),
      target: controls.target.clone(),
      min: controls.minDistance,
      max: controls.maxDistance,
    };
    showStreets(true);
    active = true;
    document.body.classList.add('streets');
    input.value = place?.name || '';
    if (startWalking && place?.walk) walkTo(place, index);
    else if (startWalking) {
      if (walk(-159, 207, null, null, { x: -159, z: 207, yaw: 1.41, pitch: 0.035 })) {
        streetMode = 'walk';
        setMode(streetMode);
      }
    } else if (place) aerial(place.x, place.z, place.altitude || 100, place);
    else if (camera.aspect < 0.7) aerial(-2320, -1070, 3970);
    else aerial(-5750, -4090, 2240);
  }
  function back() {
    if (!active) return;
    if (walking) {
      if (selected?.walk) aerial(selected.x, selected.z, 100, selected);
      else aerial(loc.x, loc.z, 165);
      return;
    }
    streetMode = null;
    markArea(null);
    setMode(null);
    active = false;
    showStreets(false);
    document.body.classList.remove('streets');
    lens(40, 1);
    controls.minDistance = previous.min;
    controls.maxDistance = previous.max;
    camera.position.copy(previous.position);
    controls.target.copy(previous.target);
    previous.restoreGuide?.();
    controls.update();
  }
  function walkTo(place, index = 0) {
    if (place.views) {
      viewIndex = place.views[index] ? index : 0;
      const view = place.views[viewIndex];
      const from = (camera.aspect < 0.64 && view.mobile) || view.from;
      const [dx, dz] = offset(place, ...from);
      if (walk(place.x + dx, place.z + dz, place)) {
        streetMode = 'walk';
        setMode(streetMode, place.id, viewIndex);
      }
      return;
    }
    const [dx, dz] = camera.aspect < 0.64 && place.portrait ? place.portrait : place.walk;
    if (walk(place.x + dx, place.z + dz, place) && place.area === 'liuhe') {
      streetMode = 'walk';
      viewIndex = 0;
      setMode(streetMode, place.id);
    }
  }
  async function exitStation(name) {
    const p = stations[name];
    if (!p || pending) return false;
    if (!active) await enter(false);
    if (!active) return false;
    input.value = '';
    return walk(p.x, p.z, null, name);
  }
  async function avenue() {
    if (!active) await enter(false);
    if (!active) return;
    input.value = '陵园路';
    // Start on the sidewalk and look north-east along the mapped road.
    const pose = { x: 4767.44, z: -91.83, yaw: 0.75 };
    if (walk(pose.x, pose.z, null, null, world.free(pose.x, pose.z) ? pose : null)) {
      streetMode = 'avenue';
      setMode(streetMode);
    }
  }
  const snack = el('snack'),
    note = el('snack-note'),
    toggle = el('snack-toggle');
  let stall;
  function showStall(next) {
    if (next === stall) return;
    stall = next;
    snack.hidden = !stall;
    note.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (stall) {
      toggle.textContent = stall.name + ' · 看招牌';
      note.textContent = stall.detail;
    }
  }
  toggle.onclick = () => {
    note.hidden = !note.hidden;
    toggle.setAttribute('aria-expanded', !note.hidden);
    toggle.textContent = stall.name + (note.hidden ? ' · 看招牌' : ' · 收起');
  };
  async function market() {
    if (!active) await enter(false);
    if (!active) return;
    input.value = '箍桶巷';
    const pose = { ...atMarket(-10, 0.74), yaw: -0.57, pitch: 0.055 };
    walk(pose.x, pose.z, null, null, pose);
    streetMode = 'market';
    setMode(streetMode);
  }
  el('market-hop').onclick = el('market-go').onclick = market;
  async function ride() {
    if (!active) await enter(false);
    if (!active) return;
    input.value = '南京长江大桥';
    const point = world.bridge.sample(1680);
    walk(point.x, point.z, null, null, point);
    cycle.cross(world.bridge);
    streetMode = 'ride';
    setMode(streetMode);
  }
  el('bridge-ride').onclick = ride;
  function walk(x, z, place, station, pose) {
    const point = pose || (place && world.free(x, z) ? { x, z } : world.landing(x, z));
    if (!point) {
      hint.textContent = '附近无可用道路';
      return;
    }
    cycle.hide();
    reset();
    if (streetMode) setMode(null);
    markArea(null);
    streetMode = null;
    exitName = station;
    excursion.hidden = !['夫子庙', '苜蓿园', '下马坊', '长江大桥北'].includes(station);
    if (!excursion.hidden) {
      const river = station === '夫子庙';
      excursion.textContent = river ? '乘画舫夜游 →' : '去梧桐大道 →';
      excursion.onclick = river ? () => el('btn-cruise').click() : avenue;
    }
    if (station === '长江大桥北') {
      excursion.textContent = '去大桥骑行 →';
      excursion.onclick = ride;
    }
    if (station === '金牛湖') {
      excursion.hidden = false;
      excursion.textContent = '看金牛湖大坝 →';
      excursion.onclick = () => region('liuhe', 'jinniu_lake');
    }
    if (place?.id === 'bridge' || place?.id === 'fuzimiao' || place?.id === 'laomendong') {
      excursion.hidden = false;
      const [title, action] =
        place.id === 'bridge'
          ? ['骑车过江 →', ride]
          : place.id === 'laomendong'
            ? ['逛小吃街 →', market]
            : ['乘画舫夜游 →', () => el('btn-cruise').click()];
      excursion.textContent = title;
      excursion.onclick = action;
    }
    const stationYaw = world.station(station, point, camera.aspect);
    walking = true;
    loc.x = point.x;
    loc.z = point.z;
    yaw = stationYaw ?? point.yaw ?? 0;
    pitch = pose?.pitch ?? (pose ? 0.16 : 0.055);
    focus(place);
    faceTarget();
    step = 0;
    lastUpdate = -1;
    input.blur();
    controls.enabled = false;
    document.body.classList.add('walking');
    lens(76, 0.018);
    return true;
  }
  function updateMap() {
    const { x, z } = loc;
    // The inset extends 184 m in each direction, and the road label only
    // needs a 75 m radius. Both fit in the same 300 m window after an 85 m move.
    if (Math.hypot(mapX - x, mapZ - z) > 85) {
      mapX = x;
      mapZ = z;
      function inWindow(line) {
        for (let j = 3; j < line.length; j += 2) {
          if (
            Math.max(line[j - 2], line[j]) >= x - 300 &&
            Math.min(line[j - 2], line[j]) <= x + 300 &&
            Math.max(line[j - 1], line[j + 1]) >= z - 300 &&
            Math.min(line[j - 1], line[j + 1]) <= z + 300
          )
            return true;
        }
        return false;
      }
      nearby = world.roads.filter(inWindow);
      nearbyNames = world.names.filter(inWindow);
    }
    const street = closest(nearbyNames, x, z);
    const park = siteAt(x, z);
    const climbed = el('climbed');
    climbed.hidden = selected?.id !== 'zhongshan' || park?.p !== selected || Math.abs(park.x) > 13;
    if (!climbed.hidden) climbed.textContent = Math.round(stepsAt(park.z)) + ' / 392 级';
    const landmark =
      park?.p ||
      (selected?.views && Math.hypot(x - selected.x, z - selected.z) < 155 ? selected : null) ||
      destinations
        .map((p) => ({ p, d: Math.hypot(x - p.x, z - p.z) }))
        .filter(({ d }) => d < 160)
        .sort((a, b) => a.d - b.d)[0]?.p;
    const road = street && street.distance < 75 ? street.label : '';
    currentName =
      [...new Set([landmark?.short || landmark?.name, road].filter(Boolean))].join(' · ') || '南京漫游';
    el('here').textContent = exitName && step < 35 ? stationLabel(exitName) + '附近' : currentName;
    map.fillStyle = '#173736';
    map.fillRect(0, 0, 176, 176);
    // The north-up inset uses the same water mask as the walking surface.
    map.fillStyle = '#296478';
    for (let row = 0; row < 176; row += 4) {
      let start = -1;
      for (let col = 0; col <= 176; col += 4) {
        const wet = col < 176 && world.terrain(x + (col - 86) / 0.48, z + (row - 86) / 0.48) === 1;
        if (wet && start < 0) start = col;
        if (!wet && start >= 0) {
          map.fillRect(start, row, col - start, 4);
          start = -1;
        }
      }
    }
    map.lineCap = 'round';
    // Include paths and unnamed lanes around parks, even when no road has a label.
    for (const line of nearby) {
      map.beginPath();
      for (let i = 1; i < line.length; i += 2) {
        const px = (line[i] - x) * 0.48 + 88,
          py = (line[i + 1] - z) * 0.48 + 88;
        if (i === 1) map.moveTo(px, py);
        else map.lineTo(px, py);
      }
      map.strokeStyle = line[0] >= 10 ? '#ffc968' : '#89b2a9';
      map.lineWidth = Math.max(1.8, line[0] * 0.43);
      map.stroke();
    }
    if (park) drawPark(map, park);
    for (const place of [...citySights, ...campusSites]) {
      const p = place.id === 'xuanwu' ? { ...westGate, id: place.id } : place;
      if (Math.hypot(x - p.x, z - p.z) < 510) drawPark(map, { p, ...toSite(p, x, z) });
    }
    if (selected?.walk) {
      const dest = destination();
      const { distance } = bearing(dest, loc);
      const scale = Math.min(0.48, 74 / distance);
      map.fillStyle = '#ff8556';
      map.strokeStyle = '#fff6de';
      map.lineWidth = 2.5;
      map.beginPath();
      map.arc(88 + (dest.x - x) * scale, 88 + (dest.z - z) * scale, 7, 0, Math.PI * 2);
      map.fill();
      map.stroke();
      el('distance').textContent = Math.round(distance) + ' m';
    }
  }
  function locate(e) {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    const exactRoad = world.names.some((line) => line[0] === query);
    const place = findPlace(query, exactRoad);
    const areaId = Object.keys(areas).find((id) =>
      [areas[id].name, areas[id].name + '区'].includes(query),
    );
    if (areaId) return region(areaId);
    if (query === '小吃街') return market();
    if (place) {
      input.value = place.name;
      const subView = place.views?.findIndex((view) => view.search?.includes(query));
      if (place.site) walkTo(place.site, place.view);
      else if (subView >= 0) walkTo(place, subView);
      else aerial(place.x, place.z, place.altitude || 100, place);
      input.blur();
      return;
    }
    const lines = world.names.filter((l) => (exactRoad ? l[0] === query : l[0].includes(query)));
    const road = closest(lines, 0, 0);
    if (!road) {
      el('street-hint').textContent = '未找到，试试中山东路';
      return;
    }
    input.value = road.label;
    aerial(road.x, road.z, 120, { name: road.label, x: road.x, z: road.z, road: true });
    input.blur();
  }
  const areaTabs = document.querySelectorAll('[data-area]');
  function markArea(id) {
    for (const tab of areaTabs) tab.setAttribute('aria-pressed', String(tab.dataset.area === id));
  }
  async function region(id, site) {
    const area = areas[id];
    if (!active) await enter(false);
    if (!active || !area) return;
    input.blur();
    const focus = site && northBank.find(p =>
      (id === 'jiangbei' || id === p.area) && (p.guide || p.id) === site);
    if (focus) {
      input.value = focus.name;
      aerial(focus.x, focus.z, focus.altitude || 100, focus);
      return;
    }
    input.value = area.name;
    // On a wide screen frame both river banks rather than empty space west
    // of the last Jiangbei tile. Keep the parks centred on narrow screens.
    const shift = id === 'jiangbei' ? THREE.MathUtils.clamp((camera.aspect - 1) * 6500, 0, 5200) : 0;
    const height = Math.max(area.height, area.span / camera.aspect);
    if (id === 'liuhe') {
      // Fit the east-west spread even on portrait phones. Use a steeper
      // view so the dam and hills read in north-up order.
      const portrait = THREE.MathUtils.smoothstep(height, 5100, 9300);
      aerial(area.x + portrait * 350, area.z + portrait * 4950, height);
      camera.position.z = controls.target.z + height * .17;
      controls.update();
    } else aerial(area.x + shift, area.z, Math.min(7700, height));
    markArea(id);
    hint.textContent = area.name + ' · 选择地标或点路面落地';
    setMode(id);
    streetMode = id;
  }
  for (const tab of areaTabs) tab.onclick = () => region(tab.dataset.area);
  el('street-names').onclick = () => {
    const labels = el('street-labels');
    labels.hidden = !labels.hidden;
    el('street-names').setAttribute('aria-pressed', String(!labels.hidden));
  };
  el('street-search').onsubmit = locate;
  el('btn-streets').onclick = () => enter(false);
  el('btn-avenue').onclick = avenue;
  el('btn-walk').onclick = () => enter(true);
  el('street-back').onclick = back;
  el('walk-back').onclick = back;
  el('street-reset').onclick = () => {
    input.value = '';
    const { west, east, north, south } = bounds;
    const height = Math.max(south - north, (east - west) / camera.aspect) * SCALE * 1.52;
    aerial((east + west) / 2, (north + south) / 2, height);
    camera.position.set(controls.target.x, height, controls.target.z + 1);
    controls.update();
  };
  land.onclick = () =>
    selected?.walk ? walkTo(selected) : walk(controls.target.x / SCALE, controls.target.z / SCALE);
  const reset = () => {
    cycle.reset();
    keys.clear();
    pad.clear();
    drag = null;
  };
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });
  window.addEventListener('keydown', (e) => {
    if (document.getElementById('metro').open || !active || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') {
      back();
      return;
    }
    if (!walking || e.target.matches('select,input:not([type=range])')) return;
    if (!e.repeat && e.code === 'KeyB') el('bike').click();
    if (!e.repeat && e.code === 'KeyR' && cycle.riding) el('bell').click();
    if (e.target.matches('input[type=range]') && e.code.startsWith('Arrow')) return;
    if (/^(Key[WASD]|Arrow|Shift)/.test(e.code) || (cycle.riding && e.code === 'Space')) {
      e.preventDefault();
      keys.add(e.code);
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  for (const b of document.querySelectorAll('[data-move]')) {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      pad.set(e.pointerId, b.dataset.move);
    };
    b.onlostpointercapture = (e) => pad.delete(e.pointerId);
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (!active || e.button !== 0) return;
    if (!e.isPrimary && !walking) {
      drag = null;
      return;
    }
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (walking) {
      document.activeElement?.blur();
      canvas.setPointerCapture(e.pointerId);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!walking || drag?.id !== e.pointerId) return;
    yaw += (e.clientX - drag.x) * 0.005;
    pitch = THREE.MathUtils.clamp(pitch - (e.clientY - drag.y) * 0.005, -1.34, 1.34);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  canvas.addEventListener('pointercancel', () => (drag = null));
  canvas.addEventListener('pointerup', (e) => {
    if (!active || drag?.id !== e.pointerId) return;
    const moved = Math.hypot(drag.x - e.clientX, drag.y - e.clientY);
    drag = null;
    if (walking || moved > 5) return;
    ray.setFromCamera(
      { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 },
      camera,
    );
    const hit = ray.ray.intersectPlane(floor, new THREE.Vector3());
    if (hit && inMap(hit.x / SCALE, hit.z / SCALE)) walk(hit.x / SCALE, hit.z / SCALE);
  });
  function update(dt, elapsed, night) {
    if (!active) return;
    world.walls.emissiveIntensity = 0.02 + night * 0.86;
    showStall(
      world.detail(
        walking || camera.position.y < 35,
        walking ? loc.x : controls.target.x / SCALE,
        walking ? loc.z : controls.target.z / SCALE,
        night,
        ctx.summer,
        dt,
        yaw,
        camera.position.y,
      ),
    );
    if (!walking) {
      if (!el('street-labels').hidden) world.labels(camera, selected, streetMode);
      controls.target.x = THREE.MathUtils.clamp(
        controls.target.x,
        bounds.west * SCALE,
        bounds.east * SCALE,
      );
      controls.target.z = THREE.MathUtils.clamp(
        controls.target.z,
        bounds.north * SCALE,
        bounds.south * SCALE,
      );
      if (
        selected &&
        Math.hypot(controls.target.x / SCALE - selected.x, controls.target.z / SCALE - selected.z) > 90
      )
        focus();
      if (!selected?.eye) controls.target.y = 0;
      return;
    }
    const held = (code) => Number(keys.has(code) || [...pad.values()].includes(code));
    const prevX = loc.x,
      prevZ = loc.z;
    let dx = 0,
      dz = 0;
    if (cycle.riding) {
      const next = cycle.advance(dt, held, yaw);
      yaw = next.yaw;
      if (cycle.guided) {
        loc.x = next.x;
        loc.z = next.z;
      } else {
        dx = next.dx;
        dz = next.dz;
      }
    } else {
      yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 1.7;
      const f = held('KeyW') - held('KeyS') + held('ArrowUp') - held('ArrowDown');
      const r = held('KeyD') - held('KeyA');
      const stride =
        ((held('ShiftLeft') || held('ShiftRight') ? 11 : 4) * dt) / Math.max(1, Math.hypot(f, r));
      dx = (Math.sin(yaw) * f + Math.cos(yaw) * r) * stride;
      dz = (-Math.cos(yaw) * f + Math.sin(yaw) * r) * stride;
    }
    const steps = Math.ceil(Math.hypot(dx, dz) / 0.4);
    for (let i = 0; i < steps; i++) {
      if (dx && world.free(loc.x + dx / steps, loc.z)) loc.x += dx / steps;
      if (dz && world.free(loc.x, loc.z + dz / steps)) loc.z += dz / steps;
    }
    const moved = Math.hypot(loc.x - prevX, loc.z - prevZ);
    cycle.update(dt, moved);
    step += moved;
    const car = world.car;
    const source = car && {
      distance: car.distance,
      rate: car.rate,
      pan: THREE.MathUtils.clamp(
        ((car.x - loc.x) * Math.cos(yaw) + (car.z - loc.z) * Math.sin(yaw)) / Math.max(7, car.distance),
        -1,
        1,
      ),
    };
    ctx.motion = {
      car: source,
      x: loc.x,
      z: loc.z,
      cycling: cycle.riding,
      speed: dt ? moved / dt : 0,
      bridge: cycle.guided || world.bridge.onDeck(loc.x, loc.z),
    };
    camera.position
      .set(
        loc.x,
        world.groundAt(loc.x, loc.z) + (cycle.riding ? 1.84 : 1.72 + 0.035 * Math.sin(step * 3)),
        loc.z,
      )
      .multiplyScalar(SCALE);
    camera.rotation.set(pitch, -yaw, 0, 'YXZ');
    if (selected?.walk)
      direction.style.transform = 'rotate(' + (bearing(destination(), loc).yaw - yaw) + 'rad)';
    arrow.style.transform = 'rotate(' + yaw + 'rad)';
    if (moved > 0) mapDirty = true;
    if (lastUpdate < 0 || (mapDirty && elapsed - lastUpdate > 0.28)) {
      lastUpdate = elapsed;
      mapDirty = false;
      updateMap();
    }
  }
  return {
    enter,
    market,
    region,
    exitStation,
    ride,
    avenue,
    reset,
    pauseForCruise,
    restoreMode() {
      const site = streetMode === 'jiangbei' || streetMode === 'liuhe'
        ? selected?.guide || selected?.id : walking && streetMode === 'walk' ? selected?.id : null;
      setMode(streetMode, site, walking ? viewIndex : 0);
    },
    get location() {
      return walking
        ? loc
        : active
          ? { x: controls.target.x / SCALE, z: controls.target.z / SCALE }
          : center;
    },
    get active() {
      return active;
    },
    get loading() {
      return !!pending;
    },
    get walking() {
      return walking;
    },
    update,
  };
}
