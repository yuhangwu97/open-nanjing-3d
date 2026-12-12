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
    el.innerHTML = '<span class="map-pin-inner"><b></b></span>';
    el.firstChild.append(name.split(' ')[0]);
    el.onclick = action;
    container.append(el);
    pins.push({ id, el, pos, badge: el.querySelector('b') });
  }
  for (const spot of Object.values(spots)) {
    addPin(spot.id, spot.name, spot.pinPos, () => select(spot.id));
  }
  addPin('island', '江心洲', new Vector3(-362, 26, 140), () => select('fifthbridge', 1));

  const projection = new Matrix4();
  const previous = new Matrix4();
  const point = new Vector3();
  const invalidate = () => { dirty = true; };
  window.addEventListener('resize', invalidate);
  document.fonts.ready.then(invalidate);

  function update3DMapPins() {
    if (!visible || document.body.classList.contains('immersive-clean')) return;
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (!dirty && previous.equals(projection)) return;
    previous.copy(projection);
    if (dirty) {
      for (const pin of pins) pin.width = pin.el.offsetWidth;
      pins.sort((a, b) => Number(b.id === activeId) - Number(a.id === activeId) || a.order - b.order);
      dirty = false;
    }

    const compact = innerWidth <= 700 || innerHeight <= 550;
    const occupied = [];
    for (const pin of pins) {
      point.copy(pin.pos).applyMatrix4(projection);
      const x = Math.round((1 + point.x) * innerWidth / 2);
      const y = Math.round((1 - point.y) * innerHeight / 2 - 18);
      const left = x - pin.width / 2;
      const right = x + pin.width / 2;
      const blocked = Math.abs(point.z) > 1 || left < 4 || right > innerWidth - 6 ||
        y < (compact ? 106 : 135) || y > innerHeight - (compact ? 83 : 119) ||
        (right > innerWidth - (compact ? 56 : 90) && Math.abs(y - innerHeight * .44) < 145) ||
        occupied.some(box => Math.abs(y - box.y) < 49 && right + 6 > box.left && left < box.right + 6);
      pin.el.style.visibility = blocked ? 'hidden' : 'visible';
      if (blocked) continue;
      occupied.push({ left, right, y });
      pin.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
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
    }
  };
}
