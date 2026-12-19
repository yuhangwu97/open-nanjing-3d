import { tourSpots } from '../data/tours.js';
import { campusSpots } from '../data/campuses.js';

const views = [
  ['长江大桥', [-340, 103, -191], [-125, 18, -318]],
  ['河西双塔', [-402, 95, 286], [-185, 30, 110]],
  ['紫峰天际线', [-100, 96, 62], [32, 66, -146]],
  ['鸡鸣寺塔', [76, 31, -76], [102, 20, -138]],
  ['秦淮双龙', [145, 19, 158], [145, 5, 214]],
  ['天下文枢', [123, 19, 211], [145, 5, 181]],
  ['博爱坊', [514, 8, 32], [525, 5, 7]],
  ['天下为公', [525, 7.5, 4], [525, 7, -27]],
  ['南京博物院', [267, 21, 132], [280, 9, 73]],
  ['中华门瓮城', [-38, 35, 275], [-10, 9, 216]],
  ['玄武湖畔', [291, 62, -85], [201, 8, -165]],
  ['总统府门楼', [139, 7, 31], [147, 5.7, 4]],
  ['大报恩寺塔', [98, 39, 314], [43, 21, 265]],
  ['狮子山阅江楼', [-85, 24, -175], [-53, 16, -228]],
  ['钟山远眺', [410, 146, 288], [514, 38, -108]],
  ...Object.values(tourSpots).map(({ name, defaultCam }) =>
    [name, defaultCam.cam, defaultCam.look]),
  ...Object.values(campusSpots).map(({ landmark, defaultCam }) =>
    [landmark, defaultCam.cam, defaultCam.look]),
];

export function setupPostcards(ctx, flyTo, setImmersive, routes) {
  const button = document.getElementById('btn-photo');
  const strip = document.getElementById('photo-strip');
  const title = document.getElementById('photo-name');
  const save = document.getElementById('photo-save');
  views.forEach(([name], i) => title.add(new Option(name, i)));
  title.onchange = () => {
    index = Number(title.value);
    show(0);
  };
  let index = 0;
  let previous;
  function show(step) {
    index = (index + step + views.length) % views.length;
    const [name, position, target] = views[index];
    title.value = String(index);
    const distance = Math.min(1.55, Math.max(1, 1 / ctx.camera.aspect));
    flyTo(
      position.map((v, i) => target[i] + (v - target[i]) * distance),
      target,
    );
  }
  button.onclick = () => {
    const id = new URLSearchParams(location.search).get('spot');
    const caption = campusSpots[id]?.landmark || tourSpots[id]?.name;
    if (caption) index = views.findIndex(([name]) => name === caption);
    previous = [ctx.camera.position.toArray(), ctx.controls.target.toArray()];
    routes.setPhotographing(true);
    strip.classList.remove('hidden');
    setImmersive(true);
    show(0);
    save.focus({ preventScroll: true });
  };
  document.getElementById('photo-prev').onclick = () => show(-1);
  document.getElementById('photo-next').onclick = () => show(1);
  save.onclick = () => saveFrame(ctx, views[index][0], save);
  return () => {
    if (!previous) return;
    strip.classList.add('hidden');
    routes.setPhotographing(false);
    flyTo(...previous);
    previous = undefined;
    button.focus({ preventScroll: true });
  };
}

export function saveFrame(ctx, name, save) {
  const { renderer, scene, camera } = ctx;
  const label = save.textContent;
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
    save.textContent = label;
  });
}
