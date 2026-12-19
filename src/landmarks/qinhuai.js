import { crowd } from '../core/street-life.js';
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const waterLevel = 0.42;
const riverZ = 201;

// Head turns are independent of the boat's course: the bow keeps moving east
// while the passenger looks from the northern gate to the southern relief.
const headings = [
  [0, -0.32, 0.12],
  [0.2, 0, 0.08],
  [0.28, 0, 0.02],
  [0.43, -1.16, 0.19],
  [0.46, -1.24, 0.21],
  [0.61, 2.12, 0.22],
  [0.65, 2.27, 0.22],
  [0.78, 1.02, 0.22],
  [0.9, 0.08, 0.05],
  [0.93, 0, 0.01],
  [1, -1.23, 0.14],
];

export function sampleCruise(t) {
  t = THREE.MathUtils.clamp(t, 0, 1);
  const i = headings.findIndex(([at], j) => j && t <= at);
  const [a, yaw, pitch] = headings[i - 1];
  const [b, yaw2, pitch2] = headings[i];
  const k = THREE.MathUtils.smoothstep(t, a, b);
  const angle = THREE.MathUtils.lerp(yaw, yaw2, k);
  const rise = THREE.MathUtils.lerp(pitch, pitch2, k);
  const x = 94 + t * 100;
  const y = 2.58 + 0.046 * Math.sin(74 * t);
  const z = riverZ + 0.22 * Math.sin(15 * t);
  return { cam: [x, y, z], look: [x + Math.cos(angle) * 16, y + rise * 16, z + Math.sin(angle) * 16] };
}

// Only the waterfront, not the entire city, is rendered into the reflection.
// A small render target and a near-view cutoff keep the atlas inexpensive.
function riverMirror(group, ctx) {
  if (!ctx.renderer.extensions.has('EXT_color_buffer_float')) return () => {};
  const mirror = new Reflector(new THREE.PlaneGeometry(126, 21.6), {
    textureWidth: 512,
    textureHeight: 320,
    multisample: 0,
    shader: {
      ...Reflector.ReflectorShader,
      uniforms: { ...Reflector.ReflectorShader.uniforms, seconds: { value: 0 }, night: { value: 0 } },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 reflected;
        varying vec2 surface;
        void main() {
          surface = position.xy;
          reflected = textureMatrix * vec4(position,1.);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec4 reflected;
        varying vec2 surface;
        uniform sampler2D tDiffuse;
        uniform float seconds;
        uniform float night;
        void main() {
          vec2 p = surface;
          float t = seconds;
          float a = sin(p.x*2.7 + p.y*5.5 + 1.7*t);
          float b = sin(p.y*9.8 - p.x*2.2 - 2.2*t + 1.6*a);
          float c = sin(p.y*26.0 - 3.2*t + a + b);
          vec2 uv = reflected.xy/reflected.w;
          vec2 ripple = vec2(.003*(a+b), .011*(a+b)+.012*c);
          vec3 image = texture2D(tDiffuse, clamp(uv+ripple,0.005,.995)).rgb;
          vec3 water = mix(vec3(.016,.18,.19),vec3(.002,.013,.041),night);
          float glint = smoothstep(1.8,2.0,c+b);
          gl_FragColor = vec4(water*(.93+.07*a) + image*mix(.27,.59,night)
            + glint*vec3(.06,.13,.15)*(1.-night*.88),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  });
  mirror.position.set(145, waterLevel, riverZ);
  mirror.rotation.x = -Math.PI / 2;
  const layer = 7;
  group.traverse((obj) => obj.layers.enable(layer));
  ctx.scene.traverse((obj) => {
    if (obj.isLight) obj.layers.enable(layer);
  });
  mirror.getReflectionCamera(ctx.camera).layers.set(layer);
  group.add(mirror);
  const uniforms = mirror.material.uniforms;
  return (t, night) => {
    mirror.visible = ctx.camera.position.distanceToSquared(mirror.position) < 105 ** 2;
    uniforms.seconds.value = t;
    uniforms.night.value = night;
  };
}

// Batch small fittings by geometry and material. Each vessel owns its local
// transforms so that all windows, tassels and rails move with the hull.
const cube = new THREE.BoxGeometry();
const bulb = new THREE.SphereGeometry(0.5, 10, 7);
const timber = new THREE.MeshLambertMaterial({ color: 0x712b21, emissive: 0x401914 });
const tile = new THREE.MeshLambertMaterial({ color: 0x344053 });
const plaster = new THREE.MeshLambertMaterial({ color: 0xffedcf });
const lamp = new THREE.MeshLambertMaterial({ color: 0xf62c1a, emissive: 0xff0f05 });
const gold = new THREE.MeshLambertMaterial({ color: 0xffc372, emissive: 0xff8d22 });
const amber = new THREE.MeshLambertMaterial({ color: 0xffc575, emissive: 0xff9227 });

// Render soft falloff in a single point batch without adding a light per lamp.
const glow = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: { strength: { value: 0 }, pixels: { value: 480 } },
  vertexShader: `
    uniform float pixels;
    void main(){
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      gl_PointSize = min(140.,pixels*1.8/max(.1,gl_Position.w));
    }`,
  fragmentShader: `
    uniform float strength;
    void main(){
      float d = length(gl_PointCoord-.5);
      gl_FragColor = vec4(1.,.21,.035,strength*pow(max(0.,1.-2.*d),2.2));
    }`,
});

function fittings(group) {
  const batches = new Map();
  const transform = new THREE.Object3D();
  const halo = [];

  function put(material, x, y, z, w, h, d, pitch = 0, geo = cube) {
    if (!batches.has(material)) batches.set(material, { geo, matrices: [] });
    transform.scale.set(w, h, d);
    transform.position.set(x, y, z);
    transform.rotation.x = pitch;
    transform.updateMatrix();
    batches.get(material).matrices.push(transform.matrix.clone());
  }
  function lantern(x, y, z, s = 1) {
    halo.push(x, y, z);
    put(lamp, x, y, z, 0.82 * s, 1.03 * s, 0.82 * s, 0, bulb);
    for (const sign of [-1, 1]) put(gold, x, y + sign * 0.5 * s, z, 0.44 * s, 0.12 * s, 0.44 * s);
    put(gold, x, y - 0.74 * s, z, 0.095 * s, 0.45 * s, 0.095 * s);
  }
  function finish() {
    const points = new THREE.BufferGeometry();
    points.setAttribute('position', new THREE.Float32BufferAttribute(halo, 3));
    group.add(new THREE.Points(points, glow));
    for (const [material, { geo, matrices }] of batches) {
      const mesh = new THREE.InstancedMesh(geo, material, matrices.length);
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.castShadow = material === tile || material === plaster;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  }
  return { put, lantern, finish };
}

function house(details, x, side, h) {
  const { put, lantern } = details;
  const z = riverZ + side * 18;
  const front = z - side * 4.22;
  put(plaster, x, h / 2, z, 10, h, 8);
  for (const sign of [-1, 1]) {
    // Pitched grey roofs, stepped gables and eaves.
    put(tile, x, h + 1.04, z + sign * 2.36, 10.6, 0.31, 5.35, sign * 0.43);
    put(gold, x, h - 0.07, z + sign * 4.8, 10.56, 0.075, 0.1);
    for (let j = 0; j < 3; j++) {
      put(plaster, x + sign * 5, h + j * 0.72, z, 0.41, 1.57, 9 - j * 2.7);
      put(tile, x + sign * 5, h + 0.85 + j * 0.72, z, 0.6, 0.21, 9.4 - j * 2.7);
    }
  }
  put(timber, x, 2.5, front, 10, 3, 0.41);
  put(tile, x, 4.1, front - side * 0.6, 10.3, 0.28, 1.72, side * -0.22);
  for (let i = -2; i <= 2; i++) {
    const u = x + 1.85 * i;
    for (const [v, height] of [
      [2.52, 2.26],
      [(h + 4.2) / 2, h - 4.86],
    ]) {
      put(amber, u, v, front - side * 0.25, 1.48, height, 0.11);
      for (const edge of [-0.63, 0, 0.63])
        put(timber, u + edge, v, front - side * 0.34, 0.089, height, 0.1);
      put(timber, u, v + height * 0.24, front - side * 0.35, 1.51, 0.08, 0.12);
    }
    put(timber, u + 0.85, h / 2 + 0.5, front - side * 0.45, 0.15, h - 1, 0.16);
    if (i % 2 === 0) lantern(u, 3.26, front - side * 1.27, 0.88);
  }
}

const deck = (z) => 7.3 - 5.1 * (z / 12) ** 2;
function stoneBridge(parent, details, x, width, title, plaque) {
  const { put, lantern } = details;
  // A genuinely open arch with a high centre and navigable clearances on
  // either side. Extrude from one bridge face to the other along the stream.
  const arch = new THREE.Shape();
  arch.moveTo(-12, 0);
  arch.lineTo(-12, 2.2);
  arch.quadraticCurveTo(0, 12.4, 12, 2.2);
  arch.lineTo(12, 0);
  arch.lineTo(9.8, 0);
  arch.bezierCurveTo(9, 7.9, -9, 7.9, -9.8, 0);
  arch.closePath();
  const geometry = new THREE.ExtrudeGeometry(arch, {
    depth: width,
    bevelEnabled: false,
    curveSegments: 32,
  });
  geometry.rotateY(-Math.PI / 2);
  const solid = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xa59c88 }));
  solid.position.set(x + width / 2, 0, riverZ);
  solid.castShadow = true;
  parent.add(solid);
  for (const sign of [-1, 1]) {
    const u = x + sign * (width / 2 - 0.17);
    for (let z = -12; z <= 12; z += 1.5) {
      put(plaster, u, deck(z) + 0.63, riverZ + z, 0.39, 1.52, 0.39);
      if (z % 6 === 0) lantern(u, deck(z) + 1.85, riverZ + z, 0.85);
      if (z === 12) continue;
      const rise = deck(z + 1.5) - deck(z);
      const angle = -Math.atan2(rise, 1.5);
      const d = Math.hypot(rise, 1.5) + 0.05;
      for (const h of [0.35, 0.96])
        put(plaster, u, deck(z) + h + rise / 2, riverZ + z + 0.75, 0.28, 0.17, d, angle);
      put(gold, u, deck(z) + rise / 2, riverZ + z + 0.75, 0.53, 0.095, d, angle);
    }
    const board = plaque(
      title,
      2.5,
      1.05,
      x + sign * (width / 2 + 0.04),
      6.56,
      riverZ,
      '#2a4141',
      '#ffd68c',
    );
    board.rotation.y = (sign * Math.PI) / 2;
    parent.add(board);
  }
}

function boat() {
  const group = new THREE.Group();
  const { put, lantern, finish } = fittings(group);
  const hullGeo = new THREE.CylinderGeometry(1, 0.78, 0.77, 12);
  const hull = new THREE.Mesh(hullGeo, timber);
  hull.scale.set(4.34, 1, 1.47);
  hull.position.y = 0.22;
  group.add(hull);
  put(gold, 0, 0.67, 0, 7.48, 0.11, 2.12);
  put(amber, 0, 1.45, 0, 5.66, 1.44, 1.98);
  for (const side of [-1, 1]) {
    for (let i = -3; i <= 3; i++) put(timber, i * 0.95, 1.47, side * 1.01, 0.12, 1.64, 0.12);
    for (const y of [0.82, 1.88, 2.15]) put(timber, 0, y, side * 1.02, 5.85, 0.11, 0.16);
    put(tile, 0, 2.55, side * 0.65, 6.96, 0.26, 1.61, side * 0.41);
    put(gold, 0, 2.21, side * 1.39, 7.08, 0.09, 0.12);
    for (const end of [-1, 1]) lantern(end * 3.1, 1.9, side * 1.03, 0.55);
  }
  for (const end of [-1, 1]) {
    for (const z of [-0.87, -0.26, 0.26, 0.87]) put(timber, end * 2.91, 1.47, z, 0.12, 1.53, 0.1);
    put(timber, end * 2.91, 1.82, 0, 0.11, 0.12, 2.1);
    put(timber, end * 2.91, 1.02, 0, 0.11, 0.12, 2.1);
  }
  put(gold, 0, 2.96, 0, 7.2, 0.16, 0.25);
  finish();
  return group;
}

function prow() {
  const group = new THREE.Group();
  const { put, lantern, finish } = fittings(group);
  put(timber, 1.8, 0.6, 0, 3.66, 0.25, 2.94);
  for (let i = -4; i <= 4; i++) put(timber, 1.8, 0.74, i * 0.3, 3.62, 0.04, 0.28);
  for (let i = -3; i <= 3; i++) put(gold, 3.4, 1.01, i * 0.34, 0.11, 0.36, 0.047);
  put(gold, 3.46, 0.82, 0, 0.11, 0.045, 2.66);
  for (const side of [-1, 1]) {
    put(timber, 1.8, 0.92, side * 1.43, 3.65, 0.7, 0.18);
    put(gold, 1.8, 1.29, side * 1.43, 3.67, 0.065, 0.2);
    put(timber, 3.53, 1.04, side * 1.36, 0.18, 1.08, 0.18);
    lantern(3.53, 1.69, side * 1.36, 0.47);
  }
  put(timber, 3.53, 0.91, 0, 0.18, 0.77, 2.8);
  put(gold, 3.53, 1.3, 0, 0.19, 0.06, 2.82);
  finish();
  return group;
}

// Two-way foot traffic on the curved decks and the lamp-lit shopfronts.
function eveningStroll(parent, camera) {
  const group = new THREE.Group();
  parent.add(group);
  const { begin, walker, finish } = crowd(group, 48);
  const visitors = [];
  function path(x, z, length, count, arch = false) {
    for (let i = 0; i < count; i++) {
      const sign = i % 2 ? 1 : -1;
      visitors.push({
        originX: x,
        originZ: z,
        length,
        arch,
        sign,
        phase: (i / count + (x % 7) * 0.13) % 1,
        speed: 1.05 + (i % 3) * 0.16,
        style: (i + x) % 5,
        height: i % 7 === 1 ? 0.76 : 0.94 + (i % 4) * 0.05,
        angle: arch ? (sign === 1 ? 0 : Math.PI) : (sign * Math.PI) / 2,
      });
    }
  }
  for (const x of [123, 187]) path(x, riverZ - 12, 24, 7, true);
  for (const side of [-1, 1]) {
    path(84, riverZ + side * 12.28, side > 0 ? 22 : 28, 6);
    path(191, riverZ + side * 12.28, 16, 4);
  }
  return (time) => {
    group.visible =
      Math.hypot(camera.position.x - 145, camera.position.z - riverZ, camera.position.y) < 145;
    if (!group.visible) return;
    begin();
    for (const a of visitors) {
      const t = THREE.MathUtils.euclideanModulo(a.phase * a.length + time * a.speed * a.sign, a.length);
      a.s = t;
      a.x = a.originX + (a.arch ? a.sign * 0.89 : t);
      a.z = a.originZ + (a.arch ? t : a.sign * 0.33);
      a.scale = THREE.MathUtils.smoothstep(Math.min(t, a.length - t), 0, 1.6);
      walker(a, a.arch ? deck(t - 12) : 1.18);
    }
    finish();
  };
}

export function addRiverLife(parent, ctx, plaque) {
  const details = fittings(parent);
  for (const x of [87, 97, 107, 177, 197, 207]) house(details, x, -1, x % 4 === 1 ? 6.6 : 8.2);
  for (const x of [87, 97, 197, 207]) house(details, x, 1, x % 4 === 1 ? 8 : 6.6);
  for (const side of [-1, 1]) {
    const z = riverZ + side * 10.35;
    for (const [x, d] of [
      [97, side > 0 ? 24 : 30],
      [199, 18],
    ]) {
      details.put(plaster, x, 0.58, riverZ + side * 12.6, d, 1.16, 2.4);
    }
    details.put(gold, 145, 1.12, z, 125, 0.09, 0.13);
    for (let x = 84; x <= 206; x += 5) {
      if (Math.abs(x - 123) < 4 || Math.abs(x - 187) < 4 || (side > 0 && x >= 120 && x < 170)) continue;
      details.put(timber, x, 2.96, z, 0.15, 3.6, 0.15);
      details.put(timber, x, 4.74, z - side * 0.35, 0.13, 0.14, 1.02);
      details.lantern(x, 4.1, z - side * 0.74, 0.95);
    }
  }
  // Cross-river festival lights frame the bend downstream of the second arch.
  for (const x of [104, 199, 215]) {
    const cord = [];
    for (let i = -6; i <= 6; i++) {
      const z = riverZ + i * 1.72;
      const h = 7.75 + i * i * 0.056;
      cord.push(new THREE.Vector3(x, h, z));
      if (Math.abs(i) < 6) {
        details.put(timber, x, h - 0.22, z, 0.046, 0.5, 0.046);
        details.lantern(x, h - 0.72, z, 0.86);
      } else details.put(timber, x, h / 2, z, 0.23, h, 0.23);
    }
    parent.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 24, 0.042, 4), timber),
    );
  }
  stoneBridge(parent, details, 123, 5.8, '文德桥', plaque);
  stoneBridge(parent, details, 187, 4.6, '桃叶渡', plaque);
  details.finish();
  const vessel = boat();
  const fleet = [vessel, vessel.clone(), vessel.clone()];
  const path = new THREE.CatmullRomCurve3(
    [
      [86, 201],
      [91, 196.5],
      [104, 196.5],
      [145, 196.5],
      [191, 196.5],
      [199, 196.5],
      [204, 201],
      [199, 205.5],
      [191, 205.5],
      [145, 205.5],
      [104, 205.5],
      [91, 205.5],
    ].map(([x, z]) => new THREE.Vector3(x, waterLevel, z)),
    true,
  );
  path.arcLengthDivisions = 512;
  const bow = prow();
  parent.add(...fleet, bow);
  const stroll = eveningStroll(parent, ctx.camera);
  const updateWater = riverMirror(parent, ctx);
  const tangent = new THREE.Vector3();
  ctx.addUpdater((dt, elapsed) => {
    const night = ctx.night || 0;
    glow.uniforms.strength.value = night * 0.55;
    glow.uniforms.pixels.value = ctx.renderer.domElement.height;
    gold.emissiveIntensity = 0.08 + 1.19 * night;
    lamp.emissiveIntensity = 0.18 + night * 1.55;
    amber.emissiveIntensity = 0.04 + night * 0.73;
    if (ctx.streets) return;
    // Schedule passing boats on the same timeline so pausing, dragging and
    // replaying keep the temple gate and the dragon wall clear at each stop.
    const phase = ctx.cruise == null ? elapsed * 0.0105 + 0.1 : 0.256 + ctx.cruise * 0.3;
    fleet.forEach((boat, i) => {
      const u = (phase + i / fleet.length) % 1;
      path.getPointAt(u, boat.position);
      path.getTangentAt(u, tangent);
      boat.rotation.y = -Math.atan2(tangent.z, tangent.x);
      boat.position.y += 0.055 * Math.sin(elapsed * 1.67 + i);
    });
    bow.visible = ctx.cruise != null;
    if (bow.visible) {
      const [x, y, z] = sampleCruise(ctx.cruise).cam;
      bow.position.set(x, y - 2.16, z);
    }
    stroll(ctx.cruise == null ? elapsed : ctx.cruise * 50);
    updateWater(elapsed, night);
  });
}
