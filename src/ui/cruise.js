import { setMode } from './mode.js';
import { sampleCruise } from '../landmarks/qinhuai.js';
import { saveFrame } from './postcards.js';

const get = (id) => document.getElementById('cruise-' + id);
const duration = 50;
const chapters = [
  [0.3, '文德桥'],
  [0.48, '天下文枢'],
  [0.68, '双龙照壁'],
  [0.82, '魁光阁'],
  [1.01, '桃叶渡'],
];

export function setupCruise(ctx, climate, routes, explore, stopMotion) {
  const { camera, controls } = ctx;
  const panel = get('hud'),
    play = get('play'),
    slider = get('progress');
  let playing = false,
    previous,
    restoreTime;
  function setPlaying(value) {
    ctx.sailing = playing = value;
    play.textContent = playing ? '暂停' : ctx.cruise === 1 ? '重播' : '继续';
  }
  function update(dt) {
    if (ctx.cruise === null) return;
    if (!playing && dt > 0) return;
    if (playing) {
      ctx.cruise = Math.min(1, ctx.cruise + (dt * Number(get('rate').value)) / duration);
      if (ctx.cruise === 1) setPlaying(false);
    }
    const { cam, look } = sampleCruise(ctx.cruise);
    camera.position.fromArray(cam);
    controls.target.fromArray(look);
    camera.lookAt(controls.target);
    const second = Math.floor(ctx.cruise * duration);
    get('time').textContent = '0:' + String(second).padStart(2, '0') + ' / 0:50';
    get('scene').textContent = chapters.find(([end]) => ctx.cruise < end)[1];
    slider.value = Math.round(ctx.cruise * 1000);
  }
  function start() {
    if (ctx.cruise !== null) return;
    stopMotion();
    previous = {
      resume: explore.pauseForCruise(),
      position: camera.position.clone(),
      target: controls.target.clone(),
      fov: camera.fov,
      near: camera.near,
      trigger: document.activeElement,
    };
    restoreTime = climate.nightTour();
    routes.setPhotographing(true);
    setMode('cruise');
    document.body.classList.add('cruising');
    panel.hidden = false;
    controls.enabled = false;
    camera.clearViewOffset();
    camera.fov = 66;
    camera.near = 0.05;
    camera.updateProjectionMatrix();
    ctx.cruise = 0;
    setPlaying(true);
    update(0);
    play.focus({ preventScroll: true });
  }
  function stop() {
    if (ctx.cruise === null) return;
    ctx.cruise = null;
    playing = false;
    restoreTime();
    panel.hidden = true;
    document.body.classList.remove('cruising');
    routes.setPhotographing(false);
    controls.enabled = true;
    camera.position.copy(previous.position);
    controls.target.copy(previous.target);
    camera.fov = previous.fov;
    camera.near = previous.near;
    camera.updateProjectionMatrix();
    previous.resume?.();
    explore.restoreMode();
    previous.trigger?.focus({ preventScroll: true });
    previous = null;
  }
  document.querySelectorAll('[data-cruise]').forEach((b) => (b.onclick = start));
  get('back').onclick = stop;
  get('save').onclick = () => saveFrame(ctx, '秦淮夜游-' + get('scene').textContent, get('save'));
  play.onclick = () => {
    if (ctx.cruise === 1) ctx.cruise = 0;
    setPlaying(!playing);
  };
  slider.oninput = () => {
    ctx.cruise = Number(slider.value) / 1000;
    setPlaying(false);
    update(0);
  };
  window.addEventListener('keydown', (e) => {
    if (ctx.cruise === null) return;
    if (e.key === 'Escape') stop();
    else if (e.code === 'Space' && !e.target.matches('select,button')) {
      e.preventDefault();
      play.click();
    }
  });
  return { start, update };
}
