import Link from "next/link";
import PageHead from "@/components/PageHead";
import Video from "@/components/Video";
import { LegDemo, GaitDemo } from "@/components/LegDemos";
export const metadata = { title: "4족 보행로봇" };
export default function Page() {
  return (<><PageHead title="4족 보행로봇">바퀴가 갈 수 없는 계단과 자갈밭을 네 다리로 걷습니다. 두 다리보다 안정적이고, 바퀴보다 가리지 않습니다.</PageHead>
    <div className="wrap article">
      <section><h2>모터는 모두 몇 개일까요</h2><p className="sum"><b>3</b>개 <i>×</i> <b>4</b>다리 <i>=</i> <b>12</b>개</p><p>발끝을 앞뒤, 좌우, 위아래 원하는 곳에 놓으려면 다리 하나에 액추에이터가 세 개 필요합니다. 다리가 넷이니 모두 열두 개입니다. 팔을 얹거나 발에 바퀴를 달면 더 늘어납니다.</p></section>
      <section className="wide"><h2>다리 하나, 관절 셋</h2><LegDemo /></section>
      <section><h2>힘을 전달하는 방법</h2><ul className="points"><li><b>모터를 몸통 가까이.</b> 다리 끝이 무거우면 빨리 휘두르기 어렵습니다. 그래서 무릎을 움직이는 모터도 허벅지 위쪽에 두고, 링크나 벨트로 힘을 보냅니다.</li><li><b>낮은 감속비.</b> 톱니를 많이 거치면 힘은 세지만 뻣뻣해집니다. 힘 좋은 모터에 감속을 적게 걸면 발이 땅에 닿는 충격을 부드럽게 받고, 모터 전류만으로 닿는 힘을 짐작할 수 있습니다. 준직접구동(QDD)이라고 합니다.</li><li><b>전기와 유압.</b> 예전의 큰 로봇은 유압을 썼습니다. 지금은 조용하고 관리하기 쉬운 전기 모터가 대부분입니다.</li></ul></section>
      <section className="wide"><h2>걸음걸이: 발을 딛는 순서</h2><GaitDemo /></section>
      <section><h2>걷기를 제어하는 두 가지 길</h2><ul className="points"><li><b>계산으로 걷기.</b> 몇 걸음 앞을 예측해 발마다 줄 힘을 정하는 모델 예측 제어(MPC)를 씁니다. 왜 그렇게 움직이는지 설명하기 쉽습니다.</li><li><b>배워서 걷기.</b> 가상 공간에서 수없이 넘어지며 배우는 강화학습입니다. 눈길이나 진흙처럼 계산하기 어려운 땅에서 강합니다.</li></ul></section>
      <section className="wide"><Video name="anymal" note="눈으로 본 지형과 발의 감각을 함께 쓰도록 강화학습으로 훈련한 로봇이 산길을 걷습니다." /></section>
      <p className="next">로봇이 걷기를 배우는 과정을 직접 보세요. <Link href="/simulation/quadruped">4족 보행로봇 시뮬레이션 열기</Link></p>
    </div></>);
}
