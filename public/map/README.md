# 南京主城与周边矢量数据

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · Data from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)

[nanjing.json](./nanjing.json)、[jiangbei.json](./jiangbei.json)、[south.json](./south.json)、[景点与分区坐标](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/destinations.js)、[两岸地标坐标](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/banks.js)、[地铁站点数据](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/metro.js) 和 [places.js 中的地理数据](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/places.js) 按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。仓库中程序代码的 MIT 许可不替代数据许可。

三份文件来自 OpenFreeMap 的 `20261122_124456_pt` 快照，缩放级别为 14。合并后覆盖第 13587–13606 列、第 6641–6669 行，约为东经 118.5425° 至 118.9819°、北纬 31.6908° 至 32.2314°。合计 44,767 条道路折线、63,321 个建筑轮廓，范围约 41 × 60 公里。

| 数据 | 瓦片数 | 范围 |
| --- | ---: | --- |
| nanjing.json | 36 | 中心城区，第 13595–13600 列、第 6648–6653 行 |
| jiangbei.json | 160 | 旧范围第 13587–13600 列、第 6641–6654 行，排除中心城区 |
| south.json | 384 | 新范围内第 13601 列起或第 6655 行起的瓦片，含东山、百家湖、方山、牛首山、板桥及禄口机场一带 |

雨花台纪念区位于原中心城区范围，这次补上了地名和模型。南侧和东侧的扩展数据按瓦片边界裁切，与旧数据拼接。矩形覆盖范围没有囊括各行政区的所有道路。

以第 13598 列、第 6651 行左上角为原点，向东、向南为正，按每块 2073 米近似换算后取整。数据以米为单位，渲染时每米对应 0.15 个场景单位。

- roads 为地表道路折线。首值是按道路等级估计的宽度，其余为平面坐标对。省略隧道，桥面与地面按同一高度展示。
- names 为命名道路，首值为路名，其余为坐标对。每条路可能包含多条折线。
- buildings 取建筑外轮廓，首值为渲染高度，其余为坐标对。小型面、内院和地下细节经过简化。
- water 和 green 分别为水域及地表覆盖示意，每个面含一个或多个环。

[metro.js](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/metro.js) 使用同一快照和坐标系。地铁站取铁路兴趣点中的地铁站位置，同名换乘站合并后取平均值。站序参考[南京地铁线路图](https://amap.com/ssr/subway/nanjing-3201)。仅选用地图内 1、2、3、4、5、6、7、10、S1、S3 与 S8 的连续区段，共 149 个站点，线段为相邻站点之间的示意连线。

地铁示意图压缩了城南远郊的南北间距。出站位置取附近可通行道路，站口为装饰模型。梧桐大道使用陵园路的道路折线。车流、车灯、行人和换乘动画由客户端生成，未接入实时交通数据。秦淮河夜游使用景点沙盘的局部坐标和艺术化航线。

南京长江大桥的骑行路线按北向道路折线拼接，桥头堡、护栏、灯具、货船和骑行道为场景模型。箍桶巷沿线的铺面、小吃摊位与营业状态为创作内容。信号灯由道路几何交点推算，未采集真实信号配时。声音由 Web Audio 在设备上生成。

原始线面按瓦片边界裁切。地标模型以兴趣点或建筑轮廓为参考，建筑立面、植被、灯光和路幅均为艺术化表达。数据用于浏览，不能替代导航或测绘。

雨花台模型参考[雨花台烈士陵园介绍](https://yht.nanjing.gov.cn/rednanjing/hszxmap/202506/t20250611_5583622.html)，取地图中高 43 米的建筑轮廓中心，朝向南侧的倒影池。美龄宫取小红山建筑轮廓中心，参照[国民政府主席官邸](https://zh.wikipedia.org/wiki/国民政府主席官邸)的坐标核对。

## 江北地标定位

[江北路网](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei)与[山野江北沙盘](https://yuhangwu97.github.io/open-nanjing-3d/?route=north)共用[路网锚点](../../src/data/banks.js)。下表使用上文的局部米制坐标，朝东及朝南为正。它们用于展示建筑和水域所在的街坊，实际出入口请查地图和现场标识。

| 路网定位 | 中心坐标 | 取点方法 |
| --- | --- | --- |
| [江北研创园](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei&site=research_park) | (-13853, 677) | 取团结路东北侧两座相向的 L 形建筑合并外包框中心。沿长边旋转楼群，使正面朝团结路。[孵鹰大厦设计资料](https://www.credaward.com/project/nanjing-itrip-fuying-building/) |
| [南京生物医药谷](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei&site=medicine_valley) | (-8855, -15748) | 参照[江北新区商务中心公示图第 2、3 页](https://njna.nanjing.gov.cn/njsjbxqglwyh/202404/P020240430618708034005.pdf#page=2)，以智源路东、探秘路北的地块估算中心，广场朝东。东侧道路在快照中标为药谷大道，公示称星火北路。 |
| [象山湖公园](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei&site=xiangshan_lake) | (-15834, -5644) | 取沿山大道和七珍线间的水库外包框中心，便于看清湖岸。公园分布可对照[象山湖公园](https://mapcarta.com/zh/W1230875244)。 |

[沙盘布局](../../src/data/jiangbei.js)以青奥体育公园为参照，按浦口站、珍珠泉和医药谷分段压缩南北距离。老山朝东北延伸，给南麓的象山湖留出观赏空间。园区的机位和模型使用同一个朝向。相邻路段的长度、地标大小和游览连线均作了简化。

六合三站超出了江北路网快照北界，仅在沙盘上按西到东的相对方位布局，依次为[恋山](https://www.amap.com/place/B0FFG4T23M)、[桂子山](https://mapcarta.com/W1081068362)、[金牛湖](https://mapcarta.com/16226840)。远郊坐标取整作示意，未添加超出路网范围的街道定位。
