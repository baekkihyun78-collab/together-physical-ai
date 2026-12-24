import Link from "next/link";
import PageHead from "@/components/PageHead";
import Video from "@/components/Video";
import WalkerLab from "@/components/WalkerLab";
export const metadata = { title: "휴머노이드 로봇" };
export default function Page() {
  return (<><PageHead title="휴머노이드 로봇">문손잡이, 계단, 공구는 모두 사람 몸에 맞춰져 있습니다. 사람을 닮은 로봇은 세상을 고치지 않고도 그 안에서 일할 수 있습니다.</PageHead>
    <div className="wrap article">
      <section className="wide"><h2>보행 알고리즘: 넘어지지 않는 점 찾기</h2><p>두 발로 걸을 때는 한 발로 서는 순간이 계속 찾아옵니다. 이때 발바닥이 받는 힘의 중심, 즉 균형점(ZMP)이 발밑의 파란 영역 안에 있어야 합니다. 빨리 걸을수록 이 점이 크게 흔들립니다. ‘급하게’를 눌러 확인해 보세요.</p><WalkerLab />
        <details><summary>계산 방법 보기</summary><p>몸을 막대 끝에 무게가 달린 거꾸로 선 진자로 단순하게 봅니다(선형 역진자 모델). 무게중심의 높이를 h, 중력가속도를 g라 하면 균형점은 다음과 같습니다.</p><p className="math">ZMP = 무게중심 위치 − (h / g) × 무게중심 가속도</p><p>먼저 발 디딜 곳과 시간을 정하고, 균형점이 발밑에 머물도록 몸의 움직임을 만든 다음, 역기구학으로 다리 관절 각도를 구합니다. 위 화면은 정해진 걸음의 균형을 계산해 보여 주는 것으로, 실제로 넘어지는 물리까지 재현하지는 않습니다.</p></details></section>
      <section><h2>강화학습: 넘어지며 배우기</h2><p>정해진 식 대신 가상 공간에서 수천 대의 로봇을 동시에 걷게 합니다. 앞으로 잘 가면 점수를 주고, 넘어지거나 힘을 낭비하면 깎습니다. 바닥의 미끄러움과 몸무게를 계속 바꿔 연습하면 실제 땅에서도 잘 걷습니다. <Link href="/simulation/quadruped">4족 로봇 시뮬레이션</Link>에서 같은 원리를 볼 수 있습니다.</p></section>
      <section className="wide pair"><Video name="walkRL" note="제조사가 학습으로 얻었다고 소개한 자연스러운 걸음입니다." /><Video name="atlasRL" note="기존 제어와 전신 강화학습을 함께 살펴봅니다." /></section>
      <section><h2>모방학습: 사람을 따라 배우기</h2><p>컵 씻기나 옷 개기는 점수로 매기기 어렵습니다. 이럴 때는 사람이 시범을 보여 줍니다.</p><ol className="points num"><li><b>시범 모으기.</b> 사람이 조종 장치나 가상현실 기기로 로봇을 직접 움직입니다. 이것이 원격 조종, 텔레오퍼레이션입니다.</li><li><b>따라 하기.</b> 그때의 카메라 화면과 관절 움직임을 짝지어 신경망에 학습시킵니다.</li><li><b>혼자 하기.</b> 새로운 화면을 보고 다음 동작을 스스로 정합니다. 실수한 장면은 다시 시범을 모아 보탭니다.</li></ol></section>
      <section className="wide"><Video name="aloha" note="사람의 원격 조종 시범으로 배운 뒤 스스로 집안일을 하는 모습입니다." /></section>
      <section><h2>로봇 손: 가장 어려운 부품</h2><p>사람 손은 20개가 넘는 관절로 달걀도 쥐고 망치도 휘두릅니다. 이 작은 공간에 모터와 센서, 전선을 모두 넣는 일이 큰 숙제입니다.</p><ul className="points"><li><b>힘줄로 당기기.</b> 모터를 팔뚝에 두고 줄로 손가락을 당깁니다. 손이 가볍고 날씬하지만 줄이 늘어나거나 닳습니다.</li><li><b>관절마다 모터 넣기.</b> 작은 모터를 손가락 안에 넣습니다. 정확하게 제어하기 쉽지만 손이 굵고 무거워집니다.</li><li><b>촉각.</b> 손끝의 압력 센서나 작은 카메라로 물건이 미끄러지는 순간을 알아챕니다. 눈에 보이지 않는 곳을 만질 때 꼭 필요합니다.</li><li><b>튼튼함.</b> 손은 가장 자주 부딪히는 부위입니다. 오래 쓰고 쉽게 갈아 끼울 수 있어야 일터에서 쓸 수 있습니다.</li></ul></section>
      <section className="wide pair"><Video name="atlasHand" note="아틀라스에 달린 새 손을 소개합니다." /><Video name="shadowHand" note="손끝의 촉각 센서가 무엇을 느끼는지 보여 줍니다." /></section>
      <p className="next">말로 시키면 물건을 옮기는 로봇을 만나 보세요. <Link href="/simulation/humanoid">휴머노이드 시뮬레이션 열기</Link></p>
    </div></>);
}
