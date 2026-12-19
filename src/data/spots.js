import * as THREE from 'three';
import { tourSpots } from './tours.js';
import { campusSpots } from './campuses.js';
import { onLaoshan } from './jiangbei.js';

export const SPOTS_DB = {
      yuhuatai: {
        id: 'yuhuatai',
        name: '雨花台风景区 · 烈士纪念碑',
        icon: '🌲',
        badge: '纪念中轴 · 倒影池',
        pinPos: new THREE.Vector3(9, 21, 307),
        routeNodePos: new THREE.Vector3(9, 9, 307),
        tags: ['雨花台区', '雨花台烈士陵园', '雨花台烈士纪念碑', '倒影池'],
        duration: '约 1 小时',
        ticket: '以园区公告为准',
        bestTime: '上午',
        defaultCam: { cam: [-12, 21, 355], look: [9, 8, 307] },
        subViews: [
          { label: '🌲 松柏与石阶', cam: [9, 5, 332], look: [9, 8, 307] },
          { label: '◫ 碑身题字', cam: [12, 10, 323], look: [9, 10, 307] },
          { label: '◇ 纪念中轴与倒影池', cam: [-10, 34, 373], look: [9, 3, 328] }
        ],
        highlights: [
          '<b>纪念碑</b> 从南向北看，金色碑名沿石质碑身竖向排列，两侧松柏围合出一条安静的步道。',
          '<b>倒影池</b> 抬高视角，可以看到池水、台阶和纪念碑在同一条轴线上。'
        ],
        tips: '进入主城路网，往南可找到雨花台烈士纪念馆，向东可看到雨花石博物馆。'
      },
      presidential_palace: {
        id: 'presidential_palace',
        name: '总统府 · 长江路门楼',
        icon: '🏛️',
        badge: '三拱门楼 · 中轴院落',
        pinPos: new THREE.Vector3(147, 12, 4),
        routeNodePos: new THREE.Vector3(147, 10, 4),
        tags: ['中国近代史遗址博物馆', '民国建筑', '长江路'],
        duration: '1.5–2 小时',
        ticket: '以博物馆公告为准',
        bestTime: '午后看门楼立面',
        defaultCam: { cam: [139, 8, 31], look: [147, 4.5, 4] },
        subViews: [
          { label: '🏛️ 长江路正面', cam: [147, 4, 29], look: [147, 4.5, 4] },
          { label: '🔍 门额与立柱', cam: [141, 6, 14], look: [147, 5.8, 5.8] },
          { label: '🌳 门后的院落', cam: [165, 28, 12], look: [147, 1, -8] },
          { label: '🏙️ 门楼与天际线', cam: [161, 9, 28], look: [147, 5, 4] }
        ],
        highlights: [
          '<b>沿街的三道拱门</b> 从长江路正面看，石柱分隔出三座券门。移近镜头，能看到门额上方逐级抬高的女儿墙。',
          '<b>院落中轴</b> 把视角升到门楼上方，沿中间的拱门向北望，比较浅色门楼与院内深色屋面的轮廓。'
        ],
        tips: '切到街面，沿长江路横向走几步，看看近处的石柱和远处的屋脊怎样错开。'
      },

      baoen_temple: {
        id: 'baoen_temple',
        name: '大报恩寺遗址公园 · 大报恩塔',
        icon: '✨',
        badge: '玻璃塔身 · 九层檐影',
        pinPos: new THREE.Vector3(43, 44, 265),
        routeNodePos: new THREE.Vector3(43, 25, 265),
        tags: ['琉璃塔', '长干里', '大报恩寺塔', '中华门外'],
        duration: '1.5–2 小时',
        ticket: '以遗址公园公告为准',
        bestTime: '傍晚看塔身亮灯',
        defaultCam: { cam: [96, 35, 322], look: [43, 19, 265] },
        subViews: [
          { label: '✨ 玻璃塔全景', cam: [72, 26, 328], look: [43, 20, 265] },
          { label: '🔍 八角檐与塔顶', cam: [56, 38, 282], look: [43, 35, 265] },
          { label: '🏯 隔塔望中华门', cam: [86, 45, 327], look: [36, 17, 259] },
          { label: '🌿 俯看塔基', cam: [25, 30, 281], look: [43, 3, 265] }
        ],
        highlights: [
          '<b>透光的塔身</b> 这里表现的是遗址公园里的现代塔。沿着玻璃外层，可以看到塔身的棱线和层层挑出的翼板。',
          '<b>城南的夜色</b> 将时间从下午滑到夜晚，看层层出檐和塔身的暖光怎样勾出八角轮廓。'
        ],
        tips: '从中华门向东南看，塔尖越过城墙。切换到街面后，抬头可以沿着檐口数层数。'
      },

      yuejiang_tower: {
        id: 'yuejiang_tower',
        name: '阅江楼 · 狮子山',
        icon: '🏯',
        badge: '金瓦朱柱 · 登高望江',
        pinPos: new THREE.Vector3(-53, 35, -228),
        routeNodePos: new THREE.Vector3(-53, 25, -228),
        tags: ['下关', '长江', '狮子山风景区'],
        duration: '1–1.5 小时',
        ticket: '以景区公告为准',
        bestTime: '晴日下午望江',
        defaultCam: { cam: [-87, 31, -160], look: [-50, 15, -228] },
        subViews: [
          { label: '🏯 正面看重檐', cam: [-50, 17, -176], look: [-50, 17, -228] },
          { label: '🔍 近看楼额', cam: [-62, 21, -203], look: [-53, 19, -225] },
          { label: '🌊 大桥与江面', cam: [-8, 46, -173], look: [-65, 16, -235] },
          { label: '🌳 山顶楼群', cam: [-12, 54, -236], look: [-50, 11, -228] }
        ],
        highlights: [
          '<b>金瓦朱柱</b> 顺着主楼的檐角向两边看，层叠的屋顶在翼楼上方逐渐降低。',
          '<b>狮子山上望江</b> 拉远镜头，让屋脊、大桥与江面出现在同一画面里。'
        ],
        tips: '选「大桥与江面」看楼与江岸的位置关系，再转到正面观察每一层挑出的屋檐。'
      },

      bridge: {
        id: 'bridge',
        icon: '🌉',
        name: '南京长江大桥',
        badge: '公铁双层桥 · 玉兰花灯',
        pinPos: new THREE.Vector3(-145, 45, -315),
        routeNodePos: new THREE.Vector3(-145, 25, -263),
        tags: ['桥头堡', '公铁两用桥', '玉兰灯'],
        duration: '1.5 - 2 小时',
        ticket: '免费开放 (全天可登桥)',
        bestTime: '17:00-19:00 (日落亮灯)',
        defaultCam: { cam: [-52, 76, -159], look: [-145, 21, -310] },
        subViews: [
          { label: '南桥头堡与红旗', cam: [-108, 42, -232], look: [-145, 28, -265] },
          { label: '公路、铁路与江轮', cam: [-95, 24, -300], look: [-150, 18, -320] },
          { label: '双曲拱引桥', cam: [-65, 85, -210], look: [-145, 18, -315] },
          { label: '桥面玉兰灯', cam: [-145, 29, -235], look: [-145, 26, -345] }
        ],
        highlights: [
          '<b>桥头堡</b>　楼顶三面红旗向江面展开。沿着横向窗带往下看，浅色的桥头堡正好框住了车道。',
          '<b>上下两层</b>　站在桥侧能看见列车从公路桥面下方驶过。再放低视角，桥墩之间还会有江轮穿行。'
        ],
        tips: '切到桥面视角看成排的玉兰灯。也可以选「骑车过江」，从南桥头一路骑到对岸。'
      },

      fifthbridge: {
        id: 'fifthbridge',
        icon: '🛣️',
        name: '南京长江五桥 & 江心洲',
        badge: '三座桥塔 · 江心洲',
        pinPos: new THREE.Vector3(-382.5, 64, 215),
        routeNodePos: new THREE.Vector3(-382.5, 20, 215),
        tags: ['江心洲长江大桥', '三座桥塔', '斜拉索'],
        duration: '1.5 - 2 小时',
        ticket: '免费 (江心洲环岛绿道与粉黛花海)',
        bestTime: '16:30-18:30 (江堤橘子海日落)',
        defaultCam: { cam: [-280, 86, 391], look: [-382, 30, 215] },
        subViews: [
          { label: '跨江全景', cam: [-382.5, 78, 310], look: [-382.5, 16, 215] },
          { label: '俯瞰江心洲', cam: [-235, 115, 215], look: [-364, 8, 142] },
          { label: '河西引桥', cam: [-215, 28, 258], look: [-240, 10, 215] },
          { label: '扇形斜拉索', cam: [-345, 24, 215], look: [-425, 42, 215] }
        ],
        highlights: [
          '<b>三座桥塔</b>　远看桥塔像三根竖线。把视角转到桥身侧面，每座塔向两侧分出的拉索就会展开。',
          '<b>江心洲</b>　沿桥向东望，绿地沿着江岸延伸，水面在洲头分开。'
        ],
        tips: '从跨江全景切到斜拉索近景，顺着索面找到中央分隔带。'
      },

      memorial: {
        id: 'memorial',
        icon: '🕯️',
        name: '侵华日军南京大屠杀遇难同胞纪念馆',
        badge: '铭记历史 · 珍爱和平',
        pinPos: new THREE.Vector3(-131, 22, -44),
        routeNodePos: new THREE.Vector3(-131, 8, -44),
        tags: ['江东门', '灾难之墙', '悼念广场', '和平公园'],
        duration: '2 - 3 小时',
        ticket: '免费 (需提前1-7天公众号实名预约)',
        bestTime: '08:30-16:30 (周一闭馆)',
        defaultCam: { cam: [-105, 32, 23], look: [-131, 5, -44] },
        subViews: [
          { label: '展厅与雕塑', cam: [-86, 22, -21], look: [-111, 6, -40] },
          { label: '灾难之墙与悼念广场', cam: [-124, 18, -11], look: [-133, 5, -40] },
          { label: '和平公园', cam: [-158, 24, -7], look: [-161, 10, -44] },
          { label: '江东门周边', cam: [-41, 105, 61], look: [-141, 8, 1] }
        ],
        highlights: [
          '<b>灾难之墙</b>　墙左侧立着十字形标志碑。沿着墙体向右，可以看到遇难者人数「300000」。',
          '<b>悼念广场</b>　浅色的石子铺地、枯树、钟架和水池依次展开。广场的另一端是和平公园。'
        ],
        tips: '选择「灾难之墙与悼念广场」，可近看墙面与标志碑。'
      },

      aoti: {
        id: 'aoti',
        icon: '🏟️',
        name: '南京奥体中心',
        badge: '体育场的红色双拱',
        pinPos: new THREE.Vector3(-158, 40, 50),
        routeNodePos: new THREE.Vector3(-158, 16, 50),
        tags: ['河西', '红色双拱', '马鞍形屋盖'],
        duration: '1.5 - 2.5 小时',
        ticket: '外场与彩虹健身跑道免费开放',
        bestTime: '17:30-21:00 (红色双拱亮灯)',
        defaultCam: { cam: [-70, 67, 130], look: [-158, 15, 50] },
        subViews: [
          { label: '主体育场红拱', cam: [-96, 38, 101], look: [-158, 16, 50] },
          { label: '足球场与跑道', cam: [-158, 72, 93], look: [-158, 4, 50] },
          { label: '看台外侧台阶', cam: [-110, 26, 87], look: [-158, 8, 50] },
          { label: '周边场馆', cam: [-123, 36, 3], look: [-158, 10, 20] }
        ],
        highlights: [
          '<b>红色双拱</b>　从场外看，两道红拱轮廓向外倾斜。细长的吊索在拱下排开，连接浅色屋面。',
          '<b>看台上方</b>　从高处能看见屋面在长轴两端抬起，放射状的钢肋一直延伸到内圈采光带。'
        ],
        tips: '从红拱近景切到球场俯视，观察屋盖内圈的起伏。'
      },

      qingao: {
        id: 'qingao',
        icon: '🏙️',
        name: '青奥双塔 & 南京眼步行桥',
        badge: '青奥双塔 · 南京眼步行桥',
        pinPos: new THREE.Vector3(-195, 86, 140),
        routeNodePos: new THREE.Vector3(-195, 18, 140),
        tags: ['青奥双塔', '南京眼', '江心洲'],
        duration: '2 - 2.5 小时',
        ticket: '南京眼与江心洲滨江绿道免费开放',
        bestTime: '18:00-21:00 (蓝调时刻与霓虹夜景)',
        defaultCam: { cam: [-128, 64, 282], look: [-201, 38, 137] },
        subViews: [
          { label: '双塔幕墙', cam: [-142, 38, 184], look: [-195, 34, 137] },
          { label: '南京眼步行桥', cam: [-292, 24, 188], look: [-292, 10, 140] },
          { label: '从江心洲回望双塔', cam: [-332, 16, 140], look: [-195, 36, 140] },
          { label: '滨江全景', cam: [-155, 96, 250], look: [-285, 16, 180] }
        ],
        highlights: [
          '<b>青奥双塔</b>　两座塔楼一高一低，白色斜网格沿深色玻璃向上收窄。两片斜切的塔顶朝向不同。',
          '<b>南京眼</b>　从江心洲方向回看，两道斜环框住了对岸的双塔。桥下是夹江。'
        ],
        tips: '切换到「从江心洲回望双塔」，再沿步行桥看向河西。'
      },

      yuzui: {
        id: 'yuzui',
        icon: '🗼',
        name: '鱼嘴湿地公园',
        badge: '长江落日 · 红白灯塔',
        pinPos: new THREE.Vector3(-265, 32, 374),
        routeNodePos: new THREE.Vector3(-255, 10, 365),
        tags: ['鱼嘴湿地公园', '红白灯塔', '沿江栈道'],
        duration: '1.5 - 2 小时',
        ticket: '免费开放 (全天可游览)',
        bestTime: '17:00-18:45 (绝美落日与晚霞)',
        defaultCam: { cam: [-198, 36, 415], look: [-260, 12, 370] },
        subViews: [
          { label: '红白灯塔', cam: [-222, 18, 398], look: [-265, 14, 374] },
          { label: '湿地木栈道', cam: [-305, 28, 415], look: [-255, 8, 370] },
          { label: '向北望五桥', cam: [-268, 20, 398], look: [-325, 24, 215] },
          { label: '洲头与江面', cam: [-185, 68, 425], look: [-265, 10, 365] }
        ],
        highlights: [
          '<b>红白灯塔</b>　塔身向上收窄，顶部灯室外有一圈检修栏。塔脚的观江平台连着弯曲的木栈道。',
          '<b>江岸</b>　从栈道走向江边，草坡、洲头和远处的桥梁会依次出现在视野里。'
        ],
        tips: '想看灯塔的剪影，可以切到傍晚，再把视角放低。'
      },

      jiming: {
        id: 'jiming',
        icon: '🏯',
        name: '古鸡鸣寺 · 药师佛塔',
        badge: '鸡笼山南麓 · 七层八面药师佛塔',
        pinPos: new THREE.Vector3(101.5, 41, -140.5),
        routeNodePos: new THREE.Vector3(105, 12, -133),
        tags: ['山门', '毗卢宝殿', '药师佛塔', '鸡鸣寺路'],
        duration: '1.5 - 2 小时',
        ticket: '香花券 10 元 (含三支清香)',
        bestTime: '07:30-10:30 / 3月下旬樱花季',
        defaultCam: { cam: [88, 39, -49], look: [102, 17, -134] },
        subViews: [
          { label: '山门黄墙', cam: [102, 9, -82], look: [102, 6, -110] },
          { label: '药师佛塔', cam: [74, 30, -112], look: [102, 22, -138] },
          { label: '鸡鸣寺路', cam: [124, 11, -102], look: [110, 22, -138] },
          { label: '塔与玄武湖', cam: [50, 58, -41], look: [145, 17, -154] }
        ],
        highlights: [
          '<b>由南向北看山门</b>：山门后是沿山势上升的石阶，两侧黄墙向内折回，抬头能看到毗卢宝殿与塔尖。',
          '<b>药师佛塔</b>：七层八面，檐角悬铃。切换到塔身特写，能看到逐层收分的回廊和塔顶的金色相轮。'
        ],
        tips: '先选樱花大道看树梢上方的塔影，再切换到湖畔机位，看鸡鸣寺与玄武湖的相对位置。'
      },

      xuanwu: {
        id: 'xuanwu',
        icon: '🌊',
        name: '玄武湖景区 & 明城墙',
        badge: '环洲与翠洲 · 台城远眺',
        pinPos: new THREE.Vector3(225, 28, -165),
        routeNodePos: new THREE.Vector3(225, 8, -165),
        tags: ['玄武门', '环洲', '樱洲', '梁洲', '菱洲', '翠洲'],
        duration: '2.5 - 3.5 小时',
        ticket: '玄武湖五洲免费开放 / 台城城墙30元',
        bestTime: '15:00-18:00 (台城揽胜与泛舟赏夕阳)',
        defaultCam: { cam: [252, 102, -36], look: [225, 2, -165] },
        subViews: [
          { label: '五洲全景', cam: [218, 72, -82], look: [218, 4, -168] },
          { label: '台城与湖岸', cam: [235, 26, -78], look: [225, 9, -105] },
          { label: '翠洲长堤', cam: [288, 42, -112], look: [255, 5, -168] },
          { label: '隔湖望鸡鸣寺', cam: [250, 32, -184], look: [100, 23, -139] }
        ],
        highlights: [
          '<b>城墙与湖岸</b>：从台城上方望向湖面，顺着弯曲的堤岸寻找连接各洲的桥。',
          '<b>五洲六桥与古建雕花门窗升级</b>：湖中环洲（诺那塔、郭璞墩）、樱洲（重檐绿琉璃瓦藏经楼，饰以古建朱红雕花格扇窗）、梁洲、菱洲、翠洲由6座接地白玉石拱桥相连。'
        ],
        tips: '🚇 <b>经典游线</b>：先游览鸡笼山【古鸡鸣寺】，登【解放门台城明城墙】远眺“山水城林”，再步入玄武湖五洲十里烟柳。'
      },

      mingxiaoling: {
        id: 'mingxiaoling',
        icon: '🦌',
        name: '明孝陵 · 石象路 & 方城明楼',
        badge: '石象路 · 方城明楼',
        pinPos: new THREE.Vector3(395, 30, -14),
        routeNodePos: new THREE.Vector3(395, 10, 16),
        tags: ['神道', '石象路', '方城明楼', '宝顶'],
        duration: '2.5 - 3 小时',
        ticket: '成人票 70 元 (晨练06:30前免费)',
        bestTime: '10月下旬-11月下旬 (石象路秋色天花板)',
        defaultCam: { cam: [357, 41, 83], look: [395, 10, 4] },
        subViews: [
          { label: '方城与明楼', cam: [395, 22, 16], look: [395, 13, -20] },
          { label: '石象路', cam: [368, 18, 56], look: [398, 5, 36] },
          { label: '棂星门与金水桥', cam: [378, 22, 42], look: [395, 7, 8] },
          { label: '宝顶与山林', cam: [432, 54, 38], look: [395, 12, -18] }
        ],
        highlights: [
          '<b>石象路</b>　石兽沿着弯曲的神道成对排列。道路两侧的树冠在上方合拢，尽头转向陵宫。',
          '<b>方城与明楼</b>　穿过前院，先看到厚重的砖石城台和券洞。城台之上，明楼的红墙和黄色琉璃瓦从林前露出来。'
        ],
        tips: '从石象路切到方城，看看弯曲的神道怎样接上笔直的陵宫中轴。'
      },

      zhongshan: {
        id: 'zhongshan',
        icon: '🏛️',
        name: '中山陵 & 紫金山风景区',
        badge: '博爱坊 · 陵门 · 祭堂',
        pinPos: new THREE.Vector3(525, 48, -118),
        routeNodePos: new THREE.Vector3(525, 6, 8),
        tags: ['钟山', '博爱坊', '陵门', '祭堂'],
        duration: '2.5 - 3.5 小时',
        ticket: '中山陵免费 (需提前实名预约)',
        bestTime: '08:30-11:00 (光线清透人少)',
        defaultCam: { cam: [574, 72, 76], look: [525, 18, -65] },
        subViews: [
          { label: '从下向上看石阶', cam: [525, 6.2, -47.2], look: [525, 33, -125] },
          { label: '从顶部俯瞰平台', cam: [525, 30.2, -111.5], look: [525, 4, -40] },
          { label: '祭堂与华表', cam: [543, 36, -102], look: [525, 32, -124] },
          { label: '头陀岭', cam: [475, 86, -85], look: [505, 58, -165] }
        ],
        highlights: [
          '<b>陵道</b>　拾级而上，石阶与平台交替出现。从下向上仰望时，平台会藏在上一段台阶之后。',
          '<b>祭堂</b>　蓝色琉璃瓦下的三座拱门，中门略高。门楣上分别写着「民族」「民权」「民生」。'
        ],
        tips: '先向上看石阶，再从高处回望，比较平台在两个视角中的变化。'
      },

      meiling: {
        id: 'meiling',
        icon: '💎',
        name: '美龄宫 · 梧桐宝石项链',
        badge: '小红山官邸 · 梧桐树影',
        pinPos: new THREE.Vector3(545, 22, 82),
        routeNodePos: new THREE.Vector3(545, 8, 82),
        tags: ['小红山', '绿琉璃瓦', '回廊', '梧桐树'],
        duration: '1 - 1.5 小时',
        ticket: '门票 30 元/人',
        bestTime: '10月下旬-11月中旬 (深秋金黄)',
        defaultCam: { cam: [563, 41, 137], look: [545, 7, 79] },
        subViews: [
          { label: '梧桐项链全景', cam: [545, 84, 136], look: [545, 6, 79] },
          { label: '绿瓦主楼与汽车', cam: [567, 20, 104], look: [545, 9, 82] },
          { label: '陵园路梧桐', cam: [545, 10, 34], look: [545, 8, 72] },
          { label: '小红山全景', cam: [545, 48, 134], look: [530, 20, -55] }
        ],
        highlights: [
          '<b>树冠围合的项链</b>　俯瞰小红山，梧桐沿弧形道路排列，绿色琉璃瓦屋顶落在树冠围出的环内。',
          '<b>南侧回廊</b>　正面可以看见两层木窗、挑出的阳台和浅色栏杆。台阶下方是环形林带。'
        ],
        tips: '从空中看完梧桐项链，转到主楼近景找一找廊前的小汽车。'
      },

      nanbo: {
        id: 'nanbo',
        icon: '🏺',
        name: '南京博物院 · 老大殿',
        badge: '朱红廊柱 · 琉璃瓦屋顶',
        pinPos: new THREE.Vector3(280, 22, 72),
        routeNodePos: new THREE.Vector3(280, 8, 87),
        tags: ['南京博物院', '历史馆', '老大殿', '九开间'],
        duration: '3 - 4 小时',
        ticket: '免费 (需提前7天在官方小程序抢票)',
        bestTime: '09:00-17:00 (周一闭馆)',
        defaultCam: { cam: [265, 26, 134], look: [280, 8, 74] },
        subViews: [
          { label: '老大殿正面', cam: [280, 32, 124], look: [280, 9, 74] },
          { label: '柱列与额枋', cam: [280, 16, 108], look: [280, 9, 72] },
          { label: '石阶与月台', cam: [301, 20, 114], look: [280, 6, 84] },
          { label: '新旧展馆', cam: [257, 46, 134], look: [280, 8, 70] }
        ],
        highlights: [
          '<b>老大殿</b>　历史馆的宽檐向两侧舒展，正脊两端向上翘起。屋面下方，朱柱将前廊划出九个开间。',
          '<b>月台</b>　沿着正中石阶向上，两侧的浅色墙身逐渐退到深色门窗旁，院名匾额就在前廊中央。'
        ],
        tips: '转到正面，沿檐下数开间，两端靠石墙的各算一间。'
      },

      fuzimiao: {
        id: 'fuzimiao',
        icon: '🏮',
        name: '夫子庙 · 天下文枢大广场 & 十里秦淮',
        badge: '天下文枢 · 秦淮画舫',
        pinPos: new THREE.Vector3(145, 16, 188.5),
        routeNodePos: new THREE.Vector3(145, 6, 195),
        tags: ['秦淮河', '文德桥', '天下文枢', '大成殿'],
        duration: '2.5 - 3.5 小时',
        ticket: '天下文枢大广场免费 / 大成殿30元 / 画舫夜游100元',
        bestTime: '18:00-21:30 (华灯初上夜游秦淮)',
        defaultCam: { cam: [136, 31, 242], look: [145, 6, 180] },
        subViews: [
          { label: '天下文枢广场', cam: [145, 22, 208], look: [145, 6, 174] },
          { label: '广场两侧牌坊', cam: [112, 18, 196], look: [152, 6, 176] },
          { label: '泮池与照壁', aliases: ['双龙照壁', '双龙戏珠'], cam: [145, 19, 158], look: [145, 5, 214] },
          { label: '棂星门与大成殿', cam: [178, 30, 212], look: [145, 8, 162] }
        ],
        highlights: [
          '<b>天下文枢</b>　从河边看，四根朱柱撑起三间牌坊。中间一间稍高，蓝底金字的匾额就在檐下。',
          '<b>河岸与中轴</b>　从文德桥往东看，南岸是照壁，北岸是广场。穿过广场，棂星门后便是大成殿。'
        ],
        tips: '选择「乘画舫夜游」，从水面回望岸边的牌坊与灯笼。'
      },

      niushoushan: {
        id: 'niushoushan',
        icon: '🙏',
        name: '牛首山 · 佛顶宫与佛顶塔',
        badge: '佛顶塔 · 佛顶宫',
        pinPos: new THREE.Vector3(-89, 62, 539),
        routeNodePos: new THREE.Vector3(-89, 26, 554),
        tags: ['左前方立体菱格摩尼宝珠圆穹顶', '正后方九级四面金顶佛顶塔', '右侧叶脉镂空玫瑰金大穹顶+前景多层弧形退台'],
        duration: '3.5 - 4.5 小时',
        ticket: '成人票约 145 元 (提前一天网购优惠)',
        bestTime: '09:00-17:30 (航拍“佛顶圣境”与晚霞同框)',
        defaultCam: { cam: [-107, 84, 680], look: [-89, 33, 537] },
        subViews: [
          { label: '📸 山顶全景', cam: [-107, 84, 680], look: [-89, 33, 537] },
          { label: '🪷 摩尼圆顶与水池', cam: [-126, 42, 586], look: [-102, 26, 542] },
          { label: '✨ 金属天幕', cam: [-62, 44, 588], look: [-80, 27, 539] },
          { label: '🏛️ 弧形柱廊与佛顶塔', cam: [-92, 36, 602], look: [-92, 26, 529] }
        ],
        highlights: [
          '<b>佛顶宫</b> 圆顶下的窗格围成一圈，旁边的金属天幕向下弯折，和前方的水池相接。',
          '<b>佛顶塔</b> 从南侧望去，层层挑檐从山后露出来。把镜头向西转，能看到塔身与圆顶错开。'
        ],
        tips: '沿中轴看佛顶宫，转向侧面可以比较圆顶和金属天幕的曲线。进入主城路网，可以看到东边的佛顶寺和南侧的郑和湖。'
      },

      zifeng: {
        id: 'zifeng',
        icon: '🏙️',
        name: '紫峰大厦 (450米玻璃蓝) & 鼓楼',
        badge: '紫峰天际线 · 鼓楼公园',
        pinPos: new THREE.Vector3(28, 134, -146),
        routeNodePos: new THREE.Vector3(28, 14, -146),
        tags: ['鼓楼', '弧面幕墙', '高空退台', '塔冠'],
        duration: '1.5 - 2 小时',
        ticket: '72层云端观光厅约 80 元 / 鼓楼公园免费',
        bestTime: '17:30-21:00 (日落与晶莹蓝宝石夜景)',
        defaultCam: { cam: [-91, 91, 78], look: [28, 65, -146] },
        subViews: [
          { label: '玻璃幕墙与塔冠', cam: [74, 68, -93], look: [28, 72, -146] },
          { label: '鼓楼与新城', cam: [-12, 18, -99], look: [28, 45, -146] },
          { label: '南侧俯瞰', cam: [28, 118, -6], look: [28, 28, -156] },
          { label: '高空退台', cam: [54, 34, -113], look: [28, 95, -146] }
        ],
        highlights: [
          '<b>层层收窄的塔身</b>　顺着玻璃幕墙上的竖向线条往上看，几组弧面在不同高度结束，露出层层后退的平台。',
          '<b>鼓楼</b>　高楼脚下仍能看见红墙与屋檐。从南边望过去，鼓楼和紫峰大厦一低一高。'
        ],
        tips: '先找塔顶的细桅杆，再沿银色竖线向下找到退台。'
      },

      nanzhan: {
        id: 'nanzhan',
        icon: '🚄',
        name: '南京南站 · 站前广场',
        badge: '高铁站台 · 金色屋檐',
        pinPos: new THREE.Vector3(126, 38, 401),
        routeNodePos: new THREE.Vector3(126, 14, 401),
        tags: ['平挑式香槟金倒梯形斜切屋檐', '屋顶4个独立立体红字“南京南站”', '6根四棱台斗拱金柱+中央五星红旗'],
        duration: '1 - 1.5 小时 (乘车/打卡)',
        ticket: '南北广场与高架落客平台免费开放',
        bestTime: '全天 (夕阳与夜幕下香槟金挑檐与红字极震撼)',
        defaultCam: { cam: [72, 64, 564], look: [126, 14, 401] },
        subViews: [
          { label: '📸 南广场正面', cam: [126, 16, 472], look: [126, 16, 401] },
          { label: '🏛️ 金柱与玻璃幕墙', cam: [152, 20, 454], look: [126, 16, 411] },
          { label: '🪴 北广场扶梯', cam: [102, 14, 470], look: [126, 6, 431] },
          { label: '🚄 高架车道与列车', cam: [28, 36, 454], look: [111, 14, 401] }
        ],
        highlights: [
          '<b>站房</b> 屋檐向两侧平展，站名立在屋顶，玻璃幕墙和金色立柱把正面分成几段。',
          '<b>站前广场</b> 从高处看，两侧雨棚沿轨道伸展，高架车道从站房前穿过。'
        ],
        tips: '从街面走到南广场。打开地铁，可以沿 1 号线去百家湖，或沿 S1 号线去禄口机场。'
      },

      qingao_arena: {
        id: 'qingao_arena',
        icon: '🕊️',
        name: '南京青奥体育馆 (江北新区)',
        badge: '江北滨江场馆',
        pinPos: new THREE.Vector3(-635, 32, 95),
        routeNodePos: new THREE.Vector3(-635, 12, 95),
        tags: ['江北', '南京青奥体育公园', '体育场', '体育馆'],
        duration: '1.5 - 2 小时',
        ticket: '体育公园与S形云端观景连廊免费',
        bestTime: '17:00-21:00 (演唱会圣地·流光铝板幕墙)',
        defaultCam: { cam: [-667, 63, 201], look: [-635, 11, 95] },
        subViews: [
          { label: '体育馆屋盖', cam: [-588, 26, 142], look: [-616, 10, 97] },
          { label: '老山与跨江大桥', cam: [-545, 58, 195], look: [-685, 22, 45] },
          { label: '体育场与蓝色跑道', cam: [-672, 32, 148], look: [-655, 8, 91] },
          { label: '连接场馆的步道', cam: [-635, 62, 165], look: [-635, 8, 95] }
        ],
        highlights: [
          '<b>一场一馆</b>　半敞开的体育场围住一圈蓝色跑道，旁边是轮廓完整的体育馆。沿着弯曲的连廊可以辨认两处入口。',
          '<b>体育馆</b>　浅色屋盖两侧微微上扬。靠近看，蓝色玻璃外的一排斜撑沿外墙绕了一圈。'
        ],
        tips: '从体育场上方回望体育馆，两种屋盖的轮廓最清楚。'
      },

      citywall: {
        id: 'citywall',
        icon: '🧱',
        name: '南京城墙 · 中华门瓮城',
        badge: '城门券洞 · 瓮城院落',
        pinPos: new THREE.Vector3(-10, 26, 215),
        routeNodePos: new THREE.Vector3(-10, 12, 215),
        tags: ['中华门城台', '三重瓮城', '四道券门', '藏兵洞'],
        duration: '1.5 - 2.5 小时',
        ticket: '成人票 50 元 (含登城墙与藏兵洞)',
        bestTime: '16:30-20:30 (城头看落日与秦淮夜景)',
        defaultCam: { cam: [-34, 32, 285], look: [-10, 7, 221] },
        subViews: [
          { label: '长干桥上望中华门', cam: [-10, 12, 270], look: [-10, 6, 232] },
          { label: '城内俯瞰三重瓮城', cam: [-10, 42, 168], look: [-10, 8, 222] },
          { label: '藏兵洞与券门', cam: [12, 19, 198], look: [-14, 8, 218] },
          { label: '两侧登城马道', cam: [-56, 28, 185], look: [-22, 9, 218] }
        ],
        highlights: [
          '<b>长干桥与城台</b>　从桥南看，门额在青砖券拱上方，左右城墙沿着外秦淮河展开。',
          '<b>三重瓮城</b>　四道券门排在同一条线上。主城台内侧有两层藏兵洞，东西两侧还有对称的登城马道。'
        ],
        tips: '从正面看过门额，再转到城内俯视，数一数券门之间的三座院落。'
      },

      laoshan: {
        id: 'laoshan',
        icon: '🌲',
        name: '南京老山国家森林公园',
        badge: '老山林海 · 山顶观景台',
        pinPos: new THREE.Vector3(...onLaoshan(-4, 122, -32)),
        routeNodePos: new THREE.Vector3(...onLaoshan(0, 26, 0)),
        tags: ['江北山脊', '老鹰山瞭望塔', '兜率寺', '不老村'],
        duration: '3.5 - 5 小时',
        ticket: '成人票约 30 元 / 不老村免费',
        bestTime: '08:30-16:30 (森林负氧离子洗肺)',
        defaultCam: { cam: onLaoshan(-80, 141, -46), look: onLaoshan(-2, 102, -30) },
        subViews: [
          { label: '江北群峰全景', cam: onLaoshan(275, 215, 97), look: onLaoshan(0, 67, 0) },
          { label: '老鹰山瞭望塔', cam: onLaoshan(40, 130, -56), look: onLaoshan(-4, 108, -32) },
          { label: '狮子岭与兜率寺', cam: onLaoshan(-18, 84, 119), look: onLaoshan(-8, 72, 92) },
          { label: '东麓林间公路', cam: onLaoshan(101, 85, -105), look: onLaoshan(42, 32, -79) }
        ],
        highlights: [
          '<b>林海</b>　老山横贯浦口，山间的谷地把一整片树海分出层次。老鹰山的瞭望塔有五层，六边形的围栏沿着每一层平台展开。',
          '<b>东麓</b>　沿着林间的弯道向山下看，白墙灰瓦的村舍一点点从林子里露出来。'
        ],
        tips: '从群峰全景切到瞭望塔，再沿林间公路下山。'
      },

      fangshan: {
        id: 'fangshan',
        icon: '🌋',
        name: '江宁方山 · 定林寺与茶园',
        badge: '定林寺 · 山顶雷达',
        pinPos: new THREE.Vector3(455, 48, 535),
        routeNodePos: new THREE.Vector3(459, 14, 566),
        tags: ['山顶白色球形雷达站+茶园梯田', '上下两重台地明黄琉璃瓦寺院群', '三层重檐万佛阁+7.59°定林寺斜塔'],
        duration: '2.5 - 3.5 小时',
        ticket: '免费开放 (国家AAAA级景区)',
        bestTime: '09:00-17:00 (航拍层叠黄瓦古寺与苍翠茶山)',
        defaultCam: { cam: [423, 80, 688], look: [455, 20, 546] },
        subViews: [
          { label: '📸 山门至茶园', cam: [431, 84, 680], look: [455, 23, 546] },
          { label: '🏯 万佛阁与挡墙', cam: [428, 38, 578], look: [428, 22, 542] },
          { label: '📡 山顶茶园与雷达', cam: [412, 56, 475], look: [435, 38, 508] },
          { label: '🗼 定林寺塔', cam: [492, 36, 572], look: [468, 18, 542] }
        ],
        highlights: [
          '<b>定林寺</b> 灰瓦山门后是层层升高的院落。沿山坡布置的石阶连接山脚与前院。',
          '<b>山顶茶园</b> 在山腰找到斜塔，再抬高镜头，茶垄和白色雷达罩就在平坦的山顶上。'
        ],
        tips: '沿石阶向上看定林寺。转到山腰，能看到塔身和附近屋檐的倾角差异。'
      },

      lukou_airport: {
        id: 'lukou_airport',
        icon: '✈️',
        name: '南京禄口国际机场 (T1/T2)',
        badge: '航站楼 · 双跑道',
        pinPos: new THREE.Vector3(239, 46, 675),
        routeNodePos: new THREE.Vector3(239, 12, 675),
        tags: ['江宁', '禄口国际机场', 'T1 与 T2', '空管塔台'],
        duration: '1.5 - 2 小时 (乘机/航空观景)',
        ticket: '航站楼公共大厅免费开放',
        bestTime: '全天24小时 (夜间跑道助航灯海极震撼)',
        defaultCam: { cam: [280, 70, 811], look: [239, 11, 675] },
        subViews: [
          { label: '两座航站楼', cam: [292, 30, 705], look: [239, 9, 675] },
          { label: '空管塔台', cam: [282, 38, 676], look: [256, 25, 676] },
          { label: '北跑道滑行', cam: [186, 20, 615], look: [259, 12, 635] },
          { label: '南跑道进近', cam: [339, 72, 743], look: [239, 10, 675] }
        ],
        highlights: [
          '<b>南京南站东南方向的空港</b> 从高处看，T1 和 T2 的银白色屋顶沿跑道展开，指廊向两侧延伸。',
          '<b>空管旋转雷达塔台与4F双平行跑道</b>：中央耸立88米白色空管指挥塔台（顶部雷达实时旋转），南北两条4F级平行跑道可见民航客机实时拉升起飞与进近降落！'
        ],
        tips: '从主城路网进入地铁图，选择禄口机场和南京南站，查看 S1 号线沿途的站点。'
      },

      qixiashan: {
        id: 'qixiashan',
        icon: '🍁',
        name: '栖霞山 · 栖霞古寺 & 隋代舍利塔',
        badge: '栖霞古寺 · 秋日红枫',
        pinPos: new THREE.Vector3(796, 68, -388),
        routeNodePos: new THREE.Vector3(790, 12, -350),
        tags: ['栖霞寺', '明镜湖', '舍利塔', '红叶谷'],
        duration: '3 - 4 小时',
        ticket: '平日50元 / 红枫季80元 (含栖霞古寺)',
        bestTime: '11月中旬-12月中旬 (“秋栖霞”漫山红遍)',
        defaultCam: { cam: [813, 41, -266], look: [790, 14, -359] },
        subViews: [
          { label: '明镜湖与栖霞寺', cam: [772, 26, -308], look: [790, 12, -360] },
          { label: '舍利塔与千佛岩', cam: [818, 22, -322], look: [815, 11, -358] },
          { label: '山顶望长江', cam: [796, 74, -352], look: [790, 15, -525] },
          { label: '三峰秋色', cam: [705, 95, -265], look: [795, 22, -410] }
        ],
        highlights: [
          '<b>秋栖霞</b>　寺院后方，红枫、乌桕和常绿林交错铺上山坡。沿着坡上的小路，可以从谷底一路望向凤翔峰。',
          '<b>古寺与石塔</b>　明镜湖的亭子在山门一侧。越过黄墙和灰瓦，能看到五层八角的舍利塔。'
        ],
        tips: '从明镜湖看山门，再沿寺旁的石塔向上看枫林。'
      },
      ...campusSpots,
      ...tourSpots,
    };

// Administrative areas are search terms as well as route-list context.
const districts = {
  玄武区: ['seu', 'njust', 'presidential_palace', 'jiming', 'xuanwu', 'mingxiaoling', 'zhongshan', 'meiling', 'nanbo'],
  秦淮区: ['fuzimiao', 'citywall', 'baoen_temple', 'nuaa'],
  鼓楼区: ['nju', 'yuejiang_tower', 'zifeng', 'bridge'],
  建邺区: ['memorial', 'aoti', 'qingao', 'yuzui', 'fifthbridge'],
  雨花台区: ['yuhuatai', 'nanzhan'],
  栖霞区: ['qixiashan'],
  江宁区: ['niushoushan', 'fangshan', 'lukou_airport'],
  浦口区: ['qingao_arena', 'laoshan'],
};
for (const [district, ids] of Object.entries(districts)) {
  for (const id of ids) SPOTS_DB[id].district = district;
}
