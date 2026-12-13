import { labelLayout, positionLabel } from './label-layout.js';
import { Matrix4, Vector3 } from 'three';

export function setupMapPins(camera, spots, select) {
  const container = document.getElementById('map-pins-container');
  const pins = [];
  let dirty = true;
  let activeId;
  let visible = true;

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
    ['天下文枢', 145, 10, 188.5],
    ['大成殿', 145, 17, 153],
    ['棂星门', 145, 8, 166.5],
    ['文德桥', 123, 7, 201],
    ['乌衣巷', 111, 7, 216],
    ['双龙照壁', 145, 9, 214],
    ['明远楼', 187, 16, 173],
    ['秦淮河', 164, 1, 201],
    ['玄武门', 147, 10, -171],
    ['环洲', 202, 4, -146],
    ['樱洲', 219, 5, -178],
    ['梁洲', 177, 6, -179],
    ['菱洲', 208, 5, -205],
    ['翠洲', 265, 5, -176],
    ['倒影池', 9, 0.3, 344],
    ['佛顶宫', -102, 36, 542],
    ['佛顶塔', -100, 75, 512],
    ['定林寺', 459, 19, 582],
    ['定林寺塔', 480, 47, 537],
    ['南京眼步行桥', -292, 18, 140],
  ].map(([name, x, y, z]) => {
    const el = document.createElement('div');
    el.className = 'map-pin local';
    el.innerHTML = '<i class="leader"></i><span class="map-pin-inner"></span>';
    el.lastChild.textContent = name;
    container.append(el);
    return { el, pos: new Vector3(x, y, z), width: name.length * 12 + 20 };
  });
  const projection = new Matrix4();
  const previous = new Matrix4();
  const point = new Vector3();
  const invalidate = () => {
    dirty = true;
  };
  window.addEventListener('resize', invalidate);
  document.fonts.ready.then(invalidate);

  function update3DMapPins() {
    if (!visible || document.body.classList.contains('immersive-clean')) return;
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (!dirty && previous.equals(projection)) return;
    previous.copy(projection);
    if (dirty) {
      for (const pin of pins) pin.el.hidden = false;
      for (const pin of pins) pin.width = pin.el.offsetWidth;
      pins.sort((a, b) => Number(b.id === activeId) - Number(a.id === activeId) || a.order - b.order);
      dirty = false;
    }

    const compact = innerWidth <= 700 || innerHeight <= 550;
    const place = labelLayout(
      innerWidth,
      innerHeight,
      innerHeight <= 550 ? 65 : compact ? 104 : 118,
      compact ? 147 : 113,
      [
        {
          left: innerWidth - (compact ? 61 : 91),
          right: innerWidth,
          top: innerHeight * 0.44 - 157,
          bottom: innerHeight * 0.44 + 157,
        },
      ],
    );
    for (const pin of [...pins, ...details]) {
      // Hide labels for distant buildings along the horizon during a close-up.
      const distance = camera.position.distanceToSquared(pin.pos);
      if (
        (!pin.id && distance > 210 ** 2) ||
        (pin.id && camera.position.y < 100 && distance > 330 ** 2)
      ) {
        pin.el.hidden = true;
        continue;
      }
      point.copy(pin.pos).applyMatrix4(projection);
      const x = Math.round(((1 + point.x) * innerWidth) / 2);
      const y = Math.round(((1 - point.y) * innerHeight) / 2);
      const pos = Math.abs(point.z) <= 1 && place(x, y, pin.width, compact ? 29 : 31);
      positionLabel(pin.el, pos, x, y);
    }
  }

  return {
    update3DMapPins,
    updatePinRouteBadges(stops) {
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
