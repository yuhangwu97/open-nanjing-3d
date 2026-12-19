import { causewayLength } from '../data/sights.js';
import { flights, sectorRadius } from '../data/zhongshan.js';

// The street extract contains few paths on the mountain. Draw the model's
// walkways in the same north-up frame, leaving the mapped streets underneath.
export function drawPark(map, park) {
  const { p, x, z } = park;
  map.save();
  map.translate(88, 88);
  map.rotate(-p.angle);
  map.scale(0.48, 0.48);
  map.translate(-x, -z);
  map.strokeStyle = '#b2cfc2';
  map.fillStyle = '#e8c990';
  map.lineWidth = 3;
  function building(z, w, d) {
    map.fillRect(-w / 2, z - d / 2, w, d);
  }
  if (p.blocks) {
    map.fillStyle = '#80ae88';
    map.fillRect(-55, -32, 110, 100);
    map.fillStyle = '#e4ddba';
    map.fillRect(-4, 0, 8, 68);
    map.fillStyle = '#e8c990';
    for (const [left, right, back, front] of p.blocks)
      map.fillRect(left, back, right - left, front - back);
  } else if (p.id === 'fuzimiao') {
    building(-45.5, 37, 25);
    building(-5.5, 21, 5);
    building(22, 18, 5);
    map.fillRect(-44, 101, 110, 4);
    map.fillRect(15, 43, 25, 8);
  } else if (p.id === 'jiming') {
    building(0, 17, 17);
    building(45, 25, 17);
    building(104, 46, 5);
    map.fillStyle = '#86b8ac';
    building(83, 10, 32);
    building(42, 10, 22);
  } else if (p.id === 'laomendong') {
    building(0, 18, 5);
    for (const x of [-15, 7]) map.fillRect(x, -114, 8, 110);
  } else if (p.id === 'xuanwu') {
    building(0, 150, 12);
    map.fillStyle = '#86b8ac';
    map.fillRect(-7, -causewayLength, 14, causewayLength + 25);
  } else if (p.id === 'bridge') {
    for (const x of [-22, 12]) map.fillRect(x, -6, 10, 12);
  } else if (p.id === 'zhongshan') {
    map.fillStyle = '#52897e';
    map.fillRect(-10, 0, 20, 700);
    map.fillStyle = '#96bdb1';
    for (const f of flights) map.fillRect(-11, f.top, 22, f.run * f.count);
    map.fillStyle = '#e8c990';
    building(0, 32, 26);
    building(196, 15, 15);
    building(239, 28, 9);
    building(665, 19, 6);
  } else if (p.id === 'mingxiaoling') {
    building(0, 75, 31);
    building(214, 27, 6);
    building(258.5, 23, 18);
    map.fillStyle = '#86b8ac';
    map.fillRect(-4, -29, 8, 275);
  } else if (p.id === 'meiling') {
    building(0, 36, 22);
    map.beginPath();
    map.ellipse(0, 0, 27, 19, 0, 0, 2 * Math.PI);
    map.stroke();
  } else if (p.id === 'music') {
    building(-6, 20, 12);
    map.beginPath();
    map.arc(0, 0, 13, 0, Math.PI);
    map.fillStyle = '#71c3d3';
    map.fill();
    map.beginPath();
    map.arc(0, 0, sectorRadius, 0, Math.PI);
    map.stroke();
  }
  map.restore();
}
