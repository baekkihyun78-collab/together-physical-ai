"use client";
import { useState } from "react";
import useSim, { NoWebGL } from "./useSim";
import Slider from "./Slider";
import { PATHS } from "@/lib/sim/paths";

export default function ArmLab() {
  const [i, setI] = useState(null);
  const [lock, setLock] = useState(false);
  const [grip, setGrip] = useState(false);
  const { box, api, failed } = useSim(() => import("@/lib/sim/arm").then((m) => m.createArm), { onChange: setI });
  const mode = i?.mode || "ik";
  const setMode = (m) => { api.current?.setMode(m); setLock(false); api.current?.lockTool(false); };
  const far = mode === "ik" && i && i.err > 0.004;
  return (
    <div className="lab">
      <div className="view" ref={box}>
        {failed && <NoWebGL />}
        <p className={far ? "badge warn" : "badge"} role="status">{!i ? "불러오는 중" : far ? "팔이 닿지 않는 곳이에요" : i.w < 0.012 ? "특이점에 가까운 자세예요" : mode === "ik" ? "화살표를 끌어 손끝을 옮겨 보세요" : "관절 막대를 움직여 보세요"}</p>
      </div>
      <div className="controls">
        <div className="seg" role="group" aria-label="조작 방법">
          <button aria-pressed={mode === "ik"} onClick={() => setMode("ik")}>손끝 끌기 (역기구학)</button>
          <button aria-pressed={mode === "fk"} onClick={() => setMode("fk")}>관절 돌리기 (순기구학)</button>
        </div>
        <fieldset>
          <legend>{mode === "fk" ? "관절각 조작" : "계산된 관절각"}</legend>
          {(i?.q || [0, 0, 0, 0, 0, 0]).map((q, k) => <Slider key={k} label={`${k + 1}축`} min={-180} max={180} step={0.5} value={Math.round(q * 2) / 2} fmt={(v) => `${v.toFixed(0)}°`} onChange={(v) => { if (mode !== "fk") setMode("fk"); api.current?.setJoint(k, v); }} />)}
        </fieldset>
        <fieldset>
          <legend>손끝 위치</legend>
          {["X", "Y", "Z"].map((a, k) => <Slider key={a} label={a} min={k === 2 ? 0 : -0.9} max={0.9} step={0.005} value={i ? Math.round((mode === "ik" ? i.target : i.tip)[k] * 200) / 200 : 0} fmt={(v) => `${(v * 100).toFixed(0)}cm`} onChange={(v) => { if (mode !== "ik") setMode("ik"); api.current?.setTarget(k, v); }} />)}
        </fieldset>
        <fieldset>
          <legend>자동 동작</legend>
          <div className="btns">{Object.entries(PATHS).map(([k, p]) => <button key={k} className="btn" aria-pressed={i?.path === k} onClick={() => { setLock(false); api.current?.play(k); }}>{p.label}</button>)}</div>
        </fieldset>
        <div className="btns">
          <button className="btn" onClick={() => { setLock(false); api.current?.home(); }}>처음 자세</button>
          <button className="btn" aria-pressed={grip} onClick={() => { setGrip(!grip); api.current?.grip(); }}>집게 {grip ? "열기" : "닫기"}</button>
          <button className="btn" onClick={() => api.current?.clearTrail()}>그린 선 지우기</button>
        </div>
        <details>
          <summary>자세한 값 보기</summary>
          {i && <dl className="nums"><dt>손끝 방향</dt><dd>{i.rpy.map((v) => `${v.toFixed(0)}°`).join(", ")}</dd><dt>계산 오차</dt><dd>{(i.err * 1000).toFixed(2)}mm</dd><dt>조작성 지수</dt><dd>{i.w.toFixed(3)}</dd></dl>}
          {mode === "ik" && <label className="check"><input type="checkbox" checked={lock} onChange={(e) => { setLock(e.target.checked); api.current?.lockTool(e.target.checked); }} />손끝 방향을 그대로 유지하며 움직이기</label>}
          {lock && i && ["롤", "피치", "요"].map((n, k) => <Slider key={n} label={n} min={k === 1 ? -89 : -180} max={k === 1 ? 89 : 180} value={Math.round(i.rpy[k])} fmt={(v) => `${v}°`} onChange={(v) => api.current?.setRpy(k, v)} />)}
        </details>
      </div>
    </div>
  );
}
