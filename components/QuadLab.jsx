"use client";
import { useEffect, useRef, useState } from "react";
import useSim, { NoWebGL } from "./useSim";
import Slider from "./Slider";

const MAX = 80;
export default function QuadLab() {
  const [log, setLog] = useState([]); // 학습 기록: { iter, episodes, score, distance, fallen, W }
  const [run, setRun] = useState(false);
  const [pick, setPick] = useState(null); // 다시 볼 회차. null이면 최신
  const [last, setLast] = useState(null);
  const worker = useRef(null), live = useRef({}), seed = useRef(1);
  const { box, api, failed } = useSim(() => import("@/lib/sim/quadScene").then((m) => m.createQuad), { onEpisode: setLast });
  live.current.pick = pick;
  useEffect(() => {
    const w = new Worker(new URL("../lib/sim/quad.worker.js", import.meta.url), { type: "module" });
    w.onmessage = ({ data }) => {
      setLog((l) => (data.iter === 0 ? [data] : [...l, data]));
      if (live.current.pick === null) api.current?.setPolicy(data.W, data.iter === 0);
      if (data.iter >= MAX) { w.postMessage({ type: "stop" }); setRun(false); }
    };
    worker.current = w;
    return () => w.terminate();
  }, [api]);
  const now = log.at(-1), iter = now?.iter ?? 0, shown = pick ?? iter;
  const start = (fresh) => {
    if (fresh) { seed.current = Math.floor(Math.random() * 1e6); setLast(null); }
    setPick(null); live.current.pick = null; setRun(true);
    worker.current.postMessage({ type: "start", fresh, seed: seed.current });
  };
  const show = (i) => { setPick(i === iter && run ? null : i); const r = log.find((x) => x.iter === i); if (r) api.current?.setPolicy(r.W, true); };
  const top = Math.max(100, ...log.map((r) => r.score)), low = Math.min(0, ...log.map((r) => r.score));
  const X = (i) => 8 + (i / MAX) * 284, Y = (s) => 112 - ((s - low) / (top - low)) * 100;
  return (
    <div className="lab">
      <div className="view" ref={box}>
        {failed && <NoWebGL />}
        <p className={last?.fallen ? "badge warn" : "badge"} role="status">{!log.length ? "아직 걷는 법을 모르는 상태예요" : `${shown}회차 학습 결과${last ? (last.fallen ? `: ${last.time.toFixed(1)}초 만에 넘어짐` : `: ${last.time.toFixed(0)}초에 ${Math.max(0, last.distance).toFixed(1)}m 이동`) : ""}`}</p>
      </div>
      <div className="controls">
        <div className="btns">
          {run ? <button className="btn main" onClick={() => { worker.current.postMessage({ type: "stop" }); setRun(false); }}>학습 멈추기</button>
            : <button className="btn main" onClick={() => start(!log.length || iter >= MAX)}>{!log.length ? "학습 시작" : iter >= MAX ? "새로 학습하기" : "이어서 학습"}</button>}
          {log.length > 0 && iter < MAX && <button className="btn" onClick={() => start(true)}>처음부터</button>}
          <button className="btn" onClick={() => api.current?.push()}>옆에서 밀기</button>
        </div>
        <dl className="stats"><div><dt>학습 회차</dt><dd>{iter} / {MAX}</dd></div><div><dt>걸어 본 횟수</dt><dd>{(now?.episodes ?? 0).toLocaleString()}번</dd></div><div><dt>4초 동안 간 거리</dt><dd>{(now?.distance ?? 0).toFixed(1)}m</dd></div></dl>
        <figure className="curve">
          <svg viewBox="0 0 300 120" role="img" aria-label={`학습 점수 그래프. 현재 ${iter}회차, 점수 ${Math.round(now?.score ?? 0)}점`}>
            <line x1="8" y1={Y(0)} x2="292" y2={Y(0)} />
            {log.length > 1 && <polyline points={log.map((r) => `${X(r.iter)},${Y(r.score)}`).join(" ")} />}
            {log.length > 0 && <circle cx={X(shown)} cy={Y(log.find((r) => r.iter === shown)?.score ?? 0)} r="5" />}
          </svg>
          <figcaption>학습 점수. 넘어지지 않고 앞으로 잘 갈수록 높아집니다.</figcaption>
        </figure>
        {iter > 1 && <><Slider label="되돌려 보기" min={0} max={iter} value={shown} fmt={(v) => `${v}회차`} onChange={show} />{pick !== null && <button className="btn" onClick={() => { setPick(null); api.current?.setPolicy(now.W, true); }}>최신 결과 보기</button>}</>}
      </div>
    </div>
  );
}
