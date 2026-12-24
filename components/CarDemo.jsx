"use client";
import { useState } from "react";
const S = {
  camera: { l: "카메라", c: "#7cc8ff", good: "색과 글자를 읽습니다. 신호등, 차선, 표지판을 알아보는 데 꼭 필요합니다.", bad: "어둠, 역광, 폭우에 약하고 거리를 직접 재지 못해 계산으로 짐작합니다.", cones: [[0, 200, 50], [0, 150, 120], [90, 110, 90], [-90, 110, 90], [150, 120, 70], [-150, 120, 70], [180, 110, 70]] },
  radar: { l: "레이더", c: "#ffd24a", good: "전파로 거리와 속도를 바로 잽니다. 비와 안개에도 강합니다.", bad: "물체의 모양을 자세히 보지 못합니다.", cones: [[0, 205, 24], [140, 120, 45], [-140, 120, 45]] },
  lidar: { l: "라이다", c: "#7fe0b4", good: "레이저로 주변을 정밀한 3차원 점으로 그립니다.", bad: "값이 비싼 편이고 글자나 색은 읽지 못합니다.", cones: [[0, 165, 359.9]] },
  sonar: { l: "초음파", c: "#ff8562", good: "아주 가까운 물체까지의 거리를 잽니다. 주차할 때 유용합니다.", bad: "몇 미터를 넘으면 쓸 수 없습니다.", cones: [[0, 52, 70], [180, 52, 70], [90, 36, 90], [-90, 36, 90]] },
};
const cone = ([a, r, w]) => { const p = (d) => `${r * Math.sin((d * Math.PI) / 180)} ${-r * Math.cos((d * Math.PI) / 180)}`; return `M0 0L${p(a - w / 2)}A${r} ${r} 0 ${w > 180 ? 1 : 0} 1 ${p(a + w / 2)}Z`; };
export default function CarDemo() {
  const [k, setK] = useState("camera");
  const s = S[k];
  return (
    <div className="demo">
      <svg viewBox="0 0 420 400" role="img" aria-label={`${s.l}가 보는 범위`}>
        <path d="M95 0V400M325 0V400" stroke="#4d6199" strokeWidth="4" /><path d="M210 0V400" stroke="#4d6199" strokeWidth="4" strokeDasharray="22 20" />
        <g transform="translate(210 225)">
          {s.cones.map((c, i) => <path key={i} d={cone(c)} fill={s.c} opacity=".3" />)}
          <rect x="-25" y="-50" width="50" height="100" rx="17" fill="#f3f6ff" /><rect x="-18" y="-24" width="36" height="20" rx="6" fill="#3a4a74" /><rect x="-18" y="24" width="36" height="13" rx="5" fill="#3a4a74" />
        </g>
      </svg>
      <div>
        <div className="btns">{Object.entries(S).map(([n, v]) => <button key={n} className="btn" aria-pressed={n === k} onClick={() => setK(n)}>{v.l}</button>)}</div>
        <p className="read"><b>잘하는 일</b><br />{s.good}</p><p className="read"><b>어려워하는 일</b><br />{s.bad}</p>
        <p className="small">범위는 이해를 돕기 위한 그림이며 실제 거리와 비례하지 않습니다.</p>
      </div>
    </div>
  );
}
