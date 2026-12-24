import * as THREE from "three";
import * as G from "./gait.js";
import { WalkerSim, SIM_DT, DEFAULTS } from "./walker.js";
import { createStage, COLORS } from "./stage.js";

export function createWalker(el, { onFrame } = {}) {
  const stage = createStage(el, { eye: [1.9, 1.15, 2.3], look: [0, 0.72, 0], fov: 38 });
  const { scene, camera, controls, grid, sun } = stage;
  const sim = new WalkerSim();
  scene.add(sim.model.root);
  const area = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: COLORS.sky, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  area.frustumCulled = false;
  const zmp = new THREE.Mesh(new THREE.CircleGeometry(0.026, 28), new THREE.MeshBasicMaterial({ color: COLORS.mint }));
  zmp.rotation.x = -Math.PI / 2;
  const com = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), new THREE.MeshBasicMaterial({ color: COLORS.yellow, depthTest: false }));
  com.renderOrder = 5;
  scene.add(area, zmp, com);
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches, acc = 0, prevX = sim.current.pelvis[0], recent = [];
  stage.start((dt) => {
    if (!paused) {
      acc += dt * sim.P.speed;
      for (let n = 0; acc >= SIM_DT && n < 30; n++, acc -= SIM_DT) sim.step();
      if (acc > SIM_DT * 2) acc = 0;
    }
    const { hull, margin } = sim.support(), pts = [];
    for (let i = 1; i < hull.length - 1; i++) pts.push(hull[0], hull[i], hull[i + 1]);
    area.geometry.dispose();
    area.geometry = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p[0], 0.004, p[1])));
    zmp.position.set(sim.zmp[0], 0.008, sim.zmp[1]);
    zmp.material.color.set(margin >= 0 ? COLORS.mint : 0xff4d4d);
    com.position.copy(sim.com);
    grid.position.x = -(((sim.odo % 0.5) + 0.5) % 0.5);
    const x = sim.current.pelvis[0], dx = x - prevX;
    prevX = x;
    camera.position.x += dx; controls.target.x += dx;
    sun.position.x = x + 2; sun.target.position.x = x;
    if (!paused) recent.push(margin);
    if (recent.length > 90) recent.shift();
    // 최근 1.5초 동안 균형점이 발밑을 벗어난 비율로 판정합니다.
    onFrame?.({ sim, margin, unstable: recent.filter((m) => m < -0.004).length / (recent.length || 1), paused });
  });
  return {
    set(key, v) { sim.P[key] = v; },
    setMode(m) { sim.setMode(m); recent = []; },
    balance() { return (sim.P.sway = Math.round(G.recommendedSway(sim.P, sim.com.y) * 1000) / 1000); },
    pause() { return (paused = !paused); },
    get paused() { return paused; },
    defaults: DEFAULTS,
    dispose: stage.dispose,
  };
}
