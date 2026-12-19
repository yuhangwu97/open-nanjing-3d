// Baidu's public search URI accepts place names. Never send atlas coordinates
// (compressed illustration units) to a geographic map.
const places = {
  fifthbridge: '江心洲长江大桥', qingao: '南京眼步行桥', memorial: '侵华日军南京大屠杀遇难同胞纪念馆',
  nanbo: '南京博物院', citywall: '中华门瓮城', zhongshan: '中山陵', yuhuatai: '雨花台风景区',
  baoen_temple: '大报恩寺遗址景区', fangshan: '方山国家地质公园', niushoushan: '牛首山文化旅游区',
  laoshan: '老山国家森林公园', linggu_temple: '灵谷景区', zijin_observatory: '紫金山天文台科普园区',
  pipa_lake: '琵琶湖', jinling_town: '金陵小城燕集里', pukou_station: '浦口站旧址',
  research_park: '南京江北新区产业技术研创园',
};

export function placeName(spot) {
  if (spot.school) return spot.school + spot.campus + '校区';
  return places[spot.id] || spot.name.split(' ')[0];
}

export function baiduSearch(query) {
  const params = new URLSearchParams({
    query, region: '南京市', output: 'html', src: 'webapp.open-nanjing-3d.guide',
  });
  return 'https://api.map.baidu.com/place/search?' + params;
}
