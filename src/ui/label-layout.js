// Place text in screen space. The leader always ends on the original projection.
export function labelLayout(width, height, top, bottom, boxes = []) {
  return (x, y, w, h, leader = true) => {
    if (x < 0 || x > width || y < 0 || y > height || w > width - 12) return;
    const cx = Math.max(6 + w / 2, Math.min(width - 6 - w / 2, x));
    const step = h + 7;
    const choices = leader
      ? [
          [cx, y - 14 - h / 2],
          [cx - w / 2 - 12, y - h / 2 - 8],
          [cx + w / 2 + 12, y - h / 2 - 8],
          [cx, y + 14 + h / 2],
          [cx, y - 14 - h / 2 - step],
          [cx - w / 2 - 12, y + h / 2 + 8],
          [cx + w / 2 + 12, y + h / 2 + 8],
        ]
      : [[x, y]];
    for (const [mx, my] of choices) {
      const left = mx - w / 2,
        right = mx + w / 2,
        start = my - h / 2,
        end = my + h / 2;
      if (left < 5 || right > width - 5 || start < top || end > height - bottom) continue;
      if (
        boxes.some(
          (b) => right + 5 > b.left && left - 5 < b.right && end + 5 > b.top && start - 5 < b.bottom,
        )
      )
        continue;
      boxes.push({ left, right, top: start, bottom: end });
      return { mx, my };
    }
  };
}

export function positionLabel(node, position, x, y) {
  const hide = !position;
  if (node.hidden !== hide) node.hidden = hide;
  if (hide) return;
  const { mx, my } = position;
  node.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
  const line = node.firstElementChild;
  if (!line) return;
  line.style.width = Math.hypot(x - mx, y - my) + 'px';
  line.style.transform = 'rotate(' + Math.atan2(y - my, x - mx) + 'rad)';
}
