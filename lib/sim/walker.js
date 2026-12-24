// 휴머노이드 모델과 보행 계산. 화면(렌더러)과 분리되어 있어 Node에서도 테스트할 수 있습니다.
import * as THREE from "three";
import * as G from "./gait.js";

const GRAV = 9.81;
export const SIM_DT = 1 / 120;

export const DEFAULTS = { stepLength: 0.16, stepHeight: 0.05, stepTime: 0.8, height: 0.76, sway: 0.054, doubleSupport: 0.3, armSwing: 0.8, speed: 1 };

export function buildHumanoid() {
  const M = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  const mBody = M(0xf3f6ff, 0.1, 0.45), mDark = M(0x3a4a74, 0.3, 0.45), mAccent = M(0xff8562, 0.1, 0.5);
  const mVisor = M(0x7cc8ff, 0.2, 0.25, { emissive: 0x1d5c8c });
  const parts = [];
  const mesh = (geo, mat, parent, pos = [0, 0, 0], mass = 0) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(...pos);
    o.castShadow = true;
    parent.add(o);
    if (mass) parts.push({ obj: o, m: mass });
    return o;
  };
  const group = (parent, pos = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    parent.add(g);
    return g;
  };
  const cap = (r, h) => new THREE.CapsuleGeometry(r, Math.max(0.01, h - 2 * r), 8, 24);
  const sph = (r) => new THREE.SphereGeometry(r, 24, 16);
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);

  const root = new THREE.Group();
  const pelvis = group(root);
  mesh(cap(0.07, 0.28).rotateX(Math.PI / 2), mDark, pelvis, [0, 0.03, 0], 8);
  mesh(cap(0.14, 0.46).scale(0.8, 1, 1.15), mBody, pelvis, [0, 0.33, 0], 26);
  mesh(sph(0.045), mAccent, pelvis, [0.085, 0.4, 0]);
  mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 24), mDark, pelvis, [0, 0.57, 0]);
  mesh(sph(0.115), mBody, pelvis, [0, 0.7, 0], 4);
  mesh(sph(0.09).scale(0.55, 0.5, 1), mVisor, pelvis, [0.078, 0.71, 0]);

  const B = G.BODY;
  const legs = [1, -1].map((side) => {
    const hipRoll = group(pelvis, [0, 0, side * B.hipW]);
    const hipPitch = group(hipRoll);
    mesh(sph(0.065), mDark, hipPitch);
    mesh(cap(0.055, B.thigh), mBody, hipPitch, [0, -B.thigh / 2, 0], 6);
    const knee = group(hipPitch, [0, -B.thigh, 0]);
    mesh(sph(0.06), mAccent, knee);
    mesh(cap(0.047, B.shank), mBody, knee, [0, -B.shank / 2, 0], 3);
    const ankleP = group(knee, [0, -B.shank, 0]);
    const ankleR = group(ankleP);
    mesh(sph(0.045), mDark, ankleR);
    mesh(box(B.foot.back + B.foot.front, 0.04, B.foot.half * 2), mAccent, ankleR, [(B.foot.front - B.foot.back) / 2, -B.ankleH + 0.02, 0], 1);
    return { side, hipRoll, hipPitch, knee, ankleP, ankleR };
  });
  const arms = [1, -1].map((side) => {
    const roll = group(pelvis, [0, 0.48, side * 0.215]);
    roll.rotation.x = -side * 0.08;
    const pitch = group(roll);
    mesh(sph(0.055), mAccent, pitch);
    mesh(cap(0.04, 0.28), mBody, pitch, [0, -0.14, 0], 2);
    const elbow = group(pitch, [0, -0.28, 0]);
    mesh(sph(0.042), mDark, elbow);
    mesh(cap(0.035, 0.24), mBody, elbow, [0, -0.12, 0], 1.5);
    mesh(sph(0.045), mDark, elbow, [0, -0.26, 0]);
    return { side, pitch, elbow };
  });
  return { root, pelvis, legs, arms, parts, totalMass: parts.reduce((s, p) => s + p.m, 0) };
}

export class WalkerSim {
  constructor() {
    this.P = { ...DEFAULTS };
    this.model = buildHumanoid();
    this.mode = "walk";
    this.phase = 0;
    this.time = 0;
    this.simTime = 0;
    this.odo = 0;
    this.lastStep = 0;
    this.com = new THREE.Vector3();
    this.zmp = [0, 0];
    this.ik = [null, null];
    this.plot = [];
    this.tmp = new THREE.Vector3();
    this.resetDynamics();
    for (let i = 0; i < 60; i++) this.step();
  }
  resetDynamics() {
    this.hist = [];
    this.accF = [0, 0, 0];
  }
  setMode(mode) {
    this.mode = mode;
    this.time = 0;
    this.resetDynamics();
  }
  pose() {
    if (this.mode === "walk") return G.walkPose(this.phase, this.P);
    return this.mode === "squat" ? G.squatPose(this.time, this.P) : G.shiftPose(this.time, this.P);
  }
  step() {
    const { P, model } = this;
    if (this.mode === "walk") this.phase += SIM_DT / P.stepTime;
    else this.time += SIM_DT;
    this.simTime += SIM_DT;
    const pose = this.pose();
    if (this.mode === "walk" && pose.step !== this.lastStep) {
      this.odo += P.stepLength * (pose.step - this.lastStep);
      this.lastStep = pose.step;
    }
    this.current = pose;
    model.pelvis.position.set(...pose.pelvis);
    model.legs.forEach((leg, i) => {
      const ik = G.legIK([pose.pelvis[0], pose.pelvis[1], pose.pelvis[2] + leg.side * G.BODY.hipW], pose.feet[i].pos);
      this.ik[i] = ik;
      leg.hipRoll.rotation.x = ik.roll;
      leg.hipPitch.rotation.z = ik.pitch;
      leg.knee.rotation.z = -ik.knee;
      leg.ankleP.rotation.z = ik.ankleP;
      leg.ankleR.rotation.x = ik.ankleR;
    });
    model.arms.forEach((arm, i) => {
      const swing = this.mode === "walk" ? P.armSwing * this.ik[1 - i].pitch : 0;
      arm.pitch.rotation.z = swing;
      arm.elbow.rotation.z = 0.25 + Math.max(0, swing) * 0.6;
    });
    model.root.updateMatrixWorld(true);

    this.com.set(0, 0, 0);
    for (const p of model.parts) this.com.addScaledVector(p.obj.getWorldPosition(this.tmp), p.m);
    this.com.multiplyScalar(1 / model.totalMass);
    // 스텝이 바뀔 때의 좌표 이동에 영향받지 않도록 월드 좌표로 저장
    this.hist.push([this.com.x + this.odo, this.com.y, this.com.z]);
    if (this.hist.length > 3) this.hist.shift();
    if (this.hist.length === 3) {
      const [a, b, c] = this.hist;
      for (let j = 0; j < 3; j++) this.accF[j] += 0.25 * ((c[j] - 2 * b[j] + a[j]) / (SIM_DT * SIM_DT) - this.accF[j]);
    }
    // 카트-테이블 모델: ZMP = COM - (h / g) * COM 가속도
    const h = this.com.y;
    this.zmp = [this.com.x - (h / GRAV) * this.accF[0], this.com.z - (h / GRAV) * this.accF[2]];
    this.plot.push([this.simTime, this.com.z, this.zmp[1]]);
    while (this.plot.length && this.simTime - this.plot[0][0] > 4) this.plot.shift();
  }
  support() {
    const corners = [];
    this.current.feet.forEach((f) => f.contact && corners.push(...G.footCorners(f.pos)));
    const hull = G.convexHull(corners);
    return { hull, margin: G.signedMargin(hull, this.zmp) };
  }
}
