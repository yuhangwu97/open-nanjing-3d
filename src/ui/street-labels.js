import { Vector3, Matrix4 } from 'three';
import { destinations } from '../data/destinations.js';
import { SCALE } from '../core/street-coordinates.js';
import { labelLayout, positionLabel } from './label-layout.js';

export function streetLabels(names, locate) {
  const root = document.getElementById('street-labels');
  const labels = document.createDocumentFragment();
  const items = destinations.map((place) => {
    const node = document.createElement('button');
    node.innerHTML = '<i class="leader"></i><span></span>';
    node.lastChild.textContent = place.short || place.name;
    node.title = place.name;
    node.setAttribute('aria-label', place.name);
    node.onclick = () => locate(place.name);
    node.classList.toggle('model', !!place.id);
    node.classList.toggle('water', !!place.water);
    labels.append(node);
    return { node, place };
  });
  // Only create DOM nodes for visible road names. Use the halfway point by
  // distance, even for a long straight road that consists of just two vertices.
  const segments = [];
  const selectedRoad = document.createElement('span');
  selectedRoad.className = 'located-road';
  labels.append(selectedRoad);
  for (const [name, ...line] of names) {
    let len = 0;
    for (let i = 2; i < line.length; i += 2)
      len += Math.hypot(line[i] - line[i - 2], line[i + 1] - line[i - 1]);
    if (len < 70) continue;
    let left = len / 2;
    for (let i = 2; i < line.length; i += 2) {
      const dx = line[i] - line[i - 2],
        dz = line[i + 1] - line[i - 1];
      const distance = Math.hypot(dx, dz);
      if (distance && distance >= left) {
        segments.push({
          name,
          len,
          x: line[i - 2] + (dx * left) / distance,
          z: line[i - 1] + (dz * left) / distance,
        });
        break;
      }
      left -= distance;
    }
  }
  const roads = segments.sort((a, b) => b.len - a.len);
  const roadLabels = [];
  const proj = new Matrix4(),
    prev = new Matrix4(),
    point = new Vector3();
  let dirty = true,
    lastSelection,
    lastMode;
  const invalidate = () => {
    dirty = true;
  };
  root.replaceChildren(labels);
  window.addEventListener('resize', invalidate);
  document.fonts.ready.then(invalidate);
  const regions = {
    liuhe: ['恋山坝上草原', '桂子山石柱林景区', '金牛湖风景区', '雄州', '程桥', '八百桥', '冶山', '竹镇'],
    jiangbei: ['浦口火车站', '江北研创园', '象山湖公园', '南京生物医药谷', '珍珠泉', '老山', '南京青奥体育公园', '江北新区', '南京长江大桥', '桥北·弘阳广场', '大厂'],
    jiangning: ['牛首山', '江宁方山', '百家湖', '东山', '九龙湖', '南京南站', '秣陵'],
    yuhuatai: ['雨花台风景区', '南京南站', '铁心桥', '板桥', '花神湖', '莲花湖公园'],
  };
  const typical = [
    '新街口',
    '夫子庙',
    '玄武湖',
    '长江',
    '雨花台风景区',
    '南京南站',
    '南京长江大桥',
    '中山陵',
    '江宁方山',
    '牛首山',
  ];
  function project(p, h) {
    point.set(p.x * SCALE, h * SCALE, p.z * SCALE).applyMatrix4(proj);
    if (Math.abs(point.z) > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) return;
    return {
      x: Math.round(((point.x + 1) * innerWidth) / 2),
      y: Math.round(((1 - point.y) * innerHeight) / 2),
    };
  }
  return (camera, selected, mode) => {
    camera.updateMatrixWorld();
    proj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (!dirty && selected === lastSelection && mode === lastMode && prev.equals(proj)) return;
    prev.copy(proj);
    if (dirty) {
      for (const { node } of items) node.hidden = false;
      for (const item of items) item.width = item.node.offsetWidth;
      dirty = false;
    }
    if (lastSelection !== selected || lastMode !== mode || !items[0].rank) {
      lastSelection = selected;
      lastMode = mode;
      const priority = [...(regions[mode] || []), ...typical];
      for (const item of items) {
        const i = priority.indexOf(item.place.name);
        item.rank =
          item.place === selected
            ? -1
            : i >= 0
              ? i + 1
              : item.place.id
                ? 30
                : item.place.guide
                  ? 40
                  : 50;
        item.node.classList.toggle('selected', item.place === selected);
      }
      items.sort((a, b) => a.rank - b.rank);
    }
    const mobile = innerWidth <= 700;
    const top = innerHeight <= 550 ? 68 : mobile ? 92 : 103;
    const bottom = mobile ? 140 : 106;
    const markers = mode === 'liuhe' ? items.filter(({ place }) => place.area === mode)
      .map(({ place }) => project(place, place.label)).filter(Boolean) : [];
    const placeLabel = labelLayout(innerWidth, innerHeight, top, bottom, [
      { left: 0, top: 0, right: mobile ? 270 : 360, bottom: mobile ? 110 : 148 },
    ], markers);
    const altitude = camera.position.y;
    const anchor = selected?.road && project(selected, 0.5);
    if (anchor) selectedRoad.textContent = selected.name;
    positionLabel(
      selectedRoad,
      anchor && placeLabel(anchor.x, anchor.y, selected.name.length * 13 + 28, 30, false),
    );
    for (const { place, node, width } of items) {
      const close = altitude < 55;
      const focused = place === selected;
      let pt = project(place, place.label || (place.id ? 48 : 2));
      if (
        !focused &&
        (close ||
          (altitude < 180 &&
            Math.hypot(place.x * SCALE - camera.position.x, place.z * SCALE - camera.position.z) >
              altitude * 4))
      )
        pt = null;
      if (focused && (!pt || pt.y < top + 50)) {
        // A roof above the viewport should not make the whole label disappear.
        const centre = project(place, place.aim || 0);
        if (centre) pt = { x: centre.x, y: Math.min(centre.y, top + 75) };
      }
      if (
        !focused &&
        altitude > 920 &&
        !place.id &&
        !place.guide &&
        !place.altitude &&
        !regions[mode]?.includes(place.name)
      )
        pt = null;
      const pos = pt && placeLabel(pt.x, pt.y, width, 30);
      positionLabel(node, pos, pt?.x, pt?.y);
    }
    const shown = new Set(selected ? [selected.name] : []);
    let count = 0;
    if (altitude <= 1020 && altitude >= 18 && !(selected?.eye && altitude < 55)) {
      const radiusSq = (altitude * 3) ** 2;
      for (const road of roads) {
        const dx = road.x * SCALE - camera.position.x;
        const dz = road.z * SCALE - camera.position.z;
        if (dx * dx + dz * dz > radiusSq || shown.has(road.name)) continue;
        const pt = project(road, 0.5);
        if (!pt) continue;
        const pos = placeLabel(pt.x, pt.y, Math.max(60, road.name.length * 12 + 12), 23, false);
        if (!pos) continue;
        shown.add(road.name);
        if (!roadLabels[count]) {
          const node = document.createElement('span');
          root.append(node);
          roadLabels.push(node);
        }
        const label = roadLabels[count++];
        if (label.textContent !== road.name) label.textContent = road.name;
        positionLabel(label, pos);
        if (count >= (mobile ? 10 : 28)) break;
      }
    }
    for (let i = count; i < roadLabels.length; i++) {
      if (!roadLabels[i].hidden) roadLabels[i].hidden = true;
    }
  };
}
