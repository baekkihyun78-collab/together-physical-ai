import Link from "next/link";
import PageHead from "@/components/PageHead";
import ArmLab from "@/components/ArmLab";
export const metadata = { title: "6축 로봇 시뮬레이션" };
export default function Page() {
  return (<><PageHead title="6축 로봇 시뮬레이션">손끝을 마우스로 끌면 관절각을 역기구학으로 계산합니다. 관절 막대를 움직이면 손끝이 어디로 가는지 볼 수 있습니다.</PageHead>
    <div className="wrap article"><section className="wide"><ArmLab /></section>
      <section><h2>이렇게 해 보세요</h2><ul className="points"><li><b>같은 곳을 두 방법으로.</b> ‘관절 돌리기’만으로 손끝을 원하는 곳에 보내 보세요. 그다음 ‘손끝 끌기’로 해 보면 역기구학이 얼마나 많은 일을 대신하는지 느껴집니다.</li><li><b>원과 사각형 그리기.</b> 손끝은 단순한 도형을 그리지만 여섯 관절은 저마다 다르게 움직입니다. 관절각 막대를 함께 보세요.</li><li><b>멀리 보내기.</b> 손끝을 팔이 닿지 않는 곳까지 끌면 계산이 어떻게 멈추는지 볼 수 있습니다.</li></ul></section>
      <section><details><summary>로봇의 치수와 계산 방법</summary><p>협동로봇 UR5와 같은 치수(표준 DH 파라미터)에 길이 10cm의 집게를 달았습니다. 역기구학은 감쇠 최소제곱법으로 매 순간 되풀이해 풉니다. 관절의 회전 한계와 몸끼리의 충돌은 계산하지 않습니다.</p><div className="scroll"><table><thead><tr><th>축</th><th>d (m)</th><th>a (m)</th><th>α</th></tr></thead><tbody>{[["1", "0.0892", "0", "90°"], ["2", "0", "−0.4250", "0°"], ["3", "0", "−0.3923", "0°"], ["4", "0.1092", "0", "90°"], ["5", "0.0947", "0", "−90°"], ["6", "0.0823 + 집게 0.1", "0", "0°"]].map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div></details></section>
      <p className="next">왜 이 계산이 어려운지 궁금하다면 <Link href="/technology/robot-arm">6축 로봇 기술 설명</Link>을 읽어 보세요.</p></div></>);
}
