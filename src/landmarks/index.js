// 南京全域地标 3D 模块注册中心 (Landmark Registry)
// 社区贡献新地标规范：
// 1. 在 src/landmarks/ 目录下新建 your-landmark.js
// 2. 导出包含 id, name, build(scene, ctx) 的默认对象
// 3. 在本文件中 import 并加入 landmarks 列表

import { tourModel } from './tours/detail.js';
import { tours } from '../data/tours.js';
import { tourLayout } from '../data/tour-layout.js';
import bridge from './bridge.js';
import fifthbridge from './fifth-bridge.js';
import yuzui from './yuzui.js';
import qixiashan from './qixiashan.js';
import aoti from './aoti.js';
import qingao from './qingao.js';
import memorial from './memorial.js';
import zhongshan from './zhongshan.js';
import meiling from './meiling.js';
import mingxiaoling from './mingxiaoling.js';
import nanbo from './nanbo.js';
import fuzimiao from './fuzimiao.js';
import xuanwu from './xuanwu.js';
import jiming from './jiming.js';
import niushoushan from './niushoushan.js';
import zifeng from './zifeng.js';
import nanzhan from './nanzhan.js';
import qingao_arena from './qingao-arena.js';
import citywall from './citywall.js';
import laoshan from './laoshan.js';
import fangshan from './fangshan.js';
import lukou_airport from './lukou-airport.js';

import { createMemorialAxis } from './yuhuatai.js';
import { createPresidential } from './presidential.js';
import { createBaoen } from './baoen.js';
import { createYuejiang } from './yuejiang.js';
import { lionHill } from './lion-hill.js';
import { campuses } from '../data/campuses.js';
import { campusLayout } from '../data/campus-layout.js';
import { campusModel } from './campuses/overview.js';

// The same model is scaled for the illustrated atlas and cloned at metre scale on the street map.
function site(id, name, create, scale, angle = 0) {
  return {
    id, name,
    build(scene, ctx) {
      const { x, z } = ctx.SPOTS_DB[id].routeNodePos;
      const model = create(ctx);
      model.scale.setScalar(scale);
      model.rotation.y += angle;
      model.position.set(x, ctx.SPOTS_DB[id].base ?? 0, z);
      scene.add(model);
      return model;
    },
  };
}

export const landmarks = [
  ...campuses.map(({ id, school, create }) =>
    site(id, school, () => campusModel(id, create), campusLayout[id].scale)),
  site('yuhuatai', '雨花台风景区', createMemorialAxis, 0.42),
  site('presidential_palace', '总统府', createPresidential, 0.65),
  site('baoen_temple', '大报恩寺', createBaoen, 0.45),
  site('yuejiang_tower', '阅江楼', () => lionHill(createYuejiang()), 0.51),
  bridge,
  fifthbridge,
  yuzui,
  qixiashan,
  aoti,
  qingao,
  memorial,
  zhongshan,
  meiling,
  mingxiaoling,
  nanbo,
  fuzimiao,
  xuanwu,
  jiming,
  niushoushan,
  zifeng,
  nanzhan,
  qingao_arena,
  citywall,
  laoshan,
  fangshan,
  lukou_airport,
  ...tours.map(({ id, name, create }) => {
    const { scale, angle } = tourLayout[id];
    return site(id, name, ctx => tourModel(create, scale, ctx), scale, angle);
  }),
];

export function loadAllLandmarks(scene, ctx) {
  const loaded = {};
  landmarks.forEach(lm => {
    try {
      loaded[lm.id] = lm.build(scene, ctx);
    } catch (err) {
      console.error(`[OpenNanjing3D] 景点构建失败: ${lm.name} (${lm.id})`, err);
    }
  });
  return loaded;
}
