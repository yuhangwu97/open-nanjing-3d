import * as THREE from 'three';
import { solarState, advance } from '../core/solar.js';
import { shadeScene } from '../core/environment.js';

const byId = (id) => document.getElementById(id);
const weather = {
  clear: [0, 0],
  rain: [0.9, 0.00023],
  snow: [0.72, 0.00032],
  fog: [0.68, 0.00047],
};

function precipitation(scene, snow) {
  const n = snow ? 1100 : 1550;
  const stride = snow ? 3 : 6;
  const array = new Float32Array(n * stride);
  for (let i = 0; i < array.length; i += stride) {
    array[i] = Math.random() - 0.5;
    array[i + 1] = Math.random() - 0.5;
    array[i + 2] = Math.random() - 0.5;
  }
  const geometry = new THREE.BufferGeometry();
  const attr = new THREE.BufferAttribute(array, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', attr);
  const options = { transparent: true, depthWrite: false, fog: false };
  const obj = snow
    ? new THREE.Points(
        geometry,
        new THREE.PointsMaterial({ ...options, size: 2.4, sizeAttenuation: false }),
      )
    : new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ ...options, color: 0xcbe7ff }));
  obj.frustumCulled = false;
  scene.add(obj);
  const forward = new THREE.Vector3();
  return (camera, dt, amount, walking) => {
    obj.visible = amount > 0.008;
    if (!obj.visible) return;
    obj.material.opacity = amount * (snow ? 0.85 : 0.34);
    const size = walking ? 5 : Math.min(360, Math.max(22, camera.position.y * 0.55));
    obj.scale.setScalar(size);
    obj.position.copy(camera.position).addScaledVector(camera.getWorldDirection(forward), size * 0.52);
    for (let i = 0; i < array.length; i += stride) {
      array[i + 1] -= dt * (snow ? 0.14 : 1.15);
      if (array[i + 1] < -0.5) array[i + 1] += 1;
      array[i] += dt * (snow ? 0.03 : 0.12);
      if (array[i] > 0.5) array[i] -= 1;
      if (!snow) {
        array[i + 3] = array[i] - 0.002;
        array[i + 4] = array[i + 1] + 0.021;
        array[i + 5] = array[i + 2];
      }
    }
    attr.needsUpdate = true;
  };
}

export function setupClimate(ctx, setCityMode) {
  const slider = byId('sun-time'),
    play = byId('sun-play'),
    speed = byId('sun-rate');
  const panel = byId('climate'),
    toggle = byId('climate-toggle');
  const rain = precipitation(ctx.scene, false),
    snow = precipitation(ctx.scene, true);
  let season = 'autumn',
    minutes = 930,
    running = false,
    sky = 'clear';
  const amounts = { rain: 0, snow: 0, fog: 0 };
  function setRunning(value) {
    running = value;
    play.textContent = running ? '暂停' : '播放';
    play.setAttribute('aria-pressed', running);
  }
  function preset(mode) {
    if (mode !== 'night') season = mode;
    minutes = mode === 'night' ? 1260 : mode === 'summer' ? 660 : 930;
    setRunning(false);
    close();
  }
  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', !panel.hidden);
  };
  document.addEventListener('pointerdown', (e) => {
    if (!panel.contains(e.target) && !toggle.contains(e.target)) close();
  });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        close();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  play.onclick = () => setRunning(!running);
  slider.oninput = () => {
    minutes = Number(slider.value);
    setRunning(false);
  };
  let weatherTimer = 0;
  const auto = byId('auto-weather');
  const shortcuts = panel.querySelectorAll('[data-preset]');
  for (const b of shortcuts) b.onclick = () => preset(b.dataset.preset);
  const choices = panel.querySelectorAll('[data-weather]');
  function selectWeather(b) {
    sky = b.dataset.weather;
    for (const item of choices) item.setAttribute('aria-pressed', item === b);
    byId('weather-name').textContent = b.textContent;
  }
  for (const b of choices)
    b.onclick = () => {
      auto.checked = false;
      selectWeather(b);
    };
  auto.onchange = () => (weatherTimer = 0);
  let lastTime, lastPreset;
  function tick(dt, streets, walking) {
    if (auto.checked && (weatherTimer += dt) >= 30) {
      weatherTimer = 0;
      const index = Array.from(choices).findIndex((b) => b.dataset.weather === sky);
      selectWeather(choices[(index + 1) % choices.length]);
    }
    if (running) minutes = advance(minutes, dt, Number(speed.value));
    const solar = solarState(minutes);
    const night = 1 - solar.daylight;
    const m = Math.floor(minutes);
    if (lastTime !== m) {
      lastTime = m;
      slider.value = m;
      const time = [Math.floor(m / 60), m % 60].map((n) => String(n).padStart(2, '0')).join(':');
      byId('time-label').textContent = byId('time-readout').textContent = time;
      slider.setAttribute('aria-valuetext', time);
    }
    const active = night > 0.6 ? 'night' : season;
    if (lastPreset !== active) {
      lastPreset = active;
      for (const b of shortcuts) {
        const pressed = b.dataset.preset === active;
        b.classList.toggle('active', pressed);
        byId('btn-env-' + b.dataset.preset).classList.toggle('active', pressed);
      }
    }
    let cloud = 0,
      mist = 0;
    for (const name in amounts) {
      const k = (amounts[name] = THREE.MathUtils.damp(amounts[name], Number(sky === name), 3, dt));
      cloud += weather[name][0] * k;
      mist += weather[name][1] * k;
    }
    shadeScene(
      ctx.scene,
      solar,
      season,
      cloud,
      mist * (walking ? 65 : Math.min(10, 850 / Math.max(1, ctx.camera.position.y))),
      streets,
      walking ? ctx.camera.position : ctx.controls.target,
      walking || ctx.camera.position.distanceTo(ctx.controls.target) < (streets ? 45 : 165),
    );
    ctx.rain = amounts.rain;
    ctx.summer = season === 'summer';
    setCityMode(season, night);
    rain(ctx.camera, dt, amounts.rain, walking);
    snow(ctx.camera, dt, amounts.snow, walking);
    return night;
  }
  function nightTour() {
    const previous = { minutes, running };
    preset('night');
    return () => {
      minutes = previous.minutes;
      setRunning(previous.running);
    };
  }
  return { tick, preset, nightTour };
}
