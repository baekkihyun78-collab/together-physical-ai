// 6축 로봇팔 3D 화면. 계산은 kinematics.js가 맡고, 여기서는 그리기와 조작만 다룹니다.
import * as THREE from "three";
import { TransformControls } from "three/addons/controls/TransformControls.js";
import * as K from "./kinematics.js";
import { createStage, between, mat, COLORS } from "./stage.js";
import { PATHS } from "./paths.js";

const RAD = Math.PI / 180, TOOL = 0.1;
export const HOME = [0, -100, 105, -95, -90, 0].map((d) => d * RAD);
// 플랜지에서 집게 끝까지의 길이를 마지막 축에 더해, 계산 기준점을 집게 끝으로 둡니다.
export const DH = { ...K.UR5_DH, d: [...K.UR5_DH.d.slice(0, 5), K.UR5_DH.d[5] + TOOL] };

export function createArm(el, { hero = false, onChange } = {}) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = hero
    ? createStage(el, { eye: [-0.35, 0.62, 2.55], look: [-0.35, 0.42, 0], fov: 30, bg: null, grid: false, orbit: false })
    : createStage(el, { eye: [-1.25, 0.95, 1.45], look: [-0.22, 0.32, 0], fov: 40 });
  const { scene, camera, renderer, controls } = stage;
  const root = new THREE.Group(); // 로봇 좌표계는 Z가 위쪽
  root.rotation.x = -Math.PI / 2;
  scene.add(root);

  const cyl = new THREE.CylinderGeometry(1, 1, 1, 36);
  const add = (material, parent = root) => {
    const m = new THREE.Mesh(cyl, material);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const mLink = mat(COLORS.coral), mJoint = mat(COLORS.white), mDark = mat(COLORS.steel);
  between(add(mDark), [0, 0, 0], [0, 0, 0.035], 0.1);
  const joints = HOME.map(() => add(mJoint)), caps = HOME.map(() => [add(mDark), add(mDark)]), links = Array.from({ length: 11 }, () => add(mLink));
  const gripper = new THREE.Group();
  gripper.matrixAutoUpdate = false;
  root.add(gripper);
  const box = (x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), m); b.castShadow = true; gripper.add(b); return b; };
  box(0.1, 0.04, 0.03, mDark).position.z = -TOOL + 0.015;
  const fingers = [1, -1].map((s) => { const f = box(0.014, 0.026, 0.075, mJoint); f.position.set(s * 0.034, 0, -0.035); return f; });

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.028, 28, 18), mat(COLORS.yellow, { emissive: 0x6b5200 }));
  root.add(ball);
  const handle = new THREE.Group();
  root.add(handle);

  const N = 700, tpos = new Float32Array(N * 3), tgeo = new THREE.BufferGeometry();
  tgeo.setAttribute("position", new THREE.BufferAttribute(tpos, 3));
  tgeo.setDrawRange(0, 0);
  const trail = new THREE.Line(tgeo, new THREE.LineBasicMaterial({ color: COLORS.sky }));
  trail.frustumCulled = false;
  trail.visible = !hero;
  root.add(trail);
  let tn = 0;
  const pushTrail = (p) => {
    if (tn && Math.hypot(...p.map((v, i) => v - tpos[(tn - 1) * 3 + i])) < 0.004) return;
    if (tn < N) tn++; else tpos.copyWithin(0, 3);
    tpos.set(p, (tn - 1) * 3);
    tgeo.setDrawRange(0, tn);
    tgeo.attributes.position.needsUpdate = true;
  };

  const s = { mode: "ik", q: [...HOME], target: K.pos(K.forward(HOME, DH).ee), rpy: null, err: 0, tween: null, path: null, grip: 0, gripTo: 0, dirty: true, dragging: false };
  let tc = null;
  if (!hero) {
    tc = new TransformControls(camera, renderer.domElement);
    tc.setSize(0.95);
    tc.addEventListener("dragging-changed", (e) => { controls.enabled = !e.value; s.dragging = e.value; if (e.value) stop(); });
    tc.addEventListener("objectChange", () => { s.target = handle.position.toArray(); s.dirty = true; });
    tc.attach(handle);
    scene.add(tc.getHelper());
    controls.enableZoom = false;
  }
  ball.visible = hero;

  function stop() { s.tween = null; s.path = null; }
  const tip = () => K.pos(K.forward(s.q, DH).ee);
  const m4 = new THREE.Matrix4();

  function draw() {
    const { frames, mids, ee } = K.forward(s.q, DH);
    for (let i = 0; i < 6; i++) {
      const p = K.pos(frames[i]), z = K.zAxis(frames[i]), r = i < 3 ? 0.058 : 0.044, h = i < 3 ? 0.068 : 0.052;
      const at = (t) => p.map((v, k) => v + z[k] * t);
      between(joints[i], at(-h), at(h), r);
      between(caps[i][0], at(h), at(h + 0.008), r * 0.72);
      between(caps[i][1], at(-h - 0.008), at(-h), r * 0.72);
      const w = i < 3 ? 0.044 : 0.034;
      between(links[2 * i], p, i === 5 ? mids[5].map((v, k) => v - z[k] * TOOL) : mids[i], w);
      if (i < 5) between(links[2 * i + 1], mids[i], K.pos(frames[i + 1]), w);
    }
    gripper.matrix.copy(m4.set(...ee));
    gripper.matrixWorldNeedsUpdate = true;
    fingers.forEach((f, i) => (f.position.x = (i ? -1 : 1) * (0.038 - 0.014 * s.grip)));
    if (!s.dragging) handle.position.set(...s.target);
    if (hero) ball.position.set(...s.target);
    const P = K.pos(ee);
    if (!hero) pushTrail(P);
    onChange?.({ mode: s.mode, q: s.q.map((v) => v / RAD), tip: P, rpy: K.matrixToRpy(ee).map((v) => v / RAD), target: s.target, err: s.err, w: K.manipulability(K.jacobian(frames)), path: s.path?.name || null });
  }

  // 첫 화면: 포인터를 따라 움직이는 목표점
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.16), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  let goal = null, t = 0;
  const onMove = (e) => {
    const b = el.getBoundingClientRect();
    if (e.clientY > b.bottom + 80) return;
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(plane, hit)) return;
    goal = clampGoal([hit.x, -hit.z, hit.y]);
  };
  function clampGoal([x, y, z]) {
    x = Math.min(-0.3, Math.max(-0.8, x)); z = Math.min(0.8, Math.max(0.1, z));
    const k = Math.min(1, 0.78 / Math.hypot(x, z - 0.09));
    return [x * k, y, 0.09 + (z - 0.09) * k];
  }
  const onDown = () => (s.gripTo = 1), onUp = () => (s.gripTo = 0);
  if (hero) {
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
  }

  stage.start((dt) => {
    t += dt;
    if (hero) {
      const g = goal || (still ? s.target : clampGoal([-0.55 + 0.17 * Math.sin(t * 0.7), -0.16, 0.42 + 0.2 * Math.sin(t * 1.1)]));
      const k = 1 - Math.exp(-dt * 5);
      s.target = s.target.map((v, i) => v + (g[i] - v) * k);
      s.dirty = true;
    }
    if (s.grip !== s.gripTo) { s.grip += Math.sign(s.gripTo - s.grip) * Math.min(Math.abs(s.gripTo - s.grip), dt * 6); s.dirty = true; }
    if (s.tween) {
      const w = s.tween;
      w.t = Math.min(1, w.t + dt / 1.1);
      const e = w.t * w.t * (3 - 2 * w.t);
      s.q = w.from.map((f, i) => f + (w.to[i] - f) * e);
      s.target = tip();
      if (w.t >= 1) s.tween = null;
      s.dirty = true;
    }
    if (s.path) {
      const p = s.path;
      p.t += dt / p.dur;
      s.target = PATHS[p.name].at(p.t % 1, p.origin);
      s.dirty = true;
    }
    if (s.dirty) {
      if (s.mode === "ik" && !s.tween) {
        const r = s.rpy ? K.ikDLS(s.q, K.rpyToMatrix(...s.rpy, s.target), { iters: 14, dh: DH }) : K.ikPosition(s.q, s.target, HOME, { iters: 10, dh: DH });
        const moved = Math.max(...r.q.map((v, i) => Math.abs(v - s.q[i])));
        s.q = r.q;
        s.err = r.err;
        draw();
        s.dirty = moved > 1e-4;
      } else { draw(); s.dirty = false; }
    }
  }, (w, h) => {
    if (!hero) return;
    // 넓은 화면에서는 로봇을 오른쪽에, 좁은 화면에서는 가운데에 둡니다.
    const wide = w > 860;
    camera.position.z = wide ? 2.55 : 2.7;
    camera.setViewOffset(w, h, wide ? -w * 0.23 : 0, 0, w, h);
  });

  return {
    setMode(m) {
      stop(); s.mode = m; s.err = 0; s.target = tip(); s.dirty = true;
      if (m === "ik") tc.attach(handle); else tc.detach();
    },
    setJoint(i, deg) { stop(); s.q[i] = deg * RAD; s.target = tip(); s.dirty = true; },
    setTarget(axis, v) { stop(); s.target = s.target.map((x, i) => (i === axis ? v : x)); s.dirty = true; },
    lockTool(on) { s.rpy = on ? K.matrixToRpy(K.forward(s.q, DH).ee) : null; s.dirty = true; },
    setRpy(i, deg) { stop(); s.rpy = s.rpy.map((x, k) => (k === i ? deg * RAD : x)); s.dirty = true; },
    home() { stop(); s.rpy = null; s.tween = { from: s.q, to: HOME, t: 0 }; s.err = 0; },
    play(name) {
      const same = s.path?.name === name;
      stop();
      s.dirty = true;
      if (same) return;
      s.mode = "ik"; s.rpy = null; s.q = [...HOME]; tn = 0; tgeo.setDrawRange(0, 0);
      tc.attach(handle);
      s.path = { name, t: 0, dur: PATHS[name].dur, origin: K.pos(K.forward(HOME, DH).ee) };
    },
    grip() { s.gripTo = s.gripTo ? 0 : 1; s.dirty = true; },
    clearTrail() { tn = 0; tgeo.setDrawRange(0, 0); },
    dispose() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      tc?.detach(); tc?.dispose();
      stage.dispose();
    },
  };
}
