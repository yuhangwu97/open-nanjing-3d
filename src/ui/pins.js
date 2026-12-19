import { labelLayout, positionLabel } from './label-layout.js';
import { campusPins } from '../data/campuses.js';
import { onLaoshan } from '../data/jiangbei.js';
import { Matrix4, Vector3 } from 'three';

function behindWall(eye, target, wall) {
  if (eye.z <= wall.z) return false;
  const t = (wall.z - target.z) / (eye.z - target.z);
  const x = target.x + t * (eye.x - target.x);
  return x >= wall.left && x <= wall.right && target.y + t * (eye.y - target.y) < wall.height;
}

export function setupMapPins(camera, spots, select) {
  const container = document.getElementById('map-pins-container');
  const drawer = document.getElementById('guide-drawer');
  const panel = document.getElementById('route-panel');
  const pins = [];
  let dirty = true;
  let activeId;
  let visible = true;
  let all = true;

  function addPin(id, name, pos, action) {
    const el = document.createElement('button');
    el.className = 'map-pin';
    el.title = name;
    el.setAttribute('aria-label', name);
    el.dataset.spot = id;
    el.innerHTML = '<i class="leader"></i><span class="map-pin-inner"><b></b></span>';
    el.lastChild.append(id === 'memorial' ? '江东门纪念馆' : name.split(' ')[0]);
    el.onclick = action;
    container.append(el);
    pins.push({ id, el, pos, badge: el.querySelector('b') });
  }
  for (const spot of Object.values(spots)) {
    addPin(spot.id, spot.name, spot.pinPos, () => select(spot.id));
  }
  addPin('island', '江心洲', new Vector3(-362, 26, 140), () => select('fifthbridge', 1));

  // Local labels are in the illustrated model coordinates, not street metres.
  const details = [
    ...campusPins,
    // From Changjiang Road the gatehouse hides the courtyard behind it.
    ['presidential_palace', '内院', 147, 2, -8, { z: 4, left: 138, right: 156, height: 8.2 }],
    ['baoen_temple', '大报恩寺遗址', 43, 2, 275],
    ['yuejiang_tower', '狮子山', -60, 6, -217],
    ['bridge', '南桥头堡', -137, 41, -263],
    ['bridge', '北桥头堡', -153, 41, -367],
    ['fifthbridge', '江心洲', -355, 2, 182],
    ['memorial', '和平公园', -161, 18, -44],
    ['memorial', '灾难之墙', -137, 9, -42],
    ['aoti', '主体育场', -158, 4, 50],
    ['qingao', '青奥双塔', -195, 16, 144],
    ['yuzui', '观江平台', -261, 2, 381],
    ['jiming', '药师佛塔', 101.5, 39, -140.5],
    ['jiming', '山门', 102, 7, -107],
    ['mingxiaoling', '方城明楼', 395, 25, -14],
    ['mingxiaoling', '孝陵殿', 395, 12, 4.5],
    ['zhongshan', '祭堂', 525, 47, -125],
    ['zhongshan', '碑亭', 525, 21, -41.5],
    ['zhongshan', '博爱坊', 525, 11, 8],
    ['meiling', '小红山', 532, 3, 86],
    ['nanbo', '历史馆', 280, 18, 66.5],
    ['zifeng', '鼓楼', 6, 15, -126],
    ['nanzhan', '南广场', 126, 2, 454],
    ['qingao_arena', '青奥体育馆', -617, 21, 97],
    ['qingao_arena', '青奥体育场', -658, 7, 90],
    ['lukou_airport', 'T1 航站楼', 239, 11, 661],
    ['lukou_airport', 'T2 航站楼', 239, 11, 691],
    ['fuzimiao', '天下文枢', 145, 10, 188.5],
    ['fuzimiao', '大成殿', 145, 17, 153],
    ['fuzimiao', '棂星门', 145, 8, 166.5],
    ['fuzimiao', '文德桥', 123, 7, 201],
    ['fuzimiao', '乌衣巷', 111, 7, 216],
    ['fuzimiao', '双龙照壁', 145, 9, 214],
    ['fuzimiao', '明远楼', 187, 16, 173],
    ['fuzimiao', '秦淮河', 164, 1, 201],
    ['xuanwu', '玄武门', 147, 10, -171],
    ['xuanwu', '环洲', 202, 4, -146],
    ['xuanwu', '樱洲', 219, 5, -178],
    ['xuanwu', '梁洲', 177, 6, -179],
    ['xuanwu', '菱洲', 208, 5, -205],
    ['xuanwu', '翠洲', 265, 5, -176],
    ['yuhuatai', '倒影池', 9, 0.3, 344],
    ['niushoushan', '佛顶宫', -102, 36, 542],
    ['niushoushan', '佛顶塔', -100, 75, 512],
    ['fangshan', '定林寺', 459, 19, 582],
    ['fangshan', '定林寺塔', 480, 47, 537],
    ['qingao', '南京眼步行桥', -292, 18, 140],
    ['qixiashan', '明镜湖', 762, 7, -348],
    ['qixiashan', '栖霞寺', 790, 15, -354],
    ['qixiashan', '舍利塔', 815, 22, -358],
    ['laoshan', '老鹰山瞭望塔', ...onLaoshan(-4, 124, -32)],
    ['laoshan', '兜率寺', ...onLaoshan(-8, 78, 92)],
    ['citywall', '长干桥', -10, 3, 241],
  ].map(([owner, name, x, y, z, wall]) => {
    const el = document.createElement('div');
    el.className = 'map-pin local';
    el.innerHTML = '<i class="leader"></i><span class="map-pin-inner"></span>';
    el.lastChild.textContent = name;
    container.append(el);
    return { owner, wall, el, pos: new Vector3(x, y, z), width: name.length * 12 + 20 };
  });
  const projection = new Matrix4();
  const previous = new Matrix4();
  const point = new Vector3();
  const projected = [];
  const invalidate = () => {
    dirty = true;
  };
  window.addEventListener('resize', invalidate);
  document.fonts.ready.then(invalidate);
  const panels = new ResizeObserver(invalidate);
  panels.observe(panel);
  panels.observe(drawer);

  function update3DMapPins() {
    if (!visible || document.body.classList.contains('immersive-clean')) return;
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (!dirty && previous.equals(projection)) return;
    previous.copy(projection);
    if (dirty) {
      for (const pin of pins) pin.el.hidden = false;
      for (const pin of pins) pin.width = pin.el.offsetWidth;
      pins.sort((a, b) => a.order - b.order);
      dirty = false;
    }

    const compact = innerWidth <= 700 || innerHeight <= 550;
    // Increase label spacing only at city scale on smaller screens.
    const sparse = compact && all && !activeId && camera.position.y > 460;
    const height = sparse ? 45 : compact ? 29 : 31;
    // Project first so earlier labels also avoid later landmarks.
    projected.length = 0;
    for (const pin of [...pins, ...details]) {
      // A guide owns its local annotations, including while its camera is moving.
      const distance = camera.position.distanceToSquared(pin.pos);
      if (
        (activeId && pin.owner !== activeId) ||
        (!activeId && !all && !Number.isFinite(pin.order)) ||
        (pin.wall && behindWall(camera.position, pin.pos, pin.wall)) ||
        (!pin.id && distance > (activeId ? 310 : 170) ** 2) ||
        (pin.id && camera.position.y < 100 && distance > 330 ** 2)
      ) {
        if (!pin.el.hidden) pin.el.hidden = true;
        continue;
      }
      point.copy(pin.pos).applyMatrix4(projection);
      if (Math.abs(point.z) > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) {
        if (!pin.el.hidden) pin.el.hidden = true;
        continue;
      }
      pin.x = Math.round(((1 + point.x) * innerWidth) / 2);
      pin.y = Math.round(((1 - point.y) * innerHeight) / 2);
      projected.push(pin);
    }
    const place = labelLayout(
      innerWidth,
      innerHeight,
      innerHeight <= 550 ? 65 : compact ? (activeId ? 120 : 78) : 118,
      compact ? 172 : innerWidth <= 1020 ? 147 : 113,
      [
        ...(activeId ? [drawer.getBoundingClientRect()] : []),
        ...(!panel.classList.contains('panel-hidden-left') ? [panel.getBoundingClientRect()] : []),
        {
          left: innerWidth - (compact ? 61 : 91),
          right: innerWidth,
          top: innerHeight * 0.44 - 157,
          bottom: innerHeight * 0.44 + 157,
        },
      ],
      projected,
    );
    for (const { el, x, y, width } of projected) {
      positionLabel(el, place(x, y, width + (sparse ? 14 : 0), height), x, y);
    }
  }

  return {
    update3DMapPins,
    updatePinRouteBadges(stops, showAll) {
      all = showAll;
      container.classList.toggle('all-spots', all);
      for (const pin of pins) {
        const index = stops.indexOf(pin.id);
        pin.order = index < 0 ? Infinity : index;
        pin.badge.textContent = index < 0 ? '·' : index + 1;
      }
      invalidate();
    },
    setPinActive(id) {
      activeId = id;
      for (const pin of pins) pin.el.classList.toggle('active', pin.id === id);
      invalidate();
    },
    setPinsVisible(value) {
      visible = value;
      container.hidden = !visible;
      invalidate();
    },
  };
}
