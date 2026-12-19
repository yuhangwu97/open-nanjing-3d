import { setMode } from './mode.js';
import { lines, stations, nearestStation, planTrip, stationLabel } from '../data/metro.js';

const get = (id) => document.getElementById('metro-' + id);
const positions = Object.fromEntries(
  Object.entries(stations).map(([name, { x, z }]) => [
    name,
    // Bend the long S8 approach into the free space above the city.
    [1910 + x * 0.081, 1760 + Math.max(-15000, Math.min(z, 17500)) * 0.082
      + Math.min(0, z + 15000) * 0.015 + Math.max(0, z - 17500) * 0.022],
  ]),
);
const service = (name) => lines.filter((line) => line.stops.includes(name));
const point = (name) => positions[name].join(',');
const path = (names) => 'M' + names.map(point).join(' L');

// Keep the fixed network legible at interchanges and along east–west lines.
const leftLabels = new Set(
  '翠屏山 河海大学·佛城西路 正方中路 天隆寺 软件大道 宏运大道 大明路 胜太西路 天元西路 九龙湖 东大九龙湖校区 九龙湖南 诚信大道 林场 星火路 泰山新村 毛纺厂路 长江大桥北 上元门 方家营 元通 绿博园 江心洲 浦口万汇城 雨山路 清凉山 新模范马路 福建路 雨花门 南湖 集庆门大街 鸡鸣寺 青春广场 五台山 三山街 汉中门 上海路 云南路 中和桥 市中医院 机场跑道旧址 共青团路 下马坊 南京林业大学·新庄'.split(
    ' ',
  ),
);
const upperLabels = new Set(
  '铁心桥 贾西 天隆寺 花神庙 天印大道 小龙湾 龙眠大道 东大成贤学院 上元门 浦口万汇城 南京工业大学 绿博园 西安门 明故宫 苜蓿园 三山街 汉中门 新街口 鸡鸣寺 云南路 鼓楼 共青团路 南京林业大学·新庄'.split(
    ' ',
  ),
);
for (const name of ['信息工程大学', '大厂', '长芦', '六合开发区', '雄州', '方州广场']) upperLabels.add(name);
const lowerLabels = new Set(
  '春江路 景明佳园 禄口机场 软件大道 竹山路 梦都大街 泰冯路 上海路 下马坊 大行宫 龙江 草场门 雨花台 机场跑道旧址'.split(
    ' ',
  ),
);

function drawMap(svg) {
  const edges = lines
    .map(
      (line) => `<path d="${path(line.stops)}" stroke="${line.color}" stroke-width="6" opacity=".57"/>`,
    )
    .join('');
  const nodes = Object.entries(positions)
    .map(([name, [x, y]]) => {
      const routes = service(name);
      const left = leftLabels.has(name);
      const dy = upperLabels.has(name) ? -15 : lowerLabels.has(name) ? 30 : 6;
      const dx = dy === 6 ? 15 : 7;
      return `<g data-station="${name}" transform="translate(${x},${y})">
      <circle r="17" fill="transparent"/>
      <circle class="dot" r="${routes.length > 1 ? 9 : 6}" stroke="${routes.length > 1 ? '#193b39' : routes[0].color}" stroke-width="3"/>
      <text x="${left ? -dx : dx}" y="${dy}" text-anchor="${left ? 'end' : 'start'}">${name}</text></g>`;
    })
    .join('');
  svg.innerHTML = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${edges}<g id="metro-highlight"></g></g>
    ${nodes}<g id="metro-train" pointer-events="none"><circle r="24" fill="#ea592d" opacity=".22"/>
    <circle r="17" fill="#cb4527" stroke="#fff" stroke-width="3"/>
    <path fill="white" fill-rule="evenodd" d="M-9 -6Q-9 -10 -5 -10H5Q9 -10 9 -6V4Q9 7 5 7L9 11H5L2 8H-2L-5 11H-9L-5 7Q-9 7 -9 4ZM-6 -6H6V0H-6ZM-6 2H-3V5H-6ZM3 2H6V5H3Z"/></g>`;
}

export function setupMetro(explore) {
  const modal = document.getElementById('metro');
  const from = get('from'),
    to = get('to'),
    chart = get('chart'),
    svg = get('map');
  const play = get('play'),
    land = get('land'),
    summary = get('summary');
  let train;
  from.onchange = to.onchange = refresh;
  function initMap() {
    if (train) return;
    drawMap(svg);
    const ordered = Object.keys(stations).sort((a, b) => a.localeCompare(b, 'zh-CN'));
    for (const select of [from, to]) {
      select.replaceChildren(...ordered.map((name) => new Option(name, name)));
    }
    get('lines').innerHTML = lines
      .map((l) => `<span style="--line:${l.color}">${l.id} 号线</span>`)
      .join('');
    train = get('train');
  }
  let steps = [],
    progress = 0,
    running = false,
    zoom = 1,
    busy = false;
  function refresh() {
    progress = 0;
    running = false;
    steps = planTrip(from.value, to.value);
    const changes = steps.filter((s) => s.change).length;
    play.textContent = '模拟乘车';
    play.disabled = !steps.length;
    summary.textContent = steps.length
      ? `${steps.length} 站 · ${changes ? '换乘 ' + changes + ' 次' : '直达'}`
      : '已在同一站';
    get('highlight').innerHTML = steps
      .map((s) => `<path d="${path([s.from, s.to])}" stroke="${s.line.color}" stroke-width="10"/>`)
      .join('');
    const legs = [];
    for (const s of steps) {
      if (!legs.length || s.change) legs.push({ ...s, count: 0 });
      const leg = legs.at(-1);
      leg.count++;
      leg.to = s.to;
    }
    get('legs').innerHTML = legs
      .map(
        (s) =>
          `<div><b style="background:${s.line.color}">${s.line.id}</b>${s.from} → ${s.to}<small>${s.count} 站</small></div>`,
      )
      .join('');
    for (const g of svg.querySelectorAll('[data-station]')) {
      g.classList.toggle('end', [from.value, to.value].includes(g.dataset.station));
    }
    train.style.display = 'none';
    if (modal.open) centerTrip();
  }
  function center(x, y) {
    const size = svg.clientWidth;
    chart.scrollLeft = (x / svg.viewBox.baseVal.width) * size - chart.clientWidth / 2;
    chart.scrollTop = (y / svg.viewBox.baseVal.height) * size - chart.clientHeight / 2;
  }
  function centerTrip() {
    const a = positions[from.value],
      b = positions[to.value];
    center((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  function update(dt) {
    if (!running) return;
    progress = Math.min(steps.length, progress + dt * 0.86);
    const i = Math.min(steps.length - 1, Math.floor(progress));
    const step = steps[i],
      a = positions[step.from],
      b = positions[step.to];
    const t = Math.max(0, Math.min(1, (progress - i - 0.17) / 0.83));
    const ease = t * t * (3 - 2 * t);
    const x = a[0] + (b[0] - a[0]) * ease,
      y = a[1] + (b[1] - a[1]) * ease;
    train.setAttribute('transform', `translate(${x},${y})`);
    if (zoom > 1) center(x, y);
    const message = (step.change && t < 0.3 ? '换乘 ' : '') + step.line.id + ' 号线 · 下一站 ' + step.to;
    if (summary.textContent !== message) summary.textContent = message;
    if (progress === steps.length) {
      running = false;
      summary.textContent = '已到达 ' + stationLabel(to.value);
      play.textContent = '重新乘车';
    }
  }
  function resize(value) {
    const x = (chart.scrollLeft + chart.clientWidth / 2) / chart.scrollWidth;
    const y = (chart.scrollTop + chart.clientHeight / 2) / chart.scrollHeight;
    zoom = Math.min(14, Math.max(1, value));
    const size = Math.min(chart.clientWidth, chart.clientHeight) * zoom;
    svg.style.width = svg.style.height = size + 'px';
    chart.scrollLeft = x * chart.scrollWidth - chart.clientWidth / 2;
    chart.scrollTop = y * chart.scrollHeight - chart.clientHeight / 2;
  }
  let drag, dragged;
  chart.onpointerdown = (e) => {
    dragged = false;
    if (e.pointerType === 'mouse' && e.button === 0) {
      drag = { x: e.clientX, y: e.clientY, left: chart.scrollLeft, top: chart.scrollTop };
    }
  };
  chart.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5 && !dragged) {
      chart.setPointerCapture(e.pointerId);
      dragged = true;
    }
    if (dragged) {
      chart.scrollLeft = drag.left - dx;
      chart.scrollTop = drag.top - dy;
    }
  };
  chart.onpointerup = chart.onpointercancel = chart.onpointerleave = () => (drag = null);
  svg.onclick = (e) => {
    const station = e.target.closest('[data-station]');
    if (!station || busy || dragged) return;
    to.value = station.dataset.station;
    refresh();
  };
  get('north').onclick = () => {
    if (busy) return;
    to.value = '长江大桥北';
    refresh();
    resize(2700 / Math.min(chart.clientWidth, chart.clientHeight));
    center(...positions['长江大桥北']);
  };
  get('plus').onclick = () => resize(zoom * 1.4);
  get('minus').onclick = () => resize(zoom / 1.4);
  get('fit').onclick = () => resize(1);
  window.addEventListener('resize', () => {
    if (modal.open) resize(zoom);
  });
  play.onclick = () => {
    if (progress === steps.length) progress = 0;
    running = !running;
    train.style.display = '';
    play.textContent = running ? '暂停' : '继续乘车';
  };
  get('swap').onclick = () => {
    [from.value, to.value] = [to.value, from.value];
    refresh();
  };
  land.onclick = async () => {
    if (busy) return;
    busy = true;
    running = false;
    land.textContent = '加载中…';
    for (const item of [land, play, to, from, get('swap')]) item.disabled = true;
    try {
      const ok = await explore.exitStation(to.value);
      if (ok) modal.close();
      else summary.textContent = '未能加载街道，请重试';
    } finally {
      busy = false;
      land.textContent = '出站漫游';
      for (const item of [land, to, from, get('swap')]) item.disabled = false;
      play.disabled = !steps.length;
      play.textContent = '模拟乘车';
    }
  };
  get('close').onclick = () => {
    if (!busy) modal.close();
  };
  modal.oncancel = (e) => {
    if (busy) e.preventDefault();
  };
  modal.onclose = () => {
    running = false;
    explore.restoreMode();
  };
  function open() {
    if (modal.open) return;
    initMap();
    from.value = nearestStation(explore.location);
    to.value = from.value === '夫子庙' ? '新街口' : '夫子庙';
    refresh();
    explore.reset();
    modal.showModal();
    setMode('metro');
    resize(3000 / Math.min(chart.clientWidth, chart.clientHeight));
    centerTrip();
  }
  document.querySelectorAll('[data-metro]').forEach((b) => (b.onclick = open));
  return {
    open,
    update,
    get active() {
      return modal.open;
    },
  };
}
