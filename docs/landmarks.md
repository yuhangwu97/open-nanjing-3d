# 景点怎么画

沙盘为每座建筑留出观察空间，压缩了地标之间的距离。点开导览中的「主城定位」可以查看地图上的位置和周边道路。86 个定位点中有 18 处带街面模型，其中 14 处直接复用沙盘模型，钟山四处另按路网尺度布置。[底图范围和坐标说明](../public/map/README.md)

## 钟山四景

- **中山陵**。用离线底图上祭堂、碑亭和陵门的轮廓中心确定朝向。从广场到祭堂共 392 级，按 70 米高差、约 700 米平距布置。第六、七层平台分别放置铜鼎和石狮。总量见[中山陵园管理局景区介绍](https://zschina.nanjing.gov.cn/fjms/jqjd/zsljq/)，分段参考[中山陵石阶与平台资料，第 17 页](https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web2678/site/attach/0/88634ed1db70493b9f6b7d552c3f3829.pdf#page=17)。街面按每级 0.168 米建模，余下高差分配在墓道。各段进深和平台间距为估算值。
- **明孝陵**。把路网默认视点从享殿移到北面的方城，保留「孝陵殿」视角和两者之间的内红门。方城宽 75.26 米、深 30.9 米，前后墙高差 8.12 米，券洞内用 54 级踏步衔接宝城。参考[南京地方志的方城尺寸](https://dfz.nanjing.gov.cn/ztzl/njzj/szcs/200806/P020210517585259435810.pdf#page=38)和[明楼修缮资料](https://zschina.nanjing.gov.cn/lyzx/202607/t20260703_5871077.html)。
- **美龄宫**。依据[官邸立面和构件介绍](https://zschina.nanjing.gov.cn/lyzx/202608/t20260821_5897747.html)表现三层外墙、绿琉璃重檐歇山顶和 34 根望柱。凤纹只保留凤首、羽翼和尾部的轮廓。
- **音乐台**。在[半圆形剧场与半月池](https://zschina.nanjing.gov.cn/zfxxgk/zfxxgkml/202408/t20240812_4737345.html)外侧铺设放射状草坡与紫藤廊，按[照壁装饰介绍](https://zschina.nanjing.gov.cn/lyzx/202607/t20260715_5877393.html)添加回纹和三处龙首。鸽群沿椭圆飞行。

建筑和步行相机共用 [局部坐标与高度函数](../src/data/zhongshan.js)。地图测算的朝向、坡地、树木和步道经过简化。沙盘仍压缩间距，街面模型用于体验室外空间，不提供实地导航或建筑内部复原。

## 从轮廓认建筑

| 景点 | 在画面里找什么 | 参考资料 |
| --- | --- | --- |
| [中华门](https://yuhangwu97.github.io/open-nanjing-3d/?spot=citywall) | 正面保留敞开的城台，将四道门做成可透视的拱券。主城台背面和两侧的藏兵洞以浅拱表现，未建内部空间。 | [南京市文旅局介绍的城台格局与城楼沿革](https://wlj.nanjing.gov.cn/ztzl/mcq/gzqk/202302/t20230228_3838766.html) |
| 长干桥 | 桥上分出车行道与两侧人行道，桥下保留八跨的节奏。桥长和跨距按沙盘水面压缩。 | [南京地方志《城市桥梁》](https://dfz.nanjing.gov.cn/ztzl/njzj/szcs/201003/P020210517531284843988.pdf#page=106) |
| [老山](https://yuhangwu97.github.io/open-nanjing-3d/?spot=laoshan) | 从林间公路往上看，老鹰山瞭望塔有五层，六面都有连续的围栏。山脊采用程序生成的地形。 | [南京老山国家森林公园的瞭望塔介绍](https://www.laoshanpark.com/nd.jsp?id=49) |
| [南京博物院](https://yuhangwu97.github.io/open-nanjing-3d/?spot=nanbo) | 在月台看历史馆宽大的屋面和九开间前廊。 | [南京博物院老大殿修缮记录](https://www.njmuseum.org.cn/zh/articleDetails?id=380438) |
| [中山陵](https://yuhangwu97.github.io/open-nanjing-3d/?spot=zhongshan) | 沿台阶望向祭堂，正面三扇拱门的中门较高，门额上有金色题字。 | [南京地方志中的祭堂立面](https://dfz.nanjing.gov.cn/ztzl/njzj/szcs/200806/P020210517585259435810.pdf#page=128) |
| [江东门纪念馆](https://yuhangwu97.github.io/open-nanjing-3d/?spot=memorial) | 从悼念广场看灾难之墙、左侧的十字形标志碑与右侧人数铭文，保留主要中文题字。 | [纪念馆对灾难之墙的介绍](https://www.19371213.com.cn/information/news/201807/t20180712_2232683.html) |
| [南京长江大桥](https://yuhangwu97.github.io/open-nanjing-3d/?spot=bridge) | 桥头堡窗口、三面红旗和桥面玉兰灯，靠近后可以看到双层桥梁与列车。 | [南京市档案馆的大桥档案](https://dag.nanjing.gov.cn/dawh/dags/202404/t20240418_4211846.html) |
| [夫子庙](https://yuhangwu97.github.io/open-nanjing-3d/?spot=fuzimiao) | 从水面辨认天下文枢牌坊、棂星门和大成殿，岸边保留文德桥和照壁。 | [夫子庙景区导览](https://www.njfzm.net/fzm-website/scenic/) |
| [栖霞山](https://yuhangwu97.github.io/open-nanjing-3d/?spot=qixiashan) | 寺院和明镜湖落在山麓，舍利塔在旁，树冠随坡度分布。 | [好客南京的栖霞山介绍](https://www.hknj.cn/home/spot/spot_show/spotid/17) |
| [江北青奥体育公园](https://yuhangwu97.github.io/open-nanjing-3d/?spot=qingao_arena) | 可以分别看体育馆和带跑道的体育场。屋面接缝、座位和外墙斜撑均为简化表现。 | [南京市体育局的场馆介绍](https://sports.nanjing.gov.cn/ztzl/njtyxfxcj/jscg/202307/t20230724_3969398.html) |

## 复用模型时

- 在建筑本地坐标内添加门窗、栏杆或标牌。街面模型会复制同一组构件并应用场地朝向与比例。
- 沙盘中的护城河与长干桥只在沙盘显示，街面保留底图水系和路面。
- 摄像机与标注使用沙盘坐标。地标中心、街面落点、地铁出入口和步行范围单独校准。
