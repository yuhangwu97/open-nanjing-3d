import { Group, LOD } from 'three';
import { craft } from '../craft.js';

// At city scale only the silhouette and avenues are legible. The street map
// clones the same LOD, so a distant campus never draws thousands of window
// bars, ivy leaves or individual blooms. Both levels use the same local axes.
export function campusModel(id, create) {
  const model = new LOD();
  const outline = new Group();
  craft(outline, ({ block, puff }) => {
    const pale = 0xd6c9ad, stone = 0xafa58d, tile = 0x414241;
    block(0, 0, 18, 110, 0.4, 100, 0x839c5c);
    block(0, 0.24, 34, id === 'nju' ? 5 : 17, 0.12, 68, 0xd4c9ae);
    if (id === 'nju') {
      block(0, 6.5, 0, 66, 13, 14, 0x786e5c);
      block(0, 14, 0, 70, 3, 18, tile);
      block(0, 12, 4, 12, 24, 12, stone);
      block(0, 24, 4, 15, 2, 15, tile);
      block(0, 26, 4, 5, 3, 13, tile);
      block(0, 26, 4, 13, 3, 5, tile);
      block(0, 25, 11, 2.4, 2.4, 0.5, 0xdf351b);
      for (const x of [-44, 44]) {
        block(x, 5, 34, 14, 10, 38, stone);
        block(x, 11.4, 34, 17, 3.1, 42, tile);
      }
    } else if (id === 'seu') {
      block(0, 7, -1, 80, 14, 21, stone);
      block(0, 9, -3, 34, 18, 34, pale);
      puff(0, 20, -3, 18.7, 11, 18.7, 0x438b7c);
      block(0, 30, -3, 4, 6, 4, 0x367769);
      block(0, 16, 18, 24, 3, 7, pale);
      for (const x of [-9, -3, 3, 9]) block(x, 7.5, 19, 1.9, 15, 1.9, pale);
      puff(0, 0.4, 43, 8, 1, 8, 0x67abb4);
      for (const x of [-32, 32]) block(x, 2, 60, 46, 4, 1, pale);
    } else if (id === 'nuaa') {
      block(0, 0.21, 17, 86, 0.2, 50, stone);
      block(0, 6.5, 0, 84, 13, 28, pale);
      block(0, 6, 0, 58, 12, 40, 0x356479);
      for (let i = -4; i <= 4; i++)
        block(6.4 * i, 17 - 0.35 * i * i, 0, 6.5, 2.2, 42, 0xb3c9d2);
      for (const x of [-22, 22]) {
        block(x, 2, 31, 2, 2, 16, 0xf1eee3, -x / 30);
        block(x, 2, 31, 14, 0.8, 3, 0xf1eee3, -x / 30);
        block(x * 1.35, 0.22, 46, 49, 0.19, 6, 0x469caa);
      }
      block(-17, 1.9, 58, 24, 3.6, 2, 0xad5034);
    } else {
      block(0, 7, -22, 88, 14, 14, 0xbb8672);
      block(0, 14, -22, 89, 1.5, 15, tile);
      block(0, 0.33, 28, 14, 0.18, 80, 0x80817c);
      block(0, 7, 5, 29, 2.1, 1.7, pale);
      for (const x of [-14, -8, 8, 14]) block(x, 4, 5, 1.9, 8, 2, pale);
      for (const x of [-31, 31]) block(x, 0.28, 36, 38, 0.15, 55, 0xa286cc);
    }
    const rows = { nju: [25], seu: [16, 46], nuaa: [46], njust: [14, 27, 40, 49] };
    for (const side of [-1, 1]) {
      for (const x of rows[id]) {
        for (let i = 0; i < 7; i++) {
          const y = id === 'njust' ? 11 : 8;
          puff(x * side, y, 13 + i * 8, 4.6, y * 0.77, 4.8, i % 3 ? 0x44743e : 0x759844, i);
        }
      }
    }
  });
  model.addLevel(create(), 0);
  model.addLevel(outline, 350, 0.12);
  return model;
}
