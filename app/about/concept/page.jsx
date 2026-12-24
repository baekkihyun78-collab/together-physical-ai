import Link from "next/link";
import PageHead from "@/components/PageHead";
import LoopDemo from "@/components/LoopDemo";
export const metadata = { title: "개념과 원리" };
const ROWS = [["받는 것", "글, 그림, 소리", "카메라 화면, 거리, 힘, 내 몸의 자세"], ["내놓는 것", "글, 그림, 답변", "관절의 움직임, 바퀴의 속도, 잡는 힘"], ["걸리는 시간", "몇 초 기다려도 괜찮음", "넘어지기 전에, 1초에 수백 번 반응"], ["틀렸을 때", "다시 물어보면 됨", "물건이 깨지거나 사람이 다칠 수 있음"], ["배우는 재료", "인터넷에 쌓인 글과 사진", "직접 움직여 모은 시범과 가상 훈련"]];
export default function Page() {
  return (<><PageHead title="개념과 원리">피지컬 AI는 현실을 보고, 판단하고, 몸으로 행동하는 AI입니다. 로봇팔, 드론, 자율주행차, 휴머노이드가 모두 여기에 속합니다.</PageHead>
    <div className="wrap article">
      <section className="wide"><h2>같은 부탁, 다른 결과</h2><LoopDemo /></section>
      <section><h2>기존 AI와 무엇이 다를까요</h2><div className="scroll"><table><thead><tr><th></th><th>화면 속 AI</th><th>피지컬 AI</th></tr></thead><tbody>{ROWS.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table></div></section>
      <section><h2>한 번이 아니라 계속 되풀이합니다</h2><p>로봇이 손을 뻗는 동안에도 세상은 바뀝니다. 컵이 밀려나기도 하고, 사람이 지나가기도 합니다. 그래서 피지컬 AI는 한 번 보고 한 번 움직이는 것으로 끝내지 않습니다. 움직인 결과를 다시 보고, 생각을 고치고, 또 움직입니다. 이 고리가 빠르고 정확할수록 로봇의 동작이 자연스러워집니다.</p></section>
      <section><h2>사람에게 쉬운 일이 로봇에게는 어렵습니다</h2><p>컴퓨터는 오래전에 체스 챔피언을 이겼지만, 빨래를 개거나 문을 여는 일은 지금도 어려워합니다. 사람은 걷고 만지는 능력을 아주 오랜 진화를 거쳐 몸에 익혔기 때문에 쉽다고 느낄 뿐입니다. 이 뒤바뀐 난이도를 ‘모라벡의 역설’이라고 부릅니다.</p><p>배울 재료도 부족합니다. 글은 인터넷에 넘쳐나지만, 컵을 잡을 때 손가락에 힘을 얼마나 줘야 하는지는 어디에도 적혀 있지 않습니다.</p></section>
      <section><h2>왜 지금 빠르게 발전할까요</h2><ul className="points"><li><b>두뇌가 생겼습니다.</b> 말과 그림을 함께 이해하는 큰 AI 모델이 로봇의 판단을 맡기 시작했습니다.</li><li><b>훈련장이 넓어졌습니다.</b> 가상 공간에서 수천 대의 로봇이 동시에 연습합니다. <Link href="/simulation/quadruped">4족 로봇의 학습 과정</Link>을 직접 볼 수 있습니다.</li><li><b>몸이 저렴해졌습니다.</b> 센서와 모터의 값이 내려가 더 많은 곳에서 로봇을 만들고 시험합니다.</li></ul></section>
    </div></>);
}
