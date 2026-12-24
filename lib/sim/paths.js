// 손끝 동작 프리셋. at(t, 원점)은 t(0~1)일 때의 손끝 위치 [x, y, z]를 돌려줍니다.
// 새 동작을 추가하려면 항목을 하나 더 넣으면 버튼이 자동으로 생깁니다.
const ease = (t) => t * t * (3 - 2 * t);
function polygon(points, t, o) {
  const n = points.length, k = Math.floor(t * n), f = ease(t * n - k), a = points[k % n], b = points[(k + 1) % n];
  return o.map((v, i) => v + a[i] + (b[i] - a[i]) * f);
}
const line = (axis) => (t, o) => o.map((v, i) => v + (i === axis ? 0.16 * Math.sin(2 * Math.PI * t) : 0));
const R = 0.15;
export const PATHS = {
  circle: { label: "원", dur: 5, at: (t, o) => [o[0] + R * (Math.cos(2 * Math.PI * t) - 1), o[1] + R * Math.sin(2 * Math.PI * t), o[2]] },
  triangle: { label: "삼각형", dur: 6, at: (t, o) => polygon([[0, 0, 0], [-0.2, 0.14, 0], [-0.2, -0.14, 0]], t, o) },
  square: { label: "사각형", dur: 7, at: (t, o) => polygon([[0, 0.12, 0], [-0.2, 0.12, 0], [-0.2, -0.12, 0], [0, -0.12, 0]], t, o) },
  x: { label: "X축 왕복", dur: 4, at: line(0) },
  y: { label: "Y축 왕복", dur: 4, at: line(1) },
  z: { label: "Z축 왕복", dur: 4, at: line(2) },
};
