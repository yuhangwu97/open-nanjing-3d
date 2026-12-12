import { streetLabels } from './street-labels.js';
import { places } from '../data/places.js';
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
  const map = el('mini-map').getContext('2d');
  const arrow = el('mini-arrow');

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
  function aerial(x, z, altitude, landmark = false) {
    walking = false;
    keys.clear();
    pad.clear();
    drag = null;
    document.body.classList.remove('walking');
    lens(44, 0.5);
    controls.enabled = true;
    controls.minDistance = 23;
    controls.maxDistance = 2100;
    controls.target.set(x * SCALE, 0, z * SCALE);
    camera.position.set(x * SCALE, altitude, z * SCALE + altitude * 0.52);
    if (landmark) {
      controls.target.y = altitude * 0.16;
      camera.position.set(x * SCALE - altitude * 0.28, altitude * 0.72, z * SCALE + altitude * 0.97);
    }
    controls.update();
  }
  async function enter(startWalking) {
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
    if (document.body.classList.contains('immersive-clean')) return;
    prepare();
    previous = {
      position: camera.position.clone(),
      target: controls.target.clone(),
      min: controls.minDistance,
      max: controls.maxDistance,
    };
    sandbox.visible = false;
    world.group.visible = true;
    active = true;
    document.body.classList.add('streets');
    input.value = '';
    el('street-hint').textContent = '点击地图落地 · 拖动旋转 · 右键平移';
    aerial(center.x, center.z, 500);
    if (startWalking) walk(-155, 193);
  }
  function back() {
    if (!active) return;
    if (walking) {
      aerial(loc.x, loc.z, 165);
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
    controls.update();
  }
  function walk(x, z) {
    const point = world.landing(x, z);
    if (!point) return;
    walking = true;
    loc.x = point.x;
    loc.z = point.z;
    yaw = point.yaw;
    pitch = 0.055;
    step = 0;
    lastUpdate = -1;
    input.blur();
    controls.enabled = false;
    document.body.classList.add('walking');
    lens(76, 0.018);
  }
  function updateMap() {
    const { x, z } = loc;
    const street = closest(world.names, x, z);
    currentName = street && street.distance < 75 ? street.label : '主城漫游';
    el('here').textContent = currentName;
    map.fillStyle = '#173736';
    map.fillRect(0, 0, 176, 176);
    map.lineCap = 'round';
    for (const line of world.names) {
      map.beginPath();
      let near = false;
      for (let i = 1; i < line.length; i += 2) {
        const px = (line[i] - x) * 0.48 + 88,
          py = (line[i + 1] - z) * 0.48 + 88;
        if (i === 1) map.moveTo(px, py);
        else map.lineTo(px, py);
        if (Math.abs(px - 88) < 320 && Math.abs(py - 88) < 320) near = true;
      }
      if (near) {
        map.strokeStyle = line[0] === currentName ? '#ffc968' : '#89b2a9';
        map.lineWidth = 3;
        map.stroke();
      }
    }
  }
  function locate(e) {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    const place =
      places.find((p) => p.name === query) ||
      places.find((p) => p.name.includes(query) && query.length > 1);
    if (place) {
      const height = { zifeng: 141, citywall: 48, jiming: 24, nanbo: 37, gulou: 20, memorial: 45 };
      aerial(place.x, place.z, height[place.id] || 100, !!place.id);
      el('street-hint').textContent = place.name + ' · 点击附近道路落地';
      input.blur();
      return;
    }
    const lines = world.names.filter((l) => l[0].includes(query));
    const road = closest(lines, 0, 0);
    if (!road) {
      el('street-hint').textContent = '未找到，试试中山东路';
      return;
    }
    input.value = road.label;
    el('street-hint').textContent = '点击地图落地 · 拖动旋转 · 右键平移';
    aerial(road.x, road.z, 120);
    input.blur();
  }
  el('street-search').onsubmit = locate;
  el('btn-streets').onclick = () => enter(false);
  el('btn-walk').onclick = () => enter(true);
  el('street-back').onclick = back;
  el('walk-back').onclick = back;
  el('street-reset').onclick = () => {
    input.value = '';
    aerial(center.x, center.z, 1250);
  };
  el('street-land').onclick = () => walk(controls.target.x / SCALE, controls.target.z / SCALE);
  const reset = () => {
    keys.clear();
    pad.clear();
    drag = null;
  };
  window.addEventListener('blur', reset);
  window.addEventListener('keydown', (e) => {
    if (!active || e.metaKey || e.ctrlKey || e.altKey) return;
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
    world.detail(walking, loc.x, loc.z, night, el('btn-env-summer').classList.contains('active'));
    if (!walking) {
      world.labels(camera);
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -900, 900);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -900, 900);
      controls.target.y = 0;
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
    arrow.style.transform = 'rotate(' + yaw + 'rad)';
    if (elapsed - lastUpdate > 0.28) {
      lastUpdate = elapsed;
      updateMap();
    }
  }
  return {
    get active() {
      return active;
    },
    get walking() {
      return walking;
    },
    update,
  };
}
