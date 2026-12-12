const views = [
  ['长江大桥', [-340, 103, -191], [-125, 18, -318]],
  ['河西双塔', [-402, 95, 286], [-185, 30, 110]],
  ['紫峰天际线', [5, 102, 244], [238, 49, 75]],
  ['钟山远眺', [410, 146, 288], [514, 38, -108]],
];

export function setupPostcards(ctx, flyTo, setImmersive, routes) {
  const button = document.getElementById('btn-photo');
  const strip = document.getElementById('photo-strip');
  const title = document.getElementById('photo-name');
  const save = document.getElementById('photo-save');
  let index = 0;
  let previous;
  function show(step) {
    index = (index + step + views.length) % views.length;
    const [name, position, target] = views[index];
    title.textContent = name;
    const distance = Math.min(1.55, Math.max(1, 1 / ctx.camera.aspect));
    flyTo(
      position.map((v, i) => target[i] + (v - target[i]) * distance),
      target,
    );
  }
  button.onclick = () => {
    previous = [ctx.camera.position.toArray(), ctx.controls.target.toArray()];
    routes.setPhotographing(true);
    strip.classList.remove('hidden');
    setImmersive(true);
    show(0);
    save.focus({ preventScroll: true });
  };
  document.getElementById('photo-prev').onclick = () => show(-1);
  document.getElementById('photo-next').onclick = () => show(1);
  save.onclick = () => {
    const { renderer, scene, camera } = ctx;
    const name = title.textContent;
    // Read in the same task as render. Keep preserveDrawingBuffer off during navigation.
    renderer.render(scene, camera);
    renderer.domElement.toBlob((blob) => {
      if (!blob) {
        save.textContent = '保存失败，重试';
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = '金陵漫游-' + name + '.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      save.textContent = '保存图片';
    });
  };
  return () => {
    if (!previous) return;
    strip.classList.add('hidden');
    routes.setPhotographing(false);
    flyTo(...previous);
    previous = undefined;
    button.focus({ preventScroll: true });
  };
}
