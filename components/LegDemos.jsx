"use client";
import { useEffect, useState } from "react";
import Slider from "./Slider";
const J = { abd: { l: "벌림 관절", c: "#7cc8ff", d: "다리를 옆으로 벌리고 모읍니다. 옆에서 밀렸을 때 발을 내디뎌 버팁니다.", r: [-25, 25] }, hip: { l: "엉덩이 관절", c: "#ffd24a", d: "다리 전체를 앞뒤로 흔듭니다. 보폭을 만드는 관절입니다.", r: [10, 75] }, knee: { l: "무릎 관절", c: "#ff8562", d: "다리를 접고 폅니다. 발을 들고, 착지 충격을 받아 냅니다.", r: [-130, -50] } };
export function LegDemo() {
  const [q, setQ] = useState({ abd: 0, hip: 42, knee: -86 }), R = Math.PI / 180;
  const L = 100, h = q.hip * R, k = (q.hip + q.knee) * R;
  const K = [L * Math.sin(h) * -1, L * Math.cos(h)], F = [K[0] - L * Math.sin(k), K[1] + L * Math.cos(k)], a = q.abd * R;
  const side = (p) => [p[1] * Math.sin(a), p[1] * Math.cos(a)];
  const K2 = side(K), F2 = side(F);
  return (
    <div className="demo">
      <svg viewBox="0 0 420 300" role="img" aria-label="다리 하나의 세 관절">
        <text x="140" y="24" textAnchor="middle" fontSize="15" fill="#c3cdea">옆에서 본 모습</text><text x="335" y="24" textAnchor="middle" fontSize="15" fill="#c3cdea">앞에서 본 모습</text>
        <g transform="translate(140 80)"><rect x="-110" y="-32" width="170" height="44" rx="20" fill="#3a4a74" /><path d={`M0 0L${K}`} stroke="#f3f6ff" strokeWidth="22" strokeLinecap="round" /><path d={`M${K}L${F}`} stroke="#c3cdea" strokeWidth="14" strokeLinecap="round" /><circle r="17" fill="#ffd24a" /><circle cx={K[0]} cy={K[1]} r="14" fill="#ff8562" /><circle cx={F[0]} cy={F[1]} r="9" fill="#8c9cc8" /></g>
        <g transform="translate(335 80)"><rect x="-70" y="-32" width="80" height="44" rx="18" fill="#3a4a74" /><path d={`M0 0L${K2}`} stroke="#f3f6ff" strokeWidth="22" strokeLinecap="round" /><path d={`M${K2}L${F2}`} stroke="#c3cdea" strokeWidth="14" strokeLinecap="round" /><circle r="17" fill="#7cc8ff" /><circle cx={F2[0]} cy={F2[1]} r="9" fill="#8c9cc8" /></g>
      </svg>
      <div>{Object.entries(J).map(([n, j]) => <div key={n} className="joint-row" style={{ "--c": j.c }}><Slider label={j.l} min={j.r[0]} max={j.r[1]} value={q[n]} fmt={(v) => `${v}°`} onChange={(v) => setQ({ ...q, [n]: v })} /><p className="small">{j.d}</p></div>)}</div>
    </div>
  );
}
// 발이 땅에 닿는 순서. [시작 위상, 닿아 있는 비율]
const GAITS = {
  walk: { l: "걷기", on: [[0, 0.75], [0.5, 0.75], [0.75, 0.75], [0.25, 0.75]], t: 1.6, d: "늘 세 발 이상을 땅에 딛습니다. 느리지만 가장 안정적입니다." },
  trot: { l: "속보", on: [[0, 0.5], [0.5, 0.5], [0.5, 0.5], [0, 0.5]], t: 0.8, d: "대각선 두 발을 함께 딛습니다. 4족 로봇이 가장 자주 쓰는 걸음입니다." },
  bound: { l: "뛰기", on: [[0, 0.35], [0, 0.35], [0.5, 0.35], [0.5, 0.35]], t: 0.6, d: "앞발 둘, 뒷발 둘을 번갈아 딛습니다. 네 발이 모두 뜨는 순간이 있습니다." },
};
export function GaitDemo() {
  const [k, setK] = useState("trot"), [t, setT] = useState(0), g = GAITS[k];
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = performance.now(), i = setInterval(() => setT(((performance.now() - s) / 1000 / g.t) % 1), 40);
    return () => clearInterval(i);
  }, [g]);
  const on = ([s, d], x) => ((x - s) % 1 + 1) % 1 < d;
  return (
    <div className="demo">
      <svg viewBox="0 0 420 220" role="img" aria-label={`${g.l}: ${g.d}`}>
        <rect x="42" y="45" width="66" height="130" rx="24" fill="#3a4a74" /><text x="75" y="32" textAnchor="middle" fontSize="14" fill="#c3cdea">앞</text>
        {[[34, 62], [116, 62], [34, 158], [116, 158]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="15" fill={on(g.on[i], t) ? "#ffd24a" : "none"} stroke="#ffd24a" strokeWidth="3" />)}
        {["왼앞", "오른앞", "왼뒤", "오른뒤"].map((n, i) => (
          <g key={n} transform={`translate(205 ${38 + i * 42})`}><text x="-10" y="16" textAnchor="end" fontSize="14" fill="#c3cdea">{n}</text><rect width="200" height="22" rx="4" fill="#0d152b" />
            {[0, 1].map((c) => { const s = g.on[i][0] - c, a = Math.max(0, s), b = Math.min(1, s + g.on[i][1]); return b > a ? <rect key={c} x={a * 200} width={(b - a) * 200} height="22" rx="4" fill="#ffd24a" /> : null; })}</g>))}
        <path d={`M${205 + t * 200} 30V194`} stroke="#ff8562" strokeWidth="3" />
      </svg>
      <div><div className="btns">{Object.entries(GAITS).map(([n, v]) => <button key={n} className="btn" aria-pressed={n === k} onClick={() => setK(n)}>{v.l}</button>)}</div><p className="read" aria-live="polite">{g.d}</p><p className="small">노란색은 발이 땅에 닿아 있는 시간입니다.</p></div>
    </div>
  );
}
