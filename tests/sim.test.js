import test from "node:test";
import assert from "node:assert/strict";
import * as K from "../lib/sim/kinematics.js";
import { WalkerSim } from "../lib/sim/walker.js";
import { Trainer } from "../lib/sim/quad.js";
import { PATHS } from "../lib/sim/paths.js";
import { parseCommand, cleanPlan } from "../lib/plan.js";

const HOME = [0, -100, 105, -95, -90, 0].map((d) => (d * Math.PI) / 180);
const DH = { ...K.UR5_DH, d: [...K.UR5_DH.d.slice(0, 5), 0.1823] };

test("모든 손끝 프리셋을 오차 2mm 안에서 따라간다", () => {
  const o = K.pos(K.forward(HOME, DH).ee);
  for (const [name, p] of Object.entries(PATHS)) {
    let q = [...HOME], worst = 0;
    const n = p.dur * 60;
    for (let i = 0; i < n * 2; i++) {
      const r = K.ikPosition(q, p.at((i / n) % 1, o), HOME, { iters: 10, dh: DH });
      const jump = Math.max(...r.q.map((v, j) => Math.abs(Math.atan2(Math.sin(v - q[j]), Math.cos(v - q[j])))));
      assert.ok(i === 0 || jump < 0.2, `${name}: 관절이 갑자기 튐 (${jump})`);
      q = r.q;
      if (i > 30) worst = Math.max(worst, r.err);
    }
    assert.ok(worst < 0.002, `${name}: ${worst}`);
  }
});

test("기본 걷기 설정에서 균형점이 발밑을 벗어나지 않는다", () => {
  const w = new WalkerSim();
  for (let i = 0; i < 240; i++) w.step();
  let bad = 0;
  for (let i = 0; i < 1200; i++) { w.step(); if (w.support().margin < -0.004) bad++; }
  assert.equal(bad, 0);
});

test("4족 로봇이 40번의 학습 안에 넘어지지 않고 2m 이상 걷는다", () => {
  for (const seed of [1, 2, 3, 4]) {
    const t = new Trainer(seed);
    let r;
    for (let i = 0; i < 40; i++) r = t.iterate();
    assert.ok(!r.fallen && r.distance > 2, `seed ${seed}: ${r.distance}`);
  }
});

const steps = (s) => parseCommand(s).steps.map((x) => (x.action === "pick_place" ? `${x.object}>${x.place}` : x.action)).join(" ");
test("한국어 명령을 계획으로 바꾼다", () => {
  assert.equal(steps("빨간 블록을 오른쪽 접시에 놓아 줘"), "red>right");
  assert.equal(steps("파란 공을 왼쪽으로 옮기고 노란 블록을 오른쪽 접시에 놔줘"), "ball>left yellow>right");
  assert.equal(steps("빨간 블록과 초록 블록을 왼쪽 접시에 담아 줘"), "red>left green>left");
  assert.equal(steps("노란 블록 위에 빨간 블록을 쌓아 줘"), "red>on_yellow");
  assert.equal(steps("빨간 블록을 노란 블록 위에 올려 줘"), "red>on_yellow");
  assert.equal(steps("모두 왼쪽 접시로 옮겨 줘"), "red>left yellow>left green>left ball>left");
  assert.equal(steps("블록을 전부 오른쪽에 놓아줘"), "red>right yellow>right green>right");
  assert.equal(steps("손 흔들어 줘"), "wave");
  assert.equal(steps("처음 자리로 돌려놔"), "reset");
  assert.equal(steps("공 위에 빨간 블록을 올려 줘"), "");
  assert.equal(steps("오늘 날씨 어때?"), "");
});
test("모르는 동작이 섞인 계획은 걸러 낸다", () => {
  assert.deepEqual(cleanPlan({ say: "x", steps: [{ action: "explode" }, { action: "pick_place", object: "red", place: "on_red" }, { action: "wave", object: "none", place: "none" }] }).steps, [{ action: "wave", object: "none", place: "none" }]);
});
