import { setMode } from './mode.js';
import { stations, stationLabel } from '../data/metro.js';
import { streetLabels } from './street-labels.js';
import { places, bearing } from '../data/places.js';
import * as THREE from 'three';
import { closest, makeStreets, EDGE, SCALE } from '../core/streets.js';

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
  let nearby = [],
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
  function pauseForCruise() {
    if (!walking) return;
    reset();
    active = walking = false;
    world.group.visible = false;
    sandbox.visible = true;
    document.body.classList.remove('streets', 'walking');
    return () => {
      active = walking = true;
      world.group.visible = true;
      sandbox.visible = false;
      controls.enabled = false;
      document.body.classList.add('streets', 'walking');
    };
  }
  function focus(place) {
    selected = place;
    target.hidden = !place?.walk;
    el('destination').textContent = place?.name || '';
    hint.textContent = place ? place.name : defaultHint;
    land.textContent = place?.walk ? '街面漫游' : '从中心漫游';
  }
  function faceTarget() {
    if (!selected?.walk) return;
    const view = bearing(selected, loc);
    yaw = view.yaw;
    pitch = view.pitch;
  }
  target.onclick = faceTarget;

  async function load() {
    if (world) return;
    if (!pending)
      pending = fetch('./map/nanjing.json')
        .then((r) => {
          if (!r.ok) throw Error('map ' + r.status);
          return r.json();
        })
        .then((data) => {
          world = makeStreets(data, ctx.landmarks);
          world.labels = streetLabels(data.names, (name) => {
            input.value = name;
            el('street-search').requestSubmit();
          });
          world.group.visible = false;
          scene.add(world.group);
          const options = document.createDocumentFragment();
          for (const name of new Set([...places.map((p) => p.name), ...world.names.map((l) => l[0])])) {
            const option = document.createElement('option');
            option.value = name;
            options.append(option);
          }
          el('street-options').append(options);
        })
        .finally(() => (pending = null));
    return pending;
  }
  function lens(fov, near) {
    camera.fov = fov;
    camera.near = near;
    camera.updateProjectionMatrix();
  }
  function aerial(x, z, altitude, place) {
    if (streetMode) setMode(null);
    streetMode = null;
    world.station(null);
    focus(place);
    walking = false;
    keys.clear();
    pad.clear();
    drag = null;
    document.body.classList.remove('walking');
    lens(44, place?.eye ? 0.08 : 0.5);
    controls.enabled = true;
    controls.minDistance = place?.eye ? 2 : 23;
    controls.maxDistance = 2100;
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
  async function enter(startWalking, place) {
    if (active || pending) return;
    status.hidden = false;
    status.textContent = '正在加载南京主城…';
    try {
      await load();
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
    sandbox.visible = false;
    world.group.visible = true;
    active = true;
    document.body.classList.add('streets');
    input.value = place?.name || '';
    if (startWalking && place?.walk) walkTo(place);
    else if (startWalking) {
      if (walk(-155, 193)) {
        streetMode = 'walk';
        setMode(streetMode);
      }
    }
    else aerial(place?.x ?? center.x, place?.z ?? center.z, place ? 100 : 500, place);
  }
  function back() {
    if (!active) return;
    if (walking) {
      if (selected?.walk) aerial(selected.x, selected.z, 100, selected);
      else aerial(loc.x, loc.z, 165);
      return;
    }
    active = false;
    world.group.visible = false;
    sandbox.visible = true;
    document.body.classList.remove('streets');
    lens(40, 1);
    controls.minDistance = previous.min;
    controls.maxDistance = previous.max;
    camera.position.copy(previous.position);
    controls.target.copy(previous.target);
    previous.restoreGuide?.();
    controls.update();
  }
  function walkTo(place) {
    const [dx, dz] = camera.aspect < 0.64 && place.portrait ? place.portrait : place.walk;
    walk(place.x + dx, place.z + dz, place);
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
  function walk(x, z, place, station, pose) {
    const point = pose || (place && world.free(x, z) ? { x, z } : world.landing(x, z));
    if (!point) {
      hint.textContent = '附近无可用道路';
      return;
    }
    reset();
    streetMode = null;
    exitName = station;
    excursion.hidden = !['夫子庙', '苜蓿园', '下马坊'].includes(station);
    if (!excursion.hidden) {
      const river = station === '夫子庙';
      excursion.textContent = river ? '乘画舫夜游 →' : '去梧桐大道 →';
      excursion.onclick = river ? () => el('btn-cruise').click() : avenue;
    }
    const stationYaw = world.station(station, point, camera.aspect);
    walking = true;
    loc.x = point.x;
    loc.z = point.z;
    yaw = stationYaw ?? point.yaw ?? 0;
    pitch = pose ? 0.16 : 0.055;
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
    const street = closest(world.names, x, z);
    currentName = street && street.distance < 75 ? street.label : '主城漫游';
    el('here').textContent = exitName && step < 35 ? stationLabel(exitName) + '附近' : currentName;
    map.fillStyle = '#173736';
    map.fillRect(0, 0, 176, 176);
    map.lineCap = 'round';
    // Include paths and unnamed lanes around parks, even when no road has a label.
    if (Math.hypot(mapX - x, mapZ - z) > 85) {
      mapX = x;
      mapZ = z;
      nearby = world.roads.filter((line) => {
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
      });
    }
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
    if (selected?.walk) {
      const { distance } = bearing(selected, loc);
      const scale = Math.min(0.48, 74 / distance);
      map.fillStyle = '#ff8556';
      map.strokeStyle = '#fff6de';
      map.lineWidth = 2.5;
      map.beginPath();
      map.arc(88 + (selected.x - x) * scale, 88 + (selected.z - z) * scale, 7, 0, Math.PI * 2);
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
    const place =
      places.find((p) => p.name === query) ||
      (!exactRoad &&
        places.find((p) => query.length > 1 && (p.name.includes(query) || query.includes(p.name))));
    if (place) {
      input.value = place.name;
      aerial(place.x, place.z, 100, place);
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
    aerial(road.x, road.z, 120);
    input.blur();
  }
  el('street-search').onsubmit = locate;
  el('btn-streets').onclick = () => enter(false);
  el('btn-avenue').onclick = avenue;
  el('btn-walk').onclick = () => enter(true);
  el('street-back').onclick = back;
  el('walk-back').onclick = back;
  el('street-reset').onclick = () => {
    input.value = '';
    aerial(center.x, center.z, 1250);
  };
  land.onclick = () =>
    selected?.walk ? walkTo(selected) : walk(controls.target.x / SCALE, controls.target.z / SCALE);
  const reset = () => {
    keys.clear();
    pad.clear();
    drag = null;
  };
  window.addEventListener('blur', reset);
  window.addEventListener('keydown', (e) => {
    if (document.getElementById('metro').open || !active || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') {
      back();
      return;
    }
    if (walking && !e.target.matches('input,select') && /^(Key[WASD]|Arrow|Shift)/.test(e.code)) {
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
    if (walking) canvas.setPointerCapture(e.pointerId);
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
    if (hit && Math.max(Math.abs(hit.x), Math.abs(hit.z)) < EDGE * SCALE)
      walk(hit.x / SCALE, hit.z / SCALE);
  });
  function update(dt, elapsed, night) {
    if (!active) return;
    world.walls.emissiveIntensity = 0.02 + night * 0.86;
    world.detail(
      walking || camera.position.y < 35,
      walking ? loc.x : controls.target.x / SCALE,
      walking ? loc.z : controls.target.z / SCALE,
      night,
      ctx.summer,
      dt,
    );
    if (!walking) {
      world.labels(camera);
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -900, 900);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -900, 900);
      if (
        selected &&
        Math.hypot(controls.target.x / SCALE - selected.x, controls.target.z / SCALE - selected.z) > 90
      )
        focus();
      if (!selected?.eye) controls.target.y = 0;
      return;
    }
    const held = (code) => Number(keys.has(code) || [...pad.values()].includes(code));
    yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 1.7;
    const f = held('KeyW') - held('KeyS') + held('ArrowUp') - held('ArrowDown');
    const r = held('KeyD') - held('KeyA');
    const stride =
      ((held('ShiftLeft') || held('ShiftRight') ? 11 : 4) * dt) / Math.max(1, Math.hypot(f, r));
    const dx = (Math.sin(yaw) * f + Math.cos(yaw) * r) * stride;
    const dz = (-Math.cos(yaw) * f + Math.sin(yaw) * r) * stride;
    const prevX = loc.x,
      prevZ = loc.z;
    const steps = Math.ceil(Math.hypot(dx, dz) / 0.4);
    for (let i = 0; i < steps; i++) {
      if (dx && world.free(loc.x + dx / steps, loc.z)) loc.x += dx / steps;
      if (dz && world.free(loc.x, loc.z + dz / steps)) loc.z += dz / steps;
    }
    step += Math.hypot(loc.x - prevX, loc.z - prevZ);
    camera.position.set(loc.x, 1.72 + 0.035 * Math.sin(step * 3), loc.z).multiplyScalar(SCALE);
    camera.rotation.set(pitch, -yaw, 0, 'YXZ');
    if (selected?.walk)
      direction.style.transform = 'rotate(' + (bearing(selected, loc).yaw - yaw) + 'rad)';
    arrow.style.transform = 'rotate(' + yaw + 'rad)';
    if (elapsed - lastUpdate > 0.28) {
      lastUpdate = elapsed;
      updateMap();
    }
  }
  return {
    enter,
    exitStation,
    avenue,
    reset,
    pauseForCruise,
    get streetMode() {
      return streetMode;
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
    get walking() {
      return walking;
    },
    update,
  };
}
