export const ROUTES_DB = {
      all: {
        id: 'all',
        title: '🌟 金陵三十景',
        subtitle: '主城文博 · 鸡鸣寺紫峰 · 栖霞红枫 · 河西江北 · 南站机场 · 名山圣境',
        stops: [
          'laoshan', 'bridge', 'yuejiang_tower', 'xuanwu', 'jiming', 'zifeng', 'qixiashan', 'zhongshan', 'mingxiaoling', 'meiling', 'nanbo', 'presidential_palace',
          'fuzimiao', 'citywall', 'baoen_temple', 'yuhuatai', 'nanzhan', 'fangshan', 'niushoushan', 'lukou_airport',
          'yuzui', 'fifthbridge', 'qingao', 'aoti', 'qingao_arena', 'memorial',
          'nju', 'seu', 'nuaa', 'njust'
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
        subtitle: '栖霞山 → 中山陵 → 明孝陵 → 美龄宫 → 南京博物院 → 总统府 → 玄武湖 → 古鸡鸣寺 → 夫子庙大广场 → 中华门瓮城',
        stops: ['qixiashan', 'zhongshan', 'mingxiaoling', 'meiling', 'nanbo', 'presidential_palace', 'xuanwu', 'jiming', 'fuzimiao', 'citywall'],
        color: 0x3b82f6,
        tip: '从南京博物院往西，到长江路看总统府的三拱门楼。再从玄武湖回望鸡鸣寺和紫峰大厦。'
      },
      modern: {
        id: 'modern',
        title: '🏙️ 摩天双城与跨江天际线',
        subtitle: '紫峰大厦 → 奥体中心 → 青奥双塔&南京眼 → 长江五桥 → 鱼嘴灯塔 → 青奥体育馆 → 长江大桥',
        stops: ['zifeng', 'aoti', 'qingao', 'fifthbridge', 'yuzui', 'qingao_arena', 'bridge'],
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
