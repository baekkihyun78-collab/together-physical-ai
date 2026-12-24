import Link from "next/link";
import PageHead from "@/components/PageHead";
import { FrameDemo, TwoLink } from "@/components/ArmDemos";
export const metadata = { title: "6축 로봇" };
export default function Page() {
  return (<><PageHead title="6축 로봇">공장에서 가장 많이 볼 수 있는 로봇팔입니다. 관절이 여섯 개면 손끝을 원하는 위치에, 원하는 방향으로 보낼 수 있습니다.</PageHead>
    <div className="wrap article">
      <section><h2>왜 하필 여섯 개일까요</h2><p>공간에서 물건의 위치를 정하려면 앞뒤, 좌우, 위아래의 세 값이 필요합니다. 방향을 정하려면 세 값이 더 필요합니다. 합치면 여섯입니다. 그래서 관절 여섯 개는 손끝을 자유롭게 보내는 데 필요한 최소한의 수입니다.</p></section>
      <section className="wide"><h2>좌표변환: 누구를 기준으로 본 위치인가</h2><p>카메라가 “컵이 오른쪽 앞에 있다”고 알려 줘도, 로봇에게는 다른 방향일 수 있습니다. 카메라 기준의 위치를 로봇 기준으로 바꾸는 계산이 좌표변환입니다. 회전한 만큼 돌리고, 떨어진 만큼 더합니다.</p><FrameDemo /></section>
      <section className="wide"><h2>순기구학(FK): 각도를 알 때 손끝은 어디에</h2><p>관절마다 좌표변환을 하나씩 이어 붙이면 손끝 위치가 나옵니다. 관절이 여섯 개면 여섯 번 곱하면 됩니다. 답은 언제나 하나입니다.</p><TwoLink mode="fk" /></section>
      <section className="wide"><h2>역기구학(IK): 손끝을 보내려면 각도를 몇 도로</h2><p>실제로 로봇에게 시키고 싶은 일은 “저기 있는 컵을 잡아”입니다. 목표 위치에서 각도를 거꾸로 구해야 합니다. 이 계산은 훨씬 까다롭습니다.</p><TwoLink mode="ik" /></section>
      <section><h2>역기구학이 어려운 네 가지 이유</h2><ul className="points"><li><b>답이 여러 개입니다.</b> 6축 로봇은 같은 손끝 자세를 만드는 방법이 최대 16가지까지 나올 수 있습니다. 흔한 산업용 구조에서는 보통 8가지입니다.</li><li><b>답이 없을 수도 있습니다.</b> 팔이 닿지 않거나 관절이 꺾일 수 있는 범위를 넘으면 풀 수 없습니다.</li><li><b>식이 꼬여 있습니다.</b> 사인과 코사인이 여러 겹 곱해져 단순한 방정식처럼 풀리지 않습니다.</li><li><b>특이점이 있습니다.</b> 팔을 쭉 편 자세 근처에서는 손끝을 조금만 옮기려 해도 관절이 아주 빠르게 돌아야 합니다.</li></ul></section>
      <section><h2>그래서 이렇게 풉니다</h2><ul className="points"><li><b>공식으로 풀기.</b> 손목의 세 축이 한 점에서 만나도록 로봇을 설계하면, 위치 문제와 방향 문제를 나눠 공식으로 풀 수 있습니다. 빠르고 정확해 많은 산업용 로봇이 이 구조를 씁니다.</li><li><b>조금씩 다가가기.</b> 지금 자세에서 각도를 조금 바꾸면 손끝이 어디로 움직이는지 계산하고(자코비안), 목표에 가까워지도록 되풀이합니다.</li><li><b>특이점에서 힘 빼기.</b> 계산에 감쇠를 넣어 관절이 튀지 않게 합니다. 감쇠 최소제곱법이라고 하며, 이 사이트의 시뮬레이션도 이 방법을 씁니다.</li><li><b>가장 좋은 답 고르기.</b> 여러 답 가운데 지금 자세와 가깝고 부딪히지 않는 것을 고릅니다.</li></ul></section>
      <section><details><summary>수식으로 보기</summary><p className="math">Tᵢ = Rot<sub>z</sub>(θᵢ) · Trans<sub>z</sub>(dᵢ) · Trans<sub>x</sub>(aᵢ) · Rot<sub>x</sub>(αᵢ)</p><p className="math">T = T₁ T₂ T₃ T₄ T₅ T₆</p><p className="math">Δq = Jᵀ (J Jᵀ + λ²I)⁻¹ e</p><p>첫 식은 관절 하나의 좌표변환(DH 규약), 둘째 식은 순기구학, 셋째 식은 감쇠 최소제곱 역기구학입니다. e는 목표까지 남은 오차, λ는 감쇠의 크기입니다.</p></details></section>
      <p className="next">6축 로봇을 3차원에서 움직여 보세요. <Link href="/simulation/robot-arm">6축 로봇 시뮬레이션 열기</Link></p>
    </div></>);
}
