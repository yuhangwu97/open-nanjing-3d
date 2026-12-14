import { carvedDragons, gateStonework } from './city/qinhuai-bank.js';
import { grey } from './city/streetscape.js';
import { doubleRoof } from './zhongshan/architecture.js';
import { craft } from './craft.js';
import { dragonWall, plaque } from './details.js';
import { addRiverLife } from './qinhuai.js';
import * as THREE from 'three';
import { mats } from '../core/materials.js';
import { createChineseRoof, createBalustradeSegment, createWutongTree } from '../core/geo-builder.js';
import { createMingXiaolingPlaqueTexture } from '../core/textures.js';

export default {
  id: 'fuzimiao',
  name: '夫子庙 · 十里秦淮 & 天下文枢',
  build(scene, ctx) {
      const group = new THREE.Group();
      const FX = 145, FZ = 195;

      // 10.1 蜿蜒流淌的【外秦淮河与十里内秦淮水系】（串联东侧夫子庙泮池与西侧中华门外秦淮护城河长干桥）
      const qinhuaiCurvePts = [
        new THREE.Vector3(265, 0.1, 228),
        new THREE.Vector3(223, 0.1, 203),
        new THREE.Vector3(205, 0.1, 201),
        new THREE.Vector3(FX,  0.1, FZ + 6),
        new THREE.Vector3(82,  0.1, 212),
        new THREE.Vector3(32,  0.1, 232),
        new THREE.Vector3(-10, 0.1, 238),
        new THREE.Vector3(-75, 0.1, 218),
        new THREE.Vector3(-145, 0.1, 145)
      ];
      const qinhuaiCurve = new THREE.CatmullRomCurve3(qinhuaiCurvePts);
      const streamTube = new THREE.Mesh(
        new THREE.TubeGeometry(qinhuaiCurve, 96, 6.5, 8, false),
        mats.qinhuaiWater
      );
      streamTube.scale.set(1, 0.021, 1);
      streamTube.position.y = 0.05;
      group.add(streamTube);

      // 夫子庙泮池与核心河段加宽水面（避免与 streamTube 发生 Z-fighting）
      const riverWater = new THREE.Mesh(new THREE.BoxGeometry(126, 0.5, 22), mats.qinhuaiWater);
      riverWater.position.set(FX, -0.02, FZ + 6);
      riverWater.receiveShadow = true;
      group.add(riverWater);

      // 夫子庙核心标志：【半月形泮池石栏】与游船画舫码头
      const panchiArc = new THREE.Mesh(
        new THREE.TorusGeometry(16, 0.65, 8, 28, Math.PI),
        mats.whiteMarble
      );
      panchiArc.rotation.x = Math.PI / 2;
      panchiArc.scale.set(1.3, 0.15, 0.48);
      panchiArc.position.set(FX, 1.2, FZ - 4.8);
      group.add(panchiArc);

      // 南北两岸青石驳岸与白玉雕花护栏
      [-5.5, 17.5].forEach(zOffset => {
        const bank = new THREE.Mesh(new THREE.BoxGeometry(126, 1.4, 2.2), mats.mingStoneBase);
        bank.position.set(FX, 0.5, FZ + zOffset);
        group.add(bank);
        group.add(createBalustradeSegment(FX - 56, 1.0, FZ + zOffset, FX + 56, 1.0, FZ + zOffset, 20));
      });

      // 10.2 南岸标志性【110米夫子庙双龙戏珠大照壁】与西侧【乌衣巷】门坊
      const screenWall = new THREE.Group();
      const vermilion = mats.vermilionRed.clone();
      vermilion.emissive.setHex(0x851812);
      ctx.addUpdater(() => { vermilion.emissiveIntensity = 0.04 + (ctx.night || 0) * 0.74; });
      const wallBody = new THREE.Mesh(new THREE.BoxGeometry(48, 7.8, 1.6), vermilion);
      wallBody.position.y = 3.9;
      wallBody.castShadow = true;
      const wallRoof = createChineseRoof(51, 3.8, 1.9, mats.darkGreyTile, true);
      wallRoof.position.y = 7.8;
      const firePearl = new THREE.Mesh(new THREE.SphereGeometry(1.25, 12, 12), mats.goldTrim);
      firePearl.position.set(0, 4.1, -0.95);
      screenWall.add(wallBody, wallRoof, firePearl);

      screenWall.name = 'dragon-screen';
      dragonWall(screenWall);
      carvedDragons(screenWall);
      screenWall.position.set(FX, 0.8, FZ + 18.8);
      group.add(screenWall);

      const wuyiAlley = new THREE.Group();
      wuyiAlley.position.set(FX - 34, 0.8, FZ + 21);
      const wyGate = new THREE.Mesh(new THREE.BoxGeometry(7.5, 5.2, 2.2), mats.whiteMarble);
      wyGate.position.y = 2.6;
      const wyArch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.4, 2.5), mats.darkDoor);
      wyArch.position.y = 1.7;
      const wyRoof = createChineseRoof(9.2, 3.8, 1.8, mats.darkGreyTile, false);
      wyRoof.position.y = 5.2;
      wuyiAlley.add(wyGate, wyArch, wyRoof);
      group.add(wuyiAlley);

      // 10.3 南岸东侧【魁光阁 / 聚星亭】八角飞檐三重阁楼
      const kuiguang = new THREE.Group();
      for (let lv = 0; lv < 3; lv++) {
        const r = 4.2 - lv * 0.8;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 3.2, 8), vermilion);
        body.position.y = 1.6 + lv * 3.2;
        const roof = createChineseRoof(r * 2.5, r * 2.5, 1.5, mats.goldTrim, lv === 2);
        roof.position.y = 3.2 + lv * 3.2;
        const gallery = new THREE.Mesh(
          new THREE.CylinderGeometry(r+.04,r+.04,1.66,8),
          mats.ancientLatticeMat
        );
        gallery.position.y=body.position.y+.08;
        kuiguang.add(body, gallery, roof);
      }
      kuiguang.position.set(FX + 32, 0.8, FZ + 20);
      group.add(kuiguang);

      // -------------------------------------------------------------------------
      // 10.5 新增恢弘的 66 米宽【夫子庙天下文枢礼仪大广场】（位于天下文枢牌坊 Z=FZ-6.5 与六柱棂星门 Z=FZ-28.5 之间）
      // 包含：双色花岗岩与白玉御道铺装、正中高大汉白玉基座孔子行教青铜巨像、三足青铜大香炉、守门双石狮、左右对称“道冠古今”与“德配天地”牌坊及宫灯银杏阵列
      // -------------------------------------------------------------------------
      const wenshuPlaza = new THREE.Group();


      // 1) 66米宽双色花岗岩礼仪广场主铺装 + 边缘白玉石栏 + 中央汉白玉御道
      const outerGranite = new THREE.Mesh(new THREE.BoxGeometry(66, 0.85, 22), mats.memorialGreyConcrete);
      outerGranite.position.y = 0.425;
      outerGranite.receiveShadow = true;
      const innerLightGranite = new THREE.Mesh(new THREE.BoxGeometry(58, 0.90, 18.5), mats.platformInlay);
      innerLightGranite.position.y = 0.45;
      innerLightGranite.receiveShadow = true;
      const imperialJadeWay = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.96, 21.5), mats.whiteMarble);
      imperialJadeWay.position.y = 0.48;
      imperialJadeWay.receiveShadow = true;
      const goldInlayBorder = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.94, 21.6), mats.goldTrim);
      goldInlayBorder.position.y = 0.47;
      wenshuPlaza.add(outerGranite, innerLightGranite, goldInlayBorder, imperialJadeWay);

      // 2) 广场正中央：高大三层汉白玉须弥座 + 4.8米高【孔子行教青铜巨像】
      const confuciusMon = new THREE.Group();
      confuciusMon.position.set(0, 0.95, 0);
      const ped1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.8, 6.8), mats.whiteMarble);
      ped1.position.y = 0.4;
      const ped2 = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.2, 5.0), mats.whiteMarble);
      ped2.position.y = 1.4;
      const ped3 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 3.6), mats.whiteMarble);
      ped3.position.y = 2.9;
      const statueRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 4.2, 12), mats.bronze);
      statueRobe.position.y = 5.8;
      statueRobe.castShadow = true;
      const statueSleeves = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.3, 1.1), mats.bronze);
      statueSleeves.position.set(0, 6.2, 0.35);
      const statueHead = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 12), mats.bronze);
      statueHead.position.y = 8.35;
      const statueCrown = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.85), mats.bronze);
      statueCrown.position.y = 8.95;
      confuciusMon.add(ped1, ped2, ped3, statueRobe, statueSleeves, statueHead, statueCrown);
      confuciusMon.name='confucius';
      wenshuPlaza.add(confuciusMon);

      // 3) 三足青铜大香炉（位于孔子巨像南侧御道中央）与守门双石狮
      const tripodBurner = new THREE.Group();
      tripodBurner.position.set(0, 0.95, 6.2);
      const burnerBelly = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.15, 1.75, 14), mats.bronze);
      burnerBelly.position.y = 1.45;
      const burnerRim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.18, 8, 20), mats.goldTrim);
      burnerRim.rotation.x = Math.PI / 2;
      burnerRim.position.y = 2.35;
      [-0.9, 0, 0.9].forEach((angOff, lIdx) => {
        const ang = (lIdx / 3) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 1.1, 8), mats.bronze);
        leg.position.set(Math.cos(ang) * 0.95, 0.55, Math.sin(ang) * 0.95);
        tripodBurner.add(leg);
      });
      tripodBurner.add(burnerBelly, burnerRim);
      tripodBurner.name='burner';
      wenshuPlaza.add(tripodBurner);

      // 御道南北两端守门汉白玉双石狮
      [[-4.8, 9.2], [4.8, 9.2], [-4.8, -9.2], [4.8, -9.2]].forEach(([lx, lz]) => {
        const lionGroup = new THREE.Group();
        lionGroup.position.set(lx, 0.95, lz);
        const lPed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.8), mats.whiteMarble);
        lPed.position.y = 0.45;
        const lBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 1.3), mats.whiteMarble);
        lBody.position.y = 1.65;
        const lHead = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 10), mats.whiteMarble);
        lHead.position.set(0, 2.55, 0.2);
        lionGroup.add(lPed, lBody, lHead);
        wenshuPlaza.add(lionGroup);
      });

      // 4) 左右对称“道冠古今”（东）与“德配天地”（西）四柱三间牌坊
      [
        { x: -31.5, title: '德配天地' },
        { x: 31.5,  title: '道冠古今' }
      ].forEach(pfCfg => {
        const sidePailou = new THREE.Group();
        sidePailou.position.set(pfCfg.x, 0.9, 0);
        sidePailou.rotation.y = Math.PI / 2;
        [-5.2, -1.8, 1.8, 5.2].forEach(px => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.68, 7.2, 0.68), mats.vermilionRed);
          col.position.set(px, 3.6, 0);
          const ped = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), mats.whiteMarble);
          ped.position.set(px, 0.45, 0);
          sidePailou.add(col, ped);
        });
        const topRoof = createChineseRoof(12.6, 2.6, 1.75, mats.goldTrim, true);
        topRoof.position.y = 6.6;
        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(3.2, 1.15),
          new THREE.MeshBasicMaterial({ map: createMingXiaolingPlaqueTexture(pfCfg.title) })
        );
        plaque.position.set(0, 5.6, 0.55);
        sidePailou.add(topRoof, plaque);
        wenshuPlaza.add(sidePailou);
      });

      // 5) 礼仪广场两侧古典宫灯阵列与百年金黄银杏树阵
      [-23, -15, 15, 23].forEach((gx, gIdx) => {
        [-6.5, 6.5].forEach((gz, zIdx) => {
          // 黄金银杏树
          const ginkgo = createWutongTree(0.92, gIdx * 3 + zIdx);
          ginkgo.position.set(gx, 0.9, gz);
          wenshuPlaza.add(ginkgo);

          // 古典朱红描金华表宫灯
          const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.6, 8), mats.vermilionRed);
          lampPost.position.set(gx * 0.72, 3.2, gz * 0.85);
          const lampCrown = new THREE.Mesh(new THREE.SphereGeometry(0.47, 10, 7), mats.redLantern);
          lampCrown.scale.y=1.34;
          lampCrown.position.set(gx * 0.72, 5.6, gz * 0.85);
          wenshuPlaza.add(lampPost, lampCrown);
        });
      });

      // Keep the courtyard together so street view can reuse it without
      // importing the illustrated river or the moving cruise boats.
      const courtyard = new THREE.Group();
      courtyard.name = 'street-model';
      courtyard.position.set(FX, 0, FZ - 6.5);
      group.add(courtyard);
      wenshuPlaza.position.set(0, 0, -11);
      courtyard.add(wenshuPlaza);

      // 10.6 北岸中轴线：【天下文枢牌坊 (Z=FZ-6.5)】 → 【66米天下文枢大广场】 → 六柱三门石坊【棂星门 (Z=FZ-28.5)】 → 【大成殿 (Z=FZ-42)】
      const archPailou = new THREE.Group();
      [-5.8, -2.1, 2.1, 5.8].forEach(px => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.57, Math.abs(px)>5 ? 6.52 : 7.8, 0.57), vermilion);
        p.position.set(px, Math.abs(px)>5 ? 3.26 : 3.9, 0);
        archPailou.add(p);
      });
      const pTop = createChineseRoof(6.8, 3.25, 1.7, mats.darkGreyTile, true);
      pTop.position.y = 7.55;
      const wenshuPlaque = new THREE.Mesh(
        new THREE.PlaneGeometry(4.06, 1.54),
        new THREE.MeshBasicMaterial({ map: createMingXiaolingPlaqueTexture('天下文枢','#143859','#ffe3a0') })
      );
      wenshuPlaque.position.set(0, 6.26, 0.74);
      archPailou.add(pTop, wenshuPlaque);
      for (const x of [-5.8, -2.1, 2.1, 5.8]) {
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 1.15), mats.whiteMarble);
        base.position.set(x, 0.4, 0);
        archPailou.add(base);
        for (const y of [1, 4.8, Math.abs(x)>5 ? 5.9 : 6.8]) {
          const band = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.17, 0.87), mats.goldTrim);
          band.position.set(x, y, 0);
          archPailou.add(band);
        }
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.48, 0.9), mats.vermilionRed);
      lintel.position.y = 5.25;
      archPailou.add(lintel);
      for (const x of [-4, 4]) {
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.39, 12, 8), mats.vermilionRed);
        lantern.position.set(x, 4.43, 0.1);
        lantern.scale.y = 1.35;
        const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 0.45, 8), mats.goldTrim);
        tassel.position.set(x, 3.75, 0.1);
        archPailou.add(lantern, tassel);
      }
      archPailou.position.set(0, 0.8, 0);
      for(const s of [-1,1]){
        const wing=createChineseRoof(4.82,2.83,1.35,mats.darkGreyTile,true);
        wing.position.set(s*4.29,6.24,0);
        archPailou.add(wing);
      }
      craft(archPailou, ({ block }) => {
        for (const [x, y, w] of [
          [0, 7.46, 5.82],
          [-4.26, 6.22, 4.39],
          [4.26, 6.22, 4.39],
        ]) {
          block(x, y - 0.33, 0, w, 0.58, 1.12, 0x204e50);
          block(x, y - 0.13, 0, w + 0.24, 0.14, 1.22, 0xd2a24b);
          for (let i = -3; i <= 3; i++) {
            block(x + (i * w) / 7, y - 0.43, 0.36, 0.22, 0.7, 0.88, 0x963320);
            block(x + (i * w) / 7, y - 0.16, 0.48, 0.47, 0.16, 1.04, 0x33817d);
          }
        }
      });
      courtyard.add(archPailou);

      // 棂星门六柱冲天石坊 (Z = FZ - 28.5)
      const lingxingGate = new THREE.Group();
      [-8.0, -4.8, -1.6, 1.6, 4.8, 8.0].forEach(lx => {
        const stoneCol = new THREE.Mesh(new THREE.BoxGeometry(0.68, 6.6, 0.68), mats.whiteMarble);
        stoneCol.position.set(lx, 3.3, 0);
        lingxingGate.add(stoneCol);
      });
      const lxBeam = new THREE.Mesh(new THREE.BoxGeometry(17.2, 1.25, 0.85), mats.vermilionRed);
      lxBeam.position.y = 4.4;
      lingxingGate.add(lxBeam);
      gateStonework(lingxingGate);
      lingxingGate.add(plaque('棂星门', 2.65, 1, 0, 4.4, 0.46));
      lingxingGate.position.set(0, 0.8, -22);
      courtyard.add(lingxingGate);

      // 孔庙核心：【大成殿】与东西庑廊 (Z = FZ - 42)
      const dacheng = new THREE.Group();
      const dcTerrace = new THREE.Mesh(new THREE.BoxGeometry(30, 2.2, 20), mats.whiteMarble);
      dcTerrace.position.y = 1.1;
      const dcBody = new THREE.Mesh(new THREE.BoxGeometry(23, 8.2, 14.5), mats.ancientLatticeMat);
      dcBody.position.y = 6.1;
      dcBody.castShadow = true;
      const dcWin = new THREE.Mesh(new THREE.BoxGeometry(19.5, 4.2, 14.8), mats.ancientLatticeMat);
      dcWin.position.y = 5.6;
      dacheng.name = 'great-hall';
      dacheng.add(dcTerrace, dcBody, dcWin);
      doubleRoof(dacheng, 29.8, 20.5, 10.17, 6.63, grey);
      dacheng.add(plaque('大成殿', 4, 1.36, 0, 8.7, 8.15));
      dacheng.position.set(0, 0, -35.5);
      craft(dacheng, ({ bays }) => bays(0, 2.04, 7.52, 22.66, 7.89, 7));
      courtyard.add(dacheng);

      // 10.7 东侧【江南贡院 · 明远楼】与科举博物馆号舍群
      const mingyuan = new THREE.Group();
      const myBase = new THREE.Mesh(new THREE.BoxGeometry(11, 4.8, 11), mats.mingBrick);
      myBase.position.y = 2.4;
      const myArch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 11.4), mats.darkDoor);
      myArch.position.y = 1.7;
      const myFloor1 = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.2, 8.5), mats.ancientLatticeMat);
      myFloor1.position.y = 6.8;
      const myRoof1 = createChineseRoof(11.8, 11.8, 2.0, mats.darkGreyTile, false);
      myRoof1.position.y = 8.8;
      const myFloor2 = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.8, 6.5), mats.ancientLatticeMat);
      myFloor2.position.y = 11.4;
      const myRoof2 = createChineseRoof(9.8, 9.8, 2.8, mats.goldTrim, true);
      myRoof2.position.y = 13.4;
      mingyuan.add(myBase, myArch, myFloor1, myRoof1, myFloor2, myRoof2);
      mingyuan.position.set(FX + 42, 0, FZ - 22);
      group.add(mingyuan);

      addRiverLife(group,ctx,plaque);
      scene.add(group);
      return group;
  }
};
