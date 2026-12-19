import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

// The mirror needs its normal along local +Z. Rotate the same shoreline and
// shallow shelf into place for both the reflection and the far-view mesh.
function waterGeometry(shore) {
  const vertices = [0, -3, 0], depths = [0], indices = [];
  const segments = 96;
  for (let i = 0; i < segments; i++) {
    const t = i * 2 * Math.PI / segments;
    for (const offset of [-3.2, 0]) {
      const [x, , z] = shore(t, offset, 0);
      vertices.push(x, -z, 0);
      depths.push(offset ? 0 : 1);
    }
    const a = 2 * i + 1, b = 2 * ((i + 1) % segments) + 1;
    indices.push(0, b, a, a, b, b + 1, a, b + 1, a + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('shelf', new THREE.Float32BufferAttribute(depths, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const shader = {
  ...Reflector.ReflectorShader,
  uniforms: { ...Reflector.ReflectorShader.uniforms, seconds: { value: 0 }, night: { value: 0 } },
  vertexShader: `
    uniform mat4 textureMatrix;
    attribute float shelf;
    varying vec4 reflection;
    varying vec2 lake;
    varying float shallows;
    varying vec3 eye;
    void main() {
      vec4 p = vec4(position, 1.);
      reflection = textureMatrix * p;
      eye = cameraPosition - (modelMatrix * p).xyz;
      lake = position.xy;
      shallows = shelf;
      gl_Position = projectionMatrix * modelViewMatrix * p;
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float seconds;
    uniform float night;
    varying vec4 reflection;
    varying vec2 lake;
    varying float shallows;
    varying vec3 eye;
    void main() {
      float a = sin(dot(lake, vec2(1.7, 3.1)) + seconds * 1.1);
      float b = sin(dot(lake, vec2(-1.3, 8.4)) - seconds * 1.5 + 1.2*a);
      float c = sin(lake.y * 21. - seconds * 2.6 + a + b);
      float smoothWater = 1. - smoothstep(45., 145., length(eye));
      vec2 uv = reflection.xy / reflection.w;
      uv += vec2(.0018*(a+b), .004*(b+a*.5+c*smoothWater));
      vec3 image = texture2D(tDiffuse, clamp(uv, .002, .998)).rgb;
      float fresnel = pow(1. - clamp(normalize(eye).y, 0., 1.), 2.);
      vec3 teal = mix(vec3(.013,.17,.175), vec3(.09,.32,.23), shallows);
      vec3 water = mix(teal, vec3(.004,.024,.045), night);
      float glint = smoothstep(1.77, 1.98, b+c) * smoothWater;
      vec3 surface = mix(water * (1. + .065*b), image * vec3(.47,.77,.81), .14 + .46*fresnel);
      gl_FragColor = vec4(surface + vec3(.14,.19,.16)*glint*(1. - .9*night), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function addLakeWater(root, shore, ctx) {
  const geometry = waterGeometry(shore);
  const base = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x429c99 }));
  base.position.y = 0.64;
  base.rotation.x = -Math.PI / 2;
  root.add(base);
  if (!ctx?.renderer.extensions.has('EXT_color_buffer_float')) return;

  // Isolate the local shoreline from the city, route lines and Qinhuai mirror.
  const layer = 10;
  root.traverse(obj => { if (obj !== base && obj.isMesh) obj.layers.enable(layer); });
  ctx.scene.traverse(obj => { if (obj.isLight) obj.layers.enable(layer); });
  const mirror = new Reflector(geometry, { textureWidth: 512, textureHeight: 320, multisample: 0, shader });
  mirror.getReflectionCamera(ctx.camera).layers.set(layer);
  mirror.position.copy(base.position);
  mirror.rotation.copy(base.rotation);
  mirror.visible = false;
  root.add(mirror);
  ctx.addUpdater((dt, elapsed) => {
    const near = ctx.camera.position.distanceToSquared(root.position) < (160 * root.scale.x) ** 2;
    mirror.visible = near && ctx.renderer.shadowMap.enabled && !ctx.streets;
    base.visible = !mirror.visible;
    mirror.material.uniforms.seconds.value = elapsed;
    mirror.material.uniforms.night.value = ctx.night;
  });
}
