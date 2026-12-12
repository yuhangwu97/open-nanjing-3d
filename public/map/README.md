# 南京主城矢量数据

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · Data from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)

[nanjing.json](./nanjing.json)、[地铁站点数据](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/metro.js) 和 [places.js 中的地理数据](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/places.js) 按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。仓库中程序代码的 MIT 许可不替代数据许可。

来自 OpenFreeMap 的 `20261122_124456_pt` 快照，取缩放级别 14 的第 13595–13600 列、第 6648–6653 行。范围约为东经 118.7183° 至 118.8501°，北纬 31.9894° 至 32.1012°。以第 13598 列、第 6651 行左上角为原点，向东、向南为正，按每块 2073 米近似换算后取整。数据以米为单位，渲染时每米对应 0.15 个场景单位。

- roads 为地表道路折线。首值是按道路等级估计的宽度，其余为平面坐标对。省略隧道，桥面与地面按同一高度展示。
- names 为命名道路，首值为路名，其余为坐标对。每条路可能包含多条折线。
- buildings 取建筑外轮廓，首值为渲染高度，其余为坐标对。小型面、内院和地下细节经过简化。
- water 和 green 分别为水域及地表覆盖示意，每个面含一个或多个环。

[metro.js](https://github.com/yuhangwu97/open-nanjing-3d/blob/main/src/data/metro.js) 使用同一快照和坐标系。地铁站取铁路兴趣点中的地铁站位置，同名换乘站合并后取平均值。站序参考[南京地铁线路图](https://amap.com/ssr/subway/nanjing-3201)。仅选用地图内 1、2、3、4、5、6、7、10 号线的连续区段，共 73 个站点，线段为相邻站点之间的示意连线。

出站位置取附近可通行道路，站口为装饰模型。梧桐大道使用陵园路的道路折线。车流、车灯、行人和换乘动画由客户端生成，未接入实时交通数据。秦淮河夜游使用景点沙盘的局部坐标和艺术化航线。

原始线面按瓦片边界裁切。地标模型以兴趣点或建筑轮廓为参考，建筑立面、植被、灯光和路幅均为艺术化表达。数据用于浏览，不能替代导航或测绘。
