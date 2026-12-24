"use client";
import { useEffect, useState } from "react";
// 같은 부탁을 받은 챗봇과 로봇을 나란히 보여 주는 그림
const STEPS = [
  { t: "보기", d: "카메라로 컵이 어디 있는지 찾습니다." },
  { t: "생각하기", d: "컵까지 갈 길과 관절 각도를 정합니다." },
  { t: "움직이기", d: "모터를 돌려 손을 뻗고 컵을 잡습니다." },
  { t: "다시 보기", d: "제대로 잡았는지 확인하고, 틀렸으면 고칩니다." },
];
export default function LoopDemo() {
  const [s, setS] = useState(0);
  const [play, setPlay] = useState(false);
  useEffect(() => { if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlay(true); }, []);
  useEffect(() => { if (!play) return; const t = setInterval(() => setS((v) => (v + 1) % 4), 2600); return () => clearInterval(t); }, [play]);
  const held = s === 3, arm = s < 2 ? [-18, 62] : held ? [38.4, -2.4] : [50.1, 1.9]; // 컵 위치에 맞춰 역기구학으로 구한 각도
  return (
    <div className="loop">
      <p className="ask">“컵 좀 집어 줘”라고 부탁하면</p>
      <div className="loop-two">
        <figure>
          <svg viewBox="0 0 360 230" aria-hidden="true">
            <rect x="60" y="24" width="240" height="160" rx="14" fill="#f3f6ff" /><rect x="150" y="184" width="60" height="16" fill="#8c9cc8" /><rect x="120" y="198" width="120" height="10" rx="5" fill="#8c9cc8" />
            <rect x="150" y="44" width="130" height="28" rx="14" fill="#7cc8ff" /><text x="215" y="63" textAnchor="middle" fontSize="14" fill="#141e38">컵 좀 집어 줘</text>
            <rect x="80" y="86" width="186" height="76" rx="14" fill="#dbe3f7" />
            <text fontSize="14" fill="#141e38"><tspan x="96" y="110">컵을 집으려면 손을 뻗어</tspan><tspan x="96" y="130">손잡이를 잡고 천천히</tspan><tspan x="96" y="150">들어 올리세요.</tspan></text>
          </svg>
          <figcaption><b>화면 속 AI</b>는 방법을 글로 알려 줍니다. 컵은 그대로 있습니다.</figcaption>
        </figure>
        <figure>
          <svg viewBox="0 0 360 230" aria-hidden="true">
            <rect x="0" y="198" width="360" height="10" rx="5" fill="#8c9cc8" />
            {s === 0 || s === 3 ? <path d={held ? "M70 40 L300 78 L300 170 Z" : "M70 40 L330 140 L300 210 Z"} fill="#7cc8ff" opacity=".35" /> : null}
            {s === 1 && <path d="M150 88 Q230 60 292 150" fill="none" stroke="#ffd24a" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />}
            <rect x="52" y="22" width="40" height="34" rx="10" fill="#f3f6ff" /><circle cx="78" cy="39" r="9" fill="#141e38" /><circle cx="80" cy="37" r="4" fill={s === 0 || s === 3 ? "#7cc8ff" : "#8c9cc8"} />
            <g className="cup" style={{ transform: held ? "translateY(-46px)" : "none" }}><path d="M296 158h34v34a6 6 0 0 1-6 6h-22a6 6 0 0 1-6-6z" fill="#ffd24a" /><path d="M330 166h8a8 8 0 0 1 0 18h-8" fill="none" stroke="#ffd24a" strokeWidth="5" /></g>
            <rect x="94" y="176" width="52" height="24" rx="6" fill="#8c9cc8" />
            <g className="joint" style={{ transformOrigin: "120px 172px", transform: `rotate(${arm[0]}deg)` }}>
              <path d="M120 172V74" stroke="#ff8562" strokeWidth="22" strokeLinecap="round" />
              <g className="joint" style={{ transformOrigin: "120px 74px", transform: `rotate(${arm[1]}deg)` }}>
                <path d="M120 74h108" stroke="#ff8562" strokeWidth="18" strokeLinecap="round" transform="rotate(-20 120 74)" />
                <g transform="rotate(-20 120 74)"><path d="M232 74m0-14h22M232 74m0 14h22M234 60v28" stroke="#f3f6ff" strokeWidth="7" strokeLinecap="round" fill="none" /></g>
                <circle cx="120" cy="74" r="14" fill="#f3f6ff" />
              </g>
              <circle cx="120" cy="172" r="15" fill="#f3f6ff" />
            </g>
          </svg>
          <figcaption><b>피지컬 AI</b>는 컵을 직접 집습니다. {STEPS[s].d}</figcaption>
        </figure>
      </div>
      <div className="steps" role="group" aria-label="단계 고르기">
        {STEPS.map((x, i) => <button key={x.t} className={["sky", "yellow", "coral", "sky"][i]} aria-pressed={s === i} onClick={() => { setS(i); setPlay(false); }}>{x.t}</button>)}
        <button className="btn" onClick={() => setPlay(!play)}>{play ? "멈추기" : "자동 재생"}</button>
      </div>
    </div>
  );
}
