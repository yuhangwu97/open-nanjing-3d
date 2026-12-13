import { craft } from '../craft.js';
import { seededRandom } from '../../core/districts.js';
import { grid, finish } from './architecture.js';

// Use the same local height field for paths, tree roots and the camera.
export function bed(group, floor, width, start, end, color, pattern = 'plain', dy = 0) {
  const nu = pattern === 'stone' ? 1 : Math.ceil(width / 3);
  grid(
    group,
    nu,
    Math.max(1, Math.ceil((end - start) / 2)),
    (u, v) => {
      const x = (u - 0.5) * width,
        z = start + (end - start) * v;
      return [x, floor(x, z) + dy, z];
    },
    finish(color, pattern),
  ).castShadow = false;
}

export function trees(group, floor, plant) {
  const random = seededRandom(71);
  const cypress = [0x254737, 0x264f40, 0x30583e, 0x3d6041];
  const forest = [0x576b32, 0x425832, 0x336044, 0x416733, 0x244e35, 0x65803d];
  const autumn = [0xc07b32, 0xd39b39, 0xa78d32, 0xd8ad42];
  craft(group, ({ block, puff, line }) => {
    function tree(x, z, h, kind = 'canopy') {
      const y = floor(x, z);
      const conifer = kind === 'cypress';
      const colors = conifer ? cypress : kind === 'gold' ? autumn : forest;
      const leaf = () => colors[Math.floor(random() * colors.length)];
      const r = h * (conifer ? 0.145 : 0.34);
      block(x, y + h * 0.24 - 0.32, z, h * 0.044, h * 0.52 + 0.69, h * 0.044, 0x554332);
      puff(x, y + h * 0.625, z, r, h * 0.39, r, leaf(), z);
      for (let j = 0; j < 3; j++) {
        const a = 2.094 * j + z,
          dx = Math.cos(a) * r * 0.66,
          dz = Math.sin(a) * r * 0.66;
        const v = h * (0.43 + random() * 0.205);
        if (!conifer) line([x, y + h * 0.28, z], [x + dx, y + v, z + dz], 0.14, 0x5a4834);
        puff(x + dx, y + v, z + dz, r * 0.8, h * 0.251, r * 0.78, leaf(), x);
      }
      if (conifer) puff(x, y + h * 0.87, z, r * 0.75, h * 0.29, r * 0.8, leaf(), -x);
      if (!conifer) puff(x, y + 0.71, z, r * 0.79, 1.32, r * 0.79, leaf(), x);
    }
    plant(tree, random);
  });
}
