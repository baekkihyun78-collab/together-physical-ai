// 양팔 휴머노이드의 물건 옮기기. 계획(steps)을 받아 팔 궤적으로 바꾸고, 두 마디 역기구학으로 팔꿈치 위치를 구합니다.
import * as THREE from "three";
import { createStage, between, mat, COLORS } from "./stage.js";
import { OBJECTS, PLACES } from "../plan.js";

const TOP = 0.75, SIZE = 0.056, HAND = 0.15, UPPER = 0.31, FORE = 0.31, LIFT = 0.17;
const START = { red: [-0.21, 0.35], yellow: [-0.07, 0.35], green: [0.07, 0.35], ball: [0.21, 0.35] };
const SLOTS = {
  left: [[-0.45, 0.33], [-0.37, 0.33], [-0.45, 0.41], [-0.37, 0.41]],
  right: [[0.37, 0.33], [0.45, 0.33], [0.37, 0.41], [0.45, 0.41]],
  center: [[-0.07, 0.35], [0.07, 0.35], [-0.21, 0.35], [0.21, 0.35]],
};
const HANDOVER = [0, 0.46];
const REST = [[-0.32, 1.0, 0.24], [0.32, 1.0, 0.24]];

// 어깨-손목 거리와 팔꿈치가 향할 쪽을 정해 팔꿈치 위치를 구합니다.
export function elbow(shoulder, wrist, side) {
  const S = new THREE.Vector3(...shoulder), d = new THREE.Vector3(...wrist).sub(S);
  const L = Math.min(d.length(), UPPER + FORE - 1e-4), n = d.clone().normalize();
  const a = (UPPER ** 2 - FORE ** 2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, UPPER ** 2 - a * a));
  const pole = new THREE.Vector3(side * 0.9, -0.8, -0.35);
  pole.addScaledVector(n, -pole.dot(n)).normalize();
  return S.addScaledVector(n, a).addScaledVector(pole, h).toArray();
}

export function createPicker(el, { onStep, onIdle } = {}) {
  const stage = createStage(el, { eye: [0, 1.62, 1.95], look: [0, 0.98, 0.12], fov: 38 });
  const { scene, controls } = stage;
  controls.minAzimuthAngle = -0.9; controls.maxAzimuthAngle = 0.9; controls.minPolarAngle = 0.5;
  const white = mat(COLORS.white), dark = mat(COLORS.steel), coral = mat(COLORS.coral);
  const mesh = (geo, m, p, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  mesh(new THREE.BoxGeometry(1.25, 0.04, 0.52), mat(0xdfe6fb), [0, TOP - 0.02, 0.42]);
  [[-0.57, 0.2], [0.57, 0.2], [-0.57, 0.64], [0.57, 0.64]].forEach(([x, z]) => mesh(new THREE.CylinderGeometry(0.02, 0.02, TOP - 0.04, 12), dark, [x, (TOP - 0.04) / 2, z]));
  [[-0.41, COLORS.sky], [0.41, COLORS.yellow]].forEach(([x, c]) => mesh(new THREE.CylinderGeometry(0.115, 0.1, 0.012, 48), mat(c), [x, TOP + 0.006, 0.37]));
  // 몸통과 머리
  mesh(new THREE.CapsuleGeometry(0.15, 0.26, 8, 28).scale(1.05, 1, 0.75), white, [0, 1.06, -0.04]);
  mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 24), dark, [0, 0.6, -0.04]);
  mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.08, 32), dark, [0, 0.04, -0.04]);
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 24), white, [0, 0.25, -0.04]);
  const head = new THREE.Group();
  head.position.set(0, 1.45, -0.02);
  scene.add(head);
  mesh(new THREE.SphereGeometry(0.115, 32, 22), white, [0, 0, 0], head);
  mesh(new THREE.SphereGeometry(0.1, 32, 18).scale(0.92, 0.5, 0.45), mat(0x22315c, { roughness: 0.2 }), [0, 0.005, 0.078], head);
  [-0.036, 0.036].forEach((x) => mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: COLORS.sky }), [x, 0.012, 0.116], head));

  const unit = new THREE.CylinderGeometry(1, 1, 1, 24), sph = new THREE.SphereGeometry(1, 24, 16);
  const arms = [-1, 1].map((side, i) => {
    const m = (geo, mt) => mesh(geo, mt, [0, 0, 0]);
    const a = { side, shoulder: [side * 0.2, 1.24, -0.03], p: [...REST[i]], grip: 0, hold: null, upper: m(unit, white), fore: m(unit, white), s: m(sph, coral), e: m(sph, coral), w: m(sph, dark), hand: new THREE.Group() };
    scene.add(a.hand);
    mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.06, 20), dark, [0, -0.045, 0], a.hand);
    a.f = [-1, 1].map((k) => { const f = mesh(new THREE.BoxGeometry(0.012, 0.085, 0.03), coral, [k * 0.04, -0.115, 0], a.hand); f.userData.k = k; return f; });
    return a;
  });

  const obj = {};
  Object.keys(OBJECTS).forEach((k) => {
    const color = { red: 0xff5a5a, yellow: 0xffd24a, green: 0x5fd39a, ball: 0x4aa3ff }[k];
    const o = mesh(k === "ball" ? new THREE.SphereGeometry(SIZE / 2, 28, 18) : new THREE.BoxGeometry(SIZE, SIZE, SIZE), mat(color), [START[k][0], TOP + SIZE / 2, START[k][1]]);
    obj[k] = { mesh: o, place: "center", on: null };
  });
  const plateY = (place) => (place === "left" || place === "right" ? TOP + 0.012 : TOP);
  const above = (k) => Object.keys(obj).find((o) => obj[o].on === k);
  const near = (x, z, me) => Object.keys(obj).some((o) => o !== me && !obj[o].on && Math.hypot(obj[o].mesh.position.x - x, obj[o].mesh.position.z - z) < 0.06);
  const freeSlot = (place, me) => SLOTS[place].find(([x, z]) => !near(x, z, me));

  let queue = [], cur = null, steps = [], failed = false;
  const move = (i, to, dur, extra = {}) => queue.push({ i, to, dur, ...extra });
  const carry = (i, from, to, key) => {
    const up = (p) => [p[0], p[1] + LIFT, p[2]], w = (p) => [p[0], p[1] + HAND, p[2]];
    move(i, up(w(from)), 0.75, { look: from });
    move(i, w(from), 0.4);
    move(i, w(from), 0.22, { grip: 1, grab: key });
    move(i, up(w(from)), 0.4);
    move(i, up(w(to)), 0.75, { look: to });
    move(i, w(to), 0.4);
    move(i, w(to), 0.2, { grip: 0, drop: key, at: to });
    move(i, up(w(to)), 0.35);
  };
  const reach = (i, x) => arms[i].side * x > -0.13;

  function plan(step) {
    if (step.action === "wave") {
      const p = [0.44, 1.5, 0.12];
      move(1, p, 0.7, { look: [0, 1.4, 2] });
      for (let k = 0; k < 4; k++) move(1, [p[0] + (k % 2 ? 0.07 : -0.07), p[1], p[2]], 0.26);
      move(1, REST[1], 0.7);
      return null;
    }
    if (step.action === "reset") {
      Object.keys(obj).forEach((k) => { obj[k].mesh.position.set(START[k][0], TOP + SIZE / 2, START[k][1]); obj[k].place = "center"; obj[k].on = null; });
      return null;
    }
    const { object: k, place } = step, o = obj[k];
    if (above(k)) return `${OBJECTS[k]} 위에 ${OBJECTS[above(k)]}이 있어서 집을 수 없어요. 위에 있는 것부터 옮겨 주세요.`;
    const from = o.mesh.position.toArray();
    let to, base = null;
    if (place.startsWith("on_")) {
      base = place.slice(3);
      if (above(base)) return `${OBJECTS[base]} 위에는 이미 다른 물건이 있어요.`;
      const b = obj[base].mesh.position;
      to = [b.x, b.y + SIZE, b.z];
      if (to[1] > TOP + SIZE * 3.2) return "너무 높아서 더 쌓을 수 없어요.";
    } else {
      const s = freeSlot(place, k);
      if (!s) return `${PLACES[place]}에 빈자리가 없어요.`;
      to = [s[0], plateY(place) + SIZE / 2, s[1]];
    }
    const pref = [0, 1].filter((i) => reach(i, from[0]) && reach(i, to[0]));
    if (pref.length) {
      const i = pref.sort((a, b) => Math.abs(arms[a].side * 0.2 - from[0]) + Math.abs(arms[a].side * 0.2 - to[0]) - Math.abs(arms[b].side * 0.2 - from[0]) - Math.abs(arms[b].side * 0.2 - to[0]))[0];
      carry(i, from, to, k);
      move(i, REST[i], 0.5);
    } else {
      // 한 팔로 닿지 않으면 가운데에 내려놓고 다른 팔이 이어받습니다.
      const a = from[0] < 0 ? 0 : 1, b = 1 - a, mid = [HANDOVER[0], TOP + SIZE / 2, HANDOVER[1]];
      carry(a, from, mid, k);
      move(a, REST[a], 0.5);
      carry(b, mid, to, k);
      move(b, REST[b], 0.5);
    }
    o.next = { place, on: base };
    return null;
  }

  function advance() {
    while (!queue.length && steps.length) {
      const step = steps.shift(), error = plan(step);
      onStep?.({ step, error, left: steps.length });
      if (error) failed = true;
    }
    cur = queue.shift() || null;
    if (cur) { cur.from = [...arms[cur.i].p]; cur.g0 = arms[cur.i].grip; cur.t = 0; }
    else { onIdle?.({ failed }); failed = false; busy = false; }
  }
  let busy = false;
  const look = new THREE.Vector3(0, 1.0, 0.6), lookTo = new THREE.Vector3(0, 1.1, 1.5), tmp = new THREE.Vector3();

  stage.start((dt) => {
    if (cur) {
      const a = arms[cur.i];
      cur.t = Math.min(1, cur.t + dt / cur.dur);
      const e = cur.t * cur.t * (3 - 2 * cur.t);
      a.p = cur.from.map((v, k) => v + (cur.to[k] - v) * e);
      if (cur.grip !== undefined) a.grip = cur.g0 + (cur.grip - cur.g0) * e;
      if (cur.look) lookTo.set(...cur.look);
      if (cur.t >= 1) {
        if (cur.grab) a.hold = cur.grab;
        if (cur.drop) {
          const o = obj[cur.drop];
          o.mesh.position.set(...cur.at); a.hold = null;
          if (o.next) { o.place = o.next.place; o.on = o.next.on; }
        }
        advance();
      }
    } else if (!busy) lookTo.set(0, 1.35, 2);
    arms.forEach((a) => {
      const el2 = elbow(a.shoulder, a.p, a.side);
      between(a.upper, a.shoulder, el2, 0.042); between(a.fore, el2, a.p, 0.035);
      a.s.position.set(...a.shoulder); a.s.scale.setScalar(0.062);
      a.e.position.set(...el2); a.e.scale.setScalar(0.046);
      a.w.position.set(...a.p); a.w.scale.setScalar(0.036);
      a.hand.position.set(...a.p);
      a.hand.rotation.x = a.p[1] > 1.35 ? Math.PI : 0;
      a.f.forEach((f) => (f.position.x = f.userData.k * (0.046 - 0.012 * a.grip)));
      if (a.hold) obj[a.hold].mesh.position.set(a.p[0], a.p[1] - HAND, a.p[2]);
    });
    look.lerp(lookTo, 1 - Math.exp(-dt * 6));
    head.lookAt(tmp.copy(look));
  }, (w, h) => { stage.camera.fov = w / h < 1.05 ? 52 : 38; }); // 세로로 긴 화면에서는 탁자 전체가 보이게

  return {
    run(list) { if (busy) return false; steps = [...list]; busy = true; advance(); return true; },
    get busy() { return busy; },
    state: () => Object.fromEntries(Object.entries(obj).map(([k, o]) => [k, o.on ? `on_${o.on}` : o.place])),
    dispose: stage.dispose,
  };
}
