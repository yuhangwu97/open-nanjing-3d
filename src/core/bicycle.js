import * as THREE from 'three';

export function cycleSpeed(speed, pedal, brake, sprint, dt) {
  const acceleration = brake ? -6.2 : pedal ? (sprint ? 3.8 : 2.04) : -0.75;
  return Math.max(0, Math.min(11, speed + dt * (acceleration - 0.032 * speed * speed)));
}

export function handlebars(camera) {
  const bars = new THREE.Group();
  camera.add(bars);
  const metal = new THREE.MeshStandardMaterial({ color: 0x819597, metalness: 0.23, roughness: 0.32 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xf5ac39, roughness: 0.29 });
  const leather = new THREE.MeshLambertMaterial({ color: 0x77412b });
  const dark = new THREE.MeshLambertMaterial({ color: 0x213037 });
  const mesh = (geo, mat) => {
    const obj = new THREE.Mesh(geo, mat);
    bars.add(obj);
    return obj;
  };
  const tube = (points, r, mat) => {
    const arc = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    mesh(new THREE.TubeGeometry(arc, 16, r, 10), mat);
  };
  tube(
    [
      [0, -0.32, -0.08],
      [0, -0.16, -0.07],
      [0, 0, 0],
    ],
    0.035,
    metal,
  );
  for (const s of [-1, 1]) {
    tube(
      [
        [0, 0, 0],
        [0.19 * s, 0, 0],
        [0.28 * s, 0.04, 0.02],
        [0.43 * s, 0.047, 0.06],
      ],
      0.019,
      metal,
    );
    tube(
      [
        [0.273 * s, 0.038, 0.018],
        [0.464 * s, 0.047, 0.07],
      ],
      0.031,
      leather,
    );
    for (const x of [0.275, 0.455]) {
      const ring = mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.016, 12), brass);
      ring.rotation.z = Math.PI / 2;
      ring.position.set(x * s, 0.045, x * 0.262 - 0.05);
    }
    tube(
      [
        [0.267 * s, 0.039, 0],
        [0.289 * s, 0.037, -0.072],
        [0.419 * s, 0.02, -0.081],
      ],
      0.011,
      dark,
    );
    tube(
      [
        [0.27 * s, 0.03, -0.04],
        [0.23 * s, 0.027, -0.09],
        [0.058 * s, -0.121, -0.13],
        [0, -0.32, -0.05],
      ],
      0.005,
      dark,
    );
  }
  const bell = mesh(new THREE.SphereGeometry(0.051, 18, 10), brass);
  bell.scale.y = 0.81;
  bell.position.set(-0.207, 0.075, 0.01);
  mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.014, 14), dark).position.set(-0.207, 0.055, 0.01);
  mesh(new THREE.BoxGeometry(0.093, 0.054, 0.068), dark).position.y = 0.008;
  mesh(new THREE.BoxGeometry(0.073, 0.008, 0.047), brass).position.y = 0.036;
  bars.visible = false;
  return (visible, steer = 0, distance = 0) => {
    bars.visible = visible;
    if (!visible) return;
    bars.scale.set(0.15 * Math.min(1, camera.aspect / 0.92), 0.15, 0.15);
    bars.position.set(0, -0.067 + Math.sin(distance * 1.4) * 0.00065, -0.124);
    bars.rotation.set(0.04, -steer * 0.14, -steer * 0.055);
  };
}
