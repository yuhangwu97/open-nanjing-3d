import * as THREE from 'three';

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
        groundRing.position.set(np.x, 1.2, np.z);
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
    ctx.updatePinRouteBadges(stops);
  }

  function renderStops() {
    const query = search.value.trim().toLowerCase();
    const route = ROUTES_DB[currentRouteId];
    const stops = query ? Object.values(SPOTS_DB).filter(spot =>
      [spot.name, spot.badge, ...spot.tags].join(' ').toLowerCase().includes(query)
    ).sort((a, b) => Number(b.name.includes(query)) - Number(a.name.includes(query)))
      .map(spot => spot.id) : route.stops;
    document.getElementById('route-title').textContent = query ? '全城搜索' :
      currentRouteId === 'all' ? '南京地标' : route.title.slice(route.title.indexOf(' ') + 1);
    document.getElementById('route-subtitle').textContent = query ?
      (stops.length ? '找到 ' + stops.length + ' 个地标' : '没找到，试试「长江」或「中山陵」') :
      '选择地标，飞往现场查看机位与攻略';
    document.getElementById('route-tip').innerHTML = query || currentRouteId === 'all' ? '' : route.tip;
    list.replaceChildren();
    stops.forEach((id, i) => {
      const spot = SPOTS_DB[id];
      const item = document.createElement('button');
      item.innerHTML = `<b>${i + 1}</b><span>${spot.name}<small>${spot.duration} · ${spot.badge}</small></span>`;
      item.onclick = () => onSelectSpot(id);
      list.append(item);
    });
    routePanelEl.scrollTop = 0;
  }

  search.addEventListener('input', renderStops);
  search.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) list.firstElementChild?.click();

  });

  for (const tab of tabs) {
    tab.onclick = () => {
      const id = tab.dataset.route;
      rebuild3DRouteSpline(id);
      if (id === 'night') ctx.applyEnvironmentMode('night');
      onOverview();
      setRoutePanelOpen(true);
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
      if (routeCurveGroup.visible && activeRouteCurve && routePulseMeshes.length > 0) {
        routePulseMeshes.forEach(item => {
          const u = (item.offset + elapsed * 0.075) % 1.0;
          const pt = activeRouteCurve.getPointAt(u);
          item.mesh.position.copy(pt);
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
