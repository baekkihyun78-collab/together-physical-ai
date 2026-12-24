"use client";
import { useRef, useState } from "react";
import Slider from "./Slider";
const RAD = Math.PI / 180, f1 = (v) => v.toFixed(1);

const Axes = ({ c, name, len = 60 }) => (<g stroke={c} strokeWidth="4" strokeLinecap="round" fill={c}><path d={`M0 0H${len}M0 0V${-len}`} /><circle r="6" /><g stroke="none" fontSize="14"><text x={len + 6} y="5">x</text><text x="-4" y={-len - 8}>y</text><text x="-10" y="24" textAnchor="middle">{name}</text></g></g>);
// 좌표변환: 카메라가 본 위치를 로봇 기준 위치로 바꾸기
export function FrameDemo() {
  const [a, setA] = useState(30), [tx, setX] = useState(4), [ty, setY] = useState(1.5);
  const c = [2, 1.5], th = a * RAD, S = 34;
  const p = [Math.cos(th) * c[0] - Math.sin(th) * c[1] + tx, Math.sin(th) * c[0] + Math.cos(th) * c[1] + ty];
  return (
    <div className="demo">
      <svg viewBox="0 0 420 320" role="img" aria-label="로봇 좌표계와 카메라 좌표계에서 본 같은 컵">
        <g transform="translate(60 270)">
          <path d={`M0 0L${p[0] * S} ${-p[1] * S}`} stroke="#ff8562" strokeWidth="2" strokeDasharray="6 6" />
          <Axes c="#ff8562" name="로봇" />
          <g transform={`translate(${tx * S} ${-ty * S}) rotate(${-a})`}><path d={`M0 0L${c[0] * S} ${-c[1] * S}`} stroke="#7cc8ff" strokeWidth="2" strokeDasharray="6 6" /><Axes c="#7cc8ff" name="카메라" /></g>
          <circle cx={p[0] * S} cy={-p[1] * S} r="10" fill="#ffd24a" />
        </g>
      </svg>
      <div>
        <p className="read"><b className="c-sky">카메라가 본 컵</b> x {f1(c[0])}, y {f1(c[1])}<br /><b className="c-coral">로봇이 가야 할 곳</b> x {f1(p[0])}, y {f1(p[1])}</p>
        <Slider label="카메라 방향" min={-40} max={70} value={a} fmt={(v) => `${v}°`} onChange={setA} />
        <Slider label="카메라 x" min={1} max={7} step={0.1} value={tx} fmt={f1} onChange={setX} />
        <Slider label="카메라 y" min={0} max={4} step={0.1} value={ty} fmt={f1} onChange={setY} />
        <p className="small">카메라를 옮기거나 돌려 보세요. 카메라가 본 값은 그대로여도 로봇이 가야 할 곳은 달라집니다.</p>
      </div>
    </div>
  );
}

const L1 = 110, L2 = 85, O = [210, 245];
const fk = (q) => { const e = [L1 * Math.cos(q[0]), L1 * Math.sin(q[0])]; return [e, [e[0] + L2 * Math.cos(q[0] + q[1]), e[1] + L2 * Math.sin(q[0] + q[1])]]; };
function ik([x, y]) {
  const r2 = x * x + y * y, c = (r2 - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  if (Math.abs(c) > 1) return [];
  return [1, -1].map((s) => { const b = s * Math.acos(c); return [Math.atan2(y, x) - Math.atan2(L2 * Math.sin(b), L1 + L2 * Math.cos(b)), b]; });
}
const Arm = ({ q, dim }) => { const [e, t] = fk(q); return (<g opacity={dim ? 0.38 : 1}><path d={`M0 0L${e[0]} ${-e[1]}L${t[0]} ${-t[1]}`} fill="none" stroke={dim ? "#7cc8ff" : "#ff8562"} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" /><circle r="11" fill="#f3f6ff" /><circle cx={e[0]} cy={-e[1]} r="11" fill="#f3f6ff" /></g>); };
// 관절이 두 개인 평면 로봇팔로 보는 순기구학과 역기구학
export function TwoLink({ mode }) {
  const [q, setQ] = useState([55, 50]), [t, setT] = useState([95, 120]);
  const svg = useRef(null);
  const drag = (e) => {
    if (mode !== "ik" || (e.type === "pointermove" && !e.buttons)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
    setT([Math.max(-200, Math.min(200, p.x - O[0])), Math.max(-40, Math.min(235, O[1] - p.y))]);
  };
  const key = (e) => { const d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (d) { e.preventDefault(); setT(([x, y]) => [x + d[0], y + d[1]]); } };
  const sol = mode === "ik" ? ik(t) : [], r = q.map((v) => v * RAD), tip = fk(r)[1], w = (v) => `${Math.round((Math.atan2(Math.sin(v), Math.cos(v)) / RAD))}°`;
  return (
    <div className="demo">
      <svg ref={svg} viewBox="0 0 420 290" className={mode === "ik" ? "grab" : ""} onPointerDown={(e) => { if (mode === "ik") e.currentTarget.setPointerCapture(e.pointerId); drag(e); }} onPointerMove={drag} role="img" aria-label={mode === "fk" ? "두 관절 로봇팔의 순기구학" : "두 관절 로봇팔의 역기구학"}>
        <g transform={`translate(${O[0]} ${O[1]})`}>
          <circle r={L1 + L2} fill="none" stroke="#4d6199" strokeWidth="2" strokeDasharray="4 8" />
          {mode === "fk" ? <><Arm q={r} /><circle cx={tip[0]} cy={-tip[1]} r="10" fill="#ffd24a" /></> : <>
            {sol[1] && <Arm q={sol[1]} dim />}{sol[0] && <Arm q={sol[0]} />}
            <circle className="handle" tabIndex="0" role="slider" aria-label="목표점. 화살표 키로 옮길 수 있습니다" aria-valuetext={`x ${Math.round(t[0])}, y ${Math.round(t[1])}`} aria-valuenow={Math.round(t[0])} onKeyDown={key} cx={t[0]} cy={-t[1]} r="13" fill="#ffd24a" />
          </>}
        </g>
      </svg>
      {mode === "fk" ? (
        <div>
          <Slider label="어깨 각도" min={0} max={180} value={q[0]} fmt={(v) => `${v}°`} onChange={(v) => setQ([v, q[1]])} />
          <Slider label="팔꿈치 각도" min={-150} max={150} value={q[1]} fmt={(v) => `${v}°`} onChange={(v) => setQ([q[0], v])} />
          <p className="read"><b className="c-yellow">손끝 위치</b> x {Math.round(tip[0])}, y {Math.round(tip[1])}</p>
          <p className="small">각도 두 개를 정하면 손끝 위치는 하나로 정해집니다.</p>
        </div>
      ) : (
        <div>
          <p className="read">{sol.length ? <><b className="c-coral">답 1</b> 어깨 {w(sol[0][0])}, 팔꿈치 {w(sol[0][1])}<br /><b className="c-sky">답 2</b> 어깨 {w(sol[1][0])}, 팔꿈치 {w(sol[1][1])}</> : <b>답이 없습니다. 팔이 닿지 않는 곳입니다.</b>}</p>
          <p className="small">노란 점을 끌어 보세요. 같은 곳에 손을 대는 자세가 두 가지입니다. 점선 원 밖에는 답이 없고, 원에 가까워지면 두 답이 하나로 합쳐집니다.</p>
        </div>
      )}
    </div>
  );
}
