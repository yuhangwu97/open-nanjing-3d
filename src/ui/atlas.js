// Line drawings on the route selector double as landmarks at small sizes.
const routes = {
  all: ['全城漫游', '#135a53', 'M1 34L14 21l6 5L35 9l21 25M2 40q16-5 26 0t26 0M13 16a6 6 0 1 1 10-6'],
  campus: ['金陵学府', '#704782', 'M2 16 28 5l26 11-26 11zM12 21v11q16 11 32 0V21M28 16l21 2v13m-2 6 2-6 2 6'],
  classic: ['钟山文博', '#925236', 'M4 39h48M9 35h38M13 31V19h30v12M23 31v-9h10v9M4 18Q20 17 28 6q8 11 24 12zM17 12h22M28 6V2'],
  garden: ['金陵园林', '#46633d', 'M4 39h48M9 38a19 19 0 1 1 38 0M15 38V25h26v13M10 25q11-2 18-11 7 9 18 11zM24 38V28h8v10'],
  north: ['山野江北', '#236379', 'M3 39q7-4 13 0t13 0t13 0t12 0M7 30h43l-6 6H12zM26 30V3L9 26h17m4-17 15 17H30z'],
  south: ['南郊山湖', '#316758', 'M3 33L17 9l9 13L36 6l17 27H3zM16 39h30M11 25l8-2 4 2M31 14l7 4 3-4'],
  modern: ['河西滨江', '#355e80', 'M2 34h52M10 39h32M17 35V7m22 28V7M2 32L17 10l11 22 11-22 15 22M17 19l6 13m16-13-6 13'],
  culture: ['古城寻迹', '#99532d', 'M28 2v6L16 14h24L28 8M21 14v5l-8 4h30l-8-4v-5M19 23v5L9 33h38l-10-5v-5M16 33v7h24v-7M7 40h42'],
  night: ['秦淮夜泊', '#46476f', 'M38 3a10 10 0 1 0 13 14Q37 18 38 3M4 29h47l-8 7H12zM13 29v-9h24v9M8 20l17-8 17 8zM5 41h46'],
  hub: ['空铁名山', '#456548', 'M2 35l13-15 12 12 11-13 15 16M3 40h49M6 6l12 6 20-7 4 2-12 7 9 3-4 2-13-2-6 4-3-1 2-5z']
};

export function buildAtlas(routesDB) {
  document.getElementById('btn-toggle-route-panel').setAttribute('aria-label', '搜索地标与行程');
  const dock = document.querySelector('#routes');
  for (const [id, [title, color, path]] of Object.entries(routes)) {
    const button = document.createElement('button');
    button.className = 'route-pill';
    button.dataset.route = id;
    button.style.setProperty('--ink', color);
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 56 44"><path d="${path}"/></svg>
      <span>${title}<small>${routesDB[id].stops.length} 站</small></span>`;
    dock.append(button);
  }

  const icons = {
    'btn-toggle-route-panel': 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
    'btn-sandbox-overview': 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M16 7l-2 7-6 3 2-7z',
    'btn-toggle-pins': 'M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    'btn-photo': 'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    'btn-immersive': 'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
    'btn-env-autumn': 'M3 21L16 8M6 18Q-1 6 21 3Q21 23 6 18Z',
    'btn-env-summer': 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    'btn-env-night': 'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z'
  };
  for (const [id, path] of Object.entries(icons)) {
    document.getElementById(id).insertAdjacentHTML('afterbegin',
      `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`);
  }
}
