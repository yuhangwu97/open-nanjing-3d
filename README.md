<div align="center">

# 🏯 Open Nanjing 3D (南京全域景点 3D 数字沙盘)

### 汇聚全球开发者与 3D 爱好者，共建六朝古都高拟真数字孪生沙盘地图与文旅导览系统
**A Community-Driven 3D Digital Sand Table & Tour Guide for Nanjing Landmarks**

[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg?style=flat-square)](LICENSE)
[![Three.js](https://img.shields.io/badge/Three.js-r186-blue.svg?style=flat-square&logo=three.js)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF.svg?style=flat-square&logo=vite)](https://vitejs.dev/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](CONTRIBUTING.md)
[![Wishlist](https://img.shields.io/badge/Atlas-60%20Landmarks-orange.svg?style=flat-square)](LANDMARKS_WISHLIST.md)
[![GitHub stars](https://img.shields.io/github/stars/yuhangwu97/open-nanjing-3d?style=flat-square)](https://github.com/yuhangwu97/open-nanjing-3d)

[🌐 在线演示 (Live Demo)](https://yuhangwu97.github.io/open-nanjing-3d/) · [🏛️ 认领新景点 (Wishlist)](LANDMARKS_WISHLIST.md) · [🤝 贡献指南 (Contributing)](CONTRIBUTING.md) · [🐛 报告问题 (Issues)](https://github.com/yuhangwu97/open-nanjing-3d/issues)

</div>

---

## 南京城市短片 · 金陵一日

[![《金陵一日》封面，晨雾里的鸡鸣寺与玄武湖](public/media/nanjing-a-day.jpg)](https://yuhangwu97.github.io/open-nanjing-3d/film.html)

[观看短片](https://yuhangwu97.github.io/open-nanjing-3d/film.html) · [下载 MP4](https://raw.githubusercontent.com/yuhangwu97/open-nanjing-3d/main/public/media/nanjing-a-day.mp4) · 72 秒 · 1080p · 普通话配音 · 中文字幕

从中山陵的石阶出发，穿过中华门，再去南大北大楼看一眼明城砖。等长江大桥的玉兰灯亮起，坐上画舫，看灯影在秦淮水面上铺开。

在地图工具栏点「短片」进入播放页。选择「金陵学府」可从第 27 秒连看南大、东大、南航和南理工。播放页也能直接打开对应的三维地标。本地启动项目后访问 `/film.html` 即可观看。

短片以项目的[三维模型](docs/landmarks.md)取景，场景比例和游览顺序经过艺术处理。配乐为原创，旁白使用 [Kokoro 中文模型](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh)合成。片中城砖的故事见[南京大学对北大楼的介绍](https://www.nju.edu.cn/info/3191/202681.htm)。

## 金陵漫游

[打开三维地图](https://yuhangwu97.github.io/open-nanjing-3d/) · [查看交互代码](src/ui/atlas.js)

![金陵漫游全景](docs/atlas.jpg)

### 进城、登山、看古寺

南京 11 个区的 60 处地标共设 215 个分景机位。选择主题路线后，沙盘只标出沿途站点。点「全城漫游」恢复全部地标。

在「搜索地标」中输入「双龙照壁」或「中山陵 祭堂」，可以直达对应机位。用方向键上下选择，按回车进入。切换「观赏机位」后复制地址栏链接，朋友打开就能看到同一机位。比如 `?spot=fuzimiao&camera=3` 对应夫子庙的「泮池与照壁」。自由拖动和缩放不会改写这个机位。

| [中华门瓮城](https://yuhangwu97.github.io/open-nanjing-3d/?spot=citywall) | [老鹰山瞭望塔](https://yuhangwu97.github.io/open-nanjing-3d/?spot=laoshan) | [栖霞寺与明镜湖](https://yuhangwu97.github.io/open-nanjing-3d/?spot=qixiashan) |
| --- | --- | --- |
| ![从长干桥望向城台与券门](docs/citywall.jpg) | ![老山山脊上的五层六面瞭望塔](docs/laoshan.jpg) | ![枫林间的栖霞寺山门、明镜湖与舍利塔](docs/qixia.jpg) |

模型按建筑轮廓和相对方位做了简化。沙盘会压缩距离、调整比例，南京路网使用地图坐标。详见[建筑参考与取舍](docs/landmarks.md)。

### 从城内园林到江北山湖

[金陵园林](https://yuhangwu97.github.io/open-nanjing-3d/?route=garden) · [山野江北](https://yuhangwu97.github.io/open-nanjing-3d/?route=north) · [南郊山湖](https://yuhangwu97.github.io/open-nanjing-3d/?route=south)

![从音乐台、红山大熊猫到石臼湖水上列车的九个三维机位](docs/tours.jpg)

搜索「胡家花园」可以找到愚园，搜索「无梁殿」可以直达灵谷景区的砖券建筑。按区名搜索，如「高淳区」，可以列出该区的地标。选中景点后点「百度地图」查询南京同名地点。如果沙盘还没有收录，搜索框下方提供[百度地图区域检索](https://lbsyun.baidu.com/docs/webapi/mapadjustment/uri/web)入口，点击后才会打开外部地图。

60 处按可独立选择的三维模型计数，涵盖景区、公园、博物馆、校园、产业园区和交通地标。站内使用自建模型与压缩布局，未导入百度地图全量地点库。地图搜索结果、独立机位和仅在街面展示的老门东均不另计。

### 过江看园区，到老山看湖

[打开江北路网](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei) · [团结路上的孵鹰大厦](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei&site=research_park) · [医药谷商务中心](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei&site=medicine_valley) · [象山湖水库](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei&site=xiangshan_lake)

从[江北研创园](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=research_park)的庭院抬头看，弧形会议室架在空中。转到[南京生物医药谷](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=medicine_valley)，顺着广场的水池望向两座帆形塔楼。最后到[象山湖公园](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=xiangshan_lake)，在环形木栈道上看老山。

![江北研创园、南京生物医药谷、象山湖公园的十二个机位，每排左侧为全景，右侧为三处近景](docs/jiangbei-tour.jpg)

在「山野江北」路线里搜「研创园」「医药谷」「象山湖」即可找到相应地标。图中两个园区各选一组代表建筑，入园以园方规定为准。[查看建筑资料和十二个机位](docs/landmarks.md#江北园区与象山湖)

### 去六合看草甸、石林和帆船

[打开六合路网](https://yuhangwu97.github.io/open-nanjing-3d/?mode=liuhe) · [恋山山脊](https://yuhangwu97.github.io/open-nanjing-3d/?mode=liuhe&site=lian_shan) · [桂子山石柱林](https://yuhangwu97.github.io/open-nanjing-3d/?mode=liuhe&site=guizi_mountain) · [金牛湖大坝](https://yuhangwu97.github.io/open-nanjing-3d/?mode=liuhe&site=jinniu_lake)

从西向东，先在[恋山花径](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=lian_shan&camera=4)看山坡上的草穗和帐篷，再从高处看[桂子山的多边形柱顶](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=guizi_mountain&camera=3)，最后到[金牛湖](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=jinniu_lake&camera=2)看湖面扬帆。三处都可以点「路网定位」查看周边道路，再选「街面漫游」走近景点。

![从上到下分别为恋山、桂子山和金牛湖，每排四个机位](docs/liuhe-tour.jpg)

路网里搜「金牛湖站」可以找到地铁站，搜「金牛湖」会来到大坝东端。地铁图上可以模拟乘坐 S8 号线从大厂到金牛湖，出站后点「看金牛湖大坝」转到湖边。[查看十二个机位及地形来源](docs/landmarks.md#六合山湖)

### 金陵学府

[打开四校路线](https://yuhangwu97.github.io/open-nanjing-3d/?route=campus)，从鼓楼一路往东到孝陵卫。每校有 4 个沙盘机位和 3 个步行视角。想近看建筑细节，可以直接从下表进入街面。

| 校区 | 沙盘导览 | 街面漫游 |
| --- | --- | --- |
| 南京大学 · 鼓楼 | [北大楼](https://yuhangwu97.github.io/open-nanjing-3d/?spot=nju) | [塔楼正面](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=nju) · [门廊](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=nju&view=1) · [南草坪](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=nju&view=2) |
| 东南大学 · 四牌楼 | [大礼堂](https://yuhangwu97.github.io/open-nanjing-3d/?spot=seu) | [柱廊](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=seu) · [涌泉池](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=seu&view=1) · [南门](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=seu&view=2) |
| 南京航空航天大学 · 明故宫 | [南京航空航天馆](https://yuhangwu97.github.io/open-nanjing-3d/?spot=nuaa) | [展馆正门](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=nuaa) · [机坪](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=nuaa&view=1) · [御河石桥](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=nuaa&view=2) |
| 南京理工大学 · 孝陵卫 | [二道门](https://yuhangwu97.github.io/open-nanjing-3d/?spot=njust) | [二号路](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=njust) · [二月兰](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=njust&view=1) · [校名石](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=njust&view=2) |

四处模型选取校园内的代表性建筑和景观，压缩了布局与比例。详见[校方资料与建模取舍](docs/landmarks.md#金陵学府)。

### 从雨花台到江宁

[雨花台路网](https://yuhangwu97.github.io/open-nanjing-3d/?mode=yuhuatai) · [江宁路网](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangning) · [南京南站](https://yuhangwu97.github.io/open-nanjing-3d/?spot=nanzhan)

| [雨花台纪念中轴](https://yuhangwu97.github.io/open-nanjing-3d/?spot=yuhuatai) | [牛首山佛顶宫](https://yuhangwu97.github.io/open-nanjing-3d/?spot=niushoushan) | [方山定林寺](https://yuhangwu97.github.io/open-nanjing-3d/?spot=fangshan) |
| --- | --- | --- |
| ![雨花台烈士纪念碑与松柏步道](docs/yuhuatai.jpg) | ![山顶圆顶与佛顶塔](docs/niushou.jpg) | ![定林寺石阶与斜塔](docs/fangshan.jpg) |

- 在沙盘上选中任一景点，点「路网定位」进入对应的街区。沙盘为建筑留出了展示空间，判断实际方位请看路网。
- 在路网左上角切换主城、江北、六合、雨花台或江宁。搜索「定林寺」「佛顶宫」「百家湖」或「软件大道」可以直接定位。「地名」控制标注显隐，点击带菱形的名字能看独立模型。
- 从南京南站出发，选 1 号线去百家湖，3 号线去九龙湖，S1 去禄口机场，S3 去铁心桥。

### 过长江，逛老城南

| [江北路网](https://yuhangwu97.github.io/open-nanjing-3d/?mode=jiangbei) | [骑车过江](https://yuhangwu97.github.io/open-nanjing-3d/?mode=ride) | [箍桶巷小吃街](https://yuhangwu97.github.io/open-nanjing-3d/?mode=market) |
| --- | --- | --- |
| ![江浦、浦口和桥北](docs/jiangbei.jpg) | ![迎着桥头堡骑行](docs/ride.jpg) | ![夜里一碗鸭血粉丝汤](docs/market.jpg) |

- 在「南京路网」点「江北」，可搜索大桥北路、江北大道或浦口大道。点地图落地，点「路网全览」看整个数据范围。地铁图里选「去桥北」，在长江大桥北站出站也能进入骑行。
- 「骑车过江」从南桥头堡前出发，沿南京长江大桥北向道路自动骑行。拖动进度条能跳到桥中看船，也能回到桥南起点。拖动画面环顾，按 A 或 D 接管转向。桥面与引桥合计约 4.76 公里，跳转距离不计入骑行里程。
- 在任意街面点「骑行」或按 B 上下车。按 W 蹬车，Shift 加速，S 或空格刹车，R 响铃。手机上用方向键控制。路口的两组信号灯交替放行，模拟车辆会在红灯前停车。
- 点「小吃街」，沿箍桶巷看招牌、摊车、蒸笼和灯笼。走近摊位并朝向它，点下方摊名，能读到鸭血粉丝汤、牛肉锅贴、梅花糕、桂花糖芋苗、糖粥藕和蟹黄汤包的做法。
- 街面和画舫都能点「开声音」。车声、风雨、脚步、车链、灶台和汽笛声由浏览器本地合成。环境音默认关闭，手动响铃只响一次。打开地铁、离开街面、暂停夜游或切到后台会暂停环境音。

### 坐地铁去逛南京

| [秦淮夜游](https://yuhangwu97.github.io/open-nanjing-3d/?mode=cruise) | [陵园路梧桐大道](https://yuhangwu97.github.io/open-nanjing-3d/?mode=avenue) | [南京地铁](https://yuhangwu97.github.io/open-nanjing-3d/?mode=metro) |
| --- | --- | --- |
| ![从画舫看文德桥](docs/cruise.jpg) | ![深秋的梧桐树荫](docs/avenue.jpg) | ![主城地铁换乘图](docs/metro.jpg) |

- **傍晚去夫子庙**。在地铁图里点选「夫子庙」，从新街口出发，模拟乘车到站后选「出站漫游」。从小地图下方登船，用 50 秒穿过文德桥，看两岸灯市、天下文枢、双龙照壁和来往画舫。可以暂停、拖动进度、变速、重播或拍照。结束时回到刚才的街面，恢复上船前的时间。
- **走进梧桐树荫**。在「苜蓿园」或「下马坊」出站，按「去梧桐大道」到陵园路。沿道路转弯的树冠、枝干上的斑纹和飘落的叶片随视角变化。在手机上点开右上角的时间菜单，即可切换盛夏、深秋或夜游。
- **[在中山东路看车流](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk)**。从「自由漫游」出发，行人沿步道走动，轿车、出租车和公交车沿路行驶，接近前车或路口时会减速。夜间可见尾灯和车灯照在路面上的光斑。

地铁图选取 1–7、10、S1、S3 号线的部分区段和 S8 号线的 19 站，共 160 个站点，优先少换乘，再比较站数。站间连线、出站位置、交通和夜游航线为游览模拟。线路范围与车速不代表实际运营情况，不能用来规划出行。部分设备会使用基础水面代替动态倒影。

### 从地标走上街面

| [总统府门楼](https://yuhangwu97.github.io/open-nanjing-3d/?spot=presidential_palace) | [大报恩寺塔](https://yuhangwu97.github.io/open-nanjing-3d/?spot=baoen_temple) | [狮子山阅江楼](https://yuhangwu97.github.io/open-nanjing-3d/?spot=yuejiang_tower) |
| --- | --- | --- |
| ![三拱门楼](docs/palace.jpg) | ![夜间塔灯](docs/baoen.jpg) | ![阅江楼重檐](docs/yuejiang.jpg) |

复制地址栏链接可以直接分享当前景点。在导览中选择「路网定位」查看周边街区，或用「街面漫游」从建筑前方开始走。小地图上方为北，橙点指向地标。距离按当前位置与目标在地图上的直线距离计算。按地标名称可重新转向它。按两次 Esc 从街面回到原来的沙盘导览。

南京路网包含 102 个定位点，其中 31 处有专门的三维模型。门楼、塔身和楼阁按地图建筑轮廓定位。景观步道、树木和狮子山高度经过艺术化处理，步道与机位不代表实际参观入口。

### 从秦淮河走到长江边

| [夫子庙 · 双龙照壁](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=fuzimiao&view=3) | [老门东 · 牌坊](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=laomendong) |
| --- | --- |
| ![隔泮池望双龙照壁](docs/qinhuai-dragons.jpg) | ![老门东牌坊与街巷](docs/mendong-arch.jpg) |
| [鸡鸣寺 · 山门](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=jiming) | [玄武湖 · 玄武门](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=xuanwu) |
| ![从樱花树间望见药师佛塔](docs/jiming-gate.jpg) | ![从玄武门穿城入湖](docs/xuanwu-gate.jpg) |

这五处共设 24 个步行视角。点「← 路网」切换景点，再点「街面漫游」。从夫子庙可以转乘画舫，从老门东可以跳转到小吃街。到[南京长江大桥南堡](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=bridge)后，点「骑车过江」顺桥北行。也可以到[江边看桥](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=bridge&view=3)，等一列火车从公路下方经过。

[![南堡桥头的三面红旗与玉兰灯](docs/bridgehead.jpg)](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=bridge)

[查看五处建筑的资料和取景说明](docs/landmarks.md#金陵五景)

### 沿钟山中轴走一段

| [中山陵 · 祭堂](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=zhongshan&view=4) | [明孝陵 · 方城明楼](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=mingxiaoling) |
| --- | --- |
| ![祭堂三座拱门](docs/zhongshan-hall.jpg) | ![方城和明楼](docs/ming-fort.jpg) |
| [美龄宫 · 南阳台](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=meiling) | [中山陵音乐台 · 半月池](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=music) |
| ![美龄宫绿瓦和回车道](docs/meiling-villa.jpg) | ![池边看照壁与白鸽](docs/music-stage.jpg) |

从[博爱坊](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=zhongshan&view=1)出发，穿过陵门，从碑亭中间的石碑旁绕过，再沿台阶向上走。小地图下方显示当前位置所在的级数，走回原路也会跟着减少。到明孝陵选[券洞](https://yuhangwu97.github.io/open-nanjing-3d/?mode=walk&site=mingxiaoling&view=1)，沿洞里的台阶向北，可以看到宝城题刻。

四处景点共设 16 个步行视角。底部按钮切换视角，点「← 路网」可切换景点。复制地址栏链接会保存所选视角，后续自由移动不改变分享位置。[建筑依据与简化范围](docs/landmarks.md#钟山四景)

### 选择视图

- **景点沙盘** 共 60 个地标。路线栏有 10 个选项，包含「全城漫游」和 9 条主题路线。点击地标查看导览，用「取景」菜单直达 49 个机位，拖动、缩放后可保存不带界面的 PNG。按 H 切换纯享模式。
- **南京路网** 按地理坐标绘制约 50 × 97 公里的长江两岸街区。可搜索路名或地标，点击地图落到附近道路。左键拖动旋转，右键平移，滚轮缩放。路宽、立面、树木和灯光为模拟效果，未区分所有桥隧高程。浏览时以路网视图判断相对位置。
- **自由漫游** 从新街口附近的中山东路开始。用 WASD 移动、Shift 加速、拖动转向，也可以按住屏幕方向键并用另一根手指转向。小地图上方为北。按 Esc 或左上角返回路网，再返回沙盘。
- **时间与天气** 点击右上角的时间，拖动滑杆或播放昼夜变化，1 倍速下 2 分钟走完一天。晴、雨、雪、雾可手动选择或每 30 秒自动切换。时间和天气是场景模拟。
- **流畅模式** 如果转动地图时卡顿，点右上角的时间，勾选「流畅模式」。它会关闭实时阴影，把高分屏的渲染像素比限制为 1。取消勾选可恢复原画质。浏览器允许本地存储时会记住选择。

![河西双塔取景](docs/hexi.jpg)

| 鸡鸣寺塔 | 博爱坊 | 秦淮双龙 |
| --- | --- | --- |
| ![鸡鸣寺塔](docs/pagoda.jpg) | ![博爱坊](docs/boai.jpg) | ![秦淮双龙](docs/qinhuai.jpg) |

![新街口街道漫游](docs/walk.jpg)

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · Data from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [数据范围、坐标与 ODbL 许可](public/map/README.md)

路网数据按需加载。运行 `node --test tests/*.test.js` 可检查楼体避让、地标视线、昼夜循环、地图边界、桥面连续性、骑行制动、小吃摊碰撞、信号灯和车辆起停、行人步态、夜游镜头及全部地铁站对的连通性。

## 🌟 项目简介 (Overview)

**Open Nanjing 3D** 是由 [@yuhangwu97](https://github.com/yuhangwu97) 发起的完全开源项目，致力于利用 WebGL 与现代前端工程，构建覆盖**南京全域 11 个行政区**的 3D 高拟真数字孪生沙盘与互动文旅导览系统。

项目收录 **60 处地标** 的 3D 模型、全域水系交通与导览资料。通过景点插件，可以用 JS 文件或 `.glb` 3D 模型新增景点。

```mermaid
graph TD
    User["游客 / 开发者 / 3D 爱好者"] --> UI["金陵漫游 · 地标搜索与主题路线"]
    UI --> App["核心沙盘引擎 (Three.js + Vite)"]
    
    subgraph CoreEngine ["3D 核心沙盘系统 (src/core/)"]
        Terrain["2600×2050 全域地形底座"]
        Yangtze["浩瀚长江水系 & 巡航船队"]
        Traffic["路网车流 & 行人漫步 & 复兴号高铁"]
        Environment["天空立体流云 & 深秋落叶 & 昼夜光影"]
        GeoBuilder["古建几何生成器 (斗拱/飞檐/重檐/名木)"]
    end
    
    subgraph LandmarkRegistry ["插件化景点系统 (src/landmarks/)"]
        L1["地标 1: 南京长江大桥"]
        L2["地标 10: 中山陵 & 紫金山"]
        L3["地标 13: 夫子庙 & 秦淮河"]
        L4["地标 14: 牛首山佛顶宫"]
        L5["地标 22: 栖霞山红枫古刹"]
        LCommunity["🌟 社区贡献新地标 (一键即插即用)"]
    end
    
    App --> CoreEngine
    App --> LandmarkRegistry
```

---

## ✨ 核心特色 (Key Features)

- 🏛️ **60 处金陵地标**
  从**南京长江大桥**双层公铁与红旗桥头堡、**中山陵**博爱坊与祭堂、**明孝陵**石象路神道、**美龄宫**航拍梧桐宝石项链，到扎哈·哈迪德**青奥双塔与南京眼**、**450米紫峰大厦**、**牛首山佛顶宫**双曲天幕与摩尼宝珠、**栖霞山**420+棵漫山红枫古刹。
- 🚶 **第一人称 392 级登陵漫游**：
  国内首创 3D 第一人称漫步模式，真实还原从中正路、博爱坊、陵门、碑亭直至祭堂攀登 392 级台阶的微观视角与历史讲解。
- 🍂 **四季与“金陵璀璨夜景”光影模式**：
  支持一键切换【深秋金陵】（满城梧桐银杏金黄、秋叶漫天飘落）、【盛夏绿意】与【金陵璀璨夜景】（秦淮两岸暖橙灯火、大桥玉兰花路灯、紫峰大厦宝石蓝自发光、南站金顶）。
- 🚄 **全域生动动态交通体系**：
  半圆弧长江巡航豪华游轮与集装箱船队、南京南站进出站复兴号高铁、禄口机场起降客机、全城主干道公交车与街道漫步人群。
- 🧭 **6 条主题路线**
  金陵学府、钟山文博、河西滨江、古城寻迹、秦淮夜泊、空铁名山。
- 🔌 **零门槛开源共建机制**：
  解耦的模块化设计，提供脚手架命令 `npm run new:landmark`，支持原生 Three.js 参数化代码或导入 Blender `.glb` 3D 模型！

---

## 🏛️ 已收录的 60 处地标 (Implemented Landmarks)

| 编号 | 景点名称 | 沙盘示意坐标 (X, Z) | 标志性看点 |
| :---: | :--- | :---: | :--- |
| **01** | **南京长江大桥** | `(-145, -315)` | 双层公铁两用大桥、70米大桥头堡三面红旗、24对玉兰花灯 |
| **02** | **南京长江五桥 & 江心洲** | `(-382, 215)` | 世界首座轻型钢混组合三塔斜拉桥、江心洲柳叶绿岛 |
| **03** | **鱼嘴湿地公园** | `(-255, 365)` | 三水交汇处红白江边灯塔、滨江木栈道日落机位 |
| **04** | **南京奥体中心** | `(-158, 50)` | 6万座主体育场双世界最大跨度红色斜拱、游泳馆与科技主轴 |
| **05** | **青奥双塔 & 南京眼步行桥** | `(-195, 140)` | 扎哈流线双子塔、羽毛形保利剧院裙楼、双环穿行斜拉步行桥 |
| **06** | **侵华日军南京大屠杀遇难同胞纪念馆** | `(-131, -44)` | 和平女神雕像、灰色清水混凝土断垣残壁、和平长明火与鹅卵石旷野 |
| **07** | **古鸡鸣寺 · 药师佛塔** | `(105, -133)` | 南朝第一寺、鸡笼山巅七层八角明黄药师佛塔、樱花大道 |
| **08** | **玄武湖景区 & 明城墙** | `(225, -165)` | 环洲/樱洲/梁洲/翠洲/菱洲五洲绿岛、台城解放门明城墙、湖心游船 |
| **09** | **明孝陵 · 石象路 & 方城明楼** | `(395, -14)` | 皇家神道十二对精雕石兽、文武方门、金水桥、方城明楼 |
| **10** | **中山陵 & 紫金山风景区** | `(525, -118)` | 392级花岗岩石阶、博爱坊、陵门、祭堂蓝色琉璃瓦屋面 |
| **11** | **美龄宫 · 梧桐宝石项链** | `(545, 82)` | 俯瞰梧桐环抱的巨型翡翠绿宝石项链、深翠琉璃官邸 |
| **12** | **南京博物院** | `(280, 72)` | 1:1严格还原原国立中央博物院辽金木构老大殿与曲面艺术馆 |
| **13** | **夫子庙 · 十里秦淮 & 天下文枢** | `(145, 195)` | 66米天下文枢大广场、双龙戏珠大照壁、大成殿、秦淮画舫游船 |
| **14** | **牛首山 · 佛顶宫 & 佛顶塔** | `(-89, 539)` | 120米黄金袈裟天幕、摩尼宝珠圆穹顶、九层佛顶古塔、隐龙湖 |
| **15** | **紫峰大厦 & 鼓楼** | `(28, -146)` | 450米蓝宝石弧面双三角束筒、晶莹玻璃幕墙与明代鼓楼古刹古今同框 |
| **16** | **南京南站** | `(126, 401)` | 亚洲最大高铁枢纽：双重檐京派大挑檐金顶、南北广场与复兴号高铁 |
| **17** | **南京青奥体育馆 (江北新区)** | `(-635, 95)` | 亚洲最大室内馆之一：“江鸥展翅”流线双曲金属屋盖、青奥体育公园 |
| **18** | **南京城墙 · 中华门瓮城** | `(-10, 215)` | 天下第一瓮城：四道券门、三道瓮城、27座藏兵洞与跨河长干桥 |
| **19** | **南京老山国家森林公园** | `(-1028, -473)` | 江北山脊、五层六面老鹰山瞭望塔、林间公路与兜率寺 |
| **20** | **江宁方山 (平顶火山 · 定林寺斜塔)** | `(455, 535)` | 平顶茶园火山台地、白色气象雷达圆顶、依山定林寺与 7.59°斜塔 |
| **21** | **南京禄口国际机场 (T1/T2)** | `(239, 675)` | 展翼双曲金属双航站楼、空管塔台雷达与 4F 双跑道起降客机 |
| **22** | **栖霞山 · 栖霞古寺 & 隋代舍利塔** | `(790, -380)` | 420+棵满山红枫层林尽染、千年栖霞寺、五级八角隋代白石舍利塔 |
| **23** | **总统府 · 长江路门楼** | `(147, 4)` | 三拱八柱、金字门额、石狮与一段中轴院落 |
| **24** | **大报恩寺遗址公园 · 大报恩塔** | `(43, 265)` | 九层八角玻璃塔、钢架、翼板与渐变夜灯 |
| **25** | **阅江楼 · 狮子山** | `(-53, -228)` | 金瓦绿边、重檐、翼楼与山前石阶 |
| **26** | **雨花台风景区** | `(9, 307)` | 纪念碑、松柏步道、石阶与倒影池 |
| **27** | **南京大学 · 鼓楼校区** | `(-43, -45)` | 北大楼、十字脊与红星、爬山虎、东大楼和西大楼 |
| **28** | **东南大学 · 四牌楼校区** | `(46, -46)` | 大礼堂铜穹顶、爱奥尼柱廊、涌泉池与南门 |
| **29** | **南京航空航天大学 · 明故宫校区** | `(192, 68)` | 南京航空航天馆、室外机坪、御河石桥与航空史景墙 |
| **30** | **南京理工大学 · 孝陵卫校区** | `(427, 182)` | 二道门、校名石、二号路与水杉林下的二月兰 |
| **31** | [灵谷景区](https://yuhangwu97.github.io/open-nanjing-3d/?spot=linggu_temple) | `(735, -98)` | 无梁殿 · 灵谷塔 |
| **32** | [紫金山天文台科普园区](https://yuhangwu97.github.io/open-nanjing-3d/?spot=zijin_observatory) | `(442, -148)` | 观测圆顶 · 浑仪 |
| **33** | [中山陵音乐台](https://yuhangwu97.github.io/open-nanjing-3d/?spot=music_stage) | `(628, 30)` | 回音壁 · 月牙池 |
| **34** | [琵琶湖](https://yuhangwu97.github.io/open-nanjing-3d/?spot=pipa_lake) | `(296, -32)` | 姊妹湖 · 明城墙 |
| **35** | [江宁织造博物馆](https://yuhangwu97.github.io/open-nanjing-3d/?spot=jiangning_weaving_museum) | `(96, -12)` | 曹府戏苑 · 屋顶花园 |
| **36** | [瞻园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=zhanyuan) | `(32, 107)` | 静妙堂 · 太湖石 |
| **37** | [白鹭洲公园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=bailuzhou_park) | `(252, 236)` | 春在阁 · 水上花灯 |
| **38** | [愚园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=yuyuan) | `(-43, 110)` | 愚湖 · 粉墙花窗 |
| **39** | [颐和路历史文化街区](https://yuhangwu97.github.io/open-nanjing-3d/?spot=yihe_road) | `(-72, -117)` | 梧桐树影 · 民国公馆 |
| **40** | [清凉山公园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=qingliangshan) | `(-143, -112)` | 扫叶楼 · 银杏谷 |
| **41** | [莫愁湖公园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=mochou_lake) | `(-116, 167)` | 胜棋楼 · 海棠柳岸 |
| **42** | [江苏大剧院](https://yuhangwu97.github.io/open-nanjing-3d/?spot=jiangsu_grand_theatre) | `(-211, -43)` | 荷叶平台 · 水滴剧场 |
| **43** | [燕子矶公园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=yanziji) | `(255, -427)` | 临江峭壁 · 御碑亭 |
| **44** | [浦口火车站旧址](https://yuhangwu97.github.io/open-nanjing-3d/?spot=pukou_station) | `(-402, -390)` | 风雨廊 · 背影月台 |
| **45** | [珍珠泉风景区](https://yuhangwu97.github.io/open-nanjing-3d/?spot=pearl_spring) | `(-645, -529)` | 泉眼涌珠 · 镜山湖 |
| **46** | [金牛湖风景区](https://yuhangwu97.github.io/open-nanjing-3d/?spot=jinniu_lake) | `(667, -886)` | 金牛山 · 湖上扬帆 |
| **47** | [恋山坝上草原](https://yuhangwu97.github.io/open-nanjing-3d/?spot=lian_shan) | `(-146, -859)` | 三峰草甸 · 山脊小径 |
| **48** | [桂子山石柱林景区](https://yuhangwu97.github.io/open-nanjing-3d/?spot=guizi_mountain) | `(494, -837)` | 玄武岩 · 柱状节理 |
| **49** | [南京市红山森林动物园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=hongshan_zoo) | `(123, -320)` | 大熊猫馆 · 林间栖架 |
| **50** | [阳山碑材](https://yuhangwu97.github.io/open-nanjing-3d/?spot=yangshan_stele) | `(864, -76)` | 明代采石场 · 三块碑材 |
| **51** | [汤山国家地质公园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=tangshan) | `(995, 66)` | 猿人洞 · 地质岩层 |
| **52** | [金陵小城·燕集里](https://yuhangwu97.github.io/open-nanjing-3d/?spot=jinling_town) | `(-218, 631)` | 文心馆 · 凌霄台 |
| **53** | [天生桥景区](https://yuhangwu97.github.io/open-nanjing-3d/?spot=tiansheng_bridge) | `(488, 744)` | 胭脂河 · 凿石留桥 |
| **54** | [无想山国家森林公园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=wuxiang_mountain) | `(391, 913)` | 山顶天池 · 竹海 |
| **55** | [石臼湖特大桥](https://yuhangwu97.github.io/open-nanjing-3d/?spot=shijiu_bridge) | `(129, 859)` | S9 水上列车 · 天空之镜 |
| **56** | [高淳老街](https://yuhangwu97.github.io/open-nanjing-3d/?spot=gaochun_old_street) | `(-92, 934)` | 一字街 · 胭脂石路 |
| **57** | [固城湖水慢城](https://yuhangwu97.github.io/open-nanjing-3d/?spot=gucheng_lake) | `(-286, 875)` | 千亩荷园 · 水杉大道 |
| **58** | [江北研创园](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=research_park) | `(-756, 180)` | 孵鹰大厦 · 空中连桥 |
| **59** | [南京生物医药谷](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=medicine_valley) | `(-510, -683)` | 风帆双塔 · 水景广场 |
| **60** | [象山湖公园](https://yuhangwu97.github.io/open-nanjing-3d/?route=north&spot=xiangshan_lake) | `(-867, -366)` | 亲水平台 · 祈福长廊 |

参照[建模资料](docs/landmarks.md#园林与山湖)了解景观取舍，或在[景点清单](LANDMARKS_WISHLIST.md)提出新的地点。

---

## 🚀 快速开始 (Quick Start)

### 环境要求
- [Node.js](https://nodejs.org/) v18.0.0 或更高版本
- 现代支持 WebGL 2.0 的浏览器 (Chrome / Edge / Safari / Firefox)

### 安装与运行
```bash
# 1. 克隆代码仓库
git clone https://github.com/yuhangwu97/open-nanjing-3d.git
cd open-nanjing-3d

# 2. 安装依赖包
npm install

# 3. 启动本地开发服务 (带热重载)
npm run dev

# 4. 构建生产包 (自动输出到 dist/ 目录)
npm run build
```

---

## 🛠️ 一键新建景点脚手架 (Scaffolding Tool)

我们编写了开箱即用的命令行工具，帮助你 3 秒生成规范的景点模版：

```bash
# 用法: npm run new:landmark <景点名称> [英文标识]
npm run new:landmark "灵谷寺" linggu_temple
```

执行后将自动生成 `src/landmarks/yuejiang_tower.js`，包含标准的基座、主体、中式飞檐与动画注册骨架。

---

## 🤝 参与贡献 (Contributing)

我们非常欢迎不同领域的贡献者：
1. **3D 代码开发者**：利用项目内置的古建构件工具（斗拱、飞檐、重檐、琉璃瓦等）使用 Three.js 参数化代码建模。
2. **3D 建模师 (Blender / C4D)**：制作轻量化 `.glb` 模型（控制在 3MB 内）放置于 `public/models/`。
3. **文旅与摄影达人**：丰富 `src/data/spots.js` 的门票时段、避坑攻略与最佳拍摄机位，或在 `src/data/routes.js` 策划特色主题路线。

详细规范请参阅 **[🤝 完整贡献者指南 (CONTRIBUTING.md)](CONTRIBUTING.md)**。

---

## 🧰 技术栈 (Tech Stack)

- **3D 渲染引擎**：[Three.js](https://threejs.org/) (r160)
- **构建工具**：[Vite](https://vitejs.dev/) 6.x
- **UI 样式设计**：原生 CSS、响应式布局与内联 SVG
- **工作流与部署**：GitHub Actions + GitHub Pages
- **编程语言**：现代标准 JavaScript (ES Modules)

---

## 📄 开源协议 (License)

本项目基于 [MIT 协议](LICENSE) 开源。欢迎个人学习、非商业文旅宣传与开源二创，使用时请保留原作者信息。

---

<div align="center">
  <b>金陵一梦三千里，六朝烟雨入画来。</b><br>
  Designed & Maintained with ❤️ by <a href="https://github.com/yuhangwu97">@yuhangwu97</a> & Community Contributors.
</div>
