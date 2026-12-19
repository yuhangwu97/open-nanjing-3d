# 南京主城与周边矢量数据

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · Data from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)

[nanjing.json](./nanjing.json)、[jiangbei.json](./jiangbei.json)、[south.json](./south.json)、[liuhe.json](./liuhe.json)、[景点与分区坐标](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/destinations.js)、[两岸地标坐标](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/banks.js)、[地铁站点数据](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/metro.js) 和 [places.js 中的地理数据](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/places.js) 按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。仓库中程序代码的 MIT 许可不替代数据许可。

四份文件按 OpenFreeMap 的 `20261122_124456_pt` 瓦片地址取数，缩放级别为 14。合并后覆盖第 13587–13610 列、第 6623–6669 行，约为东经 118.5425° 至 119.0698°、北纬 31.6908° 至 32.5653°。共 1,128 块瓦片、61,228 条道路折线和 70,892 个建筑轮廓，范围约 50 × 97 公里。折线按瓦片裁切，一条道路可由多条折线组成。

| 数据 | 瓦片数 | 范围 |
| --- | ---: | --- |
| nanjing.json | 36 | 中心城区，第 13595–13600 列、第 6648–6653 行 |
| jiangbei.json | 160 | 旧范围第 13587–13600 列、第 6641–6654 行，排除中心城区 |
| south.json | 384 | 第 13587–13606 列、第 6641–6669 行中未被前两份覆盖的部分，包括东山、牛首山及禄口机场一带 |
| liuhe.json | 548 | 北侧第 13587–13610 列、第 6623–6640 行共 432 块，东侧第 13607–13610 列、第 6641–6669 行共 116 块 |

六合数据向北延伸约 37.3 公里，为容纳完整的[金牛山水库](https://www.openstreetmap.org/relation/18108381)，同时向东延伸约 8.3 公里。新增 16,461 条道路折线和 7,571 个建筑轮廓，保留湖中岛屿。地图矩形包含部分市界外的区域。道路覆盖和命名取决于数据源。

以第 13598 列、第 6651 行左上角为原点，向东、向南为正，按每块 2073 米近似换算后取整。数据以米为单位，渲染时每米对应 0.15 个场景单位。

- roads 为地表道路折线。首值是按道路等级估计的宽度，其余为平面坐标对。省略隧道，桥面与地面按同一高度展示。
- names 为命名道路，首值为路名，其余为坐标对。每条路可能包含多条折线。
- buildings 取建筑外轮廓，首值为渲染高度，其余为坐标对。小型面、内院和地下细节经过简化。
- water 和 green 分别为水域及地表覆盖示意，每个面含一个或多个环。

[metro.js](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/metro.js) 使用同一快照和坐标系。地铁站取铁路兴趣点中的地铁站位置，同名换乘站合并后取平均值。站序参考[南京地铁线路图](https://amap.com/ssr/subway/nanjing-3201)。选用 1、2、3、4、5、6、7、10、S1、S3 的连续区段以及 S8 从长江大桥北至金牛湖的 19 个站点。全图共 160 站，线段表示相邻站点之间的连接。

地铁示意图压缩了六合及城南远郊的南北间距。出站位置取附近可通行道路，站口为装饰模型。梧桐大道使用陵园路的道路折线。车流、车灯、行人和换乘动画由客户端生成，未接入实时交通数据。秦淮河夜游使用景点沙盘的局部坐标和艺术化航线。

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

## 六合地标与高程

[六合全览](https://yuhangwu97.github.io/open-nanjing-3d/?mode=liuhe)朝北。沙盘也从同一组地图坐标生成三个位置，保留三者之间的相对方向，缩短从医药谷到六合的路程。表中经纬度为瓦片反算的近似 WGS84 位置，顺序为经度、纬度。

| 路网定位 | 局部坐标（米） | 经纬度 | 取点依据 |
| --- | --- | --- | --- |
| [恋山坝上草原](https://yuhangwu97.github.io/open-nanjing-3d/?mode=liuhe&site=lian_shan) | (-575, -47061) | 118.77809°, 32.46717° | 取地图中标作[练山的山峰](https://www.openstreetmap.org/node/5526587285)。山脚接待点与草甸分开，模型向西南延伸到相邻山脊。 |
| [桂子山石柱林](https://yuhangwu97.github.io/open-nanjing-3d/?mode=liuhe&site=guizi_mountain) | (13967, -46551) | 118.93222°, 32.46261° | 取[景区多边形](https://www.openstreetmap.org/way/1081068362)在瓦片内的公园标注点。石壁、木栈台和解说牌的位置为缩景。 |
| [金牛湖风景区](https://yuhangwu97.github.io/open-nanjing-3d/?mode=liuhe&site=jinniu_lake) | (17889, -47680) | 118.97380°, 32.47270° | 取[大坝东端](https://www.openstreetmap.org/node/11883154824)与[石金线](https://www.openstreetmap.org/way/1280110380)的连接点。[坝上道路](https://www.openstreetmap.org/way/1280110355)通往金牛山。地铁站另标在 (16541, -47100)。 |

[局部高程网格](../../src/data/liuhe-relief.json)来自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，取用日期为 2026-12-20。SRTM data courtesy of the U.S. Geological Survey. 数据源包含 USGS GMTED2010 和 SRTM，详见[数据署名说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。使用第 13 级 [Terrarium](https://github.com/tilezen/joerd/blob/master/docs/formats.md#terrarium) 瓦片，第 6798、6799、6803 列与第 3313、3314 行。按像素中心做双线性插值，每隔 32 米取一格，四舍五入到整数米。恋山网格为 65 × 48，金牛山为 63 × 51。高度按局部平地调整并在边缘平滑过渡，水面和坝顶保留平面。栈台、帆船、露营点与山脊小径均为导览设计。

### 重建六合矢量文件

可选的[离线转换脚本](../../scripts/extract-liuhe.py)读取上表所列的 548 个原始瓦片。下载地址模板为 `https://tiles.openfreemap.org/planet/20261122_124456_pt/14/{x}/{y}.pbf`。将解压后的文件按 `{x}-{y}.pbf` 命名，放在同一个目录内。脚本用现有的江北和南部数据对齐接缝，最多调整 2 米。运行网站时无需安装 Python，也无需访问瓦片服务。

```sh
python3 -m pip install mapbox-vector-tile==2.3.0 shapely==2.2.0
python3 scripts/extract-liuhe.py /path/to/tiles > liuhe.json
```

核对输出后再替换 `public/map/liuhe.json`。地形网格使用独立的高程数据，转换矢量时不会改写。
