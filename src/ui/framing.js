// Keep the orbit pivot inside the uncovered part of the viewport. Using an
// off-axis projection preserves camera positions and orbit/return behaviour.
export function setupFraming(camera) {
  const guide = document.getElementById('guide-drawer');
  function reframe() {
    const w = innerWidth,
      h = innerHeight;
    const rect = guide.getBoundingClientRect();
    if (!rect.width) {
      camera.clearViewOffset();
      return;
    }
    let x, y, width, height;
    if (h <= 550) {
      width = w - rect.right - 20;
      height = h - 100;
      x = rect.right + width / 2;
      y = h - height / 2;
    } else if (w <= 700) {
      width = w - 24;
      height = rect.top - 145;
      x = w / 2;
      y = rect.top - height / 2;
    } else {
      width = rect.left - 24;
      height = h - 210;
      x = rect.left - width / 2;
      y = h / 2;
    }
    const scale = Math.max(0.24, Math.min(1, width / (h * 1.22), height / (h * 0.9)));
    camera.setViewOffset(w * scale, h * scale, (w * scale) / 2 - x, (h * scale) / 2 - y, w, h);
  }
  new ResizeObserver(reframe).observe(guide);
  window.addEventListener('resize', reframe);
}
