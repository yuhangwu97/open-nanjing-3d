import { baiduSearch, placeName } from './baidu.js';
import { destinations } from '../data/destinations.js';

export function viewLabel(view) {
  return view.label.replace(/^\p{Extended_Pictographic}\uFE0F?\s+/u, '');
}

export function setupGuideDrawer(SPOTS_DB, onFlyTo, onExplore, onVisibility) {
  const guideDrawerEl = document.getElementById('guide-drawer');
  let currentSpot;
  let currentView = -1;
  let isGuideTextCollapsed = false;

  function setGuideDrawerOpen(open) {
    guideDrawerEl.classList.toggle('panel-hidden-right', !open);
    onVisibility(open);
    syncLink(open);
  }

  function syncLink(open) {
    const url = new URL(location.href);
    if (open) url.searchParams.set('spot', currentSpot);
    else url.searchParams.delete('spot');
    // Keep atlas cameras separate from the street-level site/view parameters.
    if (open && currentView >= 0) url.searchParams.set('camera', currentView + 1);
    else url.searchParams.delete('camera');
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function showSpotGuide(spotId, customViewIdx = -1) {
    const spot = SPOTS_DB[spotId];
    if (!spot) return;

    currentSpot = spotId;
    currentView = Number.isInteger(customViewIdx) && spot.subViews[customViewIdx] ? customViewIdx : -1;
    setGuideDrawerOpen(true);
    guideDrawerEl.scrollTop = 0;
    const place = destinations.find((p) => (p.guide || p.id) === spotId);
    const street = document.getElementById('guide-street');
    const walk = document.getElementById('guide-walk');
    document.getElementById('guide-cruise').hidden = spotId !== 'fuzimiao';
    const map = document.getElementById('guide-baidu');
    map.href = baiduSearch(placeName(spot));
    map.title = '在百度地图中查找' + placeName(spot);
    street.hidden = !place;
    walk.hidden = !place?.walk;
    street.onclick = () => onExplore(place, false);
    walk.onclick = () => onExplore(place, true);

    const nameEl = document.getElementById('guide-name');
    const durEl = document.getElementById('guide-duration');
    const ticketEl = document.getElementById('guide-ticket');
    const timeEl = document.getElementById('guide-besttime');
    const tipsEl = document.getElementById('guide-tips');
    const hlBox = document.getElementById('guide-highlights');
    const walkBox = document.getElementById('mausoleum-walk-box');

    if (nameEl) {
      nameEl.textContent = spot.school || spot.name;
      if (spot.school) {
        const caption = document.createElement('small');
        caption.textContent = spot.campus + '校区 · ' + spot.landmark;
        nameEl.append(caption);
      } else if (spot.district && spot.badge) {
        const caption = document.createElement('small');
        caption.textContent = spot.district + ' · ' + spot.badge;
        nameEl.append(caption);
      }
    }
    if (durEl) durEl.textContent = spot.duration;
    document.getElementById('guide-ticket-label').textContent = spot.visit ? '参观提示' : '门票参考';
    if (ticketEl) ticketEl.textContent = spot.visit || spot.ticket;
    if (timeEl) timeEl.textContent = spot.bestTime;
    if (tipsEl) tipsEl.innerHTML = spot.tips;

    if (hlBox) {
      hlBox.innerHTML = spot.highlights.map(h => `<li>${h}</li>`).join('');
    }

    if (walkBox) {
      walkBox.style.display = (spotId === 'zhongshan') ? 'flex' : 'none';
    }

    const camBtnsBox = document.getElementById('guide-camera-btns');
    if (camBtnsBox) {
      camBtnsBox.innerHTML = '';
      spot.subViews.forEach((sv, idx) => {
        const b = document.createElement('button');
        b.className = 'subview-btn';
        b.setAttribute('aria-pressed', idx === currentView);
        b.textContent = viewLabel(sv);
        b.addEventListener('click', () => {
          currentView = idx;
          for (const button of camBtnsBox.children) button.setAttribute('aria-pressed', button === b);
          syncLink(true);
          if (onFlyTo) onFlyTo(sv.cam, sv.look);
        });
        camBtnsBox.appendChild(b);
      });
    }

    const targetView = spot.subViews[currentView] || spot.defaultCam;
    if (onFlyTo) onFlyTo(targetView.cam, targetView.look);
  }

  const closeBtn = document.getElementById('btn-close-guide');
  if (closeBtn) closeBtn.addEventListener('click', () => setGuideDrawerOpen(false));

  const toggleTextBtn = document.getElementById('btn-toggle-guide-text');
  const collapsibleBody = document.getElementById('guide-collapsible-body');
  if (toggleTextBtn && collapsibleBody) {
    toggleTextBtn.addEventListener('click', () => {
      isGuideTextCollapsed = !isGuideTextCollapsed;
      collapsibleBody.classList.toggle('hidden', isGuideTextCollapsed);
      toggleTextBtn.textContent = isGuideTextCollapsed ? '展开详情' : '精简';
    });
  }

  return {
    setGuideDrawerOpen,
    showSpotGuide
  };
}
