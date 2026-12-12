import { handlebars, cycleSpeed } from '../core/bicycle.js';
const el = (id) => document.getElementById(id);

export function setupRide(camera, relocate, ring) {
  const draw = handlebars(camera),
    meter = el('speed'),
    bar = el('bridge-guide');
  const slider = el('bridge-progress'),
    bike = el('bike'),
    bell = el('bell'),
    pedal = el('pedal');
  const tip = document.querySelector('.walk-tip'),
    walkingTip = tip.textContent;
  let enabled = false,
    speed = 0,
    distance = 0,
    route,
    at = 0,
    auto = false,
    steering = 0;
  function controls() {
    bar.hidden = !route;
    bell.hidden = meter.hidden = !enabled;
    bike.textContent = enabled ? '下车' : '骑行';
    bike.setAttribute('aria-pressed', enabled);
    pedal.textContent = auto ? '刹车' : at === route?.length ? '再骑一次' : '沿桥骑';
    tip.textContent = enabled ? 'W 蹬车 · S 刹车 · A / D 转向 · R 响铃' : walkingTip;
    for (const [key, name] of Object.entries(
      enabled ? { A: '左转', S: '刹车', D: '右转' } : { A: '左移', S: '后退', D: '右移' },
    ))
      document.querySelector('[data-move="Key' + key + '"]').setAttribute('aria-label', name);
  }
  function reset() {
    speed = 0;
    auto = false;
    steering = 0;
    controls();
  }
  function mount(value) {
    enabled = value;
    route = null;
    distance = 0;
    reset();
    draw(enabled);
  }
  function seek(s) {
    at = s;
    slider.value = at;
    relocate(route.sample(at));
    controls();
  }
  function cross(path, start = 1680) {
    mount(true);
    route = path;
    slider.max = path.length;
    auto = true;
    seek(start);
  }
  slider.oninput = () => seek(Number(slider.value));
  pedal.onclick = () => {
    if (at === route.length) seek(0);
    auto = !auto;
    controls();
  };
  bike.onclick = () => mount(!enabled);
  bell.onclick = ring;
  function advance(dt, held, yaw) {
    const turn = Math.sign(held('KeyD') - held('KeyA') + held('ArrowRight') - held('ArrowLeft'));
    steering += (turn - steering) * Math.min(1, dt * 8);
    if (route && turn) {
      route = null;
      auto = false;
      controls();
    }
    const brake = held('Space') || held('KeyS') || held('ArrowDown');
    if (brake && auto) {
      auto = false;
      controls();
    }
    speed = cycleSpeed(
      speed,
      auto || held('KeyW') || held('ArrowUp'),
      brake,
      held('ShiftLeft') || held('ShiftRight'),
      dt,
    );
    if (route) {
      const next = Math.min(route.length, at + speed * dt);
      const heading = route.sample(next).yaw - route.sample(at).yaw + yaw;
      at = next;
      slider.value = at;
      if (at === route.length && speed > 0) reset();
      return { ...route.sample(at), yaw: heading };
    }
    yaw += steering * dt * 1.48;
    return { dx: Math.sin(yaw) * speed * dt, dz: -Math.cos(yaw) * speed * dt, yaw };
  }
  function update(dt, delta) {
    if (!enabled) return;
    if (!route && delta < speed * dt * 0.4) speed = 0;
    distance += delta;
    const reading = (speed * 3.6).toFixed(1) + ' km/h · ' + Math.round(distance) + ' m';
    if (meter.textContent !== reading) meter.textContent = reading;
    draw(true, steering, distance);
  }
  return {
    get riding() {
      return enabled;
    },
    get guided() {
      return !!route;
    },
    reset,
    advance,
    update,
    cross,
    hide() {
      mount(false);
    },
  };
}
