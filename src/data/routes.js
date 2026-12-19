import { tourSpots } from './tours.js';

export const ROUTES_DB = {
      all: {
        id: 'all',
        title: '🌟 南京全城漫游',
        subtitle: '主城文博 · 鸡鸣寺紫峰 · 栖霞红枫 · 河西江北 · 南站机场 · 名山圣境',
        stops: [
          'laoshan', 'bridge', 'yuejiang_tower', 'xuanwu', 'jiming', 'zifeng', 'qixiashan', 'zhongshan', 'mingxiaoling', 'meiling', 'nanbo', 'presidential_palace',
          'fuzimiao', 'citywall', 'baoen_temple', 'yuhuatai', 'nanzhan', 'fangshan', 'niushoushan', 'lukou_airport',
          'yuzui', 'fifthbridge', 'qingao', 'aoti', 'qingao_arena', 'memorial',
          'nju', 'seu', 'nuaa', 'njust', ...Object.keys(tourSpots)
        ],
        color: 0xf59e0b,
        tip: '从江北到城南，选择一站查看建筑和取景机位。'
      },
      campus: {
        id: 'campus',
        title: '🎓 金陵学府',
        subtitle: '南大鼓楼 → 东大四牌楼 → 南航明故宫 → 南理工孝陵卫',
        stops: ['nju', 'seu', 'nuaa', 'njust'],
        color: 0x8d50ab,
        tip: '沿线向东，从北大楼和大礼堂看起，经过航空航天馆，到水杉林下赏二月兰。每站都可以切换到街面漫游。',
      },
      garden: {
        id: 'garden',
        title: '🍃 金陵园林',
        subtitle: '从颐和路到白鹭洲，走进七处公馆、山林和水院',
        stops: ['yihe_road', 'qingliangshan', 'mochou_lake', 'yuyuan', 'zhanyuan', 'bailuzhou_park', 'jiangning_weaving_museum'],
        color: 0x53753d,
        tip: '从愚园的月洞门望向湖面，再到瞻园看叠石。最后去长江路，找一找江宁织造博物馆屋顶上的小园林。',
      },
      north: {
        id: 'north',
        title: '⛵ 山野江北',
        subtitle: '过长江大桥，看江北园区、老山湖景与六合山野',
        stops: [
          'hongshan_zoo', 'yanziji', 'bridge', 'pukou_station', 'qingao_arena', 'research_park',
          'xiangshan_lake', 'laoshan', 'pearl_spring', 'medicine_valley',
          'lian_shan', 'guizi_mountain', 'jinniu_lake',
        ],
        color: 0x237e94,
        tip: '过江到浦口老站，沿江往西南看青奥体育馆和研创园。再折向北，沿象山湖登老山，经过珍珠泉和医药谷，最后去六合看草甸、石柱林和金牛湖。',
      },
      south: {
        id: 'south',
        title: '🏞️ 南郊山湖',
        subtitle: '从汤山到高淳，沿着山石、湖泊和老街向南',
        stops: ['yangshan_stele', 'tangshan', 'jinling_town', 'tiansheng_bridge', 'wuxiang_mountain', 'shijiu_bridge', 'gaochun_old_street', 'gucheng_lake'],
        color: 0x357061,
        tip: '从阳山的巨大石料看起，经过胭脂河的天生桥，到石臼湖找水上列车。老街与水慢城都在高淳。',
      },
      hub: {
        id: 'hub',
        title: '🚄 空铁门户与金陵名山圣境线',
        subtitle: '禄口国际机场 → 南京南站 → 方山斜塔 → 牛首山 → 中华门城墙 → 古鸡鸣寺 → 紫峰大厦 → 老山 → 栖霞山',
        stops: ['lukou_airport', 'nanzhan', 'fangshan', 'niushoushan', 'citywall', 'jiming', 'zifeng', 'laoshan', 'qixiashan'],
        color: 0xa855f7,
        tip: '💡 <b>空铁枢纽与名山古塔精华线</b>：从禄口国际机场T1/T2出发，经南京南站平挑金顶枢纽，探访江宁方山7.59°定林寺斜塔、牛首山佛顶宫，再入中华门瓮城、古鸡鸣寺药师塔与450米玻璃蓝紫峰大厦，远眺江北老山与东北临江【栖霞山隋代舍利塔】！'
      },
      classic: {
        id: 'classic',
        title: '🔥 钟山帝陵·栖霞红枫与文脉线',
        subtitle: '灵谷塔、音乐台与紫金山天文台，串起钟山到城南的文博之旅',
        stops: ['qixiashan', 'linggu_temple', 'music_stage', 'zhongshan', 'zijin_observatory', 'mingxiaoling', 'meiling', 'pipa_lake', 'nanbo', 'presidential_palace', 'xuanwu', 'jiming', 'fuzimiao', 'citywall'],
        color: 0x3b82f6,
        tip: '从南京博物院往西，到长江路看总统府的三拱门楼。再从玄武湖回望鸡鸣寺和紫峰大厦。'
      },
      modern: {
        id: 'modern',
        title: '🏙️ 摩天双城与跨江天际线',
        subtitle: '紫峰大厦 → 江苏大剧院 → 奥体中心 → 青奥双塔&南京眼 → 长江五桥 → 鱼嘴灯塔 → 青奥体育馆 → 长江大桥',
        stops: ['zifeng', 'jiangsu_grand_theatre', 'aoti', 'qingao', 'fifthbridge', 'yuzui', 'qingao_arena', 'bridge'],
        color: 0x06b6d4,
        tip: '💡 <b>感受现代化国际金陵</b>：从450米蓝宝石玻璃蓝紫峰大厦出发，纵览河西奥体双红斜拱、扎哈青奥双塔与南京眼、鱼嘴灯塔落日，再跨长江五桥打卡江北“江鸥展翅”青奥体育馆与下关长江大桥。'
      },
      culture: {
        id: 'culture',
        title: '🙏 古城寻迹 · 城墙、楼阁与古塔',
        subtitle: '大屠杀纪念馆 → 古鸡鸣寺药师塔 → 玄武湖明城墙 → 阅江楼 → 栖霞古寺舍利塔 → 中华门瓮城 → 大报恩寺 → 雨花台 → 牛首山佛顶宫 → 方山斜塔 → 老山兜率寺',
        stops: ['memorial', 'jiming', 'xuanwu', 'yuejiang_tower', 'qixiashan', 'citywall', 'baoen_temple', 'yuhuatai', 'niushoushan', 'fangshan', 'laoshan'],
        color: 0x10b981,
        tip: '从台城看湖岸，再到狮子山看阅江楼。切换到城南，比较中华门的砖石轮廓和大报恩寺塔的玻璃结构。'
      },
      night: {
        id: 'night',
        title: '🌙 夜泊秦淮与金陵璀璨夜景线',
        subtitle: '古鸡鸣寺药师塔 → 紫峰大厦 → 夫子庙大广场&画舫 → 中华门瓮城 → 大报恩寺 → 南京南站 → 奥体双红拱 → 青奥南京眼',
        stops: ['jiming', 'zifeng', 'fuzimiao', 'citywall', 'baoen_temple', 'nanzhan', 'aoti', 'qingao'],
        color: 0xec4899,
        tip: '已切换至夜游。沿秦淮河看画舫与照壁，过中华门欣赏大报恩寺塔的灯光，再向河西看双塔。'
      }
    };
