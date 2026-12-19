import * as THREE from 'three';
import { baiduSearch, placeName } from './baidu.js';
import { viewLabel } from './guide-drawer.js';

const normalize = (text) => text.normalize('NFKC').toLowerCase().trim();

function searchSpots(spots, query) {
  const matches = [];
  const terms = query.split(/\s+/);
  // 「南大」 is also part of 「东南大学」. Prefer an explicit alias when present.
  const owner = Object.values(spots).find(spot =>
    normalize(placeName(spot)) === query || spot.aliases?.some(a => normalize(a) === query));
  if (owner) return [{ id: owner.id }];
  for (const spot of Object.values(spots)) {
    const name = normalize(spot.name);
    const named = (term) => name.includes(term) || normalize(placeName(spot)).includes(term) ||
      spot.aliases?.some(a => normalize(a).includes(term));
    const tags = normalize([spot.district, spot.badge, ...spot.tags].join(' '));
    const views = spot.subViews.map((view, index) => {
      const label = normalize(viewLabel(view));
      const keywords = [label, ...(view.aliases || [])].map(normalize);
      return { index, keywords };
    });
    const hits = views.filter(({ keywords }) =>
      terms.every((term) => named(term) || keywords.some((word) => word.includes(term))) &&
      terms.some((term) => keywords.some((word) => word.includes(term))),
    );
    const exact = hits.find(({ keywords }) => keywords.includes(query));
    if (exact || (hits.length && !name.includes(query))) {
      for (const hit of exact ? [exact] : hits) {
        matches.push({ id: spot.id, view: hit.index, rank: exact ? 0 : 2 });
      }
    } else if (terms.every((term) => named(term) || tags.includes(term))) {
      matches.push({ id: spot.id, rank: name.includes(query) ? 1 : 3 });
    }
  }
  return matches.sort((a, b) => a.rank - b.rank);
}

export function setupRoutes(scene, SPOTS_DB, ROUTES_DB, onSelectSpot, onOverview, ctx, closeGuide) {
  const routeCurveGroup = new THREE.Group();
  scene.add(routeCurveGroup);

  let routePulseMeshes = [];
  let activeRouteCurve = null;
  let currentRouteId = 'all';
  const lineToggle = document.getElementById("btn-line");

  let viewingSpot = false;
  let photographing = false;
  function syncRoute() {
    routeCurveGroup.visible = !viewingSpot && !photographing && lineToggle.getAttribute('aria-pressed') === 'true';
  }
  const routePanelEl = document.getElementById('route-panel');

  const search = document.getElementById('spot-search');
  const list = document.getElementById('route-steps-list');
  const tabs = document.querySelectorAll('.route-pill');

  function setRoutePanelOpen(open) {
    if (open) closeGuide();
    if (!open && search.value) {
      search.value = '';
      renderStops();
    }
    document.getElementById('btn-toggle-route-panel').setAttribute('aria-expanded', open);
    if (routePanelEl) routePanelEl.classList.toggle('panel-hidden-left', !open);
  }

  function rebuild3DRouteSpline(routeId) {
    // Pulse meshes share geometry and material.
    const resources = new Set();
    for (const mesh of routeCurveGroup.children) {
      resources.add(mesh.geometry);
      resources.add(mesh.material);
    }
    routeCurveGroup.clear();
    for (const resource of resources) resource.dispose();
    currentRouteId = routeId;
    const url = new URL(location.href);
    if (routeId === 'all') url.searchParams.delete('route');
    else url.searchParams.set('route', routeId);
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    search.value = '';
    for (const tab of tabs) {
      const selected = tab.dataset.route === routeId;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-pressed', selected);
    }
    routePulseMeshes = [];
    activeRouteCurve = null;

    lineToggle.classList.toggle('hidden', routeId === 'all');
    lineToggle.setAttribute('aria-pressed', 'true');
    syncRoute();

    const route = ROUTES_DB[routeId];
    const stops = route.stops;

    const shouldDraw3DSpline = (routeId !== 'all') && stops.length >= 2;
    if (shouldDraw3DSpline) {
      const curvePts = [];
      for (let i = 0; i < stops.length; i++) {
        const pA = SPOTS_DB[stops[i]].routeNodePos.clone();
        curvePts.push(pA);
        if (i < stops.length - 1) {
          const pB = SPOTS_DB[stops[i + 1]].routeNodePos.clone();
          const mid = pA.clone().lerp(pB, 0.5);
          const dist = pA.distanceTo(pB);
          mid.y = Math.max(pA.y, pB.y) + Math.min(36, 12 + dist * 0.055);
          curvePts.push(mid);
        }
      }
      activeRouteCurve = new THREE.CatmullRomCurve3(curvePts);

      const coreTube = new THREE.Mesh(
        new THREE.TubeGeometry(activeRouteCurve, stops.length * 20, 0.95, 8, false),
        new THREE.MeshBasicMaterial({ color: route.color })
      );
      const haloTube = new THREE.Mesh(
        new THREE.TubeGeometry(activeRouteCurve, stops.length * 20, 2.2, 8, false),
        new THREE.MeshBasicMaterial({ color: route.color, transparent: true, opacity: 0.28 })
      );
      routeCurveGroup.add(coreTube, haloTube);

      stops.forEach((sKey) => {
        const np = SPOTS_DB[sKey].routeNodePos;
        const groundRing = new THREE.Mesh(
          new THREE.RingGeometry(4.5, 6.8, 28),
          new THREE.MeshBasicMaterial({ color: route.color, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
        );
        groundRing.rotation.x = -Math.PI / 2;
        groundRing.position.set(np.x, 1.2 + (SPOTS_DB[sKey].base ?? 0), np.z);
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, np.y, 8),
          new THREE.MeshBasicMaterial({ color: route.color, transparent: true, opacity: 0.45 })
        );
        beam.position.set(np.x, np.y * 0.5, np.z);
        routeCurveGroup.add(groundRing, beam);
      });

      const pulseCount = Math.max(6, stops.length);
      const pulseGeo = new THREE.SphereGeometry(2.1, 12, 12);
      const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      for (let p = 0; p < pulseCount; p++) {
        const pm = new THREE.Mesh(pulseGeo, pulseMat);
        routeCurveGroup.add(pm);
        routePulseMeshes.push({ mesh: pm, offset: p / pulseCount });
      }
    }

    document.getElementById('route-badge').textContent = stops.length + ' 站';
    renderStops();
    ctx.updatePinRouteBadges(stops, routeId === 'all');
  }

  function renderStops() {
    const input = search.value.trim();
    const query = normalize(input);
    const map = document.getElementById('search-baidu');
    map.hidden = !input;
    if (input) {
      map.href = baiduSearch(input);
      map.textContent = '在百度地图查找「' + input + '」 ↗';
    }
    const route = ROUTES_DB[currentRouteId];
    let stops = query ? searchSpots(SPOTS_DB, query) : route.stops.map(id => ({ id }));
    // Preserve exact names like 南京大学 before trying a city-prefixed query.
    if (!stops.length && query.startsWith('南京')) {
      const local = query.replace(/^南京市?\s*/, '');
      if (local) stops = searchSpots(SPOTS_DB, local);
    }
    document.getElementById('route-title').textContent = query ? '全城搜索' :
      currentRouteId === 'all' ? '南京地标' : route.title.slice(route.title.indexOf(' ') + 1);
    document.getElementById('route-subtitle').textContent = query ?
      (stops.length ? '找到 ' + stops.length + ' 个结果' : '沙盘暂未收录该名称，可在百度地图继续查找') :
      currentRouteId === 'all' ? '共 ' + stops.length + ' 处地标，选择一处查看模型和机位' : route.subtitle;
    document.getElementById('route-tip').innerHTML = query || currentRouteId === 'all' ? '' : route.tip;
    list.replaceChildren();
    stops.forEach(({ id, view }, i) => {
      const spot = SPOTS_DB[id];
      const item = document.createElement('button');
      const detail = view === undefined ? (spot.district || spot.duration) + ' · ' + spot.badge :
        '直达机位 · ' + viewLabel(spot.subViews[view]);
      item.innerHTML = `<b>${i + 1}</b><span>${spot.name}<small>${detail}</small></span>`;
      item.onclick = () => onSelectSpot(id, view);
      list.append(item);
    });
    routePanelEl.scrollTop = 0;
  }

  search.addEventListener('input', renderStops);
  search.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Enter' && list.firstElementChild) {
      e.preventDefault();
      list.firstElementChild.click();
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      list.firstElementChild?.focus();
    }
  });
  list.addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (e.key === 'ArrowUp') (e.target.previousElementSibling || search).focus();
    else e.target.nextElementSibling?.focus();
  });

  for (const tab of tabs) {
    tab.onclick = () => {
      const id = tab.dataset.route;
      rebuild3DRouteSpline(id);
      if (id === 'night') ctx.applyEnvironmentMode('night');
      onOverview(id);
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
  }

  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.body.matches('.immersive-clean, .streets, .cruising') || document.getElementById('metro').open) return;
    setRoutePanelOpen(false);
    closeGuide();
  });

  lineToggle.onclick = () => {
    lineToggle.setAttribute('aria-pressed', lineToggle.getAttribute('aria-pressed') !== 'true');
    syncRoute();
  };

  const toggleBtn = document.getElementById('btn-toggle-route-panel');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isHidden = routePanelEl.classList.contains('panel-hidden-left');
      setRoutePanelOpen(isHidden);
      if (isHidden) search.focus();
    });
  }

  const hideBtn = document.getElementById('btn-hide-route-panel');
  if (hideBtn) hideBtn.addEventListener('click', () => setRoutePanelOpen(false));

  if (ctx && ctx.addUpdater) {
    ctx.addUpdater((dt, elapsed) => {
      if (!ctx.streets && routeCurveGroup.visible && activeRouteCurve && routePulseMeshes.length > 0) {
        routePulseMeshes.forEach(item => {
          const u = (item.offset + elapsed * 0.075) % 1.0;
          activeRouteCurve.getPointAt(u, item.mesh.position);
        });
      }
    });
  }

  return {
    setRoutePanelOpen,
    rebuild3DRouteSpline,
    setPhotographing(active) {
      photographing = active;
      syncRoute();
    },
    setViewingSpot(active) {
      viewingSpot = active;
      syncRoute();
    },
    resolveSpot(id) {
      if (!ROUTES_DB[currentRouteId].stops.includes(id)) rebuild3DRouteSpline('all');
    },
    getCurrentRouteId: () => currentRouteId
  };
}
