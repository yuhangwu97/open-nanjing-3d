import { craft } from './craft.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Opaque, faceted reflections leave the thin glass wings readable at any zoom
// without sorting intersecting transparent panes against the surrounding city.
const glass = new THREE.MeshPhongMaterial({
  color: 0x86b6c5,
  specular: 0xe3f9ff,
  shininess: 25,
  emissive: 0xff9b36,
});
const wing = new THREE.MeshPhongMaterial({
  color: 0xd3eef1,
  specular: 0xfffafa,
  shininess: 35,
  emissive: 0xffc46e,
});
const rim = new THREE.MeshLambertMaterial({ color: 0xffe0a5, emissive: 0xffbc4e });
const steel = new THREE.MeshLambertMaterial({ color: 0x455563 });
const stone = new THREE.MeshLambertMaterial({ color: 0xcac5b9 });

export function setBaoenNight(night) {
  glass.emissiveIntensity = night * 0.34;
  wing.emissiveIntensity = night * 0.75;
  rim.emissiveIntensity = 0.1 + night * 1.35;
}
setBaoenNight(0);

export function createBaoen() {
  const group = new THREE.Group();
  const batches = new Map();
  function add(material, geometry) {
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(geometry);
  }
  const sector = Math.PI / 4;
  function band(material, y, h, bottom, top = bottom, sides = 8) {
    add(
      material,
      new THREE.CylinderGeometry(top, bottom, h, sides, 1, false, -sector / 2).translate(0, y + h / 2, 0),
    );
  }
  // Each local frame faces out. Positive pitch lifts the inner end of a beam.
  function beam(material, angle, x, y, z, width, height, depth, pitch = 0) {
    add(
      material,
      new THREE.BoxGeometry(width, height, depth).rotateX(pitch).translate(x, y, z).rotateY(angle),
    );
  }

  // Circular plaza, glazed exhibition hall and four pairs of diagonal struts.
  band(stone, 0, 0.28, 28, 28, 48);
  band(steel, 0.28, 0.35, 22, 22, 32);
  band(glass, 0.63, 4.1, 19, 17.4, 32);
  band(wing, 4.73, 0.34, 20.6, 20.4, 32);
  band(stone, 5.07, 2.2, 19.9, 12.5, 32);
  for (let i = 0; i < 32; i++) {
    beam(steel, (i * sector) / 4, 0, 2.68, 18.24, 0.19, 4.4, 0.22, -Math.atan(1.6 / 4.1));
  }
  for (let i = 0; i < 4; i++) {
    for (const side of [-1, 1]) {
      beam(wing, i * sector * 2, side * 4.8, 3.85, 17.2, 0.62, 0.62, 11.8, 0.61);
    }
  }
  beam(steel, 0, 0, 2.2, 19.1, 7.2, 3.65, 2);
  beam(wing, 0, 0, 4.1, 20.4, 9.4, 0.28, 4.4);
  for (const x of [-2.95, -1.5, 0, 1.5, 2.95]) beam(rim, 0, x, 2.16, 20.15, 0.09, 3.64, 0.1);

  // Nine diminishing octagons. Paired corner posts frame the eight cantilevered
  // glass fins on every level, with open air between the tips of adjacent fins.
  const floors = [7.27, 16.5, 24.2, 31.5, 38.45, 45.1, 51.6, 57.95, 64.2, 72.2];
  for (let level = 0; level < 9; level++) {
    const y = floors[level],
      top = floors[level + 1],
      h = top - y;
    const r = 10.1 - level * 0.49;
    const reach = 4.7 - level * 0.18;
    band(glass, y, h, r, r - 0.25);
    band(steel, y, 0.54, r + 0.88);
    band(rim, y + 0.54, 0.16, r + 0.82);
    band(wing, y + 0.7, 0.84, r + 0.49);
    band(steel, top - 1.2, 0.86, r + 0.92, r + 0.26);
    band(wing, top - 1.46, 0.29, r + 1.36, r + 1.02);
    for (let i = 0; i < 8; i++) {
      const face = i * sector,
        corner = face + sector / 2;
      for (const side of [-1, 1]) {
        beam(
          steel,
          face,
          side * r * 0.13,
          y + h / 2,
          r * Math.cos(sector / 2) - 0.08,
          0.14,
          h - 1,
          0.22,
        );
        beam(wing, corner, side * 0.47, y + h / 2, r, 0.3, h - 0.4, 0.53);
      }
      beam(steel, corner, 0, top - 1.65, r + reach / 2, 0.36, 0.58, reach + 0.15, 0.19);
      beam(wing, corner, 0, top - 1.02, r + reach / 2, 1.17, 1.32, reach, 0.19);
      beam(rim, corner, 0, top - 1.02 - reach * 0.095, r + reach, 1.21, 1.42, 0.15, 0.19);
      beam(wing, corner, 0, y + 0.93, r + reach * 0.31, 0.8, 1.23, reach * 0.69);
    }
  }

  // The glass lantern narrows to a small crown and a ringed metal finial.
  band(glass, 72.2, 7.4, 6.7, 1.35);
  for (let i = 0; i < 8; i++) {
    beam(wing, (i + 0.5) * sector, 0, 75.9, 4.05, 0.32, 0.35, 9.2, Math.atan(7.4 / 5.35));
  }
  band(steel, 79.6, 9.4, 1.17, 0.39);
  for (let i = 0; i < 9; i++) band(rim, 80 + i * 0.97, 0.26, 2 - i * 0.15, 1.75 - i * 0.15, 16);
  band(rim, 89, 4.157, 0.5, 0);
  for (const [material, parts] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(parts), material);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  // Radial skylights in the museum terrace, with a break for each entrance.
  craft(group, ({ block, ring, line }) => {
    for (const r of [22.2, 25.8, 27.55]) ring(0, 0.33, 0, r, r, 0.075, 0x887969, 48);
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24,
        x = Math.sin(a),
        z = Math.cos(a);
      if (i % 12 === 0) {
        for (let j = 0; j < 7; j++)
          block(
            x * (22 - j * 0.48),
            0.27 + j * 0.105,
            z * (22 - j * 0.48),
            4.6,
            0.19,
            0.54,
            0xc8c3b6,
            a,
          );
        block(x * 20, 3.85, z * 20, 5.6, 0.24, 4.8, 0x829ca1, a);
        for (const s of [-1, 1])
          block(x * 21.65 + s * z * 2.35, 2.4, z * 21.65 - s * x * 2.35, 0.17, 3, 0.17, 0xc9bfaa);
      } else {
        line([x * 19, 0.67, z * 19], [x * 17.5, 4.73, z * 17.5], 0.1, 0xd2cabb);
        block(x * 24, 0.37, z * 24, 2.85, 0.14, 2.4, i % 3 ? 0x739293 : 0x466455, a);
        line([x * 19.9, 5.5, z * 19.9], [x * 12.5, 7.45, z * 12.5], 0.074, 0xe7ded2);
      }
    }
  });
  return group;
}
