"use client";
import { useEffect, useRef, useState } from "react";
// 프로펠러: 앞왼, 앞오른, 뒤왼, 뒤오른. 대각선끼리 같은 방향으로 돕니다.
const MOVES = {
  hover: { l: "제자리", m: [60, 60, 60, 60], d: "네 프로펠러의 힘이 같고, 합이 무게와 같으면 가만히 떠 있습니다." },
  up: { l: "위로", m: [80, 80, 80, 80], d: "네 개를 똑같이 빠르게 돌리면 올라갑니다." },
  fwd: { l: "앞으로", m: [50, 50, 74, 74], pitch: 1, d: "뒤쪽을 더 빠르게 돌리면 몸이 앞으로 기울고, 그 방향으로 나아갑니다." },
  right: { l: "오른쪽으로", m: [74, 50, 74, 50], roll: 1, d: "왼쪽을 더 빠르게 돌리면 오른쪽으로 기울어 옆으로 갑니다." },
  yaw: { l: "제자리 돌기", m: [48, 76, 76, 48], yaw: 1, d: "같은 방향으로 도는 대각선 한 쌍을 더 빠르게 돌리면, 그 반작용으로 몸이 반대쪽으로 돕니다." },
};
const POS = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
export function DroneDemo() {
  const [k, setK] = useState("hover");
  const s = MOVES[k], ph = (s.pitch || 0) * 0.32, r = (s.roll || 0) * 0.32, y = (s.yaw || 0) * 0.5;
  // 비스듬히 위에서 본 투영 (x 오른쪽, z 앞, y 위)
  const P = ([x0, z0], h = 0) => {
    let x = x0 * Math.cos(y) + z0 * Math.sin(y), z = -x0 * Math.sin(y) + z0 * Math.cos(y);
    const yy = h - x * Math.sin(r) - z * Math.sin(ph);
    return [210 + x * 105 + z * 34, 150 - z * 52 - yy * 100 - (k === "up" ? 26 : 0)];
  };
  const c = P([0, 0]);
  return (
    <div className="demo">
      <svg viewBox="0 0 420 270" role="img" aria-label={`${s.l}: ${s.d}`}>
        <ellipse cx="210" cy="236" rx="105" ry="16" fill="#0d152b" />
        {POS.map((p, i) => { const a = P(p); return <path key={i} d={`M${c}L${a}`} stroke="#8c9cc8" strokeWidth="12" strokeLinecap="round" />; })}
        <ellipse cx={c[0]} cy={c[1] - 4} rx="42" ry="25" fill="#f3f6ff" /><circle cx={P([0, 0.45])[0]} cy={P([0, 0.45])[1] - 2} r="8" fill="#ff8562" />
        {POS.map((p, i) => { const a = P(p, 0.1), v = s.m[i], cw = i === 0 || i === 3; return (
          <g key={i}><ellipse cx={a[0]} cy={a[1]} rx="50" ry="21" fill={cw ? "#7cc8ff" : "#ffd24a"} opacity={0.25 + (v - 45) / 55} /><path d={`M${a[0]} ${a[1] - 4}v${-(v - 30) * 1.1}`} stroke="#f3f6ff" strokeWidth="5" strokeLinecap="round" /><path d={`M${a[0] - 8} ${a[1] - (v - 30) * 1.1 + 4}l8 -10l8 10`} fill="none" stroke="#f3f6ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>); })}
        <text x={P([0, 1.5])[0]} y={P([0, 1.5])[1] - 6} textAnchor="middle" fontSize="15" fill="#ff8562">앞</text>
      </svg>
      <div>
        <div className="btns">{Object.entries(MOVES).map(([n, m]) => <button key={n} className="btn" aria-pressed={k === n} onClick={() => setK(n)}>{m.l}</button>)}</div>
        <p className="read" aria-live="polite">{s.d}</p>
        <div className="motors">{["앞 왼쪽", "앞 오른쪽", "뒤 왼쪽", "뒤 오른쪽"].map((n, i) => <div key={n}><span>{n}</span><i style={{ width: `${s.m[i]}%`, background: i === 0 || i === 3 ? "#7cc8ff" : "#ffd24a" }} /></div>)}</div>
        <p className="small">막대는 프로펠러의 빠르기입니다. 파란색과 노란색은 서로 반대 방향으로 돕니다.</p>
      </div>
    </div>
  );
}

const N = 260;
function shape(name) {
  const c = document.createElement("canvas"); c.width = 220; c.height = 130;
  const x = c.getContext("2d"); x.fillStyle = "#fff";
  if (name === "ground") return Array.from({ length: N }, (_, i) => [0.2 + ((i % 26) / 25) * 0.6, 0.97 - Math.floor(i / 26) * 0.012]);
  if (name === "heart") { x.beginPath(); for (let t = 0; t < 6.3; t += 0.05) x.lineTo(110 + 3.6 * 16 * Math.sin(t) ** 3, 58 - 3.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))); x.fill(); }
  if (name === "text") { x.font = "60px 'Do Hyeon', sans-serif"; x.textAlign = "center"; x.fillText("함께해요", 110, 86); }
  if (name === "robot") { x.fillRect(80, 30, 60, 42); x.fillRect(74, 80, 72, 36); x.fillRect(107, 14, 6, 16); x.fillRect(56, 80, 10, 34); x.fillRect(154, 80, 10, 34); x.clearRect(92, 44, 12, 12); x.clearRect(116, 44, 12, 12); }
  const d = x.getImageData(0, 0, 220, 130).data, pts = [];
  for (let j = 0; j < 130; j++) for (let i = 0; i < 220; i++) if (d[(j * 220 + i) * 4 + 3] > 128) pts.push([i / 220, j / 130]);
  // 고르게 퍼지도록 서로 가장 먼 점을 차례로 고릅니다.
  const out = [pts[0]], dist = pts.map(() => 1e9);
  while (out.length < N && pts.length) { const l = out[out.length - 1]; let b = 0; pts.forEach((p, i) => { dist[i] = Math.min(dist[i], ((p[0] - l[0]) * 1.7) ** 2 + (p[1] - l[1]) ** 2); if (dist[i] > dist[b]) b = i; }); out.push(pts[b]); }
  return out;
}
export function SwarmDemo() {
  const cv = useRef(null), st = useRef({ p: null, to: null, col: "#ffd24a" });
  const [k, setK] = useState("ground");
  const go = (name) => {
    setK(name);
    const s = st.current, t = shape(name);
    s.p ||= shape("ground").map(([x, y]) => ({ x, y, d: 0 }));
    // 가까운 자리부터 짝을 지어 이동 거리를 줄입니다.
    const free = t.map((_, i) => i), pairs = [];
    s.p.map((p, i) => i).sort((a, b) => s.p[a].y - s.p[b].y).forEach((i) => { const p = s.p[i]; let b = 0, bd = 9; free.forEach((f, n) => { const d = (t[f][0] - p.x) ** 2 + (t[f][1] - p.y) ** 2; if (d < bd) { bd = d; b = n; } }); pairs[i] = t[free.splice(b, 1)[0]]; });
    s.p.forEach((p, i) => { p.fx = p.x; p.fy = p.y; p.tx = pairs[i][0]; p.ty = pairs[i][1]; p.d = Math.random() * 0.8; p.t = 0; });
    s.col = { heart: "#ff8562", text: "#ffd24a", robot: "#7cc8ff", ground: "#8c9cc8" }[name];
  };
  useEffect(() => {
    let raf, last = 0, seen = false;
    const c = cv.current, x = c.getContext("2d");
    go("ground");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(c);
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!seen) return;
      const d = Math.min(devicePixelRatio, 2), W = c.clientWidth, H = c.clientHeight;
      if (c.width !== Math.round(W * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = st.current.col;
      for (const p of st.current.p) {
        p.t = still ? 9 : p.t + dt;
        const u = Math.min(1, Math.max(0, (p.t - p.d) / 2.2)), e = u * u * (3 - 2 * u);
        p.x = p.fx + (p.tx - p.fx) * e; p.y = p.fy + (p.ty - p.fy) * e;
        x.beginPath(); x.arc(p.x * W, p.y * H, Math.max(2, W / 210), 0, 7); x.fill();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return (
    <div className="swarm">
      <canvas ref={cv} role="img" aria-label={`드론 ${N}대가 만든 모양`} />
      <div className="btns">{[["heart", "하트"], ["robot", "로봇"], ["text", "함께해요"], ["ground", "착륙"]].map(([n, l]) => <button key={n} className="btn" aria-pressed={k === n} onClick={() => go(n)}>{l}</button>)}</div>
    </div>
  );
}
