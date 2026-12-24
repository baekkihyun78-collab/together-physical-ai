// 4족 보행로봇의 단순화 물리와 강화학습(ARS). Three.js 의존성이 없어 웹 워커와 Node에서 모두 돌아갑니다.
// 모델: 몸통은 강체 하나, 다리는 질량 없는 3관절 다리(관절 관성만 고려), 바닥은 스프링-댐퍼 + 마찰.
// 좌표계: x = 전방, y = 위, z = 오른쪽. 다리 순서: 0 왼앞, 1 오른앞, 2 왼뒤, 3 오른뒤

export const QUAD = {
  mass: 12, half: [0.2, 0.055, 0.09], hipX: 0.19, hipZ: 0.1, abd: 0.05, thigh: 0.2, shank: 0.2,
  stand: [0, 0.75, -1.5], height: 0.29,
};
const I = [0.09, 0.26, 0.22]; // 몸통 관성 (x, y, z축)
const G = 9.81, DT = 1 / 500, DECIM = 10, KP = 45, KD = 1.3, ARM = 0.02, TAU = 28;
const KN = 7000, CN = 70, CT = 90, MU = 0.8;
export const CONTROL_DT = DT * DECIM;
export const N_ACT = 12, N_OBS = 13, N_PARAM = N_ACT * N_OBS;
const GAIT_HZ = 2.2, SCALE = [0.25, 0.5, 0.5], SPEED = 0.6;
const FX = [1, 1, -1, -1], FZ = [-1, 1, -1, 1];

export class QuadEnv {
  constructor() { this.reset(); }
  reset() {
    this.p = [0, QUAD.height, 0]; this.v = [0, 0, 0]; this.q = [1, 0, 0, 0]; this.w = [0, 0, 0]; // w는 몸통 좌표
    this.j = []; this.jd = new Array(12).fill(0); this.target = [];
    for (let l = 0; l < 4; l++) { this.j.push(...QUAD.stand); this.target.push(...QUAD.stand); }
    this.t = 0; this.contact = [false, false, false, false]; this.feet = [[], [], [], []]; this.power = 0; this.fallen = false;
  }
  rot() {
    const [w, x, y, z] = this.q;
    return [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
  }
  // 몸통 좌표에서 다리 관절 위치들 [고관절, 허벅지 시작, 무릎, 발]
  static legPoints(l, a, h, k) {
    const s = FZ[l], ca = Math.cos(a), sa = Math.sin(a);
    const map = (x, y, z) => [FX[l] * QUAD.hipX + x, y * ca - z * sa, s * QUAD.hipZ + y * sa + z * ca];
    const z = s * QUAD.abd, x1 = -QUAD.thigh * Math.sin(h), y1 = -QUAD.thigh * Math.cos(h);
    return [map(0, 0, 0), map(0, 0, z), map(x1, y1, z), map(x1 - QUAD.shank * Math.sin(h + k), y1 - QUAD.shank * Math.cos(h + k), z)];
  }
  physics() {
    const { p, v, w, j, jd } = this, R = this.rot();
    let fx = 0, fy = -G * QUAD.mass, fz = 0, tx = 0, ty = 0, tz = 0;
    for (let l = 0; l < 4; l++) {
      const o = l * 3, a = j[o], h = j[o + 1], k = j[o + 2], s = FZ[l];
      const ca = Math.cos(a), sa = Math.sin(a), sh = Math.sin(h), ch = Math.cos(h), shk = Math.sin(h + k), chk = Math.cos(h + k);
      const L1 = QUAD.thigh, L2 = QUAD.shank, z0 = s * QUAD.abd;
      const x = -L1 * sh - L2 * shk, y = -L1 * ch - L2 * chk;
      const bx = FX[l] * QUAD.hipX + x, by = y * ca - z0 * sa, bz = s * QUAD.hipZ + y * sa + z0 * ca;
      // 자코비안 (몸통 좌표): 열 = 관절
      const Ja = [0, -y * sa - z0 * ca, y * ca - z0 * sa];
      const hx = -L1 * ch - L2 * chk, hy = L1 * sh + L2 * shk, kx = -L2 * chk, ky = L2 * shk;
      const Jh = [hx, hy * ca, hy * sa], Jk = [kx, ky * ca, ky * sa];
      const vbx = Jh[0] * jd[o + 1] + Jk[0] * jd[o + 2] + w[1] * bz - w[2] * by;
      const vby = Ja[1] * jd[o] + Jh[1] * jd[o + 1] + Jk[1] * jd[o + 2] + w[2] * bx - w[0] * bz;
      const vbz = Ja[2] * jd[o] + Jh[2] * jd[o + 1] + Jk[2] * jd[o + 2] + w[0] * by - w[1] * bx;
      const wy = p[1] + R[3] * bx + R[4] * by + R[5] * bz;
      let Fx = 0, Fy = 0, Fz = 0;
      this.contact[l] = wy < 0;
      if (wy < 0) {
        const vx = v[0] + R[0] * vbx + R[1] * vby + R[2] * vbz, vy = v[1] + R[3] * vbx + R[4] * vby + R[5] * vbz, vz = v[2] + R[6] * vbx + R[7] * vby + R[8] * vbz;
        Fy = Math.max(0, -KN * wy - CN * vy);
        Fx = -CT * vx; Fz = -CT * vz;
        const m = Math.hypot(Fx, Fz), lim = MU * Fy;
        if (m > lim) { Fx *= lim / m; Fz *= lim / m; }
      }
      // 힘을 몸통 좌표로
      const Bx = R[0] * Fx + R[3] * Fy + R[6] * Fz, By = R[1] * Fx + R[4] * Fy + R[7] * Fz, Bz = R[2] * Fx + R[5] * Fy + R[8] * Fz;
      fx += Fx; fy += Fy; fz += Fz;
      tx += by * Bz - bz * By; ty += bz * Bx - bx * Bz; tz += bx * By - by * Bx;
      const ext = [Ja[1] * By + Ja[2] * Bz, Jh[0] * Bx + Jh[1] * By + Jh[2] * Bz, Jk[0] * Bx + Jk[1] * By + Jk[2] * Bz];
      for (let i = 0; i < 3; i++) {
        const u = Math.max(-TAU, Math.min(TAU, KP * (this.target[o + i] - j[o + i]) - KD * jd[o + i]));
        this.power += Math.abs(u * jd[o + i]);
        jd[o + i] = Math.max(-25, Math.min(25, jd[o + i] + ((u + ext[i]) / ARM) * DT));
        j[o + i] += jd[o + i] * DT;
      }
      if (j[o + 2] > -0.3) { j[o + 2] = -0.3; jd[o + 2] = Math.min(0, jd[o + 2]); }
      if (j[o + 2] < -2.6) { j[o + 2] = -2.6; jd[o + 2] = Math.max(0, jd[o + 2]); }
    }
    v[0] += (fx / QUAD.mass) * DT; v[1] += (fy / QUAD.mass) * DT; v[2] += (fz / QUAD.mass) * DT;
    p[0] += v[0] * DT; p[1] += v[1] * DT; p[2] += v[2] * DT;
    w[0] += ((tx - (I[2] - I[1]) * w[1] * w[2]) / I[0]) * DT;
    w[1] += ((ty - (I[0] - I[2]) * w[2] * w[0]) / I[1]) * DT;
    w[2] += ((tz - (I[1] - I[0]) * w[0] * w[1]) / I[2]) * DT;
    const [qw, qx, qy, qz] = this.q, h = DT / 2;
    const n = [qw - h * (qx * w[0] + qy * w[1] + qz * w[2]), qx + h * (qw * w[0] + qy * w[2] - qz * w[1]), qy + h * (qw * w[1] + qz * w[0] - qx * w[2]), qz + h * (qw * w[2] + qx * w[1] - qy * w[0])];
    const m = Math.hypot(...n);
    this.q = n.map((e) => e / m);
  }
  observe() {
    const R = this.rot(), ph = 2 * Math.PI * GAIT_HZ * this.t, yaw = Math.atan2(-R[6], R[0]), w = this.w;
    const vf = this.v[0] * Math.cos(yaw) - this.v[2] * Math.sin(yaw), vs = this.v[0] * Math.sin(yaw) + this.v[2] * Math.cos(yaw);
    return [Math.sin(ph), Math.cos(ph), Math.sin(2 * ph) * 0.5, Math.cos(2 * ph) * 0.5, 0.5, R[5] * 2, R[3] * 2, yaw, w[0] * 0.2, w[1] * 0.2, w[2] * 0.2, vf - SPEED, vs];
  }
  // 정책: 행동 = tanh(W · 관측). 관절 목표 각도를 기본 자세에서 얼마나 바꿀지 정합니다.
  act(W) {
    const o = this.observe();
    for (let i = 0; i < 12; i++) {
      let s = 0;
      for (let k = 0; k < N_OBS; k++) s += W[i * N_OBS + k] * o[k];
      this.target[i] = QUAD.stand[i % 3] + SCALE[i % 3] * Math.tanh(s);
    }
  }
  step(W) {
    if (W) this.act(W);
    this.power = 0;
    const x0 = this.p[0];
    for (let i = 0; i < DECIM; i++) this.physics();
    this.t += CONTROL_DT;
    const R = this.rot(), vx = (this.p[0] - x0) / CONTROL_DT;
    this.fallen = this.p[1] < 0.15 || R[4] < 0.6 || !Number.isFinite(this.p[1]);
    // 보상: 앞으로 가면 +, 넘어지거나 비틀거리거나 옆으로 새면 -
    const reward = 2 * Math.min(vx, SPEED) / SPEED + 0.5 - 0.8 * Math.abs(this.p[2]) - 0.7 * Math.abs(R[6]) - 1.5 * (1 - R[4]) * 5
      - 8 * Math.abs(this.p[1] - 0.28) - 0.03 * (this.w[0] ** 2 + this.w[2] ** 2) - 0.0004 * (this.power / DECIM) - 0.4 * Math.abs(this.v[1]);
    return reward;
  }
}

export function rollout(env, W, seconds = 4) {
  env.reset();
  const n = Math.round(seconds / CONTROL_DT);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const r = env.step(W);
    if (env.fallen) { sum -= 20; break; }
    sum += r;
  }
  return Number.isFinite(sum) ? sum : -100;
}

export function rng(seed) {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

// ARS (Augmented Random Search, Mania 외 2018): 정책을 조금씩 바꿔 시도하고 점수가 좋은 쪽으로 이동
export class Trainer {
  constructor(seed = 1, { dirs = 16, top = 8, noise = 0.12, lr = 0.12 } = {}) {
    Object.assign(this, { dirs, top, noise, lr });
    this.gauss = rng(seed); this.env = new QuadEnv();
    this.W = new Array(N_PARAM).fill(0).map(() => 0.05 * this.gauss());
    this.iter = 0; this.episodes = 0;
  }
  iterate() {
    const c = [];
    for (let d = 0; d < this.dirs; d++) {
      const e = this.W.map(() => this.gauss());
      const a = rollout(this.env, this.W.map((w, i) => w + this.noise * e[i])), b = rollout(this.env, this.W.map((w, i) => w - this.noise * e[i]));
      c.push({ e, a, b, m: Math.max(a, b) });
    }
    c.sort((x, y) => y.m - x.m);
    const best = c.slice(0, this.top), all = best.flatMap((x) => [x.a, x.b]);
    const mean = all.reduce((s, x) => s + x, 0) / all.length;
    const sd = Math.sqrt(all.reduce((s, x) => s + (x - mean) ** 2, 0) / all.length) || 1;
    for (let i = 0; i < N_PARAM; i++) this.W[i] += (this.lr / (this.top * sd)) * best.reduce((s, x) => s + (x.a - x.b) * x.e[i], 0);
    this.iter++; this.episodes += this.dirs * 2 + 1;
    const score = rollout(this.env, this.W);
    return { iter: this.iter, episodes: this.episodes, score, distance: this.env.p[0], fallen: this.env.fallen };
  }
}
