"use client";
import { useRef, useState } from "react";
import useSim, { NoWebGL } from "./useSim";
import Slider from "./Slider";
import { DEFAULTS } from "@/lib/sim/walker";

const PRESETS = { "천천히": { stepLength: 0.1, stepTime: 1, doubleSupport: 0.34 }, "보통": {}, "성큼성큼": { stepLength: 0.21, stepTime: 0.95 }, "급하게": { stepLength: 0.3, stepTime: 0.45, doubleSupport: 0.1 } };
export default function WalkerLab() {
  const [P, setP] = useState({ ...DEFAULTS });
  const [mode, setModeS] = useState("walk");
  const [paused, setPaused] = useState(false);
  const [st, setSt] = useState(true);
  const cv = useRef(null), n = useRef(0);
  const { box, api, failed, ready } = useSim(() => import("@/lib/sim/walkerScene").then((m) => m.createWalker), {
    onFrame({ sim, unstable, paused: p }) {
      if (n.current++ % 3 === 0) draw(cv.current, sim.plot);
      setSt(unstable < 0.03);
      setPaused(p);
    },
  });
  const set = (k, v) => { api.current?.set(k, v); setP((o) => ({ ...o, [k]: v })); };
  const preset = (o) => { const next = { ...DEFAULTS, ...o }; Object.entries(next).forEach(([k, v]) => api.current?.set(k, v)); const sway = api.current?.balance() ?? next.sway; setP({ ...next, sway }); };
  const cm = (v) => `${(v * 100).toFixed(1)}cm`;
  return (
    <div className="lab">
      <div className="view" ref={box}>
        {failed && <NoWebGL />}
        <p className={!ready || st ? "badge good" : "badge warn"} role="status">{!ready ? "불러오는 중" : st ? "균형을 잘 잡고 있어요" : "균형점이 발밑을 벗어나요"}</p>
      </div>
      <div className="controls">
        <div className="seg" role="group" aria-label="동작">{[["walk", "걷기"], ["squat", "앉았다 서기"], ["shift", "무게 옮기기"]].map(([k, l]) => <button key={k} aria-pressed={mode === k} onClick={() => { setModeS(k); api.current?.setMode(k); }}>{l}</button>)}</div>
        <fieldset><legend>걸음걸이</legend><div className="btns">{Object.entries(PRESETS).map(([k, o]) => <button key={k} className="btn" onClick={() => preset(o)}>{k}</button>)}</div></fieldset>
        <fieldset>
          <legend>직접 조절</legend>
          <Slider label="보폭" min={0} max={0.35} step={0.005} value={P.stepLength} fmt={cm} onChange={(v) => set("stepLength", v)} />
          <Slider label="한 걸음 시간" min={0.35} max={1.2} step={0.01} value={P.stepTime} fmt={(v) => `${v.toFixed(2)}초`} onChange={(v) => set("stepTime", v)} />
          <Slider label="좌우 흔들림" min={0} max={0.09} step={0.001} value={P.sway} fmt={cm} onChange={(v) => set("sway", v)} />
          <Slider label="두 발 딛는 비율" min={0} max={0.4} step={0.01} value={P.doubleSupport} fmt={(v) => `${(v * 100).toFixed(0)}%`} onChange={(v) => set("doubleSupport", v)} />
        </fieldset>
        <div className="btns"><button className="btn main" onClick={() => setP((o) => ({ ...o, sway: api.current?.balance() ?? o.sway }))}>균형 맞추기</button><button className="btn" onClick={() => api.current && setPaused(api.current.pause())}>{paused ? "재생" : "일시정지"}</button></div>
        <figure className="plot"><canvas ref={cv} aria-label="최근 4초 동안의 무게중심과 균형점의 좌우 위치 그래프" /><figcaption><i className="k-yellow" />무게중심 <i className="k-mint" />균형점(ZMP) <i className="k-sky" />두 발의 자리</figcaption></figure>
      </div>
    </div>
  );
}
function draw(c, data) {
  if (!c) return;
  const d = Math.min(devicePixelRatio, 2), W = c.clientWidth, H = c.clientHeight, x = c.getContext("2d");
  if (c.width !== Math.round(W * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
  const y = (z) => H / 2 - (Math.max(-0.19, Math.min(0.19, z)) / 0.2) * (H / 2);
  x.fillStyle = "rgba(124,200,255,.25)";
  [0.09, -0.09].forEach((z) => x.fillRect(0, y(z + 0.05), W, y(z - 0.05) - y(z + 0.05)));
  if (data.length < 2) return;
  const t0 = data[data.length - 1][0] - 4;
  [[1, "#ffd24a"], [2, "#7fe0b4"]].forEach(([k, col]) => { x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); data.forEach((p, i) => x[i ? "lineTo" : "moveTo"](((p[0] - t0) / 4) * W, y(p[k]))); x.stroke(); });
}
