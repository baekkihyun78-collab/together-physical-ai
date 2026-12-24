import * as THREE from "three";
import { QuadEnv, QUAD, CONTROL_DT } from "./quad.js";
import { createStage, between, mat, COLORS } from "./stage.js";

export function createQuad(el, { onFrame, onEpisode } = {}) {
  const stage = createStage(el, { eye: [1.0, 0.7, 1.5], look: [0, 0.2, 0], fov: 38 });
  const { scene, camera, controls, sun, grid } = stage;
  const env = new QuadEnv();
  const body = new THREE.Group();
  scene.add(body);
  const part = (geo, m, p = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = true; body.add(o); return o; };
  const white = mat(COLORS.white), coral = mat(COLORS.coral), dark = mat(COLORS.steel);
  part(new THREE.CapsuleGeometry(0.075, 0.3, 8, 24).rotateZ(Math.PI / 2).scale(1, 0.85, 1.15), white);
  part(new THREE.BoxGeometry(0.09, 0.075, 0.11), dark, [0.24, 0.03, 0]);
  part(new THREE.BoxGeometry(0.012, 0.03, 0.085), mat(COLORS.sky, { emissive: 0x1d5c8c }), [0.288, 0.035, 0]);
  const unit = new THREE.CylinderGeometry(1, 1, 1, 20), ball = new THREE.SphereGeometry(1, 20, 14);
  const legs = [0, 1, 2, 3].map(() => ({
    abd: part(unit, dark), thigh: part(unit, white), shank: part(unit, dark),
    hip: part(ball, coral), knee: part(ball, coral), foot: part(ball, coral),
  }));
  const goalLine = new THREE.Group();
  for (let i = 1; i <= 8; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 1), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x4d6199 : COLORS.yellow, transparent: true, opacity: 0.75 }));
    m.rotation.x = -Math.PI / 2; m.position.set(i * 0.5, 0.002, 0); goalLine.add(m);
  }
  scene.add(goalLine);
  let W = null, next = null, acc = 0, hold = 0, camX = 0, paused = false;
  const restart = () => { env.reset(); hold = 0; acc = 0; if (next) { W = next; next = null; } };
  const draw = () => {
    body.position.set(...env.p);
    body.quaternion.set(env.q[1], env.q[2], env.q[3], env.q[0]);
    legs.forEach((g, l) => {
      const [a, h, k, f] = QuadEnv.legPoints(l, env.j[l * 3], env.j[l * 3 + 1], env.j[l * 3 + 2]);
      between(g.abd, a, h, 0.036); between(g.thigh, h, k, 0.026); between(g.shank, k, f, 0.016);
      g.hip.position.set(...h); g.hip.scale.setScalar(0.042);
      g.knee.position.set(...k); g.knee.scale.setScalar(0.027);
      g.foot.position.set(...f); g.foot.scale.setScalar(0.022);
    });
  };
  stage.start((dt) => {
    if (!paused) {
      if (hold > 0) { hold -= dt; if (hold <= 0) restart(); }
      else {
        acc += dt;
        for (let n = 0; acc >= CONTROL_DT && n < 8 && hold <= 0; n++, acc -= CONTROL_DT) {
          env.step(W);
          if (env.fallen || env.t > 7) { hold = env.fallen ? 0.9 : 0.4; onEpisode?.({ fallen: env.fallen, distance: env.p[0], time: env.t }); }
        }
        if (acc > 0.1) acc = 0;
      }
    }
    draw();
    const d = (env.p[0] - camX) * Math.min(1, dt * 4);
    camX += d; camera.position.x += d; controls.target.x += d; sun.position.x = camX + 2; sun.target.position.x = camX;
    onFrame?.({ distance: env.p[0], fallen: env.fallen, contact: env.contact });
  });
  return {
    // now=true면 바로, 아니면 이번 시도가 끝난 뒤에 새 정책으로 바꿉니다.
    setPolicy(w, now) { next = w; if (now) restart(); },
    push() { env.v[2] += 0.9; env.w[0] += 1.2; },
    pause(v) { paused = v; },
    restart, dispose: stage.dispose,
  };
}
