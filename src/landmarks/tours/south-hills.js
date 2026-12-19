import { inscription } from '../craft.js';
import { model, sides, wood, rail, stone, lake, sampan } from './south-shapes.js';

function ridge({ crag, tree, random }, count) {
  for (let i = 0; i < count; i++) {
    const x = -33 + 66 * i / (count - 1), h = 9 + 8 * random();
    crag(x, 0.3, -31, 12, h, 15, 0.42);
    tree(x, h + 0.1, -31, 2 + random());
    tree(x + 2, h, -29, 1.8);
  }
}

export function yangshanStele() {
  return model(site => {
    const { block, crag, puff, line, tree, random } = site;
    ridge(site, 10);
    // Keep all three pieces horizontal in the quarry. The larger base is
    // still supported by two rows of stone left behind by the quarrymen.
    const limestone = [0xaba18e, 0xcbbdab, 0xb6aa9c, 0xb3a695, 0xbfb2a0];
    for (const [x, z, w, h, d, n] of [
      [-15, 8, 29.5, 17, 12, 5], [17, 6, 22, 10, 10.3, 3], [1, -15, 51, 14.2, 5, 7],
    ]) {
      const gap = h * 0.19;
      for (let i = 0; i < n; i++) {
        const u = x + w * ((i + 0.5) / n - 0.5);
        for (const s of sides) crag(u, 0.4, z + s * d * 0.26, w / n * 0.52, gap + 0.31, d * 0.4, -0.14, 2);
      }
      crag(x, gap + 0.5, z, w, h - gap, d, 0.05, 7, limestone);
      for (let j = 0; j < w; j++) {
        const u = x + (random() - 0.5) * w * 0.77, v = z + d * 0.51;
        const y = gap + 1 + random() * (h - gap - 2);
        line([u, y, v], [u + 0.09, y + 0.74, v - 0.12], 0.052, 0x867965);
      }
    }
    // Unfinished projections on the head, not a finished carved tablet.
    for (let j = -2; j <= 2; j++)
      for (const s of sides) crag(17 + 3.8 * j, 10.41, 6 + s * 2.5, 2.1, 1.56, 1.6, 0.2, 2, limestone);
    block(1, 0.57, 22, 69, 0.24, 4.6, stone);
    block(2.5, 0.56, 7, 4.5, 0.19, 28, stone);
    block(2.5, 0.56, -6, 53, 0.25, 3.6, stone);
    for (let i = -16; i <= 16; i++) {
      if (i === 1 || i === 2) continue;
      block(i * 2, 1.26, 19.8, 0.18, 1.44, 0.18, wood);
      if (i !== 0 && i !== 16) block(i * 2 + 1, 1.79, 19.8, 2.1, 0.14, 0.14, rail);
    }
    for (let i = 0; i < 48; i++) {
      const x = i % 2 ? 34 : -34, z = random() * 56 - 23;
      puff(x, 0.65, z, 1.6 + random(), 1.3, 2.3, 0x85796b, i);
      if (i % 3) tree(x, 1, z, 1.3 + random() * 2);
    }
    for (let i = -9; i <= 9; i++) puff(i * 3.8, 0.6, 35 + random() * 2, 2.4, 1.2, 1.7, 0x71813a, i);
  }, 0xa7a17b);
}

export function tangshan() {
  return model(site => {
    const { crag, group, block, tree, quad, triangle, line, random } = site;
    ridge(site, 9);
    // Limestone cavern facing a boardwalk. The back wall is recessed so the
    // stalactites project against real depth when viewed from either side.
    for (const x of [-31, -9]) {
      crag(x, 0.2, -9, 15, 18, 21, 0.22);
      crag(x, 0.25, -19, 16, 17, 15, 0.1);
      tree(x, 18, -9, 2.2);
      tree(x - 2, 17, -18, 1.7);
    }
    crag(-20, 11, -10, 24, 9, 20, 0.3);
    tree(-22, 20, -9, 1.8);
    tree(-17, 20, -13, 2.25);
    crag(-20, 0.46, -17.5, 15, 12, 4, 0.06, 7);
    for (const s of sides) {
      for (let i = 0; i < 7; i++)
        crag(-20 + s * 4.36, 0.4, -13 + i * 2.42, 3.9, 2 + (i % 3), 3, 0.48, 3);
      for (let j = 0; j < 5; j++)
        block(-20 + s * 1.69, 1.98, -12 + j * 6, 0.24, 0.29, 0.23, 0xffc76d);
    }
    block(-20, 10.94, -8, 12.8, 0.21, 15, 0x635746);
    for (let i = 0; i < 40; i++) {
      const x = -20 + 9 * (random() - 0.5), z = -1 - 15 * random();
      const y = i % 3 ? 11.1 : 0.48, h = (0.5 + random() * 4) * (i % 3 ? -1 : 1);
      if (h > 0 && Math.abs(x + 20) < 1.85) continue;
      const r = 0.28 + random() * 0.42;
      const rim = j => [x + r * Math.cos(j), y, z + r * Math.sin(j)];
      for (let j = 0; j < 6; j++) triangle(rim(j * Math.PI / 3), rim((j + 1) * Math.PI / 3), [x + 0.12, y + h, z], 0xd4b78b);
    }
    for (let i = 0; i < 44; i++) block(-20, 0.77, -12 + i * 0.75, 3.6, 0.25, 0.7, rail);
    for (const x of [-21.7, -18.3]) {
      block(x, 1.9, 3.5, 0.12, 0.16, 32, wood);
      for (let i = -12; i < 20; i += 2) block(x, 1.39, i, 0.14, 1.17, 0.14, wood);
    }
    // The projecting, folded bands recall the geology museum's stratified exterior.
    const glass = 0x355863;
    block(17, 6.5, -1, 30, 12, 18, glass);
    for (let y = 1; y < 12; y += 2.6) {
      block(17, y, -1, 30.6, 0.3, 18.6, 0x454645);
      for (let i = 0; i <= 14; i++) block(3 + 2 * i, y + 1, 8.12, 0.12, 2.6, 0.13, 0x9aafa8);
    }
    for (let j = 0; j < 3; j++) {
      const y = 3.3 + j * 3.53, c = [0x965136, 0xc48158, 0xa44d2a][j];
      const xs = [0, 10, 20, 32, 35].map((x, i) => [x + Math.sin(j + i), y + 0.8 * Math.cos(i + j), 10 + Math.sin(j - i)]);
      for (let i = 0; i < 4; i++) {
        const a = xs[i], b = xs[i + 1];
        const up = ([x, v, z]) => [x, v + 2.6, z];
        const back = ([x, v]) => [x, v + 2.6, -12];
        quad(a, b, up(b), up(a), c);
        quad(up(a), up(b), back(b), back(a), 0x896b55);
        line(a, b, 0.075, 0xe0a371);
        for (let t = 0; t < 1; t += 0.125) {
          const p = a.map((v, k)=>v + (b[k] - v) * t);
          line(p, up(p), 0.037, 0x623c30);
        }
      }
      for (const [x, v, z] of [xs[0], xs[4]]) block(x, v + 1.3, (z - 12) / 2, 0.3, 2.6, z + 12, c);
    }
    block(17, 0.6, 17, 39, 0.3, 15, stone);
    block(16, 3.4, 11, 21, 0.37, 6, 0x70432c);
    for (const x of [7, 11, 21, 25]) block(x, 2, 13.3, 0.28, 2.95, 0.28, 0x463d35);
    group.add(inscription('南京直立人化石遗址博物馆', 17.7, 1.43, 16, 4.2, 14.05, '#ffe8b8', '#773b28'));
    for (let i = 0; i < 10; i++) tree(36, 0.45, 16 - i * 4, 1.55);
    for (let i = 0; i < 8; i++) tree(-33 + 3.2 * i, 0.45, 29, 1.6);
  });
}

export function tianshengBridge() {
  return model(site => {
    const { block, crag, tree, line, puff, random, ripples } = site;
    ripples(0, 0.535, 0, 8, 38, 72);
    for (const s of sides) {
      for (let i = 0; i < 11; i++) {
        const z = 7 * i - 35, h = Math.abs(z + 4) < 6 ? 16.35 : 14 + random() * 5;
        crag(s * 24, 0.15, z, 29, h, 8.4, 0.04, 6);
        for (let j = 0; j < 5; j++) {
          const x = s * (14 + 4.22 * j), v = z + random() * 3;
          if (Math.abs(v + 4) < 5 && j < 2) continue;
          puff(x, h, v, 3.8, 1.3, 3.3, 0x779550, i);
          if ((j + i) % 2 && Math.abs(v + 4) > 3.2) tree(x, h, v, 1.6 + random());
        }
        for (let j = 0; j < 3; j++) {
          puff(s * 10.4, h * random(), z, 1.94, 1.72, 3.2, 0x93826d, j);
          if (Math.abs(z + 5) > 5) puff(s * 10.6, h - 0.4, z + 1 + j * 0.44, 1.85, 1.95, 2.5, 0x446340, j);
        }
      }
      crag(s * 10, 7.2, -4, 6.4, 8, 10, -0.52);
      crag(s * 7.2, 11, -4, 5, 5.2, 9, -0.74);
    }
    crag(0, 13.6, -4, 32, 4.2, 8.8, 0.09);
    block(0, 17.94, -4, 32, 0.35, 5.25, stone);
    for (const s of sides) {
      const z = -4 + s * 2.45;
      for (let i = -7; i <= 7; i++) block(i * 2, 18.91, z, 0.3, 1.75, 0.31, stone);
      for (const h of [18.65, 19.42]) line([-14, h, z], [14, h, z], 0.11, 0xddd1b8);
    }
    // Screen the distant city at the bend beyond the stone span.
    for (let i = -3; i <= 3; i++) {
      puff(3 * i, 1.2, -35 + i, 4.3, 2.7, 3.7, 0x688545, i);
      tree(3 * i, 2.3, -35 + i, 2.8 + (i % 3) * 0.4);
    }
    sampan(site, 1.4, 10.4, 0x8b3921);
  }, 0x357e77);
}

export function wuxiangMountain() {
  return model(({ puff, line, triangle, quad, tree, block, random, ripples }) => {
    // The lake is recessed into a band of little wooded hills. Radius and
    // height taper together towards the outer edge of the model.
    const angle = i => i * Math.PI / 24;
    function slope(i, t) {
      const a = angle(i);
      const r = 1 + 0.09 * Math.sin(a * 4) + 0.04 * Math.sin(a * 11);
      const h = Math.sin(t * Math.PI) * (6 + 4 * Math.cos(a * 2) - 2 * Math.sin(a * 5));
      // Leave a low shelf for the curving deck and pavilion.
      const y = (1 - t) * 7 + h;
      const shelf = i >= 2 && i <= 21 && t <= 1 / 3;
      return [Math.cos(a) * (20 * r + t * 15), shelf ? Math.min(7.65, y) : y, Math.sin(a) * (15 * r + t * 21)];
    }
    for (let i = 0; i < 48; i++) {
      triangle([0, 6.94, 0], slope(i, 0), slope(i + 1, 0), lake);
      for (let j = 0; j < 6; j++) {
        const a = j / 6, b = (j + 1) / 6;
        quad(slope(i, a), slope(i, b), slope(i + 1, b), slope(i + 1, a), j < 1 ? 0x9f985e : 0x62814b);
        if (j < 1 || (i >= 2 && i <= 21 && j < 3)) continue;
        const [x, y, z] = slope(i + random(), a);
        if (j === 4 && i % 2) tree(x, y - 0.5, z, 1.75, 0x286b46);
        else {
          const h = 3 + random() * 4;
          line([x, y - 0.6, z], [x + 0.5, y + h, z], 0.087, 0x66843a);
          for (let k = 0; k < 3; k++) puff(x + 0.36 + 0.44 * Math.cos(k * 3), y + h - k, z, 1.24, 1.4, 1.47, k ? 0x609442 : 0x91b54a, i);
        }
      }
    }
    ripples(0, 7.03, 0, 17, 12, 81);
    const arc = (i, r, h) => [Math.cos(angle(i)) * r, h, Math.sin(angle(i)) * (r - 5)];
    for (let i = 3; i < 20; i++) {
      quad(arc(i, 17, 8), arc(i, 21, 8), arc(i + 1, 21, 8), arc(i + 1, 17, 8), 0xc58a49);
      for (const r of [17, 21]) {
        line(arc(i, r, 6.7), arc(i, r, 9.12), 0.085, wood);
        line(arc(i, r, 9.12), arc(i + 1, r, 9.12), 0.082, rail);
      }
    }
    block(0, 8.2, 18, 14, 0.42, 9, wood);
    block(0, 9.88, 19, 10, 3.3, 5.5, 0x37606c);
    for (let j = -5; j <= 5; j++) block(j, 9.98, 16.17, 0.096, 3.4, 0.16, wood);
    block(0, 11.77, 18.7, 12.5, 0.54, 7.75, 0xe3cead);
  }, 0x869d58);
}
