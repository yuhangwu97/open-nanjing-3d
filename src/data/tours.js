import { Vector3 } from 'three';
import { getPurpleMountainHeight } from '../core/constants.js';
import { east } from '../landmarks/tours/east.js';
import { gardens } from '../landmarks/tours/gardens.js';
import { north } from '../landmarks/tours/north.js';
import { south } from '../landmarks/tours/south.js';
import { researchPark } from '../landmarks/tours/research-park.js';
import { medicineValley } from '../landmarks/tours/medicine-valley.js';
import { xiangshanLake } from '../landmarks/tours/xiangshan-lake.js';
import { tourLayout } from './tour-layout.js';

export const tours = [...east, ...gardens, ...north, ...south, researchPark, medicineValley, xiangshanLake];
export const tourSpots = {};
for (const { id, name, district, icon, badge, aliases, tags, height, views, description, visit, tips } of tours) {
  const { x, z, scale, angle = 0 } = tourLayout[id];
  const base = id === 'zijin_observatory' ? getPurpleMountainHeight(x, z) : 0;
  const c = Math.cos(angle), s = Math.sin(angle);
  const project = ([u, y, v]) => [
    x + (c * u + s * v) * scale, base + y * scale, z + (c * v - s * u) * scale,
  ];
  const subViews = views.map(([label, eye, aim]) => ({ label, cam: project(eye), look: project(aim) }));
  tourSpots[id] = {
    id, name, district, icon, badge, aliases, tags, base, subViews, defaultCam: subViews[0],
    pinPos: new Vector3(x, base + height * scale + 4, z),
    routeNodePos: new Vector3(x, base + height * scale + 2, z),
    duration: '云游约 3 分钟', bestTime: visit ? '日间看建筑外观' : '日间观景',
    visit, ticket: '以景区公告为准',
    highlights: [description],
    tips: tips ?? `从「${views[0][0]}」看整体布局，再切换「${views[1][0]}」和「${views[2][0]}」查看细节。`,
  };
}
